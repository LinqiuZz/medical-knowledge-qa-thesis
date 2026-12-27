"""Unified publication consistency & failure-recovery tests (issue #36).

Covers single-revision vs batch HTTP parity, order-independent batch conflicts,
staged failure injection (backup, graph sync, graph verification, SQLite commit,
synthetic-embedding vector refresh + retry), startup/restart recovery, no-Neo4j
local mode, real-path concurrent readers & writers, shared-entity single-source
withdrawal across QA/Wiki/Explore/Graph/Evidence/Relation trace, mock-driver
KnowledgeGraph.synced_revisions (including empty-set outage), SimpleNamespace
graph adapter compatibility, and an opt-in ECG_TEST_BOLT live Neo4j case.
Structured batch-outcome audit, the single graph revision-capability predicate,
and the shared single-revision publish/rollback transition are covered too.
"""

from __future__ import annotations

import json
import os
import sqlite3
import threading
import time
from types import SimpleNamespace
from uuid import uuid4

import numpy as np
import pytest
from fastapi import HTTPException
from fastapi.testclient import TestClient
from neo4j.exceptions import ServiceUnavailable

from app import (
    attachments,
    auth,
    backup,
    embeddings,
    publication,
    source_contract,
    store,
    vector_index,
    workflow,
)
from app.graph import GraphUnavailable, KnowledgeGraph
from app.main import create_app
from app.models import Article, Question
from app.recall import Recall
from app.api import questions


class FakeGraph:
    """In-memory revision-scoped graph mirroring Neo4j's visibility & query contract."""

    def __init__(
        self, *, fail_sync: Exception | None = None, drop_after_sync: bool = False
    ):
        self.driver = object()
        self.fail_sync = fail_sync
        self.drop_after_sync = drop_after_sync
        self.revisions: dict[str, Article] = {}
        self.sync_calls: list[list[str]] = []

    def sync(self, articles: dict[str, Article]):
        self.sync_calls.append(sorted(articles))
        if self.fail_sync is not None:
            raise self.fail_sync
        if not self.drop_after_sync:
            self.revisions.update(articles)

    def synced_revisions(self, revisions):
        return {str(rid) for rid in revisions if str(rid) in self.revisions}

    def _require(self, revisions):
        missing = [rid for rid in revisions if rid not in self.revisions]
        if missing:
            raise GraphUnavailable("图谱尚未同步当前资料版本")

    def retrieve(self, anchors, revisions, limit):
        self._require(revisions)
        anchor_set = set(anchors)
        rows = []
        for rid in revisions:
            article = self.revisions[rid]
            for idx, passage in enumerate(article.passages, 1):
                pid = f"{rid}.{idx}"
                hit = anchor_set & set(passage.entities)
                paths = [
                    {
                        "from": rel.subject,
                        "predicate": rel.predicate,
                        "to": rel.object,
                        "support": pid,
                    }
                    for rel in passage.relations
                    if rel.subject in anchor_set or rel.object in anchor_set
                ]
                if hit or paths:
                    rows.append(
                        {
                            "id": pid,
                            "hops": 0 if hit else 1,
                            "coverage": len(hit) or 1,
                            "paths": paths,
                            "primaryMatch": 1 if passage.entities[0] in anchor_set else 0,
                            "sortKey": f"{article.source}:{idx:04d}",
                        }
                    )
        return rows[:limit]

    def neighborhood(self, anchors, revisions, limit):
        self._require(revisions)
        anchor_set = set(anchors)
        edges = []
        for rid in revisions:
            article = self.revisions[rid]
            for idx, passage in enumerate(article.passages, 1):
                pid = f"{rid}.{idx}"
                for rel in passage.relations:
                    if rel.subject in anchor_set or rel.object in anchor_set:
                        edges.append(
                            {
                                "src": rel.subject,
                                "predicate": rel.predicate,
                                "dst": rel.object,
                                "support": pid,
                            }
                        )
        return edges[:limit]

    def close(self):
        return None


def _article(
    source: str = "pub36",
    tag: str = "t1",
    version: str = "v1",
    *,
    entity_name: str | None = None,
    entity_id: str | None = None,
    second_id: str | None = None,
    second_name: str | None = None,
    predicate: str = "连接",
) -> Article:
    a = entity_id or f"P36_{tag}_A"
    b = second_id or f"P36_{tag}_B"
    name_a = entity_name or f"发布甲{tag}"
    name_b = second_name or f"发布乙{tag}"
    return Article.model_validate(
        {
            "source": source,
            "title": f"统一发布测试 {tag} {version}",
            "publisher": "发布测试出版社",
            "url": f"https://example.org/p36/{source}#{version}",
            "entities": [
                {"id": a, "name": name_a, "kind": "结构"},
                {"id": b, "name": name_b, "kind": "结构"},
            ],
            "passages": [
                {
                    "section": "第1章 第1节",
                    "excerpt": f"{name_a}{predicate}{name_b}。{version} tok{tag}{version}",
                    "summary": f"{name_a}定义摘要，{name_a}{predicate}{name_b}。{version} tok{tag}{version}",
                    "terms": [name_a, name_b],
                    "entities": [a, b],
                    "relations": [
                        {"subject": a, "predicate": predicate, "object": b}
                    ],
                    "kind": "definition",
                }
            ],
        }
    )


def _contract_payload(item: Article) -> dict:
    return {
        "article": item.model_dump(mode="json"),
        "declaration": {
            "source_type": "textbook",
            "license_scope": "CC BY 4.0；仅摘要和短摘可发布",
            "publication_allowed": True,
            "edition": "2026 第1版",
            "responsible": "来源维护员",
            "locations": [
                {
                    "passage": 1,
                    "chapter": "第1章 第1节",
                    "page": "p.1",
                    "locator": f"https://example.org/p36/{item.source}#p1",
                }
            ],
        },
    }


def _register_and_approve(
    item: Article, reviewer: str = "editor", *, approve: bool = True
) -> str:
    digest = source_contract.article_digest(item)
    decl = source_contract.make_declaration(
        item,
        source_type="textbook",
        license_scope="CC BY 4.0；仅摘要和短摘可发布",
        publication_allowed=True,
        edition="2026 第1版",
        responsible="来源维护员",
        locations=[
            {
                "passage": 1,
                "chapter": "第1章 第1节",
                "page": "p.1",
                "locator": f"https://example.org/p36/{item.source}#p1",
            }
        ],
        review_status="pending",
    )
    with store.database(True) as db:
        source_contract.register(db, decl)
        if approve:
            source_contract.approve(db, item.source, digest, reviewer, "核对通过")
    return digest


def _register_pending(item: Article) -> str:
    return _register_and_approve(item, approve=False)


def _seed_fake_graph() -> FakeGraph:
    graph = FakeGraph()
    with store.database() as db:
        graph.sync(store.published(db))
    graph.sync_calls.clear()
    return graph


@pytest.fixture
def kb(tmp_path, monkeypatch):
    monkeypatch.setenv("ECG_DB", str(tmp_path / "kb.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    for name in (
        "NEO4J_URI",
        "JEV_API_KEY",
        "TYPESAFE_API_KEY",
        "WEMM_API_KEY",
        "LINGSHU_API_KEY",
        "QWEN_RERANK_API_KEY",
    ):
        monkeypatch.delenv(name, raising=False)
    store.init()
    return tmp_path


@pytest.fixture
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("ECG_DB", str(tmp_path / "http.sqlite3"))
    monkeypatch.setenv("ECG_ATTACHMENT_DIR", str(tmp_path / "uploads"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    for name in (
        "NEO4J_URI",
        "JEV_API_KEY",
        "TYPESAFE_API_KEY",
        "WEMM_API_KEY",
        "LINGSHU_API_KEY",
        "QWEN_RERANK_API_KEY",
    ):
        monkeypatch.delenv(name, raising=False)
    for name in (
        "HEARTQA_LOGIN_PER_MINUTE",
        "HEARTQA_REGISTER_PER_MINUTE",
        "HEARTQA_GUEST_PER_MINUTE",
    ):
        monkeypatch.setenv(name, "1000")
    with TestClient(create_app()) as test_client:
        yield test_client


LOCAL_QUERY = dict(
    question="心电图是什么？", mode="rag", decision="local", generator="extract", semantic=False
)


@pytest.fixture
def reader(client):
    response = client.post(
        "/api/auth/register", json={"username": "reader", "password": uuid4().hex}
    ).raise_for_status()
    return {"Authorization": "Bearer " + response.json()["access_token"]}


@pytest.mark.parametrize("stream", [False, True])
@pytest.mark.parametrize("owner", ["guest", "reader", "no_history"])
def test_withdraw_during_attachment_processing(client, reader, monkeypatch, stream, owner):
    headers = {} if owner == "guest" else reader
    upload = client.post(
        "/api/attachments?semantic=false",
        headers=headers,
        files={"file": ("sample.txt", "心电图例子。".encode(), "text/plain")},
    ).raise_for_status().json()
    body = dict(LOCAL_QUERY, attachments=[upload["id"]], save_history=owner != "no_history")
    url = "/api/qa/stream" if stream else "/api/qa"

    def events(response):
        return [json.loads(line[6:]) for line in response.text.splitlines() if line.startswith("data: ")]

    initial = client.post(url, headers=headers, json=body).raise_for_status()
    result = events(initial)[-1]["data"] if stream else initial.json()
    assert result["status"] == "answered" and result["references"]
    card = result["citations"][0]
    assert client.get("/api/evidence/" + card["id"]).status_code == 200
    original = attachments.references_report

    def withdraw(*args, **kwargs):
        publication.withdraw(card["revision"], "editor")
        return original(*args, **kwargs)

    monkeypatch.setattr(attachments, "references_report", withdraw)
    response = client.post(url, headers=headers, json=body)
    assert client.get("/api/evidence/" + card["id"]).status_code == 404
    if stream:
        terminal = [e for e in events(response) if e["type"] in {"error", "result"}]
        assert [e["type"] for e in terminal] == ["error"]
        assert terminal[0]["status"] == 409
    else:
        assert response.status_code == 409
    assert client.get("/api/history", headers=reader).json()["total"] == int(owner == "reader")


def test_missing_citation_revision_fails_closed_without_history(client, reader, monkeypatch):
    original = questions.answer

    def missing_revision(*args, **kwargs):
        result = original(*args, **kwargs)
        del result["citations"][0]["revision"]
        return result

    monkeypatch.setattr(questions, "answer", missing_revision)
    response = client.post("/api/qa", headers=reader, json=LOCAL_QUERY)
    assert response.status_code == 409
    assert client.get("/api/history", headers=reader).json()["total"] == 0


def test_fallback_rechecks_unpublished_support_before_history(client, reader, monkeypatch):
    original = questions.answer
    body = dict(LOCAL_QUERY, generator="lingshu", question="P波是什么？QRS波群是什么？")

    def expire_support(q, *args, **kwargs):
        result = original(q, *args, **kwargs)
        assert len(result["subanswers"]) == 2 and result["status"] == "answered"
        cited = {card["revision"] for card in result["citations"]}
        with store.database() as db:
            rid = next(iter(store.active_ids(db) - cited))
        result["subanswers"][1]["contract"]["source_revisions"][rid + ".1"] = rid
        publication.withdraw(rid, "editor")
        return result

    monkeypatch.setattr(questions, "answer", expire_support)
    response = client.post("/api/qa", headers=reader, json=body)
    assert response.status_code == 409
    assert client.get("/api/history", headers=reader).json()["total"] == 0


@pytest.mark.parametrize("expanded", [False, True])
@pytest.mark.parametrize("change", ["none", "draft", "withdraw", "restore", "rollback", "unrelated"])
def test_compare_requires_one_publication(client, reader, monkeypatch, expanded, change):
    graph = _seed_fake_graph()
    monkeypatch.setattr(client.app.state, "graph", graph)
    card = client.post("/api/qa", json=LOCAL_QUERY).json()["citations"][0]
    rid = card["revision"]
    with store.database() as db:
        articles = store.published(db)
    if change == "unrelated":
        rid = next(k for k in articles if k != rid)
    article = articles[rid].model_copy(deep=True)
    article.title += " v2"
    original = questions.answer

    def switch(q, *args, **kwargs):
        if q.mode != "rag":
            return original(q, *args, **kwargs)
        if change in {"draft", "rollback", "unrelated"}:
            with store.database(True) as db:
                new = store.create(db, article, rid, "editor")
            if change != "draft":
                publication.publish(new, "editor", graph)
        result = original(q, *args, **kwargs)
        if change in {"withdraw", "restore"}:
            publication.withdraw(rid, "editor")
        if change in {"restore", "rollback", "unrelated"}:
            publication.rollback(rid, "editor", graph)
        return result

    monkeypatch.setattr(questions, "answer", switch)
    response = client.post(
        "/api/qa/compare", headers=reader, json=LOCAL_QUERY, params={"expanded": expanded}
    )
    success = change in {"none", "draft"}
    if success:
        data = response.raise_for_status().json()
        for mode in (("rag", "sag", "hybrid") if expanded else ("rag", "sag")):
            assert data[mode]["status"] == "answered"
            for citation in data[mode]["citations"]:
                assert citation["revision"] in data["revisions"]
                assert client.get("/api/evidence/" + citation["id"]).status_code == 200
    else:
        assert response.status_code == 409
        assert "资料发生更新" in response.json()["detail"]
    assert client.get("/api/history", headers=reader).json()["total"] == int(success)


@pytest.fixture
def admin(client):
    password = uuid4().hex
    auth.set_admin("editor", password)
    response = client.post(
        "/api/auth/login", json={"username": "editor", "password": password}
    )
    assert response.status_code == 200
    return {"Authorization": "Bearer " + response.json()["access_token"]}


def test_duplicate_source_and_order_independent_entity_conflict_rejected_as_group(kb):
    a1 = _article("dup_src", "d1", "v1")
    a2 = _article("dup_src", "d1", "v2")
    _register_and_approve(a1)
    _register_and_approve(a2)

    graph = _seed_fake_graph()
    result = publication.publish_batch([a1, a2], "editor", graph)
    assert result["created"] == []
    assert result["batch_id"] is None
    assert result["rejected"] == {"dup_src": ["duplicate_source_in_batch"]}
    assert result["vector_refresh"] == "skipped"
    assert graph.sync_calls == []
    with store.database() as db:
        assert store.active(db, "dup_src") is None
        actions = [
            r["action"] for r in db.execute("SELECT action FROM audit ORDER BY id DESC LIMIT 5")
        ]
        assert "batch_publish_rejected" in actions

    # Order-independent intra-batch entity conflict: both directions reject both sources.
    ord_a = _article("ord_a", "oa", "v1", entity_id="SHARED_BATCH", entity_name="名称甲")
    ord_b = _article("ord_b", "ob", "v1", entity_id="SHARED_BATCH", entity_name="名称乙")
    _register_and_approve(ord_a)
    _register_and_approve(ord_b)
    ab = publication.publish_batch([ord_a, ord_b], "editor", graph)
    ba = publication.publish_batch([ord_b, ord_a], "editor", graph)
    assert ab["created"] == ba["created"] == []
    assert ab["rejected"] == ba["rejected"] == {
        "ord_a": ["entity_conflict"],
        "ord_b": ["entity_conflict"],
    }

    # Explicit staged_rid validation fails closed instead of generating silent UUIDs.
    with store.database(True) as db:
        with pytest.raises(ValueError):
            store.create(db, ord_a, None, "editor", _rid="  ")
        with pytest.raises(ValueError):
            publication.apply_batch(db, [ord_a], "editor", _staged_rids={})


def test_stage_graph_backfills_missing_active_revisions_and_supports_adapters(kb):
    # Start with an empty FakeGraph (simulating Neo4j offline during startup).
    item = _article("backfill_src", "bf", "v1")
    _register_and_approve(item)
    stale_graph = FakeGraph()
    out = publication.publish_batch([item], "editor", stale_graph)
    assert len(out["created"]) == 1
    with store.database() as db:
        avail = publication.index_availability(db, stale_graph)
        assert avail["neo4j"]["state"] == "ready"
        assert avail["neo4j"]["expected"] == avail["neo4j"]["synced"]
        assert avail["neo4j"]["missing"] == []
        # Graph retrieve succeeds across the entire active publication set.
        assert stale_graph.retrieve(["P36_bf_A"], list(store.published(db)), 5)

    # Instance-level SimpleNamespace graph adapters must not crash with AttributeError.
    ns_revs = set(stale_graph.revisions)
    ns_graph = SimpleNamespace(
        driver=object(),
        sync=lambda batch: ns_revs.update(batch),
        synced_revisions=lambda revs: {r for r in revs if r in ns_revs},
    )
    item2 = _article("ns_src", "ns", "v1")
    _register_and_approve(item2)
    ns_out = publication.publish_batch([item2], "editor", ns_graph)
    assert len(ns_out["created"]) == 1
    with store.database() as db:
        ns_avail = publication.index_availability(db, ns_graph)
        assert ns_avail["neo4j"]["state"] == "ready"

    ns_nodrv = SimpleNamespace(
        driver=None,
        synced_revisions=lambda revs: set(revs),
    )
    with store.database() as db:
        assert publication.index_availability(db, ns_nodrv)["neo4j"]["state"] == "ready"


def test_knowledge_graph_synced_revisions_empty_set_detects_outage(kb):
    class DeadDriver:
        def session(self, database=None):
            raise ServiceUnavailable("neo4j down")

    kg = KnowledgeGraph()
    kg.driver = DeadDriver()

    # Retire all published revisions to reach an empty active set.
    with store.database(True) as db:
        for rid in list(store.published(db)):
            store.retire(db, rid, "editor")

    with store.database() as db:
        avail = publication.index_availability(db, kg)
        assert avail["sqlite"]["revisions"] == 0
        assert avail["fts"]["state"] == "empty"
        assert avail["neo4j"]["state"] == "unavailable"
        assert avail["neo4j"]["reason"] == "graph_unavailable"


def test_no_neo4j_local_mode_works_end_to_end(kb):
    kg = KnowledgeGraph()
    assert kg.driver is None
    item = _article("local_only", "lo", "v1")
    _register_and_approve(item)
    out = publication.publish_batch([item], "editor", kg)
    assert len(out["created"]) == 1
    rid = out["created"][0]
    with store.database() as db:
        avail = publication.index_availability(db, kg)
        assert avail["sqlite"]["state"] == "ready"
        assert avail["fts"]["state"] == "ready"
        assert avail["neo4j"]["state"] == "unavailable"
        assert avail["neo4j"]["reason"] == "not_configured"
    ans = workflow.answer(
        Question(question="发布甲lo是什么？", mode="auto", decision="local"),
        Recall(kg),
    )
    assert ans["status"] == "answered"
    assert any(c["id"] == f"{rid}.1" for c in ans["citations"])


def test_recheck_guard_blocks_concurrent_review_change_and_writer_mutex(kb, monkeypatch):
    # During _stage_graph, approve a previously pending article in the same batch;
    # the write-transaction recheck must abort with 409 instead of publishing an
    # unsynced revision.
    good = _article("rc_good", "rcg", "v1")
    pending = _article("rc_pend", "rcp", "v1")
    _register_and_approve(good)
    pend_digest = source_contract.article_digest(pending)
    with store.database(True) as db:
        source_contract.register(
            db,
            source_contract.make_declaration(
                pending,
                source_type="textbook",
                license_scope="CC BY 4.0",
                publication_allowed=True,
                edition="2026",
                responsible="维护员",
                locations=[
                    {
                        "passage": 1,
                        "chapter": "第1章",
                        "page": "p.1",
                        "locator": "https://example.org/p36/rc_pend#p1",
                    }
                ],
                review_status="pending",
            ),
        )

    graph = _seed_fake_graph()
    orig_sync = graph.sync

    def sync_and_approve(batch):
        orig_sync(batch)
        with store.database(True) as db:
            source_contract.approve(db, pending.source, pend_digest, "editor", "late")

    monkeypatch.setattr(graph, "sync", sync_and_approve)
    with pytest.raises(HTTPException) as exc:
        publication.publish_batch([good, pending], "editor", graph)
    assert exc.value.status_code == 409
    with store.database() as db:
        assert store.active(db, "rc_good") is None
        assert store.active(db, "rc_pend") is None

    # Concurrent writers are serialized by publication._changes.
    monkeypatch.setattr(graph, "sync", orig_sync)
    w1 = _article("wr_1", "w1", "v1")
    w2 = _article("wr_2", "w2", "v1")
    _register_and_approve(w1)
    _register_and_approve(w2)
    in_sync = threading.Event()
    release_sync = threading.Event()
    second_started = threading.Event()
    second_entered_sync = threading.Event()

    def slow_sync(batch):
        if any(a.source == "wr_1" for a in batch.values()):
            in_sync.set()
            release_sync.wait(timeout=5)
        else:
            second_entered_sync.set()
        orig_sync(batch)

    monkeypatch.setattr(graph, "sync", slow_sync)
    results = {}

    def run_first():
        results["first"] = publication.publish_batch([w1], "editor", graph)

    def run_second():
        second_started.set()
        results["second"] = publication.publish_batch([w2], "editor", graph)

    t1 = threading.Thread(target=run_first)
    t2 = threading.Thread(target=run_second)
    t1.start()
    assert in_sync.wait(timeout=5)
    t2.start()
    assert second_started.wait(timeout=5)
    time.sleep(0.05)
    # Second writer must still be blocked on _changes while first is inside sync.
    assert not second_entered_sync.is_set()
    release_sync.set()
    t1.join(timeout=5)
    t2.join(timeout=5)
    assert len(results["first"]["created"]) == 1
    assert len(results["second"]["created"]) == 1


def test_failure_injection_backup_graph_sqlite_and_synthetic_vector_recovery(
    kb, monkeypatch
):
    v1 = _article("fail_src", "f1", "v1")
    v2 = _article("fail_src", "f1", "v2")
    _register_and_approve(v1)
    _register_and_approve(v2)
    graph = _seed_fake_graph()

    # Enable offline synthetic embeddings (no network calls).
    monkeypatch.setenv("WEMM_API_KEY", "synthetic-offline-key")
    monkeypatch.setattr(
        embeddings,
        "embed_texts",
        lambda texts, **kw: [np.array([1.0, 0.0, 0.0, 0.0], dtype="<f4") for _ in texts],
    )
    monkeypatch.setattr(embeddings, "dimensions", lambda: 4)

    first = publication.publish_batch([v1], "editor", graph)
    rid1 = first["created"][0]
    vector_index.build()
    with store.database() as db:
        before_digest = source_contract.publication_digest(db)
        avail0 = publication.index_availability(db, graph)
        assert avail0["vector"]["status"] == "ready"
        assert avail0["neo4j"]["state"] == "ready"

    # 1) Backup failure -> untouched at v1.
    real_snapshot = backup.snapshot
    monkeypatch.setattr(
        backup, "snapshot", lambda: (_ for _ in ()).throw(OSError("disk full"))
    )
    with pytest.raises(OSError, match="disk full"):
        publication.publish_batch([v2], "editor", graph)
    with store.database() as db:
        assert store.active(db, "fail_src") == rid1
        assert source_contract.publication_digest(db) == before_digest
    monkeypatch.setattr(backup, "snapshot", real_snapshot)

    # 2) Graph sync failure -> untouched at v1.
    graph.fail_sync = GraphUnavailable("Neo4j unreachable")
    with pytest.raises(GraphUnavailable):
        publication.publish_batch([v2], "editor", graph)
    with store.database() as db:
        assert store.active(db, "fail_src") == rid1
    graph.fail_sync = None

    # 3) Graph post-sync verification missing revision -> blocked.
    graph.drop_after_sync = True
    with pytest.raises(GraphUnavailable, match="缺少目标资料版本"):
        publication.publish_batch([v2], "editor", graph)
    with store.database() as db:
        assert store.active(db, "fail_src") == rid1
    graph.drop_after_sync = False

    # 4) SQLite commit failure -> atomic rollback to v1.
    real_apply = publication.apply_batch

    def failing_apply(con, articles, actor, *, _staged_rids=None, _plan=None):
        real_apply(con, articles, actor, _staged_rids=_staged_rids, _plan=_plan)
        raise sqlite3.OperationalError("simulated sqlite write failure")

    monkeypatch.setattr(publication, "apply_batch", failing_apply)
    with pytest.raises(sqlite3.OperationalError):
        publication.publish_batch([v2], "editor", graph)
    monkeypatch.setattr(publication, "apply_batch", real_apply)
    with store.database() as db:
        assert store.active(db, "fail_src") == rid1
        assert source_contract.publication_digest(db) == before_digest

    # 5) Vector refresh failure -> SQLite/FTS/Graph committed at v2, vector explicitly
    # reports partial/stale until rebuilt; QA does not mix retired v1 vectors.
    class BrokenJobs:
        def refresh(self):
            raise RuntimeError("vector queue unavailable")

    recovered = publication.publish_batch([v2], "editor", graph, jobs=BrokenJobs())
    assert len(recovered["created"]) == 1
    rid2 = recovered["created"][0]
    assert recovered["vector_refresh"] == "failed"
    with store.database() as db:
        assert store.active(db, "fail_src") == rid2
        avail_degraded = publication.index_availability(db, graph)
        assert avail_degraded["sqlite"]["state"] == "ready"
        assert avail_degraded["fts"]["state"] == "ready"
        assert avail_degraded["neo4j"]["state"] == "ready"
        assert avail_degraded["vector"]["status"] in ("partial", "stale")
        actions = [
            r["action"]
            for r in db.execute("SELECT action FROM audit ORDER BY id DESC LIMIT 10")
        ]
        assert "batch_publish" in actions
        assert "vector_refresh_failed" in actions

    qa_partial = workflow.answer(
        Question(question="发布甲f1是什么？", mode="rag", decision="local", semantic=True),
        Recall(graph),
    )
    assert qa_partial["status"] == "answered"
    assert all(c["revision"] != rid1 for c in qa_partial["citations"])

    # Retry vector rebuild -> all 4 projections return to ready.
    vector_index.build()
    with store.database() as db:
        avail_ready = publication.index_availability(db, graph)
        assert avail_ready["sqlite"]["state"] == "ready"
        assert avail_ready["fts"]["state"] == "ready"
        assert avail_ready["neo4j"]["state"] == "ready"
        assert avail_ready["vector"]["status"] == "ready"

    # When stored vectors exist on disk for retired revisions only (0 active cards match),
    # both availability() and search() explicitly report "stale" (not "not_indexed").
    orphan_card = {
        "orphan.1": {
            "title": "未索引新版本",
            "section": "第9章",
            "summary": "尚未写入向量的全新段落",
            "terms": ["未索引"],
            "excerpt": "全新内容",
        }
    }
    hits, meta = vector_index.search("未索引", orphan_card, 5)
    assert hits == []
    assert meta["status"] == "stale"
    assert vector_index.availability(orphan_card)["status"] == "stale"


def test_restart_recovery_restores_stale_graph_and_vectors(tmp_path, monkeypatch):
    monkeypatch.setenv("ECG_DB", str(tmp_path / "restart.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    monkeypatch.setenv("WEMM_API_KEY", "synthetic-offline-key")
    monkeypatch.delenv("NEO4J_URI", raising=False)
    monkeypatch.setattr(
        embeddings,
        "embed_texts",
        lambda texts, **kw: [np.array([1.0, 0.0, 0.0, 0.0], dtype="<f4") for _ in texts],
    )
    monkeypatch.setattr(embeddings, "dimensions", lambda: 4)

    store.init()
    item = _article("restart_src", "rs", "v1")
    _register_and_approve(item)
    publication.publish_batch([item], "editor", KnowledgeGraph())

    # Simulate restart with a fresh Neo4j graph missing all revisions & unbuilt vectors.
    recovered_graph = FakeGraph()
    app = create_app(graph_factory=lambda: recovered_graph)
    with TestClient(app) as c:
        # Wait briefly for lifespan automatic vector refresh job to finish.
        deadline = time.monotonic() + 5.0
        while time.monotonic() < deadline:
            with store.database() as db:
                avail = publication.index_availability(db, recovered_graph)
            if avail["neo4j"]["state"] == "ready" and avail["vector"]["status"] == "ready":
                break
            time.sleep(0.05)
        assert avail["sqlite"]["state"] == "ready"
        assert avail["fts"]["state"] == "ready"
        assert avail["neo4j"]["state"] == "ready"
        assert avail["vector"]["status"] == "ready"
        assert c.get("/health").status_code == 200


def test_concurrent_readers_on_real_qa_and_wiki_never_mix_versions(kb):
    items = [_article(f"conc_{i}", f"c{i}", "v1") for i in range(3)]
    for item in items:
        _register_and_approve(item)
    graph = _seed_fake_graph()

    errors: list[Exception] = []
    stop = threading.Event()

    def reader():
        try:
            while not stop.is_set():
                with store.database() as db:
                    articles, _, cards, _ = store.snapshot(db)
                    active_revs = set(articles)
                    assert {card["revision"] for card in cards.values()} <= active_revs
                    lex_revs = {
                        row[0].rpartition(".")[0]
                        for row in db.execute("SELECT pid FROM lex")
                    }
                    assert lex_revs == active_revs
                ans = workflow.answer(
                    Question(question="P波是什么？", mode="rag", decision="local"),
                    Recall(graph),
                )
                assert ans["status"] in ("answered", "insufficient")
                if ans["status"] == "insufficient":
                    assert "重新查询" in ans["answer"]
                    assert ans["claims"] == [] and ans["citations"] == []
                else:
                    assert ans["citations"]
        except Exception as exc:  # pragma: no cover
            errors.append(exc)

    threads = [threading.Thread(target=reader) for _ in range(3)]
    for t in threads:
        t.start()
    try:
        out = publication.publish_batch(items, "editor", graph)
        assert len(out["created"]) == 3
        assert publication.withdraw(out["created"][0], "editor") is True
        assert publication.rollback(out["created"][0], "editor", graph) is True
    finally:
        stop.set()
        for t in threads:
            t.join(timeout=5)
    assert errors == []


def test_http_single_vs_batch_parity_shared_entity_withdrawal_and_graph_sync(
    client, admin
):
    graph = _seed_fake_graph()
    client.app.state.graph = graph

    # Single-revision HTTP flow: draft -> review -> publish -> idempotent replay.
    single_a = _article("single_src", "sg", "v1", entity_id="P36_SHARED", entity_name="共享结构")
    reg_s = client.post(
        "/api/admin/source-contracts", headers=admin, json=_contract_payload(single_a)
    )
    assert reg_s.status_code == 201
    dig_s = reg_s.json()["digest"]
    rev_s = client.post(
        f"/api/admin/source-contracts/{single_a.source}/{dig_s}/review",
        headers=admin,
        json={"decision": "approved", "note": "单篇审批"},
    )
    assert rev_s.status_code == 200
    draft_s = client.post(
        "/api/revisions",
        headers=admin,
        json={"article": single_a.model_dump(mode="json"), "base_revision": None},
    )
    assert draft_s.status_code == 201
    rid_s = draft_s.json()["revision"]
    pub_s1 = client.post(f"/api/revisions/{rid_s}/publish", headers=admin)
    pub_s2 = client.post(f"/api/revisions/{rid_s}/publish", headers=admin)
    assert pub_s1.status_code == 200 and pub_s1.json() == pub_s2.json()

    # Single-revision entity conflict returns 409.
    conflict_item = _article(
        "single_bad", "sb", "v1", entity_id="P36_SHARED", entity_name="冲突共享名"
    )
    reg_c = client.post(
        "/api/admin/source-contracts", headers=admin, json=_contract_payload(conflict_item)
    )
    assert reg_c.status_code == 201
    dig_c = reg_c.json()["digest"]
    client.post(
        f"/api/admin/source-contracts/{conflict_item.source}/{dig_c}/review",
        headers=admin,
        json={"decision": "approved", "note": "测试冲突"},
    )
    draft_c = client.post(
        "/api/revisions",
        headers=admin,
        json={"article": conflict_item.model_dump(mode="json"), "base_revision": None},
    )
    assert client.post(
        f"/api/revisions/{draft_c.json()['revision']}/publish", headers=admin
    ).status_code == 409

    # Batch HTTP flow: P36_HG_TARGET is primary subject and links to P36_SHARED,
    # sharing P36_SHARED with single_src so single-source withdrawal can be checked.
    good = _article(
        "http_good",
        "hg",
        "v1",
        entity_id="P36_HG_TARGET",
        entity_name="目标结构hg",
        second_id="P36_SHARED",
        second_name="共享结构",
    )
    pending = _article("http_pend", "hp", "v1")
    unreg = _article("http_unreg", "hu", "v1")
    reg_g = client.post(
        "/api/admin/source-contracts", headers=admin, json=_contract_payload(good)
    )
    assert reg_g.status_code == 201
    dig_g = reg_g.json()["digest"]
    assert (
        client.post(
            f"/api/admin/source-contracts/{good.source}/{dig_g}/review",
            headers=admin,
            json={"decision": "approved", "note": "批量审批"},
        ).status_code
        == 200
    )
    audit_rows = client.get("/api/admin/audit?limit=15", headers=admin).json()
    assert any(r["action"] == "source_contract_review" for r in audit_rows)
    assert (
        client.post(
            "/api/admin/source-contracts", headers=admin, json=_contract_payload(pending)
        ).status_code
        == 201
    )

    # Graph outage blocks batch import with 503 and leaves SQLite untouched.
    graph.fail_sync = GraphUnavailable("模拟图谱不可用")
    failed = client.post(
        "/api/admin/source-contracts/import",
        headers=admin,
        json={
            "articles": [
                good.model_dump(mode="json"),
                pending.model_dump(mode="json"),
                unreg.model_dump(mode="json"),
                conflict_item.model_dump(mode="json"),
                single_a.model_dump(mode="json"),
            ]
        },
    )
    assert failed.status_code == 503
    with store.database() as db:
        assert store.active(db, "http_good") is None

    # Recover graph and retry -> publishes good, skips single_a, rejects pending/unreg/conflict.
    graph.fail_sync = None
    ok = client.post(
        "/api/admin/source-contracts/import",
        headers=admin,
        json={
            "articles": [
                good.model_dump(mode="json"),
                pending.model_dump(mode="json"),
                unreg.model_dump(mode="json"),
                conflict_item.model_dump(mode="json"),
                single_a.model_dump(mode="json"),
            ]
        },
    )
    assert ok.status_code == 200
    payload = ok.json()
    assert len(payload["created"]) == 1
    assert payload["skipped"] == {"single_src": "already_published"}
    assert payload["rejected"] == {
        "http_pend": ["unreviewed"],
        "http_unreg": ["unregistered_contract"],
        "single_bad": ["entity_conflict"],
    }
    rid_g = payload["created"][0]

    avail = client.get("/api/admin/knowledge/availability", headers=admin).json()
    assert avail["neo4j"]["state"] == "ready"
    assert avail["fts"]["state"] == "ready"

    # Before withdrawal: visible in Wiki, Evidence, Explore, Graph, QA (rag + sag) & trace_relation.
    assert client.get(f"/api/evidence/{rid_g}.1").status_code == 200
    assert client.get("/api/wiki/P36_HG_TARGET").status_code == 200
    explore_before = client.get("/api/explore/P36_SHARED?depth=1&limit=20").json()
    assert any(e["support"] == f"{rid_g}.1" for e in explore_before["edges"])
    with store.database() as db:
        rel_trace = source_contract.trace_relation(db, f"{rid_g}.1", 0)
        assert rel_trace["relation"]["subject"] == "P36_HG_TARGET"
        assert rel_trace["relation"]["object"] == "P36_SHARED"

    qa_sag_before = client.post(
        "/api/qa", json={"question": "目标结构hg是什么？", "mode": "sag"}
    )
    assert qa_sag_before.status_code == 200
    assert any(c["id"] == f"{rid_g}.1" for c in qa_sag_before.json()["citations"])

    # Withdraw only http_good (P36_SHARED remains live via single_src, while P36_HG_TARGET and rid_g.1 disappear).
    wd = client.post(f"/api/revisions/{rid_g}/withdraw", headers=admin)
    assert wd.status_code == 200 and wd.json()["state"] == "withdrawn"

    assert client.get(f"/api/evidence/{rid_g}.1").status_code == 404
    assert client.get("/api/wiki/P36_HG_TARGET").status_code == 404
    # Shared entity Wiki stays alive via single_src, but must not retain withdrawn
    # sections, relations or related entities.
    shared_wiki = client.get("/api/wiki/P36_SHARED")
    assert shared_wiki.status_code == 200
    wiki_body = shared_wiki.json()
    assert all(s["citation"] != f"{rid_g}.1" for s in wiki_body["sections"])
    assert all(r["citation"] != f"{rid_g}.1" for r in wiki_body["relations"])
    assert "P36_HG_TARGET" not in wiki_body["related"]
    explore_after = client.get("/api/explore/P36_SHARED?depth=1&limit=20").json()
    assert all(e["support"] != f"{rid_g}.1" for e in explore_after["edges"])

    for mode in ("rag", "sag"):
        qa_after = client.post(
            "/api/qa", json={"question": "目标结构hg是什么？", "mode": mode}
        )
        assert qa_after.status_code == 200
        assert qa_after.json()["status"] != "answered"
        assert all(c["id"] != f"{rid_g}.1" for c in qa_after.json()["citations"])

    with store.database() as db:
        with pytest.raises(source_contract.CitationUnavailable):
            source_contract.trace_citation(db, f"{rid_g}.1")
        with pytest.raises(source_contract.CitationUnavailable):
            source_contract.trace_relation(db, f"{rid_g}.1", 0)

    # /api/admin/graph/sync isolates vector refresh errors cleanly.
    orig_refresh = client.app.state.jobs.refresh
    try:
        client.app.state.jobs.refresh = lambda: (_ for _ in ()).throw(
            RuntimeError("queue down")
        )
        synced = client.post("/api/admin/graph/sync", headers=admin)
        assert synced.status_code == 200
        assert synced.json()["vector_refresh"] == "failed"
    finally:
        client.app.state.jobs.refresh = orig_refresh


def _enable_synthetic_embeddings(monkeypatch, *, fail_embed=None):
    monkeypatch.setenv("WEMM_API_KEY", "synthetic-offline-key")
    monkeypatch.setattr(embeddings, "dimensions", lambda: 4)

    def _embed(texts, **kw):
        if fail_embed is not None and fail_embed():
            raise embeddings.EmbeddingError("simulated_embedding_failure")
        return [np.array([1.0, 0.0, 0.0, 0.0], dtype="<f4") for _ in texts]

    monkeypatch.setattr(embeddings, "embed_texts", _embed)
    monkeypatch.setattr(embeddings, "reading_batch", _embed)


def _wait_job(client, headers, jid, timeout=5.0):
    deadline = time.monotonic() + timeout
    while time.monotonic() < deadline:
        res = client.get(f"/api/admin/jobs/{jid}", headers=headers)
        assert res.status_code == 200
        row = res.json()
        if row["state"] in ("succeeded", "failed"):
            return row
        time.sleep(0.02)
    pytest.fail(f"job {jid} timed out")


def _active_source_map(client, headers) -> dict[str, dict]:
    res = client.get("/api/admin/sources", headers=headers)
    assert res.status_code == 200
    return {row["source"]: row for row in res.json()}


def test_admin_api_ordering_and_fault_injection_backup_graph_sqlite_vector(
    tmp_path, monkeypatch
):
    monkeypatch.setenv("ECG_DB", str(tmp_path / "faults.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    for name in (
        "NEO4J_URI",
        "JEV_API_KEY",
        "TYPESAFE_API_KEY",
        "WEMM_API_KEY",
        "LINGSHU_API_KEY",
        "QWEN_RERANK_API_KEY",
    ):
        monkeypatch.delenv(name, raising=False)
    for name in (
        "HEARTQA_LOGIN_PER_MINUTE",
        "HEARTQA_REGISTER_PER_MINUTE",
        "HEARTQA_GUEST_PER_MINUTE",
    ):
        monkeypatch.setenv(name, "1000")

    embed_broken = {"on": False}
    _enable_synthetic_embeddings(monkeypatch, fail_embed=lambda: embed_broken["on"])
    monkeypatch.setattr(vector_index.time, "sleep", lambda _: None)

    graph = FakeGraph()
    app = create_app(graph_factory=lambda: graph)
    with TestClient(app, raise_server_exceptions=False) as c:
        password = uuid4().hex
        auth.set_admin("editor", password)
        headers = {
            "Authorization": "Bearer "
            + c.post(
                "/api/auth/login", json={"username": "editor", "password": password}
            ).json()["access_token"]
        }

        # Publish v1 via Admin API and verify exact step ordering:
        # backup -> stage_graph -> verify_graph -> sqlite_switch -> async_vector_refresh.
        v1 = _article("api_fault", "af", "v1")
        v2 = _article("api_fault", "af", "v2")
        for item in (v1, v2):
            reg = c.post(
                "/api/admin/source-contracts",
                headers=headers,
                json=_contract_payload(item),
            )
            assert reg.status_code == 201
            dig = reg.json()["digest"]
            rev = c.post(
                f"/api/admin/source-contracts/{item.source}/{dig}/review",
                headers=headers,
                json={"decision": "approved", "note": "故障演练审批"},
            )
            assert rev.status_code == 200

        order: list[str] = []
        orig_snapshot = backup.snapshot
        orig_sync = graph.sync
        orig_synced = graph.synced_revisions
        orig_apply = publication.apply_batch
        orig_refresh = c.app.state.jobs.refresh

        def traced_snapshot():
            order.append("backup")
            return orig_snapshot()

        def traced_sync(batch):
            order.append("stage_graph")
            return orig_sync(batch)

        def traced_synced(revs):
            if order and order[-1] == "stage_graph":
                order.append("verify_graph")
            return orig_synced(revs)

        def traced_apply(*args, **kwargs):
            order.append("sqlite_switch")
            return orig_apply(*args, **kwargs)

        def traced_refresh():
            order.append("vector_refresh")
            return orig_refresh()

        with monkeypatch.context() as m:
            m.setattr(backup, "snapshot", traced_snapshot)
            m.setattr(graph, "sync", traced_sync)
            m.setattr(graph, "synced_revisions", traced_synced)
            m.setattr(publication, "apply_batch", traced_apply)
            m.setattr(c.app.state.jobs, "refresh", traced_refresh)
            pub1 = c.post(
                "/api/admin/source-contracts/import",
                headers=headers,
                json={"articles": [v1.model_dump(mode="json")]},
            )
        assert pub1.status_code == 200
        rid1 = pub1.json()["created"][0]
        assert order == [
            "backup",
            "stage_graph",
            "verify_graph",
            "sqlite_switch",
            "vector_refresh",
        ]
        # Wait for initial vector build to complete so all 4 indices are ready at v1.
        job_id = c.post(
            "/api/admin/jobs", headers=headers, json={"kind": "vectors"}
        ).json()["id"]
        assert _wait_job(c, headers, job_id)["state"] == "succeeded"

        avail_v1 = c.get("/api/admin/knowledge/availability", headers=headers).json()
        assert avail_v1["sqlite"]["state"] == "ready"
        assert avail_v1["fts"]["state"] == "ready"
        assert avail_v1["neo4j"]["state"] == "ready"
        assert avail_v1["vector"]["status"] == "ready"
        digest_v1 = avail_v1["publication"]

        def assert_v1_clean():
            sources = _active_source_map(c, headers)
            assert sources["api_fault"]["id"] == rid1
            assert sources["api_fault"]["version"] == 1
            avail = c.get("/api/admin/knowledge/availability", headers=headers).json()
            assert avail["publication"] == digest_v1
            assert avail["sqlite"]["state"] == "ready"
            assert avail["fts"]["state"] == "ready"
            assert avail["neo4j"]["state"] == "ready"
            assert avail["vector"]["status"] == "ready"
            assert c.get(f"/api/evidence/{rid1}.1").status_code == 200
            wiki_res = c.get("/api/wiki/P36_af_A")
            assert wiki_res.status_code == 200
            assert wiki_res.json()["versions"] == [rid1]
            graph_res = c.get("/api/graph/P36_af_A")
            assert graph_res.status_code == 200
            assert graph_res.json()["versions"] == [rid1]
            for mode in ("rag", "sag"):
                qa_res = c.post(
                    "/api/qa",
                    json={"question": "发布甲af是什么？", "mode": mode, "decision": "local"},
                )
                assert qa_res.status_code == 200
                body = qa_res.json()
                assert body["status"] == "answered"
                assert [cit["id"] for cit in body["citations"]] == [f"{rid1}.1"]
                assert "tokafv1" in body["answer"]

        assert_v1_clean()

        # Fault 1: Backup failure via Admin API -> HTTP 500, no graph sync, v1 intact.
        graph.sync_calls.clear()
        with monkeypatch.context() as m:
            m.setattr(
                backup, "snapshot", lambda: (_ for _ in ()).throw(OSError("disk full"))
            )
            r_backup = c.post(
                "/api/admin/source-contracts/import",
                headers=headers,
                json={"articles": [v2.model_dump(mode="json")]},
            )
        assert r_backup.status_code == 500
        assert graph.sync_calls == []
        assert_v1_clean()

        # Fault 2a: Graph sync failure via Admin API -> HTTP 503, v1 intact.
        graph.fail_sync = GraphUnavailable("neo4j offline")
        r_graph = c.post(
            "/api/admin/source-contracts/import",
            headers=headers,
            json={"articles": [v2.model_dump(mode="json")]},
        )
        assert r_graph.status_code == 503
        graph.fail_sync = None
        assert_v1_clean()

        # Fault 2b: Graph post-sync verification missing revision -> HTTP 503, v1 intact.
        graph.drop_after_sync = True
        r_verify = c.post(
            "/api/admin/source-contracts/import",
            headers=headers,
            json={"articles": [v2.model_dump(mode="json")]},
        )
        assert r_verify.status_code == 503
        graph.drop_after_sync = False
        assert_v1_clean()

        # Fault 3: SQLite commit failure via Admin API -> HTTP 500, atomic rollback to v1
        # even though Neo4j already received the staged v2 revision.
        staged_before = set(graph.revisions)

        def fail_sqlite_apply(con, articles, actor, *, _staged_rids=None, _plan=None):
            orig_apply(con, articles, actor, _staged_rids=_staged_rids, _plan=_plan)
            raise sqlite3.OperationalError("simulated sqlite commit failure")

        with monkeypatch.context() as m:
            m.setattr(publication, "apply_batch", fail_sqlite_apply)
            r_sqlite = c.post(
                "/api/admin/source-contracts/import",
                headers=headers,
                json={"articles": [v2.model_dump(mode="json")]},
            )
        assert r_sqlite.status_code == 500
        # Orphaned staged revision exists in FakeGraph, yet every read path stays strictly at v1.
        assert len(set(graph.revisions) - staged_before) == 1
        assert_v1_clean()

        # Fault 4a: Vector refresh enqueue failure via Admin API -> HTTP 200 with
        # vector_refresh="failed", SQLite/FTS/Graph committed at v2, vector explicitly partial.
        with monkeypatch.context() as m:
            m.setattr(
                c.app.state.jobs,
                "refresh",
                lambda: (_ for _ in ()).throw(RuntimeError("vector queue down")),
            )
            r_vec = c.post(
                "/api/admin/source-contracts/import",
                headers=headers,
                json={"articles": [v2.model_dump(mode="json")]},
            )
        assert r_vec.status_code == 200
        vec_body = r_vec.json()
        assert len(vec_body["created"]) == 1
        rid2 = vec_body["created"][0]
        assert vec_body["vector_refresh"] == "failed"

        sources_v2 = _active_source_map(c, headers)
        assert sources_v2["api_fault"]["id"] == rid2
        assert sources_v2["api_fault"]["version"] == 2

        avail_deg = c.get("/api/admin/knowledge/availability", headers=headers).json()
        assert avail_deg["sqlite"]["state"] == "ready"
        assert avail_deg["fts"]["state"] == "ready"
        assert avail_deg["neo4j"]["state"] == "ready"
        assert avail_deg["vector"]["status"] in ("partial", "stale")

        audit_actions = [
            row["action"]
            for row in c.get("/api/admin/audit?limit=10", headers=headers).json()
        ]
        assert "vector_refresh_failed" in audit_actions
        assert "batch_publish" in audit_actions

        # Semantic QA while vector index is partial/stale never returns retired v1!
        qa_deg = c.post(
            "/api/qa",
            json={
                "question": "发布甲af是什么？",
                "mode": "rag",
                "decision": "local",
                "semantic": True,
            },
        )
        assert qa_deg.status_code == 200
        qa_deg_body = qa_deg.json()
        assert qa_deg_body["status"] == "answered"
        assert all(cit["revision"] == rid2 for cit in qa_deg_body["citations"])
        assert qa_deg_body["trace"]["vectors"]["status"] in ("partial", "stale")

        # Fault 4b: Background vector job fails due to embedding error -> explicit failed state,
        # availability remains partial; then embedding recovers and job retry brings all 4 ready.
        embed_broken["on"] = True
        bad_job = c.post(
            "/api/admin/jobs", headers=headers, json={"kind": "vectors"}
        ).json()["id"]
        bad_res = _wait_job(c, headers, bad_job)
        assert bad_res["state"] == "failed"
        assert bad_res["error"] == "embedding_failed"
        avail_still_deg = c.get(
            "/api/admin/knowledge/availability", headers=headers
        ).json()
        assert avail_still_deg["vector"]["status"] in ("partial", "stale")

        embed_broken["on"] = False
        good_job = c.post(
            "/api/admin/jobs", headers=headers, json={"kind": "vectors"}
        ).json()["id"]
        assert _wait_job(c, headers, good_job)["state"] == "succeeded"

        avail_rec = c.get("/api/admin/knowledge/availability", headers=headers).json()
        assert avail_rec["sqlite"]["state"] == "ready"
        assert avail_rec["fts"]["state"] == "ready"
        assert avail_rec["neo4j"]["state"] == "ready"
        assert avail_rec["vector"]["status"] == "ready"


def test_admin_api_midflight_interruption_and_restart_recovery(tmp_path, monkeypatch):
    db_path = tmp_path / "midflight.sqlite3"
    monkeypatch.setenv("ECG_DB", str(db_path))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    for name in (
        "NEO4J_URI",
        "JEV_API_KEY",
        "TYPESAFE_API_KEY",
        "WEMM_API_KEY",
        "LINGSHU_API_KEY",
        "QWEN_RERANK_API_KEY",
    ):
        monkeypatch.delenv(name, raising=False)
    for name in (
        "HEARTQA_LOGIN_PER_MINUTE",
        "HEARTQA_REGISTER_PER_MINUTE",
        "HEARTQA_GUEST_PER_MINUTE",
    ):
        monkeypatch.setenv(name, "1000")
    _enable_synthetic_embeddings(monkeypatch)

    v1 = _article("mid_src", "mf", "v1")
    v2 = _article("mid_src", "mf", "v2")
    shared_graph = FakeGraph()
    password = uuid4().hex

    # Phase 1: Boot process #1, publish v1, then crash mid-flight during v2 AFTER
    # _stage_graph wrote v2 to Neo4j and BEFORE SQLite committed.
    with TestClient(
        create_app(graph_factory=lambda: shared_graph), raise_server_exceptions=False
    ) as c1:
        auth.set_admin("editor", password)
        h1 = {
            "Authorization": "Bearer "
            + c1.post(
                "/api/auth/login", json={"username": "editor", "password": password}
            ).json()["access_token"]
        }
        for item in (v1, v2):
            reg = c1.post(
                "/api/admin/source-contracts", headers=h1, json=_contract_payload(item)
            )
            dig = reg.json()["digest"]
            c1.post(
                f"/api/admin/source-contracts/{item.source}/{dig}/review",
                headers=h1,
                json={"decision": "approved", "note": "重启演练"},
            )
        r1 = c1.post(
            "/api/admin/source-contracts/import",
            headers=h1,
            json={"articles": [v1.model_dump(mode="json")]},
        )
        assert r1.status_code == 200
        rid1 = r1.json()["created"][0]
        j1 = c1.post("/api/admin/jobs", headers=h1, json={"kind": "vectors"}).json()[
            "id"
        ]
        assert _wait_job(c1, h1, j1)["state"] == "succeeded"

        # Simulate mid-flight interruption after _stage_graph before SQLite commit.
        with monkeypatch.context() as m:
            m.setattr(
                publication,
                "apply_batch",
                lambda *a, **kw: (_ for _ in ()).throw(RuntimeError("process killed")),
            )
            crashed = c1.post(
                "/api/admin/source-contracts/import",
                headers=h1,
                json={"articles": [v2.model_dump(mode="json")]},
            )
        assert crashed.status_code == 500
        assert len(shared_graph.revisions) > len(_active_source_map(c1, h1))

    # Phase 2: Restart process #2 against same DB + Neo4j (which still holds orphan v2).
    # Verify v1 stays strictly authoritative, orphan v2 never leaks, then retry v2
    # while intentionally interrupting post-commit vector refresh and wiping Neo4j.
    with TestClient(
        create_app(graph_factory=lambda: shared_graph), raise_server_exceptions=False
    ) as c2:
        h2 = {
            "Authorization": "Bearer "
            + c2.post(
                "/api/auth/login", json={"username": "editor", "password": password}
            ).json()["access_token"]
        }
        assert _active_source_map(c2, h2)["mid_src"]["id"] == rid1
        avail2 = c2.get("/api/admin/knowledge/availability", headers=h2).json()
        assert avail2["sqlite"]["state"] == "ready"
        assert avail2["fts"]["state"] == "ready"
        assert avail2["neo4j"]["state"] == "ready"
        assert avail2["vector"]["status"] == "ready"
        qa_v1 = c2.post(
            "/api/qa",
            json={"question": "发布甲mf是什么？", "mode": "sag", "decision": "local"},
        ).json()
        assert qa_v1["status"] == "answered"
        assert [cit["id"] for cit in qa_v1["citations"]] == [f"{rid1}.1"]

        # Retry v2, interrupting vector refresh right after SQLite commit.
        with monkeypatch.context() as m:
            m.setattr(
                c2.app.state.jobs,
                "refresh",
                lambda: (_ for _ in ()).throw(RuntimeError("crash before vector job")),
            )
            r2 = c2.post(
                "/api/admin/source-contracts/import",
                headers=h2,
                json={"articles": [v2.model_dump(mode="json")]},
            )
        assert r2.status_code == 200
        rid2 = r2.json()["created"][0]
        assert r2.json()["vector_refresh"] == "failed"

        # Also simulate Neo4j losing rid2 before restart to test explicit stale/degraded reads.
        shared_graph.revisions.pop(rid2, None)
        avail_stale = c2.get("/api/admin/knowledge/availability", headers=h2).json()
        assert avail_stale["neo4j"]["state"] == "stale"
        assert rid2 in avail_stale["neo4j"]["missing"]
        assert avail_stale["vector"]["status"] in ("partial", "stale")
        # Manual SAG explicitly refuses stale graph with 503; auto degrades cleanly to local v2.
        assert (
            c2.post(
                "/api/qa",
                json={"question": "发布甲mf是什么？", "mode": "sag", "decision": "local"},
            ).status_code
            == 503
        )
        auto_deg = c2.post(
            "/api/qa",
            json={"question": "发布甲mf是什么？", "mode": "auto", "decision": "local"},
        ).json()
        assert auto_deg["status"] == "answered"
        assert [cit["id"] for cit in auto_deg["citations"]] == [f"{rid2}.1"]
        exp_deg = c2.get("/api/explore/P36_mf_A?depth=1&limit=10").json()
        assert exp_deg["source"] == "sqlite"
        assert all(e["revision"] == rid2 for e in exp_deg["edges"])

    # Phase 3: Restart process #3 -> lifespan auto-syncs Neo4j and rebuilds vectors!
    with TestClient(create_app(graph_factory=lambda: shared_graph)) as c3:
        h3 = {
            "Authorization": "Bearer "
            + c3.post(
                "/api/auth/login", json={"username": "editor", "password": password}
            ).json()["access_token"]
        }
        deadline = time.monotonic() + 5.0
        while time.monotonic() < deadline:
            avail3 = c3.get("/api/admin/knowledge/availability", headers=h3).json()
            if (
                avail3["neo4j"]["state"] == "ready"
                and avail3["vector"]["status"] == "ready"
            ):
                break
            time.sleep(0.05)
        assert avail3["sqlite"]["state"] == "ready"
        assert avail3["fts"]["state"] == "ready"
        assert avail3["neo4j"]["state"] == "ready"
        assert avail3["vector"]["status"] == "ready"
        assert _active_source_map(c3, h3)["mid_src"]["id"] == rid2
        qa_rec = c3.post(
            "/api/qa",
            json={
                "question": "发布甲mf是什么？",
                "mode": "sag",
                "decision": "local",
                "semantic": True,
            },
        ).json()
        assert qa_rec["status"] == "answered"
        assert [cit["id"] for cit in qa_rec["citations"]] == [f"{rid2}.1"]


def test_admin_api_batch_replay_idempotency_and_single_article_parity(
    client, admin, tmp_path
):
    graph = _seed_fake_graph()
    client.app.state.graph = graph

    a = _article("idem_a", "ia", "v1")
    b = _article("idem_b", "ib", "v1")
    for item in (a, b):
        reg = client.post(
            "/api/admin/source-contracts", headers=admin, json=_contract_payload(item)
        )
        assert reg.status_code == 201
        dig = reg.json()["digest"]
        assert (
            client.post(
                f"/api/admin/source-contracts/{item.source}/{dig}/review",
                headers=admin,
                json={"decision": "approved", "note": "幂等验证"},
            ).status_code
            == 200
        )

    batch_payload = {"articles": [a.model_dump(mode="json"), b.model_dump(mode="json")]}
    first = client.post(
        "/api/admin/source-contracts/import", headers=admin, json=batch_payload
    )
    assert first.status_code == 200
    fbody = first.json()
    assert len(fbody["created"]) == 2
    assert fbody["skipped"] == {}
    assert fbody["rejected"] == {}
    assert fbody["publication"] != fbody["publication_before"]

    backups_before = list((tmp_path / "backups").glob("*.sqlite3"))
    sync_calls_before = len(graph.sync_calls)
    sources_before = _active_source_map(client, admin)
    with store.database() as db:
        rev_count_before = db.execute("SELECT count(*) FROM revision").fetchone()[0]

    # Replay exact same multi-article batch -> strictly idempotent, no version bump.
    replay = client.post(
        "/api/admin/source-contracts/import", headers=admin, json=batch_payload
    )
    assert replay.status_code == 200
    rbody = replay.json()
    assert rbody["batch_id"] is None
    assert rbody["created"] == []
    assert rbody["skipped"] == {
        "idem_a": "already_published",
        "idem_b": "already_published",
    }
    assert rbody["rejected"] == {}
    assert rbody["publication_before"] == rbody["publication"] == fbody["publication"]
    assert rbody["vector_refresh"] == "skipped"
    assert list((tmp_path / "backups").glob("*.sqlite3")) == backups_before
    assert len(graph.sync_calls) == sync_calls_before
    assert _active_source_map(client, admin) == sources_before
    with store.database() as db:
        assert db.execute("SELECT count(*) FROM revision").fetchone()[0] == rev_count_before

    # Single-article parity: submitting a new draft with identical content for a
    # contracted source is rejected immediately at POST /api/revisions with 409,
    # leaving no zombie draft or version gap and not bumping effective revision.
    active_a = sources_before["idem_a"]["id"]
    dup_draft = client.post(
        "/api/revisions",
        headers=admin,
        json={"article": a.model_dump(mode="json"), "base_revision": active_a},
    )
    assert dup_draft.status_code == 409
    assert client.get("/api/revisions", headers=admin).json() == []
    with store.database() as db:
        assert db.execute("SELECT count(*) FROM revision").fetchone()[0] == rev_count_before
    assert _active_source_map(client, admin)["idem_a"]["id"] == active_a
    assert _active_source_map(client, admin)["idem_a"]["version"] == 1
    assert list((tmp_path / "backups").glob("*.sqlite3")) == backups_before
    assert len(graph.sync_calls) == sync_calls_before

    # /api/admin/graph/sync verifies synced_revisions and fails closed with 503 if incomplete.
    graph.revisions.pop(active_a)
    graph.drop_after_sync = True
    assert client.post("/api/admin/graph/sync", headers=admin).status_code == 503
    graph.drop_after_sync = False
    assert client.post("/api/admin/graph/sync", headers=admin).status_code == 200
    assert (
        client.get("/api/admin/knowledge/availability", headers=admin).json()["neo4j"][
            "state"
        ]
        == "ready"
    )


def test_admin_api_concurrent_http_reads_interleaved_with_publication(client, admin):
    graph = _seed_fake_graph()
    client.app.state.graph = graph

    v1 = _article("conc_http", "ch", "v1")
    v2 = _article("conc_http", "ch", "v2")
    for item in (v1, v2):
        reg = client.post(
            "/api/admin/source-contracts", headers=admin, json=_contract_payload(item)
        )
        dig = reg.json()["digest"]
        client.post(
            f"/api/admin/source-contracts/{item.source}/{dig}/review",
            headers=admin,
            json={"decision": "approved", "note": "并发验证"},
        )
    r1 = client.post(
        "/api/admin/source-contracts/import",
        headers=admin,
        json={"articles": [v1.model_dump(mode="json")]},
    )
    assert r1.status_code == 200
    rid1 = r1.json()["created"][0]

    errors: list[Exception] = []
    stop = threading.Event()
    observed = {"reads": 0}

    def reader():
        try:
            while not stop.is_set():
                qa_res = client.post(
                    "/api/qa",
                    json={
                        "question": "发布甲ch是什么？",
                        "mode": "rag",
                        "decision": "local",
                    },
                )
                body = qa_res.json()
                if qa_res.status_code == 409:
                    # The source changed between assembly and final delivery.
                    assert body == {"detail": "生成期间来源已更新，请重新提问。"}
                else:
                    assert qa_res.status_code == 200
                    assert body["status"] in ("answered", "insufficient")
                    if body["status"] == "answered":
                        revs = {c["revision"] for c in body["citations"]}
                        assert len(revs) == 1
                        assert not ("tokchv1" in body["answer"] and "tokchv2" in body["answer"])

                wiki_res = client.get("/api/wiki/P36_ch_A")
                assert wiki_res.status_code in (200, 404)
                if wiki_res.status_code == 200:
                    w = wiki_res.json()
                    assert len(w["versions"]) == 1
                    ver = w["versions"][0]
                    assert all(c["revision"] == ver for c in w["citations"])
                    assert all(r["revision"] == ver for r in w["relations"])

                exp_res = client.get("/api/explore/P36_ch_A?depth=1&limit=10")
                assert exp_res.status_code in (200, 404, 409)
                if exp_res.status_code == 200:
                    edge_revs = {e["revision"] for e in exp_res.json()["edges"]}
                    assert len(edge_revs) <= 1

                g_res = client.get("/api/graph/P36_ch_A")
                assert g_res.status_code in (200, 404, 409)
                if g_res.status_code == 200:
                    gb = g_res.json()
                    assert len(gb["versions"]) == 1
                    assert all(e["revision"] == gb["versions"][0] for e in gb["edges"])

                observed["reads"] += 1
        except Exception as exc:  # pragma: no cover
            errors.append(exc)

    threads = [threading.Thread(target=reader) for _ in range(3)]
    for t in threads:
        t.start()
    try:
        r2 = client.post(
            "/api/admin/source-contracts/import",
            headers=admin,
            json={"articles": [v2.model_dump(mode="json")]},
        )
        assert r2.status_code == 200
        rid2 = r2.json()["created"][0]
        assert (
            client.post(f"/api/revisions/{rid2}/withdraw", headers=admin).status_code
            == 200
        )
        assert (
            client.post(f"/api/revisions/{rid1}/rollback", headers=admin).status_code
            == 200
        )
        assert (
            client.post(f"/api/revisions/{rid2}/rollback", headers=admin).status_code
            == 200
        )
        time.sleep(0.05)
    finally:
        stop.set()
        for t in threads:
            t.join(timeout=5)
    assert errors == []
    assert observed["reads"] > 0
    final = client.post("/api/qa", json={**LOCAL_QUERY, "question": "发布甲ch是什么？"})
    assert final.status_code == 200
    assert {card["revision"] for card in final.json()["citations"]} == {rid2}


def test_admin_api_withdrawal_invalidates_graph_wiki_qa_vectors_and_dialogue_cache(
    client, admin, monkeypatch
):
    _enable_synthetic_embeddings(monkeypatch)
    graph = _seed_fake_graph()
    client.app.state.graph = graph

    item = _article("wd_full", "wf", "v1")
    reg = client.post(
        "/api/admin/source-contracts", headers=admin, json=_contract_payload(item)
    )
    dig = reg.json()["digest"]
    client.post(
        f"/api/admin/source-contracts/{item.source}/{dig}/review",
        headers=admin,
        json={"decision": "approved", "note": "撤回全链路验证"},
    )
    pub = client.post(
        "/api/admin/source-contracts/import",
        headers=admin,
        json={"articles": [item.model_dump(mode="json")]},
    )
    assert pub.status_code == 200
    rid = pub.json()["created"][0]
    pid = f"{rid}.1"
    vec_job = client.post(
        "/api/admin/jobs", headers=admin, json={"kind": "vectors"}
    ).json()["id"]
    assert _wait_job(client, admin, vec_job)["state"] == "succeeded"

    # Regular user asks and saves history before withdrawal.
    user_pw = uuid4().hex
    reg_u = client.post(
        "/api/auth/register", json={"username": "learner", "password": user_pw}
    )
    assert reg_u.status_code == 201
    user_h = {"Authorization": "Bearer " + reg_u.json()["access_token"]}

    before_qa = client.post(
        "/api/qa",
        headers=user_h,
        json={
            "question": "发布甲wf是什么？",
            "mode": "rag",
            "decision": "local",
            "semantic": True,
            "save_history": True,
        },
    )
    assert before_qa.status_code == 200
    bqa = before_qa.json()
    assert bqa["status"] == "answered"
    assert [c["id"] for c in bqa["citations"]] == [pid]
    turn_id = bqa["conversation"]["id"]

    # Confirm pre-withdrawal visibility across Wiki search, Graph, Explore, Compare, Evidence.
    assert any(
        e["id"] == "P36_wf_A"
        for e in client.get("/api/wiki", params={"q": "发布甲wf"}).json()
    )
    assert client.get("/api/graph/P36_wf_A").status_code == 200
    cmp_before = client.post(
        "/api/qa/compare",
        json={"question": "发布甲wf是什么？", "decision": "local"},
    )
    assert cmp_before.status_code == 200
    assert cmp_before.json()["rag"]["status"] == "answered"
    assert cmp_before.json()["sag"]["status"] == "answered"

    # Withdraw while deferring vector refresh to verify caches never serve stale vectors.
    with monkeypatch.context() as m:
        m.setattr(client.app.state.jobs, "refresh", lambda: None)
        wd = client.post(f"/api/revisions/{rid}/withdraw", headers=admin)
    assert wd.status_code == 200 and wd.json()["state"] == "withdrawn"

    # Immediately invalidated across ALL surfaces even before async vector rebuild:
    assert client.get(f"/api/evidence/{pid}").status_code == 404
    assert all(
        e["id"] != "P36_wf_A"
        for e in client.get("/api/wiki", params={"q": "发布甲wf"}).json()
    )
    assert client.get("/api/wiki/P36_wf_A").status_code == 404
    assert client.get("/api/graph/P36_wf_A").status_code == 404
    assert client.get("/api/explore/P36_wf_A").status_code == 404

    for mode, sem in (("rag", False), ("rag", True), ("sag", False)):
        after_qa = client.post(
            "/api/qa",
            json={
                "question": "发布甲wf是什么？",
                "mode": mode,
                "decision": "local",
                "semantic": sem,
            },
        )
        assert after_qa.status_code == 200
        abody = after_qa.json()
        assert abody["status"] != "answered"
        assert all(c["id"] != pid for c in abody["citations"])

    cmp_after = client.post(
        "/api/qa/compare",
        json={"question": "发布甲wf是什么？", "decision": "local"},
    )
    assert cmp_after.status_code == 200
    assert cmp_after.json()["rag"]["status"] != "answered"
    assert cmp_after.json()["sag"]["status"] != "answered"

    # Saved dialogue history marks withdrawn citations unavailable and blocks follow-up.
    hist = client.get(f"/api/history/{turn_id}", headers=user_h)
    assert hist.status_code == 200
    hbody = hist.json()
    assert hbody["topics"] == []
    assert hbody["responses"][0]["parts"][0]["sources"][0]["state"] == "unavailable"
    followup = client.post(
        "/api/qa",
        headers=user_h,
        json={"question": "它是什么？", "reply_to": turn_id, "mode": "rag"},
    )
    assert followup.status_code == 409

    with store.database() as db:
        with pytest.raises(source_contract.CitationUnavailable):
            source_contract.trace_citation(db, pid)
        with pytest.raises(source_contract.CitationUnavailable):
            source_contract.trace_relation(db, pid, 0)
        with pytest.raises(source_contract.CitationUnavailable):
            source_contract.scoring_units(db, [pid])

    # Rebuild vector index -> clean 4/4 ready state and still unanswerable.
    rec_job = client.post(
        "/api/admin/jobs", headers=admin, json={"kind": "vectors"}
    ).json()["id"]
    assert _wait_job(client, admin, rec_job)["state"] == "succeeded"
    avail = client.get("/api/admin/knowledge/availability", headers=admin).json()
    assert avail["sqlite"]["state"] == "ready"
    assert avail["fts"]["state"] == "ready"
    assert avail["neo4j"]["state"] == "ready"
    assert avail["vector"]["status"] == "ready"


def test_live_neo4j_batch_publication_and_availability(tmp_path, monkeypatch):
    uri = os.getenv("ECG_TEST_BOLT")
    if not uri:
        pytest.skip("requires ECG_TEST_BOLT Neo4j")
    monkeypatch.setenv("ECG_DB", str(tmp_path / "neo4j_pub.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    monkeypatch.setenv("NEO4J_URI", uri)
    monkeypatch.setenv("ECG_GRAPH_SCOPE", f"test-pub36-{uuid4().hex[:8]}")
    store.init()
    kg = KnowledgeGraph()
    try:
        with store.database() as db:
            kg.sync(store.published(db))
        item = _article("live_neo4j_src", "ln", "v1")
        _register_and_approve(item)
        out = publication.publish_batch([item], "editor", kg)
        assert len(out["created"]) == 1
        with store.database() as db:
            avail = publication.index_availability(db, kg)
            assert avail["neo4j"]["state"] == "ready"
            assert avail["neo4j"]["expected"] == avail["neo4j"]["synced"]
            assert avail["neo4j"]["missing"] == []
    finally:
        kg.close()


def test_jobs_submit_failure_rolls_back_queued_record(kb, monkeypatch):
    from app import jobs

    _enable_synthetic_embeddings(monkeypatch)
    built: list[bool] = []
    monkeypatch.setattr(
        vector_index, "build", lambda reading=False, workers=1: built.append(reading)
    )

    mgr = jobs.Jobs(KnowledgeGraph())
    try:
        orig_submit = mgr.pool.submit

        def broken_submit(*args, **kwargs):
            raise RuntimeError("executor rejected submission")

        monkeypatch.setattr(mgr.pool, "submit", broken_submit)
        with pytest.raises(RuntimeError, match="executor rejected submission"):
            mgr.submit(jobs.JobSpec(kind="vectors"), "editor")
        # No phantom queued record may remain to wedge future vector deduplication.
        assert mgr.list() == []

        monkeypatch.setattr(mgr.pool, "submit", orig_submit)
        row = mgr.submit(jobs.JobSpec(kind="vectors"), "editor")
        deadline = time.monotonic() + 5.0
        while time.monotonic() < deadline:
            cur = mgr.get(row["id"])
            if cur["state"] in ("succeeded", "failed"):
                break
            time.sleep(0.02)
        assert cur["state"] == "succeeded"
        assert built == [False, True]
    finally:
        mgr.close()


def test_contracted_duplicate_draft_rejected_at_create_without_version_gap(
    client, admin
):
    graph = _seed_fake_graph()
    client.app.state.graph = graph

    v1 = _article("dup_guard", "dg", "v1")
    v2 = _article("dup_guard", "dg", "v2")
    for item in (v1, v2):
        reg = client.post(
            "/api/admin/source-contracts", headers=admin, json=_contract_payload(item)
        )
        assert reg.status_code == 201
        dig = reg.json()["digest"]
        assert (
            client.post(
                f"/api/admin/source-contracts/{item.source}/{dig}/review",
                headers=admin,
                json={"decision": "approved", "note": "去重回归审批"},
            ).status_code
            == 200
        )

    # Publish v1 via single-article path.
    d1 = client.post(
        "/api/revisions",
        headers=admin,
        json={"article": v1.model_dump(mode="json"), "base_revision": None},
    )
    assert d1.status_code == 201
    rid1 = d1.json()["revision"]
    assert client.post(f"/api/revisions/{rid1}/publish", headers=admin).status_code == 200

    with store.database() as db:
        rev_count_after_v1 = db.execute("SELECT count(*) FROM revision").fetchone()[0]

    # Duplicate content draft for contracted active source is rejected at POST /api/revisions.
    dup = client.post(
        "/api/revisions",
        headers=admin,
        json={"article": v1.model_dump(mode="json"), "base_revision": rid1},
    )
    assert dup.status_code == 409
    assert client.get("/api/revisions", headers=admin).json() == []
    with store.database() as db:
        assert (
            db.execute("SELECT count(*) FROM revision").fetchone()[0]
            == rev_count_after_v1
        )

    # Next genuinely changed draft gets version 2 (no 1->3 version skip).
    d2 = client.post(
        "/api/revisions",
        headers=admin,
        json={"article": v2.model_dump(mode="json"), "base_revision": rid1},
    )
    assert d2.status_code == 201
    rid2 = d2.json()["revision"]
    assert client.get(f"/api/revisions/{rid2}", headers=admin).json()["version"] == 2
    assert client.post(f"/api/revisions/{rid2}/publish", headers=admin).status_code == 200
    assert _active_source_map(client, admin)["dup_guard"]["version"] == 2

    # After withdrawal, republishing identical v2 content with base_revision=None still works.
    assert client.post(f"/api/revisions/{rid2}/withdraw", headers=admin).status_code == 200
    d3 = client.post(
        "/api/revisions",
        headers=admin,
        json={"article": v2.model_dump(mode="json"), "base_revision": None},
    )
    assert d3.status_code == 201
    rid3 = d3.json()["revision"]
    assert client.post(f"/api/revisions/{rid3}/publish", headers=admin).status_code == 200
    assert _active_source_map(client, admin)["dup_guard"]["version"] == 3

    # Fallback guard in store.validate_publication still blocks a pre-existing identical
    # draft created before the source registered a contract.
    legacy = _article("late_contract", "lc", "v1")
    ld1 = client.post(
        "/api/revisions",
        headers=admin,
        json={"article": legacy.model_dump(mode="json"), "base_revision": None},
    )
    assert ld1.status_code == 201
    lrid1 = ld1.json()["revision"]
    assert client.post(f"/api/revisions/{lrid1}/publish", headers=admin).status_code == 200
    # Uncontracted source still allows identical draft creation.
    ld2 = client.post(
        "/api/revisions",
        headers=admin,
        json={"article": legacy.model_dump(mode="json"), "base_revision": lrid1},
    )
    assert ld2.status_code == 201
    lrid2 = ld2.json()["revision"]
    # Register & approve contract after draft creation -> validate_publication rejects with 409.
    reg_l = client.post(
        "/api/admin/source-contracts", headers=admin, json=_contract_payload(legacy)
    )
    assert reg_l.status_code == 201
    dig_l = reg_l.json()["digest"]
    assert (
        client.post(
            f"/api/admin/source-contracts/{legacy.source}/{dig_l}/review",
            headers=admin,
            json={"decision": "approved", "note": "后补契约兜底"},
        ).status_code
        == 200
    )
    assert client.post(f"/api/revisions/{lrid2}/publish", headers=admin).status_code == 409


def test_vector_matrix_concurrent_build_cannot_poison_cache(kb, monkeypatch):
    _enable_synthetic_embeddings(monkeypatch)
    graph = _seed_fake_graph()

    v1 = _article("vec_race", "vr", "v1")
    v2 = _article("vec_race", "vr", "v2")
    _register_and_approve(v1)
    _register_and_approve(v2)

    publication.publish_batch([v1], "editor", graph)
    vector_index.build()
    vec_file = vector_index.path()
    pre_stat = vec_file.stat()

    pub2 = publication.publish_batch([v2], "editor", graph)
    rid2 = pub2["created"][0]
    with store.database() as db:
        cards_v2 = store.snapshot(db)[2]

    # Force a deterministic read-before-clear / store-after-clear interleaving with
    # identical mtime_ns so only _build_gen can protect against cache poisoning.
    reader_in_matrix = threading.Event()
    release_reader = threading.Event()
    real_connect = vector_index.sqlite3.connect

    class _StaleSnapshotConn:
        def __init__(self, inner):
            self._inner = inner

        def execute(self, sql, *args, **kwargs):
            rows = list(self._inner.execute(sql, *args, **kwargs))
            self._inner.close()
            reader_in_matrix.set()
            release_reader.wait(timeout=5)
            return rows

        def close(self):
            self._inner.close()

    def slow_reader_connect(database, *args, **kwargs):
        con = real_connect(database, *args, **kwargs)
        if (
            kwargs.get("timeout") == 2
            and not reader_in_matrix.is_set()
            and threading.current_thread().name == "poison-reader"
        ):
            return _StaleSnapshotConn(con)
        return con

    monkeypatch.setattr(vector_index.sqlite3, "connect", slow_reader_connect)
    stale_out: dict = {}

    def run_stale_reader():
        stale_out["res"] = vector_index.search("发布甲vr是什么？", cards_v2, 5)

    t = threading.Thread(target=run_stale_reader, name="poison-reader")
    t.start()
    assert reader_in_matrix.wait(timeout=5)

    # Complete build while reader holds stale pre-build rows inside _matrix, then pin
    # mtime back to pre_stat to simulate coarse filesystem timestamp granularity.
    vector_index.build()
    os.utime(vec_file, ns=(pre_stat.st_atime_ns, pre_stat.st_mtime_ns))

    # Release the stale reader so its lru_cache insertion runs AFTER build()'s cache_clear().
    release_reader.set()
    t.join(timeout=5)
    monkeypatch.setattr(vector_index.sqlite3, "connect", real_connect)

    # Confirm the paused reader actually produced a stale (partial) matrix result.
    assert stale_out["res"][1]["status"] == "partial"
    assert stale_out["res"][1]["indexed"] == len(cards_v2) - 1

    # Subsequent search MUST NOT see the stale reader's poisoned cache entry.
    hits, meta = vector_index.search("发布甲vr是什么？", cards_v2, 5)
    assert meta["status"] == "ready"
    assert meta["indexed"] == len(cards_v2)
    assert len(hits) > 0


def test_vector_search_empty_cards_matches_availability_empty(kb, monkeypatch):
    # Disabled embeddings -> both report disabled.
    hits_d, meta_d = vector_index.search("任意问题", {}, 5)
    assert hits_d == []
    assert meta_d["status"] == "disabled"
    assert vector_index.availability({})["status"] == "disabled"

    # Enabled embeddings, before vector file exists -> both report empty.
    _enable_synthetic_embeddings(monkeypatch)
    assert not vector_index.path().exists()
    hits0, meta0 = vector_index.search("任意问题", {}, 5)
    assert hits0 == []
    assert meta0["status"] == "empty"
    assert vector_index.availability({})["status"] == "empty"

    # Enabled embeddings, with non-empty vector file on disk -> both still report empty.
    vector_index.build()
    assert vector_index.path().exists()
    hits1, meta1 = vector_index.search("任意问题", {}, 5)
    assert hits1 == []
    assert meta1["status"] == "empty"
    assert vector_index.availability({})["status"] == "empty"


def test_vector_build_purges_old_dimension_rows_on_dimension_switch(kb, monkeypatch):
    monkeypatch.setenv("WEMM_API_KEY", "synthetic-offline-key")
    dim = {"n": 4}
    monkeypatch.setattr(embeddings, "dimensions", lambda: dim["n"])

    def _embed(texts, **kw):
        vec = np.zeros(dim["n"], dtype="<f4")
        vec[0] = 1.0
        return [vec for _ in texts]

    monkeypatch.setattr(embeddings, "embed_texts", _embed)

    with store.database() as db:
        cards = store.snapshot(db)[2]
    assert len(cards) > 0

    # Build with 4-D vectors.
    vector_index.build()
    with sqlite3.connect(vector_index.path()) as con:
        total_4d = con.execute("SELECT count(*) FROM vectors").fetchone()[0]
        bad_4d = con.execute(
            "SELECT count(*) FROM vectors WHERE length(value)!=?", (4 * 4,)
        ).fetchone()[0]
    assert total_4d == len(cards)
    assert bad_4d == 0

    # Switch to 8-D vectors and rebuild -> old 4-D rows must be purged completely.
    dim["n"] = 8
    vector_index.build()
    with sqlite3.connect(vector_index.path()) as con:
        total_8d = con.execute("SELECT count(*) FROM vectors").fetchone()[0]
        bad_8d = con.execute(
            "SELECT count(*) FROM vectors WHERE length(value)!=?", (8 * 4,)
        ).fetchone()[0]
    assert total_8d == len(cards)
    assert bad_8d == 0
    assert vector_index.availability(cards)["status"] == "ready"
    hits, meta = vector_index.search("P波是什么？", cards, 5)
    assert meta["status"] == "ready"
    assert len(hits) > 0

def test_mixed_batch_audit_records_created_skipped_and_rejected_outcomes(kb):
    ok = _article("audit_mix_ok", "amok", "v1")
    bad = _article("audit_mix_bad", "ambad", "v1")
    pending = _article("audit_mix_pend", "ampd", "v1")
    skipped = _article("audit_mix_skip", "amsk", "v1")
    _register_and_approve(ok)
    _register_pending(pending)
    _register_and_approve(skipped)
    graph = _seed_fake_graph()
    first = publication.publish_batch([skipped], "editor", graph)
    assert len(first["created"]) == 1

    with store.database() as db:
        start = db.execute("SELECT coalesce(max(id),0) FROM audit").fetchone()[0]
    mixed = publication.publish_batch([ok, bad, pending, skipped], "editor", graph)
    assert len(mixed["created"]) == 1
    assert mixed["skipped"] == {"audit_mix_skip": "already_published"}
    assert mixed["rejected"] == {
        "audit_mix_bad": ["unregistered_contract"],
        "audit_mix_pend": ["unreviewed"],
    }

    with store.database() as db:
        rows = [
            dict(r)
            for r in db.execute(
                "SELECT action,target FROM audit WHERE id>? "
                "AND action LIKE 'batch_publish%' ORDER BY id",
                (start,),
            )
        ]
    assert [r["action"] for r in rows] == ["batch_publish"]
    recorded = json.loads(rows[0]["target"])
    assert recorded == {
        "batch_id": mixed["batch_id"],
        "created": mixed["created"],
        "skipped": mixed["skipped"],
        "rejected": mixed["rejected"],
        "publication_before": mixed["publication_before"],
        "publication": mixed["publication"],
    }
    assert recorded["batch_id"]
    assert recorded["publication"] != recorded["publication_before"]
    # Rejected/skipped sources and reasons stay reconstructable after the request.
    assert "audit_mix_bad" in rows[0]["target"]
    assert "unregistered_contract" in rows[0]["target"]
    assert "audit_mix_pend" in rows[0]["target"]
    assert "unreviewed" in rows[0]["target"]
    assert "audit_mix_skip" in rows[0]["target"]
    assert "already_published" in rows[0]["target"]


def test_all_rejected_batch_audit_is_structured_and_untruncated(kb):
    items = [
        _article(("audit_rej_" + ch * 48)[:64], "rj" + str(i), "v1")
        for i, ch in enumerate("abcd")
    ]
    graph = _seed_fake_graph()
    with store.database() as db:
        before = source_contract.publication_digest(db)
        start = db.execute("SELECT coalesce(max(id),0) FROM audit").fetchone()[0]
    out = publication.publish_batch(items, "editor", graph)
    assert out["batch_id"] is None
    assert out["created"] == []
    assert out["skipped"] == {}
    assert out["rejected"] == {
        item.source: ["unregistered_contract"] for item in items
    }
    assert out["publication_before"] == out["publication"] == before
    assert graph.sync_calls == []

    with store.database() as db:
        rows = [
            dict(r)
            for r in db.execute(
                "SELECT action,target FROM audit WHERE id>? "
                "AND action LIKE 'batch_publish%' ORDER BY id",
                (start,),
            )
        ]
    assert [r["action"] for r in rows] == ["batch_publish_rejected"]
    target = rows[0]["target"]
    assert len(target) > 240  # the old summary was truncated at 240 characters
    recorded = json.loads(target)
    assert recorded == {
        "batch_id": None,
        "created": [],
        "skipped": {},
        "rejected": out["rejected"],
        "publication_before": before,
        "publication": before,
    }
    assert all(item.source in target for item in items)


def test_skip_only_replay_audit_records_outcomes_without_state_change(kb):
    item = _article("audit_skip_only", "aso", "v1")
    _register_and_approve(item)
    graph = _seed_fake_graph()
    first = publication.publish_batch([item], "editor", graph)
    assert len(first["created"]) == 1
    with store.database() as db:
        before = source_contract.publication_digest(db)
        start = db.execute("SELECT coalesce(max(id),0) FROM audit").fetchone()[0]

    replay = publication.publish_batch([item], "editor", graph)
    assert replay["batch_id"] is None
    assert replay["created"] == []
    assert replay["skipped"] == {"audit_skip_only": "already_published"}
    assert replay["rejected"] == {}
    assert replay["publication_before"] == replay["publication"] == before
    with store.database() as db:
        rows = [
            dict(r)
            for r in db.execute(
                "SELECT action,target FROM audit WHERE id>? "
                "AND action LIKE 'batch_publish%' ORDER BY id",
                (start,),
            )
        ]
    assert [r["action"] for r in rows] == ["batch_publish_skipped"]
    assert json.loads(rows[0]["target"]) == {
        "batch_id": None,
        "created": [],
        "skipped": replay["skipped"],
        "rejected": {},
        "publication_before": before,
        "publication": before,
    }


def test_graph_revision_capability_is_one_shared_predicate(kb):
    from app import graph as graph_module
    from app import jobs

    # One public capability heuristic lives beside the graph protocol; the
    # former private publication helper must not survive as a second copy.
    assert not hasattr(publication, "_can_verify_graph_revisions")
    assert hasattr(graph_module, "revision_sync_status")
    assert hasattr(graph_module, "can_verify_revisions")
    assert graph_module.revision_sync_status(None) == "unsupported"
    assert graph_module.can_verify_revisions(None) is False
    assert graph_module.revision_sync_status(object()) == "unsupported"
    assert graph_module.can_verify_revisions(object()) is False

    unconfigured = KnowledgeGraph()
    assert graph_module.revision_sync_status(unconfigured) == "not_configured"
    assert graph_module.can_verify_revisions(unconfigured) is False
    with store.database() as db:
        avail = publication.index_availability(db, unconfigured)["neo4j"]
    assert avail["state"] == "unavailable"
    assert avail["reason"] == "not_configured"
    with pytest.raises(GraphUnavailable, match="Neo4j 未配置"):
        jobs.synchronize(unconfigured)

    class DriverWithSession:
        def session(self, database=None):
            raise AssertionError("the capability predicate must not open a session")

    configured = KnowledgeGraph()
    configured.driver = DriverWithSession()
    assert graph_module.revision_sync_status(configured) == "supported"
    assert graph_module.can_verify_revisions(configured) is True

    broken = KnowledgeGraph()
    broken.driver = object()
    assert graph_module.revision_sync_status(broken) == "unsupported"
    assert graph_module.can_verify_revisions(broken) is False

    class OverrideGraph(KnowledgeGraph):
        def __init__(self):
            self.driver = None

        def synced_revisions(self, revisions):
            return set(revisions)

    override = OverrideGraph()
    assert graph_module.revision_sync_status(override) == "supported"
    assert graph_module.can_verify_revisions(override) is True

    instance_override = SimpleNamespace(
        driver=None, synced_revisions=lambda revisions: set(revisions)
    )
    assert graph_module.revision_sync_status(instance_override) == "supported"
    assert graph_module.can_verify_revisions(instance_override) is True

    legacy = SimpleNamespace(
        driver=object(),
        sync=lambda batch: None,
        retrieve=lambda anchors, revisions, limit: [],
    )
    assert graph_module.revision_sync_status(legacy) == "unsupported"
    assert graph_module.can_verify_revisions(legacy) is False
    with store.database() as db:
        fallback = publication.index_availability(db, legacy)["neo4j"]
    assert fallback["state"] == "ready"
    assert fallback["synced"] == fallback["expected"]


def test_graph_capability_consumers_agree_on_missing_revisions(kb):
    from app import jobs

    item = _article("cap_consume", "cc", "v1")
    _register_and_approve(item)
    graph = _seed_fake_graph()
    published_out = publication.publish_batch([item], "editor", graph)
    assert len(published_out["created"]) == 1
    rid1 = published_out["created"][0]

    class PartialGraph(FakeGraph):
        """Report every requested revision except the last one as materialized."""

        def synced_revisions(self, revisions):
            ordered = sorted(str(r) for r in revisions)
            return set(ordered[:-1])

    partial = PartialGraph()
    with store.database() as db:
        active_ids = set(store.published(db))
        avail = publication.index_availability(db, partial)["neo4j"]
    expected_missing = sorted(active_ids - set(sorted(active_ids)[:-1]))
    assert expected_missing
    assert avail["state"] == "stale"
    assert avail["reason"] == "missing_revisions"
    assert avail["expected"] == len(active_ids)
    assert avail["synced"] == len(active_ids) - len(expected_missing)
    assert avail["missing"] == expected_missing

    # jobs.synchronize consumes the same predicate and fails closed.
    with pytest.raises(GraphUnavailable, match="缺少目标资料版本"):
        jobs.synchronize(partial)

    # publish_batch (via _stage_graph) consumes the same predicate before SQLite switch.
    v2 = _article("cap_consume", "cc", "v2")
    _register_and_approve(v2)
    with pytest.raises(GraphUnavailable, match="缺少目标资料版本"):
        publication.publish_batch([v2], "editor", partial)
    with store.database() as db:
        assert store.active(db, "cap_consume") == rid1
        states = [
            r["state"]
            for r in db.execute(
                "SELECT state FROM revision WHERE source='cap_consume'"
            )
        ]
    assert states == ["published"]


def test_single_publish_and_rollback_share_transition_helper_and_recheck_heads(
    kb, monkeypatch
):
    graph = _seed_fake_graph()
    seen: list[str] = []
    original = publication._single_transition

    def traced(*args, **kwargs):
        seen.append(kwargs["conflict_detail"])
        return original(*args, **kwargs)

    monkeypatch.setattr(publication, "_single_transition", traced)

    v1 = _article("single_tr", "st", "v1")
    v2 = _article("single_tr", "st", "v2")
    v3 = _article("single_tr", "st", "v3")
    with store.database(True) as db:
        rid1 = store.create(db, v1, None, "editor")
    assert publication.publish(rid1, "editor", graph) is True
    assert publication.publish(rid1, "editor", graph) is False
    with store.database(True) as db:
        rid2 = store.create(db, v2, rid1, "editor")
    assert publication.publish(rid2, "editor", graph) is True
    assert publication.rollback(rid1, "editor", graph) is True
    assert publication.rollback(rid1, "editor", graph) is False
    assert seen == [
        "发布内容或知识库已变化，请刷新后重试",
        "发布内容或知识库已变化，请刷新后重试",
        "发布内容或知识库已变化，请刷新后重试",
        "知识库已变化，请刷新后重试",
        "知识库已变化，请刷新后重试",
    ]

    other = _article("single_tr_other", "sto", "v1")
    with store.database(True) as db:
        rid3 = store.create(db, v3, rid1, "editor")
        other_rid = store.create(db, other, None, "editor")
    original_sync = graph.sync

    def publish_other_during_sync(batch):
        original_sync(batch)
        with store.database(True) as db:
            store.publish(db, other_rid, "editor")

    monkeypatch.setattr(graph, "sync", publish_other_during_sync)
    with pytest.raises(HTTPException) as exc:
        publication.publish(rid3, "editor", graph)
    assert exc.value.status_code == 409
    with store.database() as db:
        assert store.active(db, "single_tr") == rid1
        assert store.info(db, rid3)["state"] == "draft"
        assert store.active(db, "single_tr_other") == other_rid

    other2 = _article("single_tr_other2", "sto2", "v1")
    with store.database(True) as db:
        other2_rid = store.create(db, other2, None, "editor")

    def publish_other2_during_sync(batch):
        original_sync(batch)
        with store.database(True) as db:
            store.publish(db, other2_rid, "editor")

    monkeypatch.setattr(graph, "sync", publish_other2_during_sync)
    with pytest.raises(HTTPException) as exc:
        publication.rollback(rid2, "editor", graph)
    assert exc.value.status_code == 409
    with store.database() as db:
        assert store.active(db, "single_tr") == rid1
        assert store.info(db, rid2)["state"] == "superseded"
        assert store.active(db, "single_tr_other2") == other2_rid
    assert seen[-2:] == [
        "发布内容或知识库已变化，请刷新后重试",
        "知识库已变化，请刷新后重试",
    ]
