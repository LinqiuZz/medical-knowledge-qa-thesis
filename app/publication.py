"""Unified publication coordinator for single-revision and batch changes.

Every state transition (single publish, batch contract import, withdraw and
rollback) shares the same process mutex, pre-change SQLite backup and optimistic
head verification. Publishing and rollback stage graph projections before the
SQLite switch. Withdrawal only removes visibility through active revision IDs.
Vector refresh runs separately after a successful change. Batch audit entries
are structured JSON with the batch id, created revisions, skipped/rejected
outcomes and the publication digests before and after the switch.
"""

import json
from threading import Lock
from uuid import uuid4

from fastapi import HTTPException

from . import backup, embeddings, source_contract, store, vector_index
from .graph import GraphUnavailable, can_verify_revisions, revision_sync_status

_changes = Lock()


def _heads(db):
    return {r[0] for r in db.execute("SELECT id FROM revision WHERE state='published'")}


def _stage_graph(graph, staged, *, expected_active=None):
    """Materialize revisions in Neo4j before SQLite exposes them to readers.

    When ``expected_active`` (the full post-switch active ``{rid: Article}``
    map) is provided and the graph supports ``synced_revisions``, any previously
    published revisions missing from Neo4j (e.g. after a startup outage) are
    backfilled in the same stage before switching SQLite visibility.
    """
    if not staged or graph is None:
        return
    capability = can_verify_revisions(graph)
    if not getattr(graph, "driver", None) and not capability:
        return
    if not callable(getattr(graph, "sync", None)):
        raise GraphUnavailable("图谱未提供同步接口")
    to_sync = dict(staged)
    target_ids = list(expected_active) if expected_active else list(staged)
    if capability and expected_active:
        already = set(graph.synced_revisions(target_ids))
        for rid, article in expected_active.items():
            if rid not in already:
                to_sync[rid] = article
    graph.sync(to_sync)
    if capability:
        synced = set(graph.synced_revisions(target_ids))
        missing = sorted(set(target_ids) - synced)
        if missing:
            raise GraphUnavailable("图谱同步后缺少目标资料版本：" + ",".join(missing))


def _batch_outcome(
    *, batch_id, created, skipped, rejected, publication_before, publication
):
    """Structured, untruncated batch result persisted to the audit trail."""
    return {
        "batch_id": batch_id,
        "created": list(created),
        "skipped": dict(skipped),
        "rejected": {source: list(reasons) for source, reasons in rejected.items()},
        "publication_before": publication_before,
        "publication": publication,
    }


def _log_batch_outcome(db, actor, action, outcome):
    store.log(
        db,
        actor,
        action,
        json.dumps(outcome, ensure_ascii=False, sort_keys=True, separators=(",", ":")),
    )


def _log_batch_failure(actor, *, batch_id, sources, publication_before, exc) -> None:
    """Best-effort audit for a failed batch attempt without masking the error."""
    try:
        with store.database(True) as db:
            status = getattr(
                exc, "status_code", 503 if isinstance(exc, GraphUnavailable) else None
            )
            outcome = {
                "batch_id": batch_id,
                "sources": sorted(set(sources)),
                "error": type(exc).__name__,
                "status": status,
                "publication_before": publication_before,
                "publication": source_contract.publication_digest(db),
            }
            _log_batch_outcome(db, actor, "batch_publish_failed", outcome)
    except Exception:  # noqa: BLE001 - audit must never mask the original failure
        pass


def trigger_refresh(jobs, actor="system") -> str:
    """Queue asynchronous vector refresh without masking a committed switch."""
    if jobs is None:
        return "skipped"
    try:
        jobs.refresh()
    except Exception as exc:  # noqa: BLE001 - isolate post-commit refresh failure
        try:
            with store.database(True) as db:
                store.log(db, actor, "vector_refresh_failed", type(exc).__name__)
        except Exception:  # noqa: BLE001 - best-effort audit recording
            pass
        return "failed"
    return "queued" if embeddings.enabled() else "disabled"


def _single_transition(rid, actor, graph, *, prepare, commit, conflict_detail):
    """Shared publish/rollback orchestration.

    ``prepare(db, rid, retained)`` validates the read-only pre-state and returns
    ``(article, seed_catalogue)``; ``commit(db, rid, actor, seed_catalogue)``
    performs the state switch after the write-transaction recheck.
    """
    with _changes:
        with store.database() as db:
            row = store.info(db, rid)
            if row["state"] == "published":
                return False
            articles = store.published(db)
            retained = {k: a for k, a in articles.items() if a.source != row["source"]}
            article, seed_catalogue = prepare(db, rid, retained)
            expected_active = {**retained, rid: article}
        backup.snapshot()
        _stage_graph(graph, {rid: article}, expected_active=expected_active)
        # Graph reads are restricted to published revision IDs. A failed recheck
        # can leave a staged graph revision, but cannot expose its passages.
        with store.database(True) as db:
            current = store.info(db, rid)
            if current["state"] == "published":
                return False
            if _heads(db) != articles.keys() or current["article"] != row["article"]:
                raise HTTPException(409, conflict_detail)
            commit(db, rid, actor, seed_catalogue)
        return True


def _prepare_publication(db, rid, retained):
    others = store.catalogue(retained)
    _, _, article = store.validate_publication(db, rid, others)
    return article, others


def _commit_publication(db, rid, actor, seed_catalogue):
    store.publish(db, rid, actor, _seed_catalogue=seed_catalogue)


def publish(rid, actor, graph):
    return _single_transition(
        rid,
        actor,
        graph,
        prepare=_prepare_publication,
        commit=_commit_publication,
        conflict_detail="发布内容或知识库已变化，请刷新后重试",
    )


def apply_batch(
    con,
    articles,
    actor,
    *,
    _staged_rids=None,
    _plan=None,
) -> dict:
    """Import an accepted batch through the real store draft/publish path.

    A repeated call finds the same digest already published and creates no
    revision, passage, relation, or FTS row.  Caller owns the transaction.
    """
    plan = (
        _plan if _plan is not None else source_contract.preflight_batch(con, articles)
    )
    if _staged_rids is not None:
        for article in plan.accepted:
            rid_value = _staged_rids.get(article.source)
            if not isinstance(rid_value, str) or not rid_value.strip():
                raise ValueError(
                    f"missing staged revision id for source: {article.source}"
                )
    active_by_id = store.published(con) if plan.accepted else {}
    created: list[str] = []
    for article in plan.accepted:
        base = store.active(con, article.source)
        staged_rid = _staged_rids[article.source] if _staged_rids is not None else None
        other_catalogue = store.catalogue(
            {k: a for k, a in active_by_id.items() if a.source != article.source}
        )
        rid = store.create(con, article, base, actor, _rid=staged_rid)
        store.publish(con, rid, actor, _seed_catalogue=other_catalogue)
        if base is not None:
            active_by_id.pop(base, None)
        active_by_id[rid] = article
        created.append(rid)
    return {
        "created": created,
        "skipped": dict(plan.skipped),
        "rejected": dict(plan.rejected),
    }


def index_availability(con, graph=None) -> dict:
    """Report explicit availability of each projection against the active snapshot."""
    articles = source_contract.published_articles(con)
    expected: set[str] = set()
    for rid, article in articles.items():
        expected.update(f"{rid}.{i}" for i in range(1, len(article.passages) + 1))
    actual = {row[0] for row in con.execute("SELECT pid FROM lex")}
    missing = sorted(expected - actual)
    extra = sorted(actual - expected)
    if not expected and not actual:
        fts_state = "empty"
    elif not missing and not extra:
        fts_state = "ready"
    elif expected & actual:
        # At least one active passage is indexed: degraded, not unindexed.
        fts_state = "partial"
    else:
        fts_state = "not_indexed"

    vector = vector_index.availability(store.snapshot(con)[2])
    result = {
        "publication": source_contract.publication_digest(con),
        "sqlite": {
            "state": "ready",
            "revisions": len(articles),
            "passages": len(expected),
        },
        "fts": {
            "state": fts_state,
            "expected": len(expected),
            "actual": len(actual),
            "missing": missing[:20],
            "extra": extra[:20],
        },
        "vector": vector,
        "neo4j": {
            "state": "unavailable",
            "configured": False,
            "reason": "not_configured",
        },
    }
    if graph is not None:
        expected_revs = list(articles)
        active_revs = set(expected_revs)
        capability = revision_sync_status(graph)
        driverless = not getattr(graph, "driver", None)
        if capability == "supported":
            try:
                source = getattr(graph, "synced_revisions")
                if callable(source):
                    synced = {str(rid) for rid in source(expected_revs)}
                else:
                    # Simulated/in-memory adapters may expose the synced revision
                    # ids as a plain iterable attribute instead of a callable.
                    synced = {str(rid) for rid in (source or ())}
            except Exception as exc:
                if not isinstance(exc, GraphUnavailable):
                    raise
                result["neo4j"] = {
                    "state": "unavailable",
                    "configured": True,
                    "source": "synced_revisions",
                    "reason": "graph_unavailable",
                    "detail": str(exc),
                    "expected": len(expected_revs),
                    "synced": 0,
                    "missing": expected_revs[:20],
                }
            else:
                matched = active_revs & synced
                missing_revs = sorted(active_revs - synced)
                extra_revs = sorted(synced - active_revs)
                if not missing_revs and not extra_revs:
                    result["neo4j"] = {
                        "state": "ready",
                        "configured": True,
                        "source": "synced_revisions",
                        "expected": len(expected_revs),
                        "synced": len(matched),
                        "missing": [],
                        "extra": [],
                    }
                else:
                    result["neo4j"] = {
                        "state": "stale",
                        "configured": True,
                        "source": "synced_revisions",
                        "reason": "missing_revisions",
                        "expected": len(expected_revs),
                        "synced": len(matched),
                        "missing": missing_revs[:20],
                        "extra": extra_revs[:20],
                    }
        elif capability == "not_configured" or driverless:
            result["neo4j"] = {
                "state": "unavailable",
                "configured": False,
                "reason": "not_configured",
                "expected": len(expected_revs),
                "synced": 0,
                "missing": expected_revs[:20],
            }
        else:
            try:
                graph.retrieve([], expected_revs, 1)
            except Exception as exc:  # GraphUnavailable is optional at import time
                if not isinstance(exc, GraphUnavailable):
                    raise
                result["neo4j"] = {
                    "state": "unavailable",
                    "configured": True,
                    "reason": "graph_unavailable",
                    "expected": len(expected_revs),
                    "synced": 0,
                    "missing": expected_revs[:20],
                }
            else:
                result["neo4j"] = {
                    "state": "ready",
                    "configured": True,
                    "expected": len(expected_revs),
                    "synced": len(expected_revs),
                    "missing": [],
                }
    return result


def publish_batch(articles, actor, graph, *, jobs=None):
    """Coordinate contracted batch publication with backup, graph sync and atomicity."""
    items = list(articles)
    with _changes:
        with store.database() as db:
            active_articles = store.published(db)
            heads = set(active_articles)
            before_publication = source_contract.library_digest(active_articles)
            plan = source_contract.preflight_batch(db, items)
            if plan.accepted:
                staged_rids = {article.source: uuid4().hex for article in plan.accepted}
                staged_articles = {
                    staged_rids[article.source]: article for article in plan.accepted
                }
                replaced_sources = {article.source for article in plan.accepted}
                retained = {
                    k: a
                    for k, a in active_articles.items()
                    if a.source not in replaced_sources
                }
                expected_active = {**retained, **staged_articles}
        if not plan.accepted:
            if plan.rejected or plan.skipped:
                action = (
                    "batch_publish_rejected"
                    if plan.rejected
                    else "batch_publish_skipped"
                )
                outcome = _batch_outcome(
                    batch_id=None,
                    created=[],
                    skipped=plan.skipped,
                    rejected=plan.rejected,
                    publication_before=before_publication,
                    publication=before_publication,
                )
                with store.database(True) as wdb:
                    _log_batch_outcome(wdb, actor, action, outcome)
            return {
                "batch_id": None,
                "created": [],
                "skipped": dict(plan.skipped),
                "rejected": {k: list(v) for k, v in plan.rejected.items()},
                "publication_before": before_publication,
                "publication": before_publication,
                "vector_refresh": "skipped",
            }
        batch_id = uuid4().hex
        try:
            backup.snapshot()
            _stage_graph(graph, staged_articles, expected_active=expected_active)
            with store.database(True) as db:
                if _heads(db) != heads:
                    raise HTTPException(409, "发布内容或知识库已变化，请刷新后重试")
                recheck = source_contract.preflight_batch(db, items)
                if [a.source for a in recheck.accepted] != [
                    a.source for a in plan.accepted
                ] or any(
                    source_contract.article_digest(a)
                    != source_contract.article_digest(b)
                    for a, b in zip(recheck.accepted, plan.accepted)
                ):
                    raise HTTPException(409, "来源契约审核状态已变化，请刷新后重试")
                result = apply_batch(
                    db, items, actor, _staged_rids=staged_rids, _plan=recheck
                )
                after_publication = source_contract.publication_digest(db)
                _log_batch_outcome(
                    db,
                    actor,
                    "batch_publish",
                    _batch_outcome(
                        batch_id=batch_id,
                        created=result["created"],
                        skipped=result["skipped"],
                        rejected=result["rejected"],
                        publication_before=before_publication,
                        publication=after_publication,
                    ),
                )
        except Exception as exc:
            _log_batch_failure(
                actor,
                batch_id=batch_id,
                sources=(article.source for article in items),
                publication_before=before_publication,
                exc=exc,
            )
            raise
    vector_refresh = trigger_refresh(jobs, actor)
    return {
        "batch_id": batch_id,
        "created": result["created"],
        "skipped": dict(result["skipped"]),
        "rejected": {k: list(v) for k, v in result["rejected"].items()},
        "publication_before": before_publication,
        "publication": after_publication,
        "vector_refresh": vector_refresh,
    }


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


def _prepare_reinstatement(db, rid, retained):
    _, article = store.validate_reinstatement(db, rid, store.catalogue(retained))
    return article, None


def _commit_reinstatement(db, rid, actor, _seed_catalogue):
    store.reinstate(db, rid, actor)


def rollback(rid, actor, graph):
    """Reinstate an earlier published revision of the same source.

    The graph projection is staged before SQLite commit (reads are restricted to
    current revision IDs).  SQLite state and the FTS projection switch atomically;
    the content-addressed vector index reports its own availability until the
    caller rebuilds it (``vector_index.availability`` / ``jobs.refresh``)."""
    return _single_transition(
        rid,
        actor,
        graph,
        prepare=_prepare_reinstatement,
        commit=_commit_reinstatement,
        conflict_detail="知识库已变化，请刷新后重试",
    )
