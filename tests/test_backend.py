import base64
import os
import threading
import uuid

import httpx
import pytest
from fastapi.testclient import TestClient

from app import auth, store
from app.decision import route
from app.main import app
from app.models import Question


@pytest.fixture
def client(tmp_path, monkeypatch):
    # Reproduce the original 53-source corpus for the frozen regression fixtures.
    monkeypatch.setenv("ECG_SEED_PROFILE", "full")
    monkeypatch.setenv("ECG_DB", str(tmp_path / "test.sqlite3"))
    monkeypatch.setenv("ECG_ATTACHMENT_DIR", str(tmp_path / "attachments"))
    monkeypatch.delenv("TYPESAFE_API_KEY", raising=False)
    monkeypatch.delenv("JEV_API_KEY", raising=False)
    monkeypatch.delenv("WEMM_API_KEY", raising=False)
    monkeypatch.setenv("ECG_MODEL_DIR", "")
    # Integration database is opt-in. Never write tests to an existing project namespace.
    if os.getenv("ECG_TEST_BOLT"):
        monkeypatch.setenv("NEO4J_URI", os.environ["ECG_TEST_BOLT"])
    else:
        monkeypatch.delenv("NEO4J_URI", raising=False)
    monkeypatch.setenv("ECG_GRAPH_SCOPE", "ecg-test-" + uuid.uuid4().hex)
    with TestClient(app) as c:
        yield c


@pytest.fixture
def admin(client):
    password = uuid.uuid4().hex
    auth.set_admin("editor", password)
    response = client.post(
        "/api/auth/login", json={"username": "editor", "password": password}
    )
    return {"Authorization": "Bearer " + response.json()["access_token"]}


def ask(c, question, **kwargs):
    return c.post("/api/qa", json={"question": question, **kwargs})


@pytest.mark.parametrize(
    "question,status,source",
    [
        ("Holter 是什么检查？", "answered", "xmu"),
        ("普通心电图和 Holter 有什么差别？", "answered", "btch"),
        ("做 Holter 为什么要记活动日记？", "answered", "nhsa"),
        ("Holter 需要多少钱？", "insufficient", None),
        ("它的意思是什么？", "clarify", None),
        ("我现在胸口剧痛怎么办？", "urgent", None),
        ("我该吃什么药？", "clinical", None),
        ("为什么海水是咸的？", "insufficient", None),
        ("QRS 是什么意思？", "answered", "medline"),
    ],
)
def test_retrieval(client, question, status, source):
    result = ask(client, question, mode="rag").json()
    assert result["status"] == status
    if source:
        assert result["citations"][0]["source"] == source
        assert (
            client.get(
                "/api/evidence/" + result["claims"][0]["citations"][0]
            ).status_code
            == 200
        )
    else:
        assert not result["citations"]


def test_blank(client):
    assert ask(client, "   ").status_code == 422


def test_different_predicates_and_source_backed_followup(client):
    paired = ask(
        client,
        "从 LVOLT 说到 QRS，它们一个描述什么特征、一个反映什么活动？",
        mode="rag",
    ).json()
    assert paired["status"] == "answered"
    first, second = paired["subanswers"]
    assert "低电压" in first["answer"] and "心室" in second["answer"]
    follow = ask(
        client, "P 波反映什么？再说它所属的检查通常用来观察什么。", mode="rag"
    ).json()
    first, second = follow["subanswers"]
    assert follow["status"] == "answered" and "电信号" in second["answer"]
    assert second["trace"]["context_sources"] == first["citation_ids"]


def test_unknown_relationship_asks_for_clarification(client):
    body = ask(
        client, "Holter 是什么？再说它所属的检查通常用来观察什么。", mode="rag"
    ).json()
    assert body["status"] == "partial"
    assert (
        body["subanswers"][1]["status"] == "clarify"
        and not body["subanswers"][1]["claims"]
    )


def test_local_workflow_and_published_wiki(client):
    assert client.get("/health").json()["workflow"] == "langgraph"
    qt = client.get("/api/wiki/QT interval").json()
    assert qt["id"] == "QT" and qt["misconceptions"]
    assert (
        client.get("/api/evidence/" + qt["misconceptions"][0]["citation"]).status_code
        == 200
    )
    body = ask(client, "① Holter 是哪种检查？EKG 是做什么用的？", mode="rag").json()
    assert body["trace"]["workflow"] == "langgraph" and body["status"] == "answered"
    assert [p["trace"]["selected"] for p in body["subanswers"]] == ["rag", "rag"]


def test_auto_retry_only_for_retrieved_gap(client, monkeypatch):
    from app import qa

    called = []

    def fake(q, graph, **kwargs):
        called.append(q.mode)
        item = qa._gap("insufficient", "缺少证据")
        mode = "rag" if q.mode == "auto" else q.mode
        item["trace"].update(
            selected=mode, decision={"provider": "local", "mode": "rag"}
        )
        item["contract"].update(selected=mode, route_provider="local")
        return item

    monkeypatch.setattr(qa, "_answer_one", fake)
    body = ask(client, "Holter 是什么检查？").json()
    assert called == ["auto", "sag"]
    assert [x["mode"] for x in body["trace"]["attempts"]] == ["rag", "sag"]
    called.clear()
    assert ask(client, "我现在胸痛不缓解怎么办？").json()["status"] == "urgent"
    assert called == []


def test_review_and_reject(client, admin):
    card = client.get("/api/wiki/QT").json()["citations"][0]
    published = client.get("/api/revisions/" + card["revision"], headers=admin).json()
    payload = {"article": published["article"], "base_revision": published["id"]}
    for decision in ["rejected", "approved"]:
        rid = client.post("/api/revisions", json=payload, headers=admin).json()[
            "revision"
        ]
        queue = client.get("/api/revisions", headers=admin)
        stamp = queue.headers["X-HeartQA-Draft-Version"]
        assert any(r["id"] == rid and r["review"] == "pending" for r in queue.json())
        page = client.get("/api/revisions?offset=1", headers=admin)
        assert page.headers["X-HeartQA-Draft-Version"] == stamp
        note = {"decision": decision, "note": "核对原文定位"}
        assert client.post(f"/api/revisions/{rid}/review", json=note).status_code == 401
        result = client.post(
            f"/api/revisions/{rid}/review", headers=admin, json=note
        ).json()
        assert result["actor"] == "editor" and result["decision"] == decision
        next_page = client.get("/api/revisions?offset=1", headers=admin)
        assert next_page.headers["X-HeartQA-Draft-Version"] != stamp
        assert client.get("/api/evidence/" + rid + ".1").status_code == 404
        expected = 409 if decision == "rejected" else 200
        assert (
            client.post(f"/api/revisions/{rid}/publish", headers=admin).status_code
            == expected
        )


def test_real_bundled_classifier_to_wiki(client, monkeypatch):
    monkeypatch.delenv("ECG_MODEL_DIR", raising=False)
    data = client.get("/api/samples/ptbxl-00001").json()
    result = data["inference"]
    assert result["model_version"] == "ptbxl103-100hz-cnn-v1" and result["candidates"]
    assert client.post("/api/ecg/analyze", json=data["wave"]).json() == result
    for c in result["candidates"]:
        assert (
            c["score"] >= c["threshold"]
            and client.get("/api/wiki/" + c["entity"]).status_code == 200
        )
    assert client.get("/api/ecg/model").json()["evaluation"]["record_counts"] == [
        17418,
        2183,
        2198,
    ]
    for item in client.get("/api/samples").json():
        sample = client.get("/api/samples/" + item["id"]).json()
        assert sample["inference"]["model_version"] == result["model_version"]
        assert sample["dataset_annotations"] and sample["fold"] == item["fold"]


@pytest.mark.parametrize("mode", ["rag", "sag"])
def test_two_questions_require_two_direct_sources(client, mode):
    if mode == "sag" and not os.getenv("ECG_TEST_BOLT"):
        pytest.skip("requires Neo4j")
    question = "心电图测的信号是什么，其中哪段波形反映心室活动？请分别说明。"
    body = ask(client, question, mode=mode).json()
    assert body["status"] == "answered"
    first, second = body["subanswers"]
    assert "电信号" in first["answer"] and "心室" in second["answer"]
    assert first["citation_ids"] != second["citation_ids"]
    for part in (first, second):
        assert part["trace"]["selected"] == mode
        assert part["claims"][0]["subquestion_id"] == part["id"]
        assert client.get("/api/evidence/" + part["citation_ids"][0]).status_code == 200


def test_shared_budget_and_missing_evidence(client):
    for question, limit in [
        ("分别解释 P 波和 QRS 波群各是什么。", 1),
        ("先解释 Holter，再说本地收费是多少。", 4),
    ]:
        result = ask(client, question, mode="rag", limit=limit).json()
        assert result["status"] == "partial"
        assert [p["status"] for p in result["subanswers"]] == [
            "answered",
            "insufficient",
        ]
        assert not result["subanswers"][1]["citation_ids"]
        assert len(result["claims"]) == 1


def test_comparison_and_clinical_priority(client):
    comparison = ask(
        client, "普通心电图和 Holter 在记录时长上有什么区别？", mode="rag"
    ).json()
    assert comparison["status"] == "answered" and "subanswers" not in comparison
    guarded = ask(client, "Holter 怎么收费？我该吃什么药？", mode="sag").json()
    assert guarded["status"] == "clinical" and not guarded["claims"]


def test_missing_label_context_is_not_filled_from_another_part(client):
    q = "这个英文标签的含义是什么？QRS 波群是什么意思？"
    for context, expected in [(None, "clarify"), ("SR", "answered")]:
        body = ask(client, q, mode="rag", context_entity=context).json()
        first, second = body["subanswers"]
        assert first["status"] == expected and second["status"] == "answered"
        if context is None:
            assert not first["claims"] and body["status"] == "partial"
        else:
            assert "窦性心律" in first["answer"] and body["status"] == "answered"


def test_withdrawal_between_subanswers(client, admin, monkeypatch):
    from app import qa
    from app.workflow import parallel_enabled

    retrieve = qa._answer_one
    lock = threading.Lock()
    calls = []
    withdrawals = []
    both_retrieved = threading.Barrier(2, timeout=5) if parallel_enabled() else None

    def retrieve_then_withdraw(*args, **kwargs):
        item = retrieve(*args, **kwargs)
        current = args[0]
        with lock:
            calls.append(
                {
                    "question": current.question,
                    "citations": [
                        (citation["id"], citation["revision"])
                        for citation in item.get("citations", [])
                    ],
                    "answer": item.get("answer"),
                }
            )
        # Serial runs withdraw between subquestions. In parallel a withdrawal
        # can land while the other worker is still in its retrieval; that other
        # answer may then legitimately fail its own stale-source check. Let both
        # completed answers reach assembly first, then revoke one citation and
        # assert that its holder (not a fixed slot) is the one invalidated.
        if both_retrieved is not None:
            both_retrieved.wait()
        with lock:
            if withdrawals or not item.get("citations"):
                return item
            citation = item["citations"][0]
            withdrawals.append(
                {
                    "question": current.question,
                    "citation": citation["id"],
                    "revision": citation["revision"],
                }
            )
            response = client.post(
                "/api/revisions/" + citation["revision"] + "/withdraw",
                headers=admin,
            )
            assert response.status_code == 200
        return item

    monkeypatch.setattr(qa, "_answer_one", retrieve_then_withdraw)
    body = ask(client, "Holter 什么意思？SR 什么意思？", mode="rag").json()
    assert len(withdrawals) == 1
    revoked = withdrawals[0]
    holders = {
        call["question"]
        for call in calls
        if revoked["revision"] in {revision for _, revision in call["citations"]}
    }
    assert holders == {revoked["question"]}
    assert body["status"] == "partial"
    assert len(body["subanswers"]) == 2
    parts = {part["question"]: part for part in body["subanswers"]}
    holder = parts[revoked["question"]]
    original_answer = next(
        call["answer"] for call in calls if call["question"] == revoked["question"]
    )
    assert "来源已更新" not in original_answer
    assert holder["status"] == "insufficient"
    assert holder["answer"] != original_answer
    assert "来源已更新" in holder["answer"]
    assert not holder["citation_ids"] and not holder["claims"]
    assert revoked["citation"] not in holder["citation_ids"]
    assert all(
        revoked["citation"] not in claim["citations"] for claim in body["claims"]
    )
    other_question = next(question for question in parts if question != revoked["question"])
    other = parts[other_question]
    assert other["status"] == "answered" and other["citation_ids"]
    assert all(c["revision"] != revoked["revision"] for c in body["citations"])
    assert revoked["citation"] not in {c["id"] for c in body["citations"]}


def test_wiki_and_sample(client):
    assert client.get("/api/wiki", params={"q": "holter"}).json()[0]["id"] == "AMB"
    assert "REST" in client.get("/api/wiki/AMB").json()["related"]
    record = client.get("/api/samples/ptbxl-00001").json()
    wave = record["wave"]
    assert len(wave["values"]) == 12 and all(len(v) == 1000 for v in wave["values"])
    assert wave["values"][0][0] == -0.119
    assert (
        record["inference"]["status"] == "model_unavailable"
        and record["inference"]["candidates"] == []
    )
    assert client.post("/api/ecg/analyze", json=wave).json() == record["inference"]
    wave["leads"].reverse()
    assert client.post("/api/ecg/analyze", json=wave).status_code == 422


def test_context(client):
    result = ask(client, "这个标签是什么意思？", context_entity="SR", mode="rag").json()
    assert result["status"] == "answered" and "窦性心律" in result["answer"]


def test_docs_local(client):
    assert "/assets/swagger/swagger-ui-bundle.js" in client.get("/docs").text
    assert client.get("/assets/swagger/swagger-ui-bundle.js").status_code == 200


def test_sessions(client, admin):
    assert client.get("/api/admin/audit").status_code == 401
    assert client.get("/api/admin/audit", headers=admin).status_code == 200
    assert client.post("/api/auth/logout", headers=admin).status_code == 200
    assert client.get("/api/admin/audit", headers=admin).status_code == 401


def test_failed_projection_keeps_current_publication(client, admin, monkeypatch):
    from app.graph import GraphUnavailable

    old = ask(client, "Holter 是什么检查？", mode="rag").json()["citations"][0]
    source = client.get("/api/revisions/" + old["revision"], headers=admin).json()
    rid = client.post(
        "/api/revisions",
        headers=admin,
        json={"base_revision": source["id"], "article": source["article"]},
    ).json()["revision"]

    def unavailable(articles):
        raise GraphUnavailable("fixture")

    with monkeypatch.context() as m:
        graph = app.state.graph
        m.setattr(graph, "driver", object())
        m.setattr(graph, "sync", unavailable)
        assert (
            client.post(f"/api/revisions/{rid}/publish", headers=admin).status_code
            == 503
        )
    assert client.get("/api/evidence/" + old["id"]).status_code == 200
    assert client.get("/api/evidence/" + rid + ".1").status_code == 404
    assert client.get("/api/revisions/" + rid, headers=admin).json()["state"] == "draft"


def test_revision_lifecycle(client, admin):
    before = ask(client, "Holter 和常规心电图有什么区别？", mode="rag").json()[
        "citations"
    ][0]
    old = client.get("/api/revisions/" + before["revision"], headers=admin).json()
    a = old["article"]
    a["passages"][0]["section"] = "修订版比对段落"
    payload = {"base_revision": old["id"], "article": a}

    def draft():
        response = client.post("/api/revisions", headers=admin, json=payload)
        assert response.status_code == 201
        return response.json()["revision"]

    rid = draft()
    stale = draft()
    assert client.get("/api/evidence/" + rid + ".1").status_code == 404
    assert (
        client.post("/api/revisions/" + rid + "/publish", headers=admin).status_code
        == 200
    )
    assert (
        client.post("/api/revisions/" + rid + "/publish", headers=admin).status_code
        == 200
    )
    assert (
        client.post("/api/revisions/" + stale + "/publish", headers=admin).status_code
        == 409
    )
    assert client.get("/api/evidence/" + before["id"]).status_code == 404
    assert (
        client.get("/api/evidence/" + rid + ".1").json()["section"] == "修订版比对段落"
    )
    assert (
        client.post("/api/revisions/" + rid + "/withdraw", headers=admin).status_code
        == 200
    )
    assert client.get("/api/evidence/" + rid + ".1").status_code == 404
    assert all(
        edge["object"] != "REST"
        for edge in client.get("/api/wiki/AMB").json()["relations"]
    )
    for mode in ["rag", "sag"] if os.getenv("ECG_TEST_BOLT") else ["rag"]:
        assert (
            ask(client, "Holter 和常规心电图有什么区别？", mode=mode).json()["status"]
            == "insufficient"
        )
    store.init()
    assert client.get("/api/evidence/" + rid + ".1").status_code == 404


def test_graph_or_explicit_unavailable(client):
    question = "Holter 和常规心电图有什么区别？"
    if not os.getenv("ECG_TEST_BOLT"):
        assert ask(client, question, mode="sag").status_code == 503
        assert (
            ask(client, question, mode="auto").json()["trace"]["fallback"]
            == "graph_unavailable"
        )
        return
    assert client.get("/health").json()["neo4j"] == "ready"
    both = client.post("/api/qa/compare", json={"question": question}).json()
    for mode in ["rag", "sag"]:
        assert both[mode]["trace"]["selected"] == mode
        assert both[mode]["citations"][0]["source"] == "btch"
    assert both["sag"]["trace"]["paths"] and not both["rag"]["trace"]["paths"]
    graph = client.get("/api/graph/REST").json()
    assert any(e["from"] == "AMB" and e["to"] == "REST" for e in graph["edges"])
    answer = ask(client, "心电图包含哪些波形？", mode="sag").json()
    assert (
        answer["status"] == "answered"
        and "P 波" in answer["answer"]
        and "QRS" in answer["answer"]
    )


def test_decision_missing_key(client):
    result = ask(client, "Holter 是什么检查？", decision="jev").json()
    assert result["trace"]["decision"]["reason"] == "jev_key_missing"
    assert result["trace"]["selected"] == "rag"


@pytest.mark.parametrize(
    "choice,confidence,reason",
    [
        ("sag", 0.94, "choice"),
        ("sag", 0.38, "jev_low_confidence_or_no_anchor"),
        ("bad", 0.99, "jev_unavailable"),
    ],
)
def test_jev_contract(monkeypatch, choice, confidence, reason):
    monkeypatch.delenv("JEV_API_KEY", raising=False)
    monkeypatch.setenv("TYPESAFE_API_KEY", "fixture-token")

    def respond(req):
        import json

        payload = json.loads(req.content)
        assert req.url.host == "api.typesafe.ai" and req.url.path == "/v1/systemone"
        assert payload["questions"]["route"]["type"] == "choice"
        assert set(payload["questions"]["route"]["criteria"]) == {"rag", "sag"}
        return httpx.Response(
            200,
            json={
                "model": "fixture",
                "answers": {
                    "route": {
                        "type": "choice",
                        "choice": choice,
                        "confidence": confidence,
                    }
                },
            },
        )

    with httpx.Client(transport=httpx.MockTransport(respond)) as transport:
        result = route(
            Question(question="比较两种检查", decision="jev"),
            ["AMB", "REST"],
            "comparison",
            transport,
        )
    assert result["reason"] == reason


def test_jev_moark_contract(monkeypatch):
    monkeypatch.setenv("JEV_API_KEY", "fixture-token")
    monkeypatch.setenv("JEV_API_URL", "https://api.moark.com/v1/systemone")
    monkeypatch.setenv("JEV_MODEL", "AutoTrust-JEV-27B-v1.1")
    monkeypatch.setenv("TYPESAFE_API_KEY", "legacy-token")

    def respond(req):
        import json

        payload = json.loads(req.content)
        assert req.url.host == "api.moark.com" and req.url.path == "/v1/systemone"
        assert req.headers["Authorization"] == "Bearer fixture-token"
        assert payload["model"] == "AutoTrust-JEV-27B-v1.1"
        assert payload["questions"]["route"]["type"] == "choice"
        return httpx.Response(
            200,
            json={
                "model": "AutoTrust-JEV-27B-v1.1",
                "answers": {
                    "route": {
                        "type": "choice",
                        "choice": "sag",
                        "confidence": 0.94,
                    }
                },
            },
        )

    with httpx.Client(transport=httpx.MockTransport(respond)) as transport:
        result = route(
            Question(question="比较两种检查", decision="jev"),
            ["AMB", "REST"],
            "comparison",
            transport,
        )
    assert result["provider"] == "jev"
    assert result["mode"] == "sag"
    assert result["model"] == "AutoTrust-JEV-27B-v1.1"
    assert result["confidence"] == 0.94


def test_jev_timeout(monkeypatch):
    monkeypatch.delenv("JEV_API_KEY", raising=False)
    monkeypatch.setenv("TYPESAFE_API_KEY", "fixture-token")

    def timeout(req):
        raise httpx.ReadTimeout("fixture")

    with httpx.Client(transport=httpx.MockTransport(timeout)) as transport:
        result = route(
            Question(question="Holter", decision="jev"),
            ["AMB"],
            "definition",
            transport,
        )
    assert result["provider"] == "local" and result["reason"] == "jev_unavailable"


def test_reader_and_permissions(client, admin):
    assert "心知" in client.get("/").text
    for asset in ("app.js", "style.css"):
        assert client.get("/ui/" + asset).status_code == 200
    assert client.get("/docs").status_code == 200
    assert client.get("/api/admin/sources").status_code == 401
    assert len(client.get("/api/admin/sources", headers=admin).json()) == 53


def test_withdraw_backup_recovery(client, admin, tmp_path, monkeypatch):
    from app import backup

    card = ask(client, "Holter 是什么检查？", mode="rag").json()["citations"][0]
    rid = card["revision"]
    url = "/api/evidence/" + card["id"]
    assert client.post(f"/api/revisions/{rid}/withdraw", headers=admin).is_success
    assert not client.get(url).is_success
    (saved,) = (tmp_path / "backups").glob("*.sqlite3")
    dest = tmp_path / "recovered.sqlite3"
    backup.restore(saved, dest)
    with pytest.raises(FileExistsError):
        backup.restore(saved, dest)
    monkeypatch.setenv("ECG_DB", str(dest))
    assert client.get("/api/admin/sources", headers=admin).status_code == 401
    assert client.get(url).json()["revision"] == rid
    result = ask(client, "Holter 是什么检查？", mode="rag").json()
    assert result["citations"][0]["id"] == card["id"]
    with store.database() as db:
        assert db.execute("SELECT count(*) FROM lex").fetchone()[0] == 97
        assert (
            db.execute("SELECT action FROM audit ORDER BY id DESC").fetchone()[0]
            == "restore"
        )


def test_snapshot_failure_blocks_withdrawal(client, admin, monkeypatch):
    from app import backup

    card = ask(client, "Holter 是什么检查？", mode="rag").json()["citations"][0]

    def fail():
        raise OSError("disk full")

    monkeypatch.setattr(backup, "snapshot", fail)
    with pytest.raises(OSError):
        client.post("/api/revisions/" + card["revision"] + "/withdraw", headers=admin)
    assert client.get("/api/evidence/" + card["id"]).is_success


def test_reader_cases(client, monkeypatch):
    from benchmarks import eval_auth
    from benchmarks.acceptance import evaluate

    monkeypatch.setenv(eval_auth.USER_ENV, "eval-admin")
    monkeypatch.setenv(eval_auth.PASSWORD_ENV, "eval-admin-password")
    eval_auth.provision_disposable_admin()
    result = evaluate(client)["rag"]
    assert all(row["ok"] for row in result["cases"])
    assert result["summary"]["unsupported"] == 0


def test_candidate_budget(client):
    q = "Holter 是什么检查？"
    for invalid in (0, 49):
        assert ask(client, q, candidate_limit=invalid).status_code == 422
    result = ask(client, q, mode="rag", candidate_limit=16, limit=1).json()
    assert len(result["citations"]) == 1
    assert result["trace"]["candidates"]["retrieved"] > 1


PNG = base64.b64decode(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk"
    "+A8AAQUBAScY42YAAAAASUVORK5CYII="
)


def test_text_attachment_is_used_as_reference(client):
    upload = client.post(
        "/api/attachments",
        files={"file": ("记录.txt", "ZLZQ 实验记录：甲组在室温下完成测量。".encode(), "text/plain")},
    )
    assert upload.status_code == 200
    meta = upload.json()
    assert meta["kind"] == "document"
    assert meta["has_text"] is True
    assert meta["chunks"] >= 1
    assert client.get(meta["url"]).content == "ZLZQ 实验记录：甲组在室温下完成测量。".encode()
    assert client.get(f"/api/attachments/{meta['id']}").json()["name"] == "记录.txt"

    result = ask(
        client, "ZLZQ 实验记录是什么？", mode="rag", attachments=[meta["id"]]
    ).json()
    trace = result["trace"]["attachments"]
    assert trace["provided"] == 1
    assert trace["references"] == len(result["references"]) >= 1
    assert trace["ranking"] == "local-text"
    reference = next(item for item in result["references"] if item["kind"] == "text")
    assert reference["attachment_id"] == meta["id"]
    assert "ZLZQ" in reference["text"]
    assert reference["match"] in {"keyword", "preview"}


def test_image_attachment_is_returned_as_reference(client):
    upload = client.post(
        "/api/attachments",
        files={"file": ("心电截图.png", PNG, "image/png")},
    )
    assert upload.status_code == 200
    meta = upload.json()
    assert meta["kind"] == "image"
    assert meta["has_text"] is False
    assert client.get(meta["url"]).content == PNG

    result = ask(client, "这张截图是什么？", mode="rag", attachments=[meta["id"]]).json()
    assert any(
        item["kind"] == "image" and item["url"] == meta["url"]
        for item in result["references"]
    )


def test_attachment_semantic_ranking_with_wemm(client, monkeypatch):
    from app import embeddings

    monkeypatch.setenv("WEMM_API_KEY", "fixture-token")
    monkeypatch.setenv("WEMM_EMBEDDING_MODEL", "WeMM-test")
    monkeypatch.setenv("WEMM_DIMENSIONS", "2")

    def vectors(texts):
        return [
            [1.0, 0.0] if ("甲" in text or "测试" in text) else [0.0, 1.0]
            for text in texts
        ]

    monkeypatch.setattr(embeddings, "embed_texts", vectors)
    default_local = client.post(
        "/api/attachments",
        files={"file": ("默认本地.txt", "本地默认记录。".encode(), "text/plain")},
    ).json()
    assert default_local["embedded"] is False
    assert default_local["processing_mode"] == "local"

    first = client.post(
        "/api/attachments?consent_embedding=true",
        files={"file": ("乙.txt", "乙组记录。".encode(), "text/plain")},
    ).json()
    second = client.post(
        "/api/attachments?consent_embedding=true",
        files={"file": ("甲.txt", "甲组记录。".encode(), "text/plain")},
    ).json()
    assert first["embedded"] is True and second["embedded"] is True

    result = ask(
        client,
        "请根据附件解释测试问题。",
        mode="rag",
        attachments=[first["id"], second["id"]],
        attachment_consent={
            "status": "granted",
            "embedding": True,
            "multimodal": False,
            "attachment_ids": [first["id"], second["id"]],
        },
    ).json()
    trace = result["trace"]["attachments"]
    assert trace["ranking"] == "wemm-embedding"
    assert trace["embedding"] == {
        "provider": "wemm",
        "model": "WeMM-test",
        "dimensions": 2,
    }
    references = [item for item in result["references"] if item["kind"] == "text"]
    assert references[0]["attachment_id"] == second["id"]
    assert references[0]["match"] == "embedding"


def test_image_attachment_embedding_marks_semantic_ranking(client, monkeypatch):
    from app import embeddings

    monkeypatch.setenv("WEMM_API_KEY", "fixture-token")
    monkeypatch.setattr(
        embeddings, "embed_texts", lambda texts: [[1.0, 0.0] for _ in texts]
    )
    monkeypatch.setattr(embeddings, "embed_image", lambda raw: [0.0, 1.0])
    meta = client.post(
        "/api/attachments?consent_embedding=true",
        files={"file": ("心电截图.png", PNG, "image/png")},
    ).json()
    assert meta["embedded"] is True
    result = ask(
        client,
        "请根据这张截图解释测试问题。",
        mode="rag",
        attachments=[meta["id"]],
        attachment_consent={
            "status": "granted",
            "embedding": True,
            "multimodal": False,
            "attachment_ids": [meta["id"]],
        },
    ).json()
    assert result["trace"]["attachments"]["ranking"] == "wemm-embedding"
    assert any(item["url"] == meta["url"] for item in result["references"])


def test_attachment_embedding_failure_falls_back_locally(client, monkeypatch):
    from app import embeddings

    monkeypatch.setenv("WEMM_API_KEY", "fixture-token")
    monkeypatch.setattr(
        embeddings, "embed_texts", lambda texts: [[1.0, 0.0] for _ in texts]
    )
    meta = client.post(
        "/api/attachments?consent_embedding=true",
        files={"file": ("记录.txt", "ZLZQ 实验记录。".encode(), "text/plain")},
    ).json()

    def fail(texts):
        raise embeddings.EmbeddingError("provider down")

    monkeypatch.setattr(embeddings, "embed_texts", fail)
    result = ask(
        client,
        "ZLZQ 实验记录是什么？",
        mode="rag",
        attachments=[meta["id"]],
        attachment_consent={
            "status": "granted",
            "embedding": True,
            "multimodal": False,
            "attachment_ids": [meta["id"]],
        },
    ).json()
    trace = result["trace"]["attachments"]
    assert trace["ranking"] == "local-text"
    assert trace["embedding"]["error"] == "EmbeddingError"
    assert any(
        item["attachment_id"] == meta["id"] and item["match"] == "keyword"
        for item in result["references"]
    )


def test_attachment_validation(client, monkeypatch):
    from app import attachments

    assert attachments.MAX_BYTES == 50 * 1024 * 1024
    monkeypatch.setattr(attachments, "MAX_BYTES", 16)
    response = client.post(
        "/api/attachments",
        files={"file": ("too-large.txt", b"x" * 17, "text/plain")},
    )
    assert response.status_code == 413
    assert client.post(
        "/api/attachments",
        files={"file": ("script.exe", b"MZ", "application/octet-stream")},
    ).status_code == 415
    assert client.post(
        "/api/attachments", files={"file": ("empty.txt", b"", "text/plain")}
    ).status_code == 422
    assert ask(client, "ZLZQ 是什么？", attachments=["0" * 32]).status_code == 404
    assert ask(client, "ZLZQ 是什么？", attachments=["0" * 32] * 6).status_code == 422


def test_attachment_delete(client):
    meta = client.post(
        "/api/attachments",
        files={"file": ("note.md", b"ZLZQ note", "text/markdown")},
    ).json()
    assert client.delete(f"/api/attachments/{meta['id']}").is_success
    assert client.get(f"/api/attachments/{meta['id']}").status_code == 404


def test_waveform_uses_published_snapshot_and_disables_cache(client, monkeypatch):
    from app import ecg

    with store.database() as db:
        store.snapshot(db)
    monkeypatch.setattr(store, "published", lambda db: pytest.fail("unnecessary full reload"))
    monkeypatch.setattr(ecg, "infer", lambda wave: {
        "candidates": [{"entity": "PW"}, {"entity": "absent"}]
    })
    wave = ecg.sample().model_dump()
    wave["values"][0][0] = 0
    response = client.post("/api/ecg/analyze", json=wave).raise_for_status()
    assert response.headers["cache-control"] == "no-store"
    assert [item["wiki_url"] for item in response.json()["candidates"]] == [
        "/api/wiki/PW", None
    ]
