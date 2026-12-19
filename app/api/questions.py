import json
import re
from contextlib import nullcontext

from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import StreamingResponse

from .. import (
    attachments,
    auth,
    decision,
    dialogue,
    lingshu,
    model_budget,
    observability,
    personal,
    store,
)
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


def _with_ledger(events, ledger, *, binding=None):
    """Advance a streaming generator inside the ledger's context, one step at a time.

    A context-manager scope cannot span a generator yield under Starlette (the
    context variable token is bound to the context where it was created). Each
    next() runs inside a fresh same-context scope instead.
    """
    if ledger is None:
        yield from events
        return
    iterator = iter(events)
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


def _is_safety_question(q) -> bool:
    guard = decision.boundary(q.question)
    return bool(guard and guard[0] in {"urgent", "clinical"})


def _check_budget_for_request(q) -> None:
    """Validate runtime budget config for non-safety HTTP requests.

    Safety triage remains independently available with zero model calls;
    non-safety requests fail cleanly with HTTP 503 instead of an unhandled 500
    or a misleading 200 SSE stream if env config was corrupted at runtime.
    """
    if _is_safety_question(q):
        return
    try:
        model_budget.load_env_config()
    except model_budget.BudgetConfigError as exc:
        raise HTTPException(503, f"模型预算配置无效：{exc}") from None


def _request_ledger(q):
    try:
        model_budget.load_env_config()
    except model_budget.BudgetConfigError as exc:
        if _is_safety_question(q):
            return nullcontext(None)
        raise HTTPException(503, f"模型预算配置无效：{exc}") from None
    return model_budget.answer_ledger(q)


def _events(q, graph, actor, choices, trace_metadata=None):
    if choices:
        yield {"type": "result", "data": _choose_topic(q, choices)}
        return
    with observability.trace(trace_metadata) as span:
        yield {"type": "stage", "stage": "retrieval"}
        with _request_ledger(q) as ledger:
            identity = (
                ledger.bind(user=actor.name if actor else None)
                if ledger is not None
                else nullcontext()
            )
            with identity:
                result = answer(q, Recall(graph), observer=span)
        try:
            for event in _with_ledger(
                lingshu.generate(q, result),
                ledger,
                binding={"user": actor.name if actor else None},
            ):
                yield event
        finally:
            if ledger is not None:
                result.setdefault("trace", {})["model_budget"] = ledger.snapshot()
                ledger.attach(span)
        if turn := personal.save(actor, q, {q.mode: result}, q.mode):
            result["conversation"] = turn
        observability.finish(span, result)
        yield {"type": "result", "data": result}


@router.post("/api/qa", tags=["问答"])
def qa(q: Question, request: Request, actor: auth.OptionalActor):
    """默认 auto + jev。设置 decision=local、semantic=false、generator=extract 使用本地问答。"""
    q, choices = _prepare(q, actor)
    trace_metadata = _trace_metadata(request)
    if not choices:
        _check_budget_for_request(q)
    for event in _events(q, request.app.state.graph, actor, choices, trace_metadata):
        if event["type"] == "result":
            return event["data"]
    raise HTTPException(503, "问答未完成")


@router.post("/api/qa/stream", tags=["问答"])
def stream(q: Question, request: Request, actor: auth.OptionalActor):
    """POST SSE. Only the terminal result is authoritative and saved."""
    q, choices = _prepare(q, actor)
    trace_metadata = _trace_metadata(request)
    if not choices:
        _check_budget_for_request(q)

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
    _check_budget_for_request(q)
    result = {}
    with _request_ledger(q) as ledger:
        identity = (
            ledger.bind(user=actor.name if actor else None)
            if ledger is not None
            else nullcontext()
        )
        with identity:
            for mode in ("rag", "sag", "hybrid") if expanded else ("rag", "sag"):
                item_q = q.model_copy(update={"mode": mode, "decision": "local"})
                with observability.trace(trace_metadata) as span:
                    item = answer(item_q, recall, observer=span)
                    if q.generator == "lingshu":
                        for _ in lingshu.generate(q, item):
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
    if turn := personal.save(actor, q, result, "compare3" if expanded else "compare"):
        result["conversation"] = turn
    return {"revisions": sorted(before), **result}
