"""Local acceptance checks for the budget candidate (local verification patch).

Covers shared-ledger concurrency, deadline expiry with late provider usage,
missing-usage accounting/reconciliation and fail-closed budget environment
configuration.  All transport calls are mocked; no cloud keys are used.
"""

from __future__ import annotations

import asyncio
import threading
import time
from concurrent.futures import ThreadPoolExecutor

import httpx
import pytest

from app import gateway, model_budget
from app.model_budget import (
    Ledger,
    ModelCallStopped,
    classify_exception,
    ledger_scope,
    reconcile,
)
from app.models import Question

URL = "https://example.invalid/models"
BUDGET_ENV = (
    "HEARTQA_MODEL_MAX_ATTEMPTS",
    "HEARTQA_MODEL_DEADLINE_MS",
    "HEARTQA_MODEL_TRAFFIC",
)


@pytest.fixture(autouse=True)
def _clean_budget_env(monkeypatch):
    monkeypatch.setattr(gateway, "transport", gateway.Gateway(16))
    for name in ("HEARTQA_MODEL_LEDGER", *BUDGET_ENV):
        monkeypatch.delenv(name, raising=False)
    for name in (
        "NEO4J_URI",
        "JEV_API_KEY",
        "TYPESAFE_API_KEY",
        "WEMM_API_KEY",
        "LINGSHU_API_KEY",
        "QWEN_RERANK_API_KEY",
        "LANGFUSE_PUBLIC_KEY",
        "LANGFUSE_SECRET_KEY",
    ):
        monkeypatch.delenv(name, raising=False)
    yield
    assert model_budget.current() is None


def test_acceptance_shared_ledger_concurrency_never_exceeds_max_attempts():
    calls = []
    lock = threading.Lock()

    def handler(request):
        time.sleep(0.01)
        with lock:
            calls.append(request)
        return httpx.Response(200, json={"answer": "ok"})

    client = httpx.Client(transport=httpx.MockTransport(handler))
    ledger = Ledger(max_attempts=3, question="concurrent-question", user="user-1")
    workers = 12
    barrier = threading.Barrier(workers)
    allowed, denied = [], []

    def send(index):
        barrier.wait(timeout=5)
        with ledger_scope(ledger):
            try:
                gateway.post(
                    "qwen",
                    URL,
                    client=client,
                    json={
                        "model": f"model-{index}",
                        "messages": [{"role": "user", "content": "same"}],
                    },
                )
                with lock:
                    allowed.append(index)
            except ModelCallStopped as exc:
                with lock:
                    denied.append(exc.reason)

    with ThreadPoolExecutor(max_workers=workers) as pool:
        list(pool.map(send, range(workers)))
    client.close()

    assert len(calls) == 3
    assert len(allowed) == 3
    assert denied == ["budget_exhausted"] * (workers - 3)
    snap = ledger.snapshot()
    assert snap["counts"]["attempts"] == 3
    assert snap["counts"]["success"] == 3
    assert snap["counts"]["logical"] == 3
    assert snap["reserved_attempts"] == 0
    assert snap["remaining_attempts"] == 0
    assert snap["stop_counts"] == {"budget_exhausted": workers - 3}
    assert reconcile(snap) == snap["counts"]


def test_acceptance_deadline_expiry_stops_new_calls_and_keeps_late_usage():
    now = [100.0]
    calls = []

    class LateResponse(httpx.Response):
        def json(self):
            now[0] = 106.0  # response body arrives after deadline=105
            return super().json()

    def handler(request):
        calls.append(request)
        return LateResponse(
            200,
            json={
                "answer": "late",
                "usage": {
                    "prompt_tokens": 50,
                    "completion_tokens": 20,
                    "total_tokens": 70,
                },
            },
        )

    ledger = Ledger(
        deadline=105.0, clock=lambda: now[0], question="deadline-q", user="user-1"
    )
    client = httpx.Client(transport=httpx.MockTransport(handler))
    with ledger_scope(ledger):
        with pytest.raises(ModelCallStopped) as first:
            gateway.post("qwen", URL, client=client, json={"model": "model-a"})
        assert first.value.reason == "deadline_exceeded"
        with pytest.raises(ModelCallStopped) as second:
            gateway.post("qwen", URL, client=client, json={"model": "model-b"})
        assert second.value.reason == "deadline_exceeded"
    client.close()

    assert len(calls) == 1, "no new provider call after the deadline expired"
    snap = ledger.snapshot()
    assert snap["counts"]["logical"] == 1
    assert snap["counts"]["attempts"] == 1
    assert snap["counts"]["failure"] == 1
    assert snap["counts"]["success"] == 0
    assert reconcile(snap) == snap["counts"]
    stats = gateway.transport.report()["providers"]["qwen"]
    assert stats["attempts"] == 1
    assert stats.get("usage_unknown", 0) == 0
    assert stats["input_tokens"] == 50
    assert stats["output_tokens"] == 20

    assert classify_exception(GeneratorExit()).reason == "cancelled"
    assert classify_exception(asyncio.CancelledError()).reason == "cancelled"


def test_acceptance_missing_usage_is_unknown_and_reconciles_without_cost():
    def handler(request):
        return httpx.Response(200, json={"answer": "ok"})

    ledger = Ledger(question="usage-q", user="user-1")
    client = httpx.Client(transport=httpx.MockTransport(handler))
    with ledger_scope(ledger):
        assert gateway.post(
            "qwen", URL, client=client, json={"model": "model-a"}
        ) == {"answer": "ok"}
    client.close()

    snap = ledger.snapshot()
    assert snap["counts"] == {
        "logical": 1,
        "attempts": 1,
        "success": 1,
        "failure": 0,
        "retry": 0,
        "reused": 0,
    }
    assert reconcile(snap) == snap["counts"]
    event = snap["events"][0]
    assert event["usage"] == {}
    assert event["cost_cny"] is None, "missing provider usage must not be estimated"
    stats = gateway.transport.report()["providers"]["qwen"]
    assert stats["usage_unknown"] == 1
    assert stats.get("input_tokens", 0) == 0
    assert stats.get("output_tokens", 0) == 0


def test_acceptance_invalid_budget_env_fails_closed_and_default_off_is_inert(
    monkeypatch,
):
    question = Question(question="test")
    # Default-off path must not parse or reject budget variables.
    monkeypatch.setenv("HEARTQA_MODEL_MAX_ATTEMPTS", "abc")
    monkeypatch.setenv("HEARTQA_MODEL_DEADLINE_MS", "-5")
    monkeypatch.setenv("HEARTQA_MODEL_TRAFFIC", "bogus")
    with model_budget.answer_ledger(question) as ledger:
        assert ledger is None
    assert model_budget.current() is None

    error_type = getattr(model_budget, "BudgetConfigError", None)
    assert error_type is not None, "BudgetConfigError must be defined"
    assert issubclass(error_type, ValueError)
    cases = (
        ("HEARTQA_MODEL_MAX_ATTEMPTS", "abc"),
        ("HEARTQA_MODEL_MAX_ATTEMPTS", "-1"),
        ("HEARTQA_MODEL_DEADLINE_MS", "soon"),
        ("HEARTQA_MODEL_DEADLINE_MS", "-5"),
        ("HEARTQA_MODEL_TRAFFIC", "offlin"),
    )
    for name, value in cases:
        with monkeypatch.context() as scope:
            scope.setenv("HEARTQA_MODEL_LEDGER", "1")
            for key in BUDGET_ENV:
                scope.delenv(key, raising=False)
            scope.setenv(name, value)
            with pytest.raises(error_type, match=name):
                with model_budget.answer_ledger(question):
                    pytest.fail(f"invalid budget configuration accepted: {name}={value}")
            assert model_budget.current() is None