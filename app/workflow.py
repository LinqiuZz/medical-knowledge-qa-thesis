"""Request-scoped LangGraph orchestration for both FastAPI QA endpoints."""

from dataclasses import dataclass
from time import perf_counter
from typing import TypedDict

from fastapi import HTTPException
from langgraph.graph import END, START, StateGraph
from langgraph.runtime import Runtime
from langsmith import tracing_context

from . import jev, planning, qa, store
from .compound import split_question
from .decision import boundary
from .graph import GraphUnavailable, KnowledgeGraph
from .models import Question
from .retrieval import experiment
from .review import EvidenceReview, for_request


@dataclass
class Services:
    graph: KnowledgeGraph
    reviewer: EvidenceReview | None


class State(TypedDict, total=False):
    plans: list[dict]
    planner: dict
    question: Question
    start: float
    catalogue: dict
    units: list[str]
    parts: list[dict]
    current: Question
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
    normalized = planning.normalize(q.question, catalogue)
    units = split_question(normalized, catalogue)
    if len(units) > 8:
        return {
            "response": qa._gap("clarify", "一次最多可核对八个子问，请分两次提问。")
        }
    plans, planner = jev.propose(q, units, catalogue, experiment.get())
    return {
        "units": units,
        "plans": plans,
        "planner": planner,
        "catalogue": catalogue,
        "parts": [],
    }


def prepare(s: State):
    q = s["question"]
    index = len(s["parts"])
    text = s["units"][index]
    plan = {**s["plans"][index], "planner": s["planner"]}
    with store.database() as db:
        evidence = store.snapshot(db)[2]
    history = s["parts"][: plan.get("antecedent", index) + 1]
    planning.follow(plan, history, s["catalogue"], evidence)
    if not index and q.context_entity:
        plan["reference"] = q.context_entity
        if not plan["targets"]:
            plan["targets"] = [q.context_entity]
        elif plan["intent"] == "comparison" and q.context_entity not in plan["targets"]:
            plan["targets"].insert(0, q.context_entity)
    planning.inferred_target(plan, evidence)
    context = plan.get("reference")
    sources = plan.get("context_sources", [])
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
    current._plan = plan
    result = {}
    if plan.get("missing_context"):
        result = qa._gap("insufficient", "上一问没有足够的已发布依据支持这次追问。")
    elif plan["ambiguous"]:
        result = qa._gap("clarify", "请补充这个子问所指的具体术语。")
    return {"context_sources": sources, "current": current, "result": result}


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
    plan = s["current"]._plan
    item["trace"]["roles"] = plan["mentions"]
    item["trace"]["planner"] = plan["planner"]
    item["trace"]["target_entities"] = plan["targets"] or item["trace"]["entities"]
    item["trace"]["candidate_entities"] = plan["candidates"]
    if plan.get("depends_on"):
        item["trace"].update(depends_on=plan["depends_on"], reference=plan["reference"])
    if len(s["units"]) == 1:
        return {"response": item}
    sub_id = len(s["parts"]) + 1
    if s.get("context_sources"):
        item["trace"]["context_sources"] = s["context_sources"]
    for claim in item["claims"]:
        claim["subquestion_id"] = sub_id
    return {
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
