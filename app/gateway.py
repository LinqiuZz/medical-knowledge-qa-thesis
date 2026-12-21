"""Bounded HTTP transport for the four hosted models. Never retain payloads or keys."""

import math
import os
import threading
import time
from collections import Counter, OrderedDict
from contextlib import contextmanager
from contextvars import ContextVar
from dataclasses import dataclass

import httpx
from fastapi import HTTPException

from . import model_budget, usage_governance


@dataclass(frozen=True)
class Policy:
    timeout: float
    connect: float
    retries: int = 0


POLICIES = {
    "jev": Policy(8, 6),
    "wemm": Policy(60, 6),
    "qwen": Policy(12, 5),
    "lingshu": Policy(40, 6, 1),
}
TRANSIENT = (429, 502, 503, 504)


def setting(name, default, minimum=1, maximum=100000):
    raw = os.getenv("HEARTQA_" + name, str(default))
    try:
        value = int(raw)
    except ValueError:
        raise ValueError(f"Invalid HEARTQA_{name}") from None
    if not minimum <= value <= maximum:
        raise ValueError(f"HEARTQA_{name} out of range")
    return value


INDEX_RETRIES = 4
_index_retry = ContextVar("index_retry", default=False)


@contextmanager
def index_attempt(attempt):
    marker = _index_retry.set(attempt > 0)
    try:
        yield
    finally:
        _index_retry.reset(marker)


class Window:
    """Bound memory and reject new buckets if all slots are still active."""

    def __init__(self, limit, *, clock=time.monotonic):
        self.limit = limit
        self.clock = clock
        self.windows = OrderedDict()
        self.lock = threading.Lock()

    def take(self, key):
        return self.reserve(key)[0]

    def reserve(self, key):
        """Return retry delay and a cancellation callback for this generation."""
        with self.lock:
            now = self.clock()
            while self.windows and next(iter(self.windows.values()))[0] <= now:
                self.windows.popitem(last=False)
            if key not in self.windows and len(self.windows) >= 8192:
                return 60, None
            end, count = self.windows.get(key, (now + 60, 0))
            if count >= self.limit:
                return max(1, math.ceil(end - now)), None
            self.windows[key] = (end, count + 1)
            return 0, lambda: self._refund(key, end)

    def _refund(self, key, end):
        with self.lock:
            current = self.windows.get(key)
            if current and current[0] == end and self.clock() < end:
                if current[1] == 1:
                    del self.windows[key]
                else:
                    self.windows[key] = (end, current[1] - 1)


@dataclass
class RequestBudget:
    ip: str
    guests: Window
    authenticated: bool = False
    actor: str | None = None
    role: str = "user"
    request_id: str | None = None
    kind: str | None = None


budget = ContextVar("heartqa_request_budget", default=None)


def mark_authenticated(name: str | None = None, role: str | None = None):
    scope = budget.get()
    if scope:
        scope.authenticated = True
        if name:
            scope.actor = name
        if role:
            scope.role = role


def _price(provider, side):
    raw = os.getenv(f"HEARTQA_{provider.upper()}_{side}_CNY_PER_MILLION")
    try:
        n = float(raw)
        if math.isfinite(n) and n >= 0:
            return n
    except (ValueError, TypeError):
        pass
    return None


class Gateway:
    def __init__(self, concurrency):
        self.capacity = concurrency
        self.slots = threading.BoundedSemaphore(concurrency)
        self.lock = threading.Lock()
        self.stats = {name: Counter() for name in POLICIES}

    def report(self):
        with self.lock:
            return {
                "scope": "process",
                "concurrency": self.capacity,
                "providers": {
                    name: dict(counts) for name, counts in self.stats.items()
                },
            }

    @contextmanager
    def attempt(self, provider, *, retry=False, before_send=None, category=None):
        counts = self.stats[provider]
        if not self.slots.acquire(timeout=1):
            with self.lock:
                counts["busy"] += 1
            raise httpx.PoolTimeout("Model gateway busy")
        lease = None
        try:
            if before_send is not None:
                before_send()
            scope = budget.get()
            governor = usage_governance.current_governor()
            if not governor.config.enforcing:
                # Rollback/legacy behaviour keeps the original guest window.
                if scope and not scope.authenticated:
                    delay = scope.guests.take(scope.ip)
                    if delay:
                        with self.lock:
                            counts["quota_denied"] += 1
                        raise HTTPException(
                            429,
                            "访客模型额度暂时用完，请稍后重试或登录。",
                            headers={"Retry-After": str(delay)},
                        )
            category = category or usage_governance.current_category("cloud")
            try:
                lease = governor.admit(category)
                # Admission may wait. An expired reservation must still be
                # refundable when the outer finally releases the lease.
                if before_send is not None:
                    before_send()
                lease.start_attempt()
            except usage_governance.QuotaExceeded as exc:
                with self.lock:
                    counts["quota_denied"] += 1
                raise
            usage = {}
            start = time.monotonic()
            with self.lock:
                counts["attempts"] += 1
                counts["retries"] += int(retry)
                counts["active"] += 1
            ok = False
            try:
                yield usage
                ok = True
                lease.complete(success=True, usage=usage)
            except BaseException as exc:
                lease.fail(exc)
                raise
            finally:
                with self.lock:
                    counts["active"] -= 1
                    counts["elapsed_ms"] += round((time.monotonic() - start) * 1000)
                    counts["completed" if ok else "failed"] += 1
                    self._meter(counts, provider, usage)
        finally:
            if lease is not None:
                lease.release()
            self.slots.release()

    @staticmethod
    def _meter(counts, name, usage):
        prompt = usage.get("prompt_tokens", usage.get("input_tokens"))
        output = usage.get("completion_tokens", usage.get("output_tokens"))
        if name in ("wemm", "qwen"):
            if prompt is None:
                prompt = usage.get("total_tokens")
            if output is None:
                output = 0
        if not all(type(x) is int and 0 <= x < 10**12 for x in (prompt, output)):
            counts["usage_unknown"] += 1
            return
        counts["input_tokens"] += prompt
        counts["output_tokens"] += output
        a, b = _price(name, "INPUT"), _price(name, "OUTPUT")
        if (prompt and a is None) or (output and b is None):
            counts["price_unknown"] += 1
            return
        counts["priced_calls"] += 1
        counts["estimated_cny"] += (prompt * (a or 0) + output * (b or 0)) / 1_000_000


transport = Gateway(setting("MODEL_CONCURRENCY", 6, maximum=64))


class StreamIncomplete(httpx.RemoteProtocolError):
    """The POST was sent but the stream ended before its completion receipt."""


def _options(provider, timeout=None, max_seconds=None):
    policy = POLICIES[provider]
    seconds = setting(
        provider.upper() + "_TIMEOUT", int(timeout or policy.timeout), maximum=300
    )
    if max_seconds is not None:
        seconds = min(seconds, max(0.001, float(max_seconds)))
    return httpx.Timeout(seconds, connect=min(seconds, policy.connect))


def _abandon_reason(exc):
    """Stable, content-free stop reason for a failure before any send."""
    if isinstance(exc, model_budget.ModelCallStopped):
        return exc.reason
    if isinstance(exc, httpx.PoolTimeout):
        return "gateway_busy"
    if isinstance(exc, usage_governance.QuotaExceeded):
        return exc.reason
    if isinstance(exc, HTTPException):
        return "guest_quota" if exc.status_code == 429 else "request_rejected"
    return model_budget.classify_exception(exc).reason


def post(provider, url, *, client=None, timeout=None, **options):
    options["timeout"] = _options(provider, timeout)
    ledger = model_budget.current()
    if ledger is not None:
        category = usage_governance.current_category("cloud")
        payload = options.get("json")
        key = ledger.http_request_key(provider=provider, url=url, payload=payload)
        model = payload.get("model") if isinstance(payload, dict) else None
        with ledger.serialized(key):
            admission = ledger.admit(key, provider=provider, model=model)
            if admission.reused:
                return admission.response

            def before_send():
                remaining = ledger.check_send()
                if remaining is not None:
                    options["timeout"] = _options(
                        provider, timeout, max_seconds=remaining
                    )

            started = False
            recorded = False
            try:
                with transport.attempt(
                    provider,
                    retry=_index_retry.get(),
                    before_send=before_send,
                    category=category,
                ) as usage:
                    ledger.attempt_started(admission)
                    started = True
                    response = (client or httpx).post(url, **options)
                    response.raise_for_status()
                    body = response.json()
                    if isinstance(body, dict) and isinstance(body.get("usage"), dict):
                        usage.update(body["usage"])
                    ledger.check_send()
                    ledger.attempt_succeeded(admission, body, usage)
                    recorded = True
                    return body
            except BaseException as exc:
                if not started:
                    ledger.abandon(admission, reason=_abandon_reason(exc))
                elif not recorded:
                    ledger.attempt_failed(
                        admission, exc, halt=category != "shadow"
                    )
                raise
    with transport.attempt(provider, retry=_index_retry.get()) as usage:
        response = (client or httpx).post(url, **options)
        response.raise_for_status()
        body = response.json()
        if isinstance(body, dict) and isinstance(body.get("usage"), dict):
            usage.update(body["usage"])
        return body


def stream(provider, url, decode, **options):
    """Never replay a stream after the first emitted token."""
    options["timeout"] = _options(provider)
    ledger = model_budget.current()
    if ledger is not None:
        yield from _stream_with_ledger(ledger, provider, url, decode, options)
        return
    for attempt in range(POLICIES[provider].retries + 1):
        started = False
        try:
            with (
                transport.attempt(provider, retry=attempt > 0) as usage,
                httpx.stream("POST", url, **options) as response,
            ):
                response.raise_for_status()
                for token in decode(response, usage):
                    started = True
                    yield token
            return
        except (httpx.HTTPStatusError, httpx.ConnectError, httpx.ConnectTimeout) as exc:
            if (
                started
                or attempt >= POLICIES[provider].retries
                or (
                    isinstance(exc, httpx.HTTPStatusError)
                    and exc.response.status_code not in TRANSIENT
                )
            ):
                raise
            time.sleep(1)


def _stream_with_ledger(ledger, provider, url, decode, options):
    """Ledger-aware streaming with the same pre-content retry boundary."""
    category = usage_governance.current_category("cloud")
    payload = options.get("json")
    model = payload.get("model") if isinstance(payload, dict) else None
    key = ledger.http_request_key(
        provider=provider, url=url, payload=payload, stream=True
    )
    with ledger.serialized(key):
        admission = ledger.admit(key, provider=provider, model=model)
        if admission.reused:
            yield from admission.response or ()
            return
        collected = []
        for attempt in range(POLICIES[provider].retries + 1):
            if attempt > 0:
                ledger.reserve_attempt(admission)
            begun = False
            emitted = False
            recorded = False

            def before_send():
                remaining = ledger.check_send()
                if remaining is not None:
                    options["timeout"] = _options(provider, max_seconds=remaining)

            try:
                with transport.attempt(
                    provider,
                    retry=attempt > 0,
                    before_send=before_send,
                    category=category,
                ) as usage:
                    ledger.attempt_started(admission)
                    begun = True
                    with httpx.stream("POST", url, **options) as response:
                        response.raise_for_status()
                        for token in decode(response, usage):
                            ledger.check_send()
                            collected.append(token)
                            emitted = True
                            yield token
                    ledger.check_send()
                ledger.attempt_succeeded(admission, collected, usage)
                recorded = True
                return
            except (
                httpx.HTTPStatusError,
                httpx.ConnectError,
                httpx.ConnectTimeout,
            ) as exc:
                if not begun:
                    ledger.abandon(admission, reason=_abandon_reason(exc))
                else:
                    ledger.attempt_failed(
                        admission, exc, halt=category != "shadow"
                    )
                if (
                    emitted
                    or attempt >= POLICIES[provider].retries
                    or (
                        isinstance(exc, httpx.HTTPStatusError)
                        and exc.response.status_code not in TRANSIENT
                    )
                    or ledger.halted_by is not None
                ):
                    raise
                time.sleep(1)
            except BaseException as exc:
                if not begun:
                    ledger.abandon(admission, reason=_abandon_reason(exc))
                elif not recorded:
                    ledger.attempt_failed(
                        admission, exc, halt=category != "shadow"
                    )
                raise
