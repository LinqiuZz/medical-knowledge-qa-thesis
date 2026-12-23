"""Benchmark scripts must sign in as an admin before marking eval traffic."""

import json
from contextlib import contextmanager
from pathlib import Path
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient

from app import observability, store
from app.main import app
from benchmarks import eval_auth, followup

ROOT = Path(__file__).resolve().parents[1]
ADMIN = "eval-admin"
PASSWORD = "eval-admin-password"

DIRECT = {
    "adaptive_eval.py",
    "architecture.py",
    "atlas.py",
    "cardio.py",
    "compound.py",
    "distractor_eval.py",
    "dsh.py",
    "followup.py",
    "independent_eval.py",
    "passage_eval.py",
    "run.py",
    "scale.py",
    "textbook_eval.py",
    "train_router.py",
}
INDIRECT = {
    "acceptance.py",
    "bridge_eval.py",
    "confirm_hpo.py",
    "hpo_eval.py",
    "mixed_eval.py",
    "textbook_paths.py",
}


class FakeResponse:
    def __init__(self, status, payload=None):
        self.status_code = status
        self._payload = payload or {}

    def json(self):
        return self._payload


class FakeClient:
    def __init__(self, status=200, role="admin", token="issued-admin-token"):
        self.status = status
        self.role = role
        self.token = token
        self.calls = []

    def post(self, path, json=None, *, headers=None):
        self.calls.append((path, json, headers))
        if self.status != 200:
            return FakeResponse(self.status, {"detail": "登录信息无效"})
        return FakeResponse(
            200,
            {
                "account": {"role": self.role},
                "access_token": self.token,
            },
        )


def set_admin_env(monkeypatch):
    monkeypatch.setenv(eval_auth.USER_ENV, ADMIN)
    monkeypatch.setenv(eval_auth.PASSWORD_ENV, PASSWORD)


def test_all_marker_scripts_use_the_admin_helper():
    for name in DIRECT | INDIRECT:
        text = (ROOT / "benchmarks" / name).read_text(encoding="utf-8")
        assert "eval_auth" in text, name
        assert "X-HeartQA-Benchmark" not in text, name
    for name in DIRECT:
        text = (ROOT / "benchmarks" / name).read_text(encoding="utf-8")
        assert "eval_auth.marker(" in text, name
    for name in INDIRECT:
        text = (ROOT / "benchmarks" / name).read_text(encoding="utf-8")
        assert "eval_auth.require_admin(" in text, name
    assert "/api/auth/register" not in (
        ROOT / "benchmarks" / "followup.py"
    ).read_text(encoding="utf-8")
    leaked = [
        path.name
        for path in (ROOT / "benchmarks").glob("*.py")
        if path.name != "eval_auth.py"
        and "X-HeartQA-Benchmark" in path.read_text(encoding="utf-8")
    ]
    assert leaked == []


def test_missing_admin_env_fails_closed_before_any_http(monkeypatch):
    monkeypatch.delenv(eval_auth.USER_ENV, raising=False)
    monkeypatch.delenv(eval_auth.PASSWORD_ENV, raising=False)
    client = FakeClient()
    with pytest.raises(eval_auth.EvalAuthError) as caught:
        eval_auth.marker(client, "run")
    assert client.calls == []
    assert eval_auth.USER_ENV in str(caught.value)
    assert eval_auth.PASSWORD_ENV in str(caught.value)


def test_admin_login_is_cached_per_client_and_marks_requests(monkeypatch):
    set_admin_env(monkeypatch)
    first = FakeClient()
    assert eval_auth.marker(first, "run") == {
        "Authorization": "Bearer issued-admin-token",
        "X-HeartQA-Benchmark": "run",
    }
    assert eval_auth.marker(first, "atlas")["X-HeartQA-Benchmark"] == "atlas"
    assert [call[0] for call in first.calls] == ["/api/auth/login"]
    assert first.calls[0][1] == {"username": ADMIN, "password": PASSWORD}
    second = FakeClient()
    eval_auth.login(second)
    assert [call[0] for call in second.calls] == ["/api/auth/login"]


def test_normal_user_credentials_never_mark_benchmark(monkeypatch):
    set_admin_env(monkeypatch)
    client = FakeClient(role="user", token="must-not-leak")
    with pytest.raises(eval_auth.EvalAuthError) as caught:
        eval_auth.marker(client, "run")
    message = str(caught.value)
    assert "admin" in message and "online" in message
    assert "must-not-leak" not in message
    assert PASSWORD not in message


def test_login_failure_does_not_echo_password_or_token(monkeypatch):
    set_admin_env(monkeypatch)
    client = FakeClient(status=401, token="must-not-leak")
    with pytest.raises(eval_auth.EvalAuthError) as caught:
        eval_auth.login(client)
    message = str(caught.value)
    assert "401" in message
    assert PASSWORD not in message
    assert "must-not-leak" not in message


@contextmanager
def recording_trace(monkeypatch):
    seen = []
    original = observability.trace

    @contextmanager
    def spy(metadata=None):
        seen.append(dict(metadata) if metadata is not None else None)
        with original(metadata) as span:
            yield span

    monkeypatch.setattr(observability, "trace", spy)
    yield seen


@pytest.fixture(scope="module")
def textbooks_client(tmp_path_factory):
    with pytest.MonkeyPatch.context() as env:
        folder = tmp_path_factory.mktemp("eval-admin")
        env.setenv("ECG_DB", str(folder / "qa.sqlite3"))
        env.setenv("ECG_SEED_PROFILE", "textbooks")
        env.setenv("ECG_ATTACHMENT_DIR", str(folder / "files"))
        env.setenv("NEO4J_URI", "")
        env.setenv(eval_auth.USER_ENV, ADMIN)
        env.setenv(eval_auth.PASSWORD_ENV, PASSWORD)
        for key in (
            "TYPESAFE_API_KEY",
            "JEV_API_KEY",
            "WEMM_API_KEY",
            "LINGSHU_API_KEY",
            "QWEN_RERANK_API_KEY",
            "LANGFUSE_BASE_URL",
        ):
            env.delenv(key, raising=False)
        with TestClient(app) as client:
            eval_auth.ensure_disposable_admin(client)
            yield client


def test_real_followup_script_marks_every_request_as_admin_benchmark(
    textbooks_client, monkeypatch
):
    with recording_trace(monkeypatch) as seen:
        result = followup.evaluate(textbooks_client, followup.CASES[:1])
    assert result["profile"] == "textbooks"
    assert result["count"] == 1
    assert result["passed"]["linked"] == 1
    assert all(row["passed"] for row in result["controls"].values())
    assert seen == [{"source": "benchmark", "benchmark": "followup"}] * 7
    with store.database() as db:
        owners = {row[0] for row in db.execute("SELECT DISTINCT owner FROM qa_history")}
    assert ADMIN in owners


def test_forged_marker_from_normal_user_and_guest_stays_online(
    textbooks_client, monkeypatch
):
    registered = textbooks_client.post(
        "/api/auth/register",
        json={"username": "forger-" + uuid4().hex[:10], "password": uuid4().hex},
    )
    assert registered.status_code == 201
    forged = {
        "Authorization": "Bearer " + registered.json()["access_token"],
        "X-HeartQA-Benchmark": "followup",
    }
    payload = {"question": "P波是什么？", "mode": "rag", "save_history": False}
    with recording_trace(monkeypatch) as seen:
        user_response = textbooks_client.post("/api/qa", headers=forged, json=payload)
        guest_response = textbooks_client.post(
            "/api/qa",
            headers={"X-HeartQA-Benchmark": "followup"},
            json=payload,
        )
    assert user_response.status_code == 200
    assert guest_response.status_code == 200
    assert seen == [{"source": "online"}, {"source": "online"}]


def test_marked_admin_history_works_while_unmarked_admin_stays_403(
    textbooks_client,
):
    admin = eval_auth.login(textbooks_client)
    marked = {**admin, "X-HeartQA-Benchmark": "followup"}
    plain = textbooks_client.post(
        "/api/qa", headers=admin, json={"question": "P波是什么？", "mode": "rag"}
    )
    assert plain.status_code == 200 and "conversation" not in plain.json()
    created = textbooks_client.post(
        "/api/qa", headers=marked, json={"question": "P波是什么？", "mode": "rag"}
    )
    assert created.status_code == 200
    parent = created.json()["conversation"]["id"]
    denied = textbooks_client.post(
        "/api/qa",
        headers=admin,
        json={"question": "它反映什么？", "mode": "rag", "reply_to": parent},
    )
    assert denied.status_code == 403
    follow = textbooks_client.post(
        "/api/qa",
        headers=marked,
        json={"question": "它反映什么？", "mode": "rag", "reply_to": parent},
    )
    assert follow.status_code == 200
    assert follow.json()["status"] == "answered"
    assert follow.json()["conversation"]["parent_id"] == parent
    streamed = textbooks_client.post(
        "/api/qa/stream",
        headers=marked,
        json={"question": "它反映什么？", "mode": "rag", "reply_to": parent},
    )
    assert streamed.status_code == 200
    events = [
        json.loads(line[6:])
        for line in streamed.iter_lines()
        if line.startswith("data: ")
    ]
    result = next(event["data"] for event in events if event["type"] == "result")
    assert result["status"] == "answered"
    assert result["conversation"]["parent_id"] == parent
    pair = textbooks_client.post(
        "/api/qa",
        headers=marked,
        json={"question": followup.PAIR, "mode": "rag"},
    )
    assert pair.status_code == 200
    pair_id = pair.json()["conversation"]["id"]
    compared = textbooks_client.post(
        "/api/qa/compare",
        headers=marked,
        json={"question": "它反映什么？", "mode": "rag", "reply_to": pair_id},
    )
    assert compared.status_code == 200
    assert compared.json()["rag"]["status"] == "clarify"
    assert compared.json()["sag"]["status"] == "clarify"
    blocked = textbooks_client.post(
        "/api/qa/compare",
        headers=admin,
        json={"question": "它反映什么？", "mode": "rag", "reply_to": pair_id},
    )
    assert blocked.status_code == 403

def test_marker_format_boundaries_and_technical_metadata(textbooks_client, monkeypatch):
    admin = eval_auth.login(textbooks_client)
    payload = {"question": "P波是什么？", "mode": "rag", "save_history": False}
    for bad in ("bad value!", "bad!mark", "a" * 65):
        with recording_trace(monkeypatch) as seen:
            response = textbooks_client.post(
                "/api/qa",
                headers={**admin, "X-HeartQA-Benchmark": bad},
                json=payload,
            )
        assert response.status_code == 400
        assert response.json() == {"detail": "评测标识格式不正确"}
        assert seen == []
    with recording_trace(monkeypatch) as seen:
        response = textbooks_client.post(
            "/api/qa",
            headers={**admin, "X-HeartQA-Benchmark": "   "},
            json=payload,
        )
    assert response.status_code == 200
    assert seen == [{"source": "online"}]
    marker = "a" * 64
    with recording_trace(monkeypatch) as seen:
        response = textbooks_client.post(
            "/api/qa",
            headers={**admin, "X-HeartQA-Benchmark": marker},
            json=payload,
        )
    assert response.status_code == 200
    assert seen == [{"source": "benchmark", "benchmark": marker}]
    assert marker not in response.text
    registered = textbooks_client.post(
        "/api/auth/register",
        json={"username": "badforger-" + uuid4().hex[:10], "password": uuid4().hex},
    )
    assert registered.status_code == 201
    with recording_trace(monkeypatch) as seen:
        response = textbooks_client.post(
            "/api/qa",
            headers={
                "Authorization": "Bearer " + registered.json()["access_token"],
                "X-HeartQA-Benchmark": "bad value!",
            },
            json=payload,
        )
    assert response.status_code == 200
    assert seen == [{"source": "online"}]


def test_compare_expanded_three_arms_carry_admin_benchmark_metadata(
    textbooks_client, monkeypatch
):
    from app.api import questions

    def fake_answer(q, recall, observer=None):
        return {
            "status": "answered",
            "answer": "ok",
            "claims": [],
            "citations": [],
            "trace": {"entities": []},
        }

    monkeypatch.setattr(questions, "answer", fake_answer)
    admin = eval_auth.login(textbooks_client)
    with recording_trace(monkeypatch) as seen:
        response = textbooks_client.post(
            "/api/qa/compare?expanded=true",
            headers={**admin, "X-HeartQA-Benchmark": "expanded-test"},
            json={"question": "P波是什么？", "mode": "rag", "generator": "extract"},
        )
    assert response.status_code == 200
    body = response.json()
    assert {"rag", "sag", "hybrid"} <= set(body)
    assert seen == [{"source": "benchmark", "benchmark": "expanded-test"}] * 3
    assert "conversation" in body
