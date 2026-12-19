"""Request-scoped LangGraph orchestration for both FastAPI QA endpoints."""

import os
import re
from concurrent.futures import ThreadPoolExecutor
from contextlib import nullcontext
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
    semantic,
    store,
    subquestion_result,
)
from .compound import RELATION, context_for, needs_previous, split_question
from .decision import boundary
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
    qualification_shadows: list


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
    guard = boundary(q.question)
    if guard and guard[0] in {"urgent", "clinical"}:
        return {"response": qa._gap(*guard)}
    return {}


def plan(s: State, runtime: Runtime[Services]):
    q = s["question"]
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
    plans, planner = jev.propose(q, units, catalogue, experiment.get())
    audit = {}
    if runtime.context.offline_plan is not None:
        plans = runtime.context.offline_plan(q, units, plans, catalogue, ambiguous_units)
    elif (os.getenv("HEARTQA_JEV_PLANNING") == "shadow"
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


def next_retrieval(s: State):
    return "retry" if _needs_retry(s["question"], s["result"]) else "collect"


def _retry_result(current, original, compound, recall, reviewer, index):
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


def _write_contract(item, current, units, sub_id, context_sources, multiple):
    """Write the #28 business contract for one settled subquestion result."""
    role_plan = current._plan
    contract = subquestion_result.ensure(item)
    entities = [str(entity) for entity in contract.get("entities") or ()]
    targets = [
        str(entity) for entity in (role_plan.get("targets") or ())
    ] or entities
    contract["id"] = sub_id
    contract["question"] = units[sub_id - 1]
    contract["status"] = item.get("status")
    contract["entities"] = entities
    contract["target_entities"] = targets
    contract["excluded_entities"] = [
        str(mention.get("entity_id"))
        for mention in role_plan.get("mentions") or ()
        if isinstance(mention, dict)
        and mention.get("role") == "excluded"
        and mention.get("entity_id") is not None
    ]
    contract["reference"] = role_plan.get("reference")
    contract["reference_failed"] = bool(role_plan.get("missing_context"))
    if role_plan.get("depends_on") is not None:
        depends = role_plan.get("depends_on")
        if isinstance(depends, (list, tuple, set)):
            contract["depends_on"] = [int(value) for value in depends]
        else:
            contract["depends_on"] = [int(depends)]
    elif role_plan.get("antecedent") is not None:
        contract["depends_on"] = [int(role_plan["antecedent"]) + 1]
    if multiple:
        contract["context_sources"] = [
            str(pid) for pid in (context_sources or ())
        ]
    item["contract"] = contract
    return contract


def _attach_plan_trace(item, role_plan, planner):
    trace = item.setdefault("trace", {})
    contract = subquestion_result.get(item)
    targets = (
        list(contract.get("target_entities") or ())
        if contract is not None
        else (role_plan.get("targets") or trace.get("entities") or ())
    )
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
    if qa.subquestion_review_shadow_enabled():
        # Record only what the legacy planner already resolved.  The #11
        # shadow view reads these fields; the answer path never does.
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


def _merge_part(parts, units, current, explicit, result, context_sources=None):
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


def collect(s: State, runtime: Runtime[Services]):
    item = s["result"]
    sub_id = len(s.get("parts", [])) + 1
    contract = _write_contract(
        item,
        s["current"],
        s["units"],
        sub_id,
        s.get("context_sources"),
        len(s["units"]) > 1,
    )
    _attach_plan_trace(item, s["current"]._plan, s["planner"])
    shadow_inputs = item.pop("_shadow_inputs", None)
    if len(s["units"]) == 1:
        return {
            "response": item,
            "qualification_shadows": [shadow_inputs],
        }
    previous, part = _merge_part(
        s["parts"],
        s["units"],
        s["current"],
        s["explicit"],
        item,
        contract.get("context_sources"),
    )
    return {
        "previous": previous,
        "parts": [*s["parts"], part],
        "qualification_shadows": [
            *s.get("qualification_shadows", []),
            shadow_inputs,
        ],
    }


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
    shadows = []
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
            sub_id = len(parts) + 1
            contract = _write_contract(
                result,
                item["current"],
                units,
                sub_id,
                item.get("context_sources"),
                len(units) > 1,
            )
            _attach_plan_trace(result, item["current"]._plan, s["planner"])
            shadows.append(result.pop("_shadow_inputs", None))
            previous, part = _merge_part(
                parts,
                units,
                item["current"],
                item["explicit"],
                result,
                contract.get("context_sources"),
            )
            parts.append(part)
    response = qa.assemble(q, parts, s["start"])
    response["trace"]["parallel_stages"] = [[i + 1 for i in stage] for stage in stages]
    return {"response": response, "parts": parts, "qualification_shadows": shadows}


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


def answer(q, recall: Recall, observer=None, *, offline_plan=None):
    with model_budget.answer_ledger(q) as ledger:
        if ledger is not None:
            guard = boundary(q.question)
            if guard and guard[0] in {"urgent", "clinical"}:
                ledger.block("safety_blocked")
                ledger.record_refusal("safety_blocked")
        result = _answer(q, recall, observer, offline_plan=offline_plan)
        if ledger is not None:
            result["trace"]["model_budget"] = ledger.snapshot()
    if ledger is not None:
        ledger.attach(observer)
    return result


def _answer(q, recall: Recall, observer=None, *, offline_plan=None):
    start = perf_counter()
    guard = boundary(q.question)
    references = None
    attachment_meta = {}
    attachment_ms = None
    if q.attachments and not guard:
        attachment_start = perf_counter()
        references, attachment_meta = attachments.references_report(
            q.attachments,
            q.question,
            semantic=(q.semantic if q.semantic is not None else q.decision == "jev"),
        )
        attachment_ms = round((perf_counter() - attachment_start) * 1000, 2)
    with tracing_context(enabled=False):
        state = WORKFLOW.invoke(
            {"question": q, "start": start},
            context=Services(recall, for_request(q.reviewer), observer, offline_plan),
            config={"recursion_limit": 48},
        )
    result = state["response"]
    qualification_shadows = state.get("qualification_shadows") or []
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
    if references is not None:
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
        if guard and guard[0] in {"urgent", "clinical"}:
            # The screen node deliberately ends the graph before planning or
            # retrieval.  The #11 shadow must not reopen the database after
            # that short circuit just to project a placeholder review.
            result["trace"]["subquestion_review"] = {
                "mode": "shadow",
                "status": "skipped",
                "stage": "safety",
                "reason": "safety_screen",
                "safety": guard[0],
                "applied": False,
                "extra_requests": 0,
            }
        else:
            try:
                with store.database() as db:
                    evidence = store.snapshot(db)[2]
                    active_ids = store.active_ids(db)
                result["trace"]["subquestion_review"] = qa.subquestion_review_shadow(
                    q,
                    result,
                    evidence=evidence,
                    active_ids=active_ids,
                    shadow_inputs=qualification_shadows,
                )
            except Exception as exc:  # the shadow must never break an answer
                result["trace"]["subquestion_review"] = {
                    "mode": "shadow",
                    "status": "error",
                    "stage": "trace",
                    "reason": type(exc).__name__,
                    "detail": str(exc)[:240],
                }
    return result
