import json
import re
from contextlib import asynccontextmanager
from typing import Annotated

from fastapi import Depends, FastAPI, File, HTTPException, Query, Request, UploadFile
from fastapi.exception_handlers import request_validation_exception_handler
from fastapi.exceptions import RequestValidationError
from fastapi.openapi.docs import get_swagger_ui_html
from fastapi.responses import FileResponse, JSONResponse, Response, StreamingResponse
from fastapi.staticfiles import StaticFiles
from swagger_ui_bundle import swagger_ui_path

from . import (
    attachments,
    auth,
    backup,
    board,
    decision,
    dialogue,
    ecg,
    explore,
    lingshu,
    observability,
    personal,
    rerank,
    store,
    textbooks,
    vector_index,
)
from .graph import GraphUnavailable, KnowledgeGraph
from .models import Article, Draft, Question, Review
from .qa import _gap, public_card
from .recall import Recall
from .terms import norm
from .workflow import answer


@asynccontextmanager
async def lifespan(app):
    store.init()
    vector_index.refresh()
    graph = KnowledgeGraph()
    app.state.graph = graph
    try:
        if graph.driver:
            try:
                with store.database() as db:
                    graph.sync(store.published(db))
            except GraphUnavailable:
                pass  # RAG remains usable; status and manual SAG expose the outage.
        yield
    finally:
        graph.close()


app = FastAPI(
    title="心电医疗常识问答后端",
    version="1.0.0",
    docs_url=None,
    redoc_url=None,
    lifespan=lifespan,
)
app.mount(
    "/assets/swagger", StaticFiles(directory=str(swagger_ui_path)), name="swagger"
)


app.include_router(auth.router)
app.include_router(personal.router)

WEB = store.ROOT / "app" / "web"
app.mount("/ui", StaticFiles(directory=WEB), name="reader")


@app.middleware("http")
async def limit_attachment_body(request: Request, call_next):
    """Reject obviously oversized uploads before multipart parsing spools them."""
    if request.method == "POST" and request.url.path == "/api/attachments":
        length = request.headers.get("content-length", "")
        if length.isdigit() and int(length) > attachments.MAX_BYTES + 2 * 1024 * 1024:
            return JSONResponse(
                status_code=413, content={"detail": "单个附件不能超过 50 MB。"}
            )
    response = await call_next(request)
    if request.url.path.startswith(
        (
            "/api/auth",
            "/api/history",
            "/api/qa",
            "/api/attachments",
            "/api/admin",
            "/api/revisions",
            "/api/sources",
        )
    ):
        response.headers["Cache-Control"] = "no-store"
    return response


@app.get("/", include_in_schema=False)
def index():
    return FileResponse(WEB / "index.html", headers={"Cache-Control": "no-store"})


@app.get("/api/evaluation/passages", response_class=FileResponse)
def passage_evaluation():
    """Frozen public teaching benchmark only. No runtime requests or database access."""
    return FileResponse(
        store.ROOT / "benchmarks" / "results" / "passages" / "run.json",
        media_type="application/json",
        headers={"Cache-Control": "no-store"},
    )


@app.get("/api/evaluation/bridge", response_class=FileResponse)
@app.get("/api/evaluation/bridge-terminal", response_class=FileResponse)
@app.get("/api/evaluation/bridge-replay", response_class=FileResponse)
@app.get("/api/evaluation/bridge-regression", response_class=FileResponse)
def bridge_report(request: Request):
    filename = {
        "bridge": "complete.json",
        "bridge-terminal": "terminal.json",
        "bridge-regression": "regression.json",
        "bridge-replay": "replay.json",
    }[request.url.path.rsplit("/", 1)[-1]]
    return FileResponse(
        store.ROOT / "benchmarks" / "results" / "bridge" / filename,
        media_type="application/json",
        headers={"Cache-Control": "no-store"},
    )


def _mixed_report(filename: str):
    return FileResponse(
        store.ROOT / "benchmarks" / "results" / "mixed" / filename,
        media_type="application/json",
        headers={"Cache-Control": "no-store"},
    )


@app.get("/api/evaluation/mixed", response_class=FileResponse)
def mixed_evaluation():
    return _mixed_report("run.json")


@app.get("/api/evaluation/mixed-lookup", response_class=FileResponse)
def mixed_lookup_evaluation():
    return _mixed_report("lookup.json")


@app.get("/api/evaluation/hpo", response_class=FileResponse)
def hpo_evaluation():
    """Paired scores over the HPO holdout, never runtime questions."""
    return FileResponse(
        store.ROOT / "benchmarks" / "results" / "hpo" / "run.json",
        media_type="application/json",
        headers={"Cache-Control": "no-store"},
    )


@app.get("/api/evaluation/hpo-lookup", response_class=FileResponse)
def hpo_lookup_evaluation():
    """Engineering replay, separate from the frozen blind comparison."""
    return FileResponse(
        store.ROOT / "benchmarks" / "results" / "hpo" / "lookup.json",
        media_type="application/json",
        headers={"Cache-Control": "no-store"},
    )


@app.get("/api/evaluation/hpo-confirm", response_class=FileResponse)
def hpo_confirmation():
    """New terms, four conditions, before the clause-boundary repair."""
    return FileResponse(
        store.ROOT / "benchmarks" / "results" / "hpo" / "confirm.json",
        media_type="application/json",
        headers={"Cache-Control": "no-store"},
    )


@app.get("/api/evaluation/hpo-repaired", response_class=FileResponse)
def hpo_repaired():
    """Replay the confirmation set with repaired clause boundaries."""
    return FileResponse(
        store.ROOT / "benchmarks" / "results" / "hpo" / "repaired.json",
        media_type="application/json",
        headers={"Cache-Control": "no-store"},
    )


@app.get("/docs", include_in_schema=False)
def docs():
    return get_swagger_ui_html(
        openapi_url="/openapi.json",
        title="心电问答 · 本地 API",
        swagger_js_url="/assets/swagger/swagger-ui-bundle.js",
        swagger_css_url="/assets/swagger/swagger-ui.css",
        swagger_favicon_url="/assets/swagger/favicon-32x32.png",
        swagger_ui_parameters={"validatorUrl": None, "persistAuthorization": False},
    )


@app.exception_handler(GraphUnavailable)
async def graph_error(request, exc):
    return JSONResponse(status_code=503, content={"detail": str(exc)})


@app.exception_handler(RequestValidationError)
async def invalid_payload(request, exc):
    if request.url.path.startswith("/api/auth/"):
        return JSONResponse(
            status_code=422,
            content={
                "detail": "账号资料格式不正确。注册用户名限 2 至 32 个中英文、数字、下划线或短横线，新密码须为 12 至 256 个字符。"
            },
        )
    if request.url.path != "/api/ecg/analyze":
        return await request_validation_exception_handler(request, exc)
    # The default validation error may echo all samples or a non-JSON float.
    issue = exc.errors()[0]
    path = issue["loc"][1:]
    field = path[0] if path else None
    message = {
        "leads": "请按示例顺序提供十二个导联名称。",
        "sampling_hz": "采样率须为 100 Hz。",
        "unit": "波形单位须为 mV。",
        "values": "须按十二导联提供波形，每个导联恰好 1000 个有限数值。",
    }.get(field, "请核对 JSON 字段及十二导联的顺序，格式请参考导出示例。")
    if field == "values" and len(path) == 3:
        message = f"第 {path[1] + 1} 导联的第 {path[2] + 1} 个采样点必须是有效数字。"
    return JSONResponse(status_code=422, content={"detail": message})


@app.get("/health", tags=["状态"])
def health(request: Request):
    graph = request.app.state.graph
    with store.database() as db:
        articles, catalogue, cards, _ = store.snapshot(db)
        snapshot = list(articles)
        shelf = textbooks.shelf(db)
    try:
        graph.retrieve([], snapshot, 1)
        status = "ready"
    except GraphUnavailable:
        status = "unavailable"
    return {
        "status": "ok",
        "rag": "ready",
        "neo4j": status,
        "published_sources": len(snapshot),
        "textbooks": {
            "books": len(shelf["books"]),
            "chapters": shelf["chapters"],
            "paragraphs": shelf["count"],
        },
        "inventory": {
            "entities": len(catalogue),
            "passages": len(cards),
            "relations": sum(len(card["relations"]) for card in cards.values()),
        },
        "workflow": "langgraph",
        "models": {
            "langfuse": observability.status(),
            "jev": decision._jev_settings() is not None,
            "lingshu": lingshu.enabled(),
            "reranker": {
                "model": rerank.MODEL, "enabled": rerank.enabled(),
                "adaptive": rerank.enabled() and decision.adaptive_enabled(),
            },
            "vectors": vector_index.coverage(cards),
        },
    }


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


@app.post("/api/qa", tags=["问答"])
def qa(q: Question, request: Request, actor: auth.OptionalActor):
    """默认 auto + jev。设置 decision=local、semantic=false、generator=extract 使用本地问答。"""
    q, choices = _prepare(q, actor)
    trace_metadata = _trace_metadata(request)
    for event in _events(q, request.app.state.graph, actor, choices, trace_metadata):
        if event["type"] == "result":
            return event["data"]
    raise HTTPException(503, "问答未完成")


@app.post("/api/qa/stream", tags=["问答"])
def stream(q: Question, request: Request, actor: auth.OptionalActor):
    """POST SSE. Only the terminal result is authoritative and saved."""
    q, choices = _prepare(q, actor)
    trace_metadata = _trace_metadata(request)

    def encode(event):
        return "data: " + json.dumps(event, ensure_ascii=False) + "\n\n"

    def send():
        try:
            for event in _events(q, request.app.state.graph, actor, choices, trace_metadata):
                yield encode(event)
        except HTTPException as exc:
            yield encode(
                {"type": "error", "status": exc.status_code, "detail": exc.detail}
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


@app.post("/api/qa/compare", tags=["问答"])
def compare(
    q: Question, request: Request, actor: auth.OptionalActor, expanded: bool = False
):
    """固定同一语料与生成器，默认两路，expanded=true 时附加组合检索。图谱不可用时返回 503。"""
    for aid in q.attachments:
        attachments.check_owner(aid, actor.name if actor else None)
    q, choices = dialogue.resolve(actor, q)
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
    for mode in (("rag", "sag", "hybrid") if expanded else ("rag", "sag")):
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


@app.post("/api/attachments", tags=["问答"])
async def add_attachment(
    actor: auth.OptionalActor,
    file: Annotated[UploadFile, File()],
    semantic: bool = True,
):
    """上传图片或文档作为本次问答的检索参考；单文件不超过 50 MB。"""
    return await attachments.save(file, actor.name if actor else None, semantic)


@app.get("/api/attachments/{aid}/file", tags=["问答"])
def attachment_file(aid: str, actor: auth.OptionalActor):
    attachments.check_owner(aid, actor.name if actor else None)
    meta, path = attachments.file(aid)
    inline = meta["kind"] == "image" or meta.get("format") in {"pdf", "text"}
    return FileResponse(
        path,
        media_type=meta["content_type"],
        filename=meta["name"],
        content_disposition_type="inline" if inline else "attachment",
        headers={"Cache-Control": "no-store", "X-Content-Type-Options": "nosniff"},
    )


@app.get("/api/attachments/{aid}", tags=["问答"])
def attachment_meta(aid: str, actor: auth.OptionalActor):
    attachments.check_owner(aid, actor.name if actor else None)
    return attachments.get(aid)


@app.delete("/api/attachments/{aid}", tags=["问答"])
def remove_attachment(aid: str, actor: auth.OptionalActor):
    attachments.check_owner(aid, actor.name if actor else None)
    attachments.delete(aid)
    return {"ok": True}


@app.get("/api/textbooks", tags=["教材"])
def textbook_list():
    with store.database() as db:
        shelf = textbooks.shelf(db)
        cards = vector_index.reading_cards(db)
    return {**shelf, "vectors": vector_index.coverage(cards, reading=True)}


@app.get("/api/textbooks/search", tags=["教材"])
def textbook_search(
    semantic: bool = False,
    q: Annotated[str, Query(max_length=100)] = "",
    book: Annotated[str, Query(max_length=64)] = "",
    chapter: Annotated[str, Query(max_length=64)] = "",
    seq: Annotated[int | None, Query(gt=0, le=100000)] = None,
    offset: Annotated[int, Query(ge=0, le=1000000)] = 0,
    limit: Annotated[int, Query(ge=1, le=30)] = 10,
):
    if semantic and q.strip() and seq is None:
        return vector_index.reading_search(q.strip(), book, chapter, offset, limit)
    with store.database() as db:
        return textbooks.search(db, q, book, chapter, seq, offset, limit)


@app.get("/api/wiki", tags=["Wiki 与图谱"])
def wiki_index(q: str = Query(default="", max_length=160)):
    with store.database() as db:
        items = store.snapshot(db)[1].values()
    return sorted(
        (x for x in items if any(norm(q) in norm(a) for a in [x["id"], *x["aliases"]])),
        key=lambda x: x["id"],
    )


@app.get("/api/wiki/{entity}", tags=["Wiki 与图谱"])
def wiki(entity: str):
    with store.database() as db:
        _, catalogue, cards, _ = store.snapshot(db)
        review_states = store.review_states(db)
    entry = catalogue.get(entity)
    if not entry:
        matches = [
            e
            for e in catalogue.values()
            if norm(entity) in {norm(a) for a in e["aliases"]}
        ]
        if len(matches) > 1:
            raise HTTPException(
                409,
                {"message": "别名对应多个条目", "entities": [e["id"] for e in matches]},
            )
        entry = matches[0] if matches else None
    if not entry:
        raise HTTPException(404, "没有已发布的条目")
    entity = entry["id"]
    evidence = [c for c in cards.values() if entity in c["entities"]]
    return {
        **entry,
        "misconceptions": [
            {"text": c["misconception"], "citation": c["id"]}
            for c in evidence
            if c.get("misconception") and c["entities"][0] == entity
        ],
        "definitions": [
            {"text": c["summary"], "citation": c["id"]}
            for c in evidence
            if c["kind"] == "definition" and c["entities"][0] == entity
        ],
        "sections": [
            {"kind": c["kind"], "text": c["summary"], "citation": c["id"]}
            for c in evidence
        ],
        "related": sorted({i for c in evidence for i in c["entities"] if i != entity}),
        "relations": [
            {
                **r,
                "citation": c["id"],
                "revision": c["revision"],
                "review_status": review_states[c["revision"]],
            }
            for c in evidence
            for r in c["relations"]
            if entity in (r["subject"], r["object"])
        ],
        "citations": [public_card(c) for c in evidence],
        "versions": sorted({c["revision"] for c in evidence}),
    }


@app.get("/api/evidence/{pid}", tags=["Wiki 与图谱"])
def evidence(pid: str):
    with store.database() as db:
        c = store.snapshot(db)[2].get(pid)
        if not c:
            raise HTTPException(404, "段落不存在或已下架")
        rid = c["revision"]
        return {
            **public_card(c),
            "review_status": store.review_states(db)[rid],
            "version": store.info(db, rid)["version"],
        }


@app.get("/api/explore/{entity}", tags=["Wiki 与图谱"])
def explore_graph(
    entity: str,
    request: Request,
    depth: int = Query(2, ge=1, le=3),
    limit: int = Query(20, ge=5, le=50),
):
    """从指定术语逐层读取有出处的关系。图服务离线时使用已发布的本地关系。"""
    return explore.neighborhood(request.app.state.graph, entity, depth, limit)


@app.get("/api/graph/{entity}", tags=["Wiki 与图谱"])
def graph_view(entity: str, request: Request):
    with store.database() as db:
        articles, catalog, _, _ = store.snapshot(db)
        review_states = store.review_states(db)
    if entity not in catalog:
        raise HTTPException(404, "实体不存在或已下架")
    rows = request.app.state.graph.retrieve([entity], list(articles), 100)
    with store.database() as db:
        if store.active_ids(db) != articles.keys():
            raise HTTPException(409, "图谱读取期间资料发生更新，请重试")
    paths = {
        (p["from"], p["predicate"], p["to"], p["support"]): p
        for row in rows
        for p in row["paths"]
    }
    nodes = sorted(
        {entity} | {node for p in paths.values() for node in [p["from"], p["to"]]}
    )
    return {
        "nodes": [catalog[i] for i in nodes],
        "versions": sorted(
            rid
            for rid, article in articles.items()
            if any(entity in p.entities for p in article.passages)
        ),
        "edges": [
            {
                **p,
                "revision": p["support"].split(".")[0],
                "review_status": review_states[p["support"].split(".")[0]],
            }
            for p in paths.values()
        ],
        "passages": [r["id"] for r in rows],
    }


@app.post("/api/revisions", status_code=201, tags=["维护"])
def draft(body: Draft, actor: str = Depends(auth.admin)):
    with store.database(True) as db:
        rid = store.create(db, body.article, body.base_revision, actor)
    return {"revision": rid, "state": "draft"}


@app.get("/api/revisions", tags=["维护"])
def queue(
    actor: str = Depends(auth.admin),
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
):
    with store.database() as db:
        return [
            dict(row)
            for row in db.execute(
                "SELECT r.id,r.source,r.version,r.created,coalesce(v.decision,'pending') AS review "
                "FROM revision r LEFT JOIN review v ON v.revision=r.id WHERE r.state='draft' "
                "ORDER BY r.created DESC,r.id LIMIT ? OFFSET ?",
                (limit, offset),
            )
        ]


@app.get("/api/admin/evaluation/dashboard", tags=["评测"])
def evaluation_dashboard(actor: str = Depends(auth.admin)):
    return board.dashboard()


@app.get("/api/admin/evaluation/report", tags=["评测"])
def evaluation_report(actor: str = Depends(auth.admin)):
    try:
        payload = board.report_json()
    except FileNotFoundError as exc:
        raise HTTPException(404, "尚无独立评测报告") from exc
    return Response(
        content=payload,
        media_type="application/json",
        headers={
            "Content-Disposition": 'attachment; filename="heartqa-independent-report.json"'
        },
    )


@app.get("/api/admin/evaluation/export.csv", tags=["评测"])
def evaluation_csv(actor: str = Depends(auth.admin)):
    try:
        payload = board.csv_bytes()
    except FileNotFoundError as exc:
        raise HTTPException(404, "尚无独立评测报告") from exc
    return Response(
        content=payload,
        media_type="text/csv; charset=utf-8",
        headers={
            "Content-Disposition": 'attachment; filename="heartqa-independent-cases.csv"'
        },
    )


@app.get("/api/admin/sources", tags=["维护"])
def sources(actor: str = Depends(auth.admin), withdrawn: bool = False):
    with store.database() as db:
        if withdrawn:
            return [
                dict(r)
                for r in db.execute(
                    """SELECT r.source,r.id,r.version,r.state FROM revision r
                    WHERE r.state='withdrawn' AND NOT EXISTS (
                        SELECT 1 FROM revision newer WHERE newer.source=r.source
                        AND newer.version>r.version AND newer.state IN ('published','withdrawn')
                    ) ORDER BY r.source"""
                )
            ]
        return [
            dict(r)
            for r in db.execute(
                """SELECT source,id,version,state,json_extract(article,'$.title') AS title
                FROM revision WHERE state='published' ORDER BY source"""
            )
        ]


@app.post("/api/revisions/{rid}/review", tags=["维护"])
def review(rid: str, body: Review, actor: str = Depends(auth.admin)):
    with store.database(True) as db:
        row = store.info(db, rid)
        if row["state"] != "draft" or store.active(db, row["source"]) != row["base"]:
            raise HTTPException(409, "仅当前来源的有效草稿可审核")
        existing = db.execute(
            "SELECT * FROM review WHERE revision=?", (rid,)
        ).fetchone()
        if existing:
            if (existing["decision"], existing["note"], existing["actor"]) != (
                body.decision,
                body.note,
                actor,
            ):
                raise HTTPException(409, "已审核，请提交新的修订草稿")
            return dict(existing)
        db.execute(
            "INSERT INTO review(revision,decision,note,actor) VALUES(?,?,?,?)",
            (rid, body.decision, body.note, actor),
        )
        store.log(db, actor, body.decision, rid)
        return dict(
            db.execute("SELECT * FROM review WHERE revision=?", (rid,)).fetchone()
        )


@app.get("/api/revisions/{rid}", tags=["维护"])
def revision(rid: str, actor: str = Depends(auth.admin)):
    with store.database() as db:
        row = dict(store.info(db, rid))
        record = db.execute("SELECT * FROM review WHERE revision=?", (rid,)).fetchone()
        row["review"] = dict(record) if record else None
    row["article"] = Article.model_validate_json(row["article"]).model_dump(mode="json")
    return row


@app.get("/api/sources/{source}/history", tags=["维护"])
def history(source: str, actor: str = Depends(auth.admin)):
    with store.database() as db:
        return [
            dict(r)
            for r in db.execute(
                "SELECT id,base,version,state,created FROM revision WHERE source=? ORDER BY version DESC",
                (source,),
            )
        ]


@app.post("/api/revisions/{rid}/publish", tags=["维护"])
def publish(rid: str, request: Request, actor: str = Depends(auth.admin)):
    # Validate the head and stage both indexes while holding the SQLite writer lock.
    # Until its commit, all readers continue to see the preceding published snapshot.
    with store.database(True) as db:
        article = store.publish(db, rid, actor, before_write=backup.snapshot)
        if article is not None and request.app.state.graph.driver:
            request.app.state.graph.sync({rid: article})
    vector_index.refresh()
    return {"revision": rid, "state": "published"}


@app.post("/api/revisions/{rid}/withdraw", tags=["维护"])
def withdraw(rid: str, actor: str = Depends(auth.admin)):
    with store.database(True) as db:
        if store.info(db, rid)["state"] == "published":
            backup.snapshot()
        store.retire(db, rid, actor)
    vector_index.refresh()
    return {"revision": rid, "state": "withdrawn"}


@app.post("/api/admin/graph/sync", tags=["维护"])
def sync(request: Request, actor: str = Depends(auth.admin)):
    with store.database() as db:
        articles = store.published(db)
    request.app.state.graph.sync(articles)
    vector_index.refresh()
    return {"synchronized_revisions": len(articles)}


@app.get("/api/admin/audit", tags=["维护"])
def audit(limit: int = Query(50, ge=1, le=200), actor: str = Depends(auth.admin)):
    with store.database() as db:
        return [
            dict(r)
            for r in db.execute(
                "SELECT * FROM audit ORDER BY id DESC LIMIT ?", (limit,)
            )
        ]


@app.get("/api/samples", tags=["心电样例"])
def samples():
    return [ecg.metadata(i) for i in ecg.samples()]


@app.get("/api/ecg/model", tags=["心电样例"])
def model_card():
    return ecg.model_card()


def predict(wave):
    result = ecg.infer(wave)
    if result["candidates"]:
        with store.database() as db:
            entities = store.catalogue(store.published(db))
        for candidate in result["candidates"]:
            label = candidate["entity"]
            candidate["wiki_url"] = f"/api/wiki/{label}" if label in entities else None
    return result


@app.get("/api/samples/{sample_id}", tags=["心电样例"])
def sample(sample_id: str):
    if sample_id not in ecg.samples():
        raise HTTPException(404, "样例不存在")
    wave = ecg.sample(sample_id)
    return {
        **ecg.metadata(sample_id),
        "wave": wave,
        "dataset_annotations": ecg.samples()[sample_id]["annotations"],
        "annotation_source": "PTB-XL ptbxl_database.csv / scp_codes",
        "inference": predict(wave),
    }


@app.post("/api/ecg/analyze", tags=["心电样例"])
def analyze(wave: ecg.Wave):
    """输入按导联排列的 12 × 1000 点、100 Hz、mV 波形。"""
    return predict(wave)
