"""Bounded HTTP transport for the four hosted models. Never retain payloads or keys."""

import ipaddress
import math
import os
import re
import threading
import time
from collections import Counter, OrderedDict
from concurrent.futures import CancelledError
from contextlib import contextmanager
from contextvars import ContextVar
from .request_context import budget
from dataclasses import dataclass
from urllib.parse import urlparse

import httpx
from fastapi import HTTPException

from . import model_budget, usage_governance


@dataclass(frozen=True)
class Policy:
    timeout: float
    connect: float
    retries: int = 0


class StageCancel:
    """Cooperative cancellation flag shared with one parallel stage.

    ``set`` and ``sending`` are serialized by a lock: once ``set`` returns,
    ``sending`` refuses every new transport call.  A call that entered
    ``sending`` before ``set`` is already in flight; ``run_parallel`` drains
    started workers before it returns.
    """

    def __init__(self):
        self._lock = threading.Lock()
        self._event = threading.Event()

    def set(self):
        with self._lock:
            self._event.set()

    def is_set(self):
        return self._event.is_set()

    def wait(self, timeout=None):
        return self._event.wait(timeout)

    def check(self):
        if self._event.is_set():
            raise CancelledError("subquestion stage cancelled")

    @contextmanager
    def sending(self):
        with self._lock:
            if self._event.is_set():
                raise CancelledError("subquestion stage cancelled")
        yield


stage_cancel = ContextVar("subquestion_stage_cancel", default=None)


def check_stage():
    signal = stage_cancel.get()
    if signal is not None:
        signal.check()


@contextmanager
def stage_sending():
    """Atomically enter one transport call while a stage may cancel.

    The check and the stage's ``set`` share a lock, so a call either commits
    before the cancellation is published or refuses before the request is
    sent.  It never holds the lock across the network call itself.
    """
    signal = stage_cancel.get()
    if signal is None:
        yield
        return
    with signal.sending():
        yield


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
_send_guard = ContextVar("gateway_send_guard", default=None)

_HOST_LABEL = re.compile(r"^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$")


def sanitize_service_label(raw_url: str) -> str:
    """Return only a validated host (and non-default port), never credentials/path/query."""
    if not isinstance(raw_url, str) or not raw_url.strip():
        return "unverified-host"
    try:
        parsed = urlparse(raw_url.strip())
    except ValueError:
        return "unverified-host"
    scheme = (parsed.scheme or "").lower()
    if scheme not in {"http", "https"}:
        return "unverified-host"
    hostname = parsed.hostname
    if not hostname:
        return "unverified-host"
    try:
        port = parsed.port
    except ValueError:
        return "unverified-host"
    if port is not None and not (1 <= port <= 65535):
        return "unverified-host"
    host = hostname.lower()
    try:
        ip = ipaddress.ip_address(host)
        host_display = f"[{ip.compressed}]" if ip.version == 6 else ip.compressed
    except ValueError:
        labels = host.rstrip(".").split(".")
        if len(host) > 253 or not labels or not all(_HOST_LABEL.fullmatch(part) for part in labels):
            return "unverified-host"
        host_display = ".".join(labels)
    default_port = 80 if scheme == "http" else 443
    display = (
        f"{host_display}:{port}"
        if port is not None and port != default_port
        else host_display
    )
    if host == "api.moark.com" or host.endswith(".moark.com"):
        return f"Moark ({display})"
    return display


@contextmanager
def send_guard(check):
    """Install a pre-send authorization/cancellation check for outbound calls."""
    previous = _send_guard.get()

    def combined():
        if previous is not None:
            previous()
        if check is not None:
            check()

    marker = _send_guard.set(combined)
    try:
        yield
    finally:
        _send_guard.reset(marker)


def check_send_guard():
    guard = _send_guard.get()
    if guard is not None:
        guard()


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
    def attempt(self, provider, *, retry=False, before_send=None):
        check_stage()
        counts = self.stats[provider]
        check_send_guard()
        if not self.slots.acquire(timeout=1):
            with self.lock:
                counts["busy"] += 1
            raise httpx.PoolTimeout("Model gateway busy")
        lease = None
        try:
            check_stage()
            check_send_guard()
            if before_send is not None:
                before_send()
                check_stage()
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
            category = usage_governance.current_category("cloud")
            try:
                lease = governor.admit(category)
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
    custom = getattr(exc, "abandon_reason", None)
    if isinstance(custom, str) and custom:
        return custom
    if isinstance(exc, model_budget.ModelCallStopped):
        return exc.reason
    if isinstance(exc, httpx.PoolTimeout):
        return "gateway_busy"
    if isinstance(exc, usage_governance.QuotaExceeded):
        return exc.reason
    if isinstance(exc, HTTPException):
        return "guest_quota" if exc.status_code == 429 else "request_rejected"
    return model_budget.classify_exception(exc).reason


_USAGE_INT_FIELDS = (
    "prompt_tokens",
    "input_tokens",
    "completion_tokens",
    "output_tokens",
    "total_tokens",
)
_USAGE_COST_FIELDS = ("cost_cny", "cost", "total_cost", "amount_cny")


def _extract_usage(raw):
    """Extract only whitelisted numeric billing fields, never response text."""
    if not isinstance(raw, dict):
        return {}
    out = {}
    for field in _USAGE_INT_FIELDS:
        value = raw.get(field)
        if type(value) is int and 0 <= value < 10**12:
            out[field] = value
    for field in _USAGE_COST_FIELDS:
        value = raw.get(field)
        if type(value) in (int, float) and math.isfinite(value) and value >= 0:
            out[field] = float(value)
    return out


def post(provider, url, *, client=None, timeout=None, **options):
    check_send_guard()
    options["timeout"] = _options(provider, timeout)
    ledger = model_budget.current()
    if ledger is not None:
        payload = options.get("json")
        key = ledger.http_request_key(provider=provider, url=url, payload=payload)
        model = payload.get("model") if isinstance(payload, dict) else None
        with ledger.serialized(key):
            check_send_guard()
            admission = ledger.admit(key, provider=provider, model=model)
            if admission.reused:
                return admission.response

            def before_send():
                check_send_guard()
                remaining = ledger.check_send()
                if remaining is not None:
                    options["timeout"] = _options(
                        provider, timeout, max_seconds=remaining
                    )

            started = False
            committed = False
            recorded = False
            observed_usage = {}
            try:
                with transport.attempt(
                    provider, retry=_index_retry.get(), before_send=before_send
                ) as usage:
                    check_send_guard()
                    observed_usage = usage
                    ledger.attempt_started(admission)
                    started = True
                    with stage_sending():
                        committed = True
                        response = (client or httpx).post(url, **options)
                    response.raise_for_status()
                    body = response.json()
                    if isinstance(body, dict) and isinstance(body.get("usage"), dict):
                        usage.update(_extract_usage(body["usage"]))
                    # A buffered response can arrive successfully after the
                    # total wall-clock deadline.  Per-read httpx timeouts do
                    # not bound the whole call; preserve known billing fields
                    # on the failed attempt while refusing to return, cache or
                    # count the response as a success.
                    ledger.check_deadline()
                    ledger.attempt_succeeded(admission, body, usage)
                    recorded = True
                    return body
            except BaseException as exc:
                if not started:
                    ledger.abandon(admission, reason=_abandon_reason(exc))
                elif not committed:
                    ledger.attempt_cancelled(
                        admission, reason=_abandon_reason(exc)
                    )
                elif not recorded:
                    ledger.attempt_failed(admission, exc, usage=observed_usage)
                raise
    with transport.attempt(provider, retry=_index_retry.get()) as usage:
        with stage_sending():
            check_send_guard()
            response = (client or httpx).post(url, **options)
        response.raise_for_status()
        body = response.json()
        if isinstance(body, dict) and isinstance(body.get("usage"), dict):
            usage.update(_extract_usage(body["usage"]))
        return body


def stream(provider, url, decode, **options):
    """Never replay a stream after the first emitted token."""
    check_send_guard()
    options["timeout"] = _options(provider)
    ledger = model_budget.current()
    if ledger is not None:
        yield from _stream_with_ledger(ledger, provider, url, decode, options)
        return
    for attempt in range(POLICIES[provider].retries + 1):
        check_send_guard()
        started = False
        try:
            with (
                transport.attempt(provider, retry=attempt > 0) as usage,
                stage_sending(),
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
            check_send_guard()


def _stream_with_ledger(ledger, provider, url, decode, options):
    """Ledger-aware streaming with the same pre-content retry boundary."""
    payload = options.get("json")
    model = payload.get("model") if isinstance(payload, dict) else None
    key = ledger.http_request_key(
        provider=provider, url=url, payload=payload, stream=True
    )
    with ledger.serialized(key):
        check_send_guard()
        admission = ledger.admit(key, provider=provider, model=model)
        if admission.reused:
            yield from admission.response or ()
            return
        collected = []
        for attempt in range(POLICIES[provider].retries + 1):
            check_send_guard()
            if attempt > 0:
                ledger.reserve_attempt(admission)
            begun = False
            committed = False
            emitted = False
            recorded = False

            def before_send():
                check_send_guard()
                remaining = ledger.check_send()
                if remaining is not None:
                    options["timeout"] = _options(provider, max_seconds=remaining)

            observed_usage = {}
            try:
                with transport.attempt(
                    provider, retry=attempt > 0, before_send=before_send
                ) as usage:
                    check_send_guard()
                    observed_usage = usage
                    ledger.attempt_started(admission)
                    begun = True
                    with stage_sending():
                        committed = True
                        with httpx.stream("POST", url, **options) as response:
                            response.raise_for_status()
                            for token in decode(response, usage):
                                ledger.check_deadline()
                                collected.append(token)
                                emitted = True
                                yield token
                            ledger.check_deadline()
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
                    ledger.attempt_failed(admission, exc, usage=observed_usage)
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
                check_send_guard()
            except BaseException as exc:
                if not begun:
                    ledger.abandon(admission, reason=_abandon_reason(exc))
                elif not committed:
                    ledger.attempt_cancelled(
                        admission, reason=_abandon_reason(exc)
                    )
                elif not recorded:
                    ledger.attempt_failed(admission, exc, usage=observed_usage)
                raise
