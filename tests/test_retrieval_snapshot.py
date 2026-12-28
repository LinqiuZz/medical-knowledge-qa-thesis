"""Issue #40: request-level retrieval snapshot reuse (offline, temp DB)."""

from concurrent.futures import ThreadPoolExecutor
import os
import sqlite3
import threading

import numpy as np
import pytest
from fastapi.testclient import TestClient

from app import (
    db_trace,
    embeddings,
    plan_adapter,
    plan_contract,
    qa,
    source_contract,
    store,
    subquestion_review,
    vector_index,
)
from app.main import app
from app.models import Article

NO_KEY_ENV = (
    "NEO4J_URI",
    "JEV_API_KEY",
    "TYPESAFE_API_KEY",
    "WEMM_API_KEY",
    "QWEN_API_KEY",
    "LANGFUSE_PUBLIC_KEY",
    "LANGFUSE_SECRET_KEY",
)
SHADOW_ENVS = (
    "HEARTQA_EVIDENCE_QUALIFY",
    "HEARTQA_PLAN_CONTRACT",
    "HEARTQA_SUBQUESTION_REVIEW",
)
QUESTION = "P波是什么？QRS波群是什么？窦性心律是什么？Holter是什么检查？"


@pytest.fixture
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("ECG_DB", str(tmp_path / "snapshot.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "full")
    for name in NO_KEY_ENV:
        monkeypatch.delenv(name, raising=False)
    for name in SHADOW_ENVS + ("HEARTQA_REQUEST_SNAPSHOT", "ECG_PARALLEL_SUBQUESTIONS"):
        monkeypatch.delenv(name, raising=False)
    with TestClient(app) as c:
        yield c


def ask(client, question=QUESTION, **overrides):
    payload = {
        "question": question,
        "mode": "rag",
        "decision": "local",
        "generator": "extract",
        "semantic": False,
        "rerank": False,
        "limit": 8,
        "candidate_limit": 16,
        "save_history": False,
    }
    payload.update(overrides)
    return client.post("/api/qa", json=payload).raise_for_status().json()


def test_request_snapshot_is_shared_by_four_subquestions(client):
    with db_trace.collect() as collector:
        body = ask(client)
    counters = collector.summary()["counters"]
    assert body["status"] == "answered"
    assert len(body["subanswers"]) == 4
    assert counters["connection_opens"] == 1
    assert counters["snapshot_reads"] == 0
    assert counters["active_checks"] == 0
    assert counters["view_reloads"] == 1
    assert counters["epoch_probes"] > 0
    assert counters["fts_queries"] == 4
    stages = collector.summary()["stages"]
    assert "retrieve" in stages and "recall" in stages
    assert stages["retrieve"]["epoch_probes"] >= 1
    assert store._request_view.get() is None


def test_switch_off_restores_legacy_per_call_snapshot_reads(client, monkeypatch):
    monkeypatch.setenv("HEARTQA_REQUEST_SNAPSHOT", "0")
    with db_trace.collect() as collector:
        body = ask(client)
    counters = collector.summary()["counters"]
    assert body["status"] == "answered"
    # With reuse explicitly disabled, final delivery needs its own fresh read.
    assert counters["connection_opens"] == 18 + 1
    assert counters["snapshot_reads"] == 9
    assert counters["active_checks"] == 9
    assert counters["view_reloads"] == 0


def test_shadow_observers_reuse_the_same_request_view(client, monkeypatch):
    for name in SHADOW_ENVS:
        monkeypatch.setenv(name, "shadow")
    with db_trace.collect() as collector:
        body = ask(client)
    counters = collector.summary()["counters"]
    assert body["trace"]["subquestion_review"]["status"] == "ok"
    assert body["trace"]["plan_contract"]["status"] == "ok"
    assert body["subanswers"][0]["trace"]["qualification_shadow"]["status"] == "ok"
    assert counters["connection_opens"] == 1
    assert counters["snapshot_reads"] == 0
    assert counters["active_checks"] == 0
    assert counters["view_reloads"] == 1
    assert counters["withdrawn_scans"] == 1  # one scan shared by all qualified subquestions


def test_parallel_subquestions_share_the_request_view_without_mixing(client, monkeypatch):
    serial = ask(client)
    monkeypatch.setenv("ECG_PARALLEL_SUBQUESTIONS", "1")
    with db_trace.collect() as collector:
        parallel = ask(client)
    counters = collector.summary()["counters"]
    assert len(parallel["subanswers"]) == 4
    assert [part["answer"] for part in parallel["subanswers"]] == [
        part["answer"] for part in serial["subanswers"]
    ]
    assert [part["citation_ids"] for part in parallel["subanswers"]] == [
        part["citation_ids"] for part in serial["subanswers"]
    ]
    assert counters["connection_opens"] == 1
    assert counters["snapshot_reads"] == 0
    assert counters["active_checks"] == 0
    assert counters["view_reloads"] == 1


def test_publication_epoch_and_digest_follow_revision_state_changes(client):
    with store.database() as con:
        epoch = store.publication_epoch(con)
        digest = source_contract.publication_digest(con)
        rid = con.execute(
            "SELECT id FROM revision WHERE state='published' ORDER BY id LIMIT 1"
        ).fetchone()[0]
    with store.database(True) as con:
        con.execute("UPDATE revision SET state='withdrawn' WHERE id=?", (rid,))
    with store.database() as con:
        assert store.publication_epoch(con) == epoch + 1
        assert source_contract.publication_digest(con) != digest
    with store.database(True) as con:
        con.execute("UPDATE revision SET state='published' WHERE id=?", (rid,))
    with store.database() as con:
        assert store.publication_epoch(con) == epoch + 2


def test_withdrawal_between_subquestions_reloads_view_and_drops_citations(
    client, monkeypatch
):
    original = qa._answer_one
    withdrawn = []

    def withdraw_after_first(*args, **kwargs):
        item = original(*args, **kwargs)
        if not withdrawn and item["citations"]:
            revision = item["citations"][0]["revision"]
            withdrawn.append(revision)
            with store.database(True) as con:
                con.execute(
                    "UPDATE revision SET state='withdrawn' WHERE id=?", (revision,)
                )
        return item

    monkeypatch.setattr(qa, "_answer_one", withdraw_after_first)
    with db_trace.collect() as collector:
        body = ask(client)
    assert withdrawn
    assert body["status"] in {"partial", "insufficient"}
    assert not body["subanswers"][0]["citation_ids"]
    assert all(card["revision"] != withdrawn[0] for card in body["citations"])
    assert collector.summary()["counters"]["view_reloads"] >= 2


def test_retry_reuses_request_snapshot(client, monkeypatch):
    "A retry is a second retrieval for the same request: it must share one view."
    original = qa._answer_one
    used = []

    def first_attempt_fails(*args, **kwargs):
        question = args[0]
        used.append(question.mode)
        item = original(*args, **kwargs)
        if question.mode == "auto":
            item["status"] = "insufficient"
            item["answer"] = ""
            item["claims"] = []
            item["citations"] = []
            item["citation_ids"] = []
            item["trace"]["selected"] = "rag"
        return item

    monkeypatch.setattr(qa, "_answer_one", first_attempt_fails)
    with db_trace.collect() as collector:
        response = client.post(
            "/api/qa",
            json={
                "question": "Holter 是什么检查？",
                "decision": "local",
                "generator": "extract",
                "semantic": False,
                "rerank": False,
                "limit": 8,
                "candidate_limit": 16,
                "save_history": False,
            },
        )
    assert response.status_code == 200
    body = response.json()
    assert used == ["auto", "sag"]
    assert [attempt["mode"] for attempt in body["trace"]["attempts"]] == ["rag", "sag"]
    counters = collector.summary()["counters"]
    assert counters["connection_opens"] == 1
    assert counters["snapshot_reads"] == 0
    assert counters["active_checks"] == 0
    assert counters["view_reloads"] == 1


def _clone_article_with_summary(article: Article, suffix: str) -> Article:
    data = article.model_dump(mode="json")
    data["passages"][0]["summary"] = data["passages"][0]["summary"] + suffix
    return Article.model_validate(data)


def test_concurrent_requests_isolate_request_views_and_citations(client, monkeypatch):
    questions = [
        "P波是什么？",
        "QRS波群是什么？窦性心律是什么？",
        "Holter是什么检查？导联是什么？",
        QUESTION,
    ]
    for name in SHADOW_ENVS:
        monkeypatch.setenv(name, "shadow")
    baseline = {}
    for question in questions:
        body = ask(client, question=question)
        baseline[question] = (
            body["status"],
            body["answer"],
            [c["id"] for c in body["citations"]],
        )

    def worker(idx):
        question = questions[idx % len(questions)]
        with TestClient(app) as local_client:
            body = ask(local_client, question=question)
        assert store._request_view.get() is None
        return question, body

    with ThreadPoolExecutor(max_workers=6) as pool:
        results = list(pool.map(worker, range(12)))

    for question, body in results:
        expected_status, expected_answer, expected_cids = baseline[question]
        assert body["status"] == expected_status
        assert body["answer"] == expected_answer
        assert [c["id"] for c in body["citations"]] == expected_cids
        assert body["trace"]["plan_contract"]["status"] == "ok"
        assert body["trace"]["subquestion_review"]["status"] == "ok"
    assert store._request_view.get() is None


def test_concurrent_publication_switch_never_mixes_versions_or_leaks_withdrawn(client):
    with store.database() as db:
        published = store.published(db)
        target_rid, target_article = next(
            (rid, art)
            for rid, art in published.items()
            if any(e.id == "PW" for e in art.entities)
        )
    revised_article = _clone_article_with_summary(target_article, "（修订版核验）")
    stop = threading.Event()
    writer_errors = []

    def writer():
        nonlocal target_rid
        try:
            for step in range(4):
                with store.database(True) as db:
                    draft_rid = store.create(
                        db,
                        _clone_article_with_summary(target_article, f"（修订{step}）"),
                        target_rid,
                        "tester",
                    )
                    store.publish(db, draft_rid, "tester")
                prev_rid, target_rid = target_rid, draft_rid
                with store.database(True) as db:
                    store.retire(db, target_rid, "tester")
                with store.database(True) as db:
                    store.reinstate(db, prev_rid, "tester")
                target_rid = prev_rid
        except BaseException as exc:
            writer_errors.append(exc)
        finally:
            stop.set()

    def reader(idx):
        seen_responses = 0
        conflicts = 0
        with TestClient(app) as local_client:
            while not stop.is_set() or seen_responses < 3:
                resp = local_client.post(
                    "/api/qa",
                    json={
                        "question": QUESTION,
                        "mode": "rag",
                        "decision": "local",
                        "generator": "extract",
                        "semantic": False,
                        "rerank": False,
                        "limit": 8,
                        "candidate_limit": 16,
                        "save_history": False,
                    },
                )
                if resp.status_code == 409:
                    assert resp.json() == {"detail": "生成期间来源已更新，请重新提问。"}
                    conflicts += 1
                    assert conflicts <= 8  # Four publish/retire cycles, then the source is stable.
                    continue
                assert resp.status_code == 200
                body = resp.json()
                revisions_by_source = {}
                for card in body.get("citations") or ():
                    revisions_by_source.setdefault(card["source"], set()).add(
                        card["revision"]
                    )
                for src, rids in revisions_by_source.items():
                    assert len(rids) == 1, f"mixed revisions for source {src}: {rids}"
                seen_responses += 1
                if seen_responses >= 8:
                    break
        assert store._request_view.get() is None
        return seen_responses

    _ = revised_article
    t_writer = threading.Thread(target=writer)
    t_writer.start()
    with ThreadPoolExecutor(max_workers=4) as pool:
        counts = list(pool.map(reader, range(4)))
    t_writer.join()
    assert not writer_errors, f"writer failed: {writer_errors}"
    assert sum(counts) >= 12


def test_parallel_subquestions_reload_and_drop_withdrawn_citation(client, monkeypatch):
    monkeypatch.setenv("ECG_PARALLEL_SUBQUESTIONS", "1")
    original = qa._answer_one
    lock = threading.Lock()
    withdrawn = []

    def withdraw_once(*args, **kwargs):
        item = original(*args, **kwargs)
        with lock:
            if not withdrawn and item["citations"]:
                revision = item["citations"][0]["revision"]
                withdrawn.append(revision)
                with store.database(True) as con:
                    store.retire(con, revision, "tester")
        return item

    monkeypatch.setattr(qa, "_answer_one", withdraw_once)
    with db_trace.collect() as collector:
        body = ask(client)
    assert withdrawn
    assert body["status"] in {"partial", "insufficient"}
    assert all(card["revision"] != withdrawn[0] for card in body["citations"])
    assert collector.summary()["counters"]["view_reloads"] >= 2
    assert store._request_view.get() is None


def test_db_replacement_at_same_path_with_same_epoch_invalidates_snapshot_cache(
    tmp_path, monkeypatch
):
    db_file = tmp_path / "replaceable.sqlite3"
    monkeypatch.setenv("ECG_DB", str(db_file))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    store._last_snapshot = None

    store.init()
    with store.database() as con:
        epoch_before = store.publication_epoch(con)
        old_ids = frozenset(store.snapshot(con)[0])

    # Remove DB + WAL/SHM and re-initialize at the exact same path so epoch matches.
    for suffix in ("", "-wal", "-shm"):
        candidate = db_file.with_name(db_file.name + suffix)
        if candidate.exists():
            candidate.unlink()

    store.init()
    with store.database() as con:
        epoch_after = store.publication_epoch(con)
        new_ids = frozenset(store.snapshot(con)[0])
        actual_ids = store.active_ids(con)
    assert epoch_after == epoch_before
    assert new_ids == actual_ids
    assert new_ids != old_ids


def test_non_request_snapshot_shares_cache_and_invalidates_with_publication_switch(client):
    with db_trace.collect() as collector:
        with store.request_scope():
            snap_req = store.request_snapshot()
        with store.database() as db:
            snap_direct = store.snapshot(db)
    counters = collector.summary()["counters"]
    assert snap_direct is snap_req
    assert counters["snapshot_cache_hits"] >= 1

    with store.database() as db:
        rid = next(iter(snap_req[0]))
    with store.database(True) as db:
        store.retire(db, rid, "tester")

    with store.request_scope():
        after_req = store.request_snapshot()
    with store.database() as db:
        after_direct = store.snapshot(db)
    assert rid not in after_req[0]
    assert rid not in after_direct[0]
    assert after_req is after_direct


def test_unrelated_writes_do_not_bump_epoch_or_invalidate_snapshot(client):
    with store.database() as db:
        before_epoch = store.publication_epoch(db)
        before_snap = store.snapshot(db)
        rid, article = next(iter(before_snap[0].items()))

    with store.database(True) as db:
        store.create(
            db, _clone_article_with_summary(article, "（草稿未发布）"), rid, "tester"
        )
        store.log(db, "tester", "noop", rid)

    with db_trace.collect() as collector:
        with store.database() as db:
            assert store.publication_epoch(db) == before_epoch
            after_snap = store.snapshot(db)
    assert after_snap is before_snap
    assert collector.summary()["counters"]["snapshot_loads"] == 0
    assert collector.summary()["counters"]["snapshot_cache_hits"] == 1


def test_withdrawn_ids_cache_invalidates_when_epoch_advances_mid_request(client):
    with store.request_scope():
        before_withdrawn = store.request_withdrawn_ids()
        articles = store.request_snapshot()[0]
        rid = next(iter(articles))
        with store.database(True) as db:
            store.retire(db, rid, "tester")
        after_withdrawn = store.request_withdrawn_ids()
    assert not any(pid.startswith(rid + ".") for pid in before_withdrawn)
    assert any(pid.startswith(rid + ".") for pid in after_withdrawn)


def test_legacy_two_column_epoch_table_and_missing_epoch_table_fallback(
    tmp_path, monkeypatch
):
    db_file = tmp_path / "legacy.sqlite3"
    monkeypatch.setenv("ECG_DB", str(db_file))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    store._last_snapshot = None
    store.init()

    # Downgrade publication_epoch to legacy 2-column schema (no token column).
    with sqlite3.connect(db_file) as con:
        con.execute("DROP TABLE publication_epoch")
        con.execute(
            "CREATE TABLE publication_epoch(id INTEGER PRIMARY KEY CHECK(id=1), epoch INTEGER NOT NULL)"
        )
        con.execute("INSERT INTO publication_epoch(id, epoch) VALUES(1, 7)")
    with store.database() as db:
        assert store.publication_epoch(db) == 7
        snap = store.snapshot(db)
        assert snap[0]

    # store.init() idempotently upgrades the legacy table and populates token.
    store.init()
    with store.database() as db:
        row = db.execute("SELECT epoch, token FROM publication_epoch WHERE id=1").fetchone()
        assert int(row["epoch"]) >= 7
        assert len(row["token"]) == 32

    # Missing publication_epoch table still falls back to revision-key snapshot.
    with sqlite3.connect(db_file) as con:
        con.execute("DROP TABLE publication_epoch")
    with store.database() as db:
        assert store.publication_epoch(db) is None
        snap_fallback = store.snapshot(db)
        assert snap_fallback[0]


def test_vector_index_cache_invalidation_on_publication_switch_and_withdrawal(
    tmp_path, monkeypatch
):
    db_file = tmp_path / "vec.sqlite3"
    monkeypatch.setenv("ECG_DB", str(db_file))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    store._last_snapshot = None
    vector_index._matrix.cache_clear()
    store.init()

    def fake_embed(texts):
        return [np.array([1.0, 0.0, 0.0, 0.0], dtype=np.float32) for _ in texts]

    monkeypatch.setattr(embeddings, "enabled", lambda: True)
    monkeypatch.setattr(embeddings, "dimensions", lambda: 4)
    monkeypatch.setattr(embeddings, "model", lambda: "stub-embed-4d")
    monkeypatch.setattr(embeddings, "base_url", lambda: "https://stub.local")
    monkeypatch.setattr(embeddings, "embed_texts", fake_embed)

    vector_index.build()
    with store.request_scope():
        articles, _, cards_before, _ = store.request_snapshot()
        with db_trace.collect() as collector:
            hits_before, meta_before = vector_index.search("P波是什么？", cards_before, 5)
        assert meta_before["status"] == "ready"
        assert hits_before
        assert collector.summary()["counters"]["vector_digest_hashes"] == len(cards_before)

        # Withdraw the revision backing the top hit; request snapshot reloads and
        # vector_index.search must never return passages from the withdrawn revision.
        top_pid = hits_before[0]
        top_rid = top_pid.split(".")[0]
        with store.database(True) as db:
            store.retire(db, top_rid, "tester")

        _, _, cards_after, _ = store.request_snapshot()
        assert top_pid not in cards_after
        hits_after, meta_after = vector_index.search("P波是什么？", cards_after, 5)
        assert all(not pid.startswith(top_rid + ".") for pid in hits_after)
        assert meta_after["total"] == len(cards_after)
        assert top_rid not in articles or top_rid not in store.request_active_ids()


def test_shadow_plan_contract_sequential_matches_iterative_with_antecedent(client):
    with store.database() as db:
        catalogue = store.snapshot(db)[1]
    question = "P波是什么？QRS波群是什么？前者和后者有什么区别？"
    plan = plan_contract.build(question, catalogue)
    pw_id = plan.subquestions[0].targets[0]
    qrs_id = plan.subquestions[1].targets[0]
    rows = [
        {"status": "answered", "claims": [{"text": "P波", "citations": ["c1"]}], "trace": {"entities": [pw_id]}},
        {"status": "answered", "claims": [{"text": "QRS", "citations": ["c2"]}], "trace": {"entities": [qrs_id]}},
        {"status": "answered", "claims": [{"text": "区别", "citations": ["c3"]}], "trace": {"entities": [pw_id, qrs_id]}},
    ]
    actual = {i: list(r["trace"]["entities"]) for i, r in enumerate(rows)}
    reasons = {i: "legacy_retrieval_entities" for i in actual}

    # Reference iterative algorithm (pre-optimization)
    expected_prior = []
    expected_report = None
    for index in range(len(rows)):
        expected_report = plan_contract.validate(
            plan, catalogue, prior=expected_prior, actual=actual, actual_reasons=reasons
        )
        expected_prior.append(
            {
                "index": index,
                "status": rows[index]["status"],
                "targets": list(expected_report.diffs[index].validated),
                "direct_evidence": [rows[index]["claims"][0]["citations"][0]],
            }
        )

    shadow = {
        "mode": "shadow",
        "source": "app.plan_contract",
        "status": "ok",
        "plan": plan.model_dump(mode="json"),
        "proposals": [["p_wave"], ["qrs_complex"], []],
    }
    traced = plan_adapter.trace_shadow(shadow, {"subanswers": rows}, catalogue)
    assert traced["status"] == "ok"
    expected = expected_report.model_dump(mode="json")
    for i, diff in enumerate(expected["diffs"]):
        diff["subquestion_id"] = str(i + 1)
    assert traced["report"] == expected
    assert traced["prior"] == [
        {**row, "subquestion_id": str(i + 1)} for i, row in enumerate(expected_prior)
    ]


def test_subquestion_review_single_pass_matches_stepwise_for_dependencies_and_budget():
    subquestions = [
        {
            "id": "1",
            "question": "P波正常时长是多少？",
            "target_entities": ["p_wave"],
            "candidates": [
                {"id": "c1", "revision": "r1", "summary": "P波时长小于0.12秒。", "entities": ["p_wave"], "role": "direct"},
                {"id": "b1", "revision": "r1", "summary": "背景说明", "entities": ["p_wave"], "role": "background"},
            ],
            "claims": [{"text": "P波时长小于0.12秒。", "citations": ["c1"]}],
        },
        {
            "id": "2",
            "question": "依赖1的子问",
            "depends_on": ["1"],
            "target_entities": ["qrs"],
            "candidates": [
                {"id": "c2", "revision": "r2", "summary": "QRS时长0.06至0.10秒。", "entities": ["qrs"], "role": "direct"},
            ],
            "claims": [{"text": "QRS时长0.06至0.10秒。", "citations": ["c2"]}],
        },
        {
            "id": "3",
            "question": "被循环依赖阻塞",
            "depends_on": ["4"],
            "candidates": [
                {"id": "b3", "revision": "r3", "summary": "背景", "entities": ["t"], "role": "background"},
            ],
            "claims": [],
        },
        {
            "id": "4",
            "question": "循环依赖另一端",
            "depends_on": ["3"],
            "candidates": [],
            "claims": [],
        },
    ]
    import copy

    snapshot_input = copy.deepcopy(subquestions)
    active = frozenset({"r1", "r2", "r3"})
    fast = subquestion_review.review_subquestions(
        subquestions, None, enabled=True, active_ids=active, citation_budget=1
    )
    assert subquestions == snapshot_input  # caller input never mutated

    universe = set()
    for item in subquestions:
        universe.update(str(c["id"]) for c in item["candidates"])
    stepwise_reviewed = [
        subquestion_review.review_subquestion(
            item,
            None,
            enabled=True,
            active_ids=active,
            foreign_candidate_ids=universe - {str(c["id"]) for c in item["candidates"]},
        )
        for item in subquestions
    ]
    expected = subquestion_review.aggregate(
        stepwise_reviewed, citation_budget=1, enabled=True, active_ids=active
    )
    assert fast == expected
def test_benchmark_wall_time_includes_response_json_decoding(monkeypatch):
    from benchmarks import retrieval_snapshot

    elapsed = 0.0

    class Response:
        status_code = 200

        def json(self):
            nonlocal elapsed
            elapsed += 0.003
            return {"status": "answered"}

    class Client:
        def post(self, path, json):
            nonlocal elapsed
            elapsed += 0.007
            return Response()

    monkeypatch.setattr(retrieval_snapshot, "perf_counter", lambda: elapsed)
    monkeypatch.setattr(retrieval_snapshot, "_set_modes", lambda *_: None)
    assert retrieval_snapshot._measure(Client(), 1, False, False)["ms"] == 10.0


def test_db_trace_stage_events_capture_hierarchy_peaks_and_versions():
    import tracemalloc

    with db_trace.collect(hierarchy=True) as collector:
        with db_trace.stage("outer"):
            db_trace.count("statements", 2)
            with db_trace.stage("inner"):
                db_trace.count("statements", 3)
                db_trace.observe_version(53)
            db_trace.observe_version(54)
    summary = collector.summary()
    events = {event["stage"]: event for event in summary["stage_events"]}
    assert set(events) == {"outer", "inner"}
    assert events["inner"]["depth"] == 1 and events["outer"]["depth"] == 0
    assert events["inner"]["own"]["statements"] == 3
    assert events["inner"]["subtree"]["statements"] == 3
    assert events["outer"]["own"]["statements"] == 2
    assert events["outer"]["subtree"]["statements"] == 5
    assert events["inner"]["observed_epochs"] == [53]
    assert events["outer"]["observed_epochs"] == [54]
    # The frozen stages view keeps its original innermost-stage attribution.
    assert summary["stages"]["inner"]["statements"] == 3
    assert summary["stages"]["outer"]["statements"] == 2

    tracemalloc.start()
    try:
        with db_trace.collect(peaks="top", hierarchy=True) as top:
            with db_trace.stage("outer"):
                payload = bytearray(4096)
                with db_trace.stage("inner"):
                    inner = bytearray(2048)
                    del inner
                del payload
        with db_trace.collect(peaks="nested", hierarchy=True) as nested:
            with db_trace.stage("outer"):
                payload = bytearray(4096)
                with db_trace.stage("inner"):
                    inner = bytearray(2048)
                    del inner
                del payload
    finally:
        tracemalloc.stop()
    top_events = {event["stage"]: event for event in top.summary()["stage_events"]}
    nested_events = {
        event["stage"]: event for event in nested.summary()["stage_events"]
    }
    assert top_events["outer"]["peak_delta_bytes"] > 0
    assert top_events["inner"]["peak_delta_bytes"] is None
    assert nested_events["outer"]["peak_delta_bytes"] is None
    assert nested_events["inner"]["peak_delta_bytes"] > 0


def test_stage_accounting_records_peaks_versions_and_reads():
    from benchmarks import retrieval_snapshot

    result = retrieval_snapshot.run_stages(
        rounds=1,
        warmup=1,
        subquestions=(2,),
        shadows=(False, True),
        passes=("top", "nested"),
    )
    manifest = result["manifest"]
    assert manifest["format"] == "heartqa.retrieval_stage_accounting.v1"
    assert manifest["state_before"] == manifest["state_after"]
    epoch = manifest["state_before"]["epoch"]
    assert epoch is not None and manifest["state_before"]["published"] > 0
    assert len(result["samples"]) == 8
    by_key = {
        (row["pass"], row["temperature"], row["shadow"], row["stage"]): row
        for row in result["summary"]
    }
    plan = by_key[("top", "warm", False, "plan")]
    assert plan["n"] == 1 and plan["n_present"] == 1
    assert plan["peak_delta_bytes_median"] > 0
    assert plan["own"]["connection_opens"] == 1.0
    assert plan["own"]["epoch_probes"] >= 1.0
    assert plan["observed_epochs"] == [epoch]
    assert plan["request_epochs"] == [epoch]
    retrieve_top = by_key[("top", "warm", False, "retrieve")]
    retrieve_nested = by_key[("nested", "warm", False, "retrieve")]
    assert retrieve_top["peak_delta_bytes_median"] > 0
    assert retrieve_nested["peak_delta_bytes_median"] is None
    recall = by_key[("nested", "warm", False, "recall")]
    assert recall["peak_delta_bytes_median"] > 0
    assert recall["own"]["statements"] > 0 and recall["own"]["vm_steps"] > 0
    assert recall["observed_epochs"] == [epoch]
    assert all(
        row["stage"] != "qualification"
        for row in result["summary"]
        if row["shadow"] is False
    )
    qualification = by_key[("nested", "warm", True, "qualification")]
    assert qualification["n"] == 1
    assert qualification["peak_delta_bytes_median"] > 0
    assert qualification["request_epochs"] == [epoch]
    assert qualification["own"].get("statements", 0) == 0
    assert qualification["own"].get("epoch_probes", 0) == 0
    warm = next(
        sample
        for sample in result["samples"]
        if sample["pass"] == "top" and sample["temperature"] == "warm" and not sample["shadow"]
    )
    assert warm["whole_request_peak_delta_bytes"] > 0
    assert any(event["stage"] == "recall" for event in warm["stage_events"])


def test_forced_retry_accounting_uses_real_business_retry():
    from benchmarks import retrieval_snapshot

    result = retrieval_snapshot.run_retry(
        rounds=1,
        warmup=1,
        scenarios=("single_serial", "compound_serial", "compound_parallel"),
    )
    manifest = result["manifest"]
    assert manifest["state_before"] == manifest["state_after"]
    assert len(result["samples"]) == 3
    summary = {row["scenario"]: row for row in result["summary"]}
    for name in ("single_serial", "compound_serial", "compound_parallel"):
        row = summary[name]
        assert row["attempts"] and row["attempts"][0]["modes"] == ["rag", "sag"]
        assert row["counters"]["connection_opens"] == 1.0
        assert row["counters"].get("snapshot_reads", 0) == 0
        assert row["counters"].get("active_checks", 0) == 0
        assert row["counters"]["epoch_probes"] > 0
    assert summary["single_serial"]["attempts"][0]["where"] == "top"
    assert summary["compound_serial"]["attempts"][0]["where"] == "subanswer[4]"
    retry_single = summary["single_serial"]["stages"]["retry"]
    assert retry_single["occurrences_mean"] == 1.0
    assert retry_single["subtree"].get("connection_opens", 0) == 0
    assert retry_single["subtree"].get("snapshot_reads", 0) == 0
    assert retry_single["subtree"].get("active_checks", 0) == 0
    assert retry_single["subtree"].get("epoch_probes", 0) >= 1
    retry_compound = summary["compound_serial"]["stages"]["retry"]
    assert retry_compound["occurrences_mean"] == 1.0
    assert retry_compound["subtree"].get("connection_opens", 0) == 0
    assert retry_compound["subtree"].get("snapshot_reads", 0) == 0
    compound = next(
        sample for sample in result["samples"] if sample["scenario"] == "compound_serial"
    )
    assert any(event["stage"] == "retry" for event in compound["stage_events"])
    comparison = retrieval_snapshot.compare_retry_runs(result, result)
    cross = comparison["cross_subquestion"]["after"]
    assert cross["counters"]["epoch_probes"] > 0
    assert cross["counters"]["statements"] > 0
    assert cross["counters"].get("connection_opens", 0) == 0


def test_compare_stage_and_retry_runs_expose_before_after_reductions():
    from benchmarks import retrieval_snapshot

    off_stages = retrieval_snapshot.run_stages(
        rounds=1,
        warmup=1,
        subquestions=(2,),
        shadows=(False, True),
        passes=("top",),
        request_snapshot="0",
    )
    on_stages = retrieval_snapshot.run_stages(
        rounds=1,
        warmup=1,
        subquestions=(2,),
        shadows=(False, True),
        passes=("top",),
        request_snapshot="1",
    )
    stage_comparison = retrieval_snapshot.compare_stage_runs(off_stages, on_stages)
    plan = next(
        row
        for row in stage_comparison["rows"]
        if row["pass"] == "top"
        and row["temperature"] == "warm"
        and row["shadow"] is False
        and row["stage"] == "plan"
    )
    assert plan["before"]["own"]["connection_opens"] == 1.0
    assert plan["after"]["own"]["connection_opens"] == 1.0
    assert plan["before"]["peak_delta_bytes_median"] > 0
    assert plan["after"]["peak_delta_bytes_median"] > 0
    assert plan["after"]["observed_epochs"] == [on_stages["manifest"]["state_before"]["epoch"]]
    assert stage_comparison["versions"]["after"]["request_snapshot_env"] == "1"

    off_retry = retrieval_snapshot.run_retry(
        rounds=1,
        warmup=1,
        scenarios=("single_serial", "compound_serial"),
        request_snapshot="0",
    )
    on_retry = retrieval_snapshot.run_retry(
        rounds=1,
        warmup=1,
        scenarios=("single_serial", "compound_serial"),
        request_snapshot="1",
    )
    retry_comparison = retrieval_snapshot.compare_retry_runs(off_retry, on_retry)
    single = retry_comparison["scenarios"]["single_serial"]
    assert single["before"]["counters"]["connection_opens"] > 1.0
    assert single["after"]["counters"]["connection_opens"] == 1.0
    assert single["counters"]["connection_opens"]["reduction"] > 0
    assert single["stages"]["retry"]["before"]["subtree"].get("snapshot_reads", 0) == 1.0
    assert single["stages"]["retry"]["after"]["subtree"].get("snapshot_reads", 0) == 0
    assert retry_comparison["cross_subquestion"]["before"]["counters"]["connection_opens"] > 0
    assert retry_comparison["cross_subquestion"]["after"]["counters"].get("connection_opens", 0) == 0
