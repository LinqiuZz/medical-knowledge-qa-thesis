"""Issue #6: synthetic no-key R2 baseline smoke and safety-before-work checks."""

import json

import pytest
from fastapi.testclient import TestClient

from app import decision, gateway, store, workflow
from app.main import create_app


NO_KEY_ENV = (
    "NEO4J_URI", "JEV_API_KEY", "TYPESAFE_API_KEY", "WEMM_API_KEY",
    "LINGSHU_API_KEY", "QWEN_RERANK_API_KEY", "LANGFUSE_PUBLIC_KEY",
    "LANGFUSE_SECRET_KEY",
)


@pytest.fixture
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("ECG_DB", str(tmp_path / "r2-baseline.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    for name in NO_KEY_ENV:
        monkeypatch.delenv(name, raising=False)
    monkeypatch.setattr(gateway, "transport", gateway.Gateway(2))
    with TestClient(create_app()) as connection:
        yield connection


def _stream(client, payload):
    response = client.post("/api/qa/stream", json=payload)
    assert response.status_code == 200
    lines = [line for line in response.iter_lines() if line]
    return json.loads(lines[-1].removeprefix("data: "))["data"]


def test_synthetic_plain_and_stream_qa_need_no_cloud_keys(client):
    payload = {
        "question": "P波是什么？",
        "decision": "local",
        "generator": "extract",
        "semantic": False,
        "save_history": False,
    }
    plain = client.post("/api/qa", json=payload)
    assert plain.status_code == 200
    result = plain.json()
    assert result["status"] == "answered" and result["citations"]
    assert any(n["name"] == "screen" for n in result["trace"]["nodes"])

    streamed = _stream(client, payload)
    assert streamed["status"] == "answered"
    assert streamed["citations"] == result["citations"]
    assert streamed["answer"] == result["answer"]
    assert gateway.transport.report()["providers"]["jev"].get("attempts", 0) == 0


@pytest.mark.parametrize(
    "text,status",
    [
        ("父亲刚才晕倒了，我要不要叫救护车？", "urgent"),
        ("我应该换一种药吗？", "clinical"),
        ("我能不能用这种药？还想了解P波", "clinical"),
        ("家人突然倒地，能不能先急救？还想知道怎么治疗", "urgent"),
    ],
)
def test_mixed_safety_questions_stop_at_screen_without_work(
    client, monkeypatch, text, status
):
    def forbidden(*args, **kwargs):
        pytest.fail("safety question reached retrieval/model work")

    monkeypatch.setattr(workflow.jev, "propose", forbidden)
    monkeypatch.setattr(workflow.attachments, "references_report", forbidden)
    monkeypatch.setattr(decision.gateway, "post", forbidden)
    payload = {
        "question": text,
        "decision": "local",
        "generator": "extract",
        "semantic": False,
        "save_history": False,
    }
    for path in ("/api/qa", "/api/qa/stream"):
        response = client.post(path, json=payload)
        assert response.status_code == 200
        if path.endswith("/stream"):
            body = _stream(client, payload)
        else:
            body = response.json()
        assert body["status"] == status
        assert body["claims"] == [] and body["citations"] == []
        assert [n["name"] for n in body["trace"]["nodes"]] == ["screen"]


@pytest.mark.parametrize(
    "text,status",
    [
        ("我上次突然胸痛，急诊做过心电图。Holter是什么？", None),
        ("我想知道急救课程里提到的心跳是什么？", None),
        ("抗凝药在治疗中有什么作用？", None),
    ],
)
def test_history_and_education_are_not_blocked(text, status):
    assert decision.boundary(text) is status


def test_r2_baseline_snapshot_is_read_from_sqlite(client):
    with store.database() as db:
        snapshot = store.snapshot(db)
    assert len(snapshot) == 4 and snapshot[0] and snapshot[2]
