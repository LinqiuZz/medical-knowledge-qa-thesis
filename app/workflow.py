"""Request-scoped LangGraph orchestration for both FastAPI QA endpoints."""

import os
import re
from contextlib import nullcontext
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
)
from .compound import context_for, split_question
from .decision import boundary
from .graph import GraphUnavailable
from .models import Question
from .recall import Recall
from .retrieval import experiment
from .review import EvidenceReview, for_request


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


NODE_LABELS = {
    "screen": "安全边界",
    "plan": "问题拆解",
    "prepare": "子问准备",
    "retrieve": "检索与生成",
    "retry": "换路重试",
    "collect": "结果收集",
    "assemble": "答案汇总",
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


def prepare(s: State, runtime: Runtime[Services]):
    q = s["question"]
    index = len(s["parts"])
    text = s["units"][index]
    explicit, context, ambiguous = context_for(
        text, s["previous"], q.context_entity, s["catalogue"]
    )
    prior_ordinal = (
        q._prior_pair
        and ("前者" in text) != ("后者" in text)
        and len(s["previous"]) != 2
    )
    if prior_ordinal:
        context = q._prior_pair[0 if "前者" in text else 1]
        ambiguous = False
    elif not index and not explicit:
        context = q.context_entity
        if context and q.reply_to:
            ambiguous = False
    role_plan = {**s["plans"][index], "planner": s["planner"]}
    excluded = entity_roles.excluded_entities(role_plan)
    explicit = [entity for entity in explicit if entity not in excluded]
    if not index and len(s["units"]) == 1 and not q.reply_to:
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
    if not explicit and len(s["previous"]) == 1 and s["previous"][0] not in excluded:
        path = chain.plan(text, leading=True)
        if (
            path
            and path.spans
            and path.spans[0][0] == 0
            and not entity_roles.DEICTIC.match(text)
        ):
            context = s["previous"][0]
            ambiguous = False
            chain_leading = True
    if index and not (prior_ordinal or chain_leading or role_plan["named_term"]):
        history = s["parts"][: role_plan.get("antecedent", index) + 1]
        entity_roles.follow(role_plan, history, s["catalogue"], evidence)
        if role_plan.get("reference"):
            context = role_plan["reference"]
            ambiguous = False
        elif not role_plan.get("missing_context") and not role_plan["ambiguous"]:
            prior = history[-1]
            direct = {pid for c in prior["claims"] for pid in c["citations"]}
            prior_cards = [evidence[pid] for pid in direct if pid in evidence]
            resolution = references.resolve(
                text,
                s["previous"],
                prior["question"],
                prior_cards,
                s["catalogue"],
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
                    if r["subject"] in s["previous"]
                    and s["catalogue"].get(r["object"], {}).get("kind") == "波形"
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
        pid for p in s["parts"] for claim in p["claims"] for pid in claim["citations"]
    }
    if index in s["ambiguous_units"]:
        ambiguous = True
        context = None
    reserved = len(s["units"]) - index - 1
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


def next_retrieval(s: State):
    trace = s["result"]["trace"]
    choice = trace["decision"]
    jev = choice.get("provider") == "jev"
    if (
        s["question"].mode == "auto"
        and s["result"]["status"] == "insufficient"
        and (
            choice.get("backup") in {"rag", "sag", "hybrid"}
            if jev
            else trace["selected"] in {"rag", "sag"}
        )
        and trace.get("review", {}).get("decision") in {None, "reject", "accept"}
        and trace.get("gap") != "unsupported_aspect"
        and not trace.get("fallback")
    ):
        return "retry"
    return "collect"


def retry(s: State, runtime: Runtime[Services]):
    original = s["result"]
    first = original["trace"]["selected"]
    decision = original["trace"]["decision"]
    jev = decision["provider"] == "jev"
    other = decision["backup"] if jev else ("sag" if first == "rag" else "rag")
    second = s["current"].model_copy(
        update={"mode": other, "decision": "jev" if jev else "local"}
    )
    try:
        with _bind_subquestion(s["current"], len(s.get("parts", []))):
            candidate = qa._answer_one(
                second,
                runtime.context.recall,
                reviewer=runtime.context.reviewer,
                compound=len(s["units"]) > 1,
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
    return {"result": chosen}


def collect(s: State, runtime: Runtime[Services]):
    item = s["result"]
    role_plan = s["current"]._plan
    item["trace"].update(
        roles=role_plan["mentions"],
        planner=s["planner"],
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
    if len(s["units"]) == 1:
        return {"response": item}
    sub_id = len(s["parts"]) + 1
    if s.get("context_sources"):
        item["trace"]["context_sources"] = s["context_sources"]
    for claim in item["claims"]:
        claim["subquestion_id"] = sub_id
    current = s["current"]
    if item["trace"].get("chain_endpoint"):
        previous = [item["trace"]["chain_endpoint"]]
    elif (
        current.context_entity
        and s["explicit"]
        and item["trace"].get("intent") == "comparison"
    ):
        previous = [*s["explicit"], current.context_entity]
    else:
        previous = s["explicit"] or (
            [current.context_entity]
            if current.context_entity
            else item["trace"]["entities"]
        )
    return {
        "previous": list(dict.fromkeys(previous)),
        "parts": [
            *s["parts"],
            {"id": sub_id, "question": s["units"][sub_id - 1], **item},
        ],
    }


def after_part(s: State):
    if "response" in s:
        return END
    return "assemble" if len(s["parts"]) == len(s["units"]) else "prepare"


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
    ]:
        graph.add_node(name, node)
    graph.add_edge(START, "screen")
    graph.add_conditional_edges(
        "screen", lambda s: END if "response" in s else "plan", [END, "plan"]
    )
    graph.add_conditional_edges(
        "plan", lambda s: END if "response" in s else "prepare", [END, "prepare"]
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
    return graph.compile(name="medical_knowledge_qa")


WORKFLOW = build()


class UnboundReference(ValueError):
    """Discard the entire offline replay when a proposed dependency fails."""


def answer(q, recall: Recall, observer=None, *, offline_plan=None):
    guard = boundary(q.question)
    is_safety = bool(guard and guard[0] in {"urgent", "clinical"})
    try:
        ledger_cm = model_budget.answer_ledger(q)
        with ledger_cm as ledger:
            if ledger is not None and is_safety:
                ledger.block("safety_blocked")
                ledger.record_refusal("safety_blocked")
            result = _answer(q, recall, observer, offline_plan=offline_plan)
            if ledger is not None:
                result["trace"]["model_budget"] = ledger.snapshot()
    except model_budget.BudgetConfigError:
        if not is_safety:
            raise
        # Safety triage needs no model calls and must remain independently
        # available even if budget env vars were mutated at runtime.
        return _answer(q, recall, observer, offline_plan=offline_plan)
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
    return result
