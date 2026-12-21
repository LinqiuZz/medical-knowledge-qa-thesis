"""Issue #37: unified usage admission, isolation, recovery and reconciliation."""

from __future__ import annotations

import json
import os
import re
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from contextlib import contextmanager
from types import SimpleNamespace

import httpx
import pytest
from fastapi.testclient import TestClient

from app import (
    gateway,
    jobs,
    lingshu,
    model_budget,
    qa,
    review,
    usage_governance,
    workflow,
)
from app.jobs import JobSpec, Jobs
from app.main import create_app
from app.model_budget import Ledger, ledger_scope, reconcile
from app.usage_governance import (
    CATEGORIES,
    IDENTITY_CLASSES,
    GovernanceConfig,
    Limits,
    QuotaExceeded,
    governor_scope,
)
from app.models import Question


_RETRY_SECONDS = re.compile(r"请在 (\d+) 秒后重试")


def _retry_seconds(detail: str) -> int:
    matched = _RETRY_SECONDS.search(detail)
    assert matched, detail
    return int(matched.group(1))


def _retry_message_without_seconds(detail: str) -> str:
    return _RETRY_SECONDS.sub("请在 <N> 秒后重试", detail)

URL = "https://example.invalid/models"
NO_KEYS = (
    "NEO4J_URI",
    "JEV_API_KEY",
    "TYPESAFE_API_KEY",
    "WEMM_API_KEY",
    "LINGSHU_API_KEY",
    "QWEN_RERANK_API_KEY",
    "LANGFUSE_PUBLIC_KEY",
    "LANGFUSE_SECRET_KEY",
)


@pytest.fixture(autouse=True)
def _clean_governance(monkeypatch):
    for name in list(os.environ):
        if name.startswith("HEARTQA_USAGE_"):
            monkeypatch.delenv(name, raising=False)
    usage_governance.reset()
    yield
    usage_governance.reset()


def make_config(
    *,
    window_seconds=60.0,
    wait_seconds=0.05,
    max_attempts=24,
    service=None,
    categories=None,
    identities=None,
    profile="balanced",
    enforcing=True,
):
    categories = categories or {}
    identities = identities or {}
    return GovernanceConfig(
        window_seconds=window_seconds,
        wait_seconds=wait_seconds,
        max_attempts_per_request=max_attempts,
        service=service or Limits(100, 10),
        categories={
            name: categories.get(name, Limits(100, 10)) for name in CATEGORIES
        },
        identities={
            name: identities.get(name, Limits(100, 10)) for name in IDENTITY_CLASSES
        },
        profile=profile,
        enforcing=enforcing,
    )


@contextmanager
def budget(
    *,
    ip="203.0.113.10",
    authenticated=False,
    actor=None,
    role="user",
    request_id=None,
    guest_limit=1000,
):
    token = gateway.budget.set(
        gateway.RequestBudget(
            ip=ip,
            guests=gateway.Window(guest_limit),
            authenticated=authenticated,
            actor=actor,
            role=role,
            request_id=request_id,
        )
    )
    try:
        yield
    finally:
        gateway.budget.reset(token)


def use_once(governor, category="cloud", *, wait=True, identity=None, usage=None):
    lease = governor.admit(category, wait=wait, identity=identity)
    try:
        lease.start_attempt()
        lease.complete(
            success=True,
            usage=usage if usage is not None else {"total_tokens": 1},
            unknown_cost=usage is None,
        )
    finally:
        lease.release()


def test_config_fails_closed_conservative_profile_and_restart_semantics(monkeypatch):
    balanced = usage_governance.load_config()
    assert balanced.profile == "balanced" and balanced.enforcing
    assert balanced.service.per_window >= 600
    assert balanced.window_seconds == 60.0
    assert set(balanced.categories) == set(CATEGORIES)
    assert set(balanced.identities) == set(IDENTITY_CLASSES)

    bad = (
        ("HEARTQA_USAGE_PROFILE", "loose"),
        ("HEARTQA_USAGE_GOVERNANCE", "maybe"),
        ("HEARTQA_USAGE_CLOUD_PER_WINDOW", "abc"),
        ("HEARTQA_USAGE_CLOUD_PER_WINDOW", "-1"),
        ("HEARTQA_USAGE_SERVICE_CONCURRENCY", "0"),
        ("HEARTQA_USAGE_MAX_ATTEMPTS", "0"),
        ("HEARTQA_USAGE_WINDOW_SECONDS", "0"),
        ("HEARTQA_USAGE_WAIT_MS", "soon"),
    )
    for name, value in bad:
        monkeypatch.setenv(name, value)
        with pytest.raises(ValueError, match=name):
            usage_governance.load_config()
        monkeypatch.delenv(name)

    monkeypatch.setenv("HEARTQA_USAGE_PROFILE", "conservative")
    conservative = usage_governance.load_config()
    assert conservative.profile == "conservative"
    assert conservative.service.per_window < balanced.service.per_window
    assert conservative.categories["cloud"].per_window < balanced.categories["cloud"].per_window
    assert conservative.categories["shadow"].per_window <= 20

    monkeypatch.setenv("HEARTQA_USAGE_PROFILE", "conservative")
    monkeypatch.setenv("HEARTQA_USAGE_GOVERNANCE", "off")
    legacy = usage_governance.load_config()
    assert legacy.enforcing is False

    monkeypatch.delenv("HEARTQA_USAGE_GOVERNANCE")
    monkeypatch.delenv("HEARTQA_USAGE_PROFILE")
    governor = usage_governance.Governor(make_config())
    lease = governor.admit("cloud", identity=("user", "alice"))
    lease.start_attempt()
    report = governor.report()
    assert report["scope"] == "process"
    assert "workers" in report["boundary"] and "restart" in report["boundary"]
    assert report["service"]["active"] == 1
    assert "alice" not in usage_governance.sanitized_json(report)
    lease.release()

    restarted = usage_governance.Governor(make_config())
    report = restarted.report()
    assert report["counts"]["attempts"] == 0
    assert report["service"]["active"] == 0
    assert report["service"]["window_used"] == 0


def test_two_users_and_guests_are_isolated_and_windows_reset():
    now = [100.0]
    governor = usage_governance.Governor(
        make_config(
            window_seconds=60.0,
            wait_seconds=0.0,
            categories={"cloud": Limits(100, 10)},
            identities={
                "guest": Limits(2, 10),
                "user": Limits(1, 10),
                "admin": Limits(2, 10),
            },
            service=Limits(100, 10),
        ),
        clock=lambda: now[0],
    )
    with governor_scope(governor):
        with budget(ip="203.0.113.1"):
            use_once(governor)
            use_once(governor)
            with pytest.raises(QuotaExceeded) as caught:
                use_once(governor)
            assert caught.value.reason == "guest_quota"
            assert "访客" in caught.value.detail
            assert caught.value.retry_after == 60
            assert int(caught.value.headers["Retry-After"]) == 60

        # A different guest still has their own window; service total is shared.
        with budget(ip="203.0.113.2"):
            use_once(governor)

        with budget(authenticated=True, actor="alice", role="user"):
            use_once(governor)
            with pytest.raises(QuotaExceeded) as caught:
                use_once(governor)
            assert caught.value.reason == "user_quota"
            assert "账号" in caught.value.detail and "60" in caught.value.detail

        with budget(authenticated=True, actor="bob", role="user"):
            use_once(governor)

        with budget(authenticated=True, actor="root", role="admin"):
            use_once(governor)
            use_once(governor)
            with pytest.raises(QuotaExceeded) as caught:
                use_once(governor)
            assert caught.value.reason == "admin_quota"

        report = governor.report()
        assert report["denials"]["guest_quota"] == 1
        assert report["denials"]["user_quota"] == 1
        assert report["denials"]["admin_quota"] == 1
        raw = usage_governance.sanitized_json(report)
        for secret in ("203.0.113.1", "203.0.113.2", "alice", "bob", "root"):
            assert secret not in raw
        assert report["identities"]["user"]["counts"]["attempts"] == 2
        assert report["identities"]["admin"]["counts"]["attempts"] == 2
        assert report["identities"]["guest"]["counts"]["attempts"] == 3

        # Window reset re-admits the original guest and clears the old bucket.
        now[0] = 160.0
        with budget(ip="203.0.113.1"):
            use_once(governor)
        report = governor.report()
        assert report["identities"]["guest"]["window_used"] == 1


def test_service_total_category_caps_wait_deadline_and_cancel_release():
    governor = usage_governance.Governor(
        make_config(
            wait_seconds=0.05,
            categories={"cloud": Limits(3, 1), "shadow": Limits(5, 1)},
            identities={"user": Limits(100, 2), "guest": Limits(100, 2)},
            service=Limits(4, 10),
        )
    )
    with governor_scope(governor):
        with budget(ip="203.0.113.5"):
            use_once(governor)
        with budget(authenticated=True, actor="alice"):
            use_once(governor)
        with budget(authenticated=True, actor="bob"):
            use_once(governor)
        # Category cap is global across identities.
        with budget(authenticated=True, actor="carol"):
            with pytest.raises(QuotaExceeded) as caught:
                use_once(governor)
            assert caught.value.reason == "category_quota"
            assert "云端模型" in caught.value.detail

        # Shadow has its own category cap and does not consume cloud.
        use_once(governor, "shadow")
        report = governor.report()
        assert report["categories"]["cloud"]["counts"]["attempts"] == 3
        assert report["categories"]["shadow"]["counts"]["attempts"] == 1
        assert report["service"]["window_used"] == 4

        # Service total cap blocks a fresh user even when own/category quotas remain.
        with budget(authenticated=True, actor="dave"):
            with pytest.raises(QuotaExceeded) as caught:
                use_once(governor, "shadow")
            assert caught.value.reason == "service_quota"
            assert "总额度" in caught.value.detail and caught.value.retry_after >= 1


def test_concurrency_wait_deadline_and_cancel_release():
    governor = usage_governance.Governor(
        make_config(
            wait_seconds=0.05,
            categories={"shadow": Limits(10, 1)},
            identities={"admin": Limits(100, 2)},
            service=Limits(100, 10),
        )
    )
    with governor_scope(governor):
        holder = governor.admit("shadow", identity=("admin", "holder"))
        holder.start_attempt()
        holder_done = threading.Event()

        def release_holder():
            holder_done.wait(1.0)
            holder.release()

        thread = threading.Thread(target=release_holder)
        thread.start()
        started = time.monotonic()
        with pytest.raises(QuotaExceeded) as caught:
            governor.admit("shadow", wait=True, identity=("admin", "waiter"))
        elapsed = time.monotonic() - started
        assert caught.value.reason == "wait_timeout"
        assert 0.04 <= elapsed < 0.5
        holder_done.set()
        thread.join(2)

        # Cancelling a never-sent reservation refunds the window and slot.
        lease = governor.admit("shadow", identity=("admin", "cancel"))
        before = governor.report()["categories"]["shadow"]["window_used"]
        lease.cancel()
        lease.release()
        after = governor.report()["categories"]["shadow"]["window_used"]
        assert after == before - 1
        assert governor.report()["categories"]["shadow"]["active"] == 0
        assert governor.report()["counts"]["refunded"] >= 1

        # An exception/timeout before a send also releases cleanly.
        lease = governor.admit("shadow", identity=("admin", "timeout"))
        lease.fail(TimeoutError("wait"))
        lease.release()
        assert governor.report()["categories"]["shadow"]["active"] == 0


def test_cancel_after_window_rollover_does_not_refund_new_window():
    now = [100.0]
    governor = usage_governance.Governor(
        make_config(
            window_seconds=60.0,
            wait_seconds=0.0,
            identities={"user": Limits(10, 2)},
        ),
        clock=lambda: now[0],
    )
    stale = governor.admit("cloud", identity=("user", "alice"))
    assert governor.report()["service"]["window_used"] == 1

    # Roll into a fresh window and reserve one unit there.
    now[0] = 161.0
    fresh = governor.admit("cloud", identity=("user", "alice"))
    fresh.start_attempt()
    assert governor.report()["service"]["window_used"] == 1

    # Cancelling the pre-rollover, never-sent lease must not decrement the
    # fresh window's usage or concurrency accounting.
    stale.cancel()
    stale.release()
    report = governor.report()
    assert report["service"]["window_used"] == 1
    assert report["categories"]["cloud"]["window_used"] == 1
    assert report["identities"]["user"]["window_used"] == 1
    assert report["service"]["active"] == 1
    assert report["counts"]["refunded"] == 0
    fresh.release()
    assert governor.report()["service"]["active"] == 0

    # Cancelling an already-expired reservation before any new-window traffic
    # arrives must also avoid counting a phantom refund.
    stale2 = governor.admit("cloud", identity=("user", "alice"))
    now[0] = 222.0
    stale2.cancel()
    stale2.release()
    report = governor.report()
    assert report["service"]["window_used"] == 0
    assert report["service"]["active"] == 0
    assert report["counts"]["refunded"] == 0


@pytest.mark.parametrize("rollover", [False, True])
def test_cross_window_first_attempt_enforces_new_window_and_reconciles_gateway(
    monkeypatch, rollover
):
    """Reproduces PR #52 P1: a reservation from an expired window cannot
    bypass the new window's quota on its first send, while same-window
    reservations still work without double charging."""
    now = [100.0]
    cap = Limits(1, 2)
    governor = usage_governance.Governor(
        make_config(
            window_seconds=60.0,
            wait_seconds=0.0,
            service=cap,
            categories={"cloud": cap},
            identities={"user": cap},
        ),
        clock=lambda: now[0],
    )
    gate = gateway.Gateway(2)
    monkeypatch.setattr(gateway, "transport", gate)
    ready = threading.Event()
    resume = threading.Event()
    calls: list[tuple[str, object]] = []
    retry_afters: list[int] = []
    errors: list[tuple[str, int, str]] = []
    orig_admit = governor.admit

    def paused_first_admit(*args, **kwargs):
        lease = orig_admit(*args, **kwargs)
        if not ready.is_set():
            ready.set()
            assert resume.wait(5.0)
        return lease

    governor.admit = paused_first_admit
    client = httpx.Client(
        transport=httpx.MockTransport(
            lambda request: httpx.Response(
                200,
                json={"answer": "ok", "usage": {"prompt_tokens": 2, "completion_tokens": 1}},
                request=request,
            )
        )
    )
    ledger = Ledger(clock=lambda: now[0], question="cross-window", user="alice")

    def run_attempt(tag: str):
        with (
            governor_scope(governor),
            usage_governance.identity_scope("user", "alice"),
            ledger_scope(ledger),
        ):
            try:
                gateway.post(
                    "lingshu",
                    URL,
                    client=client,
                    json={"model": "m", "tag": tag},
                )
                calls.append((tag, now[0]))
            except QuotaExceeded as exc:
                calls.append((tag, "denied"))
                retry_afters.append(exc.retry_after)
                errors.append((exc.reason, exc.retry_after, exc.scope))

    with ThreadPoolExecutor(max_workers=1) as pool:
        fut = pool.submit(run_attempt, "A")
        assert ready.wait(5.0)
        now[0] = 161.0 if rollover else 101.0
        run_attempt("B")
        resume.set()
        fut.result(timeout=5.0)

    report = governor.report()
    provider = gate.report()["providers"]["lingshu"]
    if rollover:
        assert calls == [("B", 161.0), ("A", "denied")]
        assert retry_afters == [60]
        # Reservation-time and first-send rollover denials share one helper.
        assert errors == [("user_quota", 60, "identity")]
    else:
        assert calls == [("B", "denied"), ("A", 101.0)]
        assert retry_afters == [59]
        assert errors == [("user_quota", 59, "identity")]
    assert provider["attempts"] == 1
    assert provider["completed"] == 1
    assert provider["quota_denied"] == 1
    assert provider["active"] == 0
    assert [
        report["service"]["window_used"],
        report["categories"]["cloud"]["window_used"],
        report["identities"]["user"]["window_used"],
    ] == [1, 1, 1]
    assert report["service"]["active"] == 0
    assert report["categories"]["cloud"]["active"] == 0
    assert report["identities"]["user"]["active"] == 0
    reconciled = usage_governance.reconcile_usage(
        gate.report(), ledger.snapshot(), report
    )
    assert reconciled["gateway"] == {"attempts": 1, "success": 1, "failure": 0}
    assert reconciled["ledger"] == reconciled["gateway"]
    assert reconciled["governance"] == reconciled["gateway"]


def test_cross_window_first_attempt_charges_once_when_new_window_has_capacity():
    now = [100.0]
    cap = Limits(1, 2)
    governor = usage_governance.Governor(
        make_config(
            window_seconds=60.0,
            wait_seconds=0.0,
            service=cap,
            categories={"cloud": cap},
            identities={"user": cap},
        ),
        clock=lambda: now[0],
    )
    lease_a = governor.admit("cloud", identity=("user", "alice"))
    # Roll into a brand-new window with nobody else having sent yet.
    now[0] = 161.0
    assert lease_a.start_attempt() == 1
    lease_a.complete(success=True, usage={"total_tokens": 5})
    lease_a.release()

    report = governor.report()
    assert report["service"]["window_used"] == 1
    assert report["categories"]["cloud"]["window_used"] == 1
    assert report["identities"]["user"]["window_used"] == 1
    assert report["service"]["active"] == 0

    # A second caller in the same fresh window must now be denied.
    now[0] = 162.0
    with pytest.raises(QuotaExceeded) as caught:
        governor.admit("cloud", identity=("user", "alice"))
    assert caught.value.reason == "user_quota"
    assert caught.value.retry_after == 59


def test_cross_window_staggered_buckets_avoid_double_charge_and_partial_deduction():
    # Subcase 1: identity window is still valid while category/service roll over
    # with remaining capacity -> identity must not be double-charged.
    now = [100.0]
    governor = usage_governance.Governor(
        make_config(
            window_seconds=60.0,
            wait_seconds=0.0,
            service=Limits(3, 4),
            categories={"cloud": Limits(3, 4), "shadow": Limits(3, 4)},
            identities={"user": Limits(1, 4)},
        ),
        clock=lambda: now[0],
    )
    # Seed category/service windows at t=100 (until=160) via alice.
    use_once(governor, "cloud", identity=("user", "alice"))
    # Bob admits at t=130 -> bob's identity window is [130, 190), while
    # cloud/service remain [100, 160).
    now[0] = 130.0
    bob_lease = governor.admit("cloud", identity=("user", "bob"))
    # At t=165, cloud & service roll to [165, 225) while bob is still in [130, 190).
    now[0] = 165.0
    assert bob_lease.start_attempt() == 1
    bob_lease.complete(success=True, usage={"total_tokens": 3})
    bob_lease.release()
    report = governor.report()
    assert report["identities"]["user"]["window_used"] == 1  # bob not double-charged
    assert report["categories"]["cloud"]["window_used"] == 1
    assert report["service"]["window_used"] == 1
    assert report["service"]["active"] == 0

    # Subcase 2: identity still valid, category rolled over (has capacity),
    # service rolled over (EXHAUSTED by shadow) -> deny with service_quota,
    # zero partial deduction on category, refund only bob's still-valid identity.
    now[0] = 100.0
    gov2 = usage_governance.Governor(
        make_config(
            window_seconds=60.0,
            wait_seconds=0.0,
            service=Limits(2, 4),
            categories={"cloud": Limits(2, 4), "shadow": Limits(2, 4)},
            identities={"user": Limits(1, 4)},
        ),
        clock=lambda: now[0],
    )
    use_once(gov2, "cloud", identity=("user", "alice"))
    now[0] = 130.0
    bob_lease2 = gov2.admit("cloud", identity=("user", "bob"))
    now[0] = 165.0
    # Exhaust the new service window [165, 225) using shadow (cloud stays 0).
    use_once(gov2, "shadow", identity=("user", "carol"))
    use_once(gov2, "shadow", identity=("user", "dave"))
    with pytest.raises(QuotaExceeded) as caught:
        bob_lease2.start_attempt()
    assert caught.value.reason == "service_quota"
    assert caught.value.retry_after == 60
    bob_lease2.release()
    bob_lease2.release()  # idempotent: no double-refund or negative active
    r2 = gov2.report()
    assert r2["categories"]["cloud"]["window_used"] == 0  # no partial deduction
    assert r2["service"]["window_used"] == 2  # untouched by bob's release
    assert r2["service"]["active"] == 0
    assert r2["categories"]["cloud"]["active"] == 0
    # Bob's still-valid identity reservation in [130, 190) was refunded cleanly.
    bob_key = gov2.identity_key(("user", "bob"))[2]
    assert gov2._identity_windows[bob_key].used == 0

    # Subcase 3: all three rolled over; identity & category have capacity (2)
    # while service is full (1) -> deny with zero partial deduction on identity/category.
    now[0] = 100.0
    gov3 = usage_governance.Governor(
        make_config(
            window_seconds=60.0,
            wait_seconds=0.0,
            service=Limits(1, 4),
            categories={"cloud": Limits(2, 4), "shadow": Limits(2, 4)},
            identities={"user": Limits(2, 4)},
        ),
        clock=lambda: now[0],
    )
    stale3 = gov3.admit("cloud", identity=("user", "alice"))
    now[0] = 165.0
    use_once(gov3, "shadow", identity=("user", "bob"))
    with pytest.raises(QuotaExceeded) as caught:
        stale3.start_attempt()
    assert caught.value.reason == "service_quota"
    assert caught.value.retry_after == 60
    stale3.release()
    r3 = gov3.report()
    alice_key = gov3.identity_key(("user", "alice"))[2]
    assert gov3._identity_windows[alice_key].used == 0
    assert r3["categories"]["cloud"]["window_used"] == 0
    assert r3["service"]["window_used"] == 1
    assert r3["service"]["active"] == 0


def test_cross_window_retry_and_concurrent_rollover_race():
    # Part 1: cross-window retry on an already-started lease.
    now = [100.0]
    governor = usage_governance.Governor(
        make_config(
            window_seconds=60.0,
            wait_seconds=0.0,
            service=Limits(2, 4),
            categories={"cloud": Limits(2, 4), "shadow": Limits(2, 4)},
            identities={"user": Limits(2, 4)},
        ),
        clock=lambda: now[0],
    )
    lease = governor.admit("cloud", identity=("user", "alice"))
    assert lease.start_attempt() == 1
    now[0] = 161.0
    # Second attempt in new window succeeds and charges once.
    assert lease.start_attempt() == 2
    assert governor.report()["service"]["window_used"] == 1
    # Exhaust remaining service slot via shadow, then retry must deny cleanly
    # with zero partial deduction on alice's identity or cloud category.
    use_once(governor, "shadow", identity=("user", "bob"))
    with pytest.raises(QuotaExceeded) as caught:
        lease.start_attempt()
    assert caught.value.reason == "service_quota"
    assert caught.value.retry_after == 60
    lease.release()
    report = governor.report()
    assert report["categories"]["cloud"]["window_used"] == 1
    assert report["service"]["window_used"] == 2
    assert report["service"]["active"] == 0

    # Part 2: concurrent race of multiple pre-rollover leases waking together
    # in a new window with only 1 slot left -> exactly 1 succeeds, others deny.
    now[0] = 100.0
    race_cap = Limits(2, 4)
    race_gov = usage_governance.Governor(
        make_config(
            window_seconds=60.0,
            wait_seconds=0.0,
            service=race_cap,
            categories={"cloud": race_cap},
            identities={"user": race_cap},
        ),
        clock=lambda: now[0],
    )
    stale_leases = [
        race_gov.admit("cloud", identity=("user", "alice")),
        race_gov.admit("cloud", identity=("user", "alice")),
    ]
    now[0] = 161.0
    # Occupy 1 of 2 slots in the fresh window [161, 221).
    use_once(race_gov, "cloud", identity=("user", "alice"))
    barrier = threading.Barrier(2)
    outcomes: list[str] = []
    out_lock = threading.Lock()

    def race_worker(item):
        barrier.wait(timeout=5.0)
        try:
            item.start_attempt()
            item.complete(success=True, usage={"total_tokens": 1})
            with out_lock:
                outcomes.append("sent")
        except QuotaExceeded:
            with out_lock:
                outcomes.append("denied")
        finally:
            item.release()

    with ThreadPoolExecutor(max_workers=2) as pool:
        futs = [pool.submit(race_worker, item) for item in stale_leases]
        for fut in futs:
            fut.result(timeout=5.0)

    assert sorted(outcomes) == ["denied", "sent"]
    race_report = race_gov.report()
    assert race_report["service"]["window_used"] == 2
    assert race_report["categories"]["cloud"]["window_used"] == 2
    assert race_report["identities"]["user"]["window_used"] == 2
    assert race_report["service"]["active"] == 0
    assert race_report["categories"]["cloud"]["active"] == 0
    assert race_report["identities"]["user"]["active"] == 0
    assert race_report["counts"]["attempts"] == 2
    assert race_report["counts"]["denied"] == 1


def test_gateway_ledger_and_sanitized_log_reconcile_with_unknown_cost(monkeypatch):
    monkeypatch.setattr(gateway, "transport", gateway.Gateway(4))
    now = [100.0]
    governor = usage_governance.Governor(
        make_config(
            window_seconds=60.0,
            categories={"cloud": Limits(10, 4)},
            identities={"user": Limits(10, 4)},
            service=Limits(20, 10),
        ),
        clock=lambda: now[0],
    )
    calls = {"n": 0}

    def handler(request):
        calls["n"] += 1
        if calls["n"] == 3:
            raise httpx.ReadTimeout("SECRET-TRANSPORT-MESSAGE", request=request)
        return httpx.Response(
            200,
            json={
                "answer": "ok-SECRET-ANSWER",
                "usage": {
                    "prompt_tokens": 3,
                    "completion_tokens": 2,
                    "total_tokens": 5,
                },
            },
            request=request,
        )

    client = httpx.Client(transport=httpx.MockTransport(handler))
    ledger = Ledger(clock=lambda: now[0], question="SECRET-QUESTION", user="alice")
    with governor_scope(governor), budget(
        authenticated=True,
        actor="alice",
        role="user",
        request_id="req-reconcile",
        guest_limit=100,
    ), ledger_scope(ledger):
        gateway.post("qwen", URL, client=client, json={"model": "m", "documents": ["a"]})
        gateway.post("qwen", URL, client=client, json={"model": "m", "documents": ["b"]})
        with pytest.raises(httpx.ReadTimeout):
            gateway.post(
                "qwen", URL, client=client, json={"model": "m", "documents": ["c"]}
            )
        snapshot = ledger.snapshot()
        governance_report = governor.report()

    assert ledger.halted_by == "no_receipt"
    assert snapshot["counts"]["attempts"] == 3
    assert snapshot["counts"]["success"] == 2
    assert snapshot["counts"]["failure"] == 1
    reconciled = usage_governance.reconcile_usage(
        gateway.transport.report(), snapshot, governance_report
    )
    assert reconciled["gateway"] == {
        "attempts": 3,
        "success": 2,
        "failure": 1,
    }
    assert reconciled["ledger"] == reconciled["gateway"]
    assert reconciled["governance"] == reconciled["gateway"]
    assert reconciled["unknown_cost"] == {
        "total": 1,
        "no_receipt": 1,
        "unreported_usage": 0,
    }
    counts = governance_report["categories"]["cloud"]["counts"]
    assert counts["unknown_cost"] == 1 and counts["no_receipt"] == 1
    assert counts["unreported_usage"] == 0
    raw = usage_governance.sanitized_json(governance_report)
    for secret in (
        "SECRET-QUESTION",
        "SECRET-ANSWER",
        "SECRET-TRANSPORT-MESSAGE",
        "alice",
        "203.0.113",
    ):
        assert secret not in raw
    assert any("identity_hash" in entry for entry in governance_report["log"])
    assert usage_governance.reconcile_usage(
        gateway.transport.report(), snapshot, governance_report
    )["unknown_cost"]["total"] == 1


def test_pre_send_denial_and_slot_timeout_do_not_consume_gateway_attempts(
    monkeypatch,
):
    monkeypatch.setattr(gateway, "transport", gateway.Gateway(1))
    governor = usage_governance.Governor(
        make_config(
            wait_seconds=0.0,
            categories={"cloud": Limits(1, 1)},
            identities={"user": Limits(10, 1)},
            service=Limits(10, 10),
        )
    )
    calls = []

    def handler(request):
        calls.append(request)
        return httpx.Response(200, json={"answer": "ok", "usage": {"total_tokens": 1}})

    client = httpx.Client(transport=httpx.MockTransport(handler))
    with governor_scope(governor), budget(
        authenticated=True, actor="alice", request_id="req-1"
    ):
        assert gateway.post(
            "qwen", URL, client=client, json={"model": "m", "documents": ["a"]}
        )["answer"] == "ok"
        with pytest.raises(QuotaExceeded) as caught:
            gateway.post(
                "qwen", URL, client=client, json={"model": "m", "documents": ["b"]}
            )
        assert caught.value.reason == "category_quota"
        assert len(calls) == 1
        stats = gateway.transport.report()["providers"]["qwen"]
        assert stats["attempts"] == 1 and stats["quota_denied"] == 1
        report = governor.report()
        assert report["categories"]["cloud"]["counts"]["attempts"] == 1
        assert report["categories"]["cloud"]["counts"]["denied"] == 1
        assert report["service"]["active"] == 0


def test_compare_and_compound_use_actual_attempts_and_reconnect_reuses(
    tmp_path, monkeypatch
):
    for name in NO_KEYS:
        monkeypatch.delenv(name, raising=False)
    monkeypatch.setenv("ECG_DB", str(tmp_path / "compare.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    monkeypatch.setenv("HEARTQA_MODEL_LEDGER", "1")
    monkeypatch.setenv("HEARTQA_MODEL_MAX_ATTEMPTS", "4")
    monkeypatch.setenv("HEARTQA_USAGE_CLOUD_PER_WINDOW", "20")
    monkeypatch.setenv("HEARTQA_USAGE_GUEST_PER_WINDOW", "100")
    monkeypatch.setenv("HEARTQA_USAGE_SERVICE_PER_WINDOW", "100")
    monkeypatch.setenv("HEARTQA_GUEST_PER_MINUTE", "100")
    monkeypatch.setattr(gateway, "transport", gateway.Gateway(4))
    usage_governance.reset()

    calls = []

    def handler(request):
        calls.append(request)
        return httpx.Response(
            200,
            json={"answer": "ok", "usage": {"prompt_tokens": 1, "completion_tokens": 1}},
            request=request,
        )

    http_client = httpx.Client(transport=httpx.MockTransport(handler))

    from app.api import questions

    def fake_answer(q, recall, observer=None):
        gateway.post("qwen", URL, client=http_client, json={"model": "m", "documents": [q.mode]})
        return {
            "status": "answered",
            "answer": "ok",
            "claims": [],
            "citations": [],
            "trace": {},
        }

    monkeypatch.setattr(questions, "answer", fake_answer)
    with TestClient(create_app()) as client:
        response = client.post(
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
    assert body["rag"]["trace"]["model_budget"]["counts"]["attempts"] == 1
    assert body["sag"]["trace"]["model_budget"]["counts"]["attempts"] == 2
    governance_report = usage_governance.report()
    assert governance_report["categories"]["cloud"]["counts"]["attempts"] == 2
    assert governance_report["categories"]["cloud"]["counts"]["success"] == 2
    assert len(calls) == 2
    usage_governance.reconcile_usage(
        gateway.transport.report(),
        body["sag"]["trace"]["model_budget"],
        governance_report,
    )

    # Compound question: each real subquestion invocation is counted.
    usage_governance.reset()
    calls.clear()
    monkeypatch.setattr(questions, "answer", workflow.answer)
    monkeypatch.setattr(qa, "assemble", lambda q, parts, start: {
        "status": "answered",
        "answer": "ok",
        "claims": [],
        "citations": [],
        "subanswers": parts,
        "trace": {},
    })

    def fake_one(current, recall, *, reviewer, compound=False):
        gateway.post(
            "qwen",
            URL,
            client=http_client,
            json={"model": "m", "documents": [current.question]},
        )
        return {
            "status": "answered",
            "answer": "ok",
            "claims": [],
            "citations": [],
            "trace": {
                "selected": "rag",
                "generator": "extract",
                "entities": [],
                "decision": {"provider": "local"},
                "paths": [],
                "retrieval_ms": None,
            },
        }

    monkeypatch.setattr(qa, "_answer_one", fake_one)
    with TestClient(create_app()) as client:
        response = client.post(
            "/api/qa",
            json={
                "question": "P波是什么？QRS波群是什么？",
                "decision": "local",
                "generator": "extract",
                "semantic": False,
                "save_history": False,
            },
        )
    assert response.status_code == 200
    assert len(calls) == 2
    report = usage_governance.report()
    assert report["categories"]["cloud"]["counts"]["attempts"] == 2
    assert report["categories"]["cloud"]["counts"]["success"] == 2
    trace_budget = response.json()["trace"]["model_budget"]
    assert trace_budget["counts"]["attempts"] == 2
    assert trace_budget["counts"]["logical"] == 2

    # A reconnect using the same ledger key is served from cache: no new
    # transport attempt and no extra governance charge.
    ledger = Ledger(question="same-question", user="alice")
    with governor_scope(usage_governance.current_governor()), ledger_scope(ledger):
        first = gateway.post(
            "qwen", URL, client=http_client, json={"model": "m", "documents": ["same"]}
        )
        before = usage_governance.report()["categories"]["cloud"]["counts"]["attempts"]
        second = gateway.post(
            "qwen", URL, client=http_client, json={"model": "m", "documents": ["same"]}
        )
        after = usage_governance.report()["categories"]["cloud"]["counts"]["attempts"]
    assert first == second == {"answer": "ok", "usage": {"prompt_tokens": 1, "completion_tokens": 1}}
    assert before == after
    assert ledger.counts["attempts"] == 1 and ledger.counts["reused"] == 1
    assert reconcile(ledger.snapshot()) == ledger.counts


@pytest.mark.parametrize("path", ["/api/qa", "/api/qa/stream"])
def test_normal_and_stream_entries_share_limit_message_and_retry(tmp_path, monkeypatch, path):
    for name in NO_KEYS:
        monkeypatch.delenv(name, raising=False)
    monkeypatch.setenv("ECG_DB", str(tmp_path / (path.strip("/").replace("/", "_") + ".sqlite3")))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    monkeypatch.setenv("JEV_API_KEY", "dummy")
    monkeypatch.setenv("HEARTQA_GUEST_PER_MINUTE", "100")
    monkeypatch.setenv("HEARTQA_USAGE_CLOUD_PER_WINDOW", "1")
    monkeypatch.setenv("HEARTQA_USAGE_GUEST_PER_WINDOW", "100")
    monkeypatch.setenv("HEARTQA_USAGE_SERVICE_PER_WINDOW", "100")
    monkeypatch.setenv("HEARTQA_GUEST_PER_MINUTE", "100")
    monkeypatch.setattr(gateway, "transport", gateway.Gateway(2))

    def offline(url, **kwargs):
        return httpx.Response(503, request=httpx.Request("POST", url))

    monkeypatch.setattr(httpx, "post", offline)
    payload = {
        "question": "P波是什么？",
        "generator": "extract",
        "semantic": False,
        "decision": "jev",
        "save_history": False,
    }

    usage_governance.reset()
    with TestClient(create_app()) as client:
        first = client.post("/api/qa", json=payload)
        assert first.status_code == 200
        denied_normal = client.post("/api/qa", json=payload)
        assert denied_normal.status_code == 429
        detail = denied_normal.json()["detail"]
        normal_retry = int(denied_normal.headers["Retry-After"])

        usage_governance.reset()
        assert client.post("/api/qa", json=payload).status_code == 200
        denied_stream = client.post("/api/qa/stream", json=payload)
        assert denied_stream.status_code == 200
        events = [
            json.loads(line.removeprefix("data: "))
            for line in denied_stream.iter_lines()
            if line
        ]
        error = events[-1]
        assert error["type"] == "error" and error["status"] == 429
        assert _retry_message_without_seconds(error["detail"]) == _retry_message_without_seconds(detail)
        assert abs(int(error["retry_after"]) - normal_retry) <= 2
        assert int(error["retry_after"]) == _retry_seconds(error["detail"])
    assert "额度" in detail and normal_retry >= 1
    assert _retry_seconds(detail) == normal_retry


def test_shadow_quota_failure_does_not_change_main_answer(tmp_path, monkeypatch):
    for name in NO_KEYS:
        monkeypatch.delenv(name, raising=False)
    monkeypatch.setenv("ECG_DB", str(tmp_path / "shadow.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    monkeypatch.setenv("JEV_API_KEY", "dummy")
    monkeypatch.setenv("HEARTQA_GUEST_PER_MINUTE", "100")
    monkeypatch.setattr(gateway, "transport", gateway.Gateway(2))

    def offline(url, **kwargs):
        return httpx.Response(503, request=httpx.Request("POST", url))

    monkeypatch.setattr(httpx, "post", offline)
    payload = {
        "question": "P波是什么？",
        "generator": "extract",
        "semantic": False,
        "decision": "jev",
        "save_history": False,
    }
    usage_governance.reset()
    with TestClient(create_app()) as client:
        baseline = client.post("/api/qa", json=payload).json()

        monkeypatch.setenv("HEARTQA_USAGE_SHADOW_PER_WINDOW", "0")
        usage_governance.reset()
        monkeypatch.setenv("HEARTQA_JEV_PLANNING", "shadow")
        monkeypatch.setenv("HEARTQA_JEV_EVIDENCE", "shadow")
        shadowed = client.post("/api/qa", json=payload).json()

    formal = ("status", "answer", "claims", "citations")
    assert {k: shadowed[k] for k in formal} == {k: baseline[k] for k in formal}
    assert shadowed["trace"]["semantic_planning"]["status"] == "fallback"
    assert shadowed["trace"]["semantic_planning"]["reason"] == "budget"
    assert shadowed["trace"]["semantic_evidence"]["action"] == "keep"
    assert shadowed["trace"]["semantic_evidence"]["status"] in {"budget", "skipped"}
    report = usage_governance.report()
    assert report["categories"]["shadow"]["counts"]["attempts"] == 0
    assert report["categories"]["shadow"]["counts"]["denied"] >= 1
    assert report["denials"].get("category_quota", 0) > 0


def test_dsh_local_generation_and_background_index_are_separate_categories(monkeypatch):
    governor = usage_governance.Governor(
        make_config(
            wait_seconds=0.0,
            categories={
                "dsh": Limits(0, 1),
                "local_generation": Limits(0, 1),
                "background_index": Limits(2, 1),
                "cloud": Limits(10, 1),
            },
            identities={
                "user": Limits(10, 2),
                "background": Limits(10, 1),
            },
            service=Limits(10, 10),
        )
    )
    card = {"id": "c.1", "summary": "P波是心房除极产生的波。"}
    invoked = []

    def forbidden_invoke(*args):
        invoked.append(1)
        return '{"accepted":[1]}'

    with governor_scope(governor), budget(authenticated=True, actor="alice"):
        reviewer = review.EvidenceReview("dsh", "model", forbidden_invoke)
        selected, trace = reviewer.select("P波是什么？", None, [card])
        assert selected == [] and trace["error_type"] == "QuotaExceeded"
        assert invoked == []

        monkeypatch.setattr(qa.httpx, "post", lambda *a, **kw: pytest.fail("ollama sent"))
        with pytest.raises(QuotaExceeded) as caught:
            qa.local_generate("P波是什么？", [card])
        assert caught.value.reason == "category_quota"

    report = governor.report()
    assert report["categories"]["dsh"]["counts"]["denied"] == 1
    assert report["categories"]["local_generation"]["counts"]["denied"] == 1
    assert report["categories"]["dsh"]["counts"]["attempts"] == 0
    assert report["categories"]["local_generation"]["counts"]["attempts"] == 0

    # Background index jobs run with background identity/category even inside
    # the maintenance worker; embedding calls are counted under that category.
    monkeypatch.setattr(jobs.embeddings, "enabled", lambda: True)
    calls = []
    client = httpx.Client(
        transport=httpx.MockTransport(
            lambda request: (
                calls.append(request)
                or httpx.Response(
                    200,
                    json={"answer": "ok", "usage": {"total_tokens": 1}},
                    request=request,
                )
            )
        )
    )

    def fake_build(reading=False, workers=1):
        gateway.post(
            "qwen",
            URL,
            client=client,
            json={"model": "m", "documents": ["index", reading]},
        )

    monkeypatch.setattr(jobs.vector_index, "build", fake_build)
    service = Jobs(SimpleNamespace(driver=False))
    try:
        with governor_scope(governor):
            result = service._execute(JobSpec(kind="vectors"), "editor")
    finally:
        service.close()
    assert result == {"indexes": ["knowledge", "textbooks"]}
    assert len(calls) == 2
    report = governor.report()
    assert report["categories"]["background_index"]["counts"]["attempts"] == 2
    assert report["categories"]["background_index"]["counts"]["success"] == 2
    assert report["categories"]["cloud"]["counts"]["attempts"] == 0
    assert report["identities"]["background"]["counts"]["attempts"] == 2


def test_stream_disconnect_releases_slot_and_incomplete_stream_lists_no_receipt(
    monkeypatch,
):
    monkeypatch.setattr(gateway, "transport", gateway.Gateway(1))
    now = [100.0]
    governor = usage_governance.Governor(
        make_config(
            wait_seconds=0.0,
            categories={"cloud": Limits(10, 1)},
            identities={"user": Limits(10, 1)},
            service=Limits(10, 10),
        ),
        clock=lambda: now[0],
    )
    body = {
        "model": "Lingshu-32B",
        "stream": True,
        "messages": [{"role": "user", "content": "raw"}],
    }

    @contextmanager
    def normal_stream(method, url, **options):
        frames = [
            "data: " + json.dumps({"choices": [{"delta": {"content": "你"}}]}, ensure_ascii=False) + "\n\n",
            "data: " + json.dumps({"choices": [{"delta": {"content": "好"}, "finish_reason": "stop"}]}, ensure_ascii=False) + "\n\n",
            "data: [DONE]\n\n",
        ]
        yield httpx.Response(
            200,
            content="".join(frames).encode(),
            request=httpx.Request("POST", url),
        )

    monkeypatch.setattr(gateway.httpx, "stream", normal_stream)
    ledger = Ledger(question="q1", user="alice")
    with governor_scope(governor), budget(
        authenticated=True, actor="alice", request_id="req-stream"
    ), ledger_scope(ledger):
        stream = gateway.stream("lingshu", URL, lingshu._decode, json=body)
        assert next(stream) == "你"
        stream.close()
    report = governor.report()
    assert report["categories"]["cloud"]["active"] == 0
    assert report["counts"]["disconnected"] == 1
    assert report["counts"]["attempts"] == 1
    assert report["counts"]["failure"] == 1
    assert gateway.transport.report()["providers"]["lingshu"]["active"] == 0

    # A fresh stream can use the released concurrency slot, then an incomplete
    # stream (sent but no receipt) is listed in unknown_cost/no_receipt.
    @contextmanager
    def incomplete_stream(method, url, **options):
        yield httpx.Response(
            200,
            content=b'data: {"choices": [{"delta": {"content": "P"}}]}\n\n',
            request=httpx.Request("POST", url),
        )

    monkeypatch.setattr(gateway.httpx, "stream", incomplete_stream)
    ledger = Ledger(question="q2", user="alice")
    with governor_scope(governor), budget(
        authenticated=True, actor="alice", request_id="req-stream-2"
    ), ledger_scope(ledger):
        with pytest.raises(gateway.StreamIncomplete):
            list(gateway.stream("lingshu", URL, lingshu._decode, json=body))
        snap = ledger.snapshot()
        report = governor.report()
    assert snap["counts"]["failure"] == 1 and snap["counts"]["success"] == 0
    assert report["categories"]["cloud"]["counts"]["no_receipt"] == 1
    assert report["categories"]["cloud"]["counts"]["unknown_cost"] == 1
    assert report["categories"]["cloud"]["counts"]["success"] == 0
    assert report["categories"]["cloud"]["active"] == 0
    assert reconcile(snap) == snap["counts"]


@pytest.mark.parametrize("generator", ["ollama", "lora"])
def test_local_generation_quota_reaches_qa_transports(tmp_path, monkeypatch, generator):
    from app import lora

    for name in NO_KEYS:
        monkeypatch.delenv(name, raising=False)
    monkeypatch.setenv("ECG_DB", str(tmp_path / "local-quota.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    monkeypatch.setenv("HEARTQA_USAGE_GOVERNANCE", "on")
    monkeypatch.setenv("HEARTQA_USAGE_LOCAL_GENERATION_PER_WINDOW", "0")

    def forbidden(*args, **kwargs):
        pytest.fail("denied local generation reached the model")

    monkeypatch.setattr(qa.httpx, "post", forbidden)
    monkeypatch.setattr(lora, "load", forbidden)
    monkeypatch.setattr(usage_governance, "_default_governor", usage_governance.Governor())
    payload = {
        "question": "P波是什么？",
        "generator": generator,
        "mode": "rag",
        "decision": "local",
        "semantic": False,
        "save_history": False,
    }
    with TestClient(create_app()) as client:
        plain = client.post("/api/qa", json=payload)
        stream = client.post("/api/qa/stream", json=payload)
        compare = client.post("/api/qa/compare", json=payload)

    assert plain.status_code == compare.status_code == 429
    assert stream.status_code == 200
    plain_detail = plain.json()["detail"]
    compare_detail = compare.json()["detail"]
    plain_retry = int(plain.headers["Retry-After"])
    compare_retry = int(compare.headers["Retry-After"])
    assert plain_retry >= 1 and compare_retry >= 1
    # The whole second in the detail is a countdown; two requests that cross a
    # second boundary legitimately differ by one. Compare the stable wording
    # and allow only a small countdown drift (this was observed on CI: 61 vs 60).
    assert _retry_message_without_seconds(compare_detail) == _retry_message_without_seconds(plain_detail)
    assert abs(compare_retry - plain_retry) <= 2
    assert compare_retry == _retry_seconds(compare_detail)
    assert plain_retry == _retry_seconds(plain_detail)
    events = [
        json.loads(line.removeprefix("data: "))
        for line in stream.text.splitlines()
        if line.startswith("data: ")
    ]
    assert [event["type"] for event in events] == ["stage", "error"]
    assert events[-1]["status"] == 429
    stream_retry = int(events[-1]["retry_after"])
    assert stream_retry >= 1
    assert _retry_message_without_seconds(events[-1]["detail"]) == _retry_message_without_seconds(plain_detail)
    assert stream_retry == _retry_seconds(events[-1]["detail"])
    assert abs(stream_retry - plain_retry) <= 2
    counts = usage_governance.report()["categories"]["local_generation"]["counts"]
    assert counts["denied"] == 3 and counts["attempts"] == 0


def test_guest_unsent_refunds_only_its_legacy_window():
    governor = usage_governance.Governor(make_config())
    with budget(guest_limit=1):
        scope = gateway.budget.get()
        now = [0.0]
        scope.guests.clock = lambda: now[0]
        governor.admit().release()
        pending = governor.admit()
        now[0] = 61.0
        use_once(governor)
        pending.release()
        with pytest.raises(QuotaExceeded):
            use_once(governor)


def test_full_identity_table_keeps_live_quota_until_expiry():
    now = [10.0]
    governor = usage_governance.Governor(
        make_config(identities={"user": Limits(1, 10)}), clock=lambda: now[0]
    )
    use_once(governor, identity=("user", "first"))
    for i in range(8191):
        governor._identity_windows[str(i)] = usage_governance._WindowState(until=70, used=1)
    with pytest.raises(QuotaExceeded):
        use_once(governor, identity=("user", "new"))
    with pytest.raises(QuotaExceeded):
        use_once(governor, identity=("user", "first"))
    now[0] = 71
    use_once(governor, identity=("user", "new"))
    assert len(governor._identity_windows) <= 8192


def test_unbound_retrieval_experiment_uses_shared_experiment_quota():
    from app.retrieval import experiment

    governor = usage_governance.Governor(
        make_config(identities={"experiment": Limits(1, 10)})
    )
    token = experiment.set(object())
    try:
        use_once(governor)
        with pytest.raises(QuotaExceeded) as denied:
            use_once(governor)
        assert denied.value.reason == "experiment_quota"
        with budget():
            assert governor.identity_key()[0] == "guest"
    finally:
        experiment.reset(token)


def test_reconnect_key_blocks_second_http_model_send(monkeypatch, tmp_path):
    for name in NO_KEYS:
        monkeypatch.delenv(name, raising=False)
    monkeypatch.setenv("ECG_DB", str(tmp_path / "reconnect.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    monkeypatch.setenv("JEV_API_KEY", "dummy")
    monkeypatch.setattr(gateway, "transport", gateway.Gateway(2))
    sent = []

    def offline(url, **kwargs):
        sent.append(url)
        return httpx.Response(503, request=httpx.Request("POST", url))

    monkeypatch.setattr(httpx, "post", offline)
    payload = dict(question="P波是什么？", generator="extract", semantic=False,
                   decision="jev", save_history=False)
    headers = {"Idempotency-Key": "client-attempt-1"}
    with TestClient(create_app()) as client:
        response = client.post("/api/qa/stream", json=payload, headers=headers)
        assert response.status_code == 200 and sent
        count = len(sent)
        for path in ("/api/qa/stream", "/api/qa", "/api/qa/compare"):
            assert client.post(path, json=payload, headers=headers).status_code == 409
        assert len(sent) == count
        headers["Idempotency-Key"] = "client-attempt-2"
        assert client.post("/api/qa", json=payload, headers=headers).status_code == 200
        assert len(sent) > count


def test_request_keys_keep_active_entries_and_expire_after_completion():
    from app.api.questions import RequestKeys
    from fastapi import HTTPException

    now = [0]
    keys = RequestKeys(clock=lambda: now[0], capacity=1)
    keys.begin("a")
    now[0] = 600
    with pytest.raises(HTTPException) as duplicate:
        keys.begin("a")
    assert duplicate.value.status_code == 409
    keys.finish("a")
    now[0] = 899
    with pytest.raises(HTTPException) as full:
        keys.begin("b")
    assert full.value.status_code == 429
    now[0] = 900
    keys.begin("a")


def test_trial_post_enforces_experiment_quota_and_reconciles_counts(monkeypatch):
    """The real offline Trial transport must pass through the governed gateway."""
    from app.retrieval import experiment
    from benchmarks.strategies import Trial

    monkeypatch.setenv("HEARTQA_USAGE_EXPERIMENT_PER_WINDOW", "1")
    monkeypatch.setattr(gateway, "transport", gateway.Gateway(4))
    usage_governance.reset()
    sent = []

    def handler(request):
        sent.append(request)
        return httpx.Response(
            200,
            json={
                "data": [{"index": 0, "embedding": [1.0]}],
                "usage": {"total_tokens": 3},
            },
            request=request,
        )

    trial = Trial("wemm")
    trial.client = httpx.Client(transport=httpx.MockTransport(handler))
    ledger = Ledger(question="experiment-quota", user="alice")
    token = experiment.set(trial)
    try:
        with ledger_scope(ledger):
            body = trial.post(
                "wemm", URL, "key", {"model": "m", "input": ["first"]}
            )
            with pytest.raises(QuotaExceeded) as denied:
                trial.post(
                    "wemm", URL, "key", {"model": "m", "input": ["second"]}
                )
    finally:
        experiment.reset(token)
    assert body["data"][0]["embedding"] == [1.0]
    assert denied.value.reason == "experiment_quota"
    assert sent and len(sent) == 1
    assert trial.calls["wemm"] == 1 and trial.retries == 0
    report = usage_governance.report()
    experiment_counts = report["identities"]["experiment"]["counts"]
    assert experiment_counts["admitted"] == 1
    assert experiment_counts["attempts"] == 1
    assert experiment_counts["success"] == 1
    assert experiment_counts["denied"] == 1
    assert report["categories"]["cloud"]["counts"]["attempts"] == 1
    assert report["categories"]["cloud"]["counts"]["denied"] == 1
    reconciled = usage_governance.reconcile_usage(
        gateway.transport.report(), ledger.snapshot(), report, providers={"wemm"}
    )
    assert reconciled["gateway"] == {"attempts": 1, "success": 1, "failure": 0}
    assert reconciled["ledger"] == reconciled["gateway"]
    assert reconciled["governance"] == reconciled["gateway"]


def test_trial_post_binds_experiment_identity_without_runner_context(monkeypatch):
    """model_comparison.generate posts after evaluate() reset the experiment token."""
    from app.retrieval import experiment
    from benchmarks.strategies import Trial

    monkeypatch.setenv("HEARTQA_USAGE_EXPERIMENT_PER_WINDOW", "0")
    monkeypatch.setattr(gateway, "transport", gateway.Gateway(4))
    usage_governance.reset()
    sent = []

    def handler(request):
        sent.append(request)
        return httpx.Response(200, json={"data": []}, request=request)

    assert experiment.get() is None
    trial = Trial("wemm")
    trial.client = httpx.Client(transport=httpx.MockTransport(handler))
    with pytest.raises(QuotaExceeded) as denied:
        trial.post("wemm", URL, "key", {"model": "m", "input": ["standalone"]})
    assert denied.value.reason == "experiment_quota"
    assert sent == [] and trial.calls["wemm"] == 0
    report = usage_governance.report()
    experiment_counts = report["identities"]["experiment"]["counts"]
    assert experiment_counts.get("denied") == 1
    assert experiment_counts.get("attempts", 0) == 0
    assert report["categories"]["cloud"]["counts"].get("denied") == 1


def test_trial_post_keeps_transient_retry_and_counts_each_attempt(monkeypatch):
    from app.retrieval import experiment
    from benchmarks.strategies import Trial

    monkeypatch.setenv("HEARTQA_USAGE_EXPERIMENT_PER_WINDOW", "10")
    monkeypatch.setattr(gateway, "transport", gateway.Gateway(4))
    usage_governance.reset()
    codes = iter([503, 200])
    sent = []

    def handler(request):
        sent.append(request)
        code = next(codes)
        if code == 503:
            return httpx.Response(503, json={"detail": "busy"}, request=request)
        return httpx.Response(
            200,
            json={
                "data": [{"index": 0, "embedding": [1.0]}],
                "usage": {"total_tokens": 2},
            },
            request=request,
        )

    trial = Trial("wemm")
    trial.client = httpx.Client(transport=httpx.MockTransport(handler))
    token = experiment.set(trial)
    try:
        body = trial.post("wemm", URL, "key", {"model": "m", "input": ["retry"]})
    finally:
        experiment.reset(token)
    assert body["data"][0]["embedding"] == [1.0]
    assert len(sent) == 2
    assert trial.calls["wemm"] == 2
    assert trial.retries == 1 and trial.failures == 1
    report = usage_governance.report()
    experiment_counts = report["identities"]["experiment"]["counts"]
    assert experiment_counts["attempts"] == 2
    assert experiment_counts["success"] == 1
    assert experiment_counts["failure"] == 1
    stats = gateway.transport.report()["providers"]["wemm"]
    assert stats["attempts"] == 2
    assert stats["completed"] == 1 and stats["failed"] == 1


def test_reconcile_usage_sums_selected_categories_for_mixed_ledger(monkeypatch):
    monkeypatch.setattr(gateway, "transport", gateway.Gateway(4))
    now = [0.0]
    governor = usage_governance.Governor(
        make_config(
            categories={"cloud": Limits(10, 4), "shadow": Limits(10, 4)},
            identities={"user": Limits(10, 4)},
        ),
        clock=lambda: now[0],
    )
    ledger = Ledger(clock=lambda: now[0], question="mixed", user="alice")
    calls = []

    def handler(request):
        calls.append(request)
        return httpx.Response(
            200,
            json={"answer": "ok", "usage": {"total_tokens": 1}},
            request=request,
        )

    client = httpx.Client(transport=httpx.MockTransport(handler))
    with (
        governor_scope(governor),
        ledger_scope(ledger),
        budget(authenticated=True, actor="alice", request_id="req-mixed"),
    ):
        gateway.post("qwen", URL, client=client, json={"model": "m", "documents": ["cloud"]})
        with usage_governance.category_scope("shadow"):
            gateway.post(
                "qwen", URL, client=client, json={"model": "m", "documents": ["shadow"]}
            )
    report = governor.report()
    gateway_report = gateway.transport.report()
    ledger_snapshot = ledger.snapshot()
    assert len(calls) == 2
    assert report["categories"]["cloud"]["counts"]["attempts"] == 1
    assert report["categories"]["shadow"]["counts"]["attempts"] == 1
    # A single category can no longer explain a mixed-category ledger.
    for name in ("cloud", "shadow"):
        with pytest.raises(ValueError, match="attempts"):
            usage_governance.reconcile_usage(
                gateway_report, ledger_snapshot, report, category=name
            )
    reconciled = usage_governance.reconcile_usage(
        gateway_report, ledger_snapshot, report, category=("cloud", "shadow")
    )
    assert reconciled["gateway"] == {"attempts": 2, "success": 2, "failure": 0}
    assert reconciled["ledger"] == reconciled["gateway"]
    assert reconciled["governance"] == reconciled["gateway"]
    assert reconciled["categories"] == ["cloud", "shadow"]
    assert reconciled["by_category"]["cloud"]["attempts"] == 1
    assert reconciled["by_category"]["shadow"]["attempts"] == 1
    assert reconciled["by_category"]["cloud"]["success"] == 1
    assert reconciled["by_category"]["shadow"]["success"] == 1
    with pytest.raises(ValueError, match="unknown"):
        usage_governance.reconcile_usage(
            gateway_report, ledger_snapshot, report, category=("cloud", "bogus")
        )
    with pytest.raises(ValueError, match="at least one"):
        usage_governance.reconcile_usage(
            gateway_report, ledger_snapshot, report, category=()
        )
