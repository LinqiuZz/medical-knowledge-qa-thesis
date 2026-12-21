"""Supplementary verification tests for issue #36 / PR #44 gaps.

Covers batch failure auditing, single-publication fault parity through the
admin HTTP API, driver-less verified graph adapters, duplicate/version
conflict batch outcomes through the admin HTTP API, and explicit no-Neo4j
local behavior.
"""

from __future__ import annotations

import json
import sqlite3
from types import SimpleNamespace
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient

from app import auth, backup, publication, source_contract, store
from app.graph import GraphUnavailable
from app.main import create_app
from app.models import Article


class FakeGraph:
    def __init__(self, *, fail_sync: Exception | None = None):
        self.driver = object()
        self.fail_sync = fail_sync
        self.revisions: dict[str, Article] = {}

    def sync(self, articles: dict[str, Article]):
        if self.fail_sync is not None:
            raise self.fail_sync
        self.revisions.update(articles)

    def synced_revisions(self, revisions):
        return {str(rid) for rid in revisions if str(rid) in self.revisions}

    def retrieve(self, anchors, revisions, limit):
        missing = [rid for rid in revisions if rid not in self.revisions]
        if missing:
            raise GraphUnavailable("图谱尚未同步当前资料版本")
        return []

    def neighborhood(self, anchors, revisions, limit):
        missing = [rid for rid in revisions if rid not in self.revisions]
        if missing:
            raise GraphUnavailable("图谱尚未同步当前资料版本")
        return []

    def close(self):
        return None


def _article(source="gap36", tag="g1", version="v1", **kwargs) -> Article:
    a = f"P36_{tag}_A"
    b = f"P36_{tag}_B"
    name_a = f"核验甲{tag}"
    name_b = f"核验乙{tag}"
    return Article.model_validate(
        {
            "source": source,
            "title": f"补缺核验 {tag} {version}",
            "publisher": "核验出版社",
            "url": f"https://example.org/gap36/{source}#{version}",
            "entities": [
                {"id": a, "name": name_a, "kind": "结构"},
                {"id": b, "name": name_b, "kind": "结构"},
            ],
            "passages": [
                {
                    "section": "第1章",
                    "excerpt": f"{name_a}连接{name_b}。{version} gap{tag}{version}",
                    "summary": f"{name_a}定义，{name_a}连接{name_b}。{version} gap{tag}{version}",
                    "terms": [name_a, name_b],
                    "entities": [a, b],
                    "relations": [
                        {"subject": a, "predicate": "连接", "object": b}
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
            "license_scope": "CC BY 4.0",
            "publication_allowed": True,
            "edition": "2026 第1版",
            "responsible": "来源维护员",
            "locations": [
                {
                    "passage": 1,
                    "chapter": "第1章",
                    "page": "p.1",
                    "locator": f"https://example.org/gap36/{item.source}#p1",
                }
            ],
        },
    }


def _register_and_approve(item: Article) -> str:
    digest = source_contract.article_digest(item)
    decl = source_contract.make_declaration(
        item,
        source_type="textbook",
        license_scope="CC BY 4.0",
        publication_allowed=True,
        edition="2026 第1版",
        responsible="来源维护员",
        locations=[
            {
                "passage": 1,
                "chapter": "第1章",
                "page": "p.1",
                "locator": f"https://example.org/gap36/{item.source}#p1",
            }
        ],
        review_status="pending",
    )
    with store.database(True) as db:
        source_contract.register(db, decl)
        source_contract.approve(db, item.source, digest, "editor", "核验通过")
    return digest


def _seed_graph() -> FakeGraph:
    graph = FakeGraph()
    with store.database() as db:
        graph.sync(store.published(db))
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


def _approve_via_api(client, admin, item):
    registered = client.post(
        "/api/admin/source-contracts", headers=admin, json=_contract_payload(item)
    )
    assert registered.status_code == 201
    digest = registered.json()["digest"]
    reviewed = client.post(
        f"/api/admin/source-contracts/{item.source}/{digest}/review",
        headers=admin,
        json={"decision": "approved", "note": "补缺核验"},
    )
    assert reviewed.status_code == 200
    return digest


def _batch_failed_rows(db):
    return [
        json.loads(row["target"])
        for row in db.execute(
            "SELECT target FROM audit WHERE action='batch_publish_failed' ORDER BY id"
        )
    ]


def test_driverless_verified_graph_adapter_is_staged_and_missing_sync_fails_closed(kb):
    item = _article("gap_adapter", "ga", "v1")
    _register_and_approve(item)
    synced: dict[str, Article] = {}
    adapter = SimpleNamespace(
        driver=None,
        sync=lambda batch: synced.update(batch),
        synced_revisions=lambda revisions: {r for r in revisions if r in synced},
    )
    out = publication.publish_batch([item], "editor", adapter)
    assert len(out["created"]) == 1
    with store.database() as db:
        active_ids = set(store.published(db))
        avail = source_contract.index_availability(db, adapter)
        assert avail["neo4j"]["state"] == "ready"
        assert avail["neo4j"]["expected"] == avail["neo4j"]["synced"] == len(active_ids)
    assert set(synced) == active_ids
    assert set(out["created"]) <= set(synced)

    # A graph claiming revision verification but unable to sync must fail closed.
    item2 = _article("gap_adapter", "ga", "v2")
    _register_and_approve(item2)
    broken = SimpleNamespace(
        driver=None,
        synced_revisions=lambda revisions: set(revisions),
    )
    with store.database() as db:
        before = source_contract.publication_digest(db)
    with pytest.raises(GraphUnavailable, match="图谱未提供同步接口"):
        publication.publish_batch([item2], "editor", broken)
    with store.database() as db:
        assert store.active(db, "gap_adapter") == out["created"][0]
        assert source_contract.publication_digest(db) == before
        failed = _batch_failed_rows(db)
        assert failed[-1]["error"] == "GraphUnavailable"
        assert failed[-1]["status"] == 503
        assert failed[-1]["publication"] == before


def test_failed_batch_attempts_are_audited_and_retry_converges(kb, monkeypatch):
    v1 = _article("gap_audit", "ga", "v1")
    v2 = _article("gap_audit", "ga", "v2")
    _register_and_approve(v1)
    _register_and_approve(v2)
    graph = _seed_graph()
    first = publication.publish_batch([v1], "editor", graph)
    rid1 = first["created"][0]
    with store.database() as db:
        base_digest = source_contract.publication_digest(db)
        existing_failed = len(_batch_failed_rows(db))

    # 1) Backup failure is audited without masking the original error.
    real_snapshot = backup.snapshot
    monkeypatch.setattr(
        backup, "snapshot", lambda: (_ for _ in ()).throw(OSError("disk full"))
    )
    with pytest.raises(OSError, match="disk full"):
        publication.publish_batch([v2], "editor", graph)
    monkeypatch.setattr(backup, "snapshot", real_snapshot)

    # 2) Graph sync failure is audited with 503 status semantics.
    graph.fail_sync = GraphUnavailable("neo4j offline")
    with pytest.raises(GraphUnavailable):
        publication.publish_batch([v2], "editor", graph)
    graph.fail_sync = None

    # 3) SQLite commit failure rolls back and is audited.
    real_apply = source_contract.apply_batch

    def failing_apply(con, articles, actor, *, _staged_rids=None, _plan=None):
        real_apply(con, articles, actor, _staged_rids=_staged_rids, _plan=_plan)
        raise sqlite3.OperationalError("simulated sqlite failure")

    monkeypatch.setattr(source_contract, "apply_batch", failing_apply)
    with pytest.raises(sqlite3.OperationalError):
        publication.publish_batch([v2], "editor", graph)
    monkeypatch.setattr(source_contract, "apply_batch", real_apply)

    with store.database() as db:
        assert store.active(db, "gap_audit") == rid1
        assert source_contract.publication_digest(db) == base_digest
        rows = _batch_failed_rows(db)[existing_failed:]
        assert [row["error"] for row in rows] == [
            "OSError",
            "GraphUnavailable",
            "OperationalError",
        ]
        assert [row["status"] for row in rows] == [None, 503, None]
        assert all(row["sources"] == ["gap_audit"] for row in rows)
        assert all(row["publication"] == base_digest for row in rows)
        assert all(row["publication_before"] == base_digest for row in rows)
        assert all(row["batch_id"] for row in rows)
        assert len({row["batch_id"] for row in rows}) == 3

    recovered = publication.publish_batch([v2], "editor", graph)
    assert len(recovered["created"]) == 1
    assert recovered["batch_id"] not in {row["batch_id"] for row in rows}
    with store.database() as db:
        avail = source_contract.index_availability(db, graph)
        assert avail["sqlite"]["state"] == "ready"
        assert avail["fts"]["state"] == "ready"
        assert avail["neo4j"]["state"] == "ready"


def test_single_publish_and_rollback_fault_parity_via_admin_api(tmp_path, monkeypatch):
    monkeypatch.setenv("ECG_DB", str(tmp_path / "single.sqlite3"))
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
        v1 = _article("gap_single", "gs", "v1")
        v2 = _article("gap_single", "gs", "v2")
        _approve_via_api(c, headers, v1)
        _approve_via_api(c, headers, v2)
        d1 = c.post(
            "/api/revisions",
            headers=headers,
            json={"article": v1.model_dump(mode="json"), "base_revision": None},
        )
        assert d1.status_code == 201
        rid1 = d1.json()["revision"]
        assert c.post(f"/api/revisions/{rid1}/publish", headers=headers).status_code == 200
        d2 = c.post(
            "/api/revisions",
            headers=headers,
            json={"article": v2.model_dump(mode="json"), "base_revision": rid1},
        )
        assert d2.status_code == 201
        rid2 = d2.json()["revision"]

        def assert_v1_clean():
            sources = {
                row["source"]: row
                for row in c.get("/api/admin/sources", headers=headers).json()
            }
            assert sources["gap_single"]["id"] == rid1
            assert c.get(f"/api/evidence/{rid1}.1").status_code == 200
            assert c.get(f"/api/evidence/{rid2}.1").status_code == 404
            avail = c.get("/api/admin/knowledge/availability", headers=headers).json()
            assert avail["sqlite"]["state"] == "ready"
            assert avail["fts"]["state"] == "ready"
            assert avail["neo4j"]["state"] == "ready"
            assert avail["neo4j"]["missing"] == []

        # Backup failure -> 500, old version readable, draft untouched.
        with monkeypatch.context() as m:
            m.setattr(
                backup, "snapshot", lambda: (_ for _ in ()).throw(OSError("disk full"))
            )
            assert (
                c.post(f"/api/revisions/{rid2}/publish", headers=headers).status_code
                == 500
            )
        assert_v1_clean()
        with store.database() as db:
            assert store.info(db, rid2)["state"] == "draft"

        # Graph sync failure -> 503, old version readable.
        graph.fail_sync = GraphUnavailable("neo4j offline")
        assert (
            c.post(f"/api/revisions/{rid2}/publish", headers=headers).status_code == 503
        )
        graph.fail_sync = None
        assert_v1_clean()
        with store.database() as db:
            assert store.info(db, rid2)["state"] == "draft"

        # SQLite commit failure -> 500 after graph staging, transaction rolls back.
        real_publish = store.publish

        def failing_publish(con, rid, actor, **kwargs):
            real_publish(con, rid, actor, **kwargs)
            raise sqlite3.OperationalError("simulated sqlite failure")

        with monkeypatch.context() as m:
            m.setattr(store, "publish", failing_publish)
            assert (
                c.post(f"/api/revisions/{rid2}/publish", headers=headers).status_code
                == 500
            )
        assert_v1_clean()
        with store.database() as db:
            assert store.info(db, rid2)["state"] == "draft"

        # Vector refresh enqueue failure -> 200, committed v2, explicit audit row.
        with monkeypatch.context() as m:
            m.setattr(
                c.app.state.jobs,
                "refresh",
                lambda: (_ for _ in ()).throw(RuntimeError("queue down")),
            )
            pub2 = c.post(f"/api/revisions/{rid2}/publish", headers=headers)
        assert pub2.status_code == 200
        sources = {
            row["source"]: row
            for row in c.get("/api/admin/sources", headers=headers).json()
        }
        assert sources["gap_single"]["id"] == rid2
        actions = [
            row["action"]
            for row in c.get("/api/admin/audit?limit=10", headers=headers).json()
        ]
        assert "vector_refresh_failed" in actions

        # Rollback failures keep v2 readable; successful retry restores v1.
        with monkeypatch.context() as m:
            m.setattr(
                backup, "snapshot", lambda: (_ for _ in ()).throw(OSError("disk full"))
            )
            assert (
                c.post(f"/api/revisions/{rid1}/rollback", headers=headers).status_code
                == 500
            )
        assert (
            c.get(f"/api/evidence/{rid2}.1").status_code == 200
        )
        graph.fail_sync = GraphUnavailable("neo4j offline")
        assert (
            c.post(f"/api/revisions/{rid1}/rollback", headers=headers).status_code
            == 503
        )
        graph.fail_sync = None
        assert (
            c.get(f"/api/evidence/{rid2}.1").status_code == 200
        )
        assert (
            c.post(f"/api/revisions/{rid1}/rollback", headers=headers).status_code
            == 200
        )
        assert_v1_clean()


def test_admin_api_duplicate_source_version_conflict_and_rejected_review(client, admin):
    graph = _seed_graph()
    client.app.state.graph = graph
    v1 = _article("gap_api", "gap", "v1")
    v2 = _article("gap_api", "gap", "v2")
    _approve_via_api(client, admin, v1)
    # v2 intentionally has no approved contract -> version_conflict.
    first = client.post(
        "/api/admin/source-contracts/import",
        headers=admin,
        json={"articles": [v1.model_dump(mode="json")]},
    )
    assert first.status_code == 200
    rid1 = first.json()["created"][0]
    with store.database() as db:
        digest = source_contract.publication_digest(db)

    duplicate = client.post(
        "/api/admin/source-contracts/import",
        headers=admin,
        json={
            "articles": [
                v1.model_dump(mode="json"),
                v2.model_dump(mode="json"),
            ]
        },
    )
    assert duplicate.status_code == 200
    assert duplicate.json()["created"] == []
    assert duplicate.json()["rejected"] == {
        "gap_api": ["duplicate_source_in_batch"]
    }
    assert duplicate.json()["publication"] == digest

    single_conflict = client.post(
        "/api/admin/source-contracts/import",
        headers=admin,
        json={"articles": [v2.model_dump(mode="json")]},
    )
    assert single_conflict.status_code == 200
    assert single_conflict.json()["rejected"] == {"gap_api": ["version_conflict"]}
    assert single_conflict.json()["publication"] == digest

    draft = client.post(
        "/api/revisions",
        headers=admin,
        json={"article": v2.model_dump(mode="json"), "base_revision": rid1},
    )
    assert draft.status_code == 201
    rid2 = draft.json()["revision"]
    rejected = client.post(
        f"/api/revisions/{rid2}/review",
        headers=admin,
        json={"decision": "rejected", "note": "核验拒绝"},
    )
    assert rejected.status_code == 200
    assert client.post(f"/api/revisions/{rid2}/publish", headers=admin).status_code == 409
    with store.database() as db:
        assert store.active(db, "gap_api") == rid1
        assert source_contract.publication_digest(db) == digest


def test_no_neo4j_local_mode_availability_explore_and_guards(client, admin):
    item = _article("gap_local", "gl", "v1")
    _approve_via_api(client, admin, item)
    imported = client.post(
        "/api/admin/source-contracts/import",
        headers=admin,
        json={"articles": [item.model_dump(mode="json")]},
    )
    assert imported.status_code == 200
    rid = imported.json()["created"][0]
    with store.database() as db:
        digest = source_contract.publication_digest(db)
        active_count = len(store.published(db))
    avail = client.get("/api/admin/knowledge/availability", headers=admin).json()
    assert avail["publication"] == digest
    assert avail["sqlite"]["state"] == "ready"
    assert avail["sqlite"]["revisions"] == active_count
    assert avail["fts"]["state"] == "ready"
    assert avail["vector"]["status"] == "disabled"
    assert avail["neo4j"]["state"] == "unavailable"
    assert avail["neo4j"]["reason"] == "not_configured"
    assert avail["neo4j"]["expected"] == active_count
    assert avail["neo4j"]["synced"] == 0

    explore = client.get("/api/explore/P36_gl_A?depth=1&limit=10")
    assert explore.status_code == 200
    assert explore.json()["source"] == "sqlite"
    assert all(edge["revision"] == rid for edge in explore.json()["edges"])
    assert client.get("/api/graph/P36_gl_A").status_code == 503

    explicit_sag = client.post(
        "/api/qa",
        json={"question": "核验甲gl是什么？", "mode": "sag", "decision": "local"},
    )
    assert explicit_sag.status_code == 503
    auto = client.post(
        "/api/qa",
        json={"question": "核验甲gl是什么？", "mode": "auto", "decision": "local"},
    )
    assert auto.status_code == 200
    assert auto.json()["status"] == "answered"
    assert [cit["id"] for cit in auto.json()["citations"]] == [f"{rid}.1"]