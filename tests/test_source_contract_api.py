"""HTTP governance entry points for source contracts (issue #13).

Admin-only preflight/register/review/import, rollback and availability are
exercised through the real FastAPI app with a temporary SQLite database and no
cloud providers or Neo4j. Legacy (unregistered) sources remain opt-in.
"""

import time
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient

from app import auth, backup, source_contract, store
from app.main import create_app
from app.models import Article


@pytest.fixture
def client(monkeypatch, tmp_path):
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


def article(source="c13api", tag="api", version="v1"):
    a = f"C13API_{tag}_A"
    b = f"C13API_{tag}_B"
    return Article.model_validate(
        {
            "source": source,
            "title": f"来源契约 HTTP 测试 {tag} {version}",
            "publisher": "契约测试出版社",
            "url": f"https://example.org/c13/{source}#{version}",
            "entities": [
                {"id": a, "name": f"契约甲{tag}", "kind": "结构"},
                {"id": b, "name": f"契约乙{tag}", "kind": "结构"},
            ],
            "passages": [
                {
                    "section": "第1章 第1节",
                    "excerpt": f"契约甲与契约乙直接相连。{version} uniq{tag}{version}",
                    "summary": f"甲与乙关系的 Wiki 摘要。{version} uniq{tag}{version}",
                    "terms": [f"契约甲{tag}", f"契约乙{tag}"],
                    "entities": [a, b],
                    "relations": [
                        {"subject": a, "predicate": "连接", "object": b}
                    ],
                    "kind": "definition",
                }
            ],
        }
    )


def contract_body(item, **overrides):
    declaration = {
        "source_type": "textbook",
        "license_scope": "CC BY 4.0；仅摘要和短摘可发布",
        "publication_allowed": True,
        "edition": "2024 第1版",
        "responsible": "来源维护员",
        "locations": [
            {
                "passage": 1,
                "chapter": "第1章 第1节",
                "page": "p.11",
                "locator": f"https://example.org/c13/{item.source}#p11",
            }
        ],
    }
    declaration.update(overrides)
    return {
        "article": item.model_dump(mode="json"),
        "declaration": declaration,
    }


def wait_job(client, admin, jid):
    for _ in range(200):
        response = client.get("/api/admin/jobs/" + jid, headers=admin)
        assert response.status_code == 200
        row = response.json()
        if row["state"] in ("failed", "succeeded"):
            return row
        time.sleep(0.01)
    pytest.fail("job timed out")


def submit_import_job(client, admin, item):
    response = client.post(
        "/api/admin/jobs",
        headers=admin,
        json={
            "kind": "import",
            "drafts": [
                {"article": item.model_dump(mode="json"), "base_revision": None}
            ],
        },
    )
    assert response.status_code == 202
    return wait_job(client, admin, response.json()["id"])


def publish_through_http(client, admin, item):
    body = contract_body(item)
    preflight = client.post(
        "/api/admin/source-contracts/preflight", headers=admin, json=body
    )
    assert preflight.status_code == 200
    digest = preflight.json()["digest"]
    registered = client.post(
        "/api/admin/source-contracts", headers=admin, json=body
    )
    assert registered.status_code == 201
    reviewed = client.post(
        f"/api/admin/source-contracts/{item.source}/{digest}/review",
        headers=admin,
        json={"decision": "approved", "note": "核对原书位置"},
    )
    assert reviewed.status_code == 200
    imported = client.post(
        "/api/admin/source-contracts/import",
        headers=admin,
        json={"articles": [item.model_dump(mode="json")]},
    )
    assert imported.status_code == 200
    return imported.json()["created"][0]


def test_source_contract_admin_routes_require_admin(client):
    item = article()
    body = contract_body(item)
    review = "/api/admin/source-contracts/" + item.source + "/" + "0" * 64 + "/review"
    checks = [
        ("post", "/api/admin/source-contracts/preflight", body),
        ("post", "/api/admin/source-contracts", body),
        (
            "post",
            "/api/admin/source-contracts/import",
            {"articles": [item.model_dump(mode="json")]},
        ),
        ("post", review, {"decision": "approved", "note": ""}),
        ("post", "/api/revisions/nope/rollback", None),
        ("get", "/api/admin/knowledge/availability", None),
        ("get", "/api/admin/provenance/citations/nope.1", None),
        ("get", "/api/admin/provenance/relations/nope.1", None),
    ]

    def check(headers, expected):
        for method, path, payload in checks:
            kwargs = {"headers": headers} if headers else {}
            if payload is not None:
                kwargs["json"] = payload
            assert client.request(method, path, **kwargs).status_code == expected, path

    check(None, 401)
    password = uuid4().hex
    registered = client.post(
        "/api/auth/register", json={"username": "reader", "password": password}
    )
    assert registered.status_code == 201
    reader = {"Authorization": "Bearer " + registered.json()["access_token"]}
    check(reader, 403)


def test_contract_preflight_register_review_import_flow(client, admin):
    item = article()
    good = contract_body(item)

    preview = client.post(
        "/api/admin/source-contracts/preflight", headers=admin, json=good
    )
    assert preview.status_code == 200
    assert preview.json()["reasons"] == ["unreviewed"]
    assert preview.json()["ready"] is False
    digest = preview.json()["digest"]

    bad = contract_body(item, source_type="blog")
    preview = client.post(
        "/api/admin/source-contracts/preflight", headers=admin, json=bad
    )
    assert "source_type" in preview.json()["reasons"]
    refused = client.post(
        "/api/admin/source-contracts", headers=admin, json=bad
    )
    assert refused.status_code == 409

    registered = client.post(
        "/api/admin/source-contracts", headers=admin, json=good
    )
    assert registered.status_code == 201
    assert registered.json()["review_status"] == "pending"

    pending_import = client.post(
        "/api/admin/source-contracts/import",
        headers=admin,
        json={"articles": [item.model_dump(mode="json")]},
    )
    assert pending_import.status_code == 200
    assert pending_import.json()["created"] == []
    assert pending_import.json()["rejected"] == {item.source: ["unreviewed"]}

    reviewed = client.post(
        f"/api/admin/source-contracts/{item.source}/{digest}/review",
        headers=admin,
        json={"decision": "approved", "note": "核对原书位置"},
    )
    assert reviewed.status_code == 200
    assert reviewed.json()["review_status"] == "approved"

    ready = client.post(
        "/api/admin/source-contracts/preflight", headers=admin, json=good
    )
    assert ready.json()["reasons"] == [] and ready.json()["ready"] is True

    # Re-registering the same approved digest must not downgrade it to pending.
    again = client.post("/api/admin/source-contracts", headers=admin, json=good)
    assert again.status_code == 201
    assert again.json()["review_status"] == "approved"

    imported = client.post(
        "/api/admin/source-contracts/import",
        headers=admin,
        json={"articles": [item.model_dump(mode="json")]},
    )
    assert imported.status_code == 200
    result = imported.json()
    assert len(result["created"]) == 1 and result["rejected"] == {}
    rid = result["created"][0]

    duplicate = client.post(
        "/api/admin/source-contracts/import",
        headers=admin,
        json={"articles": [item.model_dump(mode="json")]},
    )
    assert duplicate.json()["created"] == []
    assert duplicate.json()["skipped"] == {item.source: "already_published"}

    with store.database() as db:
        trace = source_contract.trace_citation(db, f"{rid}.1")
        assert trace["content_digest"] == digest
        assert trace["locator"]["locator"] == f"https://example.org/c13/{item.source}#p11"
        assert trace["review_status"] == "approved"

    availability = client.get("/api/admin/knowledge/availability", headers=admin)
    assert availability.status_code == 200
    status = availability.json()
    assert status["sqlite"]["state"] == "ready"
    assert status["fts"]["state"] == "ready"
    assert status["vector"]["status"] == "disabled"
    assert status["neo4j"]["state"] == "unavailable"
    health = client.get("/health").json()
    assert health["models"]["vectors"]["status"] == "disabled"


def test_rollback_route_restores_old_publication_and_refreshes(client, admin, monkeypatch):
    old = article(version="v1")
    new = article(version="v2")
    rid1 = publish_through_http(client, admin, old)
    rid2 = publish_through_http(client, admin, new)
    with store.database() as db:
        cards = store.snapshot(db)[2]
        assert set(pid for pid, card in cards.items() if card["source"] == old.source) == {f"{rid2}.1"}

    calls = []
    monkeypatch.setattr(client.app.state.jobs, "refresh", lambda: calls.append(1))
    rolled = client.post(f"/api/revisions/{rid1}/rollback", headers=admin)
    assert rolled.status_code == 200 and rolled.json()["state"] == "published"
    assert calls == [1]
    with store.database() as db:
        cards = store.snapshot(db)[2]
        assert set(pid for pid, card in cards.items() if card["source"] == old.source) == {f"{rid1}.1"}
        assert source_contract.trace_citation(db, f"{rid1}.1")["version"] == 1
        with pytest.raises(LookupError):
            source_contract.trace_citation(db, f"{rid2}.1")
    # A repeated rollback is a no-op and must not queue a second vector build.
    again = client.post(f"/api/revisions/{rid1}/rollback", headers=admin)
    assert again.status_code == 200 and calls == [1]


def test_provenance_admin_routes_and_old_evidence_after_withdraw(client, admin):
    item = article("c13prov", "prov")
    rid = publish_through_http(client, admin, item)
    pid = f"{rid}.1"

    citation = client.get(f"/api/admin/provenance/citations/{pid}", headers=admin)
    assert citation.status_code == 200
    body = citation.json()
    assert body["citation"] == pid
    assert body["source"] == item.source
    assert body["review_status"] == "approved"
    assert body["locator"]["page"] == "p.11"
    assert body["source_type"] == "textbook"
    assert body["edition"] == "2024 第1版"

    relation = client.get(
        f"/api/admin/provenance/relations/{pid}?index=0", headers=admin
    )
    assert relation.status_code == 200
    rel = relation.json()
    assert rel["relation"]["predicate"] == "连接"
    assert rel["support"] == pid
    assert rel["support_revision"] == rel["revision"] == rid
    assert rel["review_status"] == "approved"
    assert rel["locator"] == body["locator"]

    for path in (
        f"/api/admin/provenance/citations/{rid}.99",
        "/api/admin/provenance/citations/missing.1",
        f"/api/admin/provenance/relations/{pid}?index=1",
        "/api/admin/provenance/relations/missing.1",
    ):
        assert client.get(path, headers=admin).status_code == 404, path

    conflict = client.get(f"/api/admin/provenance/citations/{rid}.01", headers=admin)
    assert conflict.status_code == 409

    withdrawn = client.post(f"/api/revisions/{rid}/withdraw", headers=admin)
    assert withdrawn.status_code == 200
    for path in (
        f"/api/admin/provenance/citations/{pid}",
        f"/api/admin/provenance/relations/{pid}?index=0",
    ):
        assert client.get(path, headers=admin).status_code == 409, path
    assert client.get(f"/api/evidence/{pid}").status_code == 404
    history = client.get(f"/api/sources/{item.source}/history", headers=admin).json()
    assert history[0]["state"] == "withdrawn"


def test_availability_http_reports_partial_fts_and_simulated_graph(
    client, admin, monkeypatch
):
    item = article("c13avail", "avh")
    rid = publish_through_http(client, admin, item)
    pid = f"{rid}.1"
    status = client.get("/api/admin/knowledge/availability", headers=admin).json()
    assert status["sqlite"]["state"] == "ready"
    assert status["fts"]["state"] == "ready"
    assert status["vector"]["status"] == "disabled"
    with store.database() as db:
        expected_revs = list(source_contract.published_articles(db))
    assert status["neo4j"] == {
        "state": "unavailable",
        "configured": False,
        "reason": "not_configured",
        "expected": len(expected_revs),
        "synced": 0,
        "missing": expected_revs[:20],
    }

    with store.database(True) as db:
        db.execute("DELETE FROM lex WHERE pid=?", (pid,))
    partial = client.get("/api/admin/knowledge/availability", headers=admin).json()
    assert partial["fts"]["state"] == "partial"
    assert partial["fts"]["missing"] == [pid]

    with store.database() as db:
        active = set(source_contract.published_articles(db))
    monkeypatch.setattr(
        client.app.state.graph, "synced_revisions", active, raising=False
    )
    simulated = client.get("/api/admin/knowledge/availability", headers=admin).json()
    assert simulated["neo4j"]["state"] == "ready"
    assert simulated["neo4j"]["source"] == "synced_revisions"

    monkeypatch.setattr(client.app.state.graph, "synced_revisions", set(), raising=False)
    stale = client.get("/api/admin/knowledge/availability", headers=admin).json()
    assert stale["neo4j"]["state"] == "stale"
    assert rid in stale["neo4j"]["missing"]

    assert client.post(f"/api/revisions/{rid}/withdraw", headers=admin).status_code == 200
    after = client.get("/api/admin/knowledge/availability", headers=admin).json()
    assert after["fts"]["state"] == "ready"
    assert after["sqlite"]["passages"] == (
        partial["sqlite"]["passages"] - len(item.passages)
    )


def test_rejected_gated_sources_never_answerable_via_qa(client, admin):
    unreviewed = article("c13api_unrev", "unrev")
    unreviewed_body = contract_body(unreviewed)
    assert (
        client.post(
            "/api/admin/source-contracts", headers=admin, json=unreviewed_body
        ).status_code
        == 201
    )

    def refused_registration(source, tag, **overrides):
        item = article(source, tag)
        body = contract_body(item, **overrides)
        preflight = client.post(
            "/api/admin/source-contracts/preflight", headers=admin, json=body
        )
        assert preflight.status_code == 200
        registered = client.post(
            "/api/admin/source-contracts", headers=admin, json=body
        )
        assert registered.status_code == 409
        imported = client.post(
            "/api/admin/source-contracts/import",
            headers=admin,
            json={"articles": [item.model_dump(mode="json")]},
        ).json()
        assert imported["created"] == []
        return item, imported

    noright, noright_result = refused_registration(
        "c13api_noright", "noright", publication_allowed=False
    )
    missing, missing_result = refused_registration(
        "c13api_missing", "missing", locations=[]
    )

    conflict_v1 = article("c13api_conflict", "conf", "v1")
    conflict_v1_body = contract_body(conflict_v1)
    digest = client.post(
        "/api/admin/source-contracts/preflight", headers=admin, json=conflict_v1_body
    ).json()["digest"]
    assert (
        client.post(
            "/api/admin/source-contracts", headers=admin, json=conflict_v1_body
        ).status_code
        == 201
    )
    assert (
        client.post(
            f"/api/admin/source-contracts/{conflict_v1.source}/{digest}/review",
            headers=admin,
            json={"decision": "approved", "note": "核对"},
        ).status_code
        == 200
    )
    assert len(
        client.post(
            "/api/admin/source-contracts/import",
            headers=admin,
            json={"articles": [conflict_v1.model_dump(mode="json")]},
        ).json()["created"]
    ) == 1
    conflict_v2 = article("c13api_conflict", "conf", "v2")
    conflict_v2_result = client.post(
        "/api/admin/source-contracts/import",
        headers=admin,
        json={"articles": [conflict_v2.model_dump(mode="json")]},
    ).json()
    assert conflict_v2_result["created"] == []

    assert noright_result["rejected"][noright.source] == ["unregistered_contract"]
    assert missing_result["rejected"][missing.source] == ["unregistered_contract"]
    assert conflict_v2_result["rejected"][conflict_v2.source] == ["version_conflict"]

    pending_result = client.post(
        "/api/admin/source-contracts/import",
        headers=admin,
        json={"articles": [unreviewed.model_dump(mode="json")]},
    ).json()
    assert pending_result["created"] == []
    assert pending_result["rejected"][unreviewed.source] == ["unreviewed"]

    published_sources = {
        row["source"]
        for row in client.get("/api/admin/sources", headers=admin).json()
    }
    assert not {
        unreviewed.source,
        noright.source,
        missing.source,
    } & published_sources
    assert conflict_v1.source in published_sources

    tokens = {
        "uniqunrevv1": unreviewed,
        "uniqnorightv1": noright,
        "uniqmissingv1": missing,
        "uniqconfv2": conflict_v2,
    }
    for token, item in tokens.items():
        result = client.post(
            "/api/qa",
            json={
                "question": token,
                "decision": "local",
                "mode": "rag",
                "generator": "extract",
                "semantic": False,
                "rerank": False,
                "save_history": False,
            },
        )
        assert result.status_code == 200
        body = result.json()
        assert body["status"] == "insufficient", (token, body["status"])
        assert body["citations"] == []
    availability = client.get("/api/admin/knowledge/availability", headers=admin).json()
    assert availability["fts"]["state"] == "ready"


def test_jobs_import_uses_contract_gate_but_keeps_legacy_opt_in(client, admin):
    item = article("c13job", "job")
    body = contract_body(item)
    registered = client.post(
        "/api/admin/source-contracts", headers=admin, json=body
    )
    assert registered.status_code == 201
    digest = registered.json()["digest"]

    pending = submit_import_job(client, admin, item)
    assert pending["state"] == "succeeded"
    assert pending["result"]["drafts"] == []
    assert pending["result"]["rejected"] == {item.source: ["unreviewed"]}
    assert client.get("/api/revisions", headers=admin).json() == []

    reviewed = client.post(
        f"/api/admin/source-contracts/{item.source}/{digest}/review",
        headers=admin,
        json={"decision": "approved", "note": "审核通过"},
    )
    assert reviewed.status_code == 200
    allowed = submit_import_job(client, admin, item)
    assert allowed["state"] == "succeeded"
    assert len(allowed["result"]["drafts"]) == 1

    changed = article("c13job", "job", "v2")
    conflicted = submit_import_job(client, admin, changed)
    assert conflicted["state"] == "succeeded"
    assert conflicted["result"]["drafts"] == []
    assert conflicted["result"]["rejected"] == {item.source: ["version_conflict"]}

    legacy = article("c13legacy", "legacy")
    legacy_job = submit_import_job(client, admin, legacy)
    assert legacy_job["state"] == "succeeded"
    assert len(legacy_job["result"]["drafts"]) == 1


def test_admin_batch_mixed_outcomes_replay_rollback_and_unavailable_index(
    client, admin, monkeypatch
):
    good = article("c13mixgood", "mg")
    pending = article("c13mixpend", "mp")
    skipped = article("c13mixskip", "ms")
    bad = article("c13mixbad", "mb")

    def register(item, approve=False):
        response = client.post(
            "/api/admin/source-contracts", headers=admin, json=contract_body(item)
        )
        assert response.status_code == 201
        digest = response.json()["digest"]
        if approve:
            reviewed = client.post(
                f"/api/admin/source-contracts/{item.source}/{digest}/review",
                headers=admin,
                json={"decision": "approved", "note": "批量回归审批"},
            )
            assert reviewed.status_code == 200
        return digest

    for item, approve in ((good, True), (pending, False), (skipped, True)):
        register(item, approve=approve)

    first = client.post(
        "/api/admin/source-contracts/import",
        headers=admin,
        json={"articles": [skipped.model_dump(mode="json")]},
    )
    assert first.status_code == 200
    skipped_rid = first.json()["created"][0]

    calls = []
    monkeypatch.setattr(
        client.app.state.jobs, "refresh", lambda: calls.append("refresh")
    )
    mixed = client.post(
        "/api/admin/source-contracts/import",
        headers=admin,
        json={
            "articles": [
                item.model_dump(mode="json")
                for item in (good, bad, pending, skipped)
            ]
        },
    )
    assert mixed.status_code == 200
    body = mixed.json()
    assert len(body["created"]) == 1
    good_rid = body["created"][0]
    assert body["skipped"] == {skipped.source: "already_published"}
    assert body["rejected"] == {
        bad.source: ["unregistered_contract"],
        pending.source: ["unreviewed"],
    }
    assert body["vector_refresh"] == "disabled"
    assert calls == ["refresh"]
    assert body["publication"] != body["publication_before"]

    active = {row["source"]: row for row in client.get("/api/admin/sources", headers=admin).json()}
    assert active[good.source]["id"] == good_rid
    assert active[skipped.source]["id"] == skipped_rid
    assert pending.source not in active and bad.source not in active

    unavailable = client.get(
        "/api/admin/knowledge/availability", headers=admin
    ).json()
    assert unavailable["publication"] == body["publication"]
    assert unavailable["sqlite"]["state"] == "ready"
    assert unavailable["fts"]["state"] == "ready"
    assert unavailable["vector"]["status"] == "disabled"
    assert unavailable["neo4j"]["state"] == "unavailable"
    assert unavailable["neo4j"]["reason"] == "not_configured"

    with store.database() as db:
        revisions_before = db.execute("SELECT count(*) FROM revision").fetchone()[0]
    replay = client.post(
        "/api/admin/source-contracts/import",
        headers=admin,
        json={
            "articles": [
                item.model_dump(mode="json")
                for item in (good, bad, pending, skipped)
            ]
        },
    )
    assert replay.status_code == 200
    replay_body = replay.json()
    assert replay_body["batch_id"] is None
    assert replay_body["created"] == []
    assert replay_body["skipped"] == {
        good.source: "already_published",
        skipped.source: "already_published",
    }
    assert replay_body["rejected"] == body["rejected"]
    assert replay_body["publication_before"] == replay_body["publication"] == body["publication"]
    assert replay_body["vector_refresh"] == "skipped"
    assert calls == ["refresh"]
    with store.database() as db:
        assert db.execute("SELECT count(*) FROM revision").fetchone()[0] == revisions_before

    # Failed batch leaves the committed head and effective revisions untouched
    # and records the failed attempt in the audit trail.
    newer = article("c13mixgood", "mg", "v2")
    register(newer, approve=True)
    real_snapshot = backup.snapshot
    monkeypatch.setattr(
        backup, "snapshot", lambda: (_ for _ in ()).throw(OSError("disk full"))
    )
    with pytest.raises(OSError, match="disk full"):
        client.post(
            "/api/admin/source-contracts/import",
            headers=admin,
            json={"articles": [newer.model_dump(mode="json")]},
        )
    monkeypatch.setattr(backup, "snapshot", real_snapshot)
    assert calls == ["refresh"]
    active = {row["source"]: row for row in client.get("/api/admin/sources", headers=admin).json()}
    assert active[good.source]["id"] == good_rid
    assert active[good.source]["version"] == 1
    with store.database() as db:
        assert db.execute("SELECT count(*) FROM revision").fetchone()[0] == revisions_before
    audit = client.get("/api/admin/audit?limit=20", headers=admin).json()
    assert any(row["action"] == "batch_publish_failed" for row in audit)

    recovered = client.post(
        "/api/admin/source-contracts/import",
        headers=admin,
        json={"articles": [newer.model_dump(mode="json")]},
    )
    assert recovered.status_code == 200
    assert len(recovered.json()["created"]) == 1
    assert calls == ["refresh", "refresh"]
    active = {row["source"]: row for row in client.get("/api/admin/sources", headers=admin).json()}
    assert active[good.source]["id"] == recovered.json()["created"][0]
    assert active[good.source]["version"] == 2
