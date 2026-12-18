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
        with self.lock:
            now = self.clock()
            while self.windows and next(iter(self.windows.values()))[0] <= now:
                self.windows.popitem(last=False)
            if key not in self.windows and len(self.windows) >= 8192:
                return 60
            end, count = self.windows.get(key, (now + 60, 0))
            if count >= self.limit:
                return max(1, math.ceil(end - now))
            self.windows[key] = (end, count + 1)
            return 0


@dataclass
class RequestBudget:
    ip: str
    guests: Window
    authenticated: bool = False


budget = ContextVar("heartqa_request_budget", default=None)


def mark_authenticated():
    scope = budget.get()
    if scope:
        scope.authenticated = True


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
    def attempt(self, provider, *, retry=False):
        counts = self.stats[provider]
        if not self.slots.acquire(timeout=1):
            with self.lock:
                counts["busy"] += 1
            raise httpx.PoolTimeout("Model gateway busy")
        try:
            scope = budget.get()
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
            finally:
                with self.lock:
                    counts["active"] -= 1
                    counts["elapsed_ms"] += round((time.monotonic() - start) * 1000)
                    counts["completed" if ok else "failed"] += 1
                    self._meter(counts, provider, usage)
        finally:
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


def _options(provider, timeout=None):
    policy = POLICIES[provider]
    seconds = setting(
        provider.upper() + "_TIMEOUT", int(timeout or policy.timeout), maximum=300
    )
    return httpx.Timeout(seconds, connect=min(seconds, policy.connect))


def post(provider, url, *, client=None, timeout=None, **options):
    options["timeout"] = _options(provider, timeout)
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
