"""Cross-request usage governance for hosted, optional and background work.

The question-scoped ``model_budget.Ledger`` accounts one answer.  This module
adds the process-wide admission layer around it: per-identity (guest, user,
admin, background, experiment), per-category (background_index, dsh,
local_generation, cloud, shadow) and service-total time windows, concurrency
slots, per-request attempt ceilings and bounded waiting.

State is intentionally in-memory and process-local.  Multiple worker
processes do not share counters; a restart clears windows and releases any
in-flight slots.  Use ``HEARTQA_USAGE_PROFILE=conservative`` (or explicitly
lower the per-process limits) when running multiple workers.  Invalid
configuration fails closed instead of silently relaxing a limit.

The public report and receipts never retain raw user names, IP addresses,
questions, prompts, answers, candidate text, credentials or exception
messages: identity keys are one-way digests and errors are recorded by type
or stable reason only.
"""

from __future__ import annotations

import asyncio
import hashlib
import json
import math
import os
import secrets
import threading
import time
import uuid
from collections.abc import Callable, Iterator, Mapping
from contextlib import contextmanager
from contextvars import ContextVar
from dataclasses import dataclass
from typing import Any

import httpx
from fastapi import HTTPException

CATEGORIES = ("background_index", "dsh", "local_generation", "cloud", "shadow")
CATEGORY_LABELS = {
    "background_index": "后台索引",
    "dsh": "证据复核",
    "local_generation": "本地生成",
    "cloud": "云端模型",
    "shadow": "影子实验",
}
IDENTITY_CLASSES = ("guest", "user", "admin", "background", "experiment")
PROFILES = ("balanced", "conservative")
LOG_LIMIT = 1024

COUNTERS = (
    "admitted",
    "attempts",
    "success",
    "failure",
    "unknown_cost",
    "no_receipt",
    "unreported_usage",
    "cancelled",
    "disconnected",
    "timeout",
    "refunded",
    "denied",
)


def _counters() -> dict[str, int]:
    return dict.fromkeys(COUNTERS, 0)


@dataclass(frozen=True)
class Limits:
    per_window: int
    concurrency: int


@dataclass(frozen=True)
class GovernanceConfig:
    window_seconds: float
    wait_seconds: float
    max_attempts_per_request: int
    service: Limits
    categories: dict[str, Limits]
    identities: dict[str, Limits]
    profile: str = "balanced"
    enforcing: bool = True


def _env_raw(name: str) -> str | None:
    value = os.getenv(name)
    if value is None or not value.strip():
        return None
    return value.strip()


def _env_int(name: str, default: int, *, minimum: int = 0, maximum: int = 10**9) -> int:
    raw = _env_raw(name)
    if raw is None:
        return default
    try:
        value = int(raw)
    except ValueError:
        raise ValueError(f"{name} must be an integer") from None
    if not minimum <= value <= maximum:
        raise ValueError(f"{name} out of range")
    return value


def _env_float(
    name: str, default: float, *, minimum: float = 0.0, maximum: float = 3600.0
) -> float:
    raw = _env_raw(name)
    if raw is None:
        return default
    try:
        value = float(raw)
    except ValueError:
        raise ValueError(f"{name} must be a number") from None
    if not math.isfinite(value) or not minimum <= value <= maximum:
        raise ValueError(f"{name} out of range")
    return value


# Conservative defaults are intentionally tight and safe for fallback.
_PROFILE_DEFAULTS: dict[str, dict[str, int]] = {
    "balanced": {
        "service_per": 1200,
        "service_conc": 16,
        "cloud_per": 600,
        "cloud_conc": 8,
        "dsh_per": 60,
        "dsh_conc": 1,
        "local_per": 120,
        "local_conc": 2,
        "shadow_per": 120,
        "shadow_conc": 2,
        "index_per": 60,
        "index_conc": 1,
        "guest_per": 60,
        "guest_conc": 2,
        "user_per": 300,
        "user_conc": 4,
        "admin_per": 600,
        "admin_conc": 6,
        "background_per": 60,
        "background_conc": 1,
        "experiment_per": 120,
        "experiment_conc": 2,
    },
    "conservative": {
        "service_per": 120,
        "service_conc": 4,
        "cloud_per": 60,
        "cloud_conc": 2,
        "dsh_per": 12,
        "dsh_conc": 1,
        "local_per": 24,
        "local_conc": 1,
        "shadow_per": 20,
        "shadow_conc": 1,
        "index_per": 10,
        "index_conc": 1,
        "guest_per": 20,
        "guest_conc": 1,
        "user_per": 60,
        "user_conc": 2,
        "admin_per": 120,
        "admin_conc": 3,
        "background_per": 10,
        "background_conc": 1,
        "experiment_per": 30,
        "experiment_conc": 1,
    },
}


def load_config() -> GovernanceConfig:
    """Read and fail-closed validate configuration from ``HEARTQA_USAGE_*``."""
    mode = (_env_raw("HEARTQA_USAGE_GOVERNANCE") or "on").lower()
    if mode not in {"on", "off"}:
        raise ValueError("HEARTQA_USAGE_GOVERNANCE must be on or off")
    profile = (_env_raw("HEARTQA_USAGE_PROFILE") or "balanced").lower()
    if profile not in PROFILES:
        raise ValueError("HEARTQA_USAGE_PROFILE must be balanced or conservative")
    base = _PROFILE_DEFAULTS[profile]
    window_seconds = _env_float(
        "HEARTQA_USAGE_WINDOW_SECONDS", 60.0, minimum=1.0, maximum=3600.0
    )
    wait_ms = _env_int(
        "HEARTQA_USAGE_WAIT_MS",
        1000 if profile == "balanced" else 250,
        maximum=600_000,
    )
    max_attempts = _env_int(
        "HEARTQA_USAGE_MAX_ATTEMPTS",
        24 if profile == "balanced" else 8,
        minimum=1,
        maximum=10_000,
    )

    def limit(prefix: str, key: str) -> Limits:
        per = _env_int(
            f"HEARTQA_USAGE_{prefix}_PER_WINDOW", base[key + "_per"], maximum=10_000_000
        )
        conc = _env_int(
            f"HEARTQA_USAGE_{prefix}_CONCURRENCY",
            base[key + "_conc"],
            minimum=1,
            maximum=1024,
        )
        return Limits(per, conc)

    category_prefix = {
        "background_index": "BACKGROUND_INDEX",
        "dsh": "DSH",
        "local_generation": "LOCAL_GENERATION",
        "cloud": "CLOUD",
        "shadow": "SHADOW",
    }
    category_keys = {
        "background_index": "index",
        "dsh": "dsh",
        "local_generation": "local",
        "cloud": "cloud",
        "shadow": "shadow",
    }
    identity_prefix = {
        "guest": "GUEST",
        "user": "USER",
        "admin": "ADMIN",
        "background": "BACKGROUND",
        "experiment": "EXPERIMENT",
    }
    return GovernanceConfig(
        window_seconds=window_seconds,
        wait_seconds=wait_ms / 1000.0,
        max_attempts_per_request=max_attempts,
        service=limit("SERVICE", "service"),
        categories={
            name: limit(category_prefix[name], category_keys[name])
            for name in CATEGORIES
        },
        identities={
            name: limit(identity_prefix[name], name) for name in IDENTITY_CLASSES
        },
        profile=profile,
        enforcing=mode == "on",
    )


class QuotaExceeded(HTTPException):
    """A 429 response with a user-readable Chinese message and Retry-After."""

    def __init__(
        self,
        reason: str,
        message: str,
        retry_after: float,
        *,
        category: str | None = None,
        scope: str | None = None,
    ):
        seconds = max(1, int(math.ceil(retry_after)))
        super().__init__(
            status_code=429,
            detail=message,
            headers={"Retry-After": str(seconds)},
        )
        self.reason = reason
        self.retry_after = seconds
        self.category = category
        self.scope = scope


def _message(reason: str, seconds: int, category: str | None = None) -> str:
    label = CATEGORY_LABELS.get(category or "", category or "")
    if reason == "guest_quota":
        return "访客模型额度暂时用完，请稍后重试或登录。"
    if reason in {"user_quota", "admin_quota"}:
        return f"当前账号的模型调用额度已用完，请在 {seconds} 秒后重试。"
    if reason == "background_quota":
        return f"后台索引任务额度已用完，请在 {seconds} 秒后重试。"
    if reason == "experiment_quota":
        return f"实验流量额度已用完，请在 {seconds} 秒后重试。"
    if reason == "service_quota":
        return f"当前模型服务总额度已用完，请在 {seconds} 秒后重试。"
    if reason == "category_quota":
        return f"{label}额度暂时用完，请在 {seconds} 秒后重试。"
    if reason in {"concurrency_limit", "wait_timeout"}:
        return f"当前模型并发请求较多，请在 {seconds} 秒后重试。"
    if reason == "attempt_limit":
        return "本次请求的模型调用次数已达上限，请重新发起请求。"
    return f"当前模型调用受限，请在 {seconds} 秒后重试。"


@dataclass
class _WindowState:
    until: float = 0.0
    used: int = 0


class Lease:
    """One admitted unit with reservation, attempt and release lifecycle."""

    def __init__(
        self,
        governor: "Governor",
        *,
        identity_kind: str,
        identity_hash: str,
        identity_window_key: str,
        category: str,
        request_id: str | None,
        limits: Limits,
    ):
        self._governor = governor
        self.identity_kind = identity_kind
        self.identity_hash = identity_hash
        self._identity_window_key = identity_window_key
        self.category = category
        self._request_id = request_id
        self._limits = limits
        self._active = True
        self._released = False
        self._started = False
        self._attempts = 0
        self._outcome = "admitted"
        self._error_type: str | None = None
        self._unknown_cost = False
        self._seq: int | None = None
        # Window generations captured at reservation time.  A never-sent lease
        # that is cancelled after a window rollover must not refund usage in
        # the new window.
        self._guest_refund = None
        self._identity_until: float = 0.0
        self._category_until: float = 0.0
        self._service_until: float = 0.0

    @property
    def attempts(self) -> int:
        return self._attempts

    @property
    def active(self) -> bool:
        return self._active and not self._released

    def start_attempt(self) -> int:
        """Count one real attempt, enforcing the request attempt ceiling."""
        with self._governor._lock:
            if self._released or self._governor is None:
                raise RuntimeError("lease is not active")
            if not self._governor.config.enforcing:
                self._started = True
                self._attempts += 1
                return self._attempts
            if (
                self._request_id is not None
                and self._governor._request_attempts.get(self._request_id, 0)
                + 1
                > self._governor.config.max_attempts_per_request
            ):
                self._governor._deny_locked(
                    "attempt_limit",
                    category=self.category,
                    identity_kind=self.identity_kind,
                    identity_hash=self.identity_hash,
                    retry_after=1.0,
                    scope="request",
                )
            if self._started:
                # Additional attempts inside one admission consume another
                # window slot atomically; concurrent callers cannot overshoot.
                self._governor._consume_extra_attempt_locked(self)
            else:
                # Re-validate window generations before the first real send so
                # a reservation from an expired window cannot bypass the new
                # window's quota.
                self._governor._confirm_first_attempt_locked(self)
                self._started = True
            self._attempts += 1
            if self._request_id is not None:
                counts = self._governor._request_attempts
                counts[self._request_id] = counts.get(self._request_id, 0) + 1
                if len(counts) > 4096:
                    counts.pop(next(iter(counts)))
            self._governor._inc_locked(
                "attempts",
                category=self.category,
                identity_kind=self.identity_kind,
            )
            return self._attempts

    def complete(
        self,
        *,
        success: bool = True,
        usage: Any = None,
        unknown_cost: bool | None = None,
    ) -> None:
        """Finish the attempt after a response/fallback was produced."""
        with self._governor._lock:
            if self._released:
                return
            if not self._governor.config.enforcing:
                # Rollback mode must leave the governance report untouched;
                # admit() and start_attempt() also skip all counters here.
                self._outcome = "success" if success else "failure"
                return
            if not self._started:
                self.start_attempt()
            self._outcome = "success" if success else "failure"
            if success:
                self._governor._inc_locked(
                    "success",
                    category=self.category,
                    identity_kind=self.identity_kind,
                )
                if unknown_cost is None:
                    unknown_cost = not _reported_usage(usage)
                if unknown_cost:
                    self._unknown_cost = True
                    self._governor._inc_locked(
                        "unknown_cost",
                        category=self.category,
                        identity_kind=self.identity_kind,
                    )
                    self._governor._inc_locked(
                        "unreported_usage",
                        category=self.category,
                        identity_kind=self.identity_kind,
                    )
            else:
                self._governor._inc_locked(
                    "failure",
                    category=self.category,
                    identity_kind=self.identity_kind,
                )

    def fail(self, exc: BaseException) -> None:
        """Record a failed/cancelled/disconnected attempt by stable class."""
        with self._governor._lock:
            if self._released or not self._governor.config.enforcing:
                return
            if not self._started:
                # Never sent: release() refunds the window reservation.
                self._outcome = "cancelled" if isinstance(exc, GeneratorExit) else "failed"
                self._error_type = type(exc).__name__
                return
            self._error_type = type(exc).__name__
            if isinstance(exc, (GeneratorExit, asyncio.CancelledError)):
                self._outcome = (
                    "disconnected" if isinstance(exc, GeneratorExit) else "cancelled"
                )
                self._governor._inc_locked(
                    self._outcome,
                    category=self.category,
                    identity_kind=self.identity_kind,
                )
                self._governor._inc_locked(
                    "failure",
                    category=self.category,
                    identity_kind=self.identity_kind,
                )
                return
            if isinstance(
                exc, (httpx.ConnectError, httpx.ConnectTimeout, httpx.PoolTimeout)
            ):
                self._outcome = "failure"
                self._governor._inc_locked(
                    "failure",
                    category=self.category,
                    identity_kind=self.identity_kind,
                )
                return
            if isinstance(exc, TimeoutError):
                self._outcome = "timeout"
                self._governor._inc_locked(
                    "timeout",
                    category=self.category,
                    identity_kind=self.identity_kind,
                )
                self._governor._inc_locked(
                    "failure",
                    category=self.category,
                    identity_kind=self.identity_kind,
                )
                self._unknown_cost = True
                self._governor._inc_locked(
                    "no_receipt",
                    category=self.category,
                    identity_kind=self.identity_kind,
                )
                self._governor._inc_locked(
                    "unknown_cost",
                    category=self.category,
                    identity_kind=self.identity_kind,
                )
                return
            if isinstance(
                exc,
                (
                    httpx.TimeoutException,
                    httpx.RemoteProtocolError,
                    httpx.NetworkError,
                    httpx.DecodingError,
                ),
            ):
                self._outcome = "no_receipt"
                self._governor._inc_locked(
                    "no_receipt",
                    category=self.category,
                    identity_kind=self.identity_kind,
                )
                self._governor._inc_locked(
                    "failure",
                    category=self.category,
                    identity_kind=self.identity_kind,
                )
                self._unknown_cost = True
                self._governor._inc_locked(
                    "unknown_cost",
                    category=self.category,
                    identity_kind=self.identity_kind,
                )
                return
            self._outcome = "failure"
            self._governor._inc_locked(
                "failure",
                category=self.category,
                identity_kind=self.identity_kind,
            )

    def cancel(self) -> None:
        """Explicit cancellation before a send (refunds reserved window use)."""
        with self._governor._lock:
            if self._released:
                return
            if not self._governor.config.enforcing:
                self._outcome = "cancelled"
                return
            if not self._started:
                self._outcome = "cancelled"
                self._governor._inc_locked(
                    "cancelled",
                    category=self.category,
                    identity_kind=self.identity_kind,
                )
            else:
                self._outcome = "cancelled"
                self._governor._inc_locked(
                    "cancelled",
                    category=self.category,
                    identity_kind=self.identity_kind,
                )
                self._governor._inc_locked(
                    "failure",
                    category=self.category,
                    identity_kind=self.identity_kind,
                )

    def release(self) -> None:
        """Always release concurrency and finalize a sanitized receipt once."""
        with self._governor._lock:
            if self._released:
                return
            self._released = True
            self._active = False
            if self._governor.config.enforcing:
                self._governor._release_locked(self)
                self._governor._finish_receipt_locked(self)

    def __enter__(self) -> "Lease":
        return self

    def __exit__(self, exc_type, exc, tb) -> None:
        try:
            if exc is not None:
                self.fail(exc)
            elif self._started and self._outcome == "admitted":
                self.complete(success=True, unknown_cost=False)
        finally:
            self.release()


def _reported_usage(usage: Any) -> bool:
    if not isinstance(usage, Mapping):
        return False
    for key in (
        "prompt_tokens",
        "input_tokens",
        "completion_tokens",
        "output_tokens",
        "total_tokens",
        "cost_cny",
        "cost",
        "total_cost",
        "amount_cny",
    ):
        value = usage.get(key)
        if type(value) in (int, float) and math.isfinite(value) and value >= 0:
            return True
    return False


class Governor:
    """Thread-safe process-local admission, accounting and expiry state."""

    def __init__(
        self,
        config: GovernanceConfig | None = None,
        *,
        clock: Callable[[], float] = time.monotonic,
    ):
        self.config = config or load_config()
        self.clock = clock
        self._lock = threading.RLock()
        self._cond = threading.Condition(self._lock)
        self._identity_windows: dict[str, _WindowState] = {}
        self._category_windows: dict[str, _WindowState] = {
            name: _WindowState() for name in CATEGORIES
        }
        self._service_window = _WindowState()
        self._identity_concurrency: dict[str, int] = {}
        self._category_concurrency: dict[str, int] = dict.fromkeys(CATEGORIES, 0)
        self._service_concurrency = 0
        self._request_attempts: dict[str, int] = {}
        self._counts = _counters()
        self._category_counts = {name: _counters() for name in CATEGORIES}
        self._identity_counts = {name: _counters() for name in IDENTITY_CLASSES}
        self._denials: dict[str, int] = {}
        self._log: list[dict[str, Any]] = []
        self._seq = 0
        self._created_at = float(self.clock())
        # Per-instance salt keeps identity digests from correlating across
        # processes or restarts while preserving in-process isolation.
        self._salt = secrets.token_hex(16)

    # -- internal helpers -------------------------------------------------
    def _window_locked(self, state: _WindowState, now: float) -> None:
        if now >= state.until:
            state.until = now + self.config.window_seconds
            state.used = 0

    def _identity_window_locked(self, window_key: str) -> _WindowState:
        return self._identity_windows.setdefault(window_key, _WindowState())

    @staticmethod
    def _identity_quota_reason(kind: str) -> str:
        return {
            "guest": "guest_quota",
            "admin": "admin_quota",
            "background": "background_quota",
            "experiment": "experiment_quota",
        }.get(kind, "user_quota")

    def _inc_locked(
        self,
        name: str,
        *,
        category: str | None = None,
        identity_kind: str | None = None,
    ) -> None:
        self._counts[name] += 1
        if category in self._category_counts:
            self._category_counts[category][name] += 1
        if identity_kind in self._identity_counts:
            self._identity_counts[identity_kind][name] += 1

    def _deny_locked(
        self,
        reason: str,
        *,
        category: str,
        identity_kind: str,
        identity_hash: str,
        retry_after: float,
        scope: str,
    ) -> None:
        seconds = max(1, int(math.ceil(retry_after)))
        self._denials[reason] = self._denials.get(reason, 0) + 1
        self._inc_locked("denied", category=category, identity_kind=identity_kind)
        self._add_receipt_locked(
            category=category,
            identity_kind=identity_kind,
            identity_hash=identity_hash,
            outcome="denied",
            reason=reason,
            attempts=0,
            retry_after=seconds,
            scope=scope,
        )
        raise QuotaExceeded(
            reason,
            _message(reason, seconds, category),
            seconds,
            category=category,
            scope=scope,
        )

    def _add_receipt_locked(
        self,
        *,
        category: str,
        identity_kind: str,
        identity_hash: str,
        outcome: str,
        reason: str | None = None,
        attempts: int = 0,
        retry_after: int | None = None,
        scope: str | None = None,
    ) -> None:
        self._seq += 1
        receipt: dict[str, Any] = {
            "seq": self._seq,
            "category": category,
            "identity_kind": identity_kind,
            "identity_hash": identity_hash,
            "outcome": outcome,
            "attempts": attempts,
        }
        if reason:
            receipt["reason"] = reason
        if retry_after is not None:
            receipt["retry_after"] = retry_after
        if scope:
            receipt["scope"] = scope
        self._log.append(receipt)
        if len(self._log) > LOG_LIMIT:
            del self._log[: len(self._log) - LOG_LIMIT]

    def _finish_receipt_locked(self, lease: Lease) -> None:
        # Append a compact, content-free completion receipt for reconciliation.
        self._add_receipt_locked(
            category=lease.category,
            identity_kind=lease.identity_kind,
            identity_hash=lease.identity_hash,
            outcome=lease._outcome,
            reason=lease._error_type,
            attempts=lease._attempts,
        )
        if lease._unknown_cost:
            self._log[-1]["unknown_cost"] = True

    def _refresh_all_locked(self) -> None:
        now = self.clock()
        for state in self._category_windows.values():
            self._window_locked(state, now)
        self._window_locked(self._service_window, now)
        for state in self._identity_windows.values():
            self._window_locked(state, now)

    # -- identity and context --------------------------------------------
    def _digest(self, kind: str, token: str) -> str:
        return hashlib.sha256(
            ("heartqa-usage:" + self._salt + ":" + kind + ":" + token).encode("utf-8")
        ).hexdigest()[:16]

    def identity_key(self, override=None) -> tuple[str, str, str]:
        kind, token = _resolve_identity(override)
        digest = self._digest(kind, token)
        window_key = kind + ":" + digest
        return kind, digest, window_key

    # -- admission --------------------------------------------------------
    def _enforce_window_locked(
        self,
        *,
        state: _WindowState,
        limits: Limits,
        reason: str,
        scope: str,
        category: str,
        identity_kind: str,
        identity_hash: str,
        now: float,
    ) -> None:
        """Deny a per-window quota failure with the exact retry delay."""
        if state.used < limits.per_window:
            return
        self._deny_locked(
            reason,
            category=category,
            identity_kind=identity_kind,
            identity_hash=identity_hash,
            retry_after=max(0.001, state.until - now),
            scope=scope,
        )

    def admit(
        self,
        category: str = "cloud",
        *,
        wait: bool = True,
        identity: tuple[str, str] | None = None,
    ) -> Lease:
        """Check all limits atomically and reserve one attempt slot."""
        if category not in CATEGORIES:
            raise ValueError(f"unknown usage category: {category}")
        if not self.config.enforcing:
            kind, digest, window_key = self.identity_key(identity)
            lease = Lease(
                self,
                identity_kind=kind,
                identity_hash=digest,
                identity_window_key=window_key,
                category=category,
                request_id=None,
                limits=Limits(10**9, 10**6),
            )
            return lease

        if identity is not None:
            kind, token = identity
            if kind not in IDENTITY_CLASSES:
                raise ValueError(f"unknown identity kind: {kind}")
            digest = self._digest(kind, str(token))
            window_key = kind + ":" + digest
        else:
            kind, digest, window_key = self.identity_key()
        request_id = _request_id()
        deadline = None if not wait else time.monotonic() + self.config.wait_seconds
        while True:
            with self._lock:
                now = self.clock()
                if window_key not in self._identity_windows and len(self._identity_windows) >= 8192:
                    # Active leases must retain their bucket across window rollover.
                    expired = [
                        key for key, state in self._identity_windows.items()
                        if (state.until <= now or not state.used)
                        and not self._identity_concurrency.get(key)
                    ]
                    if not expired:
                        self._deny_locked(
                            self._identity_quota_reason(kind), category=category,
                            identity_kind=kind, identity_hash=digest,
                            retry_after=min(w.until for w in self._identity_windows.values()) - now,
                            scope="identity",
                        )
                    for key in expired:
                        del self._identity_windows[key]
                identity_state = self._identity_window_locked(window_key)
                category_state = self._category_windows[category]
                service_state = self._service_window
                self._window_locked(identity_state, now)
                self._window_locked(category_state, now)
                self._window_locked(service_state, now)
                identity_limits = self.config.identities.get(kind)
                category_limits = self.config.categories[category]
                service_limits = self.config.service

                # Window checks are non-blocking and report the exact wait.
                if identity_limits is not None:
                    self._enforce_window_locked(
                        state=identity_state,
                        limits=identity_limits,
                        reason=self._identity_quota_reason(kind),
                        scope="identity",
                        category=category,
                        identity_kind=kind,
                        identity_hash=digest,
                        now=now,
                    )
                self._enforce_window_locked(
                    state=category_state,
                    limits=category_limits,
                    reason="category_quota",
                    scope="category",
                    category=category,
                    identity_kind=kind,
                    identity_hash=digest,
                    now=now,
                )
                self._enforce_window_locked(
                    state=service_state,
                    limits=service_limits,
                    reason="service_quota",
                    scope="service",
                    category=category,
                    identity_kind=kind,
                    identity_hash=digest,
                    now=now,
                )

                busy = (
                    (identity_limits is not None and self._identity_concurrency.get(window_key, 0) >= identity_limits.concurrency)
                    or self._category_concurrency[category] >= category_limits.concurrency
                    or self._service_concurrency >= service_limits.concurrency
                )
                if busy:
                    if not wait or deadline is None:
                        self._deny_locked(
                            "concurrency_limit",
                            category=category,
                            identity_kind=kind,
                            identity_hash=digest,
                            retry_after=1.0,
                            scope="concurrency",
                        )
                    remaining = deadline - time.monotonic()
                    if remaining <= 0:
                        self._deny_locked(
                            "wait_timeout",
                            category=category,
                            identity_kind=kind,
                            identity_hash=digest,
                            retry_after=1.0,
                            scope="concurrency",
                        )
                    self._cond.wait(timeout=min(remaining, 0.05))
                    continue

                # The legacy per-IP guest window is consulted inside the same
                # atomic decision so pre-send denials reserve nothing.
                guest_refund = None
                if kind == "guest" and category == "cloud":
                    guest_delay, guest_refund = _take_legacy_guest_window()
                    if guest_delay:
                        self._deny_locked(
                            "guest_quota",
                            category=category,
                            identity_kind=kind,
                            identity_hash=digest,
                            retry_after=guest_delay,
                            scope="guest",
                        )

                # Commit all reservations atomically.
                if identity_limits is not None:
                    identity_state.used += 1
                    self._identity_concurrency[window_key] = (
                        self._identity_concurrency.get(window_key, 0) + 1
                    )
                category_state.used += 1
                service_state.used += 1
                self._category_concurrency[category] += 1
                self._service_concurrency += 1
                self._inc_locked("admitted", category=category, identity_kind=kind)
                lease = Lease(
                    self,
                    identity_kind=kind,
                    identity_hash=digest,
                    identity_window_key=window_key,
                    category=category,
                    request_id=request_id,
                    limits=category_limits,
                )
                lease._guest_refund = guest_refund
                lease._identity_until = identity_state.until
                lease._category_until = category_state.until
                lease._service_until = service_state.until
                return lease

    def _consume_windows_locked(
        self, lease: Lease, *, only_rolled_over: bool
    ) -> None:
        now = self.clock()
        category = lease.category
        identity_limits = self.config.identities.get(lease.identity_kind)
        category_limits = self.config.categories[category]
        service_limits = self.config.service

        identity_state = (
            self._identity_window_locked(lease._identity_window_key)
            if identity_limits is not None
            else None
        )
        category_state = self._category_windows[category]
        service_state = self._service_window

        if identity_state is not None:
            self._window_locked(identity_state, now)
        self._window_locked(category_state, now)
        self._window_locked(service_state, now)

        need_identity = identity_state is not None and (
            not only_rolled_over or identity_state.until != lease._identity_until
        )
        need_category = (
            not only_rolled_over or category_state.until != lease._category_until
        )
        need_service = (
            not only_rolled_over or service_state.until != lease._service_until
        )
        if not (need_identity or need_category or need_service):
            return

        # Validate every required bucket before mutating any of them so a
        # denial never leaves partial deductions across identity/category/service.
        if need_identity and identity_state is not None and identity_limits is not None:
            self._enforce_window_locked(
                state=identity_state,
                limits=identity_limits,
                reason=self._identity_quota_reason(lease.identity_kind),
                scope="identity",
                category=category,
                identity_kind=lease.identity_kind,
                identity_hash=lease.identity_hash,
                now=now,
            )
        if need_category:
            self._enforce_window_locked(
                state=category_state,
                limits=category_limits,
                reason="category_quota",
                scope="category",
                category=category,
                identity_kind=lease.identity_kind,
                identity_hash=lease.identity_hash,
                now=now,
            )
        if need_service:
            self._enforce_window_locked(
                state=service_state,
                limits=service_limits,
                reason="service_quota",
                scope="service",
                category=category,
                identity_kind=lease.identity_kind,
                identity_hash=lease.identity_hash,
                now=now,
            )

        if need_identity and identity_state is not None:
            identity_state.used += 1
            lease._identity_until = identity_state.until
        if need_category:
            category_state.used += 1
            lease._category_until = category_state.until
        if need_service:
            service_state.used += 1
            lease._service_until = service_state.until

    def _confirm_first_attempt_locked(self, lease: Lease) -> None:
        self._consume_windows_locked(lease, only_rolled_over=True)

    def _consume_extra_attempt_locked(self, lease: Lease) -> None:
        self._consume_windows_locked(lease, only_rolled_over=False)

    def _release_locked(self, lease: Lease) -> None:
        category = lease.category
        if not lease._started:
            if lease._guest_refund is not None:
                lease._guest_refund()
            # Nothing was sent: refresh windows first so an expired reservation
            # is neither refunded into a fresh window nor counted as refunded.
            now = self.clock()
            refunded = False
            identity_state = self._identity_windows.get(lease._identity_window_key)
            if identity_state is not None:
                self._window_locked(identity_state, now)
                if (
                    identity_state.used
                    and identity_state.until == lease._identity_until
                ):
                    identity_state.used -= 1
                    refunded = True
            category_state = self._category_windows[category]
            self._window_locked(category_state, now)
            if category_state.used and category_state.until == lease._category_until:
                category_state.used -= 1
                refunded = True
            self._window_locked(self._service_window, now)
            if (
                self._service_window.used
                and self._service_window.until == lease._service_until
            ):
                self._service_window.used -= 1
                refunded = True
            if refunded:
                self._inc_locked(
                    "refunded", category=category, identity_kind=lease.identity_kind
                )
            if lease._outcome in {"admitted", "failed"}:
                lease._outcome = "cancelled"
        if lease.identity_kind in self._identity_counts and self.config.identities.get(
            lease.identity_kind
        ) is not None:
            current = self._identity_concurrency.get(lease._identity_window_key, 0)
            if current <= 1:
                self._identity_concurrency.pop(lease._identity_window_key, None)
            else:
                self._identity_concurrency[lease._identity_window_key] = current - 1
        self._category_concurrency[category] = max(
            0, self._category_concurrency[category] - 1
        )
        self._service_concurrency = max(0, self._service_concurrency - 1)
        self._cond.notify_all()

    # -- reporting and reconciliation ------------------------------------
    def report(self) -> dict[str, Any]:
        """Return a JSON-safe, sanitized snapshot; never includes raw inputs."""
        with self._lock:
            self._refresh_all_locked()
            identities: dict[str, dict[str, Any]] = {}
            for kind in IDENTITY_CLASSES:
                window_states = [
                    state
                    for key, state in self._identity_windows.items()
                    if key.startswith(kind + ":")
                ]
                used = sum(state.used for state in window_states)
                limit = self.config.identities[kind]
                identities[kind] = {
                    "counts": dict(self._identity_counts[kind]),
                    "window_used": used,
                    "window_limit": limit.per_window,
                    "concurrency_limit": limit.concurrency,
                    "active": sum(
                        count
                        for key, count in self._identity_concurrency.items()
                        if key.startswith(kind + ":")
                    ),
                }
            categories = {}
            for name in CATEGORIES:
                limit = self.config.categories[name]
                categories[name] = {
                    "counts": dict(self._category_counts[name]),
                    "window_used": self._category_windows[name].used,
                    "window_limit": limit.per_window,
                    "concurrency_limit": limit.concurrency,
                    "active": self._category_concurrency[name],
                }
            return {
                "version": 1,
                "scope": "process",
                "boundary": "in-memory per process; not shared across workers; restart resets windows and slots",
                "profile": self.config.profile,
                "enforcing": self.config.enforcing,
                "window_seconds": self.config.window_seconds,
                "wait_ms": round(self.config.wait_seconds * 1000, 2),
                "max_attempts_per_request": self.config.max_attempts_per_request,
                "limits": {
                    "service": {
                        "per_window": self.config.service.per_window,
                        "concurrency": self.config.service.concurrency,
                    },
                    "categories": {
                        name: {
                            "per_window": self.config.categories[name].per_window,
                            "concurrency": self.config.categories[name].concurrency,
                        }
                        for name in CATEGORIES
                    },
                    "identities": {
                        name: {
                            "per_window": self.config.identities[name].per_window,
                            "concurrency": self.config.identities[name].concurrency,
                        }
                        for name in IDENTITY_CLASSES
                    },
                },
                "counts": dict(self._counts),
                "categories": categories,
                "identities": identities,
                "service": {
                    "window_used": self._service_window.used,
                    "window_limit": self.config.service.per_window,
                    "concurrency_limit": self.config.service.concurrency,
                    "active": self._service_concurrency,
                },
                "denials": dict(self._denials),
                "log": [dict(item) for item in self._log],
            }


def identity_from_budget(budget: Any) -> tuple[str | None, str] | None:
    if budget is None:
        return None
    if getattr(budget, "kind", None) in IDENTITY_CLASSES:
        return budget.kind, str(getattr(budget, "actor", None) or budget.kind)
    if getattr(budget, "authenticated", False):
        role = getattr(budget, "role", "user")
        kind = "admin" if role == "admin" else "user"
        return kind, str(getattr(budget, "actor", None) or "authenticated")
    return "guest", str(getattr(budget, "ip", "unknown"))


def _take_legacy_guest_window():
    try:
        from . import gateway
    except Exception:  # pragma: no cover - import cycle fallback
        return 0, None
    scope = gateway.budget.get()
    if scope is None or getattr(scope, "authenticated", False):
        return 0, None
    guests = getattr(scope, "guests", None)
    if guests is None:
        return 0, None
    return guests.reserve(scope.ip)


def _request_id() -> str | None:
    try:
        from . import gateway
    except Exception:  # pragma: no cover
        return None
    scope = gateway.budget.get()
    if scope is None:
        return None
    return getattr(scope, "request_id", None)


_identity_scope: ContextVar[tuple[str, str] | None] = ContextVar(
    "heartqa_usage_identity", default=None
)
_category_scope: ContextVar[str | None] = ContextVar(
    "heartqa_usage_category", default=None
)
_governor_scope: ContextVar[Governor | None] = ContextVar(
    "heartqa_usage_governor", default=None
)
_default_governor: Governor | None = None
_default_lock = threading.Lock()


def _resolve_identity(override: tuple[str, str] | None = None) -> tuple[str, str]:
    if override is not None:
        kind, token = override
        if kind not in IDENTITY_CLASSES:
            raise ValueError(f"unknown identity kind: {kind}")
        return kind, str(token)
    scoped = _identity_scope.get()
    if scoped is not None:
        kind, token = scoped
        if kind not in IDENTITY_CLASSES:
            raise ValueError(f"unknown identity kind: {kind}")
        return kind, token
    try:
        from . import gateway
    except Exception:  # pragma: no cover
        return "system", "unattached"
    identity = identity_from_budget(gateway.budget.get())
    if identity is None:
        from .retrieval import experiment

        if experiment.get() is not None:
            return "experiment", "retrieval"
        return "system", "unattached"
    return identity


def current_governor() -> Governor:
    scoped = _governor_scope.get()
    if scoped is not None:
        return scoped
    global _default_governor
    if _default_governor is None:
        with _default_lock:
            if _default_governor is None:
                _default_governor = Governor()
    return _default_governor


def reset(*, config: GovernanceConfig | None = None) -> Governor:
    """Testing/rollback helper: build a fresh default governor."""
    global _default_governor
    with _default_lock:
        _default_governor = Governor(config) if config is not None else Governor()
        return _default_governor


@contextmanager
def governor_scope(governor: Governor | None = None) -> Iterator[Governor]:
    """Bind an isolated governor for tests or an offline run."""
    selected = governor or Governor()
    token = _governor_scope.set(selected)
    try:
        yield selected
    finally:
        _governor_scope.reset(token)


@contextmanager
def identity_scope(kind: str, label: str | None = None) -> Iterator[None]:
    if kind not in IDENTITY_CLASSES:
        raise ValueError(f"unknown identity kind: {kind}")
    token = _identity_scope.set((kind, label or kind))
    try:
        yield
    finally:
        _identity_scope.reset(token)


@contextmanager
def category_scope(category: str) -> Iterator[None]:
    if category not in CATEGORIES:
        raise ValueError(f"unknown usage category: {category}")
    token = _category_scope.set(category)
    try:
        yield
    finally:
        _category_scope.reset(token)


def current_category(default: str = "cloud") -> str:
    return _category_scope.get() or default


def enforcing() -> bool:
    return current_governor().config.enforcing


@contextmanager
def guard(category: str, *, wait: bool = True) -> Iterator[Lease]:
    """Admit one non-gateway operation and count one attempt on enter."""
    gov = current_governor()
    lease = gov.admit(category, wait=wait)
    try:
        lease.start_attempt()
        yield lease
    except BaseException as exc:
        lease.fail(exc)
        raise
    else:
        if lease._outcome == "admitted":
            lease.complete(success=True, unknown_cost=False)
    finally:
        lease.release()


def admit(
    category: str = "cloud",
    *,
    wait: bool = True,
    identity: tuple[str, str] | None = None,
) -> Lease:
    """Unified admission entry used by every HTTP/stream/compare/review path."""
    return current_governor().admit(category, wait=wait, identity=identity)


def report() -> dict[str, Any]:
    return current_governor().report()


def reconcile_usage(
    gateway_report: Mapping[str, Any],
    ledger_snapshot: Mapping[str, Any],
    governance_report: Mapping[str, Any],
    *,
    category: str | tuple[str, ...] = "cloud",
    providers: set[str] | None = None,
) -> dict[str, Any]:
    """Cross-check gateway transport, ledger receipts and governance counters.

    ``category`` is one governance category name or a sequence of names when
    one ledger mixes categories (for example ``("cloud", "shadow")``).  The
    gateway and ledger reports are aggregate views, so the selected governance
    categories are summed for the equality check; the unsummed per-category
    governance counts and unknown-cost columns are returned in ``by_category``.

    Raises ``ValueError`` if any of the three views disagree on attempts,
    successes or failures.  Unreported/no-receipt cost stays a separate
    governance column and is returned for reporting rather than folded into
    failures or successes.
    """
    from . import model_budget

    names = (category,) if isinstance(category, str) else tuple(category)
    names = tuple(dict.fromkeys(names))
    if not names:
        raise ValueError("usage reconciliation needs at least one category")
    unknown = [name for name in names if name not in CATEGORIES]
    if unknown:
        raise ValueError(
            "unknown usage category for reconciliation: "
            + ", ".join(str(name) for name in unknown)
        )

    ledger_counts = model_budget.reconcile(dict(ledger_snapshot))
    gateway_providers = gateway_report.get("providers") or {}
    selected = {
        name: row
        for name, row in gateway_providers.items()
        if providers is None or name in providers
    }
    gateway_counts = {
        "attempts": sum(int(row.get("attempts", 0)) for row in selected.values()),
        "success": sum(int(row.get("completed", 0)) for row in selected.values()),
        "failure": sum(int(row.get("failed", 0)) for row in selected.values()),
    }
    report_categories = governance_report.get("categories") or {}
    by_category: dict[str, dict[str, int]] = {}
    for name in names:
        row = ((report_categories.get(name) or {}).get("counts")) or {}
        by_category[name] = {
            "attempts": int(row.get("attempts", 0)),
            "success": int(row.get("success", 0)),
            "failure": int(row.get("failure", 0)),
            "unknown_cost": int(row.get("unknown_cost", 0)),
            "no_receipt": int(row.get("no_receipt", 0)),
            "unreported_usage": int(row.get("unreported_usage", 0)),
        }
    governance_counts = {
        field: sum(by_category[name][field] for name in names)
        for field in ("attempts", "success", "failure")
    }
    ledger_view = {
        "attempts": int(ledger_counts.get("attempts", 0)),
        "success": int(ledger_counts.get("success", 0)),
        "failure": int(ledger_counts.get("failure", 0)),
    }
    label = "governance" if len(names) == 1 else "governance(" + "+".join(names) + ")"
    for field in ("attempts", "success", "failure"):
        if not (
            gateway_counts[field]
            == ledger_view[field]
            == governance_counts[field]
        ):
            raise ValueError(
                f"usage reconciliation mismatch for {field}: "
                f"gateway={gateway_counts[field]} "
                f"ledger={ledger_view[field]} {label}={governance_counts[field]}"
            )
    return {
        "categories": list(names),
        "gateway": gateway_counts,
        "ledger": ledger_view,
        "governance": governance_counts,
        "by_category": by_category,
        "unknown_cost": {
            "total": sum(by_category[name]["unknown_cost"] for name in names),
            "no_receipt": sum(by_category[name]["no_receipt"] for name in names),
            "unreported_usage": sum(
                by_category[name]["unreported_usage"] for name in names
            ),
        },
    }


def sanitized_json(value: Any) -> str:
    """Canonical JSON for assertions that reports contain no raw secrets."""
    return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
