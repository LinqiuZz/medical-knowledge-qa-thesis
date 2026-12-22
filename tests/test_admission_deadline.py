"""Deadline can expire while cross-request governance waits for a lease."""
import httpx
import pytest

from app import gateway, model_budget, usage_governance


@pytest.mark.parametrize("streaming", [False, True])
def test_deadline_after_admit_refunds_unsent_lease(monkeypatch, streaming):
    now = [0.0]
    governor = usage_governance.reset()
    original = governor.admit

    def delayed(*args, **kwargs):
        lease = original(*args, **kwargs)
        now[0] = 2.0
        return lease

    def forbidden(*args, **kwargs):
        pytest.fail("sent after admission deadline")

    monkeypatch.setattr(governor, "admit", delayed)
    monkeypatch.setattr(httpx, "post", forbidden)
    monkeypatch.setattr(httpx, "stream", forbidden)
    monkeypatch.setattr(gateway, "transport", gateway.Gateway(1))
    ledger = model_budget.Ledger(deadline=1, clock=lambda: now[0])
    with model_budget.ledger_scope(ledger), pytest.raises(model_budget.ModelCallStopped, match="deadline_exceeded"):
        if streaming:
            list(gateway.stream("lingshu", "https://unit.invalid/", forbidden, json={}))
        else:
            gateway.post("qwen", "https://unit.invalid/", json={})
    report = governor.report()
    assert report["counts"]["admitted"] == report["counts"]["refunded"] == 1
    assert report["counts"]["attempts"] == ledger.counts["attempts"] == 0
    assert report["service"]["active"] == report["service"]["window_used"] == 0
    assert ledger.snapshot()["stop_counts"] == {"deadline_exceeded": 1}
