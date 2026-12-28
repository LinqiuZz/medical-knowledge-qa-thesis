import copy
import hashlib
import json
from contextvars import copy_context

import anyio
import re
import sys
from contextlib import closing, contextmanager, nullcontext
import threading
import time
from collections import OrderedDict

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import StreamingResponse

from .. import (
    attachments,
    auth,
    dialogue,
    lingshu,
    model_budget,
    observability,
    personal,
    safety,
    store,
)
from ..models import Question
from ..qa import _gap
from ..recall import Recall
from ..workflow import answer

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


class _EventStream(StreamingResponse):
    async def stream_response(self, send):
        try:
            await super().stream_response(send)
        finally:
            # A disconnect can occur during ASGI send, outside the iterator.
            with anyio.CancelScope(shield=True):
                await self.body_iterator.aclose()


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
    triage_result = safety.ensure_triage(q)
    # A terminal safety screen must not touch attachment storage at all, not even
    # for ownership metadata.  Only allowed questions proceed to ownership checks.
    if not triage_result.terminal:
        for aid in q.attachments:
            attachments.check_owner(aid, actor.name if actor else None)
    resolved, choices = dialogue.resolve(actor, q, benchmark=benchmark)
    if not choices and not safety.ensure_triage(resolved).terminal:
        try:
            model_budget.load_env_config()
        except model_budget.BudgetConfigError as exc:
            raise HTTPException(503, f"模型预算配置无效：{exc}") from None
    return resolved, choices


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


def _events(q, graph, actor, choices, trace_metadata=None):
    if choices:
        yield {"type": "result", "data": _choose_topic(q, choices)}
        return
    triage_result = safety.ensure_triage(q)
    benchmark = (trace_metadata or {}).get("source") == "benchmark"
    # Keep the connection through delivery. Each borrow starts a fresh read
    # transaction, so attachment work and SSE waits never pin a publication.
    with observability.trace(trace_metadata) as span, store.request_scope():
        yield {"type": "stage", "stage": "retrieval"}
        name = getattr(actor, "name", None)
        with _open_ledger(q, triage_result) as ledger:
            if ledger is None:
                result = answer(q, Recall(graph), observer=span)
            else:
                with ledger.bind(user=name):
                    result = answer(q, Recall(graph), observer=span)
        terminal = triage_result.terminal or result.get("trace", {}).get(
            "triage", {}
        ).get("terminal")
        stream = _with_ledger(
            () if terminal else lingshu.generate(q, result),
            ledger,
            binding={"user": name},
        )
        try:
            yield from stream
        finally:
            stream.close()
            if ledger is not None:
                result.setdefault("trace", {})["model_budget"] = ledger.snapshot()
                ledger.attach(span)
        result = safety.validate_output(q, result, triage_result)
        if turn := personal.finalize(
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
    with closing(_events(q, request.app.state.graph, actor, choices, trace_metadata)) as stream_events:
        for event in stream_events:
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

    async def send():
        # All next/close calls enter the same Context, even on different workers.
        ctx = copy_context()
        events = _events(q, request.app.state.graph, actor, choices, trace_metadata)
        end = object()
        try:
            while True:
                event = await anyio.to_thread.run_sync(ctx.run, next, events, end)
                if event is end:
                    return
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
        except Exception:  # headers already sent; never expose provider/DB details
            yield encode(
                {"type": "error", "status": 500, "detail": "问答处理失败，请重试。"}
            )
        finally:
            with anyio.CancelScope(shield=True):
                await anyio.to_thread.run_sync(ctx.run, events.close)

    return _EventStream(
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
    modes = ("rag", "sag", "hybrid") if expanded else ("rag", "sag")
    if choices:
        gap = _choose_topic(q, choices)
        return {
            "revisions": [],
            "conversation": gap["conversation"],
            **{k: gap for k in modes},
        }
    triage_result = safety.ensure_triage(q)
    if triage_result.terminal:
        result = {}
        with _open_ledger(q, triage_result) as ledger:
            identity = (
                ledger.bind(user=actor.name if actor else None)
                if ledger is not None
                else nullcontext()
            )
            with identity:
                with observability.trace(trace_metadata) as span:
                    base = answer(q, Recall(None), observer=span)
                    if ledger is not None:
                        base.setdefault("trace", {})["model_budget"] = ledger.snapshot()
                        ledger.attach(span)
                    base = safety.validate_output(q, base, triage_result)
                    observability.finish(span, base)
        for mode in modes:
            item = copy.deepcopy(base)
            item.setdefault("trace", {})["requested"] = mode
            item_q = safety.carry_triage(
                q, q.model_copy(update={"mode": mode, "decision": "local"})
            )
            result[mode] = safety.validate_output(item_q, item, triage_result)
        if turn := personal.finalize(
            actor, q, result, "compare3" if expanded else "compare", benchmark=benchmark
        ):
            result["conversation"] = turn
        return {"revisions": [], **result}
    with store.database() as db:
        before = store.publication_state(db)
    recall = Recall(request.app.state.graph)
    result = {}
    with model_budget.answer_ledger(q) as ledger:
        identity = (
            ledger.bind(user=getattr(actor, "name", None))
            if ledger is not None
            else nullcontext()
        )
        with identity:
            for mode in modes:
                item_q = safety.carry_triage(
                    q, q.model_copy(update={"mode": mode, "decision": "local"})
                )
                arm = (
                    ledger.bind(comparison_arm=mode)
                    if ledger is not None
                    else nullcontext()
                )
                with arm, observability.trace(trace_metadata) as span:
                    item = answer(item_q, recall, observer=span)
                    if (
                        q.generator == "lingshu"
                        and not item.get("trace", {}).get("triage", {}).get("terminal")
                    ):
                        with closing(lingshu.generate(item_q, item)) as stream_events:
                            for _ in stream_events:
                                pass
                    if ledger is not None:
                        item.setdefault("trace", {})["model_budget"] = ledger.snapshot()
                        ledger.attach(span)
                    item = safety.validate_output(item_q, item, triage_result)
                    observability.finish(span, item)
                    result[mode] = item
    if turn := personal.finalize(
        actor,
        q,
        result,
        "compare3" if expanded else "compare",
        benchmark=benchmark,
        comparison=before,
    ):
        result["conversation"] = turn
    return {"revisions": sorted(before.revisions), **result}
