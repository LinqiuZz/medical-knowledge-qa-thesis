import os
import uuid

import httpx
import pytest
from app import auth, store
from app.decision import route
from app.main import app
from app.models import Question
from fastapi.testclient import TestClient


@pytest.fixture
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("ECG_DB", str(tmp_path / "test.sqlite3"))
    monkeypatch.delenv("TYPESAFE_API_KEY", raising=False)
    monkeypatch.delenv("ECG_MODEL_DIR", raising=False)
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


def test_jev_timeout(monkeypatch):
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
