"""ContextVar + shadow compatibility for opt-in parallel subquestions."""

from __future__ import annotations

import json
import threading
import time
from types import SimpleNamespace

import httpx
import pytest
from fastapi.testclient import TestClient

from app import gateway, model_budget, qa, retrieval, workflow
from app.main import app
from app.model_budget import Ledger, ledger_scope, reconcile
from app.models import Question
from app.workflow import PARALLEL_ENV, Services, batch

NO_KEY_ENV = (
    "NEO4J_URI",
    "JEV_API_KEY",
    "TYPESAFE_API_KEY",
    "WEMM_API_KEY",
    "LINGSHU_API_KEY",
    "QWEN_RERANK_API_KEY",
    "LANGFUSE_PUBLIC_KEY",
    "LANGFUSE_SECRET_KEY",
)
SHADOW_ENV = (
    "HEARTQA_PLAN_CONTRACT",
    "HEARTQA_EVIDENCE_QUALIFY",
    "HEARTQA_SUBQUESTION_REVIEW",
    "HEARTQA_MODEL_LEDGER",
    "HEARTQA_MODEL_MAX_ATTEMPTS",
    "HEARTQA_MODEL_DEADLINE_MS",
    "HEARTQA_MODEL_TRAFFIC",
    "HEARTQA_MODEL_CORPUS_VERSION",
    "HEARTQA_SUBQUESTION_STAGE_TIMEOUT",
)
URL = "https://example.invalid/models"
QUESTION = "P波是什么？QRS波群是什么？"


@pytest.fixture
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("ECG_DB", str(tmp_path / "qa.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    for name in NO_KEY_ENV + SHADOW_ENV:
        monkeypatch.delenv(name, raising=False)
    monkeypatch.delenv(PARALLEL_ENV, raising=False)
    monkeypatch.setattr(gateway, "transport", gateway.Gateway(4))
    with TestClient(app) as c:
        yield c


def formal(body):
    """The answer and citation surface that shadows must never change."""
    return {
        "status": body.get("status"),
        "answer": body.get("answer"),
        "claims": body.get("claims"),
        "citations": body.get("citations"),
        "subanswers": [
            {
                key: part.get(key)
                for key in (
                    "question",
                    "status",
                    "answer",
                    "claims",
                    "citations",
                    "citation_ids",
                )
            }
            for part in body.get("subanswers", [])
        ],
    }


def stream_result(response):
    assert response.status_code == 200
    lines = [line for line in response.iter_lines() if line]
    event = json.loads(lines[-1].removeprefix("data: "))
    assert event["type"] == "result"
    return event["data"]


def test_parallel_workers_inherit_ledger_context_and_subquestion_binding(
    client, monkeypatch
):
    monkeypatch.setenv(PARALLEL_ENV, "1")
    ledger = Ledger(question="outer-question", user="user-1")
    calls = []
    seen = []
    lock = threading.Lock()

    def handler(request):
        calls.append(request)
        return httpx.Response(200, json={"answer": "ok"})

    http_client = httpx.Client(transport=httpx.MockTransport(handler))
    experiment = object()
    budget = gateway.RequestBudget(
        ip="127.0.0.1", guests=gateway.Window(100), authenticated=True
    )

    def answer_one(current, recall, *, reviewer, compound=False):
        binding = ledger._binding.get() or {}
        with lock:
            seen.append(
                (
                    model_budget.current() is ledger,
                    binding.get("subquestion"),
                    retrieval.experiment.get() is experiment,
                    gateway.budget.get() is budget,
                )
            )
        body = gateway.post(
            "qwen",
            URL,
            client=http_client,
            json={
                "model": "model-budget",
                "messages": [{"role": "user", "content": "same payload"}],
            },
        )
        assert body == {"answer": "ok"}
        index = binding["subquestion"]["index"]
        return {
            "status": "answered",
            "answer": current.question,
            "claims": [{"text": str(index), "citations": [f"c.{index}"]}],
            "citations": [],
            "trace": {
                "selected": "rag",
                "generator": "extract",
                "entities": [],
                "decision": {"provider": "none"},
                "paths": [],
                "retrieval_ms": None,
            },
        }

    monkeypatch.setattr(qa, "_answer_one", answer_one)
    monkeypatch.setattr(
        qa,
        "assemble",
        lambda q, parts, start: {
            "status": "partial",
            "answer": "",
            "claims": [],
            "citations": [],
            "subanswers": parts,
            "trace": {},
        },
    )
    question = Question(question=QUESTION, mode="rag", decision="local", limit=4)
    runtime = SimpleNamespace(context=Services(None, None))
    state = {"question": question, "start": time.perf_counter()}
    state.update(workflow.plan(state, runtime))

    with ledger_scope(ledger):
        experiment_token = retrieval.experiment.set(experiment)
        budget_token = gateway.budget.set(budget)
        try:
            response = batch(state, runtime)["response"]
            assert model_budget.current() is ledger
            # Workers run inside their own Context copies and must not
            # mutate the binding visible to the calling thread.
            assert ledger._binding.get() is None
        finally:
            gateway.budget.reset(budget_token)
            retrieval.experiment.reset(experiment_token)
    assert model_budget.current() is None

    assert response["trace"]["parallel_stages"] == [[1, 2]]
    assert len(seen) == 2
    assert all(row[0] and row[2] and row[3] for row in seen), seen
    bindings = sorted((row[1] for row in seen), key=lambda item: item["index"])
    assert [binding["index"] for binding in bindings] == [0, 1]
    assert bindings[0]["text"] == state["units"][0]
    assert bindings[1]["text"] == state["units"][1]
    # Equal model payloads still get distinct ledger keys because the
    # subquestion binding is copied into each worker context separately.
    assert len(calls) == 2
    snapshot = ledger.snapshot()
    assert snapshot["counts"] == {
        "logical": 2,
        "attempts": 2,
        "success": 2,
        "failure": 0,
        "retry": 0,
        "reused": 0,
    }
    assert snapshot["reserved_attempts"] == 0
    assert reconcile(snapshot) == snapshot["counts"]
    stats = gateway.transport.report()["providers"]["qwen"]
    assert stats.get("active", 0) == 0
    assert stats["attempts"] == snapshot["counts"]["attempts"] == 2
    assert stats["completed"] == snapshot["counts"]["success"] == 2


def test_parallel_three_shadows_and_ledger_match_serial_json_and_stream(
    client, monkeypatch
):
    payload = {
        "question": QUESTION,
        "decision": "local",
        "generator": "extract",
        "semantic": False,
        "save_history": False,
    }
    baseline = client.post("/api/qa", json=payload).json()
    assert "parallel_stages" not in baseline["trace"]
    assert baseline["status"] == "answered"

    monkeypatch.setenv(PARALLEL_ENV, "1")
    monkeypatch.setenv("HEARTQA_PLAN_CONTRACT", "shadow")
    monkeypatch.setenv("HEARTQA_EVIDENCE_QUALIFY", "shadow")
    monkeypatch.setenv("HEARTQA_SUBQUESTION_REVIEW", "shadow")
    monkeypatch.setenv("HEARTQA_MODEL_LEDGER", "1")

    shadowed = client.post("/api/qa", json=payload).json()
    assert shadowed["trace"]["parallel_stages"] == [[1, 2]]
    assert [n["name"] for n in shadowed["trace"]["nodes"]] == [
        "screen",
        "plan",
        "batch",
    ]
    assert formal(shadowed) == formal(baseline)

    assert shadowed["trace"]["plan_contract"]["status"] == "ok"
    review = shadowed["trace"]["subquestion_review"]
    assert review["status"] == "ok" and review["applied"] is False
    assert review["coverage"]["total"] == 2 and review["coverage"]["complete"] is True
    for part in shadowed["subanswers"]:
        qualification = part["trace"].get("qualification_shadow")
        assert isinstance(qualification, dict)
        assert qualification.get("status") in {"ok", "skipped"}

    ledger = shadowed["trace"]["model_budget"]
    assert ledger["counts"] == dict.fromkeys(model_budget.ACCOUNTS, 0)
    assert ledger["reserved_attempts"] == 0 and ledger["halted_by"] is None
    assert reconcile(ledger) == ledger["counts"]
    providers = gateway.transport.report()["providers"]
    assert not any(row.get("active", 0) for row in providers.values())

    streamed = stream_result(client.post("/api/qa/stream", json=payload))
    assert streamed["trace"]["parallel_stages"] == [[1, 2]]
    assert formal(streamed) == formal(shadowed)
    assert streamed["trace"]["plan_contract"]["status"] == "ok"
    assert streamed["trace"]["subquestion_review"]["status"] == "ok"
    assert streamed["trace"]["model_budget"]["counts"] == ledger["counts"]
    assert all(
        "qualification_shadow" in part["trace"] for part in streamed["subanswers"]
    )

    # The default-off serial path with the same shadows/ledger keeps its
    # full answer surface as well, so the parallel branch adds only its trace.
    monkeypatch.delenv(PARALLEL_ENV, raising=False)
    serial = client.post("/api/qa", json=payload).json()
    assert "parallel_stages" not in serial["trace"]
    assert formal(serial) == formal(baseline)
    assert all(n["name"] != "batch" for n in serial["trace"]["nodes"])
    assert serial["trace"]["plan_contract"]["status"] == "ok"
    assert serial["trace"]["subquestion_review"]["status"] == "ok"
    assert serial["trace"]["model_budget"]["counts"] == ledger["counts"]