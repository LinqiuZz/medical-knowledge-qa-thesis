import json
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query, Request, Response
from pydantic import Field

from .. import (
    auth,
    gateway,
    jobs,
    publication,
    source_contract,
    store,
    usage_governance,
)
from ..models import Article, Draft, Model, Review

router = APIRouter()


class ContractLocation(Model):
    passage: int = Field(ge=1, le=200)
    chapter: str = Field(min_length=1, max_length=160)
    page: str = Field(min_length=1, max_length=160)
    locator: str = Field(min_length=1, max_length=1600)


class ContractDeclaration(Model):
    source_type: str = Field(min_length=1, max_length=60)
    license_scope: str = Field(min_length=1, max_length=1600)
    publication_allowed: bool = True
    edition: str = Field(min_length=1, max_length=160)
    responsible: str = Field(min_length=1, max_length=160)
    locations: list[ContractLocation] = Field(default_factory=list, max_length=200)


class ContractRequest(Model):
    article: Article
    declaration: ContractDeclaration


class ContractDecision(Model):
    decision: Literal["approved", "rejected"]
    note: str = Field(default="", max_length=1600)


class ContractImport(Model):
    articles: list[Article] = Field(min_length=1, max_length=20)


def _contract_declaration(article: Article, data: ContractDeclaration):
    return source_contract.make_declaration(
        article,
        source_type=data.source_type,
        license_scope=data.license_scope,
        publication_allowed=data.publication_allowed,
        edition=data.edition,
        responsible=data.responsible,
        locations=[item.model_dump() for item in data.locations],
        review_status="pending",
    )


def _contract_summary(row):
    return {
        "source": row["source"],
        "digest": row["digest"],
        "review_status": row["review_status"],
        "reviewer": row["reviewer"],
        "updated": row["updated"],
        "declaration": json.loads(row["document"]),
    }


def _review_log(db, source: str, digest: str):
    return [
        dict(item)
        for item in db.execute(
            "SELECT id, source, digest, decision, reviewer, note, at "
            "FROM source_review_log WHERE source=? AND digest=? ORDER BY id DESC",
            (source, digest),
        )
    ]


@router.post("/api/admin/source-contracts/preflight", tags=["维护"])
def preflight_contract(body: ContractRequest, actor: str = Depends(auth.admin)):
    declaration = _contract_declaration(body.article, body.declaration)
    # Reuse an already registered declaration for the same exact digest only
    # when the submitted declaration is equivalent; otherwise report the real
    # reasons for the candidate declaration.
    with store.database() as db:
        current = source_contract.contract(
            db, body.article.source, declaration.content_digest
        )
        if current is not None and source_contract.declarations_equivalent(
            current, declaration
        ):
            declaration = current
    reasons = source_contract.preflight(body.article, declaration)
    return {
        "source": body.article.source,
        "digest": declaration.content_digest,
        "reasons": list(reasons),
        "ready": not reasons,
    }


@router.post("/api/admin/source-contracts", status_code=201, tags=["维护"])
def register_contract(body: ContractRequest, actor: str = Depends(auth.admin)):
    article = body.article
    declaration = _contract_declaration(article, body.declaration)
    # Every metadata check except the review state must pass before a pending
    # contract can be registered.  Review is a separate, audited admin action.
    blocking = [
        reason
        for reason in source_contract.preflight(article, declaration)
        if reason != "unreviewed"
    ]
    if blocking:
        raise HTTPException(409, "来源契约预检未通过：" + "、".join(blocking))
    with store.database(True) as db:
        current = source_contract.contract(
            db, article.source, declaration.content_digest
        )
        if current is not None and current.review_status == "approved":
            # Re-registering an equivalent already-approved declaration must not
            # erase its reviewer or downgrade it to pending.
            if source_contract.declarations_equivalent(current, declaration):
                return {
                    "source": article.source,
                    "digest": declaration.content_digest,
                    "review_status": current.review_status,
                    "reviewer": current.reviewer,
                }
            raise HTTPException(
                409, "该版本已审批通过，请先下架退回并重新登记来源契约"
            )
        source_contract.register(db, declaration)
        store.log(
            db,
            actor,
            "source_contract_register",
            f"{article.source}:{declaration.content_digest}",
        )
    return {
        "source": article.source,
        "digest": declaration.content_digest,
        "review_status": declaration.review_status,
        "reviewer": declaration.reviewer,
    }


@router.get("/api/admin/source-contracts", tags=["维护"])
def source_contract_list(actor: str = Depends(auth.admin)):
    with store.database() as db:
        rows = db.execute(
            "SELECT source,digest,document,review_status,reviewer,updated "
            "FROM source_contract ORDER BY source, updated DESC, digest"
        ).fetchall()
        return [_contract_summary(row) for row in rows]


@router.get("/api/admin/source-contracts/{source}/{digest}", tags=["维护"])
def source_contract_detail(source: str, digest: str, actor: str = Depends(auth.admin)):
    with store.database() as db:
        row = db.execute(
            "SELECT source,digest,document,review_status,reviewer,updated "
            "FROM source_contract WHERE source=? AND digest=?",
            (source, digest),
        ).fetchone()
        if row is None:
            raise HTTPException(404, "来源契约不存在")
        value = _contract_summary(row)
        value["review_log"] = _review_log(db, source, digest)
    return value


@router.post("/api/admin/source-contracts/import", tags=["维护"])
def import_contract(
    body: ContractImport, request: Request, actor: str = Depends(auth.admin)
):
    return publication.publish_batch(
        body.articles, actor, request.app.state.graph, jobs=request.app.state.jobs
    )


@router.post(
    "/api/admin/source-contracts/{source}/{digest}/review", tags=["维护"]
)
def review_contract(
    source: str,
    digest: str,
    body: ContractDecision,
    actor: str = Depends(auth.admin),
):
    with store.database(True) as db:
        if source_contract.contract(db, source, digest) is None:
            raise HTTPException(404, "来源契约不存在")
        updated = source_contract.review(
            db, source, digest, body.decision, actor, body.note
        )
        store.log(
            db,
            actor,
            "source_contract_review",
            f"{source}:{digest}:{body.decision}",
        )
    return {
        "source": source,
        "digest": digest,
        "review_status": updated.review_status,
        "reviewer": updated.reviewer,
    }


@router.get("/api/admin/knowledge/availability", tags=["维护"])
def knowledge_availability(request: Request, actor: str = Depends(auth.admin)):
    with store.database() as db:
        return publication.index_availability(db, request.app.state.graph)



@router.post("/api/revisions", status_code=201, tags=["维护"])
def draft(body: Draft, actor: str = Depends(auth.admin)):
    with store.database(True) as db:
        rid = store.create(db, body.article, body.base_revision, actor)
    return {"revision": rid, "state": "draft"}


@router.get("/api/revisions", tags=["维护"])
def queue(
    response: Response,
    actor: str = Depends(auth.admin),
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
):
    with store.database() as db:
        # These events are recorded in the same transaction as the draft change.
        # A review changes the label and available actions without moving any IDs.
        stamp = db.execute(
            "SELECT coalesce(max(id),0) FROM audit "
            "WHERE action IN ('draft','approved','rejected','publish')"
        ).fetchone()[0]
        response.headers["X-HeartQA-Draft-Version"] = str(stamp)
        return [
            dict(row)
            for row in db.execute(
                "SELECT r.id,r.source,r.version,r.created,coalesce(v.decision,'pending') AS review "
                "FROM revision r LEFT JOIN review v ON v.revision=r.id WHERE r.state='draft' "
                "ORDER BY r.created DESC,r.id LIMIT ? OFFSET ?",
                (limit, offset),
            )
        ]


@router.get("/api/admin/sources", tags=["维护"])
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


@router.post("/api/revisions/{rid}/review", tags=["维护"])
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


@router.get("/api/revisions/{rid}", tags=["维护"])
def revision(rid: str, actor: str = Depends(auth.admin)):
    with store.database() as db:
        row = dict(store.info(db, rid))
        record = db.execute("SELECT * FROM review WHERE revision=?", (rid,)).fetchone()
        row["review"] = dict(record) if record else None
    article = Article.model_validate_json(row["article"])
    row["digest"] = source_contract.article_digest(article)
    row["article"] = article.model_dump(mode="json")
    return row


@router.get("/api/sources/{source}/history", tags=["维护"])
def history(source: str, actor: str = Depends(auth.admin)):
    with store.database() as db:
        return [
            dict(r)
            for r in db.execute(
                "SELECT id,base,version,state,created FROM revision WHERE source=? ORDER BY version DESC",
                (source,),
            )
        ]


@router.post("/api/revisions/{rid}/publish", tags=["维护"])
def publish(rid: str, request: Request, actor: str = Depends(auth.admin)):
    if publication.publish(rid, actor, request.app.state.graph):
        publication.trigger_refresh(request.app.state.jobs, actor)
    return {"revision": rid, "state": "published"}


@router.post("/api/revisions/{rid}/withdraw", tags=["维护"])
def withdraw(rid: str, request: Request, actor: str = Depends(auth.admin)):
    if publication.withdraw(rid, actor):
        publication.trigger_refresh(request.app.state.jobs, actor)
    return {"revision": rid, "state": "withdrawn"}


@router.post("/api/revisions/{rid}/rollback", tags=["维护"])
def rollback(rid: str, request: Request, actor: str = Depends(auth.admin)):
    if publication.rollback(rid, actor, request.app.state.graph):
        publication.trigger_refresh(request.app.state.jobs, actor)
    return {"revision": rid, "state": "published"}


@router.post("/api/admin/graph/sync", tags=["维护"])
def sync(request: Request, actor: str = Depends(auth.admin)):
    result = jobs.synchronize(request.app.state.graph)
    vector_refresh = publication.trigger_refresh(request.app.state.jobs, actor)
    return {**result, "vector_refresh": vector_refresh}


@router.get("/api/admin/models/usage", tags=["维护"])
def usage(actor: str = Depends(auth.admin)):
    report = gateway.transport.report()
    report["governance"] = usage_governance.report()
    return report


@router.post("/api/admin/jobs", status_code=202, tags=["维护"])
def enqueue(body: jobs.JobSpec, request: Request, actor: str = Depends(auth.admin)):
    return request.app.state.jobs.submit(body, actor)


@router.get("/api/admin/jobs", tags=["维护"])
def tasks(request: Request, actor: str = Depends(auth.admin)):
    return request.app.state.jobs.list()


@router.get("/api/admin/jobs/{jid}", tags=["维护"])
def job(jid: str, request: Request, actor: str = Depends(auth.admin)):
    return request.app.state.jobs.get(jid)


@router.get("/api/admin/audit", tags=["维护"])
def audit(limit: int = Query(50, ge=1, le=200), actor: str = Depends(auth.admin)):
    with store.database() as db:
        return [
            dict(r)
            for r in db.execute(
                "SELECT * FROM audit ORDER BY id DESC LIMIT ?", (limit,)
            )
        ]
