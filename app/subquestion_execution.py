"""Shared subquestion execution for the serial graph and parallel stages."""

from __future__ import annotations

import os
import re
import threading
import time
from concurrent.futures import FIRST_COMPLETED, ThreadPoolExecutor, wait
from contextlib import contextmanager
from contextvars import Context, copy_context
from typing import Any

from fastapi import HTTPException

from . import chain, entity_roles, model_budget, qa, review_assembly, subquestion_result
from .compound import QUESTION_WORD, context_for, needs_previous as _compound_needs_previous
from .gateway import check_stage, stage_cancel
from .graph import GraphUnavailable


PARALLEL_ENV = "ECG_PARALLEL_SUBQUESTIONS"
_UNSET = object()


class StageTimeout(TimeoutError):
    """A parallel subquestion stage did not finish before its deadline."""


def parallel_enabled():
    """The #3 switch keeps its exact value semantics: only ``1`` enables it."""
    return os.getenv(PARALLEL_ENV, "").strip() == "1"


# ---------------------------------------------------------------------------
# Request context and one-unit execution
# ---------------------------------------------------------------------------


@contextmanager
def unit_scope(current, index, ledger=_UNSET):
    """Bind the request ledger and one subquestion identity for one task.

    ``ledger`` may be passed explicitly so a worker thread never depends on
    ContextVar inheritance.  The binding shape stays the one main uses for
    request-key isolation: 0-based ``index`` plus the subquestion text.
    """
    resolved = model_budget.current() if ledger is _UNSET else ledger
    with model_budget.ledger_scope(resolved) as scope:
        if resolved is None:
            yield None
            return
        with resolved.bind(
            subquestion={"index": index, "text": current.question}
        ):
            yield scope


def answer_attempt(
    current,
    index,
    *,
    recall,
    reviewer,
    compound=False,
    ledger=_UNSET,
):
    """One subquestion's ordinary answer attempt inside its request scope."""
    with unit_scope(current, index, ledger=ledger):
        return qa._answer_one(
            current, recall, reviewer=reviewer, compound=compound
        )


def needs_retry(question, result):
    """Main's auto-mode backup decision, shared by both schedules."""
    view = subquestion_result.view(result)
    jev = view.get("route_provider") == "jev"
    return (
        question.mode == "auto"
        and result["status"] == "insufficient"
        and (
            view.get("route_backup") in {"rag", "sag", "hybrid"}
            if jev
            else view.get("selected") in {"rag", "sag"}
        )
        and view.get("review_decision") in {None, "reject", "accept"}
        and view.get("gap") != "unsupported_aspect"
        and not view.get("fallback")
    )


def retry_result(
    current,
    original,
    index,
    *,
    recall,
    reviewer,
    compound=False,
    ledger=_UNSET,
):
    """Run main's backup mode and return the chosen result with attempt trace."""
    view = subquestion_result.view(original)
    orig_trace = (
        original.get("trace") if isinstance(original.get("trace"), dict) else {}
    )
    first = view.get("selected")
    jev = view.get("route_provider") == "jev"
    other = view.get("route_backup") if jev else ("sag" if first == "rag" else "rag")
    second = current.model_copy(
        update={"mode": other, "decision": "jev" if jev else "local"}
    )
    try:
        candidate = answer_attempt(
            second,
            index,
            recall=recall,
            reviewer=reviewer,
            compound=compound,
            ledger=ledger,
        )
    except HTTPException as exc:
        if other not in {"sag", "hybrid"} or not isinstance(
            exc.__cause__, GraphUnavailable
        ):
            raise
        candidate = None
    chosen = candidate if candidate and candidate["status"] == "answered" else original

    def attempt(mode, item):
        step = {"mode": mode, "status": item["status"] if item else "unavailable"}
        trace = (
            item.get("trace")
            if isinstance(item, dict) and isinstance(item.get("trace"), dict)
            else {}
        )
        if "review" in trace:
            step["review"] = trace["review"]
        for field in ("rerank_decision", "rerank", "retrieval_api_calls"):
            if field in trace:
                step[field] = trace[field]
        return step

    durations = [
        t["retrieval_ms"]
        for x in (original, candidate)
        if isinstance(x, dict)
        for t in (x.get("trace") if isinstance(x.get("trace"), dict) else {},)
        if t.get("retrieval_ms") is not None
    ]
    decision = orig_trace.get("decision")
    if not isinstance(decision, dict):
        decision = {"provider": view.get("route_provider") or "none"}
        if view.get("route_backup") is not None:
            decision["backup"] = view["route_backup"]
    chosen.setdefault("trace", {}).update(
        requested="auto",
        decision=decision,
        decision_ms=orig_trace.get("decision_ms"),
        attempts=[attempt(first, original), attempt(other, candidate)],
        retrieval_api_calls=qa.call_totals([original, candidate]),
        retrieval_ms=round(sum(durations), 3) if durations else None,
    )
    return chosen


def run_unit(
    current,
    index,
    *,
    recall,
    reviewer,
    compound=True,
    ledger=_UNSET,
):
    """One subquestion including its conditional backup attempt (worker path)."""
    result = answer_attempt(
        current,
        index,
        recall=recall,
        reviewer=reviewer,
        compound=compound,
        ledger=ledger,
    )
    if needs_retry(current, result):
        result = retry_result(
            current,
            result,
            index,
            recall=recall,
            reviewer=reviewer,
            compound=compound,
            ledger=ledger,
        )
    return result


# ---------------------------------------------------------------------------
# Result collection and ordered citation-budget settlement
# ---------------------------------------------------------------------------


def direct_ids(item):
    """Directly cited card ids of one result (claims are the only source)."""
    return {
        pid
        for claim in item.get("claims") or ()
        for pid in claim.get("citations") or ()
    }


def used_citations(parts):
    """Distinct directly cited ids already settled by earlier subquestions."""
    return set().union(*(direct_ids(part) for part in parts)) if parts else set()


def attach_plan_trace(item, role_plan, planner):
    """Attach main's per-subquestion role/plan identity to one result trace.

    The #28 business contract is authoritative; the trace update below is the
    optional diagnostic projection.  ``target_entities`` keeps the contract's
    string shape and the review-shadow flag uses the single #20 entry point
    (``review_assembly.shadow_enabled``) after #25.
    """
    trace = item.setdefault("trace", {})
    contract = subquestion_result.get(item)
    if contract is not None:
        targets = list(contract.get("target_entities") or ())
    else:
        targets = role_plan.get("targets") or trace.get("entities") or ()
    trace.update(
        roles=role_plan["mentions"],
        planner=planner,
        target_entities=list(targets),
        candidate_entities=role_plan["candidates"],
    )
    if role_plan.get("depends_on"):
        trace.update(
            depends_on=role_plan["depends_on"], reference=role_plan["reference"]
        )
    if review_assembly.shadow_enabled():
        # Record only what the legacy planner already resolved.  The #11/#20
        # review shadow reads these fields; the answer path never does.
        reference_failed = (
            contract.get("reference_failed")
            if contract is not None
            else role_plan.get("missing_context")
        )
        if reference_failed:
            trace["reference_failed"] = True
        if role_plan.get("antecedent") is not None and not role_plan.get("depends_on"):
            trace["depends_on"] = int(role_plan["antecedent"]) + 1
    if contract is not None and contract.get("chain_endpoint"):
        trace["chain_endpoint"] = contract["chain_endpoint"]
    return trace


def merge_part(parts, units, current, explicit, result, context_sources=None):
    """Append one settled result in order, with main's previous/part shape."""
    sub_id = len(parts) + 1
    view = subquestion_result.view(result)
    sources = view.get("context_sources") or context_sources
    if sources:
        result.setdefault("trace", {})["context_sources"] = list(sources)
    for claim in result.get("claims") or ():
        claim["subquestion_id"] = sub_id
    if view.get("chain_endpoint"):
        previous = [view["chain_endpoint"]]
    elif (
        current.context_entity
        and explicit
        and view.get("intent") == "comparison"
    ):
        previous = [*explicit, current.context_entity]
    else:
        previous = explicit or (
            [current.context_entity]
            if current.context_entity
            else list(view.get("entities") or ())
        )
    return list(dict.fromkeys(previous)), {
        "id": sub_id,
        "question": units[sub_id - 1],
        **result,
    }

def initial_stage_limit(q_limit, used, unit_count, stage):
    """Conservative shared probe budget for one independent stage."""
    reserved = unit_count - (stage[-1] + 1)
    available = max(q_limit - len(used) - reserved, 1)
    return available, max(1, available - (len(stage) - 1))


def settled_limit(current_limit, remaining, stage_length, position):
    """The limit serial prepare would give after actual earlier consumption."""
    return min(
        current_limit,
        max(1, remaining - (stage_length - position - 1)),
    )


# ---------------------------------------------------------------------------
# Scheduling helpers and staged parallel execution (issue #3 semantics)
# ---------------------------------------------------------------------------


REFERENCE_SURFACE = re.compile(
    r"(?:这个|该|此|这种|这些|上述|那个)(?:波群|波形)"
    r"|(?:这一|这个|该|这种|此)(?:心律|节律)"
    r"|(?:这个|该|这项|这种|此)(?:检查|记录|监测)"
    r"|(?:这种|这个|该)(?:现象|干扰)"
)


def needs_previous(text, catalogue):
    """Whether a subquestion needs an earlier answer or subject (main + #3 form)."""
    return bool(
        _compound_needs_previous(text, catalogue)
        or entity_roles.REF.search(text)
    )


def _depends_on_earlier(text, plan, catalogue):
    """Mirror the dependency triggers used by prepare and entity_roles.follow."""
    if plan.get("named_term"):
        return False
    targets = plan.get("targets") or []
    if (
        plan.get("antecedent") is not None
        or plan.get("depends_on")
        or plan.get("reference")
        or plan.get("missing_context")
    ):
        return True
    if entity_roles.REF.search(text) or REFERENCE_SURFACE.search(text):
        return True
    if plan.get("intent") == "comparison" and len(targets) < 2:
        return True
    if not targets and text.startswith("并") and QUESTION_WORD.search(text):
        return True
    if not targets and re.search(
        r"佩戴|检查时|检查当天|做这|该记录|分别(?:反映|代表)", text
    ):
        return True
    if not targets and not entity_roles.DEICTIC.match(text):
        path = chain.plan(text, leading=True)
        if path and path.spans and path.spans[0][0] == 0:
            return True
    return needs_previous(text, catalogue)


def stage_units(units, catalogue, plans=None):
    """Group consecutive independent units; dependent units always run alone."""
    stages, current = [], []
    for index, text in enumerate(units):
        plan = plans[index] if plans is not None else {}
        if _depends_on_earlier(text, plan, catalogue):
            if current:
                stages.append(current)
                current = []
            stages.append([index])
        else:
            current.append(index)
    if current:
        stages.append(current)
    return stages


def run_parallel(items, run, *, max_workers=4, timeout=None, context=None):
    """Run ``run(item)`` in threads with one copied Context per task.

    Context variables are copied explicitly: ThreadPoolExecutor workers do
    not inherit them.  Every copy shares the same ledger object (the budget
    is request-wide), while subquestion bindings stay task-local.  On
    timeout or a raised exception, pending futures are cancelled and the
    gateway rejects new sends. Running tasks drain before returning, so
    timeout signals cancellation rather than bounding cleanup duration.
    Results keep input order.
    """
    items = list(items)
    if not items:
        return []
    if len(items) == 1 and timeout is None:
        return [run(items[0])]
    parent = context if context is not None else copy_context()
    executor = ThreadPoolExecutor(
        max_workers=max(1, min(len(items), max_workers)),
        thread_name_prefix="heartqa-subquestion",
    )
    pending = {}
    results: list[Any] = [None] * len(items)
    cancelled = threading.Event()

    def worker(item):
        token = stage_cancel.set(cancelled)
        try:
            check_stage()
            return run(item)
        finally:
            stage_cancel.reset(token)

    try:
        for position, item in enumerate(items):
            future = executor.submit(parent.copy().run, worker, item)
            pending[future] = position
        deadline = None if timeout is None else time.monotonic() + max(0.0, timeout)
        while pending:
            remaining = (
                None if deadline is None else max(0.0, deadline - time.monotonic())
            )
            done, _ = wait(
                set(pending), timeout=remaining, return_when=FIRST_COMPLETED
            )
            if not done:
                raise StageTimeout(
                    f"subquestion stage exceeded {timeout}s"
                )
            for future in done:
                position = pending.pop(future)
                results[position] = future.result()
        return results
    except BaseException:
        cancelled.set()
        for future in list(pending):
            future.cancel()
        raise
    finally:
        executor.shutdown(wait=True, cancel_futures=True)
