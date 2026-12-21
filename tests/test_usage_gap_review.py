"""Issue #37 verification gaps: rollback hygiene, shadow isolation, unreported usage."""

from __future__ import annotations

import os
from contextlib import contextmanager

import httpx
import pytest
from fastapi import HTTPException

from app import gateway, usage_governance
from app.model_budget import Ledger, ledger_scope

URL = "https://example.invalid/models"


@pytest.fixture(autouse=True)
def _clean_usage(monkeypatch):
    for name in list(os.environ):
        if name.startswith("HEARTQA_USAGE_"):
            monkeypatch.delenv(name, raising=False)
    usage_governance.reset()
    yield
    usage_governance.reset()


@contextmanager
def _budget(*, actor="alice", role="user", ip="203.0.113.10", request_id="req-1"):
    token = gateway.budget.set(
        gateway.RequestBudget(
            ip=ip,
            guests=gateway.Window(100),
            authenticated=True,
            actor=actor,
            role=role,
            request_id=request_id,
        )
    )
    try:
        yield
    finally:
        gateway.budget.reset(token)


def test_governance_off_keeps_legacy_path_and_zeroes_governance_report(monkeypatch):
    monkeypatch.setenv("HEARTQA_USAGE_GOVERNANCE", "off")
    monkeypatch.setattr(gateway, "transport", gateway.Gateway(4))
    usage_governance.reset()
    responses = iter(
        [
            httpx.Response(
                200,
                json={"answer": "ok", "usage": {"total_tokens": 2}},
            ),
            httpx.Response(
                200,
                json={"answer": "ok", "usage": {"total_tokens": 2}},
            ),
        ]
    )
    client = httpx.Client(
        transport=httpx.MockTransport(lambda request: responses.__next__())
    )
    token = gateway.budget.set(
        gateway.RequestBudget(ip="203.0.113.9", guests=gateway.Window(1))
    )
    try:
        gateway.post("qwen", URL, client=client, json={"model": "m", "documents": ["a"]})
        with pytest.raises(HTTPException) as denied:
            gateway.post(
                "qwen", URL, client=client, json={"model": "m", "documents": ["b"]}
            )
        assert denied.value.status_code == 429
    finally:
        gateway.budget.reset(token)

    report = usage_governance.report()
    assert report["enforcing"] is False
    assert all(value == 0 for value in report["counts"].values())
    assert report["log"] == []
    assert report["service"]["window_used"] == 0
    assert gateway.transport.report()["providers"]["qwen"]["attempts"] == 1


@pytest.mark.parametrize("failure", ["read_timeout", "rate_limited"])
def test_shadow_failure_never_halts_main_ledger_and_still_reconciles(
    monkeypatch, failure
):
    monkeypatch.setattr(gateway, "transport", gateway.Gateway(4))
    governor = usage_governance.Governor()
    monkeypatch.setattr(usage_governance, "_default_governor", governor)

    def handler(request):
        payload = request.read()
        if b"shadow" in payload:
            if failure == "read_timeout":
                raise httpx.ReadTimeout("boom", request=request)
            return httpx.Response(
                429,
                json={"detail": "busy"},
                headers={"Retry-After": "60"},
                request=request,
            )
        return httpx.Response(
            200,
            json={"answer": "main-ok", "usage": {"total_tokens": 2}},
            request=request,
        )

    client = httpx.Client(transport=httpx.MockTransport(handler))
    ledger = Ledger(question="shadow-failure", user="alice", max_attempts=10)
    with ledger_scope(ledger), _budget():
        with usage_governance.category_scope("shadow"):
            with pytest.raises(httpx.HTTPError):
                gateway.post(
                    "qwen",
                    URL,
                    client=client,
                    json={"model": "m", "documents": ["shadow"]},
                )
        assert ledger.halted_by is None
        body = gateway.post(
            "qwen", URL, client=client, json={"model": "m", "documents": ["main"]}
        )
        assert body["answer"] == "main-ok"
        snapshot = ledger.snapshot()
        report = governor.report()

    counts = snapshot["counts"]
    assert counts["attempts"] == 2
    assert counts["success"] == 1 and counts["failure"] == 1
    assert report["categories"]["shadow"]["counts"]["attempts"] == 1
    assert report["categories"]["shadow"]["counts"]["failure"] == 1
    assert report["categories"]["cloud"]["counts"]["attempts"] == 1
    assert report["categories"]["cloud"]["counts"]["success"] == 1
    reconciled = usage_governance.reconcile_usage(
        gateway.transport.report(),
        snapshot,
        report,
        category=("cloud", "shadow"),
    )
    assert reconciled["gateway"] == {"attempts": 2, "success": 1, "failure": 1}
    assert reconciled["ledger"] == reconciled["gateway"]
    assert reconciled["governance"] == reconciled["gateway"]
    assert reconciled["unknown_cost"]["total"] == (1 if failure == "read_timeout" else 0)
    assert report["service"]["active"] == 0


def test_shadow_stream_failure_never_halts_main_ledger(monkeypatch):
    monkeypatch.setattr(gateway, "transport", gateway.Gateway(4))
    governor = usage_governance.Governor()
    monkeypatch.setattr(usage_governance, "_default_governor", governor)

    @contextmanager
    def limited_stream(method, url, **options):
        yield httpx.Response(
            429,
            json={"detail": "busy"},
            headers={"Retry-After": "60"},
            request=httpx.Request("POST", url),
        )

    monkeypatch.setattr(gateway.httpx, "stream", limited_stream)
    main_client = httpx.Client(
        transport=httpx.MockTransport(
            lambda request: httpx.Response(
                200,
                json={"answer": "main-ok", "usage": {"total_tokens": 1}},
                request=request,
            )
        )
    )
    ledger = Ledger(question="shadow-stream", user="alice", max_attempts=10)
    with ledger_scope(ledger), _budget():
        with usage_governance.category_scope("shadow"):
            with pytest.raises(httpx.HTTPStatusError):
                list(
                    gateway.stream(
                        "qwen",
                        URL,
                        lambda response, usage: iter(()),
                        json={
                            "model": "m",
                            "messages": [{"role": "user", "content": "s"}],
                        },
                    )
                )
        assert ledger.halted_by is None
        # The main path still works after the shadow stream was rate limited.
        body = gateway.post(
            "qwen", URL, client=main_client, json={"model": "m", "documents": ["m"]}
        )
        assert body["answer"] == "main-ok"
        snapshot = ledger.snapshot()
    assert snapshot["counts"]["attempts"] == 2
    assert snapshot["counts"]["success"] == 1 and snapshot["counts"]["failure"] == 1
    stats = gateway.transport.report()["providers"]["qwen"]
    assert stats["attempts"] == 2
    assert stats["completed"] == 1 and stats["failed"] == 1
    report = governor.report()
    assert report["service"]["active"] == 0
    assert report["categories"]["shadow"]["counts"]["failure"] == 1
    assert report["categories"]["cloud"]["counts"]["success"] == 1


def test_unreported_usage_is_listed_separately_from_success(monkeypatch):
    monkeypatch.setattr(gateway, "transport", gateway.Gateway(4))
    governor = usage_governance.Governor()
    monkeypatch.setattr(usage_governance, "_default_governor", governor)
    client = httpx.Client(
        transport=httpx.MockTransport(
            lambda request: httpx.Response(
                200, json={"answer": "ok"}, request=request
            )
        )
    )
    ledger = Ledger(question="unreported", user="alice")
    with ledger_scope(ledger), _budget():
        gateway.post("qwen", URL, client=client, json={"model": "m"})
        snapshot = ledger.snapshot()
        report = governor.report()
    counts = report["categories"]["cloud"]["counts"]
    assert counts["attempts"] == 1 and counts["success"] == 1
    assert counts["unknown_cost"] == 1
    assert counts["unreported_usage"] == 1
    assert counts["no_receipt"] == 0
    reconciled = usage_governance.reconcile_usage(
        gateway.transport.report(), snapshot, report
    )
    assert reconciled["unknown_cost"] == {
        "total": 1,
        "no_receipt": 0,
        "unreported_usage": 1,
    }
    assert gateway.transport.report()["providers"]["qwen"]["usage_unknown"] == 1


def test_admit_rejects_unknown_identity_kind():
    governor = usage_governance.Governor()
    with pytest.raises(ValueError, match="unknown identity kind"):
        governor.admit("cloud", identity=("bogus", "token"))
    assert governor.report()["service"]["active"] == 0