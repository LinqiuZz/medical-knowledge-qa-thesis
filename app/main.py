from contextlib import asynccontextmanager
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException, Query, Request
from fastapi.openapi.docs import get_swagger_ui_html
from fastapi.responses import RedirectResponse
from fastapi.security import HTTPAuthorizationCredentials
from fastapi.staticfiles import StaticFiles
from swagger_ui_bundle import swagger_ui_path

from . import auth, ecg, store
from .graph import GraphUnavailable, KnowledgeGraph
from .models import Article, Draft, Login, Question
from .qa import answer, norm, public_card


@asynccontextmanager
async def lifespan(app):
    store.init()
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


@app.get("/", include_in_schema=False)
def index():
    return RedirectResponse("/docs")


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
    from fastapi.responses import JSONResponse

    return JSONResponse(status_code=503, content={"detail": str(exc)})


@app.get("/health", tags=["状态"])
def health(request: Request):
    graph = request.app.state.graph
    with store.database() as db:
        snapshot = list(store.published(db))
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
    }


@app.post("/api/qa", tags=["问答"])
def qa(q: Question, request: Request):
    """mode 为 rag、sag 或 auto。auto + decision=jev 在配置密钥后会向 TypeSafe 发送该问题。"""
    return answer(q, request.app.state.graph)


@app.post("/api/qa/compare", tags=["问答"])
def compare(q: Question, request: Request):
    """固定同一语料与生成器，强制运行两路。图谱不可用时返回 503。"""
    with store.database() as db:
        before = set(store.published(db))
    result = {
        mode: answer(
            q.model_copy(update={"mode": mode, "decision": "local"}),
            request.app.state.graph,
        )
        for mode in ("rag", "sag")
    }
    with store.database() as db:
        after = set(store.published(db))
    if after != before:
        raise HTTPException(409, "对照期间资料发生更新，请重试")
    return {"revisions": sorted(before), **result}


@app.get("/api/wiki", tags=["Wiki 与图谱"])
def wiki_index(q: str = Query(default="", max_length=160)):
    with store.database() as db:
        items = store.catalogue(store.published(db)).values()
    return sorted(
        (x for x in items if any(norm(q) in norm(a) for a in x["aliases"])),
        key=lambda x: x["id"],
    )


@app.get("/api/wiki/{entity}", tags=["Wiki 与图谱"])
def wiki(entity: str):
    with store.database() as db:
        articles = store.published(db)
    entry = store.catalogue(articles).get(entity)
    if not entry:
        raise HTTPException(404, "没有已发布的条目")
    evidence = [c for c in store.cards(articles).values() if entity in c["entities"]]
    return {
        **entry,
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
            {**r, "citation": c["id"]} for c in evidence for r in c["relations"]
        ],
        "citations": [public_card(c) for c in evidence],
        "versions": sorted({c["revision"] for c in evidence}),
    }


@app.get("/api/evidence/{pid}", tags=["Wiki 与图谱"])
def evidence(pid: str):
    with store.database() as db:
        c = store.cards(store.published(db)).get(pid)
    if not c:
        raise HTTPException(404, "段落不存在或已下架")
    return public_card(c)


@app.get("/api/graph/{entity}", tags=["Wiki 与图谱"])
def graph_view(entity: str, request: Request):
    with store.database() as db:
        articles = store.published(db)
    catalog = store.catalogue(articles)
    if entity not in catalog:
        raise HTTPException(404, "实体不存在或已下架")
    rows = request.app.state.graph.retrieve([entity], list(articles), 100)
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
        "edges": list(paths.values()),
        "passages": [r["id"] for r in rows],
    }


@app.post("/api/auth/login", tags=["维护"])
def login(body: Login):
    return auth.login(body.username, body.password)


@app.post("/api/auth/logout", tags=["维护"])
def logout(
    token: Annotated[HTTPAuthorizationCredentials, Depends(auth.bearer)],
    actor: str = Depends(auth.admin),
):
    with store.database(True) as db:
        db.execute(
            "DELETE FROM session WHERE token=?", (auth.token_hash(token.credentials),)
        )
    return {"status": "logged_out"}


@app.post("/api/revisions", status_code=201, tags=["维护"])
def draft(body: Draft, actor: str = Depends(auth.admin)):
    with store.database(True) as db:
        rid = store.create(db, body.article, body.base_revision, actor)
    return {"revision": rid, "state": "draft"}


@app.get("/api/revisions/{rid}", tags=["维护"])
def revision(rid: str, actor: str = Depends(auth.admin)):
    with store.database() as db:
        row = dict(store.info(db, rid))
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
        row = store.info(db, rid)
        store.publish(db, rid, actor)
        if request.app.state.graph.driver:
            request.app.state.graph.sync(
                {rid: Article.model_validate_json(row["article"])}
            )
    return {"revision": rid, "state": "published"}


@app.post("/api/revisions/{rid}/withdraw", tags=["维护"])
def withdraw(rid: str, actor: str = Depends(auth.admin)):
    with store.database(True) as db:
        store.retire(db, rid, actor)
    return {"revision": rid, "state": "withdrawn"}


@app.post("/api/admin/graph/sync", tags=["维护"])
def sync(request: Request, actor: str = Depends(auth.admin)):
    with store.database() as db:
        articles = store.published(db)
    request.app.state.graph.sync(articles)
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
    return [ecg.metadata()]


@app.get("/api/samples/{sample_id}", tags=["心电样例"])
def sample(sample_id: str):
    if sample_id != "ptbxl-00001":
        raise HTTPException(404, "样例不存在")
    wave = ecg.sample()
    return {
        **ecg.metadata(),
        "wave": wave,
        "dataset_annotations": {"NORM": 100.0, "LVOLT": 0.0, "SR": 0.0},
        "annotation_source": "PTB-XL ptbxl_database.csv / scp_codes",
        "inference": ecg.infer(wave),
    }


@app.post("/api/ecg/analyze", tags=["心电样例"])
def analyze(wave: ecg.Wave):
    """输入按导联排列的 12 × 1000 点、100 Hz、mV 波形。"""
    return ecg.infer(wave)
