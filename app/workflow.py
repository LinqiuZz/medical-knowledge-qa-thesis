"""Request-scoped LangGraph orchestration for both FastAPI QA endpoints."""

import os
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass
from time import perf_counter
from typing import TypedDict

from fastapi import HTTPException
from langgraph.graph import END, START, StateGraph
from langgraph.runtime import Runtime
from langsmith import tracing_context

from . import qa, store
from .compound import RELATION, context_for, needs_previous, split_question
from .decision import boundary
from .graph import GraphUnavailable, KnowledgeGraph
from .models import Question
from .review import EvidenceReview, for_request

PARALLEL_ENV = "ECG_PARALLEL_SUBQUESTIONS"


def parallel_enabled():
    return os.getenv(PARALLEL_ENV, "").strip() == "1"


@dataclass
class Services:
    graph: KnowledgeGraph
    reviewer: EvidenceReview | None


class State(TypedDict, total=False):
    question: Question
    start: float
    catalogue: dict
    units: list[str]
    previous: list[str]
    parts: list[dict]
    current: Question
    explicit: list[str]
    context_sources: list[str]
    result: dict
    response: dict


def screen(s: State):
    q = s["question"]
    guard = boundary(q.question)
    if guard and guard[0] in {"urgent", "clinical"}:
        return {"response": qa._gap(*guard)}
    return {}


def plan(s: State):
    q = s["question"]
    with store.database() as db:
        catalogue = store.snapshot(db)[1]
    if q.context_entity and q.context_entity not in catalogue:
        raise HTTPException(422, "上下文实体不存在或已下架")
    units = split_question(q.question, catalogue)
    if len(units) > 8:
        return {
            "response": qa._gap("clarify", "一次最多可核对八个子问，请分两次提问。")
        }
    return {"units": units, "catalogue": catalogue, "previous": [], "parts": []}


def _prepare_unit(q, units, catalogue, index, previous, parts):
    if len(units) == 1:
        return {"current": q, "explicit": [], "result": {}}
    text = units[index]
    explicit, context, ambiguous = context_for(text, previous, q.context_entity, catalogue)
    if not index and not explicit:
        context = q.context_entity
    sources = []
    if index and RELATION.search(text):
        prior = parts[-1]
        direct = {pid for c in prior["claims"] for pid in c["citations"]}
        with store.database() as db:
            evidence = store.cards(store.published(db))
        relations = [
            (r, pid)
            for pid in direct
            if pid in evidence
            for r in evidence[pid]["relations"]
        ]
        if "所属的检查" in text:
            relations = [
                (r, pid)
                for r, pid in relations
                if r["object"] in previous
                and catalogue.get(r["subject"], {}).get("kind") == "检查"
            ]
        else:
            relations = [
                (r, pid)
                for r, pid in relations
                if r["subject"] in previous
                and catalogue.get(r["object"], {}).get("kind") == "波形"
            ]
            if relations:
                text = "这些波形" + text
        parents = {r["subject"] for r, _ in relations}
        ambiguous = len(parents) != 1
        if not ambiguous:
            context = parents.pop()
            sources = sorted({pid for _, pid in relations})
    used = {pid for p in parts for claim in p["claims"] for pid in claim["citations"]}
    reserved = len(units) - index - 1
    current = q.model_copy(
        update={
            "question": text,
            "context_entity": context,
            "limit": max(1, q.limit - len(used) - reserved),
        }
    )
    return {
        "explicit": explicit,
        "context_sources": sources,
        "current": current,
        "result": qa._gap("clarify", "请补充这个子问所指的具体术语。")
        if ambiguous
        else {},
    }


def prepare(s: State):
    return _prepare_unit(
        s["question"],
        s["units"],
        s["catalogue"],
        len(s["parts"]),
        s["previous"],
        s["parts"],
    )


def retrieve(s: State, runtime: Runtime[Services]):
    return {
        "result": qa._answer_one(
            s["current"],
            runtime.context.graph,
            reviewer=runtime.context.reviewer,
            compound=len(s["units"]) > 1,
        )
    }


def _needs_retry(question, result):
    trace = result["trace"]
    return (
        question.mode == "auto"
        and result["status"] == "insufficient"
        and trace["selected"] in {"rag", "sag"}
        and trace.get("review", {}).get("decision") in {None, "reject", "accept"}
        and not trace.get("fallback")
    )


def next_retrieval(s: State):
    return "retry" if _needs_retry(s["question"], s["result"]) else "collect"


def _retry_result(current, original, compound, graph, reviewer):
    first = original["trace"]["selected"]
    other = "sag" if first == "rag" else "rag"
    second = current.model_copy(update={"mode": other, "decision": "local"})
    try:
        candidate = qa._answer_one(
            second,
            graph,
            reviewer=reviewer,
            compound=compound,
        )
    except HTTPException as exc:
        if other != "sag" or not isinstance(exc.__cause__, GraphUnavailable):
            raise
        candidate = None
    chosen = candidate if candidate and candidate["status"] == "answered" else original

    def attempt(mode, item):
        step = {"mode": mode, "status": item["status"] if item else "unavailable"}
        if item and "review" in item["trace"]:
            step["review"] = item["trace"]["review"]
        return step

    durations = [
        x["trace"]["retrieval_ms"]
        for x in (original, candidate)
        if x and x["trace"]["retrieval_ms"] is not None
    ]
    chosen["trace"].update(
        requested="auto",
        decision=original["trace"]["decision"],
        attempts=[attempt(first, original), attempt(other, candidate)],
        retrieval_ms=round(sum(durations), 3) if durations else None,
    )
    return chosen


def retry(s: State, runtime: Runtime[Services]):
    return {
        "result": _retry_result(
            s["current"],
            s["result"],
            len(s["units"]) > 1,
            runtime.context.graph,
            runtime.context.reviewer,
        )
    }


def _merge_part(parts, units, current, explicit, result, context_sources=None):
    sub_id = len(parts) + 1
    if context_sources:
        result["trace"]["context_sources"] = context_sources
    for claim in result["claims"]:
        claim["subquestion_id"] = sub_id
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


def collect(s: State):
    item = s["result"]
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
    return {
        "previous": previous,
        "parts": [*s["parts"], part],
    }


def after_part(s: State):
    if "response" in s:
        return END
    return "assemble" if len(s["parts"]) == len(s["units"]) else "prepare"


def stage_units(units, catalogue):
    """Group consecutive independent units; dependent units always run alone."""
    stages, current = [], []
    for index, text in enumerate(units):
        if needs_previous(text, catalogue):
            if current:
                stages.append(current)
                current = []
            stages.append([index])
        else:
            current.append(index)
    if current:
        stages.append(current)
    return stages


def _run_unit(current, graph, reviewer):
    result = qa._answer_one(current, graph, reviewer=reviewer, compound=True)
    if _needs_retry(current, result):
        result = _retry_result(current, result, True, graph, reviewer)
    return result


def batch(s: State, runtime: Runtime[Services]):
    """Run independent subquestions concurrently in order-preserving stages."""
    q = s["question"]
    units = s["units"]
    catalogue = s["catalogue"]
    stages = stage_units(units, catalogue)
    graph = runtime.context.graph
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
            item = _prepare_unit(q, units, catalogue, index, previous, parts)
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
            slots[slot] = (item, _run_unit(current, graph, reviewer))
        elif jobs:
            with ThreadPoolExecutor(max_workers=min(len(jobs), 4)) as pool:
                futures = {
                    slot: pool.submit(_run_unit, current, graph, reviewer)
                    for slot, (item, current) in jobs.items()
                }
                for slot, future in futures.items():
                    slots[slot] = (jobs[slot][0], future.result())
        remaining = available
        for position, (item, result) in enumerate(slots):
            if position in initial_limits:
                allowed = min(
                    item["current"].limit,
                    max(1, remaining - (len(stage) - position - 1)),
                )
                if initial_limits[position] != allowed:
                    current = item["current"].model_copy(update={"limit": allowed})
                    result = _run_unit(current, graph, reviewer)
                    slots[position] = (item, result)
            remaining -= len(
                {pid for claim in result["claims"] for pid in claim["citations"]}
            )
        for item, result in slots:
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


def finish(s: State):
    return {"response": qa.assemble(s["question"], s["parts"], s["start"])}


def build():
    graph = StateGraph(State, context_schema=Services)
    for name, node in [
        ("screen", screen),
        ("plan", plan),
        ("prepare", prepare),
        ("retrieve", retrieve),
        ("retry", retry),
        ("collect", collect),
        ("assemble", finish),
        ("batch", batch),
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


def answer(q, graph):
    start = perf_counter()
    with tracing_context(enabled=False):
        state = WORKFLOW.invoke(
            {"question": q, "start": start},
            context=Services(graph, for_request(q.reviewer)),
            config={"recursion_limit": 48},
        )
    result = state["response"]
    result["trace"].update(
        requested=q.mode,
        workflow="langgraph",
        elapsed_ms=round((perf_counter() - start) * 1000, 2),
    )
    return result
