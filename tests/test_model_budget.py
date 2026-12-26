"""Issues #9/#17: model-call budget, shared streaming ledger and content-free accounting."""

from __future__ import annotations

import json
import threading
from concurrent.futures import CancelledError, ThreadPoolExecutor
from contextlib import contextmanager
from types import SimpleNamespace

import httpx
import pytest

from app import gateway, lingshu, model_budget, workflow
from app.model_budget import (
    Ledger,
    ModelCallStopped,
    canonical_json,
    classify_exception,
    ledger_scope,
    reconcile,
    request_key,
)
from app.models import Question
from app.recall import Recall

URL = "https://example.invalid/models"


def payload(documents=("a", "b"), model="model-a"):
    return {
        "model": model,
        "messages": [{"role": "user", "content": "RAW-QUESTION-MARKER"}],
        "documents": list(documents),
        "temperature": 0,
    }


def _sse_body(*, usage=True):
    """A complete two-token SSE completion understood by lingshu._decode."""
    final = {"choices": [{"delta": {"content": "好"}, "finish_reason": "stop"}]}
    if usage:
        final["usage"] = {
            "prompt_tokens": 3,
            "completion_tokens": 2,
            "total_tokens": 5,
        }
    frames = [
        "data: "
        + json.dumps({"choices": [{"delta": {"content": "你"}}]}, ensure_ascii=False)
        + "\n\n",
        "data: " + json.dumps(final, ensure_ascii=False) + "\n\n",
        "data: [DONE]\n\n",
    ]
    return "".join(frames).encode("utf-8")


def _client(handler):
    return httpx.Client(transport=httpx.MockTransport(handler))


@pytest.fixture(autouse=True)
def _fresh_gateway(monkeypatch):
    monkeypatch.setattr(gateway, "transport", gateway.Gateway(4))
    for name in (
        "HEARTQA_MODEL_LEDGER",
        "HEARTQA_MODEL_MAX_ATTEMPTS",
        "HEARTQA_MODEL_DEADLINE_MS",
        "HEARTQA_MODEL_TRAFFIC",
        "HEARTQA_MODEL_CORPUS_VERSION",
    ):
        monkeypatch.delenv(name, raising=False)
    yield
    assert model_budget.current() is None


def test_request_key_covers_each_identity_field_and_is_canonical():
    base = dict(
        provider="qwen",
        endpoint=URL,
        model="model-a",
        template="rerank-v1",
        params={"temperature": 0, "messages": ["question"]},
        corpus_version="corpus-v1",
        subquestion="sub-1",
        candidates=["doc-a", "doc-b"],
        question="question-1",
        user="user-1",
    )
    key = request_key(**base)
    assert len(key) == 64 and set(key) <= set("0123456789abcdef")
    assert key == request_key(**base)
    assert canonical_json({"b": 1, "a": {"d": 2, "c": 3}}) == (
        '{"a":{"c":3,"d":2},"b":1}'
    )
    reordered = {**base, "params": {"messages": ["question"], "temperature": 0}}
    assert request_key(**reordered) == key
    variants = {
        "provider": "jev",
        "endpoint": URL + "/other",
        "model": "model-b",
        "template": "rerank-v2",
        "params": {"temperature": 1, "messages": ["question"]},
        "corpus_version": "corpus-v2",
        "subquestion": "sub-2",
        "candidates": ["doc-b", "doc-a"],
        "question": "question-2",
        "user": "user-2",
    }
    for field, value in variants.items():
        assert request_key(**{**base, field: value}) != key, field
    assert request_key(**{**base, "candidates": ["doc-a", "doc-c"]}) != key


def test_same_key_reuses_but_order_model_version_subquestion_user_and_question_do_not():
    calls = []

    def handler(request):
        calls.append(request)
        return httpx.Response(
            200,
            json={
                "answer": "answer-from-model",
                "usage": {"prompt_tokens": 7, "completion_tokens": 3, "total_tokens": 10},
            },
        )

    client = _client(handler)
    ledger = Ledger(
        question="private-question-1",
        user="user-a",
        template="rerank-v1",
        corpus_version="corpus-v1",
    )
    with ledger_scope(ledger) as seen:
        assert seen is ledger and model_budget.current() is ledger
        first = gateway.post("qwen", URL, client=client, json=payload())
        assert len(calls) == 1
        first["answer"] = "tampered"
        # Reordered JSON object keys are the same canonical request.
        second = gateway.post(
            "qwen",
            URL,
            client=client,
            json=dict(reversed(list(payload().items()))),
        )
        assert second["answer"] == "answer-from-model"
        assert len(calls) == 1
        assert ledger.counts == {
            "logical": 2,
            "attempts": 1,
            "success": 1,
            "failure": 0,
            "retry": 0,
            "reused": 1,
        }
        stats = gateway.transport.report()["providers"]["qwen"]
        assert stats["attempts"] == ledger.counts["attempts"] == 1
        assert stats["completed"] == ledger.counts["success"] == 1

        gateway.post(
            "qwen", URL, client=client, json=payload(documents=("b", "a"))
        )
        assert len(calls) == 2, "swapping the ordered candidates must not reuse"
        gateway.post("qwen", URL, client=client, json=payload(model="model-b"))
        assert len(calls) == 3, "a changed model must not reuse"

        with ledger.bind(corpus_version="corpus-v2"):
            gateway.post("qwen", URL, client=client, json=payload())
            assert len(calls) == 4, "a changed corpus version must not reuse"
            gateway.post("qwen", URL, client=client, json=payload())
            assert len(calls) == 4
        with ledger.bind(subquestion="sub-question-2"):
            gateway.post("qwen", URL, client=client, json=payload())
            assert len(calls) == 5, "a changed subquestion must not reuse"
        with ledger.bind(template="rerank-v2"):
            gateway.post("qwen", URL, client=client, json=payload())
            assert len(calls) == 6, "a changed template must not reuse"
        with ledger.bind(user="user-b"):
            gateway.post("qwen", URL, client=client, json=payload())
            assert len(calls) == 7, "another user must not reuse this cache"
        with ledger.bind(question="private-question-2"):
            gateway.post("qwen", URL, client=client, json=payload())
            assert len(calls) == 8, "another question must not reuse this cache"

        gateway.post("qwen", URL, client=client, json=payload())
        assert len(calls) == 8, "the original key is still its own cached response"
        assert ledger.counts == {
            "logical": 11,
            "attempts": 8,
            "success": 8,
            "failure": 0,
            "retry": 0,
            "reused": 3,
        }
        assert gateway.transport.report()["providers"]["qwen"]["attempts"] == 8
        assert reconcile(ledger.snapshot()) == ledger.counts
    assert model_budget.current() is None
    # Without a ledger bound, gateway.post keeps its original no-cache path.
    gateway.post("qwen", URL, client=client, json=payload())
    assert len(calls) == 9
    assert ledger.counts["attempts"] == 8 and ledger.counts["reused"] == 3


def test_preflight_checks_safety_eligibility_key_deadline_and_attempt_budget():
    now = [100.0]
    ledger = Ledger(max_attempts=1, deadline=110.0, clock=lambda: now[0])
    ok = ledger.preflight(provider="qwen")
    assert ok.allowed and ok.reason == "ok" and ok.remaining_attempts == 1
    assert ledger.preflight(safe=False).reason == "safety_blocked"
    assert ledger.preflight(eligible=False).reason == "request_ineligible"
    assert ledger.preflight(has_key=False).reason == "missing_key"
    now[0] = 110.0
    expired = ledger.preflight()
    assert not expired.allowed and expired.reason == "deadline_exceeded"
    assert expired.remaining_seconds == 0


def test_attempt_budget_stops_new_sends_but_a_cache_hit_costs_nothing():
    calls = []

    def handler(request):
        calls.append(request)
        return httpx.Response(200, json={"answer": "ok"})

    client = _client(handler)
    ledger = Ledger(max_attempts=1, question="question-1", user="user-1")
    with ledger_scope(ledger):
        first = gateway.post("qwen", URL, client=client, json=payload())
        assert first == {"answer": "ok"}
        with pytest.raises(ModelCallStopped) as caught:
            gateway.post(
                "qwen", URL, client=client, json=payload(documents=("b", "a"))
            )
        assert caught.value.reason == "budget_exhausted"
        assert len(calls) == 1
        assert gateway.post("qwen", URL, client=client, json=payload()) == first
        assert len(calls) == 1
        snap = ledger.snapshot()
        assert snap["counts"] == {
            "logical": 2,
            "attempts": 1,
            "success": 1,
            "failure": 0,
            "retry": 0,
            "reused": 1,
        }
        assert snap["stop_counts"] == {"budget_exhausted": 1}
        assert snap["halted_by"] is None
        assert reconcile(snap) == snap["counts"]
        stopped = [e for e in snap["events"] if e["outcome"] == "stopped"]
        assert len(stopped) == 1 and stopped[0]["reason"] == "budget_exhausted"

    now = [0.0]
    expired = Ledger(deadline=0.0, clock=lambda: now[0])
    with ledger_scope(expired):
        with pytest.raises(ModelCallStopped) as caught:
            gateway.post("qwen", URL, client=client, json=payload(model="model-z"))
        assert caught.value.reason == "deadline_exceeded"
        assert expired.counts["attempts"] == 0
    assert len(calls) == 1


@pytest.mark.parametrize(
    ("status", "reason"),
    [(401, "auth_failed"), (402, "balance_insufficient")],
)
def test_auth_and_balance_failures_stop_until_explicit_resume(status, reason):
    calls = []
    state = {"status": status}

    def handler(request):
        calls.append(request)
        if state["status"]:
            return httpx.Response(state["status"], request=request)
        return httpx.Response(200, json={"ok": True})

    client = _client(handler)
    ledger = Ledger(question="question-1", user="user-1")
    with ledger_scope(ledger):
        with pytest.raises(httpx.HTTPStatusError):
            gateway.post("qwen", URL, client=client, json=payload())
        assert ledger.halted_by == reason
        with pytest.raises(ModelCallStopped) as caught:
            gateway.post(
                "qwen", URL, client=client, json=payload(documents=("a", "c"))
            )
        assert caught.value.reason == reason
        assert len(calls) == 1
        assert ledger.counts["attempts"] == 1
        assert ledger.counts["failure"] == 1
        assert ledger.counts["success"] == 0
        assert ledger.snapshot()["stop_counts"][reason] == 1

        ledger.resume()
        state["status"] = 0
        assert gateway.post(
            "qwen", URL, client=client, json=payload(documents=("a", "c"))
        ) == {"ok": True}
        assert len(calls) == 2
        assert ledger.halted_by is None
        assert ledger.counts["attempts"] == 2
        assert ledger.counts["success"] == 1
        assert ledger.counts["failure"] == 1


def test_429_cools_down_then_recovers_without_a_manual_resume():
    calls = []
    state = {"limited": True}
    now = [0.0]

    def handler(request):
        calls.append(request)
        if state["limited"]:
            return httpx.Response(
                429, request=request, headers={"Retry-After": "5"}
            )
        return httpx.Response(200, json={"ok": True})

    client = _client(handler)
    ledger = Ledger(clock=lambda: now[0], question="question-1", user="user-1")
    with ledger_scope(ledger):
        with pytest.raises(httpx.HTTPStatusError):
            gateway.post("qwen", URL, client=client, json=payload())
        assert ledger.halted_by == "rate_limited"
        snap = ledger.snapshot()
        assert snap["retry_after_ms"] == 5000
        with pytest.raises(ModelCallStopped) as caught:
            gateway.post(
                "qwen", URL, client=client, json=payload(documents=("a", "c"))
            )
        assert caught.value.reason == "rate_limited"
        now[0] = 4.99
        with pytest.raises(ModelCallStopped):
            gateway.post(
                "qwen", URL, client=client, json=payload(documents=("a", "c"))
            )
        assert len(calls) == 1
        state["limited"] = False
        now[0] = 5.0
        assert gateway.post(
            "qwen", URL, client=client, json=payload(documents=("a", "c"))
        ) == {"ok": True}
        assert len(calls) == 2
        assert ledger.halted_by is None
        assert ledger.counts["attempts"] == 2
        assert ledger.counts["failure"] == 1
        assert ledger.counts["success"] == 1
        assert reconcile(ledger.snapshot()) == ledger.counts


def test_connection_error_is_retry_safe_but_a_sent_call_without_receipt_halts():
    request = httpx.Request("POST", URL)
    assert classify_exception(httpx.ConnectTimeout("t", request=request)).reason == "timeout"
    assert classify_exception(httpx.ReadTimeout("t", request=request)).reason == "no_receipt"
    assert (
        classify_exception(httpx.RemoteProtocolError("t", request=request)).reason
        == "no_receipt"
    )
    assert classify_exception(httpx.ConnectError("t", request=request)).reason == "network_error"

    calls = []
    mode = {"exc": httpx.ConnectError("offline", request=request)}

    def handler(request):
        calls.append(request)
        if mode["exc"] is not None:
            raise mode["exc"]
        return httpx.Response(200, json={"answer": "ok"})

    client = _client(handler)
    ledger = Ledger(question="question-1", user="user-1")
    with ledger_scope(ledger):
        with pytest.raises(httpx.ConnectError):
            gateway.post("qwen", URL, client=client, json=payload())
        assert ledger.halted_by is None
        assert ledger.counts["failure"] == 1
        mode["exc"] = None
        assert gateway.post("qwen", URL, client=client, json=payload()) == {
            "answer": "ok"
        }
        assert len(calls) == 2
        assert ledger.counts["attempts"] == 2
        assert ledger.counts["failure"] == 1
        assert ledger.counts["success"] == 1
        assert ledger.counts["retry"] == 1

    calls.clear()
    mode["exc"] = httpx.ReadTimeout("lost after send", request=request)
    ledger = Ledger(question="question-1", user="user-1")
    with ledger_scope(ledger):
        with pytest.raises(httpx.ReadTimeout):
            gateway.post("qwen", URL, client=client, json=payload())
        assert ledger.halted_by == "no_receipt"
        assert len(calls) == 1
        with pytest.raises(ModelCallStopped) as caught:
            gateway.post("qwen", URL, client=client, json=payload())
        assert caught.value.reason == "no_receipt"
        assert len(calls) == 1, "an unacknowledged send must not be retried"
        assert ledger.counts["attempts"] == 1 and ledger.counts["failure"] == 1
        ledger.resume()
        mode["exc"] = None
        assert gateway.post("qwen", URL, client=client, json=payload()) == {
            "answer": "ok"
        }
        assert ledger.counts["attempts"] == 2
        assert ledger.counts["retry"] == 1
        assert ledger.counts["success"] == 1
        assert ledger.counts["failure"] == 1


def test_stage_cancellation_is_not_charged_as_an_attempt():
    failure = classify_exception(CancelledError("stage cancelled"))
    assert failure.reason == "stage_cancelled" and failure.action == "degrade"

    ledger = Ledger(max_attempts=2, question="cancel-accounting")
    body = payload(documents=("a",))
    key = ledger.http_request_key(provider="qwen", payload=body)
    admission = ledger.admit(key, provider="qwen", model=body["model"])
    ledger.attempt_started(admission)
    assert ledger.counts["attempts"] == 1
    ledger.attempt_cancelled(admission)
    snapshot = ledger.snapshot()
    assert snapshot["counts"] == dict.fromkeys(model_budget.ACCOUNTS, 0)
    assert snapshot["stop_counts"] == {"stage_cancelled": 1}
    assert snapshot["reserved_attempts"] == 0
    assert snapshot["remaining_attempts"] == 2
    assert reconcile(snapshot) == snapshot["counts"]

    # A cancelled retry keeps the earlier failed attempt and releases only
    # the retry slot, so the receipt still reconciles.
    admission = ledger.admit(key, provider="qwen", model=body["model"])
    ledger.attempt_started(admission)
    ledger.attempt_failed(
        admission, httpx.ConnectError("offline", request=httpx.Request("POST", URL))
    )
    ledger.reserve_attempt(admission)
    ledger.attempt_started(admission)
    assert ledger.counts["attempts"] == 2 and ledger.counts["retry"] == 1
    ledger.attempt_cancelled(admission)
    snapshot = ledger.snapshot()
    assert snapshot["counts"] == {
        "logical": 1,
        "attempts": 1,
        "success": 0,
        "failure": 1,
        "retry": 0,
        "reused": 0,
    }
    assert snapshot["stop_counts"] == {"stage_cancelled": 2}
    assert snapshot["reserved_attempts"] == 0
    assert snapshot["remaining_attempts"] == 1
    assert reconcile(snapshot) == snapshot["counts"]


def test_snapshot_contains_only_sanitized_fields_and_provider_usage():
    secrets = (
        "SECRET-QUESTION-TEXT",
        "SECRET-USER",
        "SECRET-CANDIDATE-TEXT",
        "SECRET-ANSWER-TEXT",
        "SECRET-CREDENTIAL",
    )

    def handler(request):
        return httpx.Response(
            200,
            json={
                "answer": "SECRET-ANSWER-TEXT",
                "choices": [{"message": {"content": "model raw output"}}],
                "usage": {
                    "prompt_tokens": 11,
                    "completion_tokens": 5,
                    "total_tokens": 16,
                },
            },
        )

    client = _client(handler)
    body = {
        **payload(),
        "messages": [{"role": "user", "content": "SECRET-QUESTION-TEXT"}],
        "documents": ["SECRET-CANDIDATE-TEXT"],
        "api_key": "SECRET-CREDENTIAL",
    }
    ledger = Ledger(question="SECRET-QUESTION-TEXT", user="SECRET-USER")
    with ledger_scope(ledger):
        gateway.post("qwen", URL, client=client, json=body)
    snapshot = ledger.snapshot()
    serialized = json.dumps(snapshot, ensure_ascii=False)
    for secret in secrets:
        assert secret not in serialized
    assert snapshot["traffic"] == "online"
    assert snapshot["counts"]["attempts"] == 1
    assert snapshot["counts"]["success"] == 1
    event = snapshot["events"][0]
    assert event["provider"] == "qwen" and event["reason"] == "ok"
    assert event["outcome"] == "success" and event["attempt"] == 1
    assert event["usage"] == {
        "prompt_tokens": 11,
        "completion_tokens": 5,
        "total_tokens": 16,
    }
    assert event["usage_unknown"] is False
    assert event["cost_cny"] is None, "unreported money must stay missing"
    assert isinstance(event["elapsed_ms"], (int, float)) and event["elapsed_ms"] >= 0
    stats = gateway.transport.report()["providers"]["qwen"]
    assert stats["attempts"] == snapshot["counts"]["attempts"]
    assert stats["input_tokens"] == 11 and stats["output_tokens"] == 5

    class Span:
        def __init__(self):
            self.metadata = None

        def update(self, *, metadata):
            self.metadata = metadata

    class BrokenSpan:
        def update(self, *, metadata):
            raise RuntimeError("collector unavailable")

    span = Span()
    assert ledger.attach(span) is True
    assert span.metadata["model_budget"]["counts"]["attempts"] == 1
    assert ledger.attach(BrokenSpan()) is False
    assert ledger.attach(None) is False


def test_online_and_offline_ledgers_are_reported_separately():
    def handler(request):
        return httpx.Response(200, json={"answer": "ok"})

    client = _client(handler)
    online = Ledger(traffic="online", question="question-1", user="user-1")
    offline = Ledger(traffic="offline", question="question-1", user="user-1")
    with ledger_scope(online):
        gateway.post("qwen", URL, client=client, json=payload())
    with ledger_scope(offline):
        gateway.post("qwen", URL, client=client, json=payload())
        gateway.post("qwen", URL, client=client, json=payload())
    assert online.snapshot()["traffic"] == "online"
    assert offline.snapshot()["traffic"] == "offline"
    assert online.counts["attempts"] == 1 and online.counts["reused"] == 0
    assert offline.counts["attempts"] == 1 and offline.counts["reused"] == 1
    grouped = model_budget.aggregate([online, offline])
    assert grouped["online"]["counts"]["attempts"] == 1
    assert grouped["offline"]["counts"]["reused"] == 1
    assert grouped["online"]["ledgers"] == 1 and grouped["offline"]["ledgers"] == 1


def test_same_key_single_flight_under_concurrency():
    calls = []

    def handler(request):
        calls.append(request)
        return httpx.Response(200, json={"answer": "ok"})

    client = _client(handler)
    ledger = Ledger(question="question-1", user="user-1")

    def send(_):
        with ledger_scope(ledger):
            return gateway.post("qwen", URL, client=client, json=payload())

    with ThreadPoolExecutor(max_workers=4) as pool:
        results = list(pool.map(send, range(4)))
    assert all(result == {"answer": "ok"} for result in results)
    assert len(calls) == 1
    assert ledger.counts["attempts"] == 1
    assert ledger.counts["success"] == 1
    assert ledger.counts["reused"] == 3
    assert ledger.counts["logical"] == 4


def test_workflow_ledger_is_off_by_default_and_safety_screen_never_sends(
    monkeypatch,
):
    q = Question(
        question="父亲刚才晕倒了，我要不要叫救护车？",
        attachments=["a" * 32],
    )
    with model_budget.answer_ledger(q) as ledger:
        assert ledger is None and model_budget.current() is None

    monkeypatch.setenv("HEARTQA_MODEL_LEDGER", "1")
    monkeypatch.setenv("HEARTQA_MODEL_MAX_ATTEMPTS", "3")
    monkeypatch.setenv("HEARTQA_MODEL_DEADLINE_MS", "2500")
    monkeypatch.setenv("HEARTQA_MODEL_TRAFFIC", "offline")
    with model_budget.answer_ledger(q) as ledger:
        assert ledger is not None and model_budget.current() is ledger
        assert ledger.max_attempts == 3
        assert ledger.traffic == "offline"
        assert ledger.deadline is not None
    assert model_budget.current() is None

    result = workflow.answer(q, Recall(None))
    assert result["status"] == "urgent"
    snapshot = result["trace"]["model_budget"]
    assert snapshot["traffic"] == "offline"
    assert snapshot["counts"]["attempts"] == 0
    assert snapshot["counts"]["logical"] == 0
    assert snapshot["halted_by"] == "safety_blocked"
    assert snapshot["stop_counts"] == {"safety_blocked": 1}
    assert reconcile(snapshot) == snapshot["counts"]
    assert gateway.transport.report()["providers"]["qwen"].get("attempts", 0) == 0
    assert model_budget.current() is None


def test_reconcile_rejects_a_snapshot_whose_aggregate_was_changed():
    def handler(request):
        return httpx.Response(200, json={"answer": "ok"})

    client = _client(handler)
    ledger = Ledger(question="question-1", user="user-1")
    with ledger_scope(ledger):
        gateway.post("qwen", URL, client=client, json=payload())
    snapshot = ledger.snapshot()
    assert reconcile(snapshot) == ledger.counts

    snapshot["counts"]["success"] += 1
    with pytest.raises(ValueError, match="reconcile"):
        reconcile(snapshot)

    snapshot = ledger.snapshot()
    snapshot["providers"]["qwen"]["attempts"] = 7
    with pytest.raises(ValueError, match="reconcile"):
        reconcile(snapshot)


def test_admit_atomically_reserves_attempt_before_different_key_can_admit():
    ledger = Ledger(max_attempts=1, question="question-1", user="user-1")
    first = ledger.admit("key-a", provider="qwen", model="model-a")
    assert first.reserved and not first.reused
    assert ledger.counts["logical"] == 1
    assert ledger.counts["attempts"] == 0
    assert ledger.snapshot()["remaining_attempts"] == 0
    assert ledger.preflight().reason == "budget_exhausted"
    with pytest.raises(ModelCallStopped) as caught:
        ledger.admit("key-b", provider="qwen", model="model-b")
    assert caught.value.reason == "budget_exhausted"
    assert ledger.attempt_started(first) == 1
    assert ledger.snapshot()["reserved_attempts"] == 0
    ledger.attempt_succeeded(first, {"answer": "ok"})
    snap = ledger.snapshot()
    assert snap["counts"] == {
        "logical": 1,
        "attempts": 1,
        "success": 1,
        "failure": 0,
        "retry": 0,
        "reused": 0,
    }
    assert snap["stop_counts"] == {"budget_exhausted": 1}
    assert reconcile(snap) == snap["counts"]


def test_slot_timeout_abandons_pre_send_call_and_releases_budget(monkeypatch):
    calls = []

    def handler(request):
        calls.append(request)
        return httpx.Response(200, json={"answer": "ok"})

    client = _client(handler)

    class Slots:
        full = True

        def acquire(self, timeout=None):
            return not self.full

        def release(self):
            pass

    slots = Slots()
    monkeypatch.setattr(gateway.transport, "slots", slots)
    ledger = Ledger(max_attempts=1, question="question-1", user="user-1")
    with ledger_scope(ledger):
        with pytest.raises(httpx.PoolTimeout):
            gateway.post("qwen", URL, client=client, json=payload())
        snap = ledger.snapshot()
        assert snap["counts"] == dict.fromkeys(model_budget.ACCOUNTS, 0)
        assert snap["providers"] == {}
        assert snap["stop_counts"] == {"gateway_busy": 1}
        assert snap["reserved_attempts"] == 0
        assert snap["remaining_attempts"] == 1
        assert reconcile(snap) == snap["counts"]
        assert calls == []
        assert gateway.transport.report()["providers"]["qwen"].get("attempts", 0) == 0
        slots.full = False
        assert gateway.post(
            "qwen", URL, client=client, json=payload()
        ) == {"answer": "ok"}
        assert len(calls) == 1
    assert ledger.counts == {
        "logical": 1,
        "attempts": 1,
        "success": 1,
        "failure": 0,
        "retry": 0,
        "reused": 0,
    }
    assert reconcile(ledger.snapshot()) == ledger.counts


def test_guest_quota_pre_send_failure_releases_reservation_and_reconciles():
    calls = []

    def handler(request):
        calls.append(request)
        return httpx.Response(200, json={"answer": "ok"})

    client = _client(handler)
    ledger = Ledger(max_attempts=1, question="question-1", user="user-1")
    token = gateway.budget.set(
        gateway.RequestBudget(ip="203.0.113.9", guests=gateway.Window(0))
    )
    try:
        with ledger_scope(ledger):
            with pytest.raises(gateway.HTTPException) as caught:
                gateway.post("qwen", URL, client=client, json=payload())
            assert caught.value.status_code == 429
            snap = ledger.snapshot()
            assert snap["counts"] == dict.fromkeys(model_budget.ACCOUNTS, 0)
            assert snap["providers"] == {}
            assert snap["stop_counts"] == {"guest_quota": 1}
            assert snap["reserved_attempts"] == 0
            assert snap["remaining_attempts"] == 1
            assert reconcile(snap) == snap["counts"]
            assert calls == []
            stats = gateway.transport.report()["providers"]["qwen"]
            assert stats.get("quota_denied") == 1
            assert stats.get("attempts", 0) == 0
    finally:
        gateway.budget.reset(token)
    with ledger_scope(ledger):
        assert gateway.post(
            "qwen", URL, client=client, json=payload()
        ) == {"answer": "ok"}
    assert len(calls) == 1
    assert ledger.counts == {
        "logical": 1,
        "attempts": 1,
        "success": 1,
        "failure": 0,
        "retry": 0,
        "reused": 0,
    }
    assert reconcile(ledger.snapshot()) == ledger.counts


def test_post_rechecks_deadline_after_slot_wait_and_caps_timeout(monkeypatch):
    now = [100.0]
    monkeypatch.setenv("HEARTQA_QWEN_TIMEOUT", "12")
    ledger = Ledger(
        deadline=110.0,
        clock=lambda: now[0],
        max_attempts=1,
        question="question-1",
        user="user-1",
    )

    class WaitingSlots:
        def acquire(self, timeout=None):
            now[0] += 2.0
            return True

        def release(self):
            pass

    monkeypatch.setattr(gateway.transport, "slots", WaitingSlots())
    seen = {}

    def handler(request):
        seen["timeout"] = request.extensions["timeout"]
        return httpx.Response(200, json={"answer": "ok"})

    with ledger_scope(ledger):
        assert gateway.post(
            "qwen", URL, client=_client(handler), json=payload()
        ) == {"answer": "ok"}
    assert seen["timeout"]["read"] == pytest.approx(8.0)
    assert seen["timeout"]["connect"] == pytest.approx(5.0)
    assert ledger.counts["attempts"] == 1


def test_post_expired_after_slot_wait_aborts_without_a_transport_attempt(monkeypatch):
    now = [100.0]
    ledger = Ledger(
        deadline=101.0,
        clock=lambda: now[0],
        max_attempts=1,
        question="question-1",
        user="user-1",
    )

    class WaitingSlots:
        def acquire(self, timeout=None):
            now[0] += 2.0
            return True

        def release(self):
            pass

    monkeypatch.setattr(gateway.transport, "slots", WaitingSlots())
    calls = []

    def handler(request):
        calls.append(request)
        return httpx.Response(200, json={"answer": "ok"})

    with ledger_scope(ledger):
        with pytest.raises(ModelCallStopped) as caught:
            gateway.post("qwen", URL, client=_client(handler), json=payload())
    assert caught.value.reason == "deadline_exceeded"
    assert calls == []
    snap = ledger.snapshot()
    assert snap["counts"] == dict.fromkeys(model_budget.ACCOUNTS, 0)
    assert snap["providers"] == {}
    assert snap["stop_counts"] == {"deadline_exceeded": 1}
    assert snap["reserved_attempts"] == 0
    assert snap["remaining_attempts"] == 1
    assert reconcile(snap) == snap["counts"]
    assert gateway.transport.report()["providers"]["qwen"].get("attempts", 0) == 0


def test_workflow_binds_subquestion_identity_to_ledger_cache(monkeypatch):
    calls = []

    def handler(request):
        calls.append(request)
        return httpx.Response(200, json={"answer": "ok"})

    client = _client(handler)

    def answer_one(current, recall, *, reviewer, compound=False):
        gateway.post("qwen", URL, client=client, json=payload())
        return {
            "status": "answered",
            "answer": "ok",
            "claims": [],
            "citations": [],
            "trace": {},
        }

    monkeypatch.setattr(workflow.qa, "_answer_one", answer_one)
    ledger = Ledger(question="outer-question", user="user-1")
    runtime = SimpleNamespace(
        context=SimpleNamespace(recall=None, reviewer=None)
    )
    units = ["同一子问文本", "同一子问文本"]

    def state(index):
        return {
            "current": Question(question=units[index]),
            "units": units,
            "parts": [{"id": i + 1} for i in range(index)],
        }

    with ledger_scope(ledger):
        workflow.retrieve(state(0), runtime)
        workflow.retrieve(state(1), runtime)
        workflow.retrieve(state(0), runtime)
    assert len(calls) == 2
    snap = ledger.snapshot()
    assert snap["counts"] == {
        "logical": 3,
        "attempts": 2,
        "success": 2,
        "failure": 0,
        "retry": 0,
        "reused": 1,
    }
    hashes = [
        event["request_hash"]
        for event in snap["events"]
        if event["outcome"] == "success"
    ]
    assert len(set(hashes)) == 2
    assert reconcile(snap) == snap["counts"]


def test_answer_ledger_is_reentrant_and_covers_answer_plus_stream(monkeypatch):
    monkeypatch.setenv("HEARTQA_MODEL_LEDGER", "1")
    calls = []

    def handler(request):
        calls.append(request)
        return httpx.Response(200, json={"answer": "ok"})

    client = _client(handler)

    def fake_answer(q, recall, observer=None, *, offline_plan=None):
        gateway.post("qwen", URL, client=client, json=payload())
        return {
            "status": "answered",
            "answer": "ok",
            "claims": [],
            "citations": [],
            "trace": {},
        }

    monkeypatch.setattr(workflow, "_answer", fake_answer)

    @contextmanager
    def stream_source(method, url, **options):
        yield httpx.Response(
            200,
            content=_sse_body(),
            request=httpx.Request("POST", url),
        )

    monkeypatch.setattr(gateway.httpx, "stream", stream_source)
    q = Question(question="P波是什么意思")
    stream_body = {
        "model": "Lingshu-32B",
        "stream": True,
        "messages": [{"role": "user", "content": "raw"}],
    }
    with model_budget.answer_ledger(q) as outer:
        with model_budget.answer_ledger(q) as inner:
            assert inner is outer
        result = workflow.answer(q, Recall(None))
        assert result["trace"]["model_budget"]["counts"]["attempts"] == 1
        assert model_budget.current() is outer
        assert list(
            gateway.stream("lingshu", URL, lingshu._decode, json=stream_body)
        ) == ["你", "好"]
        assert model_budget.current() is outer
    assert model_budget.current() is None
    assert outer.counts == {
        "logical": 2,
        "attempts": 2,
        "success": 2,
        "failure": 0,
        "retry": 0,
        "reused": 0,
    }
    assert reconcile(outer.snapshot()) == outer.counts


def test_stream_admits_counts_reuses_and_reconciles_under_ledger(monkeypatch):
    calls = []

    @contextmanager
    def stream_source(method, url, **options):
        calls.append(options)
        yield httpx.Response(
            200,
            content=_sse_body(),
            request=httpx.Request("POST", url),
        )

    monkeypatch.setattr(gateway.httpx, "stream", stream_source)
    ledger = Ledger(question="question-1", user="user-1")
    body = {
        "model": "Lingshu-32B",
        "stream": True,
        "messages": [{"role": "user", "content": "raw question"}],
    }
    with ledger_scope(ledger):
        first = list(gateway.stream("lingshu", URL, lingshu._decode, json=body))
        second = list(gateway.stream("lingshu", URL, lingshu._decode, json=body))
        snap = ledger.snapshot()
        assert reconcile(snap) == snap["counts"]
    assert first == ["你", "好"] and second == first
    assert len(calls) == 1
    assert ledger.counts == {
        "logical": 2,
        "attempts": 1,
        "success": 1,
        "failure": 0,
        "retry": 0,
        "reused": 1,
    }
    assert ledger.snapshot()["providers"]["lingshu"]["attempts"] == 1


def test_stream_retry_keeps_one_logical_call_and_reconciles(monkeypatch):
    calls = []

    @contextmanager
    def flaky_stream(method, url, **options):
        calls.append(options)
        if len(calls) == 1:
            raise httpx.ConnectError(
                "offline", request=httpx.Request("POST", url)
            )
        yield httpx.Response(
            200,
            content=_sse_body(),
            request=httpx.Request("POST", url),
        )

    monkeypatch.setattr(gateway.httpx, "stream", flaky_stream)
    monkeypatch.setattr(gateway.time, "sleep", lambda _: None)
    ledger = Ledger(question="question-1", user="user-1")
    body = {
        "model": "Lingshu-32B",
        "stream": True,
        "messages": [{"role": "user", "content": "raw question"}],
    }
    with ledger_scope(ledger):
        assert list(
            gateway.stream("lingshu", URL, lingshu._decode, json=body)
        ) == ["你", "好"]
    assert len(calls) == 2
    snap = ledger.snapshot()
    assert snap["counts"] == {
        "logical": 1,
        "attempts": 2,
        "success": 1,
        "failure": 1,
        "retry": 1,
        "reused": 0,
    }
    assert reconcile(snap) == snap["counts"]


def test_stream_auth_failure_halts_following_ledger_admission(monkeypatch):
    calls = []

    @contextmanager
    def unauthorized(method, url, **options):
        calls.append(options)
        yield httpx.Response(401, request=httpx.Request("POST", url))

    monkeypatch.setattr(gateway.httpx, "stream", unauthorized)
    ledger = Ledger(question="question-1", user="user-1")
    body = {
        "model": "Lingshu-32B",
        "stream": True,
        "messages": [{"role": "user", "content": "raw question"}],
    }
    with ledger_scope(ledger):
        with pytest.raises(httpx.HTTPStatusError):
            list(gateway.stream("lingshu", URL, lingshu._decode, json=body))
        assert ledger.halted_by == "auth_failed"
        with pytest.raises(ModelCallStopped) as caught:
            list(
                gateway.stream(
                    "lingshu",
                    URL,
                    lingshu._decode,
                    json={**body, "temperature": 1},
                )
            )
        assert caught.value.reason == "auth_failed"
    assert len(calls) == 1
    snap = ledger.snapshot()
    assert snap["counts"] == {
        "logical": 1,
        "attempts": 1,
        "success": 0,
        "failure": 1,
        "retry": 0,
        "reused": 0,
    }
    assert snap["stop_counts"] == {"auth_failed": 1}
    assert reconcile(snap) == snap["counts"]


def test_stream_balance_failure_stops_until_explicit_resume(monkeypatch):
    calls = []
    state = {"limited": True}

    @contextmanager
    def stream_source(method, url, **options):
        calls.append(options)
        if state["limited"]:
            yield httpx.Response(402, request=httpx.Request("POST", url))
        else:
            yield httpx.Response(
                200, content=_sse_body(), request=httpx.Request("POST", url)
            )

    monkeypatch.setattr(gateway.httpx, "stream", stream_source)
    ledger = Ledger(question="question-1", user="user-1")
    body = {
        "model": "Lingshu-32B",
        "stream": True,
        "messages": [{"role": "user", "content": "raw question"}],
    }
    retry = {**body, "temperature": 1}
    with ledger_scope(ledger):
        with pytest.raises(httpx.HTTPStatusError):
            list(gateway.stream("lingshu", URL, lingshu._decode, json=body))
        assert ledger.halted_by == "balance_insufficient"
        with pytest.raises(ModelCallStopped) as caught:
            list(gateway.stream("lingshu", URL, lingshu._decode, json=retry))
        assert caught.value.reason == "balance_insufficient"
        assert len(calls) == 1
        ledger.resume()
        state["limited"] = False
        assert list(
            gateway.stream("lingshu", URL, lingshu._decode, json=retry)
        ) == ["你", "好"]
    assert len(calls) == 2
    snap = ledger.snapshot()
    assert ledger.halted_by is None
    assert snap["counts"] == {
        "logical": 2,
        "attempts": 2,
        "success": 1,
        "failure": 1,
        "retry": 0,
        "reused": 0,
    }
    assert snap["stop_counts"] == {"balance_insufficient": 1}
    assert reconcile(snap) == snap["counts"]


def test_stream_429_cools_down_then_recovers_without_manual_resume(monkeypatch):
    calls = []
    state = {"limited": True}
    now = [0.0]

    @contextmanager
    def stream_source(method, url, **options):
        calls.append(options)
        if state["limited"]:
            yield httpx.Response(
                429,
                request=httpx.Request("POST", url),
                headers={"Retry-After": "5"},
            )
        else:
            yield httpx.Response(
                200, content=_sse_body(), request=httpx.Request("POST", url)
            )

    monkeypatch.setattr(gateway.httpx, "stream", stream_source)
    ledger = Ledger(clock=lambda: now[0], question="question-1", user="user-1")
    body = {
        "model": "Lingshu-32B",
        "stream": True,
        "messages": [{"role": "user", "content": "raw question"}],
    }
    retry = {**body, "temperature": 1}
    with ledger_scope(ledger):
        with pytest.raises(httpx.HTTPStatusError):
            list(gateway.stream("lingshu", URL, lingshu._decode, json=body))
        assert ledger.halted_by == "rate_limited"
        assert ledger.snapshot()["retry_after_ms"] == 5000
        now[0] = 4.99
        with pytest.raises(ModelCallStopped) as caught:
            list(gateway.stream("lingshu", URL, lingshu._decode, json=retry))
        assert caught.value.reason == "rate_limited"
        assert len(calls) == 1
        state["limited"] = False
        now[0] = 5.0
        assert list(
            gateway.stream("lingshu", URL, lingshu._decode, json=retry)
        ) == ["你", "好"]
    assert len(calls) == 2
    snap = ledger.snapshot()
    assert ledger.halted_by is None
    assert snap["retry_after_ms"] is None
    assert snap["counts"] == {
        "logical": 2,
        "attempts": 2,
        "success": 1,
        "failure": 1,
        "retry": 0,
        "reused": 0,
    }
    assert snap["stop_counts"] == {"rate_limited": 1}
    assert reconcile(snap) == snap["counts"]


def test_stream_connect_timeout_is_retry_safe(monkeypatch):
    calls = []

    @contextmanager
    def flaky_stream(method, url, **options):
        calls.append(options)
        if len(calls) == 1:
            raise httpx.ConnectTimeout("slow", request=httpx.Request("POST", url))
        yield httpx.Response(
            200, content=_sse_body(), request=httpx.Request("POST", url)
        )

    monkeypatch.setattr(gateway.httpx, "stream", flaky_stream)
    monkeypatch.setattr(gateway.time, "sleep", lambda _: None)
    ledger = Ledger(question="question-1", user="user-1")
    body = {
        "model": "Lingshu-32B",
        "stream": True,
        "messages": [{"role": "user", "content": "raw question"}],
    }
    with ledger_scope(ledger):
        assert list(
            gateway.stream("lingshu", URL, lingshu._decode, json=body)
        ) == ["你", "好"]
    assert len(calls) == 2
    snap = ledger.snapshot()
    assert snap["counts"] == {
        "logical": 1,
        "attempts": 2,
        "success": 1,
        "failure": 1,
        "retry": 1,
        "reused": 0,
    }
    assert snap["stop_counts"] == {}
    assert reconcile(snap) == snap["counts"]


def test_stream_read_timeout_after_send_halts_as_no_receipt(monkeypatch):
    calls = []

    @contextmanager
    def stalled_stream(method, url, **options):
        calls.append(options)
        raise httpx.ReadTimeout("no receipt", request=httpx.Request("POST", url))
        yield  # pragma: no cover - the context entry always raises

    monkeypatch.setattr(gateway.httpx, "stream", stalled_stream)
    ledger = Ledger(question="question-1", user="user-1")
    body = {
        "model": "Lingshu-32B",
        "stream": True,
        "messages": [{"role": "user", "content": "raw question"}],
    }
    with ledger_scope(ledger):
        with pytest.raises(httpx.ReadTimeout):
            list(gateway.stream("lingshu", URL, lingshu._decode, json=body))
        assert ledger.halted_by == "no_receipt"
        with pytest.raises(ModelCallStopped) as caught:
            list(
                gateway.stream(
                    "lingshu", URL, lingshu._decode, json={**body, "temperature": 1}
                )
            )
        assert caught.value.reason == "no_receipt"
    assert len(calls) == 1
    snap = ledger.snapshot()
    assert snap["counts"] == {
        "logical": 1,
        "attempts": 1,
        "success": 0,
        "failure": 1,
        "retry": 0,
        "reused": 0,
    }
    assert snap["stop_counts"] == {"no_receipt": 1}
    assert reconcile(snap) == snap["counts"]


def test_api_events_keeps_snapshot_and_binds_user_for_lingshu_stream(monkeypatch):
    from app.api import questions

    monkeypatch.setenv("HEARTQA_MODEL_LEDGER", "1")
    calls = []
    keys = []

    def handler(request):
        calls.append("post")
        return httpx.Response(200, json={"answer": "ok"})

    client = _client(handler)

    def fake_answer(q, recall, observer=None):
        ledger = model_budget.current()
        assert ledger is not None
        with ledger.bind(user=None):
            without_user = ledger.http_request_key(
                provider="qwen", url=URL, payload=payload()
            )
        keys.append(
            (
                ledger.http_request_key(provider="qwen", url=URL, payload=payload()),
                without_user,
            )
        )
        gateway.post("qwen", URL, client=client, json=payload())
        return {
            "status": "answered",
            "answer": "ok",
            "claims": [],
            "citations": [],
            "trace": {"model_budget": ledger.snapshot()},
        }

    @contextmanager
    def stream_source(method, url, **options):
        calls.append("stream")
        yield httpx.Response(
            200, content=_sse_body(), request=httpx.Request("POST", url)
        )

    def fake_generate(q, result):
        yield from gateway.stream(
            "lingshu",
            URL,
            lingshu._decode,
            json={"model": "Lingshu-32B", "stream": True, "messages": []},
        )

    monkeypatch.setattr(questions, "answer", fake_answer)
    monkeypatch.setattr(questions.lingshu, "generate", fake_generate)
    monkeypatch.setattr(gateway.httpx, "stream", stream_source)

    q = Question(question="P波是什么意思？", generator="lingshu", decision="local")
    actor = SimpleNamespace(name="reader", role="guest")
    generated = questions._events(q, None, actor, None, {"source": "online"})
    events = []
    for event in generated:
        events.append(event)
        if isinstance(event, dict) and event.get("type") == "result":
            break
    assert model_budget.current() is None, "suspended stream must not leak the ledger"
    generated.close()
    assert model_budget.current() is None
    result = events[-1]["data"]
    snap = result["trace"]["model_budget"]

    assert calls == ["post", "stream"]
    assert snap["counts"] == {
        "logical": 2,
        "attempts": 2,
        "success": 2,
        "failure": 0,
        "retry": 0,
        "reused": 0,
    }
    assert snap["providers"]["qwen"]["attempts"] == 1
    assert snap["providers"]["lingshu"]["attempts"] == 1
    assert keys[0][0] != keys[0][1]
    assert snap["events"][0]["request_hash"] == keys[0][0][:16]
    assert snap["events"][0]["request_hash"] != keys[0][1][:16]
    assert model_budget.current() is None
    assert reconcile(snap) == snap["counts"]


def test_compare_shares_one_ledger_across_modes(tmp_path, monkeypatch):
    from fastapi.testclient import TestClient

    from app.api import questions
    from app.main import create_app

    monkeypatch.setenv("HEARTQA_MODEL_LEDGER", "1")
    monkeypatch.setenv("HEARTQA_MODEL_MAX_ATTEMPTS", "2")
    monkeypatch.setenv("ECG_DB", str(tmp_path / "budget-compare.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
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

    calls = []
    client = _client(lambda request: httpx.Response(200, json={"answer": "ok"}))

    def fake_answer(q, recall, observer=None):
        calls.append(q.mode)
        gateway.post(
            "qwen", URL, client=client, json=payload(documents=("same inputs",))
        )
        return {
            "status": "answered",
            "answer": "ok",
            "claims": [],
            "citations": [],
            "trace": {"model_budget": model_budget.current().snapshot()},
        }

    monkeypatch.setattr(questions, "answer", fake_answer)
    with TestClient(create_app()) as http:
        response = http.post(
            "/api/qa/compare",
            json={
                "question": "P波是什么？",
                "save_history": False,
                "semantic": False,
                "generator": "extract",
            },
        )
    assert response.status_code == 200
    body = response.json()
    assert calls == ["rag", "sag"]
    rag = body["rag"]["trace"]["model_budget"]
    sag = body["sag"]["trace"]["model_budget"]
    assert rag["counts"]["attempts"] == 1
    assert sag["counts"]["attempts"] == 2
    assert sag["counts"]["logical"] == 2
    assert sag["counts"]["reused"] == 0
    assert reconcile(sag) == sag["counts"]


def test_missing_lingshu_key_is_recorded_as_ledger_refusal(monkeypatch):
    from app.api import questions

    monkeypatch.setenv("HEARTQA_MODEL_LEDGER", "1")
    monkeypatch.delenv("LINGSHU_API_KEY", raising=False)

    def fake_answer(q, recall, observer=None):
        return {
            "status": "answered",
            "answer": "ok",
            "claims": [],
            "citations": [],
            "trace": {},
        }

    monkeypatch.setattr(questions, "answer", fake_answer)
    q = Question(question="P波是什么？", generator="lingshu", decision="local")
    events = list(questions._events(q, None, None, None, {"source": "online"}))
    result = events[-1]["data"]
    assert result["trace"]["lingshu"]["fallback"] == "missing_key"
    snap = result["trace"]["model_budget"]
    assert snap["counts"] == dict.fromkeys(model_budget.ACCOUNTS, 0)
    assert snap["stop_counts"] == {"missing_key": 1}
    assert reconcile(snap) == snap["counts"]
    assert model_budget.current() is None


def test_stream_without_done_is_no_receipt_and_halts(monkeypatch):
    calls = []

    @contextmanager
    def incomplete(method, url, **options):
        calls.append(options)
        yield httpx.Response(
            200,
            content=b'data: {"choices": [{"delta": {"content": "x"}}]}\n\n',
            request=httpx.Request("POST", url),
        )

    monkeypatch.setattr(gateway.httpx, "stream", incomplete)
    ledger = Ledger(question="question-1", user="user-1")
    body = {
        "model": "Lingshu-32B",
        "stream": True,
        "messages": [{"role": "user", "content": "raw question"}],
    }
    with ledger_scope(ledger):
        with pytest.raises(gateway.StreamIncomplete):
            list(gateway.stream("lingshu", URL, lingshu._decode, json=body))
        assert ledger.halted_by == "no_receipt"
        assert len(calls) == 1
        with pytest.raises(ModelCallStopped) as caught:
            list(
                gateway.stream(
                    "lingshu", URL, lingshu._decode, json={**body, "temperature": 1}
                )
            )
        assert caught.value.reason == "no_receipt"
    assert len(calls) == 1
    snap = ledger.snapshot()
    assert snap["counts"] == {
        "logical": 1,
        "attempts": 1,
        "success": 0,
        "failure": 1,
        "retry": 0,
        "reused": 0,
    }
    assert snap["stop_counts"] == {"no_receipt": 1}
    assert reconcile(snap) == snap["counts"]


def test_lingshu_stream_without_done_falls_back_as_incomplete(monkeypatch):
    monkeypatch.setenv("LINGSHU_API_KEY", "test")
    monkeypatch.setattr(lingshu, "check_sources", lambda result: None)

    @contextmanager
    def incomplete(method, url, **options):
        yield httpx.Response(
            200,
            content=b'data: {"choices": [{"delta": {"content": "P"}}]}\n\n',
            request=httpx.Request("POST", url),
        )

    monkeypatch.setattr(gateway.httpx, "stream", incomplete)
    q = Question(question="P波是什么？", generator="lingshu", decision="local")
    result = {
        "status": "answered",
        "claims": [{"text": "P波是心房除极。", "citations": []}],
        "citations": [],
        "trace": {},
    }
    ledger = Ledger(question=q.question, user="user-1")
    with ledger_scope(ledger):
        list(lingshu.generate(q, result))
    assert result["trace"]["lingshu"]["answer"] == "fallback"
    assert result["trace"]["lingshu"]["answer_error"] == "incomplete"
    assert ledger.halted_by == "no_receipt"
    assert ledger.counts["attempts"] == 1
    assert ledger.counts["failure"] == 1


def test_observability_finish_keeps_model_budget_metadata():
    from app import observability

    class Span:
        trace_id = "trace-1"

        def __init__(self):
            self.metadata = None

        def update(self, *, metadata):
            self.metadata = metadata

    snapshot = {
        "version": 1,
        "traffic": "online",
        "counts": dict.fromkeys(model_budget.ACCOUNTS, 0),
        "events": [],
    }
    result = {
        "status": "answered",
        "citations": [],
        "trace": {"decision": {"provider": "local"}, "model_budget": snapshot},
    }
    span = Span()
    observability.finish(span, result)
    assert result["trace"]["langfuse"] == "trace-1"
    assert span.metadata["model_budget"] == snapshot


def test_api_events_records_ledger_snapshot_when_generation_raises(monkeypatch):
    from app.api import questions

    monkeypatch.setenv("HEARTQA_MODEL_LEDGER", "1")
    holder = {}

    def fake_answer(q, recall, observer=None):
        holder["result"] = {
            "status": "answered",
            "answer": "ok",
            "claims": [],
            "citations": [],
            "trace": {},
        }
        return holder["result"]

    def broken_generate(q, result):
        yield from ()
        raise RuntimeError("stream failed")

    monkeypatch.setattr(questions, "answer", fake_answer)
    monkeypatch.setattr(questions.lingshu, "generate", broken_generate)
    with pytest.raises(RuntimeError, match="stream failed"):
        list(
            questions._events(
                Question(question="P波是什么？"),
                None,
                None,
                None,
                {"source": "online"},
            )
        )
    assert model_budget.current() is None
    snap = holder["result"]["trace"]["model_budget"]
    assert snap["counts"] == dict.fromkeys(model_budget.ACCOUNTS, 0)


def test_async_total_deadline_has_no_receipt():
    failure = model_budget.classify_exception(TimeoutError())
    assert (failure.reason, failure.action) == ("no_receipt", "stop")


def test_refused_semantic_request_has_zero_sends(monkeypatch):
    from app import semantic

    def refuse(q, result, client, log):
        log["calls"] = 1
        raise model_budget.ModelCallStopped("budget")

    monkeypatch.setattr(semantic, "_judge", refuse)
    assert semantic.review(None, {})["calls"] == 0


def test_shared_budget_blocks_stream_after_post_and_post_after_stream(monkeypatch):
    post_calls = []

    def handler(request):
        post_calls.append(request)
        return httpx.Response(200, json={"answer": "ok"})

    client = _client(handler)
    stream_calls = []

    @contextmanager
    def stream_source(method, url, **options):
        stream_calls.append(options)
        yield httpx.Response(
            200, content=_sse_body(), request=httpx.Request("POST", url)
        )

    monkeypatch.setattr(gateway.httpx, "stream", stream_source)
    body = {
        "model": "Lingshu-32B",
        "stream": True,
        "messages": [{"role": "user", "content": "raw"}],
    }

    first = Ledger(max_attempts=1, question="question-1", user="user-1")
    with ledger_scope(first):
        assert gateway.post("qwen", URL, client=client, json=payload()) == {
            "answer": "ok"
        }
        with pytest.raises(ModelCallStopped) as caught:
            list(gateway.stream("lingshu", URL, lingshu._decode, json=body))
        assert caught.value.reason == "budget_exhausted"
        assert stream_calls == [], "the exhausted stream must stop before transport"
        snap = first.snapshot()
        assert snap["counts"] == {
            "logical": 1,
            "attempts": 1,
            "success": 1,
            "failure": 0,
            "retry": 0,
            "reused": 0,
        }
        assert snap["stop_counts"] == {"budget_exhausted": 1}
        assert reconcile(snap) == snap["counts"]
    assert len(post_calls) == 1

    second = Ledger(max_attempts=1, question="question-1", user="user-1")
    with ledger_scope(second):
        assert list(
            gateway.stream("lingshu", URL, lingshu._decode, json=body)
        ) == ["你", "好"]
        with pytest.raises(ModelCallStopped) as caught:
            gateway.post("qwen", URL, client=client, json=payload())
        assert caught.value.reason == "budget_exhausted"
        assert len(post_calls) == 1, "the exhausted post must not reach its client"
        assert len(stream_calls) == 1
        snap = second.snapshot()
        assert snap["counts"] == {
            "logical": 1,
            "attempts": 1,
            "success": 1,
            "failure": 0,
            "retry": 0,
            "reused": 0,
        }
        assert snap["stop_counts"] == {"budget_exhausted": 1}
        assert reconcile(snap) == snap["counts"]


def test_stream_http_failure_before_first_token_retries_without_duplicate_output(
    monkeypatch,
):
    calls = []

    @contextmanager
    def flaky_stream(method, url, **options):
        calls.append(options)
        if len(calls) == 1:
            yield httpx.Response(503, request=httpx.Request("POST", url))
            return
        yield httpx.Response(
            200, content=_sse_body(), request=httpx.Request("POST", url)
        )

    monkeypatch.setattr(gateway.httpx, "stream", flaky_stream)
    monkeypatch.setattr(gateway.time, "sleep", lambda _: None)
    ledger = Ledger(question="question-1", user="user-1")
    body = {
        "model": "Lingshu-32B",
        "stream": True,
        "messages": [{"role": "user", "content": "raw question"}],
    }
    with ledger_scope(ledger):
        assert list(gateway.stream("lingshu", URL, lingshu._decode, json=body)) == [
            "你",
            "好",
        ]
        snap = ledger.snapshot()
    assert len(calls) == 2
    assert snap["counts"] == {
        "logical": 1,
        "attempts": 2,
        "success": 1,
        "failure": 1,
        "retry": 1,
        "reused": 0,
    }
    assert reconcile(snap) == snap["counts"]


def test_stream_failure_after_first_token_stops_without_retry_or_cache(monkeypatch):
    calls = []

    @contextmanager
    def truncated_stream(method, url, **options):
        calls.append(options)
        content = (
            "data: "
            + json.dumps(
                {"choices": [{"delta": {"content": "你"}}]}, ensure_ascii=False
            )
            + "\n\n"
        ).encode("utf-8")
        yield httpx.Response(
            200, content=content, request=httpx.Request("POST", url)
        )

    monkeypatch.setattr(gateway.httpx, "stream", truncated_stream)
    ledger = Ledger(question="question-1", user="user-1")
    body = {
        "model": "Lingshu-32B",
        "stream": True,
        "messages": [{"role": "user", "content": "raw question"}],
    }
    with ledger_scope(ledger):
        stream = gateway.stream("lingshu", URL, lingshu._decode, json=body)
        assert next(stream) == "你"
        with pytest.raises(gateway.StreamIncomplete):
            next(stream)
        assert ledger.halted_by == "no_receipt"
        with pytest.raises(ModelCallStopped) as caught:
            list(
                gateway.stream(
                    "lingshu",
                    URL,
                    lingshu._decode,
                    json={**body, "temperature": 1},
                )
            )
        assert caught.value.reason == "no_receipt"
        snap = ledger.snapshot()
    assert len(calls) == 1, "a token already emitted must never be replayed"
    assert snap["counts"] == {
        "logical": 1,
        "attempts": 1,
        "success": 0,
        "failure": 1,
        "retry": 0,
        "reused": 0,
    }
    assert snap["stop_counts"] == {"no_receipt": 1}
    assert reconcile(snap) == snap["counts"]


def test_stream_read_timeout_after_send_is_no_receipt_without_retry(monkeypatch):
    calls = []

    @contextmanager
    def timeout_stream(method, url, **options):
        calls.append(options)
        raise httpx.ReadTimeout("timed out", request=httpx.Request("POST", url))
        yield

    monkeypatch.setattr(gateway.httpx, "stream", timeout_stream)
    ledger = Ledger(question="question-1", user="user-1")
    body = {
        "model": "Lingshu-32B",
        "stream": True,
        "messages": [{"role": "user", "content": "raw question"}],
    }
    with ledger_scope(ledger):
        with pytest.raises(httpx.ReadTimeout):
            list(gateway.stream("lingshu", URL, lingshu._decode, json=body))
        assert ledger.halted_by == "no_receipt"
        with pytest.raises(ModelCallStopped) as caught:
            list(
                gateway.stream(
                    "lingshu",
                    URL,
                    lingshu._decode,
                    json={**body, "temperature": 1},
                )
            )
        assert caught.value.reason == "no_receipt"
        snap = ledger.snapshot()
    assert len(calls) == 1
    assert snap["counts"] == {
        "logical": 1,
        "attempts": 1,
        "success": 0,
        "failure": 1,
        "retry": 0,
        "reused": 0,
    }
    assert snap["stop_counts"] == {"no_receipt": 1}
    assert reconcile(snap) == snap["counts"]


def test_stream_connect_timeout_before_first_token_retries_and_counts(monkeypatch):
    calls = []

    @contextmanager
    def timeout_once(method, url, **options):
        calls.append(options)
        if len(calls) == 1:
            raise httpx.ConnectTimeout(
                "connect timed out", request=httpx.Request("POST", url)
            )
        yield httpx.Response(
            200, content=_sse_body(), request=httpx.Request("POST", url)
        )

    monkeypatch.setattr(gateway.httpx, "stream", timeout_once)
    monkeypatch.setattr(gateway.time, "sleep", lambda _: None)
    ledger = Ledger(question="question-1", user="user-1")
    body = {
        "model": "Lingshu-32B",
        "stream": True,
        "messages": [{"role": "user", "content": "raw question"}],
    }
    with ledger_scope(ledger):
        assert list(gateway.stream("lingshu", URL, lingshu._decode, json=body)) == [
            "你",
            "好",
        ]
        snap = ledger.snapshot()
    assert len(calls) == 2
    assert snap["counts"] == {
        "logical": 1,
        "attempts": 2,
        "success": 1,
        "failure": 1,
        "retry": 1,
        "reused": 0,
    }
    assert snap["halted_by"] is None
    assert reconcile(snap) == snap["counts"]


def test_stream_cancel_after_first_token_releases_slot_and_counts_cancelled(
    monkeypatch,
):
    calls = []

    @contextmanager
    def stream_source(method, url, **options):
        calls.append(options)
        yield httpx.Response(
            200, content=_sse_body(), request=httpx.Request("POST", url)
        )

    monkeypatch.setattr(gateway.httpx, "stream", stream_source)
    ledger = Ledger(max_attempts=1, question="question-1", user="user-1")
    body = {
        "model": "Lingshu-32B",
        "stream": True,
        "messages": [{"role": "user", "content": "raw question"}],
    }
    with ledger_scope(ledger):
        stream = gateway.stream("lingshu", URL, lingshu._decode, json=body)
        assert next(stream) == "你"
        assert ledger.snapshot()["reserved_attempts"] == 0
        assert gateway.transport.report()["providers"]["lingshu"]["active"] == 1
        stream.close()
        snap = ledger.snapshot()
    assert len(calls) == 1
    assert snap["counts"] == {
        "logical": 1,
        "attempts": 1,
        "success": 0,
        "failure": 1,
        "retry": 0,
        "reused": 0,
    }
    assert snap["halted_by"] is None
    failures = [event for event in snap["events"] if event["outcome"] == "failure"]
    assert failures and failures[0]["reason"] == "cancelled"
    assert reconcile(snap) == snap["counts"]
    stats = gateway.transport.report()["providers"]["lingshu"]
    assert stats["attempts"] == 1 and stats["failed"] == 1
    assert stats["active"] == 0
    acquired = 0
    while gateway.transport.slots.acquire(timeout=0):
        acquired += 1
    for _ in range(acquired):
        gateway.transport.slots.release()
    assert acquired == gateway.transport.capacity


def test_missing_usage_is_explicitly_unknown_for_post_and_stream(monkeypatch):
    def handler(request):
        return httpx.Response(200, json={"answer": "ok"})

    calls = []

    @contextmanager
    def stream_source(method, url, **options):
        calls.append(options)
        yield httpx.Response(
            200, content=_sse_body(usage=False), request=httpx.Request("POST", url)
        )

    monkeypatch.setattr(gateway.httpx, "stream", stream_source)
    ledger = Ledger(question="question-1", user="user-1")
    body = {
        "model": "Lingshu-32B",
        "stream": True,
        "messages": [{"role": "user", "content": "raw question"}],
    }
    with ledger_scope(ledger):
        gateway.post("qwen", URL, client=_client(handler), json=payload())
        assert list(gateway.stream("lingshu", URL, lingshu._decode, json=body)) == [
            "你",
            "好",
        ]
        snap = ledger.snapshot()
    assert len(calls) == 1
    assert snap["counts"] == {
        "logical": 2,
        "attempts": 2,
        "success": 2,
        "failure": 0,
        "retry": 0,
        "reused": 0,
    }
    assert snap["usage_unknown"] == 2
    successes = [event for event in snap["events"] if event["outcome"] == "success"]
    assert len(successes) == 2
    assert all(event["usage_unknown"] is True for event in successes)
    assert all(event["usage"] == {} for event in successes)
    assert all(event["cost_cny"] is None for event in successes)
    report = gateway.transport.report()["providers"]
    assert report["qwen"]["usage_unknown"] == 1
    assert report["lingshu"]["usage_unknown"] == 1
    assert reconcile(snap) == snap["counts"]


def test_stream_deadline_after_slot_wait_stops_before_transport(monkeypatch):
    now = [100.0]

    class WaitingSlots:
        def acquire(self, timeout=None):
            now[0] += 2.0
            return True

        def release(self):
            pass

    monkeypatch.setattr(gateway.transport, "slots", WaitingSlots())
    stream_calls = []

    def forbidden_stream(*args, **kwargs):
        stream_calls.append(1)
        pytest.fail("the expired stream must not open a transport")

    monkeypatch.setattr(gateway.httpx, "stream", forbidden_stream)
    ledger = Ledger(
        deadline=101.0,
        clock=lambda: now[0],
        max_attempts=1,
        question="question-1",
        user="user-1",
    )
    body = {
        "model": "Lingshu-32B",
        "stream": True,
        "messages": [{"role": "user", "content": "raw question"}],
    }
    with ledger_scope(ledger):
        with pytest.raises(ModelCallStopped) as caught:
            list(gateway.stream("lingshu", URL, lingshu._decode, json=body))
        assert caught.value.reason == "deadline_exceeded"
        snap = ledger.snapshot()
    assert stream_calls == []
    assert snap["counts"] == dict.fromkeys(model_budget.ACCOUNTS, 0)
    assert snap["stop_counts"] == {"deadline_exceeded": 1}
    assert snap["reserved_attempts"] == 0
    assert snap["remaining_attempts"] == 1
    assert reconcile(snap) == snap["counts"]
    assert gateway.transport.report()["providers"]["lingshu"].get("attempts", 0) == 0


def test_concurrent_streams_keep_same_question_ledgers_isolated(monkeypatch):
    from app.api.questions import _with_ledger

    barrier = threading.Barrier(2)
    calls = []
    lock = threading.Lock()

    @contextmanager
    def gated_stream(method, url, **options):
        with lock:
            calls.append(options)
        barrier.wait(timeout=5)
        yield httpx.Response(
            200, content=_sse_body(), request=httpx.Request("POST", url)
        )

    monkeypatch.setattr(gateway.httpx, "stream", gated_stream)
    body = {
        "model": "Lingshu-32B",
        "stream": True,
        "messages": [{"role": "user", "content": "same payload"}],
    }
    ledgers = [Ledger(question="same question", user="same user") for _ in range(2)]
    seen = {0: [], 1: []}

    def run(index):
        ledger = ledgers[index]

        def decode(response, usage):
            seen[index].append(model_budget.current())
            yield from lingshu._decode(response, usage)

        outputs = list(
            _with_ledger(gateway.stream("lingshu", URL, decode, json=body), ledger)
        )
        assert model_budget.current() is None
        return outputs

    with ThreadPoolExecutor(max_workers=2) as pool:
        outputs = list(pool.map(run, range(2)))
    assert outputs == [["你", "好"], ["你", "好"]]
    assert len(calls) == 2
    assert seen[0] == [ledgers[0]]
    assert seen[1] == [ledgers[1]]
    for ledger in ledgers:
        snap = ledger.snapshot()
        assert snap["counts"] == {
            "logical": 1,
            "attempts": 1,
            "success": 1,
            "failure": 0,
            "retry": 0,
            "reused": 0,
        }, "same payloads in different requests must not share a cache"
        assert reconcile(snap) == snap["counts"]
    assert gateway.transport.report()["providers"]["lingshu"]["attempts"] == 2
    assert model_budget.current() is None


def _evidence_sse(options):
    """Build a complete SSE answer from the first evidence sentence in the prompt."""
    prompt = json.loads(options["json"]["messages"][-1]["content"])
    phrase = prompt["可选依据"][0]
    frames = [
        "data: "
        + json.dumps(
            {"choices": [{"delta": {"content": phrase[i : i + 2]}}]},
            ensure_ascii=False,
        )
        + "\n\n"
        for i in range(0, len(phrase), 2)
    ]
    frames.append(
        "data: "
        + json.dumps(
            {
                "choices": [{"delta": {}, "finish_reason": "stop"}],
                "usage": {"prompt_tokens": 9, "completion_tokens": 2, "total_tokens": 11},
            },
            ensure_ascii=False,
        )
        + "\n\n"
    )
    frames.append("data: [DONE]\n\n")
    return "".join(frames).encode("utf-8")


NO_CLOUD_KEYS = (
    "NEO4J_URI",
    "JEV_API_KEY",
    "TYPESAFE_API_KEY",
    "WEMM_API_KEY",
    "QWEN_RERANK_API_KEY",
    "LANGFUSE_PUBLIC_KEY",
    "LANGFUSE_SECRET_KEY",
)


def _ledger_endpoint_app(monkeypatch, tmp_path):
    from fastapi.testclient import TestClient

    from app.main import create_app

    monkeypatch.setenv("ECG_DB", str(tmp_path / "ledger-endpoint.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    for name in NO_CLOUD_KEYS:
        monkeypatch.delenv(name, raising=False)
    return TestClient(create_app())


def _result_from(path, response):
    assert response.status_code == 200
    if path == "/api/qa":
        return response.json()
    rows = [
        json.loads(line[6:])
        for line in response.iter_lines()
        if line.startswith("data: ")
    ]
    assert [row["type"] for row in rows].count("result") == 1
    return rows[-1]["data"]


@pytest.mark.parametrize("path", ["/api/qa", "/api/qa/stream"])
def test_qa_endpoints_keep_one_ledger_through_lingshu_generation(
    path, tmp_path, monkeypatch
):
    from app.api import questions

    monkeypatch.setenv("HEARTQA_MODEL_LEDGER", "1")
    monkeypatch.setenv("LINGSHU_API_KEY", "test")
    post_calls = []

    def handler(request):
        post_calls.append(request)
        return httpx.Response(
            200,
            json={
                "answer": "ok",
                "usage": {
                    "prompt_tokens": 5,
                    "completion_tokens": 2,
                    "total_tokens": 7,
                },
            },
        )

    client = _client(handler)
    stream_calls = []

    @contextmanager
    def stream_source(method, url, **options):
        stream_calls.append(options)
        yield httpx.Response(
            200, content=_evidence_sse(options), request=httpx.Request("POST", url)
        )

    monkeypatch.setattr(gateway.httpx, "stream", stream_source)

    def fake_answer(q, recall, observer=None):
        assert model_budget.current() is not None
        gateway.post("qwen", URL, client=client, json=payload())
        return {
            "status": "answered",
            "answer": "P波是心房除极。",
            "claims": [{"text": "P波是心房除极。", "citations": []}],
            "citations": [],
            "trace": {},
        }

    monkeypatch.setattr(questions, "answer", fake_answer)
    with _ledger_endpoint_app(monkeypatch, tmp_path) as http:
        response = http.post(
            path,
            json={
                "question": "P波是什么？",
                "decision": "local",
                "generator": "lingshu",
                "semantic": False,
                "save_history": False,
            },
        )
        result = _result_from(path, response)
    assert len(post_calls) == 1 and len(stream_calls) == 1
    assert result["trace"]["generator"] == "lingshu_verified"
    assert result["lead"]["text"] == "P波是心房除极。"
    snap = result["trace"]["model_budget"]
    assert snap["counts"] == {
        "logical": 2,
        "attempts": 2,
        "success": 2,
        "failure": 0,
        "retry": 0,
        "reused": 0,
    }
    assert snap["providers"]["qwen"]["attempts"] == 1
    assert snap["providers"]["lingshu"]["attempts"] == 1
    assert snap["usage_unknown"] == 0
    assert reconcile(snap) == snap["counts"]
    report = gateway.transport.report()["providers"]
    assert sum(value.get("attempts", 0) for value in report.values()) == 2
    assert model_budget.current() is None


@pytest.mark.parametrize("path", ["/api/qa", "/api/qa/stream"])
def test_qa_endpoints_block_lingshu_before_transport_when_post_used_last_attempt(
    path, tmp_path, monkeypatch
):
    from app.api import questions

    monkeypatch.setenv("HEARTQA_MODEL_LEDGER", "1")
    monkeypatch.setenv("HEARTQA_MODEL_MAX_ATTEMPTS", "1")
    monkeypatch.setenv("LINGSHU_API_KEY", "test")
    stream_calls = []

    def forbidden_stream(*args, **kwargs):
        stream_calls.append(1)
        pytest.fail("the exhausted stream must stop before transport")

    monkeypatch.setattr(gateway.httpx, "stream", forbidden_stream)

    def handler(request):
        return httpx.Response(
            200,
            json={
                "answer": "ok",
                "usage": {
                    "prompt_tokens": 5,
                    "completion_tokens": 2,
                    "total_tokens": 7,
                },
            },
        )

    client = _client(handler)

    def fake_answer(q, recall, observer=None):
        gateway.post("qwen", URL, client=client, json=payload())
        return {
            "status": "answered",
            "answer": "P波是心房除极。",
            "claims": [{"text": "P波是心房除极。", "citations": []}],
            "citations": [],
            "trace": {},
        }

    monkeypatch.setattr(questions, "answer", fake_answer)
    with _ledger_endpoint_app(monkeypatch, tmp_path) as http:
        response = http.post(
            path,
            json={
                "question": "P波是什么？",
                "decision": "local",
                "generator": "lingshu",
                "semantic": False,
                "save_history": False,
            },
        )
        result = _result_from(path, response)
    assert stream_calls == []
    assert result["trace"]["lingshu"]["answer"] == "fallback"
    assert result["trace"]["lingshu"]["answer_error"] == "connection"
    assert "lead" not in result
    snap = result["trace"]["model_budget"]
    assert snap["counts"] == {
        "logical": 1,
        "attempts": 1,
        "success": 1,
        "failure": 0,
        "retry": 0,
        "reused": 0,
    }
    assert snap["stop_counts"] == {"budget_exhausted": 1}
    assert snap["remaining_attempts"] == 0
    assert reconcile(snap) == snap["counts"]
    assert model_budget.current() is None


def test_safety_questions_with_ledger_do_no_retrieval_or_transport_on_both_api_paths(
    tmp_path, monkeypatch
):
    monkeypatch.setenv("HEARTQA_MODEL_LEDGER", "1")
    monkeypatch.setenv("LINGSHU_API_KEY", "test")

    def forbidden(*args, **kwargs):
        pytest.fail("a safety question reached retrieval or model transport")

    monkeypatch.setattr(workflow.jev, "propose", forbidden)
    monkeypatch.setattr(workflow.attachments, "references_report", forbidden)
    monkeypatch.setattr(workflow.qa, "_answer_one", forbidden)
    monkeypatch.setattr(gateway, "post", forbidden)
    monkeypatch.setattr(gateway, "stream", forbidden)

    payload = {
        "question": "父亲刚才晕倒了，我要不要叫救护车？",
        "decision": "local",
        "generator": "lingshu",
        "semantic": False,
        "save_history": False,
    }
    with _ledger_endpoint_app(monkeypatch, tmp_path) as http:
        for path in ("/api/qa", "/api/qa/stream"):
            result = _result_from(path, http.post(path, json=payload))
            assert result["status"] == "urgent"
            assert result["claims"] == [] and result["citations"] == []
            assert [node["name"] for node in result["trace"]["nodes"]] == ["screen"]
            snap = result["trace"]["model_budget"]
            assert snap["counts"] == dict.fromkeys(model_budget.ACCOUNTS, 0)
            assert snap["halted_by"] == "safety_blocked"
            assert snap["stop_counts"] == {"safety_blocked": 1}
            assert reconcile(snap) == snap["counts"]
            assert model_budget.current() is None
    report = gateway.transport.report()["providers"]
    assert sum(value.get("attempts", 0) for value in report.values()) == 0


def test_ledger_off_preserves_plain_and_stream_event_order(monkeypatch):
    from app.api import questions

    calls = []

    def fake_answer(q, recall, observer=None):
        calls.append(("answer", model_budget.current() is not None))
        return {
            "status": "answered",
            "answer": "P波是心房除极。",
            "claims": [],
            "citations": [],
            "trace": {},
        }

    def fake_generate(q, result):
        calls.append(("generate", model_budget.current() is not None))
        yield {"type": "stage", "stage": "answer"}
        yield {"type": "delta", "section": "answer", "text": "P波"}

    monkeypatch.setattr(questions, "answer", fake_answer)
    monkeypatch.setattr(questions.lingshu, "generate", fake_generate)
    q = Question(question="P波是什么？", generator="extract")

    def run():
        events = list(questions._events(q, None, None, None, {"source": "online"}))
        return json.loads(json.dumps(events, ensure_ascii=False))

    off = run()
    assert calls == [("answer", False), ("generate", False)]
    assert "model_budget" not in off[-1]["data"]["trace"]

    calls.clear()
    monkeypatch.setenv("HEARTQA_MODEL_LEDGER", "1")
    on = run()
    assert calls == [("answer", True), ("generate", True)]
    snap = on[-1]["data"]["trace"].pop("model_budget")
    assert snap["counts"] == dict.fromkeys(model_budget.ACCOUNTS, 0)
    assert on == off
    assert model_budget.current() is None


def test_stream_ledger_trace_is_content_free_and_usage_is_whitelisted(monkeypatch):
    from app import observability

    question = "SECRET-QUESTION-TEXT"
    user = "SECRET-USER"
    evidence = "SECRET-EVIDENCE-TEXT"
    attachment = "SECRET-ATTACHMENT-TEXT"
    credential = "SECRET-CREDENTIAL"
    secrets = (question, user, evidence, attachment, credential)

    @contextmanager
    def stream_source(method, url, **options):
        yield httpx.Response(
            200, content=_sse_body(), request=httpx.Request("POST", url)
        )

    monkeypatch.setattr(gateway.httpx, "stream", stream_source)
    ledger = Ledger(question=question, user=user)
    body = {
        "model": "Lingshu-32B",
        "stream": True,
        "messages": [{"role": "user", "content": question}],
        "documents": [evidence],
        "attachments": [attachment],
        "api_key": credential,
        "usage": {"prompt_tokens": credential, "unknown_extra": evidence},
    }
    with ledger_scope(ledger):
        assert list(gateway.stream("lingshu", URL, lingshu._decode, json=body)) == [
            "你",
            "好",
        ]
        snap = ledger.snapshot()
    serialized = json.dumps(snap, ensure_ascii=False)
    result = {
        "status": "answered",
        "citations": [],
        "trace": {
            "decision": {"provider": "local"},
            "lingshu": {},
            "model_budget": snap,
            "nodes": [],
        },
        "claims": [{"text": evidence, "citations": []}],
    }
    serialized_metrics = json.dumps(observability.metrics(result), ensure_ascii=False)
    report = json.dumps(gateway.transport.report(), ensure_ascii=False)
    for secret in secrets:
        assert secret not in serialized
        assert secret not in serialized_metrics
        assert secret not in report
    success = [event for event in snap["events"] if event["outcome"] == "success"]
    assert success and success[0]["usage_unknown"] is False
    assert success[0]["usage"] == {
        "prompt_tokens": 3,
        "completion_tokens": 2,
        "total_tokens": 5,
    }


def test_closing_events_generator_cancels_the_stream_and_releases_transport(monkeypatch):
    from app.api import questions

    monkeypatch.setenv("HEARTQA_MODEL_LEDGER", "1")
    calls = []

    @contextmanager
    def stream_source(method, url, **options):
        calls.append(options)
        yield httpx.Response(
            200, content=_sse_body(), request=httpx.Request("POST", url)
        )

    monkeypatch.setattr(gateway.httpx, "stream", stream_source)
    holder = {}

    def fake_answer(q, recall, observer=None):
        holder["result"] = {
            "status": "answered",
            "answer": "ok",
            "claims": [],
            "citations": [],
            "trace": {},
        }
        return holder["result"]

    def fake_generate(q, result):
        for token in gateway.stream(
            "lingshu",
            URL,
            lingshu._decode,
            json={
                "model": "Lingshu-32B",
                "stream": True,
                "messages": [{"role": "user", "content": "raw question"}],
            },
        ):
            yield {"type": "delta", "section": "answer", "text": token}

    monkeypatch.setattr(questions, "answer", fake_answer)
    monkeypatch.setattr(questions.lingshu, "generate", fake_generate)
    generated = questions._events(
        Question(question="P波是什么？", generator="extract"),
        None,
        None,
        None,
        {"source": "online"},
    )
    assert next(generated) == {"type": "stage", "stage": "retrieval"}
    assert next(generated) == {"type": "delta", "section": "answer", "text": "你"}
    assert gateway.transport.report()["providers"]["lingshu"]["active"] == 1
    generated.close()
    assert model_budget.current() is None
    assert len(calls) == 1
    snap = holder["result"]["trace"]["model_budget"]
    assert snap["counts"] == {
        "logical": 1,
        "attempts": 1,
        "success": 0,
        "failure": 1,
        "retry": 0,
        "reused": 0,
    }
    assert [event["reason"] for event in snap["events"] if event["outcome"] == "failure"] == [
        "cancelled"
    ]
    assert snap["reserved_attempts"] == 0
    assert reconcile(snap) == snap["counts"]
    stats = gateway.transport.report()["providers"]["lingshu"]
    assert stats["active"] == 0 and stats["attempts"] == 1 and stats["failed"] == 1
@pytest.mark.parametrize(
    "name,bad",
    [
        ("HEARTQA_MODEL_MAX_ATTEMPTS", "abc"),
        ("HEARTQA_MODEL_DEADLINE_MS", "soon"),
        ("HEARTQA_MODEL_MAX_ATTEMPTS", "-1"),
        ("HEARTQA_MODEL_DEADLINE_MS", "-5"),
    ],
)
def test_invalid_numeric_budget_env_fails_closed(monkeypatch, name, bad):
    monkeypatch.setenv("HEARTQA_MODEL_LEDGER", "1")
    monkeypatch.setenv("HEARTQA_MODEL_MAX_ATTEMPTS", "2")
    monkeypatch.setenv("HEARTQA_MODEL_DEADLINE_MS", "2500")
    monkeypatch.setenv("HEARTQA_MODEL_TRAFFIC", "offline")
    monkeypatch.setenv(name, bad)
    with pytest.raises(ValueError, match=name):
        with model_budget.answer_ledger(SimpleNamespace(question="question-1")):
            pass
    assert model_budget.current() is None


def test_invalid_budget_traffic_fails_closed_but_blank_uses_default(monkeypatch):
    monkeypatch.setenv("HEARTQA_MODEL_LEDGER", "1")
    monkeypatch.setenv("HEARTQA_MODEL_MAX_ATTEMPTS", "2")
    monkeypatch.setenv("HEARTQA_MODEL_DEADLINE_MS", "2500")
    monkeypatch.setenv("HEARTQA_MODEL_TRAFFIC", "offlin")
    with pytest.raises(ValueError, match="HEARTQA_MODEL_TRAFFIC"):
        with model_budget.answer_ledger(SimpleNamespace(question="question-1")):
            pass
    assert model_budget.current() is None

    monkeypatch.setenv("HEARTQA_MODEL_TRAFFIC", "   ")
    with model_budget.answer_ledger(SimpleNamespace(question="question-1")) as ledger:
        assert ledger.traffic == "online"
        assert ledger.max_attempts == 2
        assert ledger.deadline is not None


def test_post_rechecks_deadline_after_response_before_success():
    now = [100.0]
    calls = []

    def handler(request):
        calls.append(request)
        now[0] = 106.0
        return httpx.Response(200, json={"answer": "ok"})

    ledger = Ledger(
        deadline=105.0,
        clock=lambda: now[0],
        max_attempts=1,
        question="question-1",
        user="user-1",
    )
    with ledger_scope(ledger):
        with pytest.raises(ModelCallStopped) as caught:
            gateway.post("qwen", URL, client=_client(handler), json=payload())
        assert caught.value.reason == "deadline_exceeded"
        assert ledger.halted_by == "deadline_exceeded"
        assert ledger.snapshot()["stop_counts"] == {}
        with pytest.raises(ModelCallStopped) as again:
            gateway.post("qwen", URL, client=_client(handler), json=payload())
        assert again.value.reason == "deadline_exceeded"
        snap = ledger.snapshot()
    assert len(calls) == 1
    assert snap["counts"] == {
        "logical": 1,
        "attempts": 1,
        "success": 0,
        "failure": 1,
        "retry": 0,
        "reused": 0,
    }
    assert snap["stop_counts"] == {"deadline_exceeded": 1}
    assert reconcile(snap) == snap["counts"]
    transport = gateway.transport.report()["providers"]["qwen"]
    assert transport["attempts"] == 1
    assert transport.get("completed", 0) == 0 and transport["failed"] == 1


def test_post_rechecks_deadline_after_json_before_success():
    now = [100.0]

    class SlowJSONResponse(httpx.Response):
        def json(self):
            now[0] = 105.0
            return super().json()

    ledger = Ledger(
        deadline=105.0,
        clock=lambda: now[0],
        max_attempts=1,
        question="question-1",
        user="user-1",
    )
    with ledger_scope(ledger):
        with pytest.raises(ModelCallStopped) as caught:
            gateway.post(
                "qwen",
                URL,
                client=_client(lambda request: SlowJSONResponse(200, json={"answer": "ok"})),
                json=payload(),
            )
        assert caught.value.reason == "deadline_exceeded"
        snap = ledger.snapshot()
    assert snap["counts"] == {
        "logical": 1,
        "attempts": 1,
        "success": 0,
        "failure": 1,
        "retry": 0,
        "reused": 0,
    }
    assert reconcile(snap) == snap["counts"]



def test_stream_deadline_is_checked_between_tokens_and_halts(monkeypatch):
    now = [100.0]
    calls = []

    @contextmanager
    def stream_source(method, url, **options):
        calls.append(options)
        yield httpx.Response(200, content=b"", request=httpx.Request("POST", url))

    def decode(response, usage):
        now[0] += 3.0
        yield "你"
        now[0] += 3.0
        yield "好"

    monkeypatch.setattr(gateway.httpx, "stream", stream_source)
    ledger = Ledger(
        deadline=105.0, clock=lambda: now[0], max_attempts=1, question="question-1", user="user-1"
    )
    body = {
        "model": "Lingshu-32B",
        "stream": True,
        "messages": [{"role": "user", "content": "raw question"}],
    }
    seen = []
    with ledger_scope(ledger):
        with pytest.raises(ModelCallStopped) as caught:
            for token in gateway.stream("lingshu", URL, decode, json=body):
                seen.append(token)
        assert caught.value.reason == "deadline_exceeded"
        assert seen == ["你"]
        assert ledger.halted_by == "deadline_exceeded"
        with pytest.raises(ModelCallStopped) as again:
            list(gateway.stream("lingshu", URL, decode, json={**body, "temperature": 1}))
        assert again.value.reason == "deadline_exceeded"
        snap = ledger.snapshot()
    assert len(calls) == 1
    assert snap["counts"] == {
        "logical": 1,
        "attempts": 1,
        "success": 0,
        "failure": 1,
        "retry": 0,
        "reused": 0,
    }
    assert snap["stop_counts"] == {"deadline_exceeded": 1}
    assert reconcile(snap) == snap["counts"]
    transport = gateway.transport.report()["providers"]["lingshu"]
    assert transport["attempts"] == 1
    assert transport.get("completed", 0) == 0 and transport["failed"] == 1
    assert transport["retries"] == 0 and transport["active"] == 0


def test_stream_deadline_checked_after_last_token_before_success(monkeypatch):
    now = [100.0]
    calls = []

    @contextmanager
    def stream_source(method, url, **options):
        calls.append(options)
        yield httpx.Response(200, content=b"", request=httpx.Request("POST", url))

    def decode(response, usage):
        yield "你"
        now[0] = 104.9
        yield "好"
        now[0] = 105.0

    monkeypatch.setattr(gateway.httpx, "stream", stream_source)
    ledger = Ledger(deadline=105.0, clock=lambda: now[0], max_attempts=1)
    body = {
        "model": "Lingshu-32B",
        "stream": True,
        "messages": [{"role": "user", "content": "raw question"}],
    }
    seen = []
    with ledger_scope(ledger):
        with pytest.raises(ModelCallStopped) as caught:
            for token in gateway.stream("lingshu", URL, decode, json=body):
                seen.append(token)
        assert caught.value.reason == "deadline_exceeded"
        assert seen == ["你", "好"]
        assert ledger.halted_by == "deadline_exceeded"
        snap = ledger.snapshot()
    assert len(calls) == 1
    assert snap["counts"] == {
        "logical": 1,
        "attempts": 1,
        "success": 0,
        "failure": 1,
        "retry": 0,
        "reused": 0,
    }
    assert snap["stop_counts"] == {}
    assert reconcile(snap) == snap["counts"]
    transport = gateway.transport.report()["providers"]["lingshu"]
    assert transport["attempts"] == 1 and transport["failed"] == 1
    assert transport.get("completed", 0) == 0



def test_lingshu_stream_deadline_falls_back_as_deadline_exceeded(monkeypatch):
    monkeypatch.setenv("LINGSHU_API_KEY", "test")
    monkeypatch.setattr(lingshu, "check_sources", lambda result: None)
    now = [100.0]

    @contextmanager
    def stream_source(method, url, **options):
        frames = []
        for content, reason in (("P波", None), ("是心房除极。", "stop")):
            frame = {"choices": [{"delta": {"content": content}, "finish_reason": reason}]}
            frames.append("data: " + json.dumps(frame, ensure_ascii=False) + "\n\n")
        frames.append("data: [DONE]\n\n")
        yield httpx.Response(
            200,
            content="".join(frames).encode("utf-8"),
            request=httpx.Request("POST", url),
        )

    original_decode = lingshu._decode

    def ticking_decode(response, usage):
        for index, token in enumerate(original_decode(response, usage)):
            if index:
                now[0] = 106.0
            yield token

    monkeypatch.setattr(gateway.httpx, "stream", stream_source)
    monkeypatch.setattr(lingshu, "_decode", ticking_decode)
    q = Question(question="P波是什么？", generator="lingshu", decision="local")
    result = {
        "status": "answered",
        "claims": [{"text": "P波是心房除极。", "citations": []}],
        "citations": [],
        "trace": {},
    }
    ledger = Ledger(deadline=105.0, clock=lambda: now[0], max_attempts=1)
    with ledger_scope(ledger):
        list(lingshu.generate(q, result))
    assert result["trace"]["lingshu"]["answer"] == "fallback"
    assert result["trace"]["lingshu"]["answer_error"] == "deadline_exceeded"
    assert ledger.halted_by == "deadline_exceeded"
    assert ledger.counts["attempts"] == 1
    assert ledger.counts["failure"] == 1
    assert ledger.counts["success"] == 0
    assert reconcile(ledger.snapshot()) == ledger.counts




_NO_KEY_ENV = (
    "NEO4J_URI",
    "JEV_API_KEY",
    "TYPESAFE_API_KEY",
    "WEMM_API_KEY",
    "LINGSHU_API_KEY",
    "QWEN_RERANK_API_KEY",
    "LANGFUSE_PUBLIC_KEY",
    "LANGFUSE_SECRET_KEY",
)


def _setup_core_app_env(tmp_path, monkeypatch):
    monkeypatch.setenv("ECG_DB", str(tmp_path / "budget-api.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    for name in _NO_KEY_ENV:
        monkeypatch.delenv(name, raising=False)
    monkeypatch.setattr(gateway, "transport", gateway.Gateway(2))


def _sse_events(response):
    return [
        json.loads(line.removeprefix("data: "))
        for line in response.iter_lines()
        if line.startswith("data: ")
    ]


@pytest.mark.parametrize(
    "var,value",
    [
        ("HEARTQA_MODEL_DEADLINE_MS", "soon"),
        ("HEARTQA_MODEL_DEADLINE_MS", "-5"),
        ("HEARTQA_MODEL_MAX_ATTEMPTS", "abc"),
        ("HEARTQA_MODEL_MAX_ATTEMPTS", "-1"),
        ("HEARTQA_MODEL_TRAFFIC", "offlin"),
    ],
)
def test_app_startup_rejects_invalid_budget_env_when_ledger_enabled(
    tmp_path, monkeypatch, var, value
):
    from fastapi.testclient import TestClient
    from app.main import create_app

    _setup_core_app_env(tmp_path, monkeypatch)
    monkeypatch.setenv("HEARTQA_MODEL_LEDGER", "1")
    monkeypatch.setenv(var, value)
    with pytest.raises(model_budget.BudgetConfigError, match=var):
        with TestClient(create_app()):
            pass


def test_app_startup_and_routes_ignore_invalid_budget_env_when_ledger_disabled(
    tmp_path, monkeypatch
):
    from fastapi.testclient import TestClient
    from app.main import create_app

    _setup_core_app_env(tmp_path, monkeypatch)
    monkeypatch.delenv("HEARTQA_MODEL_LEDGER", raising=False)
    monkeypatch.setenv("HEARTQA_MODEL_DEADLINE_MS", "soon")
    monkeypatch.setenv("HEARTQA_MODEL_MAX_ATTEMPTS", "abc")
    monkeypatch.setenv("HEARTQA_MODEL_TRAFFIC", "offlin")
    with TestClient(create_app(), raise_server_exceptions=False) as client:
        health = client.get("/health")
        assert health.status_code == 200
        assert health.json()["models"]["budget"] == {"enabled": False, "valid": True}
        for question, expected_status in (
            ("父亲刚才晕倒了，我要不要叫救护车？", "urgent"),
            ("P波是什么？", "answered"),
        ):
            body = {
                "question": question,
                "decision": "local",
                "generator": "extract",
                "semantic": False,
                "save_history": False,
            }
            plain = client.post("/api/qa", json=body)
            assert plain.status_code == 200
            assert plain.json()["status"] == expected_status
            streamed = client.post("/api/qa/stream", json=body)
            assert streamed.status_code == 200
            events = _sse_events(streamed)
            assert events[-1]["type"] == "result"
            assert events[-1]["data"]["status"] == expected_status


@pytest.mark.parametrize(
    "var,bad_value",
    [
        ("HEARTQA_MODEL_DEADLINE_MS", "soon"),
        ("HEARTQA_MODEL_MAX_ATTEMPTS", "abc"),
        ("HEARTQA_MODEL_TRAFFIC", "offlin"),
    ],
)
def test_runtime_invalid_budget_degrades_health_preserves_safety_and_blocks_non_safety(
    tmp_path, monkeypatch, var, bad_value
):
    from fastapi.testclient import TestClient
    from app.main import create_app

    _setup_core_app_env(tmp_path, monkeypatch)
    monkeypatch.setenv("HEARTQA_MODEL_LEDGER", "1")
    monkeypatch.setenv("HEARTQA_MODEL_DEADLINE_MS", "2500")
    monkeypatch.setenv("HEARTQA_MODEL_MAX_ATTEMPTS", "2")
    monkeypatch.setenv("HEARTQA_MODEL_TRAFFIC", "online")

    urgent_body = {
        "question": "父亲刚才晕倒了，我要不要叫救护车？",
        "decision": "local",
        "generator": "extract",
        "semantic": False,
        "save_history": False,
    }
    normal_body = {
        "question": "P波是什么？",
        "decision": "local",
        "generator": "extract",
        "semantic": False,
        "save_history": False,
    }

    with TestClient(create_app(), raise_server_exceptions=False) as client:
        # Healthy baseline with valid ledger config.
        ok_health = client.get("/health")
        assert ok_health.status_code == 200
        assert ok_health.json()["models"]["budget"] == {"enabled": True, "valid": True}
        assert client.post("/api/qa", json=urgent_body).json()["status"] == "urgent"
        assert client.post("/api/qa", json=normal_body).json()["status"] == "answered"

        # Mutate env at runtime: health must report 503, safety triage must
        # remain independently available, and non-safety routes must fail
        # cleanly with 503 and zero model calls.
        monkeypatch.setenv(var, bad_value)

        bad_health = client.get("/health")
        assert bad_health.status_code == 503
        assert bad_health.json()["status"] == "error"
        assert bad_health.json()["models"]["budget"]["valid"] is False
        assert var in bad_health.json()["models"]["budget"]["error"]

        urgent_plain = client.post("/api/qa", json=urgent_body)
        assert urgent_plain.status_code == 200
        assert urgent_plain.json()["status"] == "urgent"

        urgent_stream = client.post("/api/qa/stream", json=urgent_body)
        assert urgent_stream.status_code == 200
        urgent_events = _sse_events(urgent_stream)
        assert urgent_events[0]["type"] == "stage"
        assert urgent_events[-1]["type"] == "result"
        assert urgent_events[-1]["data"]["status"] == "urgent"

        normal_plain = client.post("/api/qa", json=normal_body)
        assert normal_plain.status_code == 503

        normal_stream = client.post("/api/qa/stream", json=normal_body)
        assert normal_stream.status_code == 503

        normal_compare = client.post("/api/qa/compare", json=normal_body)
        assert normal_compare.status_code == 503

        urgent_compare = client.post("/api/qa/compare", json=urgent_body)
        assert urgent_compare.status_code == 200
        assert urgent_compare.json()["rag"]["status"] == "urgent"

        providers = gateway.transport.report()["providers"]
        assert all(stats.get("attempts", 0) == 0 for stats in providers.values())


def test_post_deadline_exceeded_preserves_known_usage_and_cost_without_caching_body():
    usage_payload = {
        "prompt_tokens": 7,
        "completion_tokens": 3,
        "total_tokens": 10,
        "cost_cny": 0.03,
        "secret_note": "DO_NOT_RECORD_EXTRA",
    }

    # On-time control (clock advances to 104 < deadline 105).
    gateway.transport = gateway.Gateway(4)
    now_ok = [100.0]

    def on_time(request):
        now_ok[0] = 104.0
        return httpx.Response(
            200, json={"answer": "SECRET_ONTIME_BODY", "usage": usage_payload}
        )

    ledger_ok = Ledger(max_attempts=1, deadline=105.0, clock=lambda: now_ok[0])
    with ledger_scope(ledger_ok):
        body = gateway.post("qwen", URL, client=_client(on_time), json=payload())
    assert body["answer"] == "SECRET_ONTIME_BODY"
    snap_ok = ledger_ok.snapshot()
    transport_ok = gateway.transport.report()["providers"]["qwen"]
    assert transport_ok["completed"] == 1 and transport_ok.get("failed", 0) == 0
    assert transport_ok["input_tokens"] == 7 and transport_ok["output_tokens"] == 3
    assert transport_ok.get("usage_unknown", 0) == 0
    assert snap_ok["events"][-1]["usage"] == {
        "prompt_tokens": 7,
        "completion_tokens": 3,
        "total_tokens": 10,
    }
    assert snap_ok["events"][-1]["cost_cny"] == 0.03

    # Late response (clock advances to 106 > deadline 105): discard body, do not
    # cache or retry, but preserve whitelisted billing tokens & cost in both
    # transport and ledger.
    gateway.transport = gateway.Gateway(4)
    now_late = [100.0]
    calls = []

    def late(request):
        calls.append(request)
        now_late[0] = 106.0
        return httpx.Response(
            200, json={"answer": "SECRET_LATE_BODY", "usage": usage_payload}
        )

    ledger_late = Ledger(max_attempts=1, deadline=105.0, clock=lambda: now_late[0])
    with ledger_scope(ledger_late):
        with pytest.raises(ModelCallStopped) as caught:
            gateway.post("qwen", URL, client=_client(late), json=payload())
        assert caught.value.reason == "deadline_exceeded"
        # Must not cache or retry on subsequent call with the same key.
        with pytest.raises(ModelCallStopped) as again:
            gateway.post("qwen", URL, client=_client(late), json=payload())
        assert again.value.reason == "deadline_exceeded"
    assert len(calls) == 1
    snap_late = ledger_late.snapshot()
    transport_late = gateway.transport.report()["providers"]["qwen"]
    assert snap_late["counts"] == {
        "logical": 1,
        "attempts": 1,
        "success": 0,
        "failure": 1,
        "retry": 0,
        "reused": 0,
    }
    assert snap_late["cache_entries"] == 0
    assert reconcile(snap_late) == snap_late["counts"]
    assert transport_late["attempts"] == 1
    assert transport_late.get("completed", 0) == 0 and transport_late["failed"] == 1
    assert transport_late["input_tokens"] == 7 and transport_late["output_tokens"] == 3
    assert transport_late.get("usage_unknown", 0) == 0
    failure_event = snap_late["events"][0]
    assert failure_event["outcome"] == "failure"
    assert failure_event["reason"] == "deadline_exceeded"
    assert failure_event["usage"] == {
        "prompt_tokens": 7,
        "completion_tokens": 3,
        "total_tokens": 10,
    }
    assert failure_event["cost_cny"] == 0.03
    serialized = json.dumps({"transport": transport_late, "ledger": snap_late})
    assert "SECRET_LATE_BODY" not in serialized
    assert "DO_NOT_RECORD_EXTRA" not in serialized


def test_post_deadline_exceeded_without_usage_marks_usage_unknown():
    gateway.transport = gateway.Gateway(4)
    now = [100.0]

    def late_no_usage(request):
        now[0] = 106.0
        return httpx.Response(200, json={"answer": "SECRET_NO_USAGE_BODY"})

    ledger = Ledger(max_attempts=1, deadline=105.0, clock=lambda: now[0])
    with ledger_scope(ledger):
        with pytest.raises(ModelCallStopped) as caught:
            gateway.post("qwen", URL, client=_client(late_no_usage), json=payload())
        assert caught.value.reason == "deadline_exceeded"
    snap = ledger.snapshot()
    transport = gateway.transport.report()["providers"]["qwen"]
    assert transport["failed"] == 1 and transport.get("completed", 0) == 0
    assert transport["usage_unknown"] == 1
    assert transport.get("input_tokens", 0) == 0
    assert transport.get("output_tokens", 0) == 0
    assert "usage" not in snap["events"][-1]
    assert "cost_cny" not in snap["events"][-1]
    assert "SECRET_NO_USAGE_BODY" not in json.dumps(snap)


def test_stream_deadline_exceeded_preserves_received_usage_and_cost(monkeypatch):
    gateway.transport = gateway.Gateway(4)
    now = [100.0]

    class FakeStreamResponse:
        def __enter__(self):
            return self

        def __exit__(self, *args):
            return False

        def raise_for_status(self):
            return None

    monkeypatch.setattr(
        gateway.httpx, "stream", lambda method, url, **kwargs: FakeStreamResponse()
    )

    def decode(response, usage):
        yield "SECRET_STREAM_TOKEN"
        usage.update(
            {
                "prompt_tokens": 11,
                "completion_tokens": 5,
                "total_tokens": 16,
                "cost_cny": 0.05,
                "raw_chunk": "SECRET_STREAM_RAW",
            }
        )
        now[0] = 106.0

    ledger = Ledger(max_attempts=1, deadline=105.0, clock=lambda: now[0])
    emitted = []
    with ledger_scope(ledger):
        with pytest.raises(ModelCallStopped) as caught:
            for token in gateway.stream(
                "lingshu", URL, decode, json={"model": "lingshu-test"}
            ):
                emitted.append(token)
        assert caught.value.reason == "deadline_exceeded"
    assert emitted == ["SECRET_STREAM_TOKEN"]
    snap = ledger.snapshot()
    transport = gateway.transport.report()["providers"]["lingshu"]
    assert snap["counts"] == {
        "logical": 1,
        "attempts": 1,
        "success": 0,
        "failure": 1,
        "retry": 0,
        "reused": 0,
    }
    assert snap["cache_entries"] == 0
    assert reconcile(snap) == snap["counts"]
    assert transport["failed"] == 1 and transport.get("completed", 0) == 0
    assert transport["input_tokens"] == 11 and transport["output_tokens"] == 5
    assert transport.get("usage_unknown", 0) == 0
    failure_event = snap["events"][-1]
    assert failure_event["outcome"] == "failure"
    assert failure_event["reason"] == "deadline_exceeded"
    assert failure_event["usage"] == {
        "prompt_tokens": 11,
        "completion_tokens": 5,
        "total_tokens": 16,
    }
    assert failure_event["cost_cny"] == 0.05
    serialized = json.dumps({"transport": transport, "ledger": snap})
    assert "SECRET_STREAM_TOKEN" not in serialized
    assert "SECRET_STREAM_RAW" not in serialized


@pytest.mark.parametrize("bad_bool", [True, False])
def test_ledger_rejects_bool_max_attempts_and_deadline(bad_bool):
    with pytest.raises(ValueError, match="max_attempts"):
        Ledger(max_attempts=bad_bool)
    with pytest.raises(ValueError, match="deadline"):
        Ledger(deadline=bad_bool)
