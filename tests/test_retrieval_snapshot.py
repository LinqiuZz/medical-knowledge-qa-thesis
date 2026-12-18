"""Issue #40: request-level retrieval snapshot reuse (offline, temp DB)."""

import pytest
from fastapi.testclient import TestClient

from app import db_trace, qa, source_contract, store
from app.main import app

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
    assert counters["connection_opens"] == 18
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
    assert body["subanswers"][0]["trace"]["qualification_shadow"]["status"] == "skipped"
    assert counters["connection_opens"] == 1
    assert counters["snapshot_reads"] == 0
    assert counters["active_checks"] == 0
    assert counters["view_reloads"] == 1
    assert counters["withdrawn_scans"] == 0  # qualification shadow skipped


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
