"""Single-process maintenance queue. Only summary records survive job completion."""

from concurrent.futures import ThreadPoolExecutor
from datetime import UTC, datetime
from threading import Lock
from typing import Literal
from uuid import uuid4

from fastapi import HTTPException
from pydantic import Field, model_validator

from . import usage_governance, embeddings, source_contract, store, vector_index
from .graph import GraphUnavailable, can_verify_revisions
from .models import Draft, Model


class JobSpec(Model):
    kind: Literal["import", "vectors", "graph"]
    drafts: list[Draft] = Field(default_factory=list, max_length=20)

    @model_validator(mode="after")
    def validate_batch(self):
        if (self.kind == "import") != bool(self.drafts):
            raise ValueError("仅导入任务需要提供 1 到 20 份草稿")
        if len({d.article.source for d in self.drafts}) != len(self.drafts):
            raise ValueError("导入来源重复")
        return self


def synchronize(graph):
    with store.database() as db:
        articles = store.published(db)
    graph.sync(articles)
    if can_verify_revisions(graph):
        target_ids = list(articles)
        synced = set(graph.synced_revisions(target_ids))
        missing = sorted(set(target_ids) - synced)
        if missing:
            raise GraphUnavailable("图谱同步后缺少目标资料版本：" + ",".join(missing))
    return {"synchronized_revisions": len(articles)}


def now():
    return datetime.now(UTC).isoformat()


class Jobs:
    def __init__(self, graph):
        self.graph = graph
        self.pool = ThreadPoolExecutor(max_workers=1, thread_name_prefix="kb")
        self.lock = Lock()
        self.records = {}

    def close(self):
        self.pool.shutdown(wait=True)

    def refresh(self):
        if embeddings.enabled():
            self.submit(JobSpec(kind="vectors"), "system", automatic=True)

    def submit(self, spec, actor, *, automatic=False):
        if spec.kind == "graph" and not self.graph.driver:
            raise HTTPException(503, "图谱未配置")
        if spec.kind == "vectors" and not embeddings.enabled():
            raise HTTPException(503, "向量模型未配置")
        with self.lock:
            active = [
                r for r in self.records.values() if r["state"] in ("queued", "running")
            ]
            # A running build may have taken a stale snapshot. Queue one successor.
            if spec.kind == "vectors":
                for row in active:
                    if row["kind"] == "vectors" and row["state"] == "queued":
                        return row.copy()
            if len(active) >= 16 and not automatic:
                raise HTTPException(
                    429, "维护任务队列已满", headers={"Retry-After": "10"}
                )
            jid = uuid4().hex
            row = {"id": jid, "kind": spec.kind, "state": "queued", "created": now()}
            self.records[jid] = row
            try:
                self.pool.submit(self._run, jid, spec, actor)
            except BaseException:
                self.records.pop(jid, None)
                raise
            return row.copy()

    def list(self):
        with self.lock:
            return [r.copy() for r in reversed(self.records.values())]

    def get(self, jid):
        with self.lock:
            if jid not in self.records:
                raise HTTPException(404, "任务不存在或已过期")
            return self.records[jid].copy()

    def _run(self, jid, spec, actor):
        with self.lock:
            self.records[jid].update(state="running", started=now())
        try:
            outcome = {"state": "succeeded", "result": self._execute(spec, actor)}
        except Exception as exc:  # noqa: BLE001 - translate worker failures to safe terminal states
            # Driver exceptions can contain URLs, submitted text and credentials.
            reason = "internal"
            if isinstance(exc, HTTPException) and exc.status_code == 409:
                reason = "revision_conflict"
            elif isinstance(exc, GraphUnavailable):
                reason = "graph_unavailable"
            elif isinstance(exc, embeddings.EmbeddingError):
                reason = "embedding_failed"
            outcome = {"state": "failed", "error": reason}
        with self.lock:
            self.records[jid].update(outcome, finished=now())
            finished = [k for k, v in self.records.items() if "finished" in v]
            for old in finished[:-100]:
                del self.records[old]

    def _execute(self, spec, actor):
        with (
            usage_governance.identity_scope("background", "jobs"),
            usage_governance.category_scope("background_index"),
        ):
            return self._execute_inner(spec, actor)

    def _execute_inner(self, spec, actor):
        if spec.kind == "graph":
            return synchronize(self.graph)
        if spec.kind == "vectors":
            if not embeddings.enabled():
                raise embeddings.EmbeddingError("missing_key")
            vector_index.build()
            vector_index.build(reading=True, workers=3)
            return {"indexes": ["knowledge", "textbooks"]}
        with store.database(True) as db:
            plan = source_contract.gate_draft_import(
                db, (d.article for d in spec.drafts)
            )
            allowed = {a.source for a in plan.accepted}
            ids = [
                store.create(db, d.article, d.base_revision, actor)
                for d in spec.drafts
                if d.article.source in allowed
            ]
        return {
            "drafts": ids,
            "rejected": dict(plan.rejected),
            "skipped": dict(plan.skipped),
        }
