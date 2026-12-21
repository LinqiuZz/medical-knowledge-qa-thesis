"""Open RN teaching extracts and a separate, publication-aware reading index."""

import gzip
import hashlib
import json
import re
from functools import lru_cache
from pathlib import Path
from urllib.parse import quote, urlencode

from .models import Article

BASE = Path(__file__).resolve().parents[1] / "data" / "books"
SCHEMA = """
CREATE TABLE IF NOT EXISTS textbook_edition(
 book TEXT PRIMARY KEY, revision TEXT NOT NULL REFERENCES revision(id), digest TEXT NOT NULL);
CREATE VIRTUAL TABLE IF NOT EXISTS textbook_fts USING fts5(
 book UNINDEXED, chapter UNINDEXED, seq UNINDEXED, part UNINDEXED,
 heading, anchor UNINDEXED, body);
"""


@lru_cache
def config(name):
    return json.loads((BASE / (name + ".json")).read_bytes())


def paragraphs():
    raw = gzip.decompress((BASE / "body.jsonl.gz").read_bytes())
    if hashlib.sha256(raw).hexdigest() != config("index")["body_sha256"]:
        raise ValueError("教材正文校验失败")
    for line in raw.splitlines():
        yield json.loads(line)


@lru_cache
def extracts():
    points = config("points")["points"]
    keys = {(p["book"], p["chapter"], p["seq"]) for p in points}
    selected = {tuple(r[:3]): r[3:] for r in paragraphs() if tuple(r[:3]) in keys}
    if len(selected) != len(points):
        raise ValueError("教材知识点未能唯一对应原文")
    result = {}
    for point in points:
        book, slug, n = point["book"], point["chapter"], point["seq"]
        chapter = config("index")["books"][book]["chapters"][slug]
        part, _, anchor, body = selected[book, slug, n]
        section = f"第{chapter['number']}章 {chapter['name']} · {part} · 本地段号 {n}"
        # Always show complete sentences and keep the full surrounding text one click away.
        end = body.find(". ", 380)
        excerpt = body[: end + 1] if end >= 0 and point["subject"] != "TFET" else body
        if len(excerpt) > 1600:
            raise ValueError(section)
        result.setdefault("book_" + book, {})[section] = (point, excerpt, anchor)
    return result


def articles(catalogue):
    """Reuse the existing canonical IDs. Do not redefine existing base entries."""
    additions = config("points")["entities"]
    for source, sections in extracts().items():
        book = config("index")["books"][source.removeprefix("book_")]
        entities = {}
        passages = []
        for section, (point, excerpt, _) in sections.items():
            head = point["subject"]
            linked = [head] + [target for _, target in point["links"]]
            for key in linked:
                if key in additions:
                    entities[key] = additions[key]
                else:
                    entities[key] = {**catalogue[key], "aliases": []}
            passages.append(
                {
                    "section": section,
                    "excerpt": excerpt,
                    "summary": point["summary"],
                    "kind": point["kind"],
                    "terms": [entities[head]["name"], *entities[head]["aliases"]],
                    "entities": linked,
                    "relations": [
                        {"subject": head, "predicate": rel, "object": target}
                        for rel, target in point["links"]
                    ],
                }
            )
        yield Article(
            source=source,
            title=f"《{book['name']}》{book['title']}",
            publisher=f"Open RN · {book['publisher']} · {book['year']} · CC BY 4.0",
            url=book["url"],
            entities=list(entities.values()),
            passages=passages,
        )


def install(db, seeds):
    meta = config("index")
    digest = meta["body_sha256"]
    current = []
    for key in meta["books"]:
        source = "book_" + key
        row = db.execute(
            "SELECT id,article FROM revision WHERE source=? AND version=1", (source,)
        ).fetchone()
        if row and Article.model_validate_json(row[1]) == seeds[source]:
            current.append((key, row[0], digest))
    count = db.execute("SELECT count(*) FROM textbook_fts").fetchone()[0]
    if count == sum(b["count"] for b in meta["books"].values()) and {
        tuple(r) for r in db.execute("SELECT * FROM textbook_edition")
    } == set(current):
        return
    db.execute("DELETE FROM textbook_edition")
    db.execute("DELETE FROM textbook_fts")
    db.executemany("INSERT INTO textbook_edition VALUES(?,?,?)", current)
    db.executemany("INSERT INTO textbook_fts VALUES(?,?,?,?,?,?,?)", paragraphs())


# Stable Bookshelf accessions for the nine chapters cited in Chinese answers.
ACCESSIONS = {
    ("openrnas", "ch7basicecg"): 594493,
    ("openrnha", "ch5cardio"): 613064,
    ("openrnns2e", "ch3bloodpressure"): 596728,
    ("openrnns2e", "ch9cardio"): 596723,
    ("openrnmt2e", "ch9cardio"): 607442,
    ("openrnmt2e", "ch10blood"): 607436,
    ("openrnnf2e", "ptviii"): 610832,
    ("openrnnf2e", "ptxv"): 610839,
    ("openrnnhp", "ch17"): 615354,
}


def chapter_url(key, slug, anchor):
    accession = ACCESSIONS.get((key, slug))
    path = f"NBK{accession}" if accession else f"n/{quote(key)}/{quote(slug)}"
    return f"https://www.ncbi.nlm.nih.gov/books/{path}/" + (
        "#" + quote(anchor) if anchor else ""
    )


@lru_cache
def reading_notes():
    # The publication gate on shelf() limits these notes to the pinned edition.
    return {
        (p["book"], p["chapter"], p["seq"]): p["summary"]
        for p in config("points")["points"]
    }


def locator(card):
    if not card["source"].startswith("book_"):
        return {}
    record = extracts().get(card["source"], {}).get(card["section"])
    if (
        not record
        or record[1] != card["excerpt"]
        or record[0]["summary"] != card["summary"]
    ):
        return {}
    p, _, anchor = record
    params = {k: p[k] for k in ("book", "chapter", "seq")}
    return {
        "reading_url": "/ui/books.html?" + urlencode(params),
        "url": chapter_url(p["book"], p["chapter"], anchor),
    }


def shelf_state(db):
    meta = config("index")
    available = list(
        db.execute(
            # The digest authenticates the bundled reading edition. Visibility
            # follows the active QA revision of that same source, including edits.
            "SELECT e.book,r.id FROM textbook_edition e JOIN revision seed ON e.revision=seed.id "
            "JOIN revision r ON r.source=seed.source AND r.state='published' "
            "WHERE e.digest=? ORDER BY e.book,r.id",
            (meta["body_sha256"],),
        )
    )
    keys = {row[0] for row in available}
    books = {k: v for k, v in meta["books"].items() if k in keys}
    shelf = {
        "books": books,
        "count": sum(b["count"] for b in books.values()),
        "chapters": sum(len(b["chapters"]) for b in books.values()),
    }
    state = (meta["body_sha256"], tuple((row[0], row[1]) for row in available))
    return shelf, state


def shelf(db):
    return shelf_state(db)[0]


@lru_cache
def dictionary():
    terms = config("terms")
    pattern = "|".join(
        map(
            re.escape,
            sorted((k for k in terms if not k.isascii()), key=len, reverse=True),
        )
    )
    return re.compile(pattern)


def match_query(query):
    # Only tokens and dictionary entries may reach FTS, never user MATCH syntax.
    aliases = config("terms")
    groups = [aliases[m[0]] for m in dictionary().finditer(query)]
    english = re.findall(r"[a-z0-9]+", dictionary().sub(" ", query).lower())
    if english:
        groups.extend([[w] for w in english])

    def phrase(value):
        return '"' + value.replace('"', '""') + '"'

    return " AND ".join("(" + " OR ".join(map(phrase, g)) + ")" for g in groups[:10])


def search(db, q="", book="", chapter="", seq=None, offset=0, limit=10):
    visible = shelf(db)["books"]
    query = match_query(q)
    if not visible or (book and book not in visible) or (q.strip() and not query):
        return {"total": 0, "items": []}
    values = list(visible)
    clauses = ["book IN (" + ",".join("?" for _ in visible) + ")"]
    for name, value in (("book", book), ("chapter", chapter), ("seq", seq)):
        if value:
            clauses.append(name + "=?")
            values.append(value)
    if query:
        clauses.append("textbook_fts MATCH ?")
        values.append(query)
    sql = " FROM textbook_fts WHERE " + " AND ".join(clauses)
    total = db.execute("SELECT count(*)" + sql, values).fetchone()[0]
    order = "rowid"
    if query:
        # A heading matching the whole search term outranks incidental mentions.
        exact = config("terms").get(q.strip(), [q.strip()])
        order = (
            "lower(heading) IN (" + ",".join("?" for _ in exact) + ") DESC,"
            "bm25(textbook_fts,0,0,0,0,8,0,1),rowid"
        )
        values.extend(word.lower() for word in exact)
    rows = db.execute(
        "SELECT *" + sql + " ORDER BY " + order + " LIMIT ? OFFSET ?",
        [*values, limit, offset],
    )
    items = [
        {
            **dict(row),
            "url": chapter_url(row["book"], row["chapter"], row["anchor"]),
            "summary": reading_notes().get((row["book"], row["chapter"], row["seq"])),
        }
        for row in rows
    ]
    return {"items": items, "total": total}
