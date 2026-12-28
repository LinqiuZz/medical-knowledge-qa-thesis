from fastapi import APIRouter, Request
from fastapi.openapi.docs import get_swagger_ui_html
from fastapi.responses import FileResponse, JSONResponse

from .. import (
    decision,
    embeddings,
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
        pub_version = vector_index.publication_version(db)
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
            "budget": budget_state,
            "langfuse": observability.status(),
            "jev": decision._jev_settings() is not None,
            "lingshu": lingshu.enabled(),
            "wemm": embeddings.enabled(),
            "reranker": {
                "model": rerank.MODEL,
                "enabled": rerank.enabled(),
                "adaptive": rerank.enabled() and decision.adaptive_enabled(),
            },
            "vectors": vector_index.availability(cards, version=pub_version),
        },
        "attachment_processing": _attachment_policy(),
    }
    if not budget_state["valid"]:
        return JSONResponse(status_code=503, content=payload)
    return payload


def _attachment_policy() -> dict:
    """Disclose purpose, data scope, and target service for optional cloud processing."""

    return {
        "default_mode": "local",
        "purposes": {
            "embedding": {
                "id": "embedding",
                "label": "附件向量化（语义检索排序）",
                "enabled": embeddings.enabled(),
                "target_service": embeddings.service_label(),
                "model": embeddings.model(),
                "purpose": "为上传附件生成语义向量并按问题相关性排序，仅用于本次附件参考排序。",
                "data_scope": "文档提取文字片段或压缩后的图片数据，以及本次问题文本（不写入公开知识库）。",
            },
            "multimodal": {
                "id": "multimodal",
                "label": "附件多模态教学解读",
                "enabled": lingshu.enabled(),
                "target_service": lingshu.service_label(),
                "model": lingshu.MODEL,
                "purpose": "读取附件中的图片或匹配文字节选，经内容校验后生成教学说明。",
                "data_scope": "本次问题文本、压缩后的图片数据及最多 4 段匹配附件节选（每段不超过 700 字）。",
            },
        },
    }
