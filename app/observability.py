"""Optional local Langfuse export. Never pass application requests, prompts or attachments."""

import os
import re
import sys
from contextlib import contextmanager, suppress
from functools import lru_cache
from importlib.util import find_spec


def status():
    url = os.getenv("LANGFUSE_BASE_URL", "")
    if not url:
        return "disabled"
    if (
        not re.fullmatch(r"https?://127\.0\.0\.1:[0-9]{1,5}", url)
        or not 0 < int(url.rsplit(":", 1)[-1]) <= 65535
    ):
        return "invalid_local_url"
    if not all(os.getenv(k) for k in ("LANGFUSE_PUBLIC_KEY", "LANGFUSE_SECRET_KEY")):
        return "missing_keys"
    return "configured" if find_spec("langfuse") else "missing_sdk"


@lru_cache(maxsize=1)
def client():
    from langfuse import Langfuse

    return Langfuse(
        base_url=os.environ["LANGFUSE_BASE_URL"], environment="heartqa", sample_rate=1.0
    )


def metrics(result):
    trace = result["trace"]
    generation = trace.get("lingshu", {})
    # A visual observation can succeed without KB evidence. Only export outcome codes.
    outcomes = {
        f"{section}_status": generation[section]
        for section, allowed in (
            ("material", ("observed", "fallback", "local_only", "cancelled", "revoked")),
            ("answer", ("verified", "fallback")),
        )
        if generation.get(section) in allowed
    }
    data = {
        "status": result["status"],
        "elapsed_ms": trace.get("elapsed_ms"),
        "citations": len(result["citations"]),
        "generation_ms": generation.get("elapsed_ms"),
        "nodes": [
            {
                key: step[key]
                for key in (
                    "name",
                    "label",
                    "index",
                    "started_ms",
                    "elapsed_ms",
                    "status",
                    "selected",
                    "generator",
                    "parts",
                    "units",
                )
                if key in step
            }
            for step in trace.get("nodes", [])
        ],
        **outcomes,
        "parts": [
            {
                "selected": t.get("selected"),
                "decision": t["decision"].get("provider"),
                "reason": t["decision"].get("reason"),
                "decision_ms": t.get("decision_ms"),
                "retrieval_ms": t.get("retrieval_ms"),
                "generator": t.get("generator"),
                "vector_status": t.get("vectors", {}).get("status"),
                "rerank_choice": t.get("rerank_decision", {}).get("choice"),
                "rerank_decision_status": t.get("rerank_decision", {}).get("status"),
                "rerank_decision_ms": t.get("rerank_decision", {}).get("elapsed_ms"),
                "retrieval_api_calls": t.get("retrieval_api_calls", {}),
                "rerank_status": t.get("rerank", {}).get("status"),
                "rerank_ms": t.get("rerank", {}).get("elapsed_ms"),
                "rerank_model": t.get("rerank", {}).get("model"),
                "fallback": bool(t.get("fallback")),
            }
            for part in result.get("subanswers") or [result]
            for t in [part["trace"]]
        ],
    }
    # ledger.attach() runs before finish(); keep its content-free snapshot here so
    # the final root metadata update cannot replace it.
    if trace.get("model_budget") is not None:
        data["model_budget"] = trace["model_budget"]
    return data


@contextmanager
def trace(metadata=None):
    """Open the root chain used by one answer, or yield no-op telemetry.

    Langfuse is optional. An unavailable or misbehaving local collector must
    never turn a completed answer into an HTTP error.
    """
    if status() != "configured":
        yield None
        return
    manager = None
    try:
        manager = client().start_as_current_observation(
            name="heartqa.qa",
            as_type="chain",
            metadata=metadata or {},
        )
        span = manager.__enter__()
    except Exception:  # noqa: BLE001 - optional telemetry
        if manager is not None:
            with suppress(Exception):
                manager.__exit__(None, None, None)
        yield None
        return
    try:
        yield span
    except BaseException:
        error = sys.exc_info()
        with suppress(Exception):
            manager.__exit__(*error)
        raise
    else:
        with suppress(Exception):
            manager.__exit__(None, None, None)


@contextmanager
def node(span, name, metadata=None):
    """Create one live child span under the active QA trace."""
    if span is None or not getattr(span, "id", None):
        yield None
        return
    manager = None
    try:
        manager = client().start_as_current_observation(
            trace_context={"trace_id": span.trace_id, "parent_span_id": span.id},
            name=name,
            as_type="chain",
            metadata=metadata or {},
        )
        child = manager.__enter__()
    except Exception:  # noqa: BLE001
        if manager is not None:
            with suppress(Exception):
                manager.__exit__(None, None, None)
        yield None
        return
    try:
        yield child
    except BaseException:
        error = sys.exc_info()
        with suppress(Exception):
            manager.__exit__(*error)
        raise
    else:
        with suppress(Exception):
            manager.__exit__(None, None, None)


def node_metadata(span, metadata):
    if span is None:
        return
    with suppress(Exception):
        span.update(metadata=metadata)


def finish(span, result):
    """Attach final, content-free metrics to the already completed QA span."""
    if span is None:
        if status() == "configured":
            result["trace"]["langfuse"] = "unavailable"
        return
    result["trace"]["langfuse"] = getattr(span, "trace_id", "unavailable")
    with suppress(Exception):
        span.update(metadata=metrics(result))


def record(result):
    if status() != "configured":
        return
    try:
        with client().start_as_current_observation(
            name="heartqa.qa", as_type="chain", metadata=metrics(result)
        ) as span:
            result["trace"]["langfuse"] = span.trace_id
    except Exception:  # noqa: BLE001 - optional telemetry must not abort a completed answer
        result["trace"]["langfuse"] = "unavailable"
