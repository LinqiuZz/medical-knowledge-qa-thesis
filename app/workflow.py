"""Request-scoped LangGraph orchestration for both FastAPI QA endpoints."""

import os
import re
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
    review_assembly,
    semantic,
    store,
    subquestion_result,
)
from .compound import RELATION, context_for, split_question
from .decision import boundary
from .models import Question
from .recall import Recall
from .retrieval import experiment
from .review import EvidenceReview, for_request
from . import subquestion_execution
from .subquestion_execution import PARALLEL_ENV, parallel_enabled, stage_units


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
        # Import and run only for the explicitly enabled server-side shadow.
        from . import plan_adapter

        try:
            contract_shadow = plan_adapter.build_shadow(
                q.question,
                catalogue,
                units,
                [list(item.get("targets") or []) for item in plans],
            )
        except Exception as exc:  # noqa: BLE001 - never break the legacy answer
            contract_shadow = plan_adapter.failure_record(
                "build", exc, question=q.question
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


def _prepare_unit(
    q, units, catalogue, plans, planner, ambiguous_units, index, previous, parts
):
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
    # Stable subquestion id: the same 1-based id later used by claim
    # subquestion_id and the #18 plan report.  Shadow qualification binds to
    # this already existing plan id instead of inventing a trace-only key.
    role_plan["subquestion_id"] = index + 1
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
    return {
        "result": subquestion_execution.answer_attempt(
            s["current"],
            len(s.get("parts", [])),
            recall=runtime.context.recall,
            reviewer=runtime.context.reviewer,
            compound=len(s["units"]) > 1,
        )
    }


_needs_retry = subquestion_execution.needs_retry


def _retry_result(current, original, compound, recall, reviewer, index):
    return subquestion_execution.retry_result(
        current,
        original,
        index,
        recall=recall,
        reviewer=reviewer,
        compound=compound,
    )


def next_retrieval(s: State):
    return (
        "retry"
        if subquestion_execution.needs_retry(s["question"], s["result"])
        else "collect"
    )


def retry(s: State, runtime: Runtime[Services]):
    return {
        "result": subquestion_execution.retry_result(
            s["current"],
            s["result"],
            len(s.get("parts", [])),
            recall=runtime.context.recall,
            reviewer=runtime.context.reviewer,
            compound=len(s["units"]) > 1,
        )
    }


def _write_contract(item, current, units, sub_id, context_sources, multiple):
    """Write the #28 business contract for one settled subquestion result.

    The contract -- not the public trace -- is what follow-up planning,
    assembly and the review shadow read.  The serial ``collect`` node and
    the parallel ``batch`` node both settle it through this helper.
    """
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
    # Business fields are settled above.  Everything attached by the shared
    # module below is the optional diagnostic projection on the trace.
    subquestion_execution.attach_plan_trace(item, s["current"]._plan, s["planner"])
    shadow_inputs = item.pop("_shadow_inputs", None)
    if len(s["units"]) == 1:
        return {
            "response": item,
            "qualification_shadows": [shadow_inputs],
        }
    previous, part = subquestion_execution.merge_part(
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


def batch(s: State, runtime: Runtime[Services]):
    """Run independent subquestions concurrently in order-preserving stages."""
    q = s["question"]
    units = s["units"]
    stages = stage_units(units, s["catalogue"], s["plans"])
    recall = runtime.context.recall
    reviewer = runtime.context.reviewer
    ledger = model_budget.current()
    parts, previous = [], []
    shadows = []
    for stage in stages:
        used = subquestion_execution.used_citations(parts)
        available, initial_limit = subquestion_execution.initial_stage_limit(
            q.limit, used, len(units), stage
        )
        prepared = []
        for position, index in enumerate(stage):
            item = _prepare_unit(
                q,
                units,
                s["catalogue"],
                s["plans"],
                s["planner"],
                s["ambiguous_units"],
                index,
                previous,
                parts,
            )
            current = item["current"]
            initial = None
            if not item["result"]:
                initial = min(current.limit, initial_limit)
                current = current.model_copy(update={"limit": initial})
            prepared.append(
                {"item": item, "current": current, "initial": initial}
            )
        results = [
            entry["item"]["result"] if entry["initial"] is None else None
            for entry in prepared
        ]
        jobs = [
            (position, stage[position], entry["current"], ledger)
            for position, entry in enumerate(prepared)
            if entry["initial"] is not None
        ]
        if jobs:
            values = subquestion_execution.run_parallel(
                jobs,
                lambda job: subquestion_execution.run_unit(
                    job[2],
                    job[1],
                    recall=recall,
                    reviewer=reviewer,
                    compound=True,
                    ledger=job[3],
                ),
            )
            for job, value in zip(jobs, values):
                results[job[0]] = value
        remaining = available
        seen = set(used)
        for position, entry in enumerate(prepared):
            item = entry["item"]
            result = results[position]
            if entry["initial"] is not None:
                allowed = subquestion_execution.settled_limit(
                    item["current"].limit, remaining, len(stage), position
                )
                if entry["initial"] != allowed:
                    current = item["current"].model_copy(update={"limit": allowed})
                    result = subquestion_execution.run_unit(
                        current,
                        stage[position],
                        recall=recall,
                        reviewer=reviewer,
                        compound=True,
                        ledger=ledger,
                    )
                    results[position] = result
            new_ids = subquestion_execution.direct_ids(result) - seen
            seen.update(new_ids)
            remaining -= len(new_ids)
        for position, entry in enumerate(prepared):
            result = results[position]
            item = entry["item"]
            sub_id = len(parts) + 1
            contract = _write_contract(
                result,
                item["current"],
                units,
                sub_id,
                item.get("context_sources"),
                True,
            )
            subquestion_execution.attach_plan_trace(
                result, item["current"]._plan, s["planner"]
            )
            shadows.append(result.pop("_shadow_inputs", None))
            previous, part = subquestion_execution.merge_part(
                parts,
                units,
                item["current"],
                item["explicit"],
                result,
                contract.get("context_sources"),
            )
            parts.append(part)
    response = qa.assemble(q, parts, s["start"])
    response["trace"]["parallel_stages"] = [
        [index + 1 for index in stage] for stage in stages
    ]
    return {"response": response, "qualification_shadows": shadows}


def after_part(s: State):
    if "response" in s:
        return END
    return "assemble" if len(s["parts"]) == len(s["units"]) else "prepare"


def finish(s: State, runtime: Runtime[Services]):
    return {"response": qa.assemble(s["question"], s["parts"], s["start"])}


def _after_plan(s: State):
    if "response" in s:
        return END
    ledger = model_budget.current()
    # Speculative attempts race with ordered settlement and can consume the
    # budget before a later subquestion gets its serial-equivalent allowance.
    if ledger is not None and (ledger.max_attempts is not None or ledger.deadline is not None):
        return "prepare"
    if parallel_enabled() and len(s["units"]) > 1 and s["question"].reviewer == "none":
        return "batch"
    return "prepare"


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
        _after_plan,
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
        # The draft in state still has text; trace_shadow returns a sanitized
        # public record (IDs/hashes/counts/diffs only).  Errors stay in trace.
        from . import plan_adapter

        try:
            contract = plan_adapter.trace_shadow(
                state["contract_shadow"], result, state.get("catalogue") or {}
            )
        except Exception as exc:  # noqa: BLE001 - old answer must still return
            contract = plan_adapter.failure_record(
                "trace", exc, question=q.question
            )
        result["trace"]["plan_contract"] = contract
    if os.getenv("HEARTQA_EVIDENCE_QUALIFY") == "shadow":
        from . import qualification_adapter

        try:
            shadow_summary = qualification_adapter.aggregate(result)
            if shadow_summary is not None:
                result["trace"]["qualification_shadow_summary"] = shadow_summary
        except Exception as exc:  # noqa: BLE001 - old answer must still return
            result["trace"]["qualification_shadow_summary"] = (
                qualification_adapter.failure_record(
                    "aggregate", exc, question=q.question
                )
            )
    # Issue #20: default-off chain over the #18 plan record and the #19
    # qualification records already present in this result.  It reads the
    # published snapshot once more and writes only its own sanitized trace
    # key; the formal answer, citations, claims, state and node list above
    # are never touched.
    if review_assembly.shadow_enabled():
        if guard and guard[0] in {"urgent", "clinical"}:
            # #23 safety termination: the screen node ended the graph before
            # planning or retrieval.  Never reopen the knowledge base for a
            # shadow projection of these terminal requests.
            result["trace"]["subquestion_review"] = review_assembly.safety_record(
                q.question if isinstance(q.question, str) else None, guard[0]
            )
        else:
            try:
                result["trace"]["subquestion_review"] = review_assembly.run_shadow(
                    q,
                    result,
                    plan_contract=result["trace"].get("plan_contract"),
                    qualification_shadows=qualification_shadows,
                )
            except Exception as exc:  # noqa: BLE001 - the shadow must not break an answer
                result["trace"]["subquestion_review"] = review_assembly.failure_record(
                    "trace", exc, question=q.question
                )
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

    return result
