"""Request-scoped LangGraph orchestration for both FastAPI QA endpoints."""

import re
from dataclasses import dataclass
from time import perf_counter
from typing import TypedDict

from fastapi import HTTPException
from langgraph.graph import END, START, StateGraph
from langgraph.runtime import Runtime
from langsmith import tracing_context

from . import qa, store
from .compound import context_for, split_question
from .decision import boundary
from .graph import GraphUnavailable, KnowledgeGraph
from .models import Question
from .review import EvidenceReview, for_request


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
        catalogue = store.catalogue(store.published(db))
    if q.context_entity and q.context_entity not in catalogue:
        raise HTTPException(422, "上下文实体不存在或已下架")
    units = split_question(q.question, catalogue)
    if len(units) > 8:
        return {
            "response": qa._gap("clarify", "一次最多可核对八个子问，请分两次提问。")
        }
    return {"units": units, "catalogue": catalogue, "previous": [], "parts": []}


def prepare(s: State):
    q = s["question"]
    if len(s["units"]) == 1:
        return {"current": q, "explicit": [], "result": {}}
    index = len(s["parts"])
    text = s["units"][index]
    explicit, context, ambiguous = context_for(
        text, s["previous"], q.context_entity, s["catalogue"]
    )
    if not index and not explicit:
        context = q.context_entity
    sources = []
    if index and ("所属的检查" in text or re.match(r"^分别(?:反映|代表)", text)):
        prior = s["parts"][-1]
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
                if r["object"] in s["previous"]
                and s["catalogue"].get(r["subject"], {}).get("kind") == "检查"
            ]
        else:
            relations = [
                (r, pid)
                for r, pid in relations
                if r["subject"] in s["previous"]
                and s["catalogue"].get(r["object"], {}).get("kind") == "波形"
            ]
            if relations:
                text = "这些波形" + text
        parents = {r["subject"] for r, _ in relations}
        ambiguous = len(parents) != 1
        if not ambiguous:
            context = parents.pop()
            sources = sorted({pid for _, pid in relations})
    used = {
        pid for p in s["parts"] for claim in p["claims"] for pid in claim["citations"]
    }
    reserved = len(s["units"]) - index - 1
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


def retrieve(s: State, runtime: Runtime[Services]):
    return {
        "result": qa._answer_one(
            s["current"],
            runtime.context.graph,
            reviewer=runtime.context.reviewer,
            compound=len(s["units"]) > 1,
        )
    }


def next_retrieval(s: State):
    trace = s["result"]["trace"]
    if (
        s["question"].mode == "auto"
        and s["result"]["status"] == "insufficient"
        and trace["selected"] in {"rag", "sag"}
        and trace.get("review", {}).get("decision") in {None, "reject", "accept"}
        and not trace.get("fallback")
    ):
        return "retry"
    return "collect"


def retry(s: State, runtime: Runtime[Services]):
    original = s["result"]
    first = original["trace"]["selected"]
    other = "sag" if first == "rag" else "rag"
    second = s["current"].model_copy(update={"mode": other, "decision": "local"})
    try:
        candidate = qa._answer_one(
            second,
            runtime.context.graph,
            reviewer=runtime.context.reviewer,
            compound=len(s["units"]) > 1,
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
    return {"result": chosen}


def collect(s: State):
    item = s["result"]
    if len(s["units"]) == 1:
        return {"response": item}
    sub_id = len(s["parts"]) + 1
    if s.get("context_sources"):
        item["trace"]["context_sources"] = s["context_sources"]
    for claim in item["claims"]:
        claim["subquestion_id"] = sub_id
    current = s["current"]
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
