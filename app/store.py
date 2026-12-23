import json
import os
import re
import sqlite3
import uuid
from contextlib import contextmanager
from pathlib import Path
from threading import Lock

from fastapi import HTTPException

from . import phenotypes, source_contract, textbooks
from .models import Article
from .terms import PublishedCatalogue

ROOT = Path(__file__).resolve().parents[1]


def path():
    return Path(
        os.getenv("ECG_DB", str(ROOT / "runtime" / "knowledge.sqlite3"))
    ).resolve()


SCHEMA = """
CREATE TABLE IF NOT EXISTS revision(
 id TEXT PRIMARY KEY, source TEXT NOT NULL, version INTEGER NOT NULL, base TEXT, article TEXT NOT NULL,
 state TEXT NOT NULL CHECK(state IN ('draft','published','superseded','withdrawn')),
 created TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, UNIQUE(source,version));
CREATE UNIQUE INDEX IF NOT EXISTS active_source ON revision(source) WHERE state='published';
CREATE TABLE IF NOT EXISTS review(
 revision TEXT PRIMARY KEY REFERENCES revision(id), decision TEXT NOT NULL CHECK(decision IN ('approved','rejected')),
 actor TEXT NOT NULL, note TEXT NOT NULL, at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS passage(
 id TEXT PRIMARY KEY, revision TEXT NOT NULL REFERENCES revision(id), payload TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS by_revision ON passage(revision);
CREATE INDEX IF NOT EXISTS by_primary_entity ON passage(json_extract(payload, '$.entities[0]'));
CREATE VIRTUAL TABLE IF NOT EXISTS lex USING fts5(pid UNINDEXED, content);
CREATE TABLE IF NOT EXISTS account(
 name TEXT PRIMARY KEY, salt BLOB NOT NULL, digest BLOB NOT NULL,
 role TEXT NOT NULL DEFAULT 'user' CHECK(role IN ('user','admin')),
 nickname TEXT NOT NULL DEFAULT '', email TEXT NOT NULL DEFAULT '', created_at INTEGER);
CREATE TABLE IF NOT EXISTS email_code(
 email TEXT NOT NULL, purpose TEXT NOT NULL CHECK(purpose IN ('register','reset')),
 code_hash TEXT NOT NULL, expires_at INTEGER NOT NULL, sent_at INTEGER NOT NULL,
 used INTEGER NOT NULL DEFAULT 0, attempts INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(email, purpose));
CREATE TABLE IF NOT EXISTS qa_history(
 id INTEGER PRIMARY KEY AUTOINCREMENT, owner TEXT NOT NULL REFERENCES account(name),
 question TEXT NOT NULL, mode TEXT NOT NULL, created_at INTEGER NOT NULL, responses TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS history_by_owner ON qa_history(owner,id DESC);
CREATE TABLE IF NOT EXISTS session(token TEXT PRIMARY KEY, name TEXT REFERENCES account(name), expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS audit(id INTEGER PRIMARY KEY, actor TEXT, action TEXT, target TEXT, at TEXT DEFAULT CURRENT_TIMESTAMP);
"""
SCHEMA += source_contract.SCHEMA


@contextmanager
def database(write=False):
    con = sqlite3.connect(path(), timeout=10, isolation_level=None)
    con.row_factory = sqlite3.Row
    con.execute("PRAGMA foreign_keys=ON")
    try:
        con.execute("BEGIN IMMEDIATE" if write else "BEGIN")
        yield con
        con.commit()
    except Exception:
        con.rollback()
        raise
    finally:
        con.close()


def tokens(value):
    """Same tokenizer on documents and questions; index Han unigrams and bigrams."""
    parts = []
    for token in re.findall(r"[a-z0-9]+|[\u3400-\u9fff]+", value.casefold()):
        if token.isascii():
            parts.append(token)
        else:
            parts.extend(token)
            parts.extend(token[i : i + 2] for i in range(len(token) - 1))
    return parts


def log(con, actor, action, target):
    con.execute(
        "INSERT INTO audit(actor,action,target) VALUES(?,?,?)", (actor, action, target)
    )


def active(con, source):
    row = con.execute(
        "SELECT id FROM revision WHERE source=? AND state='published'", (source,)
    ).fetchone()
    return row["id"] if row else None


def create(con, article, base, actor, *, _import_seed=False, _rid=None):
    if not _import_seed and re.fullmatch(r"hpo_\d{7}", article.source):
        original = con.execute(
            "SELECT article FROM revision WHERE source=? AND version=1",
            (article.source,),
        ).fetchone()
        if not original or Article.model_validate_json(original[0]) != article:
            raise HTTPException(409, "请保留 HPO 原始记录，补充说明请另建来源")
    if active(con, article.source) != base:
        raise HTTPException(409, "当前发布版本已变化，请刷新")
    if base is not None and source_contract.has_contracts(con, article.source):
        current_row = con.execute(
            "SELECT article FROM revision WHERE id=?", (base,)
        ).fetchone()
        if (
            current_row is not None
            and source_contract.article_digest(
                Article.model_validate_json(current_row["article"])
            )
            == source_contract.article_digest(article)
        ):
            raise HTTPException(409, "当前已发布版本与该草稿内容一致，无需重复提交")
    version = con.execute(
        "SELECT coalesce(max(version),0)+1 FROM revision WHERE source=?",
        (article.source,),
    ).fetchone()[0]
    if _rid is not None and (not isinstance(_rid, str) or not _rid.strip()):
        raise ValueError("staged revision id must be a non-empty string")
    rid = _rid if _rid is not None else uuid.uuid4().hex
    con.execute(
        "INSERT INTO revision(id,source,version,base,article,state) VALUES(?,?,?,?,?,'draft')",
        (rid, article.source, version, base, article.model_dump_json()),
    )
    for index, p in enumerate(article.passages, 1):
        pid = f"{rid}.{index}"
        con.execute(
            "INSERT INTO passage VALUES(?,?,?)", (pid, rid, p.model_dump_json())
        )
    log(con, actor, "draft", rid)
    return rid


def info(con, rid):
    row = con.execute("SELECT * FROM revision WHERE id=?", (rid,)).fetchone()
    if not row:
        raise HTTPException(404, "未找到该版本")
    return row


def validate_publication(con, rid, other=None):
    row = info(con, rid)
    if row["state"] == "published":
        return
    if row["state"] != "draft" or active(con, row["source"]) != row["base"]:
        raise HTTPException(409, "草稿已过期或不可发布")
    reviewed = con.execute(
        "SELECT decision FROM review WHERE revision=?", (rid,)
    ).fetchone()
    if reviewed and reviewed["decision"] == "rejected":
        raise HTTPException(409, "该草稿审核未通过，请提交修订草稿")
    article = Article.model_validate_json(row["article"])
    # Opt-in source governance: only sources with a registered declaration are
    # gated, so legacy teaching seeds keep their historical publication flow.
    contract = source_contract.enforce_publication(con, rid, article)
    if contract is not None:
        current_row = con.execute(
            "SELECT id,article FROM revision WHERE source=? AND state='published'",
            (article.source,),
        ).fetchone()
        if (
            current_row is not None
            and current_row["id"] != rid
            and source_contract.article_digest(
                Article.model_validate_json(current_row["article"])
            )
            == source_contract.article_digest(article)
        ):
            raise HTTPException(409, "当前已发布版本与该草稿内容一致，无需重复发布")
    if other is None:
        other = catalogue(
            {k: a for k, a in published(con).items() if a.source != row["source"]}
        )
    for e in article.entities:
        previous = other.get(e.id)
        if previous and (previous["name"], previous["kind"]) != (e.name, e.kind):
            raise HTTPException(409, "统一实体编号与其他已发布资料的名称或类别冲突")
    return row, reviewed, article


def publish(con, rid, actor, *, _seed_catalogue=None):
    prepared = validate_publication(con, rid, _seed_catalogue)
    if prepared is None:
        return
    row, reviewed, article = prepared
    if not reviewed:
        con.execute(
            "INSERT INTO review(revision,decision,actor,note) VALUES(?,'approved',?,?)",
            (rid, actor, "教学种子导入" if actor == "demo-seed" else "审核并发布"),
        )
    if row["base"]:
        retire(con, row["base"], actor, "superseded")
    _index_lex(con, rid, article)
    con.execute("UPDATE revision SET state='published' WHERE id=?", (rid,))
    log(con, actor, "publish", rid)
    return article


def retire(con, rid, actor, state="withdrawn"):
    row = info(con, rid)
    if row["state"] == state:
        return
    if row["state"] != "published":
        raise HTTPException(409, "仅已发布版本可下架")
    con.execute("UPDATE revision SET state=? WHERE id=?", (state, rid))
    con.execute(
        "DELETE FROM lex WHERE pid IN (SELECT id FROM passage WHERE revision=?)", (rid,)
    )
    log(con, actor, state, rid)


def _index_lex(con, rid, article):
    """Replace the complete FTS projection for one revision."""
    con.execute(
        "DELETE FROM lex WHERE pid IN (SELECT id FROM passage WHERE revision=?)",
        (rid,),
    )
    for n, p in enumerate(article.passages, 1):
        content = " ".join([p.summary, p.section, p.excerpt, *p.terms])
        con.execute(
            "INSERT INTO lex(pid,content) VALUES(?,?)",
            (f"{rid}.{n}", " ".join(tokens(content))),
        )


def validate_reinstatement(con, rid, other=None):
    """Check a historical published revision before it becomes current again."""
    row = info(con, rid)
    if row["state"] == "published":
        return row, Article.model_validate_json(row["article"])
    if row["state"] not in ("superseded", "withdrawn"):
        raise HTTPException(409, "仅历史已发布版本可回滚")
    article = Article.model_validate_json(row["article"])
    source_contract.enforce_publication(con, rid, article)
    if other is None:
        other = catalogue(
            {k: a for k, a in published(con).items() if a.source != row["source"]}
        )
    for e in article.entities:
        previous = other.get(e.id)
        if previous and (previous["name"], previous["kind"]) != (e.name, e.kind):
            raise HTTPException(409, "统一实体编号与其他已发布资料的名称或类别冲突")
    return row, article


def reinstate(con, rid, actor):
    """Roll a source back to an earlier published revision and rebuild its FTS."""
    row, article = validate_reinstatement(con, rid)
    if row["state"] == "published":
        return article
    current = active(con, row["source"])
    if current and current != rid:
        retire(con, current, actor, "superseded")
    _index_lex(con, rid, article)
    con.execute("UPDATE revision SET state='published' WHERE id=?", (rid,))
    log(con, actor, "rollback", rid)
    return article


def init():
    path().parent.mkdir(parents=True, exist_ok=True)
    con = sqlite3.connect(path(), timeout=10)
    try:
        con.execute("PRAGMA journal_mode=WAL")
        con.executescript(SCHEMA + textbooks.SCHEMA)
    finally:
        con.close()
    with database(True) as db:
        turn_columns = {
            row["name"] for row in db.execute("PRAGMA table_info(qa_history)")
        }
        if "parent_id" not in turn_columns:
            db.execute(
                "ALTER TABLE qa_history ADD COLUMN parent_id INTEGER REFERENCES qa_history(id) ON DELETE SET NULL"
            )
        if "context_entity" not in turn_columns:
            db.execute("ALTER TABLE qa_history ADD COLUMN context_entity TEXT")
        db.execute(
            "CREATE INDEX IF NOT EXISTS history_children ON qa_history(parent_id,owner,id)"
        )
        columns = {row["name"] for row in db.execute("PRAGMA table_info(account)")}
        if "role" not in columns:
            # Before public registration, only the local set_admin command created accounts.
            db.execute(
                "ALTER TABLE account ADD COLUMN role TEXT NOT NULL DEFAULT 'user' CHECK(role IN ('user','admin'))"
            )
            db.execute("UPDATE account SET role='admin'")
        if "nickname" not in columns:
            db.execute(
                "ALTER TABLE account ADD COLUMN nickname TEXT NOT NULL DEFAULT ''"
            )
        if "created_at" not in columns:
            db.execute("ALTER TABLE account ADD COLUMN created_at INTEGER")
        if "email" not in columns:
            db.execute("ALTER TABLE account ADD COLUMN email TEXT NOT NULL DEFAULT ''")
        email_code_columns = {
            row["name"] for row in db.execute("PRAGMA table_info(email_code)")
        }
        if "attempts" not in email_code_columns:
            db.execute(
                "ALTER TABLE email_code ADD COLUMN attempts INTEGER NOT NULL DEFAULT 0"
            )
        db.execute(
            "CREATE UNIQUE INDEX IF NOT EXISTS account_email_unique ON account(lower(email)) WHERE email <> ''"
        )
        files = ["knowledge.json"]
        profile = os.getenv("ECG_SEED_PROFILE") or "textbooks"
        if profile != "core":
            files.extend(["wiki-extra.json", "ecg-atlas.json"])
            if profile != "atlas":
                files.append("cardio.json")
        items = [
            item
            for file in files
            for item in json.loads((ROOT / "data" / file).read_text(encoding="utf-8"))
        ]
        seeds = {item["source"]: Article.model_validate(item) for item in items}
        if profile in {"extended", "zhmix", "textbooks"}:
            # Only new sources enter this transaction. Never replace local edits,
            # revive a withdrawal, or silently republish a rejected source.
            additions = phenotypes.articles(catalogue(seeds))
            seeds.update((article.source, article) for article in additions)
        if profile in {"zhmix", "textbooks"}:
            for entry in json.loads(
                (ROOT / "data" / "zh-cardiology.json").read_bytes()
            ):
                article = Article.model_validate(entry)
                if article.source in seeds:
                    raise ValueError("Duplicate source: " + article.source)
                seeds[article.source] = article
        if profile == "textbooks":
            for article in textbooks.articles(catalogue(seeds)):
                seeds[article.source] = article
        known = {r[0] for r in db.execute("SELECT DISTINCT source FROM revision")}
        index = catalogue(published(db))
        for source, article in seeds.items():
            if source in known:
                continue
            rid = create(db, article, None, "demo-seed", _import_seed=True)
            publish(db, rid, "demo-seed", _seed_catalogue=index)
            index.update(catalogue({rid: article}))
        if profile == "textbooks":
            textbooks.install(db, seeds)


def published(con):
    return {
        r["id"]: Article.model_validate_json(r["article"])
        for r in con.execute(
            "SELECT id,article FROM revision WHERE state='published' ORDER BY source"
        )
    }


def review_states(con):
    rows = con.execute(
        "SELECT r.id,CASE WHEN v.actor='demo-seed' OR (v.actor IS NULL AND EXISTS "
        "(SELECT 1 FROM audit a WHERE a.target=r.id AND a.actor='demo-seed' AND a.action='publish')) THEN 'teaching_seed' "
        "WHEN v.decision='approved' THEN 'approved' ELSE 'prior_publication' END AS decision "
        "FROM revision r LEFT JOIN review v ON v.revision=r.id WHERE r.state='published'"
    )
    return {r["id"]: r["decision"] for r in rows}


def catalogue(articles):
    entities = {}
    for article in articles.values():
        for e in article.entities:
            entry = entities.setdefault(
                e.id, {"id": e.id, "name": e.name, "kind": e.kind, "aliases": []}
            )
            entry["aliases"] = sorted(set(entry["aliases"]) | set(e.aliases) | {e.name})
    return entities


def retired_names(con):
    # Reserve formerly published names so a retired specific term cannot silently
    # match a shorter active term. Drafts never participate in public resolution.
    records = con.execute(
        "SELECT id,article FROM revision WHERE state IN ('withdrawn','superseded')"
    )
    return catalogue(
        {r["id"]: Article.model_validate_json(r["article"]) for r in records}
    )


class Evidence(dict):
    """Index directional relations once per immutable published snapshot."""

    def __init__(self, passages):
        super().__init__(passages)
        self.by_relation = {}
        self.predicates = {}
        for pid, card in passages.items():
            for relation in card["relations"]:
                src, dst = relation["subject"], relation["object"]
                self.predicates.setdefault(src, set()).add(relation["predicate"])
                for reverse, start, end in ((False, src, dst), (True, dst, src)):
                    key = (start, relation["predicate"], reverse)
                    targets = self.by_relation.setdefault(key, {})
                    targets.setdefault(end, []).append(pid)

    def targets(self, start, step):
        return self.by_relation.get((start, step.predicate, step.reverse), {})


def cards(articles):
    result = {}
    for rid, a in articles.items():
        for i, p in enumerate(a.passages, 1):
            pid = f"{rid}.{i}"
            result[pid] = {
                **p.model_dump(),
                "id": pid,
                "revision": rid,
                "source": a.source,
                "title": a.title,
                "publisher": a.publisher,
                "url": str(a.url),
            }
    return Evidence(result)


def lexical(
    con,
    question,
    limit,
    phrases=(),
    comparison_subjects=(),
    primary_subjects=(),
):
    terms = list(
        dict.fromkeys(
            t
            for t in tokens(question)
            if len(t) > 1 or len(question) == 1 or t.isascii()
        )
    )
    # Tokenize aliases just like indexed content; never splice raw FTS syntax.
    for phrase in phrases:
        value = " ".join(tokens(phrase))
        if value and value not in terms:
            terms.append(value)
    if not terms:
        return []
    match = " OR ".join('"' + t + '"' for t in terms[:100])
    if primary_subjects:
        # A resolved chain endpoint is a second, bounded lookup.  Keep the
        # caller's final candidate budget unchanged; this query only asks for
        # the endpoint's own definition/context paragraphs.
        return [
            row[0]
            for row in con.execute(
                """SELECT pid FROM lex JOIN passage p ON p.id=lex.pid
                   WHERE lex MATCH ?
                     AND json_extract(p.payload,'$.entities[0]')
                         IN (SELECT value FROM json_each(?))
                   ORDER BY bm25(lex),content,pid LIMIT ?""",
                (match, json.dumps(list(primary_subjects)), limit),
            )
        ]
    if comparison_subjects:
        # A shared comparison takes precedence. Otherwise reserve at most one
        # definition per subject before filling the remaining BM25 slots.
        return [
            row[0]
            for row in con.execute(
                """WITH wanted AS (SELECT value FROM json_each(?)),
                   hits AS MATERIALIZED (
                     SELECT pid, content, bm25(lex) AS score,
                            json_extract(payload,'$.kind') AS kind,
                            json_extract(payload,'$.entities') AS entities,
                            json_extract(payload,'$.entities[0]') AS subject
                     FROM lex JOIN passage p ON p.id=lex.pid WHERE lex MATCH ?
                   ),
                   ranked AS (
                     SELECT *, row_number() OVER (
                       PARTITION BY kind,subject ORDER BY score,content,pid
                     ) AS position FROM hits
                   )
                   SELECT pid FROM ranked
                   ORDER BY CASE
                     WHEN kind='comparison' AND NOT EXISTS (
                       SELECT value FROM wanted EXCEPT SELECT value FROM json_each(entities)
                     ) THEN 0
                     WHEN kind='definition' AND position=1
                       AND subject IN (SELECT value FROM wanted) THEN 1
                     ELSE 2 END, score,content,pid LIMIT ?""",
                (json.dumps(comparison_subjects), match, limit),
            )
        ]
    return [
        r[0]
        for r in con.execute(
            "SELECT pid FROM lex WHERE lex MATCH ? ORDER BY bm25(lex),content,pid LIMIT ?",
            (match, limit),
        )
    ]


def active_ids(con):
    return {
        r[0] for r in con.execute("SELECT id FROM revision WHERE state='published'")
    }


_snapshot_lock = Lock()
_last_snapshot = None


def snapshot(con):
    """Read-only query projection. Revision payloads are immutable after publication."""
    global _last_snapshot
    key = (
        path(),
        tuple(
            con.execute(
                "SELECT id,state FROM revision WHERE state!='draft' ORDER BY id"
            )
        ),
    )
    with _snapshot_lock:
        if not _last_snapshot or _last_snapshot[0] != key:
            articles = published(con)
            names = PublishedCatalogue(catalogue(articles))
            retired = retired_names(con)
            vocabulary = PublishedCatalogue({**retired, **names}) if retired else names
            value = (articles, names, cards(articles), vocabulary)
            _last_snapshot = (key, value)
        return _last_snapshot[1]
