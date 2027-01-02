"""HTTP governance entry points for source contracts (issue #13).

Admin-only preflight/register/review/import, rollback and availability are
exercised through the real FastAPI app with a temporary SQLite database and no
cloud providers or Neo4j. Legacy (unregistered) sources remain opt-in.
"""

import sqlite3
import time
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient

from app import auth, publication, source_contract, store, vector_index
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


def register_contract_through_http(client, admin, item, *, approve=True):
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
    if approve:
        reviewed = client.post(
            f"/api/admin/source-contracts/{item.source}/{digest}/review",
            headers=admin,
            json={"decision": "approved", "note": "批量测试审批"},
        )
        assert reviewed.status_code == 200
    return digest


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
        ("get", "/api/admin/source-contracts", None),
        ("get", "/api/admin/source-contracts/c13api/" + "0" * 64, None),
        ("get", "/api/admin/jobs", None),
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


def test_contract_list_and_detail_expose_declaration_and_review_log(client, admin):
    item = article("c13read", "read")
    body = contract_body(item, responsible="合成审核员")
    preview = client.post(
        "/api/admin/source-contracts/preflight", headers=admin, json=body
    )
    assert preview.status_code == 200
    digest = preview.json()["digest"]
    registered = client.post(
        "/api/admin/source-contracts", headers=admin, json=body
    )
    assert registered.status_code == 201

    listed = client.get("/api/admin/source-contracts", headers=admin)
    assert listed.status_code == 200
    rows = {row["digest"]: row for row in listed.json()}
    assert digest in rows
    assert rows[digest]["review_status"] == "pending"
    assert rows[digest]["declaration"]["license_scope"] == body["declaration"]["license_scope"]

    reviewed = client.post(
        f"/api/admin/source-contracts/{item.source}/{digest}/review",
        headers=admin,
        json={"decision": "approved", "note": "合成审批记录"},
    )
    assert reviewed.status_code == 200
    detail = client.get(
        f"/api/admin/source-contracts/{item.source}/{digest}", headers=admin
    )
    assert detail.status_code == 200
    value = detail.json()
    assert value["review_status"] == "approved"
    assert value["reviewer"] == "editor"
    assert value["declaration"]["content_digest"] == digest
    assert value["declaration"]["locations"][0]["page"] == "p.11"
    assert value["review_log"][0]["decision"] == "approved"
    assert value["review_log"][0]["reviewer"] == "editor"
    assert value["review_log"][0]["note"] == "合成审批记录"

    missing = client.get(
        f"/api/admin/source-contracts/{item.source}/" + "f" * 64, headers=admin
    )
    assert missing.status_code == 404


def test_revision_detail_exposes_digest_for_contract_linking(client, admin):
    item = article("c13digest", "digest")
    body = contract_body(item)
    preflight = client.post(
        "/api/admin/source-contracts/preflight", headers=admin, json=body
    )
    assert preflight.status_code == 200
    rid = publish_through_http(client, admin, item)
    detail = client.get("/api/revisions/" + rid, headers=admin)
    assert detail.status_code == 200
    assert detail.json()["digest"] == preflight.json()["digest"]

def test_batch_contract_import_reports_created_rejected_skipped_and_duplicate(
    client, admin, monkeypatch
):
    old = article("c13batch_old", "old")
    old_rid = publish_through_http(client, admin, old)
    accepted = article("c13batch_new", "new")
    accepted_digest = register_contract_through_http(client, admin, accepted)
    pending = article("c13batch_pending", "pending")
    register_contract_through_http(client, admin, pending, approve=False)
    dup_a = article("c13batch_dup", "d", "v1")
    dup_b = article("c13batch_dup", "d", "v2")

    refresh_calls = []
    monkeypatch.setattr(client.app.state.jobs, "refresh", lambda: refresh_calls.append(1))
    response = client.post(
        "/api/admin/source-contracts/import",
        headers=admin,
        json={
            "articles": [
                accepted.model_dump(mode="json"),
                old.model_dump(mode="json"),
                pending.model_dump(mode="json"),
                dup_a.model_dump(mode="json"),
                dup_b.model_dump(mode="json"),
            ]
        },
    )
    assert response.status_code == 200
    result = response.json()
    assert len(result["created"]) == 1
    assert result["skipped"] == {old.source: "already_published"}
    assert result["rejected"] == {
        pending.source: ["unreviewed"],
        dup_a.source: ["duplicate_source_in_batch"],
    }
    assert result["vector_refresh"] == "disabled"
    assert refresh_calls == [1]
    with store.database() as db:
        assert store.active(db, accepted.source) == result["created"][0]
        assert store.active(db, old.source) == old_rid
        assert store.active(db, pending.source) is None
        assert store.active(db, dup_a.source) is None
        trace = source_contract.trace_citation(db, f"{result['created'][0]}.1")
        assert trace["content_digest"] == accepted_digest
    availability = client.get("/api/admin/knowledge/availability", headers=admin)
    assert availability.status_code == 200
    assert availability.json()["fts"]["state"] == "ready"
    assert availability.json()["vector"]["status"] == "disabled"


def test_batch_contract_import_failure_rolls_back_publication(client, admin, monkeypatch):
    old = article("c13rollback_old", "rbo")
    rid1 = publish_through_http(client, admin, old)
    newer = article("c13rollback_old", "rbo", "v2")
    register_contract_through_http(client, admin, newer)
    with store.database() as db:
        before = source_contract.publication_digest(db)
        heads = {
            row[0]
            for row in db.execute("SELECT id FROM revision WHERE state='published'")
        }
    real_apply = publication.apply_batch

    def fail_after_apply(con, articles, actor, *, _staged_rids=None, _plan=None):
        real_apply(con, articles, actor, _staged_rids=_staged_rids, _plan=_plan)
        raise sqlite3.OperationalError("simulated sqlite write failure")

    monkeypatch.setattr(publication, "apply_batch", fail_after_apply)
    with pytest.raises(sqlite3.OperationalError):
        client.post(
            "/api/admin/source-contracts/import",
            headers=admin,
            json={"articles": [newer.model_dump(mode="json")]},
        )
    with store.database() as db:
        assert {
            row[0]
            for row in db.execute("SELECT id FROM revision WHERE state='published'")
        } == heads
        assert store.active(db, old.source) == rid1
        assert source_contract.publication_digest(db) == before
        assert (
            db.execute(
                "SELECT count(*) FROM revision WHERE source=? AND state='published'",
                (old.source,),
            ).fetchone()[0]
            == 1
        )


def test_availability_reports_corrupt_vector_index_as_unavailable(
    client, admin, monkeypatch
):
    item = article("c13vecunavailable", "vu")
    publish_through_http(client, admin, item)
    vector_index.path().write_bytes(b"not a sqlite database")
    monkeypatch.setenv("WEMM_API_KEY", "test")
    response = client.get("/api/admin/knowledge/availability", headers=admin)
    assert response.status_code == 200
    status = response.json()
    assert status["sqlite"]["state"] == "ready"
    assert status["fts"]["state"] == "ready"
    assert status["vector"]["status"] == "unavailable"
    assert status["vector"]["indexed"] == 0


def test_duplicate_source_import_rejects_without_partial_publication(client, admin):
    first = article("c13api_duplicate", "dupapi", "v1")
    second = article("c13api_duplicate", "dupapi", "v2")
    for item in (first, second):
        body = contract_body(item)
        preview = client.post(
            "/api/admin/source-contracts/preflight", headers=admin, json=body
        )
        assert preview.status_code == 200
        digest = preview.json()["digest"]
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

    with store.database() as db:
        before = source_contract.publication_digest(db)
    imported = client.post(
        "/api/admin/source-contracts/import",
        headers=admin,
        json={"articles": [first.model_dump(mode="json"), second.model_dump(mode="json")]},
    )
    assert imported.status_code == 200
    assert imported.json() == {
        "batch_id": None,
        "publication_before": before,
        "publication": before,
        "vector_refresh": "skipped",
        "created": [],
        "skipped": {},
        "rejected": {first.source: ["duplicate_source_in_batch"]},
    }
    with store.database() as db:
        assert all(
            a.source != first.source
            for a in source_contract.published_articles(db).values()
        )
    assert client.get("/api/revisions", headers=admin).json() == []


def test_active_contract_rejection_requires_withdrawal(client, admin, monkeypatch):
    item = article("c13review", "gate")
    rid = publish_through_http(client, admin, item)
    pid = f"{rid}.1"
    digest = source_contract.article_digest(item)
    url = f"/api/admin/source-contracts/{item.source}/{digest}"
    reject = {"decision": "rejected", "note": "来源授权需要复核"}
    before = client.get(url, headers=admin).json()
    calls = []
    monkeypatch.setattr(client.app.state.jobs, "refresh", lambda: calls.append(1))

    refused = client.post(url + "/review", headers=admin, json=reject)
    assert refused.status_code == 409 and "下架" in refused.text
    assert client.get(url, headers=admin).json() == before
    assert not calls
    with store.database() as db:
        assert source_contract.trace_citation(db, pid)["review_status"] == "approved"
        assert pid in store.snapshot(db)[2]
        assert store.lexical(db, "uniqgatev1", 10) == [pid]

    assert client.post(f"/api/revisions/{rid}/withdraw", headers=admin).status_code == 200
    assert calls == [1]
    result = client.post(url + "/review", headers=admin, json=reject)
    assert result.status_code == 200 and result.json()["review_status"] == "rejected"
    detail = client.get(url, headers=admin).json()
    assert [r["decision"] for r in detail["review_log"]] == ["rejected", "approved"]
    assert client.post(f"/api/revisions/{rid}/rollback", headers=admin).status_code == 409
    assert calls == [1]
    with store.database() as db:
        assert pid not in store.snapshot(db)[2]
        assert store.lexical(db, "uniqgatev1", 10) == []
        with pytest.raises(LookupError):
            source_contract.trace_relation(db, pid, 0)
        with pytest.raises(LookupError):
            source_contract.trace_citation(db, pid)

    approval = {"decision": "approved", "note": "已重新核实"}
    assert client.post(url + "/review", headers=admin, json=approval).status_code == 200
    assert client.post(f"/api/revisions/{rid}/rollback", headers=admin).status_code == 200
    assert calls == [1, 1]
    with store.database() as db:
        assert store.lexical(db, "uniqgatev1", 10) == [pid]


def test_review_of_older_digest_does_not_affect_current_version(client, admin):
    old = article(version="v1")
    current = article(version="v2")
    previous = publish_through_http(client, admin, old)
    rid = publish_through_http(client, admin, current)
    digest = source_contract.article_digest(old)
    result = client.post(
        f"/api/admin/source-contracts/{old.source}/{digest}/review",
        headers=admin, json={"decision": "rejected", "note": "仅旧版本退回"},
    )
    assert result.status_code == 200
    assert client.post(f"/api/revisions/{previous}/rollback", headers=admin).status_code == 409
    with store.database() as db:
        assert source_contract.trace_citation(db, f"{rid}.1")["review_status"] == "approved"


@pytest.fixture(
    params=[
        ("publication_allowed", False),
        ("page", "p.99"),
        ("chapter", "第2章 第3节"),
        ("locator", "https://example.org/c13/c13apipre#p99"),
        ("edition", "2025 第2版"),
        ("responsible", "另一位来源维护员"),
        ("license_scope", "CC BY 4.0；仅摘要可发布"),
        ("source_type", "guideline"),
    ],
    ids=[
        "publication_allowed",
        "page",
        "chapter",
        "locator",
        "edition",
        "responsible",
        "license_scope",
        "source_type",
    ],
)
def changed_contract(request):
    field, value = request.param
    item = article("c13apipre", "pre")
    body = contract_body(item)
    target = (
        body["declaration"]["locations"][0]
        if field in {"page", "chapter", "locator"}
        else body["declaration"]
    )
    target[field] = value
    return body, field


def test_preflight_rejects_changed_declaration_after_same_article_approved(
    client, admin, changed_contract
):
    item = article("c13apipre", "pre")
    publish_through_http(client, admin, item)
    good = contract_body(item)
    changed, field = changed_contract

    unchanged = client.post(
        "/api/admin/source-contracts/preflight", headers=admin, json=good
    )
    assert unchanged.status_code == 200
    assert unchanged.json()["ready"] is True
    assert unchanged.json()["reasons"] == []

    preview = client.post(
        "/api/admin/source-contracts/preflight", headers=admin, json=changed
    )
    assert preview.status_code == 200
    payload = preview.json()
    assert payload["ready"] is False
    assert "unreviewed" in payload["reasons"]
    if field == "publication_allowed":
        assert "no_publication_right" in payload["reasons"]


def test_register_changed_declaration_after_approval_conflicts_and_preserves_review(
    client, admin, changed_contract
):
    item = article("c13apipre", "pre")
    rid = publish_through_http(client, admin, item)
    digest = source_contract.article_digest(item)
    detail_url = f"/api/admin/source-contracts/{item.source}/{digest}"
    before = client.get(detail_url, headers=admin)
    assert before.status_code == 200
    before_payload = before.json()
    assert before_payload["review_status"] == "approved"
    assert len(before_payload["review_log"]) == 1

    changed, _ = changed_contract
    refused = client.post(
        "/api/admin/source-contracts", headers=admin, json=changed
    )
    assert refused.status_code == 409

    after = client.get(detail_url, headers=admin)
    assert after.status_code == 200
    assert after.json() == before_payload
    with store.database() as db:
        trace = source_contract.trace_citation(db, f"{rid}.1")
        assert trace["locator"]["page"] == "p.11"
        assert trace["review_status"] == "approved"

    unchanged = client.post(
        "/api/admin/source-contracts", headers=admin, json=contract_body(item)
    )
    assert unchanged.status_code == 201
    assert unchanged.json()["review_status"] == "approved"
