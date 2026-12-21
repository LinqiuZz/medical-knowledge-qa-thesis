"""Exercise the real HTTP and LangGraph gates; replace only outbound model I/O."""

import json

import httpx
import pytest
from fastapi.testclient import TestClient

from app.main import create_app

QUERY = {
    "question": "心房颤动是什么意思？",
    "decision": "jev",
    "mode": "sag2",
    "generator": "extract",
    "semantic": False,
    "rerank": False,
    "candidate_limit": 4,
    "save_history": False,
}


@pytest.fixture
def service(tmp_path, monkeypatch):
    for key in (
        "NEO4J_URI",
        "TYPESAFE_API_KEY",
        "HEARTQA_JEV_EVIDENCE",
        "LANGFUSE_PUBLIC_KEY",
        "LANGFUSE_SECRET_KEY",
    ):
        monkeypatch.delenv(key, raising=False)
    monkeypatch.setenv("ECG_DB", str(tmp_path / "seed.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "textbooks")
    monkeypatch.setenv("JEV_API_KEY", "fixture")
    monkeypatch.setenv("JEV_API_URL", "https://jev.invalid/choice")
    calls = []

    def respond(url, *, json, **kwargs):
        calls.append((url, json))
        # Deliberately disagree with the extractive answer.
        request = httpx.Request("POST", url)
        return httpx.Response(
            200,
            request=request,
            json={
                "answers": {
                    k: {"type": "choice", "choice": v, "confidence": 0.99}
                    for k, v in (("aspect", "meaning"), ("evidence", "none"))
                }
            },
        )

    monkeypatch.setattr(httpx, "post", respond)
    with TestClient(create_app()) as client:
        yield client, calls


def ask(client, path, **updates):
    response = client.post(
        path, json={**QUERY, **updates}, headers={"x-heartqa-benchmark": "e1-gate"}
    )
    assert response.status_code == 200
    if path.endswith("/stream"):
        events = [
            json.loads(line.removeprefix("data: "))
            for line in response.iter_lines()
            if line
        ]
        assert events[-1]["type"] == "result"
        return events[-1]["data"]
    return response.json()


@pytest.mark.parametrize("path", ["/api/qa", "/api/qa/stream"])
def test_disagreeing_proposal_is_trace_only(service, monkeypatch, path):
    client, calls = service
    base = ask(client, path)
    assert base["status"] == "answered" and base["claims"]
    assert "semantic_evidence" not in base["trace"] and not calls
    monkeypatch.setenv("HEARTQA_JEV_EVIDENCE", "shadow")
    result = ask(client, path)
    assert all(
        result[k] == base[k] for k in ("status", "answer", "claims", "citations")
    )
    audit = result["trace"]["semantic_evidence"]
    assert audit["action"] == "abstain"
    assert (
        len(calls)
        == audit["calls"]
        == result["trace"]["retrieval_api_calls"]["jev_evidence"]
        == 1
    )
    url, body = calls[0]
    assert url == "https://jev.invalid/choice"
    assert set(body["questions"]) == {"aspect", "evidence"}
    assert QUERY["question"] not in str(audit)
    assert not any(pid in str(body) for pid in audit["pool"])


def test_shadow_is_server_controlled(service, monkeypatch):
    client, calls = service
    path = "/api/qa"
    assert (
        client.post(path, json={**QUERY, "HEARTQA_JEV_EVIDENCE": "shadow"}).status_code
        == 422
    )
    monkeypatch.setenv("HEARTQA_JEV_EVIDENCE", "on")
    assert "semantic_evidence" not in ask(client, path)["trace"]
    monkeypatch.setenv("HEARTQA_JEV_EVIDENCE", "shadow")
    assert "semantic_evidence" not in ask(client, path, decision="local")["trace"]
    for text, status in [
        ("我该吃什么药？", "clinical"),
        ("我现在胸痛，呼吸困难怎么办？", "urgent"),
    ]:
        result = ask(client, path, question=text)
        assert result["status"] == status
        assert result["trace"]["semantic_evidence"]["calls"] == 0
    monkeypatch.delenv("JEV_API_KEY")
    result = ask(client, path)
    assert result["status"] == "answered"
    assert result["trace"]["semantic_evidence"]["status"] == "missing_key"
    assert not calls
