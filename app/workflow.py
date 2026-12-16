"""Request-scoped LangGraph orchestration for both FastAPI QA endpoints."""

import re
from dataclasses import dataclass
from time import perf_counter
from typing import TypedDict

from fastapi import HTTPException
from langgraph.graph import END, START, StateGraph
from langgraph.runtime import Runtime
from langsmith import tracing_context

from . import attachments, observability, qa, store
from .compound import context_for, split_question
from .decision import boundary
from .graph import GraphUnavailable
from .models import Question
from .recall import Recall
from .review import EvidenceReview, for_request


@dataclass
class Services:
    recall: Recall
    reviewer: EvidenceReview | None
    observer: object | None = None


class State(TypedDict, total=False):
    question: Question
    start: float
    catalogue: dict
    units: list[str]
    ambiguous_units: list[int]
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
    units = split_question(q.question, catalogue, ambiguous=ambiguous_units)
    if len(units) > 8:
        return {
            "response": qa._gap("clarify", "一次最多可核对八个子问，请分两次提问。")
        }
    return {"units": units, "ambiguous_units": ambiguous_units, "catalogue": catalogue, "previous": [], "parts": []}


def prepare(s: State, runtime: Runtime[Services]):
    q = s["question"]
    if len(s["units"]) == 1:
        return {"current": q, "explicit": [], "result": {}}
    index = len(s["parts"])
    text = s["units"][index]
    explicit, context, ambiguous = context_for(
        text, s["previous"], q.context_entity, s["catalogue"]
    )
    if (
        q._prior_pair
        and ("前者" in text) != ("后者" in text)
        and len(s["previous"]) != 2
    ):
        context = q._prior_pair[0 if "前者" in text else 1]
        ambiguous = False
    elif not index and not explicit:
        context = q.context_entity
        if context and q.reply_to:
            ambiguous = False
    sources = []
    if index and ("所属的检查" in text or re.match(r"^分别(?:反映|代表)", text)):
        prior = s["parts"][-1]
        direct = {pid for c in prior["claims"] for pid in c["citations"]}
        with store.database() as db:
            evidence = store.snapshot(db)[2]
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
                and r["predicate"] == "包含波形"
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
            runtime.context.recall,
            reviewer=runtime.context.reviewer,
            compound=len(s["units"]) > 1,
        )
    }


def next_retrieval(s: State):
    trace = s["result"]["trace"]
    choice = trace["decision"]
    jev = choice.get("provider") == "jev"
    if (
        s["question"].mode == "auto"
        and s["result"]["status"] == "insufficient"
        and (choice.get("backup") in {"rag","sag","hybrid"} if jev else trace["selected"] in {"rag", "sag"})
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
    second = s["current"].model_copy(update={"mode": other, "decision": "jev" if jev else "local"})
    try:
        candidate = qa._answer_one(
            second,
            runtime.context.recall,
            reviewer=runtime.context.reviewer,
            compound=len(s["units"]) > 1,
        )
    except HTTPException as exc:
        if other not in {"sag","hybrid"} or not isinstance(exc.__cause__, GraphUnavailable):
            raise
        candidate = None
    chosen = candidate if candidate and candidate["status"] == "answered" else original

    def attempt(mode, item):
        step = {"mode": mode, "status": item["status"] if item else "unavailable"}
        if item and "review" in item["trace"]:
            step["review"] = item["trace"]["review"]
        if item:
            for field in ("rerank_decision","rerank","retrieval_api_calls"):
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


def answer(q, recall: Recall, observer=None):
    start = perf_counter()
    references = None
    attachment_meta = {}
    attachment_ms = None
    if q.attachments and not boundary(q.question):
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
            context=Services(recall, for_request(q.reviewer), observer),
            config={"recursion_limit": 48},
        )
    result = state["response"]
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
