"""Question-scoped model-call ledger: budget, reuse and content-free accounting.

A Ledger is bound for one question/request through a ContextVar.  While it is
active, ``gateway.post`` and ``gateway.stream`` consult it before a hosted-model
request and record the result afterwards.  Without an active ledger the gateway
takes its exact original path.

The six independent counters are:

``logical``   admitted gateway.post invocations, including cache hits
``attempts``  real transport calls (each attempt is one possible charge)
``success``   attempts that returned a usable structured JSON response
``failure``   attempts that ended with an HTTP, transport or decoding error
``retry``     attempts after the first attempt for the same request key
``reused``    logical calls answered from the per-question cache, without a send

Refusals before a send are counted separately in ``stop_counts``.  A request
key is a SHA-256 over canonical JSON containing provider, endpoint, model,
template, params, corpus version, subquestion, ordered candidates and the
question/user isolation tokens.  Raw questions, answers, users, candidate
text, credentials, exception messages and model text are never recorded in
the ledger trace.

An admitted non-cache call atomically reserves one attempt in ``admit``.  Only
``attempt_started`` converts it into a counted attempt; a pre-send failure
calls ``abandon`` to release the reservation, roll the logical count back and
record a stopped event.  A pre-content transport retry inside one streamed
logical call reserves again and marks later outcome events so that
:func:`reconcile` still derives exactly one logical call.

Failure policy (the ledger never retries by itself):

* 401/403 -> stop until ``resume()``; 402 -> stop until ``resume()``
* 429 -> cooldown using Retry-After (then implicit recovery)
* ConnectError / ConnectTimeout -> degrade without a hold (nothing was sent)
* ReadTimeout or a dropped connection after sending -> ``no_receipt``; stop
  until ``resume()`` because a retry could be charged twice
* the total deadline expiring before a send or between streamed tokens ->
  ``deadline_exceeded``; stop without retry or a success receipt (the per-read
  HTTP timeout is not a total deadline)
* 5xx, other 4xx, malformed JSON -> degrade (the caller falls back normally)

Enable the optional workflow hook with ``HEARTQA_MODEL_LEDGER=1``.  Its
limits come from ``HEARTQA_MODEL_MAX_ATTEMPTS`` and
``HEARTQA_MODEL_DEADLINE_MS``; ``HEARTQA_MODEL_TRAFFIC`` selects online or
offline accounting.  :func:`reconcile` is the offline receipt check: it
derives all six counters from the per-call events and rejects a snapshot
whose aggregate counters or per-provider buckets disagree.

Successful events with no reported usage carry ``usage_unknown: true`` and
``snapshot()["usage_unknown"]`` counts them; missing usage is never inferred.
A closed stream (``GeneratorExit``/cancellation) is one failed attempt named
``cancelled`` and is not retried.  The API layer advances each streaming step
inside :func:`ledger_scope` so one ledger spans answer plus ``lingshu.generate``
even though Starlette copies the context for every threadpool ``next()``.
"""

from __future__ import annotations

import copy
import hashlib
import json
import math
import os
import threading
import time
from collections.abc import Callable, Iterable, Iterator, Mapping
from contextlib import contextmanager
from contextvars import ContextVar
from concurrent.futures import CancelledError
from dataclasses import dataclass
from typing import Any

import httpx


ACCOUNTS = ("logical", "attempts", "success", "failure", "retry", "reused")
TRAFFIC = ("online", "offline")


class BudgetConfigError(ValueError):
    """Invalid HEARTQA_MODEL_* budget configuration when the ledger is enabled."""


@dataclass(frozen=True, slots=True)
class BudgetConfig:
    """Validated runtime configuration for question-scoped model budgets."""

    enabled: bool
    max_attempts: int | None = None
    deadline_ms: int | None = None
    traffic: str = "online"
    corpus_version: str = "unversioned"


class ModelCallStopped(httpx.HTTPError):
    """The ledger refused a send or stopped a live stream at its deadline.

    Subclassing HTTPError lets every existing provider adapter use its normal
    httpx fallback branch without needing new exception handling.  The stable
    ``reason`` remains the authoritative stop code after such a fallback.
    """

    def __init__(self, reason: str):
        super().__init__(reason)
        self.reason = reason


@dataclass(frozen=True)
class Decision:
    """Result of a budget deadline/eligibility pre-flight check."""

    allowed: bool
    reason: str
    remaining_attempts: int | None = None
    remaining_seconds: float | None = None


@dataclass(frozen=True)
class Failure:
    """A classified failed attempt and the recovery action it implies."""

    reason: str
    action: str
    status: int | None = None
    retry_after: float | None = None


@dataclass
class Admission:
    """One admitted logical call, either a cache hit or permission to send."""

    key: str
    provider: str | None = None
    model: str | None = None
    reused: bool = False
    response: Any = None
    attempt: int = 0
    started_at: float | None = None
    reserved: bool = False
    logical_pending: bool = False
    recorded: bool = False
    abandoned: bool = False


def canonical_json(value: Any) -> str:
    """Canonical JSON used as the input of request-key hashes."""
    return json.dumps(
        value,
        ensure_ascii=False,
        sort_keys=True,
        separators=(",", ":"),
        allow_nan=False,
    )


def request_key(
    *,
    provider: Any = None,
    model: Any = None,
    template: Any = None,
    params: Any = None,
    corpus_version: Any = None,
    subquestion: Any = None,
    candidates: Any = None,
    question: Any = None,
    user: Any = None,
    endpoint: Any = None,
) -> str:
    """Return the SHA-256 key for one logical model request.

    Ordered candidates are kept in order; every field takes part in the key.
    The serialized descriptor is not retained by the ledger.
    """
    descriptor = {
        "v": 1,
        "provider": provider,
        "endpoint": endpoint,
        "model": model,
        "template": template,
        "params": params,
        "corpus_version": corpus_version,
        "subquestion": subquestion,
        "candidates": candidates,
        "question": question,
        "user": user,
    }
    return hashlib.sha256(canonical_json(descriptor).encode("utf-8")).hexdigest()


def _digest_or_none(value: Any) -> str | None:
    if value is None:
        return None
    return hashlib.sha256(canonical_json(value).encode("utf-8")).hexdigest()


def _short_digest(value: str | None) -> str | None:
    return value[:16] if value else None


def _usage_view(usage: Any) -> dict[str, int]:
    """Only whitelisted, integer provider usage counters may enter a trace."""
    if not isinstance(usage, dict):
        return {}
    fields = (
        "prompt_tokens",
        "input_tokens",
        "completion_tokens",
        "output_tokens",
        "total_tokens",
    )
    out: dict[str, int] = {}
    for field in fields:
        value = usage.get(field)
        if type(value) is int and 0 <= value < 10**12:
            out[field] = value
    return out


def _reported_cost(usage: Any) -> float | None:
    """Keep an unreported amount missing; never estimate one here."""
    if not isinstance(usage, dict):
        return None
    for field in ("cost_cny", "cost", "total_cost", "amount_cny"):
        value = usage.get(field)
        if (
            type(value) in (int, float)
            and math.isfinite(value)
            and value >= 0
        ):
            return float(value)
    return None


def _retry_after(value: Any, default: float = 1.0) -> float:
    try:
        seconds = float(value)
    except (TypeError, ValueError):
        return default
    if math.isfinite(seconds) and seconds >= 0:
        return min(seconds, 3600.0)
    return default


def classify_status(status: int, retry_after: float | None = None) -> Failure:
    """Map an HTTP status to a stable reason code and recovery action."""
    if status in (401, 403):
        return Failure("auth_failed", "stop", status=status)
    if status == 402:
        return Failure("balance_insufficient", "stop", status=status)
    if status == 429:
        return Failure(
            "rate_limited",
            "cooldown",
            status=status,
            retry_after=_retry_after(retry_after),
        )
    if status == 408:
        return Failure("timeout", "degrade", status=status)
    if 500 <= status < 600:
        return Failure("upstream_unavailable", "degrade", status=status)
    if 400 <= status < 500:
        return Failure("request_rejected", "degrade", status=status)
    return Failure("http_error", "degrade", status=status)


def classify_exception(exc: BaseException) -> Failure:
    """Classify transport exceptions without reading their message text."""
    if isinstance(exc, CancelledError):
        # Cooperative stage cancellation is raised before any send; it is
        # not an unexpected provider failure.
        return Failure("stage_cancelled", "degrade")
    if isinstance(exc, GeneratorExit) or type(exc).__name__ == "CancelledError":
        # A consumer closed the stream or cancelled its task.  The request may
        # already have been sent, so count the attempt but do not auto-retry.
        return Failure("cancelled", "degrade")
    if isinstance(exc, ModelCallStopped) and exc.reason == "deadline_exceeded":
        return Failure("deadline_exceeded", "stop")
    if isinstance(exc, httpx.HTTPStatusError):
        response = exc.response
        retry_after = None
        if response is not None and response.headers:
            retry_after = response.headers.get("Retry-After")
        return classify_status(response.status_code, retry_after)
    if isinstance(exc, httpx.ConnectTimeout):
        # No connection was established, so no request could be charged.
        return Failure("timeout", "degrade")
    if isinstance(exc, httpx.ConnectError):
        return Failure("network_error", "degrade")
    if isinstance(exc, httpx.PoolTimeout):
        return Failure("gateway_busy", "degrade")
    if isinstance(exc, (TimeoutError, httpx.TimeoutException)):
        # A read/write timeout may follow a sent request: never auto retry.
        return Failure("no_receipt", "stop")
    if isinstance(exc, httpx.RemoteProtocolError):
        return Failure("no_receipt", "stop")
    if isinstance(exc, httpx.NetworkError):
        # Read/Write errors after the connection may follow a sent request.
        return Failure("no_receipt", "stop")
    if isinstance(exc, (ValueError, TypeError)):
        return Failure("invalid_response", "degrade")
    if isinstance(exc, httpx.HTTPError):
        return Failure("http_error", "degrade")
    return Failure("unexpected_error", "degrade")


def _infer_candidates(payload: Any) -> Any:
    """Best-effort ordered-candidate view of the structured request body."""
    if not isinstance(payload, dict):
        return None
    for field in ("documents", "input", "candidates"):
        if field in payload:
            return payload[field]
    return None


_current: ContextVar["Ledger | None"] = ContextVar("heartqa_model_ledger", default=None)


def current() -> "Ledger | None":
    """Return the active question ledger, if one is bound."""
    return _current.get()


@contextmanager
def ledger_scope(ledger: "Ledger | None") -> Iterator["Ledger | None"]:
    """Bind one ledger for the enclosed calls; restore the previous one."""
    token = _current.set(ledger)
    try:
        yield ledger
    finally:
        _current.reset(token)


class Ledger:
    """Budget, cache and sanitized accounting for one request/question."""

    def __init__(
        self,
        *,
        max_attempts: int | None = None,
        deadline: float | None = None,
        clock: Callable[[], float] = time.monotonic,
        traffic: str = "online",
        question: Any = None,
        user: Any = None,
        template: Any = "gateway",
        corpus_version: Any = None,
        subquestion: Any = None,
    ):
        if max_attempts is not None and (
            type(max_attempts) is not int or max_attempts < 0
        ):
            raise ValueError("max_attempts must be a non-negative integer or None")
        if traffic not in TRAFFIC:
            raise ValueError("traffic must be online or offline")
        if deadline is not None:
            if isinstance(deadline, bool) or not isinstance(deadline, (int, float)):
                raise ValueError("deadline must be a finite number or None")
            deadline = float(deadline)
            if not math.isfinite(deadline):
                raise ValueError("deadline must be finite")
        self.max_attempts = max_attempts
        self.deadline = deadline
        self.clock = clock
        self.traffic = traffic
        self.template = template
        self.corpus_version = corpus_version
        # Only digests are retained: raw question/user text never enters state.
        self._question_token = _digest_or_none(question)
        self._user_token = _digest_or_none(user)
        self._subquestion = subquestion
        self.started_at = float(clock())
        self._lock = threading.RLock()
        self._binding: ContextVar[dict[str, Any] | None] = ContextVar(
            f"heartqa_model_binding_{id(self)}", default=None
        )
        self._counts = dict.fromkeys(ACCOUNTS, 0)
        self._providers: dict[str, dict[str, int]] = {}
        self._stop_counts: dict[str, int] = {}
        self._events: list[dict[str, Any]] = []
        self._cache: dict[str, Any] = {}
        self._attempts_by_key: dict[str, int] = {}
        self._key_locks: dict[str, threading.Lock] = {}
        self._reserved = 0
        self._halted_by: str | None = None
        self._halt_until: float | None = None

    def __repr__(self) -> str:
        counts = self.counts
        return (
            f"<Ledger traffic={self.traffic!r} logical={counts['logical']} "
            f"attempts={counts['attempts']}>"
        )

    @property
    def counts(self) -> dict[str, int]:
        with self._lock:
            return dict(self._counts)

    @property
    def halted_by(self) -> str | None:
        with self._lock:
            self._refresh_halt_locked()
            return self._halted_by

    def _bump_locked(self, name: str, provider: str | None = None) -> None:
        self._counts[name] += 1
        if provider is not None:
            bucket = self._providers.setdefault(provider, dict.fromkeys(ACCOUNTS, 0))
            bucket[name] += 1

    def _refresh_halt_locked(self) -> None:
        if (
            self._halted_by is not None
            and self._halt_until is not None
            and self.clock() >= self._halt_until
        ):
            self._halted_by = None
            self._halt_until = None

    def _remaining_seconds_locked(self) -> float | None:
        if self.deadline is None:
            return None
        return max(0.0, self.deadline - self.clock())

    def _remaining_attempts_locked(self) -> int | None:
        if self.max_attempts is None:
            return None
        return max(
            0, self.max_attempts - self._counts["attempts"] - self._reserved
        )

    def preflight(
        self,
        *,
        provider: str | None = None,
        safe: bool = True,
        eligible: bool = True,
        has_key: bool = True,
    ) -> Decision:
        """Check safety, eligibility, key, stop state, deadline and budget.

        This is a read-only check.  ``admit`` uses the same predicates and
        records a stop reason when a request is refused.
        """
        with self._lock:
            self._refresh_halt_locked()
            remaining_attempts = self._remaining_attempts_locked()
            remaining_seconds = self._remaining_seconds_locked()
            if not safe:
                return Decision(False, "safety_blocked", remaining_attempts, remaining_seconds)
            if not eligible:
                return Decision(False, "request_ineligible", remaining_attempts, remaining_seconds)
            if not has_key:
                return Decision(False, "missing_key", remaining_attempts, remaining_seconds)
            if self._halted_by is not None:
                return Decision(False, self._halted_by, remaining_attempts, remaining_seconds)
            if self.deadline is not None and self.clock() >= self.deadline:
                return Decision(False, "deadline_exceeded", remaining_attempts, 0.0)
            if (
                self.max_attempts is not None
                and self._counts["attempts"] + self._reserved >= self.max_attempts
            ):
                return Decision(False, "budget_exhausted", 0, remaining_seconds)
            return Decision(True, "ok", remaining_attempts, remaining_seconds)

    def block(self, reason: str = "safety_blocked") -> None:
        """Halt all further admitted calls until ``resume`` is called."""
        with self._lock:
            self._halted_by = reason
            self._halt_until = None

    def resume(self) -> None:
        """Explicit operator recovery after a stop or receipt-less failure."""
        with self._lock:
            self._halted_by = None
            self._halt_until = None

    def record_refusal(self, reason: str, *, provider: str | None = None) -> None:
        """Record a caller-side pre-flight refusal (safety/ineligible/missing key)."""
        with self._lock:
            self._stop_counts[reason] = self._stop_counts.get(reason, 0) + 1
            self._add_event_locked(
                outcome="stopped", reason=reason, provider=provider
            )

    @contextmanager
    def bind(self, **overrides: Any) -> Iterator["Ledger"]:
        """Temporarily override key fields, e.g. one subquestion/candidate set."""
        allowed = {
            "comparison_arm",
            "model",
            "template",
            "params",
            "corpus_version",
            "subquestion",
            "candidates",
            "question",
            "user",
        }
        unknown = set(overrides) - allowed
        if unknown:
            raise TypeError(f"unknown ledger binding fields: {sorted(unknown)}")
        previous = self._binding.get() or {}
        token = self._binding.set({**previous, **overrides})
        try:
            yield self
        finally:
            self._binding.reset(token)

    @contextmanager
    def serialized(self, key: str) -> Iterator[None]:
        """Single-flight per key so concurrent identical calls send only once."""
        with self._lock:
            lock = self._key_locks.setdefault(key, threading.Lock())
        with lock:
            yield

    def request_key(self, **fields: Any) -> str:
        """Convenience wrapper around the module-level :func:`request_key`."""
        return request_key(**fields)

    def _binding_value(self, name: str, default: Any) -> Any:
        binding = self._binding.get() or {}
        return binding[name] if name in binding else default

    def http_request_key(
        self,
        *,
        provider: str,
        url: str | None = None,
        payload: Any = None,
        stream: bool = False,
    ) -> str:
        """Build the dedupe key for one gateway.post/gateway.stream payload."""
        body = payload if isinstance(payload, dict) else {}
        model = self._binding_value("model", body.get("model", provider))
        candidates = self._binding_value("candidates", _infer_candidates(payload))
        params = self._binding_value("params", payload)
        arm = self._binding_value("comparison_arm", None)
        if arm is not None:
            params = {"comparison_arm": arm, "payload": params}
        if stream:
            # A streamed completion and a POST body are not interchangeable.
            params = {"payload": params, "stream": True}
        return request_key(
            provider=provider,
            endpoint=url,
            model=model,
            template=self._binding_value("template", self.template),
            params=params,
            corpus_version=self._binding_value("corpus_version", self.corpus_version),
            subquestion=self._binding_value("subquestion", self._subquestion),
            candidates=candidates,
            question=self._binding_value("question", self._question_token),
            user=self._binding_value("user", self._user_token),
        )

    def _add_event_locked(
        self,
        *,
        outcome: str,
        reason: str,
        provider: str | None = None,
        key: str | None = None,
        model: str | None = None,
        attempt: int | None = None,
        reused: bool = False,
        started_at: float | None = None,
        status: int | None = None,
        usage: dict[str, int] | None = None,
        cost_cny: float | None = None,
        counts_logical: bool = True,
        usage_unknown: bool | None = None,
    ) -> None:
        event: dict[str, Any] = {
            "seq": len(self._events) + 1,
            "provider": provider,
            "outcome": outcome,
            "reason": reason,
            "request_hash": _short_digest(key),
            "model": model,
            "attempt": attempt,
            "reused": reused,
        }
        if started_at is not None:
            event["elapsed_ms"] = round(max(0.0, self.clock() - started_at) * 1000, 2)
        else:
            event["elapsed_ms"] = 0.0
        if status is not None:
            event["status"] = status
        if usage is not None:
            event["usage"] = usage
        if outcome == "success" or cost_cny is not None:
            event["cost_cny"] = cost_cny  # None means the provider did not report it
        if usage_unknown is not None:
            event["usage_unknown"] = usage_unknown
        if not counts_logical:
            # A transport retry inside one logical call has several outcome events.
            event["counts_logical"] = False
        self._events.append(event)

    def _deny_locked(
        self,
        reason: str,
        *,
        provider: str | None,
        key: str,
        model: str | None,
    ) -> None:
        self._stop_counts[reason] = self._stop_counts.get(reason, 0) + 1
        self._add_event_locked(
            outcome="stopped",
            reason=reason,
            provider=provider,
            key=key,
            model=model,
        )
        raise ModelCallStopped(reason)

    def admit(
        self, key: str, *, provider: str | None = None, model: str | None = None
    ) -> Admission:
        """Return a cache hit or permission to send one logical call.

        A cache hit bypasses deadline/attempt limits (no send is needed) but
        never a halt such as a safety block.  Refused requests are recorded in
        ``stop_counts`` and raise ModelCallStopped.
        """
        with self._lock:
            self._refresh_halt_locked()
            if self._halted_by is not None:
                self._deny_locked(
                    self._halted_by, provider=provider, key=key, model=model
                )
            if key in self._cache:
                self._bump_locked("logical", provider)
                self._bump_locked("reused", provider)
                self._add_event_locked(
                    outcome="reused",
                    reason="cache_hit",
                    provider=provider,
                    key=key,
                    model=model,
                    reused=True,
                )
                return Admission(
                    key=key,
                    provider=provider,
                    model=model,
                    reused=True,
                    response=copy.deepcopy(self._cache[key]),
                )
            admission = Admission(key=key, provider=provider, model=model)
            self._reserve_attempt_locked(admission)
            admission.logical_pending = True
            self._bump_locked("logical", provider)
            return admission

    def _reserve_attempt_locked(self, admission: Admission) -> None:
        """Atomically reserve one attempt slot without counting it yet."""
        self._refresh_halt_locked()
        if self._halted_by is not None:
            self._deny_locked(
                self._halted_by,
                provider=admission.provider,
                key=admission.key,
                model=admission.model,
            )
        if self.deadline is not None and self.clock() >= self.deadline:
            self._deny_locked(
                "deadline_exceeded",
                provider=admission.provider,
                key=admission.key,
                model=admission.model,
            )
        if (
            self.max_attempts is not None
            and self._counts["attempts"] + self._reserved >= self.max_attempts
        ):
            self._deny_locked(
                "budget_exhausted",
                provider=admission.provider,
                key=admission.key,
                model=admission.model,
            )
        self._reserved += 1
        admission.reserved = True

    def reserve_attempt(self, admission: Admission) -> None:
        """Reserve one more attempt for an already admitted logical call.

        A streamed gateway call may retry before yielding content.  Each retry
        goes through the same atomic reservation as the first attempt so even
        concurrent calls from other keys cannot exceed ``max_attempts``.
        """
        with self._lock:
            if admission.abandoned:
                raise RuntimeError("cannot reserve an abandoned admission")
            self._reserve_attempt_locked(admission)

    def abandon(self, admission: Admission, *, reason: str = "abandoned") -> None:
        """Undo a not-yet-sent logical call and record why it stopped.

        ``admit`` raises the logical counter and reserves an attempt; if no
        transport attempt could start (busy gateway, guest quota, deadline
        after the slot wait), both must be rolled back so the receipt still
        reconciles.  A failed earlier attempt already accounts for the logical
        call, so only the reservation is released in that case.
        """
        with self._lock:
            self._release_locked(admission, reason)

    def _release_locked(self, admission: Admission, reason: str) -> None:
        """Release an unsent admission once and record its stop reason."""
        if admission.abandoned:
            return
        if admission.reserved:
            self._reserved = max(0, self._reserved - 1)
            admission.reserved = False
        if admission.logical_pending:
            self._counts["logical"] -= 1
            if admission.provider is not None:
                bucket = self._providers.get(admission.provider)
                if bucket is not None:
                    bucket["logical"] -= 1
                    if not any(bucket.values()):
                        del self._providers[admission.provider]
            admission.logical_pending = False
        admission.abandoned = True
        self._stop_counts[reason] = self._stop_counts.get(reason, 0) + 1
        self._add_event_locked(
            outcome="stopped",
            reason=reason,
            provider=admission.provider,
            key=admission.key,
            model=admission.model,
        )

    def attempt_cancelled(
        self, admission: Admission, *, reason: str = "stage_cancelled"
    ) -> None:
        """Undo ``attempt_started`` when cancellation wins before the send.

        The gateway records ``attempt_started`` and then re-checks the stage
        cancellation gate as the final scheduling point before the transport
        call.  A cancellation observed there means the attempt never left the
        process: reverse the attempt/retry counters and the per-key attempt
        count, restore the admission's reservation, then record the same
        pre-send stop as :meth:`abandon` so the receipt still reconciles.
        """
        with self._lock:
            if admission.abandoned:
                return
            if admission.started_at is not None and admission.attempt:
                self._counts["attempts"] -= 1
                if admission.provider is not None:
                    bucket = self._providers.get(admission.provider)
                    if bucket is not None:
                        bucket["attempts"] -= 1
                if admission.attempt > 1:
                    self._counts["retry"] -= 1
                    if admission.provider is not None:
                        bucket = self._providers.get(admission.provider)
                        if bucket is not None:
                            bucket["retry"] -= 1
                    self._attempts_by_key[admission.key] = admission.attempt - 1
                else:
                    self._attempts_by_key.pop(admission.key, None)
                admission.attempt = 0
                admission.started_at = None
                if not admission.reserved:
                    admission.reserved = True
                    self._reserved += 1
            self._release_locked(admission, reason)

    def check_send(self) -> float | None:
        """Re-check halt and deadline after a slot wait, before sending.

        Returns the remaining deadline seconds (``None`` when no deadline is
        configured).  Callers record a stopped event via :meth:`abandon` when
        this raises :class:`ModelCallStopped`.
        """
        with self._lock:
            self._refresh_halt_locked()
            if self._halted_by is not None:
                raise ModelCallStopped(self._halted_by)
            remaining = self._remaining_seconds_locked()
            if (
                self.deadline is not None
                and remaining is not None
                and remaining <= 0.0
            ):
                raise ModelCallStopped("deadline_exceeded")
            return remaining

    def check_deadline(self) -> None:
        """Stop when the total wall-clock deadline has expired.

        A per-read timeout is not a total deadline.  Check this after a
        buffered response arrives and at every live-stream token boundary
        (also before recording success).  This method does not consult general
        halt/cooldown state: another caller's halt retains its own
        admission-time policy.
        """
        if self.deadline is None:
            return
        with self._lock:
            if self.clock() >= self.deadline:
                raise ModelCallStopped("deadline_exceeded")

    def check_stream_deadline(self) -> None:
        """Backward-compatible name for the streaming deadline check."""
        self.check_deadline()

    def attempt_started(self, admission: Admission) -> int:
        """Record one real transport attempt; return its one-based attempt no."""
        with self._lock:
            if admission.abandoned:
                raise RuntimeError("cannot start an abandoned admission")
            if not admission.reserved:
                self._reserve_attempt_locked(admission)
            self._reserved -= 1
            admission.reserved = False
            previous = self._attempts_by_key.get(admission.key, 0)
            if previous:
                self._bump_locked("retry", admission.provider)
            admission.attempt = previous + 1
            admission.started_at = self.clock()
            self._attempts_by_key[admission.key] = admission.attempt
            self._bump_locked("attempts", admission.provider)
            return admission.attempt

    def attempt_succeeded(
        self, admission: Admission, body: Any, usage: Any = None
    ) -> None:
        """Record a usable structured response and cache it for this ledger."""
        view = _usage_view(usage)
        cost = _reported_cost(usage)
        with self._lock:
            counts_logical = not admission.recorded
            admission.recorded = True
            admission.logical_pending = False
            self._bump_locked("success", admission.provider)
            self._add_event_locked(
                outcome="success",
                reason="ok",
                provider=admission.provider,
                key=admission.key,
                model=admission.model,
                attempt=admission.attempt,
                started_at=admission.started_at,
                status=200,
                usage=view,
                cost_cny=cost,
                counts_logical=counts_logical,
                usage_unknown=not view,
            )
            self._cache[admission.key] = copy.deepcopy(body)

    def attempt_failed(
        self, admission: Admission, exc: BaseException, usage: Any = None
    ) -> Failure:
        """Record a failed attempt, classify it and apply stop/cooldown policy.

        When a provider response already arrived before a post-response stop
        (such as a total wall-clock deadline expiry), whitelisted billing
        counters and reported cost are preserved on the failure event without
        caching or returning the response body.
        """
        failure = classify_exception(exc)
        view = _usage_view(usage)
        cost = _reported_cost(usage)
        with self._lock:
            counts_logical = not admission.recorded
            admission.recorded = True
            admission.logical_pending = False
            self._bump_locked("failure", admission.provider)
            self._add_event_locked(
                outcome="failure",
                reason=failure.reason,
                provider=admission.provider,
                key=admission.key,
                model=admission.model,
                attempt=admission.attempt,
                started_at=admission.started_at,
                status=failure.status,
                usage=view or None,
                cost_cny=cost,
                counts_logical=counts_logical,
            )
            if failure.action == "stop":
                self._halted_by = failure.reason
                self._halt_until = None
            elif failure.action == "cooldown":
                self._halted_by = failure.reason
                self._halt_until = self.clock() + (failure.retry_after or 0.0)
        return failure

    def snapshot(self) -> dict[str, Any]:
        """Return a JSON-serializable, content-free account of this ledger."""
        with self._lock:
            self._refresh_halt_locked()
            return {
                "version": 1,
                "traffic": self.traffic,
                "counts": dict(self._counts),
                "providers": {
                    name: dict(values) for name, values in self._providers.items()
                },
                "stop_counts": dict(self._stop_counts),
                "halted_by": self._halted_by,
                "retry_after_ms": (
                    None
                    if self._halt_until is None
                    else round(max(0.0, self._halt_until - self.clock()) * 1000, 2)
                ),
                "remaining_attempts": self._remaining_attempts_locked(),
                "reserved_attempts": self._reserved,
                "remaining_deadline_ms": (
                    None
                    if self.deadline is None
                    else round(self._remaining_seconds_locked() * 1000, 2)
                ),
                "elapsed_ms": round((self.clock() - self.started_at) * 1000, 2),
                "cache_entries": len(self._cache),
                "usage_unknown": sum(
                    1 for event in self._events if event.get("usage_unknown") is True
                ),
                "events": copy.deepcopy(self._events),
            }

    def attach(self, span: Any) -> bool:
        """Optionally add the content-free snapshot to a Langfuse span.

        Telemetry is best effort: an unavailable or broken collector never
        changes an answer or raises.  Returns True only when update succeeded.
        """
        if span is None:
            return False
        try:
            span.update(metadata={"model_budget": self.snapshot()})
            return True
        except Exception:  # noqa: BLE001 - optional telemetry must never fail a request
            return False


def _env_truthy(raw: str | None) -> bool:
    return (raw or "").strip().lower() in {"1", "true", "yes", "on"}


def _env_int(name: str) -> int | None:
    raw = os.getenv(name)
    if raw is None or not raw.strip():
        return None
    try:
        return int(raw)
    except ValueError:
        raise BudgetConfigError(f"{name} must be an integer") from None


def load_env_config() -> BudgetConfig:
    """Parse and validate HEARTQA_MODEL_* budget settings.

    When HEARTQA_MODEL_LEDGER is disabled, other HEARTQA_MODEL_* variables are
    ignored so the default off-by-default path retains its exact behavior.
    When enabled, invalid limits or traffic values fail closed with
    :class:`BudgetConfigError` (a :class:`ValueError` subclass).
    """
    if not _env_truthy(os.getenv("HEARTQA_MODEL_LEDGER")):
        return BudgetConfig(enabled=False)
    max_attempts = _env_int("HEARTQA_MODEL_MAX_ATTEMPTS")
    deadline_ms = _env_int("HEARTQA_MODEL_DEADLINE_MS")
    if max_attempts is not None and max_attempts < 0:
        raise BudgetConfigError("HEARTQA_MODEL_MAX_ATTEMPTS must be non-negative")
    if deadline_ms is not None and deadline_ms < 0:
        raise BudgetConfigError("HEARTQA_MODEL_DEADLINE_MS must be non-negative")
    traffic = (os.getenv("HEARTQA_MODEL_TRAFFIC") or "").strip().lower() or "online"
    if traffic not in TRAFFIC:
        raise BudgetConfigError("HEARTQA_MODEL_TRAFFIC must be online or offline")
    return BudgetConfig(
        enabled=True,
        max_attempts=max_attempts,
        deadline_ms=deadline_ms,
        traffic=traffic,
        corpus_version=os.getenv("HEARTQA_MODEL_CORPUS_VERSION") or "unversioned",
    )


@contextmanager
def answer_ledger(q: Any) -> Iterator["Ledger | None"]:
    """Optional workflow hook: one ledger for the whole question.

    Disabled by default.  With HEARTQA_MODEL_LEDGER unset this yields None and
    changes nothing.  When enabled it opens a question-scoped ledger whose
    ContextVar is inherited by every subquestion/model call in the workflow.
    Re-entering for the same question reuses the active ledger, so a caller
    can keep one budget scope around both ``answer`` and any later
    ``lingshu.generate`` streaming work.
    """
    text = getattr(q, "question", q)
    active = current()
    if active is not None and active._question_token == _digest_or_none(text):
        yield active
        return
    config = load_env_config()
    if not config.enabled:
        yield None
        return
    clock = time.monotonic
    deadline = (
        clock() + config.deadline_ms / 1000
        if config.deadline_ms and config.deadline_ms > 0
        else None
    )
    ledger = Ledger(
        max_attempts=config.max_attempts,
        deadline=deadline,
        clock=clock,
        traffic=config.traffic,
        question=text,
        template="heartqa.workflow",
        corpus_version=config.corpus_version,
    )
    with ledger_scope(ledger):
        yield ledger


def aggregate(ledgers: Iterable[Ledger]) -> dict[str, dict[str, Any]]:
    """Sum ledger snapshots per traffic class; online and offline never mix."""
    grouped: dict[str, dict[str, Any]] = {name: {} for name in TRAFFIC}
    for ledger in ledgers:
        snap = ledger.snapshot()
        bucket = grouped.setdefault(snap["traffic"], {})
        counts = bucket.setdefault("counts", dict.fromkeys(ACCOUNTS, 0))
        for name in ACCOUNTS:
            counts[name] += snap["counts"][name]
        bucket["ledgers"] = bucket.get("ledgers", 0) + 1
    return grouped


def reconcile(snapshot: Mapping[str, Any]) -> dict[str, int]:
    """Validate aggregated ledger counters against its per-call receipts."""
    events = snapshot.get("events") or []
    counts = snapshot.get("counts") or {}
    derived = dict.fromkeys(ACCOUNTS, 0)
    providers: dict[str, dict[str, int]] = {}
    stop_counts: dict[str, int] = {}

    for event in events:
        outcome = event.get("outcome")
        provider = event.get("provider")
        if outcome == "stopped":
            reason = str(event.get("reason"))
            stop_counts[reason] = stop_counts.get(reason, 0) + 1
            continue
        if outcome not in ("success", "failure", "reused"):
            continue
        provider_bucket = None
        if provider is not None:
            provider_bucket = providers.setdefault(
                provider, dict.fromkeys(ACCOUNTS, 0)
            )
        if event.get("counts_logical", True):
            derived["logical"] += 1
            if provider_bucket is not None:
                provider_bucket["logical"] += 1
        if outcome == "reused":
            derived["reused"] += 1
            if provider_bucket is not None:
                provider_bucket["reused"] += 1
            continue
        attempt = int(event.get("attempt") or 0)
        for name in ("attempts", outcome):
            derived[name] += 1
            if provider_bucket is not None:
                provider_bucket[name] += 1
        if attempt > 1:
            derived["retry"] += 1
            if provider_bucket is not None:
                provider_bucket["retry"] += 1

    if any(counts.get(name) != derived[name] for name in ACCOUNTS):
        raise ValueError("ledger receipt does not reconcile with counts")
    if providers != (snapshot.get("providers") or {}):
        raise ValueError("ledger receipt does not reconcile with providers")
    if stop_counts != (snapshot.get("stop_counts") or {}):
        raise ValueError("ledger receipt does not reconcile with stop_counts")
    if "usage_unknown" in snapshot:
        unknown = sum(
            1 for event in events if event.get("usage_unknown") is True
        )
        if snapshot["usage_unknown"] != unknown:
            raise ValueError("ledger receipt does not reconcile with usage_unknown")
    return dict(derived)
