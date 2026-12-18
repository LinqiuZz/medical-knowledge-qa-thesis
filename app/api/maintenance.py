from fastapi import APIRouter, Depends, HTTPException, Query, Request

from .. import auth, gateway, jobs, publication, store
from ..models import Article, Draft, Review

router = APIRouter()


@router.post("/api/revisions", status_code=201, tags=["维护"])
def draft(body: Draft, actor: str = Depends(auth.admin)):
    with store.database(True) as db:
        rid = store.create(db, body.article, body.base_revision, actor)
    return {"revision": rid, "state": "draft"}


@router.get("/api/revisions", tags=["维护"])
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
    row["article"] = Article.model_validate_json(row["article"]).model_dump(mode="json")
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
        request.app.state.jobs.refresh()
    return {"revision": rid, "state": "published"}


@router.post("/api/revisions/{rid}/withdraw", tags=["维护"])
def withdraw(rid: str, request: Request, actor: str = Depends(auth.admin)):
    if publication.withdraw(rid, actor):
        request.app.state.jobs.refresh()
    return {"revision": rid, "state": "withdrawn"}


@router.post("/api/admin/graph/sync", tags=["维护"])
def sync(request: Request, actor: str = Depends(auth.admin)):
    result = jobs.synchronize(request.app.state.graph)
    request.app.state.jobs.refresh()
    return result


@router.get("/api/admin/models/usage", tags=["维护"])
def usage(actor: str = Depends(auth.admin)):
    return gateway.transport.report()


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
