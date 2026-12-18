from fastapi import APIRouter, Request
from fastapi.openapi.docs import get_swagger_ui_html
from fastapi.responses import FileResponse, JSONResponse

from .. import (
    decision,
    lingshu,
    model_budget,
    observability,
    rerank,
    store,
    textbooks,
    vector_index,
)
from ..graph import GraphUnavailable

WEB = store.ROOT / "app" / "web"
router = APIRouter()


@router.get("/", include_in_schema=False)
def index():
    return FileResponse(WEB / "index.html", headers={"Cache-Control": "no-store"})


@router.get("/docs", include_in_schema=False)
def docs():
    return get_swagger_ui_html(
        openapi_url="/openapi.json",
        title="心电问答 · 本地 API",
        swagger_js_url="/assets/swagger/swagger-ui-bundle.js",
        swagger_css_url="/assets/swagger/swagger-ui.css",
        swagger_favicon_url="/assets/swagger/favicon-32x32.png",
        swagger_ui_parameters={"validatorUrl": None, "persistAuthorization": False},
    )


@router.get("/health", tags=["状态"])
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
    try:
        budget_cfg = model_budget.load_env_config()
        budget_state = {"enabled": budget_cfg.enabled, "valid": True}
    except model_budget.BudgetConfigError as exc:
        budget_state = {"enabled": True, "valid": False, "error": str(exc)}
    payload = {
        "status": "ok" if budget_state["valid"] else "error",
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
                "model": rerank.MODEL,
                "enabled": rerank.enabled(),
                "adaptive": rerank.enabled() and decision.adaptive_enabled(),
            },
            "vectors": vector_index.availability(cards),
            "budget": budget_state,
        },
    }
    if not budget_state["valid"]:
        return JSONResponse(status_code=503, content=payload)
    return payload
