"""ASGI composition root. Import app for uvicorn or create_app for isolated instances."""

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.exceptions import RequestValidationError
from fastapi.staticfiles import StaticFiles
from swagger_ui_bundle import swagger_ui_path

from . import attachments, auth, jobs, model_budget, personal, store
from .api import (
    errors,
    evaluation,
    files,
    knowledge,
    maintenance,
    questions,
    system,
    waveforms,
)
from .api.middleware import RequestPolicy
from .graph import GraphUnavailable, KnowledgeGraph


@asynccontextmanager
async def lifespan(app):
    # Fail fast at startup when HEARTQA_MODEL_LEDGER is enabled with invalid
    # budget configuration instead of serving /health 200 and failing requests.
    model_budget.load_env_config()
    store.init()
    # ``create_app`` normally installs the factory.  A nested/isolated ASGI
    # copy may deliberately start with a fresh State; fall back to the default
    # rather than failing the whole lifespan.
    graph_factory = getattr(app.state, "graph_factory", KnowledgeGraph)
    graph = graph_factory()
    app.state.graph = graph
    app.state.jobs = jobs.Jobs(graph)
    app.state.attachment_cleaner = attachments.AttachmentCleaner()
    app.state.attachment_cleaner.start()
    try:
        app.state.jobs.refresh()
        if graph.driver:
            try:
                with store.database() as db:
                    articles = store.published(db)
                graph.sync(articles)
            except GraphUnavailable:
                pass  # RAG remains usable; status and manual SAG expose the outage.
        yield
    finally:
        app.state.attachment_cleaner.stop()
        app.state.jobs.close()
        graph.close()


def create_app(*, graph_factory=KnowledgeGraph) -> FastAPI:
    app = FastAPI(
        title="心电医疗常识问答后端",
        version="1.0.0",
        docs_url=None,
        redoc_url=None,
        lifespan=lifespan,
    )
    app.state.question_keys = questions.RequestKeys()
    app.state.graph_factory = graph_factory
    app.add_middleware(RequestPolicy)
    app.add_exception_handler(GraphUnavailable, errors.graph_error)
    app.add_exception_handler(RequestValidationError, errors.invalid_payload)
    app.mount(
        "/assets/swagger", StaticFiles(directory=str(swagger_ui_path)), name="swagger"
    )
    app.mount("/ui", StaticFiles(directory=system.WEB), name="reader")
    for module in (
        auth,
        personal,
        system,
        evaluation,
        questions,
        files,
        knowledge,
        maintenance,
        waveforms,
    ):
        app.include_router(module.router)
    return app


app = create_app()
