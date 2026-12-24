import json
import re
from contextlib import nullcontext

from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import StreamingResponse

from .. import attachments, auth, dialogue, lingshu, observability, personal, store
from .. import model_budget
from ..models import Question
from ..qa import _gap
from ..recall import Recall
from ..workflow import answer

router = APIRouter()


def _choose_topic(q, choices):
    result = _gap("clarify", "无法唯一确定指代，请选择要追问的术语。")
    result["conversation"] = {
        "id": None,
        "parent_id": q.reply_to,
        "topics": choices,
        "needs_choice": True,
    }
    return result


def _prepare(q, actor, *, benchmark=False):
    for aid in q.attachments:
        attachments.check_owner(aid, actor.name if actor else None)
    return dialogue.resolve(actor, q, benchmark=benchmark)


def _trace_metadata(request, actor):
    benchmark = request.headers.get("x-heartqa-benchmark", "").strip()
    if not benchmark or actor is None or actor.role != "admin":
        return {"source": "online"}
    if not re.fullmatch(r"[A-Za-z0-9_.-]{1,64}", benchmark):
        raise HTTPException(400, "评测标识格式不正确")
    return {"source": "benchmark", "benchmark": benchmark}


def _with_ledger(events, ledger, *, binding=None):
    """Advance a streaming generator inside the ledger's context, one step at a time.

    Starlette runs a sync SSE body in a threadpool and copies the context for
    every next() call, so a ContextVar set around a yield would not survive to
    the following step.  Enter the same ledger scope inside each step instead,
    then restore it before yielding the event outward (no suspended leak).
    """
    if ledger is None:
        yield from events
        return
    iterator = iter(events)
    try:
        while True:
            with model_budget.ledger_scope(ledger):
                try:
                    if binding:
                        with ledger.bind(**binding):
                            event = next(iterator)
                    else:
                        event = next(iterator)
                except StopIteration:
                    return
            yield event
    finally:
        close = getattr(iterator, "close", None)
        if close is not None:
            with model_budget.ledger_scope(ledger):
                close()


def _events(q, graph, actor, choices, trace_metadata=None):
    if choices:
        yield {"type": "result", "data": _choose_topic(q, choices)}
        return
    benchmark = (trace_metadata or {}).get("source") == "benchmark"
    with observability.trace(trace_metadata) as span:
        yield {"type": "stage", "stage": "retrieval"}
        name = getattr(actor, "name", None)
        with model_budget.answer_ledger(q) as ledger:
            if ledger is None:
                result = answer(q, Recall(graph), observer=span)
            else:
                with ledger.bind(user=name):
                    result = answer(q, Recall(graph), observer=span)
        stream = _with_ledger(
            lingshu.generate(q, result), ledger, binding={"user": name}
        )
        try:
            for event in stream:
                yield event
        finally:
            stream.close()
            if ledger is not None:
                result.setdefault("trace", {})["model_budget"] = ledger.snapshot()
                ledger.attach(span)
        if turn := personal.save(
            actor, q, {q.mode: result}, q.mode, benchmark=benchmark
        ):
            result["conversation"] = turn
        observability.finish(span, result)
        yield {"type": "result", "data": result}


@router.post("/api/qa", tags=["问答"])
def qa(q: Question, request: Request, actor: auth.OptionalActor):
    """默认 auto + jev。设置 decision=local、semantic=false、generator=extract 使用本地问答。"""
    trace_metadata = _trace_metadata(request, actor)
    q, choices = _prepare(
        q, actor, benchmark=trace_metadata["source"] == "benchmark"
    )
    for event in _events(q, request.app.state.graph, actor, choices, trace_metadata):
        if event["type"] == "result":
            return event["data"]
    raise HTTPException(503, "问答未完成")


@router.post("/api/qa/stream", tags=["问答"])
def stream(q: Question, request: Request, actor: auth.OptionalActor):
    """POST SSE. Only the terminal result is authoritative and saved."""
    trace_metadata = _trace_metadata(request, actor)
    q, choices = _prepare(
        q, actor, benchmark=trace_metadata["source"] == "benchmark"
    )

    def encode(event):
        return "data: " + json.dumps(event, ensure_ascii=False) + "\n\n"

    def send():
        events = _events(
            q, request.app.state.graph, actor, choices, trace_metadata
        )
        try:
            for event in events:
                yield encode(event)
        except HTTPException as exc:
            yield encode(
                {
                    "type": "error",
                    "status": exc.status_code,
                    "detail": exc.detail,
                    **(
                        {"retry_after": exc.headers["Retry-After"]}
                        if exc.headers and "Retry-After" in exc.headers
                        else {}
                    ),
                }
            )
        except (OSError, RuntimeError, ValueError):
            yield encode(
                {"type": "error", "status": 500, "detail": "问答处理失败，请重试。"}
            )
        finally:
            events.close()

    return StreamingResponse(
        send(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-store", "X-Accel-Buffering": "no"},
    )


@router.post("/api/qa/compare", tags=["问答"])
def compare(
    q: Question, request: Request, actor: auth.OptionalActor, expanded: bool = False
):
    """固定同一语料与生成器，默认两路，expanded=true 时附加组合检索。图谱不可用时返回 503。"""
    trace_metadata = _trace_metadata(request, actor)
    benchmark = trace_metadata["source"] == "benchmark"
    q, choices = _prepare(q, actor, benchmark=benchmark)
    if choices:
        gap = _choose_topic(q, choices)
        return {
            "revisions": [],
            "conversation": gap["conversation"],
            **{
                k: gap
                for k in (("rag", "sag", "hybrid") if expanded else ("rag", "sag"))
            },
        }
    with store.database() as db:
        before = store.active_ids(db)
    recall = Recall(request.app.state.graph)
    result = {}
    with model_budget.answer_ledger(q) as ledger:
        identity = (
            ledger.bind(user=getattr(actor, "name", None))
            if ledger is not None
            else nullcontext()
        )
        with identity:
            for mode in ("rag", "sag", "hybrid") if expanded else ("rag", "sag"):
                item_q = q.model_copy(update={"mode": mode, "decision": "local"})
                arm = ledger.bind(comparison_arm=mode) if ledger is not None else nullcontext()
                with arm, observability.trace(trace_metadata) as span:
                    item = answer(item_q, recall, observer=span)
                    if q.generator == "lingshu":
                        for _ in lingshu.generate(item_q, item):
                            pass
                    if ledger is not None:
                        item.setdefault("trace", {})["model_budget"] = ledger.snapshot()
                        ledger.attach(span)
                    observability.finish(span, item)
                    result[mode] = item
    with store.database() as db:
        after = store.active_ids(db)
    if after != before:
        raise HTTPException(409, "对照期间资料发生更新，请重试")
    if turn := personal.save(
        actor,
        q,
        result,
        "compare3" if expanded else "compare",
        benchmark=benchmark,
    ):
        result["conversation"] = turn
    return {"revisions": sorted(before), **result}
