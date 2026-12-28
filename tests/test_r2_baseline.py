"""Issue #6: synthetic no-key R2 baseline smoke and safety-before-work checks."""

import json
import os
import subprocess
import sys
from pathlib import Path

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


def test_service_runs_plain_and_stream_qa_without_benchmarks(tmp_path):
    """Issue #16: the installed service must not need the benchmarks package."""
    script = "import json, os, socket, sys\nsys.modules['benchmarks'] = None\n_loopback = (None, '127.0.0.1', '::1', 'localhost')\n_orig_connect = socket.socket.connect\n_orig_create = socket.create_connection\n_orig_gai = socket.getaddrinfo\ndef _guard_connect(self, address):\n    if isinstance(address, tuple) and address and address[0] in _loopback:\n        return _orig_connect(self, address)\n    raise RuntimeError('outbound network blocked')\ndef _guard_create(address, *args, **kwargs):\n    if isinstance(address, tuple) and address and address[0] in _loopback:\n        return _orig_create(address, *args, **kwargs)\n    raise RuntimeError('outbound network blocked')\ndef _guard_gai(host, *args, **kwargs):\n    if host in _loopback:\n        return _orig_gai(host, *args, **kwargs)\n    raise RuntimeError('outbound network blocked')\nsocket.socket.connect = _guard_connect\nsocket.create_connection = _guard_create\nsocket.getaddrinfo = _guard_gai\nfrom fastapi.testclient import TestClient\nfrom app.main import create_app\nfrom app import gateway\ngateway.transport = gateway.Gateway(2)\npayload = {'question': 'P波是什么？', 'decision': 'local', 'generator': 'extract', 'semantic': False, 'save_history': False}\nwith TestClient(create_app()) as client:\n    plain = client.post('/api/qa', json=payload)\n    stream = client.post('/api/qa/stream', json=payload)\n    lines = [line for line in stream.iter_lines() if line]\n    data = json.loads(lines[-1].removeprefix('data: '))['data']\n    report = gateway.transport.report()\n    attempts = sum(int(v.get('attempts', 0)) for v in report['providers'].values())\n    print(json.dumps({'plain_http': plain.status_code, 'stream_http': stream.status_code, 'plain': plain.json()['status'], 'stream': data['status'], 'citations': len(data['citations']), 'nodes': [n['name'] for n in data['trace']['nodes']], 'attempts': attempts}, ensure_ascii=True))"
    env = os.environ.copy()
    env["ECG_DB"] = str(tmp_path / "without-benchmarks.sqlite3")
    env["ECG_SEED_PROFILE"] = "core"
    env["PYTHONIOENCODING"] = "utf-8"
    for name in NO_KEY_ENV:
        env.pop(name, None)
    env.pop("HEARTQA_MODEL_LEDGER", None)
    done = subprocess.run(
        [sys.executable, "-c", script],
        cwd=Path(__file__).resolve().parents[1],
        env=env,
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        timeout=120,
    )
    assert done.returncode == 0, done.stderr[-2000:]
    receipt = json.loads(done.stdout.strip().splitlines()[-1])
    assert receipt["plain_http"] == receipt["stream_http"] == 200
    assert receipt["plain"] == receipt["stream"] == "answered"
    assert receipt["citations"] > 0
    assert receipt["nodes"][0] == "screen"
    assert receipt["attempts"] == 0
