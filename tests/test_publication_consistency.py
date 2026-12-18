"""Unified publication consistency & failure-recovery tests (issue #36).

Covers single-revision vs batch HTTP parity, order-independent batch conflicts,
staged failure injection (backup, graph sync, graph verification, SQLite commit,
synthetic-embedding vector refresh + retry), startup/restart recovery, no-Neo4j
local mode, real-path concurrent readers & writers, shared-entity single-source
withdrawal across QA/Wiki/Explore/Graph/Evidence/Relation trace, mock-driver
KnowledgeGraph.synced_revisions (including empty-set outage), SimpleNamespace
graph adapter compatibility, and an opt-in ECG_TEST_BOLT live Neo4j case.
"""

from __future__ import annotations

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


def _register_and_approve(item: Article, reviewer: str = "editor") -> str:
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
        source_contract.approve(db, item.source, digest, reviewer, "核对通过")
    return digest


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
            source_contract.apply_batch(db, [ord_a], "editor", _staged_rids={})


def test_stage_graph_backfills_missing_active_revisions_and_supports_adapters(kb):
    # Start with an empty FakeGraph (simulating Neo4j offline during startup).
    item = _article("backfill_src", "bf", "v1")
    _register_and_approve(item)
    stale_graph = FakeGraph()
    out = publication.publish_batch([item], "editor", stale_graph)
    assert len(out["created"]) == 1
    with store.database() as db:
        avail = source_contract.index_availability(db, stale_graph)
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
        ns_avail = source_contract.index_availability(db, ns_graph)
        assert ns_avail["neo4j"]["state"] == "ready"

    ns_nodrv = SimpleNamespace(
        driver=None,
        synced_revisions=lambda revs: set(revs),
    )
    with store.database() as db:
        assert source_contract.index_availability(db, ns_nodrv)["neo4j"]["state"] == "ready"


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
        avail = source_contract.index_availability(db, kg)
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
        avail = source_contract.index_availability(db, kg)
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
        avail0 = source_contract.index_availability(db, graph)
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
    real_apply = source_contract.apply_batch

    def failing_apply(con, articles, actor, *, _staged_rids=None, _plan=None):
        real_apply(con, articles, actor, _staged_rids=_staged_rids, _plan=_plan)
        raise sqlite3.OperationalError("simulated sqlite write failure")

    monkeypatch.setattr(source_contract, "apply_batch", failing_apply)
    with pytest.raises(sqlite3.OperationalError):
        publication.publish_batch([v2], "editor", graph)
    monkeypatch.setattr(source_contract, "apply_batch", real_apply)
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
        avail_degraded = source_contract.index_availability(db, graph)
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
        avail_ready = source_contract.index_availability(db, graph)
        assert avail_ready["sqlite"]["state"] == "ready"
        assert avail_ready["fts"]["state"] == "ready"
        assert avail_ready["neo4j"]["state"] == "ready"
        assert avail_ready["vector"]["status"] == "ready"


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
                avail = source_contract.index_availability(db, recovered_graph)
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
            avail = source_contract.index_availability(db, kg)
            assert avail["neo4j"]["state"] == "ready"
            assert avail["neo4j"]["expected"] == avail["neo4j"]["synced"]
            assert avail["neo4j"]["missing"] == []
    finally:
        kg.close()
