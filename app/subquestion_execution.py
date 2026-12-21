"""Shared subquestion execution and settlement for serial and parallel paths (#27).

The serial graph nodes (``retrieve``/``retry``/``collect``) and the opt-in
parallel ``batch`` path differ only in scheduling.  Both use the functions in
this module for answer attempts, retries, contract writes and final citation
settlement, so the two paths cannot diverge in retry or budget accounting.

Request budget ledger
---------------------
``workflow.answer`` opens one ``model_budget.Ledger`` per request through a
ContextVar.  Scheduling code reads that object once with
``model_budget.current()`` and explicitly passes it into :func:`run_unit` /
:func:`run_parallel`.  Every parallel task starts from ``copy_context()`` (so
other request-scoped ContextVars such as the retrieval experiment and gateway
budget propagate) and wraps its work in :func:`unit_scope`, which enters
``model_budget.ledger_scope(ledger)`` for the explicitly passed ledger and
binds that ledger's per-subquestion subquestion token.  Workers therefore
share the same ledger object even if a thread-pool context were started
without an inherited ContextVar, and every real attempt (probes and final
reruns) is admitted/recorded against it.

Parallel failures
-----------------
:func:`run_parallel` cancels unfinished futures and shuts the executor down when
a task times out or raises.  A task that has already started cannot be killed
in Python, but no queued task is started after cancellation and the executor
is released.
"""

from __future__ import annotations

import re
from concurrent.futures import FIRST_EXCEPTION, ThreadPoolExecutor, wait
from contextlib import contextmanager, nullcontext
from contextvars import copy_context

from fastapi import HTTPException

from . import chain, entity_roles, model_budget, qa, subquestion_result
from .compound import needs_previous
from .graph import GraphUnavailable

_UNSET = object()

REFERENCE_SURFACE = re.compile(
    r"(?:这个|该|此|这种|这些|上述|那个)(?:波群|波形)"
    r"|(?:这一|这个|该|这种|此)(?:心律|节律)"
    r"|(?:这个|该|这项|这种|此)(?:检查|记录|监测)"
    r"|(?:这种|这个|该)(?:现象|干扰)"
)


class SubquestionTimeout(TimeoutError):
    """Raised when parallel subquestion work exceeds its optional deadline."""

    def __init__(self, pending):
        self.pending = list(pending)
        super().__init__(
            f"subquestion execution timed out with {len(self.pending)} pending task(s)"
        )


@contextmanager
def unit_scope(current, index, ledger=_UNSET):
    """Bind the request ledger (explicitly) and one subquestion identity."""

    if ledger is _UNSET:
        ledger = model_budget.current()
    scope = (
        model_budget.ledger_scope(ledger)
        if ledger is not None
        else nullcontext()
    )
    with scope:
        if ledger is None:
            yield None
            return
        with ledger.bind(
            subquestion={"index": index, "text": current.question}
        ):
            yield ledger


def answer_attempt(
    current,
    recall,
    *,
    reviewer,
    index,
    compound=True,
    ledger=_UNSET,
):
    """Run one retrieval/generation attempt inside the subquestion scope."""

    with unit_scope(current, index, ledger=ledger):
        return qa._answer_one(
            current,
            recall,
            reviewer=reviewer,
            compound=compound,
        )


def needs_retry(question, result):
    """Whether an auto-mode insufficient result should try the backup route."""

    trace = result.get("trace") or {}
    choice = trace.get("decision") or {"provider": "none"}
    jev = choice.get("provider") == "jev"
    return (
        question.mode == "auto"
        and result.get("status") == "insufficient"
        and (
            choice.get("backup") in {"rag", "sag", "hybrid"}
            if jev
            else trace.get("selected") in {"rag", "sag"}
        )
        and (trace.get("review") or {}).get("decision") in {None, "reject", "accept"}
        and trace.get("gap") != "unsupported_aspect"
        and not trace.get("fallback")
    )


def retry_result(
    current,
    original,
    compound,
    recall,
    reviewer,
    index,
    ledger=_UNSET,
):
    """Try the alternate route once and return the selected result with trace."""

    original_trace = original.get("trace") or {}
    first = original_trace.get("selected")
    decision = original_trace.get("decision") or {"provider": "none"}
    jev = decision.get("provider") == "jev"
    other = (
        decision.get("backup")
        if jev
        else ("sag" if first == "rag" else "rag")
    )
    second = current.model_copy(
        update={"mode": other, "decision": "jev" if jev else "local"}
    )
    try:
        candidate = answer_attempt(
            second,
            recall,
            reviewer=reviewer,
            index=index,
            compound=compound,
            ledger=ledger,
        )
    except HTTPException as exc:
        if other not in {"sag", "hybrid"} or not isinstance(
            exc.__cause__, GraphUnavailable
        ):
            raise
        candidate = None
    chosen = (
        candidate
        if candidate and candidate.get("status") == "answered"
        else original
    )

    def attempt(mode, item):
        trace = (item or {}).get("trace") or {}
        step = {"mode": mode, "status": item["status"] if item else "unavailable"}
        if item and "review" in trace:
            step["review"] = trace["review"]
        if item:
            for field in ("rerank_decision", "rerank", "retrieval_api_calls"):
                if field in trace:
                    step[field] = trace[field]
        return step

    durations = [
        trace
        for trace in (
            (item.get("trace") or {}).get("retrieval_ms")
            for item in (original, candidate)
            if item
        )
        if trace is not None
    ]
    chosen.setdefault("trace", {}).update(
        requested="auto",
        decision=original_trace.get("decision"),
        decision_ms=original_trace.get("decision_ms"),
        attempts=[attempt(first, original), attempt(other, candidate)],
        retrieval_api_calls=qa.call_totals([original, candidate]),
        retrieval_ms=round(sum(durations), 3) if durations else None,
    )
    return chosen


def run_unit(
    current,
    recall,
    reviewer,
    index,
    ledger=_UNSET,
    *,
    compound=True,
    retry=True,
):
    """Run one subquestion attempt and its optional retry in the unit scope."""

    result = answer_attempt(
        current,
        recall,
        reviewer=reviewer,
        index=index,
        compound=compound,
        ledger=ledger,
    )
    if retry and needs_retry(current, result):
        result = retry_result(
            current,
            result,
            compound,
            recall,
            reviewer,
            index,
            ledger=ledger,
        )
    return result


def _invoke_in_ledger(worker, payload, ledger):
    """Run one task with the explicitly passed request ledger active."""

    if ledger is None:
        return worker(payload, None)
    with model_budget.ledger_scope(ledger):
        return worker(payload, ledger)


def run_parallel(tasks, worker, *, ledger=_UNSET, timeout=None, max_workers=4):
    """Run ``tasks`` (mapping key -> payload) with per-task copied contexts.

    ``worker(payload, ledger)`` receives the same explicitly passed request
    ledger object for every task.  Each task runs in its own ``copy_context()``
    so mutable ContextVar scopes never leak between concurrent subquestions.
    On timeout or any exception, unfinished futures are cancelled and the
    executor is shut down (``cancel_futures=True``) before the original
    exception/timeout is re-raised.
    """

    if ledger is _UNSET:
        ledger = model_budget.current()
    tasks = dict(tasks)
    if not tasks:
        return {}
    if len(tasks) == 1:
        key, payload = next(iter(tasks.items()))
        return {key: _invoke_in_ledger(worker, payload, ledger)}

    pool = ThreadPoolExecutor(
        max_workers=min(len(tasks), max(1, max_workers)),
        thread_name_prefix="heartqa-subq",
    )
    futures = {}
    completed = False
    try:
        for key, payload in tasks.items():
            context = copy_context()
            futures[key] = pool.submit(
                context.run, _invoke_in_ledger, worker, payload, ledger
            )
        done, pending = wait(
            futures.values(),
            timeout=timeout,
            return_when=FIRST_EXCEPTION,
        )
        for future in done:
            exc = future.exception()
            if exc is not None:
                raise exc
        if pending:
            raise SubquestionTimeout(pending)
        results = {key: future.result() for key, future in futures.items()}
        completed = True
        return results
    finally:
        if not completed:
            for future in futures.values():
                future.cancel()
            pool.shutdown(wait=False, cancel_futures=True)
        else:
            pool.shutdown(wait=True)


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
    if (
        needs_previous(text, catalogue)
        or entity_roles.REF.search(text)
        or REFERENCE_SURFACE.search(text)
    ):
        return True
    if plan.get("intent") == "comparison" and len(targets) < 2:
        return True
    if (
        not targets
        and text.startswith("并")
        and entity_roles.QUESTION_WORD.search(text)
    ):
        return True
    if not targets and re.search(
        r"佩戴|检查时|检查当天|做这|该记录|分别(?:反映|代表)", text
    ):
        return True
    if not targets and not entity_roles.DEICTIC.match(text):
        path = chain.plan(text, leading=True)
        if path and path.spans and path.spans[0][0] == 0:
            return True
    return False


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


def used_citations(parts):
    """Direct citation IDs already settled by earlier subquestions (in order)."""

    return {
        pid for part in parts for claim in part.get("claims", []) for pid in claim["citations"]
    }


def initial_stage_limit(available, stage_size):
    """Serial first-unit allowance used to probe a parallel stage."""
    return max(1, available - (stage_size - 1))


def settled_limit(current_limit, remaining, position, stage_size):
    """Final allowance after earlier positions consumed their new cards."""
    return min(
        current_limit,
        max(1, remaining - (stage_size - position - 1)),
    )


def attach_plan_trace(item, role_plan, planner):
    """Write plan diagnostics to trace and business targets to contract."""
    trace = item.setdefault("trace", {})
    view = subquestion_result.view(item)
    entities = view.get("entities") or trace.get("entities") or []
    targets = role_plan["targets"] or entities
    trace.update(
        roles=role_plan["mentions"],
        planner=planner,
        target_entities=targets,
        candidate_entities=role_plan["candidates"],
    )
    contract_fields = {"target_entities": targets}
    if role_plan.get("depends_on"):
        trace.update(
            depends_on=role_plan["depends_on"], reference=role_plan["reference"]
        )
        contract_fields["depends_on"] = role_plan["depends_on"]
    if qa.subquestion_review_shadow_enabled():
        # Record only what the legacy planner already resolved.  The #11
        # shadow view reads these fields; the answer path never does.
        if role_plan.get("missing_context"):
            trace["reference_failed"] = True
        if role_plan.get("antecedent") is not None and not role_plan.get(
            "depends_on"
        ):
            trace["depends_on"] = int(role_plan["antecedent"]) + 1
    subquestion_result.ensure(item, **contract_fields)


def merge_part(parts, units, current, explicit, result, context_sources=None):
    """Attach one settled subanswer and inherit the previous entity context."""
    sub_id = len(parts) + 1
    trace = result.setdefault("trace", {})
    if context_sources:
        trace["context_sources"] = context_sources
    for claim in result["claims"]:
        claim["subquestion_id"] = sub_id
    subquestion_result.ensure(result, status=result.get("status"))
    if context_sources is not None:
        subquestion_result.ensure(result, context_sources=list(context_sources))
    view = subquestion_result.view(result)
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
            else view.get("entities", [])
        )
    return list(dict.fromkeys(previous)), {
        "id": sub_id,
        "question": units[sub_id - 1],
        **result,
    }