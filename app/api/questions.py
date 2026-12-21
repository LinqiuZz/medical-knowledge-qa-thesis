import hashlib
import json
import re
import threading
import time
from collections import OrderedDict
from contextlib import nullcontext

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import StreamingResponse

from .. import attachments, auth, dialogue, lingshu, observability, personal, store
from .. import model_budget
from ..models import Question
from ..qa import _gap
from ..recall import Recall
from ..workflow import answer, screened_result

class RequestKeys:
    """Bounded, per-app duplicate suppression without caching answers."""

    def __init__(self, clock=time.monotonic, capacity=8192):
        self.clock = clock
        self.capacity = capacity
        self.lock = threading.Lock()
        self.active = set()
        self.finished = OrderedDict()

    def begin(self, key):
        with self.lock:
            now = self.clock()
            while self.finished and next(iter(self.finished.values())) <= now:
                self.finished.popitem(last=False)
            if key in self.active or key in self.finished:
                raise HTTPException(409, "该请求已受理，请勿重复提交。")
            if len(self.active) + len(self.finished) >= self.capacity:
                raise HTTPException(429, "请求记录已满，请稍后重试。", headers={"Retry-After": "60"})
            self.active.add(key)

    def finish(self, key):
        with self.lock:
            self.active.remove(key)
            self.finished[key] = self.clock() + 300


def _once(request: Request, actor: auth.OptionalActor):
    token = request.headers.get("Idempotency-Key")
    if token is None:
        yield
        return
    if not re.fullmatch(r"[A-Za-z0-9_.:-]{1,128}", token):
        raise HTTPException(400, "请求标识格式不正确")
    owner = ("account", actor.name) if actor else (
        "guest", request.client.host if request.client else "unknown"
    )
    key = hashlib.sha256(json.dumps([owner, token]).encode()).digest()
    records = request.app.state.question_keys
    records.begin(key)
    try:
        yield
    finally:
        records.finish(key)


router = APIRouter(dependencies=[Depends(_once)])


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
    terminal = screened_result(q)
    if terminal is not None:
        # Mirrors dialogue.resolve(): a screened request starts a fresh turn.
        if q.reply_to is not None or q.context_entity is not None:
            q = q.model_copy(update={"reply_to": None, "context_entity": None})
        return q, None, terminal
    for aid in q.attachments:
        attachments.check_owner(aid, actor.name if actor else None)
    resolved, choices = dialogue.resolve(actor, q)
    return resolved, choices, None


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


def _events(q, graph, actor, choices, trace_metadata=None):
    if choices:
        yield {"type": "result", "data": _choose_topic(q, choices)}
        return
    with observability.trace(trace_metadata) as span:
        yield {"type": "stage", "stage": "retrieval"}
        with model_budget.answer_ledger(q) as ledger:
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
    q, choices, terminal = _prepare(q, actor)
    if terminal is not None:
        if turn := personal.save(actor, q, {q.mode: terminal}, q.mode):
            terminal["conversation"] = turn
        return terminal
    trace_metadata = _trace_metadata(request)
    for event in _events(q, request.app.state.graph, actor, choices, trace_metadata):
        if event["type"] == "result":
            return event["data"]
    raise HTTPException(503, "问答未完成")


@router.post("/api/qa/stream", tags=["问答"])
def stream(q: Question, request: Request, actor: auth.OptionalActor):
    """POST SSE. Only the terminal result is authoritative and saved."""
    q, choices, terminal = _prepare(q, actor)
    trace_metadata = _trace_metadata(request)

    def encode(event):
        return "data: " + json.dumps(event, ensure_ascii=False) + "\n\n"

    if terminal is not None:
        if turn := personal.save(actor, q, {q.mode: terminal}, q.mode):
            terminal["conversation"] = turn

    def send():
        if terminal is not None:
            yield encode({"type": "result", "data": terminal})
            return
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
    q, choices, terminal = _prepare(q, actor)
    if terminal is not None:
        modes = ("rag", "sag", "hybrid") if expanded else ("rag", "sag")
        result = {"revisions": [], **{mode: terminal for mode in modes}}
        if turn := personal.save(
            actor, q, {mode: terminal for mode in modes}, "compare3" if expanded else "compare"
        ):
            result["conversation"] = turn
        return result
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
    with model_budget.answer_ledger(q) as ledger:
        identity = (
            ledger.bind(user=actor.name if actor else None)
            if ledger is not None
            else nullcontext()
        )
        with identity:
            for mode in ("rag", "sag", "hybrid") if expanded else ("rag", "sag"):
                item_q = q.model_copy(update={"mode": mode, "decision": "local"})
                branch = ledger.bind(compare_mode=mode) if ledger is not None else nullcontext()
                with branch, observability.trace(trace_metadata) as span:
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
    if turn := personal.save(actor, q, result, "compare3" if expanded else "compare"):
        result["conversation"] = turn
    return {"revisions": sorted(before), **result}
