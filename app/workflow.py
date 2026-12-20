"""Request-scoped LangGraph orchestration for both FastAPI QA endpoints."""

import os
import re
import sys
from concurrent.futures import ThreadPoolExecutor
from contextlib import contextmanager, nullcontext
from contextvars import copy_context
from dataclasses import dataclass
from time import perf_counter
from typing import TypedDict

from fastapi import HTTPException
from langgraph.graph import END, START, StateGraph
from langgraph.runtime import Runtime
from langsmith import tracing_context

from . import (
    attachments,
    chain,
    entity_roles,
    jev,
    model_budget,
    observability,
    qa,
    references,
    safety,
    semantic,
    store,
    terms,
)
from .compound import REFERENCE, RELATION, context_for, needs_previous, split_question
from .graph import GraphUnavailable
from .models import Question
from .recall import Recall
from .retrieval import experiment
from .review import EvidenceReview, for_request


PARALLEL_ENV = "ECG_PARALLEL_SUBQUESTIONS"


def parallel_enabled():
    return os.getenv(PARALLEL_ENV, "").strip() == "1"


@dataclass
class Services:
    recall: Recall
    reviewer: EvidenceReview | None
    observer: object | None = None
    offline_plan: object | None = None


class State(TypedDict, total=False):
    question: Question
    start: float
    triage: object
    catalogue: dict
    units: list[str]
    ambiguous_units: list[int]
    plans: list[dict]
    planner: dict
    planning_audit: dict
    contract_shadow: dict
    previous: list[str]
    parts: list[dict]
    current: Question
    explicit: list[str]
    context_sources: list[str]
    result: dict
    response: dict
    nodes: list[dict]


NODE_LABELS = {
    "screen": "安全边界",
    "plan": "问题拆解",
    "prepare": "子问准备",
    "retrieve": "检索与生成",
    "retry": "换路重试",
    "collect": "结果收集",
    "assemble": "答案汇总",
    "batch": "子问并行",
}


def _node_outcome(update):
    fields = {}
    target = update.get("response") or update.get("result")
    if isinstance(target, dict):
        if "status" in target:
            fields["status"] = target["status"]
        trace = target.get("trace") or {}
        if trace.get("selected"):
            fields["selected"] = trace["selected"]
        if trace.get("generator"):
            fields["generator"] = trace["generator"]
        if rank := trace.get("rerank"):
            fields["rerank_status"] = rank["status"]
            fields["rerank_ms"] = rank.get("elapsed_ms")
        if gate := trace.get("rerank_decision"):
            fields["rerank_choice"] = gate.get("choice", gate["status"])
            fields["rerank_decision_ms"] = gate.get("elapsed_ms")
    if isinstance(update.get("parts"), list):
        fields["parts"] = len(update["parts"])
    if isinstance(update.get("units"), list):
        fields["units"] = len(update["units"])
    return fields


def _traced(name, function):
    """Record one LangGraph node as a real child span and keep its safe timing."""

    def run(s: State, runtime: Runtime[Services]):
        index = len(s.get("nodes", [])) + 1
        start = perf_counter()
        step = {
            "name": name,
            "label": NODE_LABELS[name],
            "index": index,
            "started_ms": round((start - s["start"]) * 1000, 2),
            "status": "ok",
        }
        metadata = {"label": step["label"], "index": index}
        with observability.node(
            runtime.context.observer, f"node.{name}", metadata
        ) as span:
            try:
                update = function(s, runtime)
            except BaseException:
                step.update(
                    status="error",
                    elapsed_ms=round((perf_counter() - start) * 1000, 2),
                )
                observability.node_metadata(span, step)
                raise
            step.update(
                elapsed_ms=round((perf_counter() - start) * 1000, 2),
                **_node_outcome(update),
            )
            observability.node_metadata(span, step)
            nodes = [*s.get("nodes", []), step]
            if isinstance(update, dict):
                update["nodes"] = nodes
            return update

    return run


def screen(s: State, runtime: Runtime[Services]):
    q = s["question"]
    triage_result = s.get("triage") or safety.ensure_triage(q)
    if triage_result.terminal:
        resp = qa._gap(triage_result.status, triage_result.message)
        resp["trace"]["triage"] = triage_result.to_trace()
        return {"triage": triage_result, "response": resp}
    return {"triage": triage_result}


_REF_OR_QUERY_CUE = re.compile(r"它|这个|那个|这些|那些|前者|后者|该|此")


_ATTACHMENT_REF_CUE = re.compile(
    r"(?:根据|依据|查看|阅读|总结|概括|解释|分析)(?:我)?(?:上传的|提供的|这个|这份|这张)?"
    r"(?:附件|文件|文档|图片|截图|图像|资料)|(?:这份|这个|该)(?:附件|文件|文档|资料)"
    r"|(?:这张|该)(?:图|图片|截图|图像)|(?:附件|图|图片|截图|文档)(?:里|中|内)"
)


def _unit_has_domain_or_ref(
    unit: str, local_plan: dict, q: Question, catalogue: dict
) -> bool:
    if q.context_entity or q.reply_to:
        return True
    if (
        local_plan.get("targets")
        or local_plan.get("mentions")
        or local_plan.get("candidates")
        or terms.spans(unit, catalogue)
    ):
        return True
    if (
        entity_roles.REF.search(unit)
        or REFERENCE.search(unit)
        or _REF_OR_QUERY_CUE.search(unit)
        or safety.has_domain_anchor(unit)
    ):
        return True
    return bool(
        q.attachments
        and (_ATTACHMENT_REF_CUE.search(unit) or attachments.matches_question(q.attachments, unit))
    )


def _subquestion_triage(
    unit: str, parent_triage: safety.TriageResult
) -> safety.TriageResult:
    """Filter out-of-scope subquestions without contradicting an allowed parent context."""
    unit_triage = safety.triage(unit)
    if (
        not parent_triage.terminal
        and unit_triage.terminal
        and unit_triage.category in {"urgent", "clinical"}
    ):
        return safety.TriageResult(
            status=None,
            category="allowed",
            reason="parent_context_allowed",
            message="",
            protected=False,
            terminal=False,
            mixed_intents=unit_triage.mixed_intents,
        )
    return unit_triage


def plan(s: State, runtime: Runtime[Services]):
    q = s["question"]
    triage_result = s.get("triage") or safety.ensure_triage(q)
    if triage_result.terminal:
        resp = qa._gap(triage_result.status, triage_result.message)
        resp["trace"]["triage"] = triage_result.to_trace()
        return {"triage": triage_result, "response": resp}
    with store.database() as db:
        catalogue = store.snapshot(db)[1]
    if q.context_entity and q.context_entity not in catalogue:
        raise HTTPException(422, "上下文实体不存在或已下架")
    ambiguous_units = []
    normalized = entity_roles.normalize(q.question, catalogue)
    units = split_question(normalized, catalogue, ambiguous=ambiguous_units)
    if len(units) > 8:
        return {
            "response": qa._gap("clarify", "一次最多可核对八个子问，请分两次提问。")
        }
    local_plans = [entity_roles.scope(unit, catalogue) for unit in units]
    unit_triages = [_subquestion_triage(unit, triage_result) for unit in units]
    # Out-of-scope questions with no catalogue anchor, reference, or domain cue
    # must never enter remote JEV planning or retrieval.
    oos = safety.TriageResult(
        status="insufficient",
        category="out_of_scope",
        reason="out_of_scope_no_domain_anchor",
        message=safety.DOMAIN_OOS_MESSAGE,
        protected=True,
        terminal=True,
    )
    for i, (unit, lp, ut) in enumerate(zip(units, local_plans, unit_triages, strict=True)):
        if not ut.terminal and not _unit_has_domain_or_ref(unit, lp, q, catalogue):
            unit_triages[i] = oos
    if all(ut.terminal for ut in unit_triages):
        resp = qa._gap("insufficient", oos.message)
        resp["trace"]["triage"] = oos.to_trace()
        return {"triage": oos, "response": resp}
    in_scope_indices = [i for i, ut in enumerate(unit_triages) if not ut.terminal]
    if len(in_scope_indices) == len(units):
        plans, planner = jev.propose(q, units, catalogue, experiment.get())
    else:
        sub_units = [units[i] for i in in_scope_indices]
        # JEV also serializes question, so filtering only units would leak excluded text.
        scoped_q = q.model_copy(update={"question": "；".join(sub_units)})
        sub_plans, planner = jev.propose(scoped_q, sub_units, catalogue, experiment.get())
        plans = list(local_plans)
        for idx, sub_plan in zip(in_scope_indices, sub_plans, strict=True):
            plans[idx] = sub_plan
    audit = {}
    if runtime.context.offline_plan is not None:
        plans = runtime.context.offline_plan(q, units, plans, catalogue, ambiguous_units)
    elif (len(in_scope_indices) == len(units) and os.getenv("HEARTQA_JEV_PLANNING") == "shadow"
          and q.decision == "jev" and experiment.get() is None):
        from .semantic_planning import review

        _, log = review(q, units, plans, catalogue, ambiguous_units)
        audit = {k: log[k] for k in ("version", "status", "reason", "calls", "elapsed_ms")}
    contract_shadow = None
    if os.getenv("HEARTQA_PLAN_CONTRACT") == "shadow":
        from . import plan_adapter

        contract_shadow = plan_adapter.build_shadow(
            q.question,
            catalogue,
            units,
            [list(item.get("targets") or []) for item in plans],
        )
    for i, decision in enumerate(unit_triages):
        if decision is oos:
            plans[i] = {**local_plans[i], "_out_of_scope": True}
    update = {
        "units": units,
        "plans": plans,
        "planner": planner,
        "planning_audit": audit,
        "ambiguous_units": ambiguous_units,
        "catalogue": catalogue,
        "previous": [],
        "parts": [],
    }
    if contract_shadow is not None:
        update["contract_shadow"] = contract_shadow
    return update


def _prepare_unit(q, units, catalogue, plans, planner, ambiguous_units, index, previous, parts):
    text = units[index]
    if plans[index].get("_out_of_scope"):
        current = q.model_copy(update={"question": text, "context_entity": None})
        current._plan = {**plans[index], "planner": planner}
        return {
            "explicit": [],
            "context_sources": [],
            "current": current,
            "result": qa._gap("insufficient", safety.DOMAIN_OOS_MESSAGE),
        }
    explicit, context, ambiguous = context_for(
        text, previous, q.context_entity, catalogue
    )
    prior_ordinal = (
        q._prior_pair
        and ("前者" in text) != ("后者" in text)
        and len(previous) != 2
    )
    if prior_ordinal:
        context = q._prior_pair[0 if "前者" in text else 1]
        ambiguous = False
    elif not index and not explicit:
        context = q.context_entity
        if context and q.reply_to:
            ambiguous = False
    role_plan = {**plans[index], "planner": planner}
    excluded = entity_roles.excluded_entities(role_plan)
    explicit = [entity for entity in explicit if entity not in excluded]
    if not index and len(units) == 1 and not q.reply_to:
        context = q.context_entity
        ambiguous = False
    if role_plan["named_term"]:
        # An appositive such as "NORM这个缩写" names its own subject.
        context = None
        ambiguous = False
    elif context in excluded:
        context = None
        ambiguous = not role_plan["targets"]
    with store.database() as db:
        evidence = store.snapshot(db)[2]
    chain_leading = False
    if not explicit and len(previous) == 1 and previous[0] not in excluded:
        path = chain.plan(text, leading=True)
        if (
            path
            and path.spans
            and path.spans[0][0] == 0
            and not entity_roles.DEICTIC.match(text)
        ):
            context = previous[0]
            ambiguous = False
            chain_leading = True
    if index and parts and not (prior_ordinal or chain_leading or role_plan["named_term"]):
        history = parts[: role_plan.get("antecedent", index) + 1]
        entity_roles.follow(role_plan, history, catalogue, evidence)
        if role_plan.get("reference"):
            context = role_plan["reference"]
            ambiguous = False
        elif not role_plan.get("missing_context") and not role_plan["ambiguous"]:
            prior = history[-1]
            direct = {pid for c in prior["claims"] for pid in c["citations"]}
            prior_cards = [evidence[pid] for pid in direct if pid in evidence]
            resolution = references.resolve(
                text,
                previous,
                prior["question"],
                prior_cards,
                catalogue,
                evidence,
            )
            if resolution.context and resolution.context not in excluded:
                context = resolution.context
                ambiguous = False
                role_plan["context_sources"] = list(resolution.sources)
            elif resolution.ambiguous:
                context = None
                ambiguous = True
            elif re.match(r"^分别(?:反映|代表)", text):
                relations = [
                    (r, pid)
                    for pid in direct
                    if pid in evidence
                    for r in evidence[pid]["relations"]
                    if r["subject"] in previous
                    and catalogue.get(r["object"], {}).get("kind") == "波形"
                ]
                if relations:
                    text = "这些波形" + text
                parents = {r["subject"] for r, _ in relations}
                ambiguous = len(parents) != 1
                if not ambiguous:
                    context = parents.pop()
                    role_plan["context_sources"] = sorted({pid for _, pid in relations})
                    role_plan["query"] = text
    elif context and not chain_leading and not role_plan["targets"]:
        role_plan.update(reference=context, targets=[context])
    if role_plan.get("_e2") and "antecedent" in role_plan and (
        role_plan.get("depends_on") != role_plan["antecedent"] + 1
        or not role_plan.get("context_sources")
        or role_plan.get("missing_context")
        or role_plan.get("ambiguous")
    ):
        raise UnboundReference()
    if not chain.plan(role_plan["query"]) and not role_plan.get("_e2"):
        entity_roles.inferred_target(role_plan, evidence)
    sources = role_plan.get("context_sources", [])
    ambiguous = ambiguous or role_plan["ambiguous"]
    used = {
        pid for p in parts for claim in p["claims"] for pid in claim["citations"]
    }
    if index in ambiguous_units:
        ambiguous = True
        context = None
    reserved = len(units) - index - 1
    current = q.model_copy(
        update={
            "question": text,
            "context_entity": context,
            "limit": max(1, q.limit - len(used) - reserved),
        }
    )
    current._plan = role_plan
    unit_triage = _subquestion_triage(text, safety.ensure_triage(q))
    if unit_triage.terminal:
        gap = qa._gap(unit_triage.status, unit_triage.message)
        gap["trace"]["triage"] = unit_triage.to_trace()
        return {
            "explicit": [],
            "context_sources": [],
            "current": current,
            "result": gap,
        }
    current._triage = (current.question, unit_triage)
    if role_plan.get("missing_context"):
        return {
            "explicit": [],
            "context_sources": [],
            "current": current,
            "result": qa._gap(
                "insufficient", "上一问没有足够的已发布依据支持这次追问。"
            ),
        }
    return {
        "explicit": role_plan["targets"] or explicit,
        "context_sources": sources,
        "current": current,
        "result": qa._gap("clarify", "请补充这个子问所指的具体术语。")
        if ambiguous
        else {},
    }



def prepare(s: State, runtime: Runtime[Services]):
    return _prepare_unit(
        s["question"],
        s["units"],
        s["catalogue"],
        s["plans"],
        s["planner"],
        s["ambiguous_units"],
        len(s["parts"]),
        s["previous"],
        s["parts"],
    )

def retrieve(s: State, runtime: Runtime[Services]):
    with _bind_subquestion(s["current"], len(s.get("parts", []))):
        return {
            "result": qa._answer_one(
                s["current"],
                runtime.context.recall,
                reviewer=runtime.context.reviewer,
                compound=len(s["units"]) > 1,
            )
        }


def _bind_subquestion(current, index):
    """Scope one subquestion so equal payloads across subquestions never reuse."""
    ledger = model_budget.current()
    if ledger is None:
        return nullcontext()
    return ledger.bind(
        subquestion={"index": index, "text": current.question}
    )


def _needs_retry(question, result):
    trace = result["trace"]
    if (
        result["status"] in {"urgent", "clinical"}
        or trace.get("triage", {}).get("terminal")
    ):
        return False
    choice = trace["decision"]
    jev = choice.get("provider") == "jev"
    return (
        question.mode == "auto"
        and result["status"] == "insufficient"
        and (
            choice.get("backup") in {"rag", "sag", "hybrid"}
            if jev
            else trace["selected"] in {"rag", "sag"}
        )
        and trace.get("review", {}).get("decision") in {None, "reject", "accept"}
        and trace.get("gap") != "unsupported_aspect"
        and not trace.get("fallback")
    )


def next_retrieval(s: State):
    return "retry" if _needs_retry(s["question"], s["result"]) else "collect"


def _retry_result(current, original, compound, recall, reviewer, index):
    first = original["trace"]["selected"]
    decision = original["trace"]["decision"]
    jev = decision["provider"] == "jev"
    other = decision["backup"] if jev else ("sag" if first == "rag" else "rag")
    second = current.model_copy(
        update={"mode": other, "decision": "jev" if jev else "local"}
    )
    safety.carry_triage(current, second)
    try:
        with _bind_subquestion(current, index):
            candidate = qa._answer_one(
                second,
                recall,
                reviewer=reviewer,
                compound=compound,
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
        if item and "review" in item["trace"]:
            step["review"] = item["trace"]["review"]
        if item:
            for field in ("rerank_decision", "rerank", "retrieval_api_calls"):
                if field in item["trace"]:
                    step[field] = item["trace"][field]
        return step

    durations = [
        x["trace"]["retrieval_ms"]
        for x in (original, candidate)
        if x and x["trace"]["retrieval_ms"] is not None
    ]
    chosen["trace"].update(
        requested="auto",
        decision=original["trace"]["decision"],
        decision_ms=original["trace"].get("decision_ms"),
        attempts=[attempt(first, original), attempt(other, candidate)],
        retrieval_api_calls=qa.call_totals([original, candidate]),
        retrieval_ms=round(sum(durations), 3) if durations else None,
    )
    return chosen


def retry(s: State, runtime: Runtime[Services]):
    return {
        "result": _retry_result(
            s["current"],
            s["result"],
            len(s["units"]) > 1,
            runtime.context.recall,
            runtime.context.reviewer,
            len(s.get("parts", [])),
        )
    }


def _attach_plan_trace(item, role_plan, planner):
    item["trace"].update(
        roles=role_plan["mentions"],
        planner=planner,
        target_entities=role_plan["targets"] or item["trace"]["entities"],
        candidate_entities=role_plan["candidates"],
    )
    if role_plan.get("depends_on"):
        item["trace"].update(
            depends_on=role_plan["depends_on"], reference=role_plan["reference"]
        )
    if qa.subquestion_review_shadow_enabled():
        # Record only what the legacy planner already resolved.  The #11
        # shadow view reads these fields; the answer path never does.
        if role_plan.get("missing_context"):
            item["trace"]["reference_failed"] = True
        if role_plan.get("antecedent") is not None and not role_plan.get("depends_on"):
            item["trace"]["depends_on"] = int(role_plan["antecedent"]) + 1


def _merge_part(parts, units, current, explicit, result, context_sources=None):
    sub_id = len(parts) + 1
    if context_sources:
        result["trace"]["context_sources"] = context_sources
    for claim in result["claims"]:
        claim["subquestion_id"] = sub_id
    if result["trace"].get("chain_endpoint"):
        previous = [result["trace"]["chain_endpoint"]]
    elif (
        current.context_entity
        and explicit
        and result["trace"].get("intent") == "comparison"
    ):
        previous = [*explicit, current.context_entity]
    else:
        previous = explicit or (
            [current.context_entity]
            if current.context_entity
            else result["trace"]["entities"]
        )
    return list(dict.fromkeys(previous)), {
        "id": sub_id,
        "question": units[sub_id - 1],
        **result,
    }


def collect(s: State, runtime: Runtime[Services]):
    item = s["result"]
    role_plan = s["current"]._plan
    _attach_plan_trace(item, role_plan, s["planner"])
    if len(s["units"]) == 1:
        return {"response": item}
    previous, part = _merge_part(
        s["parts"],
        s["units"],
        s["current"],
        s["explicit"],
        item,
        s.get("context_sources"),
    )
    return {"previous": previous, "parts": [*s["parts"], part]}


def after_part(s: State):
    if "response" in s:
        return END
    return "assemble" if len(s["parts"]) == len(s["units"]) else "prepare"


REFERENCE_SURFACE = re.compile(
    r"(?:这个|该|此|这种|这些|上述|那个)(?:波群|波形)"
    r"|(?:这一|这个|该|这种|此)(?:心律|节律)"
    r"|(?:这个|该|这项|这种|此)(?:检查|记录|监测)"
    r"|(?:这种|这个|该)(?:现象|干扰)"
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
    if not targets and text.startswith("并") and entity_roles.QUESTION_WORD.search(text):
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


def _run_unit(current, recall, reviewer, index):
    with _bind_subquestion(current, index):
        result = qa._answer_one(current, recall, reviewer=reviewer, compound=True)
    if _needs_retry(current, result):
        result = _retry_result(current, result, True, recall, reviewer, index)
    return result


def batch(s: State, runtime: Runtime[Services]):
    """Run independent subquestions concurrently in order-preserving stages."""
    q = s["question"]
    units = s["units"]
    catalogue = s["catalogue"]
    plans = s["plans"]
    stages = stage_units(units, catalogue, plans)
    recall = runtime.context.recall
    reviewer = runtime.context.reviewer
    parts, previous = [], []
    for stage in stages:
        used = {pid for p in parts for claim in p["claims"] for pid in claim["citations"]}
        reserved = len(units) - (stage[-1] + 1)
        available = max(q.limit - len(used) - reserved, 1)
        # Probe with the serial first-unit allowance, then settle each later
        # unit's limit from the budget actually left by its predecessors.
        initial_limit = max(1, available - (len(stage) - 1))
        slots, jobs, initial_limits = [], {}, {}
        for position, index in enumerate(stage):
            item = _prepare_unit(
                q,
                units,
                catalogue,
                plans,
                s["planner"],
                s["ambiguous_units"],
                index,
                previous,
                parts,
            )
            if item["result"]:
                slots.append((item, item["result"]))
            else:
                current = item["current"].model_copy(
                    update={"limit": min(item["current"].limit, initial_limit)}
                )
                slot = len(slots)
                jobs[slot] = (item, current)
                initial_limits[slot] = current.limit
                slots.append(None)
        if len(jobs) == 1:
            slot, (item, current) = next(iter(jobs.items()))
            slots[slot] = (item, _run_unit(current, recall, reviewer, stage[slot]))
        elif jobs:
            with ThreadPoolExecutor(max_workers=min(len(jobs), 4)) as pool:
                # Workers start with an empty context.  Copy the parent context
                # per job so the request ledger, its per-subquestion binding,
                # the retrieval experiment and the request budget all reach the
                # parallel calls without sharing one mutable Context object.
                futures = {
                    slot: pool.submit(
                        copy_context().run,
                        _run_unit,
                        current,
                        recall,
                        reviewer,
                        stage[slot],
                    )
                    for slot, (item, current) in jobs.items()
                }
                for slot, future in futures.items():
                    slots[slot] = (jobs[slot][0], future.result())
        remaining = available
        seen = set(used)
        for position, (item, result) in enumerate(slots):
            if position in initial_limits:
                allowed = min(
                    item["current"].limit,
                    max(1, remaining - (len(stage) - position - 1)),
                )
                if initial_limits[position] != allowed:
                    current = item["current"].model_copy(update={"limit": allowed})
                    result = _run_unit(current, recall, reviewer, stage[position])
                    slots[position] = (item, result)
            # Only finalized claims count. Probe results replaced above and
            # cards already used by earlier subquestions take no new slot.
            new_ids = {
                pid for claim in result["claims"] for pid in claim["citations"]
            } - seen
            seen.update(new_ids)
            remaining -= len(new_ids)
        for item, result in slots:
            _attach_plan_trace(result, item["current"]._plan, s["planner"])
            previous, part = _merge_part(
                parts,
                units,
                item["current"],
                item["explicit"],
                result,
                item.get("context_sources"),
            )
            parts.append(part)
    response = qa.assemble(q, parts, s["start"])
    response["trace"]["parallel_stages"] = [[i + 1 for i in stage] for stage in stages]
    return {"response": response}


def finish(s: State, runtime: Runtime[Services]):
    return {"response": qa.assemble(s["question"], s["parts"], s["start"])}


def build():
    graph = StateGraph(State, context_schema=Services)
    for name, node in [
        ("screen", _traced("screen", screen)),
        ("plan", _traced("plan", plan)),
        ("prepare", _traced("prepare", prepare)),
        ("retrieve", _traced("retrieve", retrieve)),
        ("retry", _traced("retry", retry)),
        ("collect", _traced("collect", collect)),
        ("assemble", _traced("assemble", finish)),
        ("batch", _traced("batch", batch)),
    ]:
        graph.add_node(name, node)
    graph.add_edge(START, "screen")
    graph.add_conditional_edges(
        "screen", lambda s: END if "response" in s else "plan", [END, "plan"]
    )
    graph.add_conditional_edges(
        "plan",
        lambda s: END
        if "response" in s
        else "batch"
        if parallel_enabled()
        and len(s["units"]) > 1
        and s["question"].reviewer == "none"
        else "prepare",
        [END, "prepare", "batch"],
    )
    graph.add_conditional_edges(
        "prepare",
        lambda s: "collect" if s["result"] else "retrieve",
        ["collect", "retrieve"],
    )
    graph.add_conditional_edges("retrieve", next_retrieval, ["retry", "collect"])
    graph.add_edge("retry", "collect")
    graph.add_conditional_edges("collect", after_part, [END, "prepare", "assemble"])
    graph.add_edge("assemble", END)
    graph.add_edge("batch", END)
    return graph.compile(name="medical_knowledge_qa")


WORKFLOW = build()


class UnboundReference(ValueError):
    """Discard the entire offline replay when a proposed dependency fails."""


@contextmanager
def _open_ledger(q, triage_result):
    """Open the optional model ledger while keeping terminal safety triage available on config errors."""
    try:
        cm = model_budget.answer_ledger(q)
        ledger = cm.__enter__()
    except ValueError:
        if not triage_result.terminal:
            raise
        yield None
        return
    try:
        yield ledger
    except BaseException:
        if not cm.__exit__(*sys.exc_info()):
            raise
    else:
        cm.__exit__(None, None, None)


def answer(q, recall: Recall, observer=None, *, offline_plan=None):
    triage_result = safety.ensure_triage(q)
    with _open_ledger(q, triage_result) as ledger:
        if ledger is not None and triage_result.terminal:
            reason = (
                "safety_blocked"
                if triage_result.status in {"urgent", "clinical"}
                else "request_ineligible"
            )
            ledger.block(reason)
            ledger.record_refusal(reason)
        result = _answer(q, recall, observer, offline_plan=offline_plan)
        if ledger is not None:
            result["trace"]["model_budget"] = ledger.snapshot()
    if ledger is not None:
        ledger.attach(observer)
    return result


def _answer(q, recall: Recall, observer=None, *, offline_plan=None):
    start = perf_counter()
    triage_result = safety.ensure_triage(q)
    references = None
    attachment_meta = {}
    attachment_ms = None
    with tracing_context(enabled=False):
        state = WORKFLOW.invoke(
            {"question": q, "start": start, "triage": triage_result},
            context=Services(recall, for_request(q.reviewer), observer, offline_plan),
            config={"recursion_limit": 48},
        )
    effective_triage = state.get("triage") or triage_result
    if q.attachments and not effective_triage.terminal:
        attachment_start = perf_counter()
        references, attachment_meta = attachments.references_report(
            q.attachments,
            q.question,
            semantic=(q.semantic if q.semantic is not None else q.decision == "jev"),
        )
        attachment_ms = round((perf_counter() - attachment_start) * 1000, 2)
    result = state["response"]
    planner = state.get("planner", {})
    if planner.get("batched") and planner["reason"] not in {
        "jev_key_missing",
        "jev_budget",
    }:
        totals = result["trace"].setdefault(
            "retrieval_api_calls", {"jev_route": 0, "jev_rerank": 0, "qwen": 0}
        )
        totals["jev_route"] += 1
    if (
        os.getenv("HEARTQA_JEV_EVIDENCE") == "shadow"
        and q.decision == "jev"
        and experiment.get() is None
    ):
        if effective_triage.terminal:
            audit = {
                "schema": 1,
                "status": "skipped",
                "action": "keep",
                "trigger": "safety_screen",
                "calls": 0,
                "elapsed_ms": 0.0,
            }
        else:
            audit = semantic.review(q, result)
        result["trace"]["semantic_evidence"] = audit
        result["trace"].setdefault("retrieval_api_calls", {})["jev_evidence"] = audit["calls"]
    if audit := state.get("planning_audit"):
        result["trace"]["semantic_planning"] = audit
        result["trace"].setdefault("retrieval_api_calls", {})["jev_planning"] = audit["calls"]
    if state.get("contract_shadow") is not None:
        from . import plan_adapter

        try:
            result["trace"]["plan_contract"] = plan_adapter.trace_shadow(
                state["contract_shadow"], result, state.get("catalogue") or {}
            )
        except Exception as exc:  # the shadow must never break an answer
            result["trace"]["plan_contract"] = {
                "mode": "shadow",
                "status": "error",
                "stage": "trace",
                "reason": type(exc).__name__,
                "detail": str(exc)[:240],
            }
    if references is not None and not effective_triage.terminal:
        result["references"] = references
        result["trace"]["attachments"] = {
            "provided": len(set(q.attachments)),
            "references": len(references),
            "retrieval_ms": attachment_ms,
            **attachment_meta,
        }
    result["trace"].update(
        requested=q.mode,
        workflow="langgraph",
        nodes=state.get("nodes", []),
        elapsed_ms=round((perf_counter() - start) * 1000, 2),
    )
    if qa.subquestion_review_shadow_enabled():
        if effective_triage.terminal:
            # The screen/plan safety boundary deliberately ended the graph before
            # retrieval.  The #11 shadow must not reopen the database afterwards.
            result["trace"]["subquestion_review"] = {
                "mode": "shadow",
                "status": "skipped",
                "stage": "safety",
                "reason": "safety_screen",
                "safety": effective_triage.status,
                "applied": False,
                "extra_requests": 0,
            }
        else:
            try:
                with store.database() as db:
                    evidence = store.snapshot(db)[2]
                    active_ids = store.active_ids(db)
                result["trace"]["subquestion_review"] = qa.subquestion_review_shadow(
                    q, result, evidence=evidence, active_ids=active_ids
                )
            except Exception as exc:  # the shadow must never break an answer
                result["trace"]["subquestion_review"] = {
                    "mode": "shadow",
                    "status": "error",
                    "stage": "trace",
                    "reason": type(exc).__name__,
                    "detail": str(exc)[:240],
                }
    return safety.validate_output(q, result, effective_triage)
