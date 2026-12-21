"""Additive source-governance contract for issue #13 (2026-12-18).

Legacy teaching seeds without a registered contract keep their existing
publication behaviour.  Once a source has a source_contract row, publication of
that source additionally requires: complete provenance metadata, a publication
licence, an approved review for the exact article digest (so an edited version
is a conflict), and one original locator for every passage.

The module is deterministic and offline: it records declarations in SQLite and
provides preflight, citation/relation trace and scoring-credit helpers.  The
publication path calls ``enforce_publication`` from ``store.validate_publication``.
"""

from __future__ import annotations

import hashlib
import json
import sqlite3
from dataclasses import asdict, dataclass, field, replace
from datetime import UTC, datetime
from typing import Iterable, Mapping, Sequence

from fastapi import HTTPException

from .models import Article

SOURCE_TYPES = (
    "textbook",
    "professional_society",
    "hospital_teaching",
    "guideline",
    "other",
)
REVIEW_STATES = ("pending", "approved", "rejected")

SCHEMA = """
CREATE TABLE IF NOT EXISTS source_contract(
 source TEXT NOT NULL,
 digest TEXT NOT NULL,
 document TEXT NOT NULL,
 review_status TEXT NOT NULL CHECK(review_status IN ('pending','approved','rejected')),
 reviewer TEXT,
 updated TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 PRIMARY KEY(source,digest)
);
CREATE INDEX IF NOT EXISTS source_contract_by_source ON source_contract(source);
CREATE TABLE IF NOT EXISTS source_review_log(
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 source TEXT NOT NULL,
 digest TEXT NOT NULL,
 decision TEXT NOT NULL CHECK(decision IN ('approved','rejected')),
 reviewer TEXT NOT NULL,
 note TEXT NOT NULL DEFAULT '',
 at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
"""


@dataclass(frozen=True)
class PassageLocation:
    """An auditable pointer from one passage to its original source location."""

    passage: int
    chapter: str
    page: str
    locator: str


@dataclass(frozen=True)
class SourceDeclaration:
    """Registered source metadata for one exact article content digest."""

    source: str
    source_type: str
    license_scope: str
    publication_allowed: bool
    edition: str
    responsible: str
    content_digest: str
    review_status: str = "pending"
    reviewer: str | None = None
    updated_at: str | None = None
    locations: tuple[PassageLocation, ...] = ()


@dataclass(frozen=True)
class BatchPlan:
    accepted: tuple[Article, ...] = ()
    skipped: dict[str, str] = field(default_factory=dict)
    rejected: dict[str, tuple[str, ...]] = field(default_factory=dict)


class CitationUnavailable(LookupError):
    """The requested citation is not part of the active publication."""


class CitationVersionConflict(CitationUnavailable):
    """The citation exists only in a non-canonical or non-published revision."""


def article_digest(article: Article) -> str:
    """Content address for the exact article (entities + passages + metadata)."""
    return hashlib.sha256(article.model_dump_json().encode("utf-8")).hexdigest()


def library_digest(articles: Mapping[str, Article]) -> str:
    """Stable digest of a published snapshot; used to pin frozen libraries."""
    pairs = sorted((str(rid), article_digest(a)) for rid, a in articles.items())
    body = json.dumps(pairs, ensure_ascii=False, separators=(",", ":"))
    return hashlib.sha256(body.encode("utf-8")).hexdigest()


def _now() -> str:
    return datetime.now(UTC).isoformat(timespec="seconds")


def _location_dict(location: PassageLocation) -> dict:
    return asdict(location)


def declaration_document(declaration: SourceDeclaration) -> str:
    return json.dumps(
        asdict(declaration), ensure_ascii=False, sort_keys=True, separators=(",", ":")
    )


def declaration_from_dict(data: Mapping) -> SourceDeclaration:
    raw = dict(data)
    locations = tuple(
        item if isinstance(item, PassageLocation) else PassageLocation(**item)
        for item in raw.pop("locations", [])
    )
    return SourceDeclaration(**raw, locations=locations)


def make_declaration(
    article: Article,
    *,
    source_type: str,
    license_scope: str,
    publication_allowed: bool = True,
    edition: str,
    responsible: str,
    locations: Sequence[PassageLocation | Mapping],
    review_status: str = "pending",
    reviewer: str | None = None,
    updated_at: str | None = None,
) -> SourceDeclaration:
    """Build a declaration bound to the article's current content digest."""
    parsed = tuple(
        item
        if isinstance(item, PassageLocation)
        else PassageLocation(
            passage=int(item["passage"]),
            chapter=str(item.get("chapter", "")),
            page=str(item.get("page", "")),
            locator=str(item.get("locator", "")),
        )
        for item in locations
    )
    return SourceDeclaration(
        source=article.source,
        source_type=source_type,
        license_scope=license_scope,
        publication_allowed=publication_allowed,
        edition=edition,
        responsible=responsible,
        content_digest=article_digest(article),
        review_status=review_status,
        reviewer=reviewer,
        updated_at=updated_at,
        locations=parsed,
    )


def _blank(value) -> bool:
    return not isinstance(value, str) or not value.strip()


def preflight(article: Article, declaration: SourceDeclaration) -> tuple[str, ...]:
    """Return stable, machine-readable rejection reasons; empty means usable."""
    reasons: list[str] = []

    def reject(reason: str) -> None:
        if reason not in reasons:
            reasons.append(reason)

    if declaration.source != article.source:
        reject("source_mismatch")
    if declaration.source_type not in SOURCE_TYPES:
        reject("source_type")
    if _blank(declaration.license_scope):
        reject("license_scope")
    if not declaration.publication_allowed:
        reject("no_publication_right")
    if _blank(declaration.edition):
        reject("edition")
    if _blank(declaration.responsible):
        reject("responsible")
    if declaration.review_status not in REVIEW_STATES:
        reject("review_status")
    elif declaration.review_status != "approved":
        reject("unreviewed")
    if declaration.review_status == "approved" and _blank(declaration.reviewer):
        reject("reviewer")
    if declaration.content_digest != article_digest(article):
        reject("version_conflict")

    total = len(article.passages)
    by_ordinal: dict[int, PassageLocation] = {}
    for location in declaration.locations:
        ordinal = location.passage
        if not isinstance(ordinal, int) or not 1 <= ordinal <= total:
            reject("invalid_provenance")
            continue
        if ordinal in by_ordinal:
            reject("invalid_provenance")
            continue
        by_ordinal[ordinal] = location
        if any(
            _blank(getattr(location, name, ""))
            for name in ("chapter", "page", "locator")
        ):
            reject("missing_provenance")
    if len(by_ordinal) != total:
        reject("missing_provenance")
    return tuple(reasons)


def register(
    con: sqlite3.Connection, declaration: SourceDeclaration
) -> SourceDeclaration:
    """Insert or replace the contract for (source, content digest)."""
    con.execute(
        """INSERT INTO source_contract(
           source,digest,document,review_status,reviewer,updated)
           VALUES(?,?,?,?,?,CURRENT_TIMESTAMP)
           ON CONFLICT(source,digest) DO UPDATE SET
             document=excluded.document, review_status=excluded.review_status,
             reviewer=excluded.reviewer, updated=CURRENT_TIMESTAMP""",
        (
            declaration.source,
            declaration.content_digest,
            declaration_document(declaration),
            declaration.review_status,
            declaration.reviewer,
        ),
    )
    return declaration


def _has_contract_table(con: sqlite3.Connection) -> bool:
    return (
        con.execute(
            "SELECT 1 FROM sqlite_master WHERE type='table' AND name='source_contract'"
        ).fetchone()
        is not None
    )


def contract(
    con: sqlite3.Connection, source: str, digest: str
) -> SourceDeclaration | None:
    if not _has_contract_table(con):
        return None
    row = con.execute(
        "SELECT document FROM source_contract WHERE source=? AND digest=?",
        (source, digest),
    ).fetchone()
    return declaration_from_dict(json.loads(row[0])) if row else None


def has_contracts(con: sqlite3.Connection, source: str) -> bool:
    if not _has_contract_table(con):
        return False
    return (
        con.execute(
            "SELECT 1 FROM source_contract WHERE source=? LIMIT 1", (source,)
        ).fetchone()
        is not None
    )


def review(
    con: sqlite3.Connection,
    source: str,
    digest: str,
    decision: str,
    reviewer: str,
    note: str = "",
) -> SourceDeclaration:
    """Record a source-level review decision for one exact content version."""
    if decision not in ("approved", "rejected"):
        raise ValueError("decision must be approved or rejected")
    if _blank(reviewer):
        raise ValueError("reviewer is required")
    current = contract(con, source, digest)
    if current is None:
        raise KeyError("source contract not registered")
    updated = replace(
        current,
        review_status=decision,
        reviewer=reviewer.strip(),
        updated_at=_now(),
    )
    con.execute(
        """UPDATE source_contract SET document=?,review_status=?,reviewer=?,
           updated=CURRENT_TIMESTAMP WHERE source=? AND digest=?""",
        (declaration_document(updated), decision, updated.reviewer, source, digest),
    )
    con.execute(
        """INSERT INTO source_review_log(source,digest,decision,reviewer,note)
           VALUES(?,?,?,?,?)""",
        (source, digest, decision, updated.reviewer, note),
    )
    return updated


def approve(
    con: sqlite3.Connection, source: str, digest: str, reviewer: str, note: str = ""
) -> SourceDeclaration:
    return review(con, source, digest, "approved", reviewer, note)


def enforce_publication(
    con: sqlite3.Connection, rid: str, article: Article
) -> SourceDeclaration | None:
    """Publication gate used by store.validate_publication.

    Sources with no registered contract keep the legacy behaviour.  For every
    contracted source this never auto-approves: the exact digest must have an
    approved, licensed declaration with a location for every passage.
    """
    if not has_contracts(con, article.source):
        return None
    declaration = contract(con, article.source, article_digest(article))
    if declaration is None:
        raise HTTPException(
            409, "来源版本冲突：该内容摘要没有已审核的来源契约，请重新预检并审核"
        )
    reasons = preflight(article, declaration)
    if reasons:
        raise HTTPException(409, "来源契约未通过：" + "、".join(reasons))
    return declaration


def _active(con: sqlite3.Connection, source: str):
    return con.execute(
        "SELECT id,article FROM revision WHERE source=? AND state='published'",
        (source,),
    ).fetchone()


def preflight_batch(
    con: sqlite3.Connection, articles: Iterable[Article]
) -> BatchPlan:
    """Classify a proposed import batch without writing anything.

    An already-published identical digest is a no-op (``skipped``), not a new
    import.  Contract violations and a changed digest without a new approved
    contract are rejected and therefore never enter the published snapshot.
    """
    accepted: list[Article] = []
    skipped: dict[str, str] = {}
    rejected: dict[str, tuple[str, ...]] = {}
    seen: set[str] = set()
    for article in articles:
        source = article.source
        if source in seen:
            rejected[source] = ("duplicate_source_in_batch",)
            continue
        seen.add(source)
        digest = article_digest(article)
        declaration = contract(con, source, digest)
        if declaration is None:
            reasons = (
                ("version_conflict",)
                if has_contracts(con, source)
                else ("unregistered_contract",)
            )
            rejected[source] = reasons
            continue
        reasons = preflight(article, declaration)
        if reasons:
            rejected[source] = reasons
            continue
        active = _active(con, source)
        if active is not None and (
            article_digest(Article.model_validate_json(active["article"])) == digest
        ):
            skipped[source] = "already_published"
            continue
        accepted.append(article)
    return BatchPlan(tuple(accepted), skipped, rejected)


def apply_batch(
    con: sqlite3.Connection, articles: Iterable[Article], actor: str
) -> dict:
    """Import the accepted batch through the real store draft/publish path.

    A repeated call finds the same digest already published and creates no
    revision, passage, relation, or FTS row.  Caller owns the transaction.
    """
    from . import store

    plan = preflight_batch(con, articles)
    created: list[str] = []
    for article in plan.accepted:
        active = _active(con, article.source)
        base = active["id"] if active is not None else None
        rid = store.create(con, article, base, actor)
        store.publish(con, rid, actor)
        created.append(rid)
    return {
        "created": created,
        "skipped": dict(plan.skipped),
        "rejected": dict(plan.rejected),
    }


def gate_draft_import(
    con: sqlite3.Connection, articles: Iterable[Article]
) -> BatchPlan:
    """Classify drafts for the asynchronous import queue under opt-in contracts.

    A source without any source contract keeps the legacy draft path (the
    default remains opt-in).  Once a source has a contract, its article must
    pass the same exact-digest preflight as ``apply_batch`` before a draft can
    be created.  Caller owns the transaction; no row is written here.
    """
    items = list(articles)
    contracted_sources = {a.source for a in items if has_contracts(con, a.source)}
    if not contracted_sources:
        return BatchPlan(accepted=tuple(items))
    plan = preflight_batch(
        con, (a for a in items if a.source in contracted_sources)
    )
    accepted_sources = {a.source for a in plan.accepted}
    return BatchPlan(
        accepted=tuple(
            a
            for a in items
            if a.source not in contracted_sources or a.source in accepted_sources
        ),
        skipped=dict(plan.skipped),
        rejected=dict(plan.rejected),
    )


def _locate(con: sqlite3.Connection, pid: str):
    pid = str(pid)
    rid, sep, ordinal = pid.rpartition(".")
    if not sep or not rid or not ordinal.isdigit():
        raise CitationUnavailable(pid)
    number = int(ordinal)
    # Only the canonical id is addressable.  Aliases such as "rid.01" or
    # full-width digits would otherwise resolve to the same passage and create
    # a second scoring unit on the legacy "citation|pid" path.
    if pid != f"{rid}.{number}":
        raise CitationVersionConflict(pid)
    row = con.execute(
        "SELECT source,version,state,article FROM revision WHERE id=?", (rid,)
    ).fetchone()
    if row is None:
        raise CitationUnavailable(pid)
    if row["state"] != "published":
        raise CitationVersionConflict(pid)
    if (
        con.execute(
            "SELECT 1 FROM passage WHERE id=? AND revision=?", (pid, rid)
        ).fetchone()
        is None
    ):
        raise CitationUnavailable(pid)
    article = Article.model_validate_json(row["article"])
    if not 1 <= number <= len(article.passages):
        raise CitationUnavailable(pid)
    declaration = contract(con, row["source"], article_digest(article))
    location = None
    if declaration is not None:
        location = next(
            (loc for loc in declaration.locations if loc.passage == number), None
        )
    return row, article, number, declaration, location


def _unit_key(
    source: str, digest: str, location: PassageLocation | None, pid: str
) -> str:
    if location is None:
        return "citation|" + pid
    return "|".join(
        (source, digest, location.chapter, location.page, location.locator)
    )


def trace_citation(con: sqlite3.Connection, pid: str) -> dict:
    """Resolve an active answer citation back to its verified original location."""
    row, article, number, declaration, location = _locate(con, pid)
    digest = article_digest(article)
    rid = pid.rpartition(".")[0]
    review_row = con.execute(
        "SELECT decision,actor FROM review WHERE revision=?", (rid,)
    ).fetchone()
    return {
        "citation": pid,
        "revision": rid,
        "version": row["version"],
        "source": row["source"],
        "source_type": declaration.source_type if declaration else None,
        "edition": declaration.edition if declaration else None,
        "license_scope": declaration.license_scope if declaration else None,
        "responsible": declaration.responsible if declaration else None,
        "review_status": (
            declaration.review_status
            if declaration
            else (review_row["decision"] if review_row else "prior_publication")
        ),
        "reviewer": declaration.reviewer if declaration else (
            review_row["actor"] if review_row else None
        ),
        "content_digest": digest,
        "locator": _location_dict(location) if location else None,
        "unit_key": _unit_key(row["source"], digest, location, pid),
    }


def trace_relation(con: sqlite3.Connection, pid: str, index: int = 0) -> dict:
    """Resolve a relation to the same-version passage that directly supports it."""
    row, article, number, declaration, location = _locate(con, pid)
    relations = article.passages[number - 1].relations
    if not isinstance(index, int) or not 0 <= index < len(relations):
        raise CitationUnavailable(pid)
    relation = relations[index].model_dump()
    result = trace_citation(con, pid)
    return {
        **result,
        "relation": relation,
        "support": pid,
        "support_revision": result["revision"],
        "relation_index": index,
    }


def scoring_units(con: sqlite3.Connection, citations: Iterable) -> list[dict]:
    """Collapse answer citations to independent original-location credit units.

    A Wiki summary and the original excerpt of the same passage share one
    ``unit_key`` and count once.  Two passages pointing at the same original
    locator also collapse.  Citations that are no longer published raise
    :class:`CitationUnavailable` instead of silently scoring stale evidence.
    """
    units: dict[str, dict] = {}
    for item in citations:
        pid = str(item["id"]) if isinstance(item, Mapping) else str(item)
        tr = trace_citation(con, pid)
        key = tr["unit_key"]
        unit = units.setdefault(key, {"unit_key": key, "citations": []})
        if pid not in unit["citations"]:
            unit["citations"].append(pid)
        unit["location"] = tr["locator"]
        unit["source"] = tr["source"]
        unit["edition"] = tr["edition"]
    return list(units.values())


def published_articles(con: sqlite3.Connection) -> dict[str, Article]:
    return {
        row["id"]: Article.model_validate_json(row["article"])
        for row in con.execute(
            "SELECT id,article FROM revision WHERE state='published' ORDER BY id"
        )
    }


def publication_digest(con: sqlite3.Connection) -> str:
    return library_digest(published_articles(con))


def index_availability(con: sqlite3.Connection, graph=None) -> dict:
    """Report explicit availability of each projection against the active snapshot."""
    from . import store, vector_index

    articles = published_articles(con)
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
        "publication": publication_digest(con),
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
        "neo4j": {"state": "unavailable", "configured": False, "reason": "not_configured"},
    }
    if graph is not None and hasattr(graph, "synced_revisions"):
        synced = {str(rid) for rid in (getattr(graph, "synced_revisions") or ())}
        active = set(articles)
        missing = sorted(active - synced)
        extra = sorted(synced - active)
        result["neo4j"] = {
            "state": "ready" if not missing and not extra else "stale",
            "configured": True,
            "source": "synced_revisions",
            "expected": len(active),
            "synced": len(active & synced),
            "missing": missing[:20],
            "extra": extra[:20],
        }
    elif graph is not None and not getattr(graph, "driver", None):
        result["neo4j"] = {
            "state": "unavailable",
            "configured": False,
            "reason": "not_configured",
        }
    elif graph is not None:
        try:
            graph.retrieve([], list(articles), 1)
        except Exception as exc:  # GraphUnavailable is optional at import time
            from .graph import GraphUnavailable
            if not isinstance(exc, GraphUnavailable):
                raise
            result["neo4j"] = {
                "state": "unavailable",
                "configured": True,
                "reason": "graph_unavailable",
            }
        else:
            result["neo4j"] = {
                "state": "ready",
                "configured": True,
                "expected": len(articles),
                "synced": len(articles),
            }
    return result
