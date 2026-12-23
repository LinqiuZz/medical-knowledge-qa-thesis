"""Real run.py script path: admin sign-in, marker and benchmark trace metadata."""

from contextlib import contextmanager

import pytest
from fastapi.testclient import TestClient

from app import observability
from app.main import app
from benchmarks import eval_auth, run

ADMIN = "eval-admin"
PASSWORD = "eval-admin-password"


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
def core_client(tmp_path_factory):
    with pytest.MonkeyPatch.context() as env:
        folder = tmp_path_factory.mktemp("eval-admin-run")
        env.setenv("ECG_DB", str(folder / "qa.sqlite3"))
        env.setenv("ECG_SEED_PROFILE", "core")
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


def test_real_run_script_sends_admin_benchmark_metadata(core_client, monkeypatch):
    corpus = run.load(run.ROOT / "data/knowledge.json")
    ids = run.snapshot(core_client, corpus)
    case = run.load(run.ROOT / "benchmarks/questions-v1.json")[0]
    with recording_trace(monkeypatch) as seen:
        record = run.run_one(core_client, case, "rag", ids, 1)
    assert record["case"] == case["id"]
    assert record["status"] == "answered"
    assert seen == [{"source": "benchmark", "benchmark": "run"}]
