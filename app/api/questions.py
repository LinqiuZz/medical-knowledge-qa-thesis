import json
import re

from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import StreamingResponse

from .. import attachments, auth, dialogue, lingshu, observability, personal, store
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


def _prepare(q, actor):
    for aid in q.attachments:
        attachments.check_owner(aid, actor.name if actor else None)
    return dialogue.resolve(actor, q)


def _trace_metadata(request):
    benchmark = request.headers.get("x-heartqa-benchmark", "").strip()
    if not benchmark:
        return {"source": "online"}
    if not re.fullmatch(r"[A-Za-z0-9_.-]{1,64}", benchmark):
        raise HTTPException(400, "评测标识格式不正确")
    return {"source": "benchmark", "benchmark": benchmark}


def _events(q, graph, actor, choices, trace_metadata=None):
    if choices:
        yield {"type": "result", "data": _choose_topic(q, choices)}
        return
    with observability.trace(trace_metadata) as span:
        yield {"type": "stage", "stage": "retrieval"}
        result = answer(q, Recall(graph), observer=span)
        yield from lingshu.generate(q, result)
        if turn := personal.save(actor, q, {q.mode: result}, q.mode):
            result["conversation"] = turn
        observability.finish(span, result)
        yield {"type": "result", "data": result}


@router.post("/api/qa", tags=["问答"])
def qa(q: Question, request: Request, actor: auth.OptionalActor):
    """默认 auto + jev。设置 decision=local、semantic=false、generator=extract 使用本地问答。"""
    q, choices = _prepare(q, actor)
    trace_metadata = _trace_metadata(request)
    for event in _events(q, request.app.state.graph, actor, choices, trace_metadata):
        if event["type"] == "result":
            return event["data"]
    raise HTTPException(503, "问答未完成")


@router.post("/api/qa/stream", tags=["问答"])
def stream(q: Question, request: Request, actor: auth.OptionalActor):
    """POST SSE. Only the terminal result is authoritative and saved."""
    q, choices = _prepare(q, actor)
    trace_metadata = _trace_metadata(request)

    def encode(event):
        return "data: " + json.dumps(event, ensure_ascii=False) + "\n\n"

    def send():
        try:
            for event in _events(
                q, request.app.state.graph, actor, choices, trace_metadata
            ):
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
    q, choices = _prepare(q, actor)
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
    trace_metadata = _trace_metadata(request)
    result = {}
    for mode in ("rag", "sag", "hybrid") if expanded else ("rag", "sag"):
        item_q = q.model_copy(update={"mode": mode, "decision": "local"})
        with observability.trace(trace_metadata) as span:
            item = answer(item_q, recall, observer=span)
            if q.generator == "lingshu":
                for _ in lingshu.generate(q, item):
                    pass
            observability.finish(span, item)
            result[mode] = item
    with store.database() as db:
        after = store.active_ids(db)
    if after != before:
        raise HTTPException(409, "对照期间资料发生更新，请重试")
    if turn := personal.save(actor, q, result, "compare3" if expanded else "compare"):
        result["conversation"] = turn
    return {"revisions": sorted(before), **result}
