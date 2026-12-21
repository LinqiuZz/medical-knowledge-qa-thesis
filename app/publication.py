"""Stage immutable revisions outside SQLite's writer transaction."""

from threading import Lock

from fastapi import HTTPException

from . import backup, store

_changes = Lock()


def _heads(db):
    return {r[0] for r in db.execute("SELECT id FROM revision WHERE state='published'")}


def publish(rid, actor, graph):
    with _changes:
        with store.database() as db:
            row = store.info(db, rid)
            if row["state"] == "published":
                return False
            articles = store.published(db)
            others = store.catalogue(
                {k: a for k, a in articles.items() if a.source != row["source"]}
            )
            _, _, article = store.validate_publication(db, rid, others)
        backup.snapshot()
        if graph.driver:
            graph.sync({rid: article})
        # Graph reads are restricted to published revision IDs. A failed recheck
        # can leave a staged graph revision, but cannot expose its passages.
        with store.database(True) as db:
            current = store.info(db, rid)
            if current["state"] == "published":
                return False
            if _heads(db) != articles.keys() or current["article"] != row["article"]:
                raise HTTPException(409, "发布内容或知识库已变化，请刷新后重试")
            store.publish(db, rid, actor, _seed_catalogue=others)
        return True


def withdraw(rid, actor):
    with _changes:
        with store.database() as db:
            state = store.info(db, rid)["state"]
            if state == "withdrawn":
                return False
            if state != "published":
                raise HTTPException(409, "仅已发布版本可下架")
            heads = _heads(db)
        backup.snapshot()
        with store.database(True) as db:
            if heads != _heads(db):
                raise HTTPException(409, "知识库已变化，请刷新后重试")
            store.retire(db, rid, actor)
        return True


def rollback(rid, actor, graph):
    """Reinstate an earlier published revision of the same source.

    The graph projection is staged before SQLite commit (reads are restricted to
    current revision IDs).  SQLite state and the FTS projection switch atomically;
    the content-addressed vector index reports its own availability until the
    caller rebuilds it (``vector_index.availability`` / ``jobs.refresh``)."""
    with _changes:
        with store.database() as db:
            row = store.info(db, rid)
            if row["state"] == "published":
                return False
            _, article = store.validate_reinstatement(db, rid)
            heads = _heads(db)
        backup.snapshot()
        if graph.driver:
            graph.sync({rid: article})
        with store.database(True) as db:
            current = store.info(db, rid)
            if current["state"] == "published":
                return False
            if _heads(db) != heads or current["article"] != row["article"]:
                raise HTTPException(409, "知识库已变化，请刷新后重试")
            store.reinstate(db, rid, actor)
        return True
