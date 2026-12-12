import json
import os
import re
import sqlite3
import uuid
from contextlib import contextmanager
from pathlib import Path
from threading import Lock

from fastapi import HTTPException

from .models import Article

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
CREATE VIRTUAL TABLE IF NOT EXISTS lex USING fts5(pid UNINDEXED, content);
CREATE TABLE IF NOT EXISTS account(name TEXT PRIMARY KEY, salt BLOB NOT NULL, digest BLOB NOT NULL);
CREATE TABLE IF NOT EXISTS session(token TEXT PRIMARY KEY, name TEXT REFERENCES account(name), expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS audit(id INTEGER PRIMARY KEY, actor TEXT, action TEXT, target TEXT, at TEXT DEFAULT CURRENT_TIMESTAMP);
"""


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


def create(con, article, base, actor):
    if active(con, article.source) != base:
        raise HTTPException(409, "当前发布版本已变化，请刷新")
    version = con.execute(
        "SELECT coalesce(max(version),0)+1 FROM revision WHERE source=?",
        (article.source,),
    ).fetchone()[0]
    rid = uuid.uuid4().hex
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


def publish(con, rid, actor):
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
    if not reviewed:
        con.execute(
            "INSERT INTO review(revision,decision,actor,note) VALUES(?,'approved',?,?)",
            (rid, actor, "教学种子导入" if actor == "demo-seed" else "审核并发布"),
        )
    article = Article.model_validate_json(row["article"])
    other = catalogue(
        {k: a for k, a in published(con).items() if a.source != row["source"]}
    )
    for e in article.entities:
        previous = other.get(e.id)
        if previous and (previous["name"], previous["kind"]) != (e.name, e.kind):
            raise HTTPException(409, "统一实体编号与其他已发布资料的名称或类别冲突")
    if row["base"]:
        retire(con, row["base"], actor, "superseded")
    for n, p in enumerate(article.passages, 1):
        content = " ".join([p.summary, p.section, p.excerpt, *p.terms])
        con.execute(
            "INSERT INTO lex(pid,content) VALUES(?,?)",
            (f"{rid}.{n}", " ".join(tokens(content))),
        )
    con.execute("UPDATE revision SET state='published' WHERE id=?", (rid,))
    log(con, actor, "publish", rid)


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


def init():
    path().parent.mkdir(parents=True, exist_ok=True)
    con = sqlite3.connect(path(), timeout=10)
    try:
        con.execute("PRAGMA journal_mode=WAL")
        con.executescript(SCHEMA)
    finally:
        con.close()
    with database(True) as db:
        files = ["knowledge.json"]
        if os.getenv("ECG_SEED_PROFILE", "full") != "core":
            files.append("wiki-extra.json")
        items = [
            item
            for file in files
            for item in json.loads((ROOT / "data" / file).read_text(encoding="utf-8"))
        ]
        for item in items:
            a = Article.model_validate(item)
            if not db.execute(
                "SELECT 1 FROM revision WHERE source=?", (a.source,)
            ).fetchone():
                publish(db, create(db, a, None, "demo-seed"), "demo-seed")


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
    return result


def lexical(con, question, limit):
    terms = list(
        dict.fromkeys(t for t in tokens(question) if len(t) > 1 or len(question) == 1)
    )
    if not terms:
        return []
    match = " OR ".join('"' + t + '"' for t in terms[:100])
    return [
        r[0]
        for r in con.execute(
            "SELECT pid FROM lex WHERE lex MATCH ? ORDER BY bm25(lex),pid LIMIT ?",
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
            names = catalogue(articles)
            value = (articles, names, cards(articles), {**retired_names(con), **names})
            _last_snapshot = (key, value)
        return _last_snapshot[1]
