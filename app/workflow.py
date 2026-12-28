"""Request-scoped LangGraph orchestration for both FastAPI QA endpoints."""

import os
import re
import sys
from contextlib import contextmanager
from dataclasses import dataclass
from time import perf_counter
from typing import NamedTuple, TypedDict

from fastapi import HTTPException
from langgraph.graph import END, START, StateGraph
from langgraph.runtime import Runtime
from langsmith import tracing_context

from . import (
    attachments,
    chain,
    db_trace,
    entity_roles,
    jev,
    model_budget,
    observability,
    qa,
    references,
    safety,
    review_assembly,
    semantic,
    store,
    terms,
    usage_governance,
)
from .compound import REFERENCE, RELATION, context_for, ordinal_positions, split_question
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
                if db_trace.active() is None:
                    update = function(s, runtime)
                else:
                    with db_trace.stage(name):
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


def plan(s: State, runtime: Runtime[Services]):
    q = s["question"]
    triage_result = s.get("triage") or safety.ensure_triage(q)
    if triage_result.terminal:
        resp = qa._gap(triage_result.status, triage_result.message)
        resp["trace"]["triage"] = triage_result.to_trace()
        return {"triage": triage_result, "response": resp}
    catalogue = store.request_snapshot()[1]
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
    unit_triages = [
        safety.triage_subquestion(unit, units[index - 1] if index else None)
        for index, unit in enumerate(units)
    ]
    for category in ("urgent", "clinical"):
        for ut in unit_triages:
            if ut.terminal and ut.category == category:
                resp = qa._gap(ut.status, ut.message)
                resp["trace"]["triage"] = ut.to_trace()
                return {"triage": ut, "response": resp}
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
    mode = os.getenv("HEARTQA_JEV_PLANNING")
    if runtime.context.offline_plan is not None:
        plans = runtime.context.offline_plan(q, units, plans, catalogue, ambiguous_units)
    elif (
        len(in_scope_indices) == len(units)
        and mode in {"shadow", "guarded"}
        and q.decision == "jev"
        and experiment.get() is None
    ):
        from .semantic_planning import eligible, guarded_plans, review

        if mode == "shadow" or eligible(q, units, plans, planner, ambiguous_units):
            with usage_governance.category_scope("shadow"):
                candidate, log = review(q, units, plans, catalogue, ambiguous_units)
            audit = {k: log[k] for k in ("version", "status", "reason", "calls", "elapsed_ms")}
            if mode == "guarded":
                plans = guarded_plans(plans, candidate, audit)
                if audit["applied"]:
                    planner = {"provider": "jev", "reason": "validated_roles"}
    if mode == "guarded" and not audit:
        # Make an ineligible guarded request distinguishable from guarded
        # being off.  It never enters review and therefore spends no call.
        audit = {
            "version": "E2.1",
            "status": "skipped",
            "reason": "not_eligible",
            "calls": 0,
            "elapsed_ms": 0.0,
            "applied": False,
        }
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
    positions = ordinal_positions(text) if q._prior_pair else set()
    prior_ordinal = (
        q._prior_pair
        and len(positions) == 1
        and len(previous) != 2
    )
    if prior_ordinal:
        context = q._prior_pair[next(iter(positions))]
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
    evidence = store.request_snapshot()[2]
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
        # Consecutive ordinal questions are siblings. Follow the previous
        # pointer's verified dependency, never an unrelated earlier pair.
        if "antecedent" not in role_plan and len(ordinal_positions(text)) == 1:
            last = history[-1]
            origin = last["trace"].get("depends_on")
            if (
                last["status"] == "answered"
                and len(ordinal_positions(last["question"])) == 1
                and isinstance(origin, int) and 0 < origin < len(history)
                and history[origin - 1]["trace"].get("intent") == "comparison"
                and len(history[origin - 1]["trace"]["entities"]) == 2
            ):
                history = history[:origin]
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
            if resolution.reason != "no_reference" and (
                prior["status"] != "answered" or not prior_cards
            ):
                # A follow-up cannot borrow a relation from an earlier answer
                # that was not answered from cited evidence. `follow` already
                # enforces this for its own reference patterns; keep deictics
                # handed to the resolver (e.g. "此波群") on the same path
                # instead of letting them continue as standalone questions.
                role_plan["missing_context"] = True
            elif resolution.context and resolution.context not in excluded:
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
        if not role_plan.get("_guarded"):
            raise UnboundReference()
        # Never substitute another unit when the selected antecedent lacks proof.
        role_plan.update(missing_context=True, targets=[], context_sources=[])
        for key in ("reference", "depends_on"):
            role_plan.pop(key, None)
        context = None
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
    unit_triage = safety.triage_subquestion(text, units[index - 1] if index else None)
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


def collect(s: State, runtime: Runtime[Services]):
    settled = subquestion_execution.settle_result(
        s["result"],
        parts=s["parts"],
        units=s["units"],
        current=s["current"],
        explicit=s["explicit"],
        planner=s["planner"],
        context_sources=s.get("context_sources"),
        merge=len(s["units"]) > 1,
    )
    if settled.part is None:
        return {
            "response": s["result"],
            "qualification_shadows": [settled.shadow_inputs],
        }
    return {
        "previous": settled.previous,
        "parts": [*s["parts"], settled.part],
        "qualification_shadows": [
            *s.get("qualification_shadows", []),
            settled.shadow_inputs,
        ],
    }


class PreparedUnit(NamedTuple):
    """One prepared subquestion of an independent stage."""

    index: int
    item: dict
    current: Question
    initial: int | None


class ParallelJob(NamedTuple):
    """One unit dispatched to the shared parallel runner."""

    position: int
    index: int
    current: Question


def batch(s: State, runtime: Runtime[Services]):
    """Run independent subquestions concurrently in order-preserving stages."""
    q = s["question"]
    units = s["units"]
    stages = stage_units(units, s["catalogue"], s["plans"])
    recall = runtime.context.recall
    reviewer = runtime.context.reviewer
    ledger = model_budget.current()
    timeout = subquestion_execution.stage_timeout()
    parts, previous = [], []
    shadows = []
    for stage in stages:
        used = subquestion_execution.used_citations(parts)
        available, initial_limit = subquestion_execution.initial_stage_limit(
            q.limit, used, len(units), stage
        )
        prepared = []
        for index in stage:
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
            prepared.append(PreparedUnit(index, item, current, initial))
        results = [
            entry.item["result"] if entry.initial is None else None
            for entry in prepared
        ]
        jobs = [
            ParallelJob(position, entry.index, entry.current)
            for position, entry in enumerate(prepared)
            if entry.initial is not None
        ]
        if jobs:
            try:
                values = subquestion_execution.run_parallel(
                    jobs,
                    lambda job: subquestion_execution.run_unit(
                        job.current,
                        job.index,
                        recall=recall,
                        reviewer=reviewer,
                        compound=True,
                        ledger=ledger,
                    ),
                    timeout=timeout,
                )
            except subquestion_execution.StageTimeout as exc:
                # run_parallel has already cancelled and drained the stage.
                raise HTTPException(504, "子问并行阶段超时，请重试。") from exc
            for job, value in zip(jobs, values):
                results[job.position] = value
        remaining = available
        seen = set(used)
        for position, entry in enumerate(prepared):
            item = entry.item
            result = results[position]
            if entry.initial is not None:
                allowed = subquestion_execution.settled_limit(
                    item["current"].limit, remaining, len(stage), position
                )
                if entry.initial != allowed:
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
            settled = subquestion_execution.settle_result(
                results[position],
                parts=parts,
                units=units,
                current=entry.item["current"],
                explicit=entry.item["explicit"],
                planner=s["planner"],
                context_sources=entry.item.get("context_sources"),
            )
            shadows.append(settled.shadow_inputs)
            previous = settled.previous
            parts.append(settled.part)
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
    with store.request_scope():
        return _answer_in_scope(q, recall, observer, offline_plan=offline_plan)


def _answer_in_scope(q, recall: Recall, observer=None, *, offline_plan=None):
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
            semantic=(q.semantic is not False),
            consent=q.attachment_consent,
        )
        attachment_ms = round((perf_counter() - attachment_start) * 1000, 2)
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
            with usage_governance.category_scope("shadow"):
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
    if not effective_triage.terminal and os.getenv("HEARTQA_EVIDENCE_QUALIFY") == "shadow":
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
        if effective_triage.terminal:
            # #23 safety termination: the screen node ended the graph before
            # planning or retrieval.  Never reopen the knowledge base for a
            # shadow projection of these terminal requests.
            result["trace"]["subquestion_review"] = review_assembly.safety_record(
                q.question if isinstance(q.question, str) else None, effective_triage.status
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
    return safety.validate_output(q, result, effective_triage)
