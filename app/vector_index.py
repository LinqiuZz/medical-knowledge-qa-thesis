"""Exact cosine search over published passages, keyed by content and encoder."""

import hashlib
import sqlite3
import time
from collections import OrderedDict
from concurrent.futures import ThreadPoolExecutor
from contextlib import closing
from contextvars import copy_context
from functools import lru_cache
from threading import Lock

import numpy as np

from . import embeddings, gateway, store, textbooks

_gen_lock = Lock()
_build_gen = 0

_CACHE_LIMIT = 8
_coverage_cache = OrderedDict()
_coverage_lock = Lock()
_build_epoch = {False: 0, True: 0}


def _bump_gen():
    global _build_gen
    with _gen_lock:
        _build_gen += 1
        return _build_gen


def _current_gen():
    with _gen_lock:
        return _build_gen


def path(reading=False):
    return store.path().with_suffix(
        ".reading-vectors.sqlite3" if reading else ".vectors.sqlite3"
    )


def reading_cards(db):
    available = textbooks.shelf(db)["books"]
    if not available:
        return {}
    return {
        str(r["rowid"]): dict(r)
        for r in db.execute("SELECT rowid,* FROM textbook_fts")
        if r["book"] in available
    }


def text(card):
    if "body" in card:
        return card["heading"] + "\n" + card["body"]
    return "\n".join(
        (
            card["title"],
            card["section"],
            card["summary"],
            " ".join(card["terms"]),
            card["excerpt"],
        )
    )


def key(body):
    namespace = (
        embeddings.base_url(),
        embeddings.model(),
        str(embeddings.dimensions()),
        body,
    )
    return hashlib.sha256("\0".join(namespace).encode()).digest()


def connect(reading=False):
    con = sqlite3.connect(path(reading), timeout=5)
    try:
        con.execute(
            "CREATE TABLE IF NOT EXISTS vectors(hash BLOB PRIMARY KEY, value BLOB NOT NULL)"
        )
    except Exception:
        con.close()
        raise
    return con


def active():
    with store.database() as db:
        return store.snapshot(db)[2]


def _encoder_key():
    return (embeddings.base_url(), embeddings.model(), embeddings.dimensions())


def _file_probe(filename):
    # SQLite keeps its file change counter in header bytes 24..27.  Reading a
    # tiny header probe detects same-size replacements even when a test or
    # deploy preserves the original mtime.
    try:
        with open(filename, "rb") as handle:
            return handle.read(32)[24:32]
    except OSError:
        return None


def _file_identity(reading):
    filename = path(reading)
    try:
        stat = filename.stat()
    except OSError:
        return None
    with _coverage_lock:
        epoch = _build_epoch[reading]
    return (
        str(filename),
        stat.st_dev,
        stat.st_ino,
        stat.st_size,
        stat.st_mtime_ns,
        stat.st_ctime_ns,
        _file_probe(filename),
        epoch,
    )


def _invalidate(reading):
    with _coverage_lock:
        _build_epoch[reading] += 1
        for cache_key in [k for k in _coverage_cache if k[0] == reading]:
            del _coverage_cache[cache_key]


def _cache_key(reading, identity, cards_key, encoder):
    return (reading, identity, encoder, cards_key)


def _cache_get(cache_key):
    with _coverage_lock:
        entry = _coverage_cache.get(cache_key)
        if entry is not None:
            _coverage_cache.move_to_end(cache_key)
        return entry


def _cache_put(cache_key, entry):
    with _coverage_lock:
        _coverage_cache[cache_key] = entry
        _coverage_cache.move_to_end(cache_key)
        while len(_coverage_cache) > _CACHE_LIMIT:
            _coverage_cache.popitem(last=False)


def _result(indexed, total, encoder):
    return {
        "enabled": embeddings.enabled(),
        "model": encoder[1],
        "dimensions": encoder[2],
        "indexed": indexed,
        "total": total,
    }


def _unavailable(total, encoder):
    return {
        "enabled": embeddings.enabled(),
        "model": encoder[1],
        "dimensions": encoder[2],
        "total": total,
        "indexed": 0,
        "status": "unavailable",
    }


def _measure(cards, reading, identity, cards_key, encoder):
    cache_key = _cache_key(reading, identity, cards_key, encoder)
    cached = _cache_get(cache_key)
    if cached is not None:
        return cached
    try:
        with closing(connect(reading)) as con:
            # Both reads must see the same committed index generation.
            if not con.in_transaction:
                con.execute("BEGIN")
            available = {
                row[0]
                for row in con.execute(
                    "SELECT hash FROM vectors WHERE length(value)=?",
                    (encoder[2] * 4,),
                )
            }
            stored = con.execute("SELECT count(*) FROM vectors").fetchone()[0]
            con.rollback()
    except (sqlite3.Error, OSError):
        return None
    indexed = sum(key(text(card)) in available for card in cards.values())
    entry = (indexed, len(cards), stored)
    # Only remember results whose file identity stayed unchanged throughout
    # the read; a concurrent build or replacement forces a fresh verification.
    if _file_identity(reading) == identity:
        _cache_put(cache_key, entry)
    return entry


def coverage(cards, reading=False):
    encoder = _encoder_key()
    identity = _file_identity(reading)
    if identity is None:
        return _result(0, len(cards), encoder)
    entry = _measure(cards, reading, identity, ("cards", tuple(cards)), encoder)
    if entry is None:
        return _unavailable(len(cards), encoder)
    return _result(entry[0], entry[1], encoder)


def reading_coverage(db, shelf, state=None):
    """Coverage for the visible reading corpus without loading every body.

    With no reading index the shelf totals already answer the catalogue; when
    the index exists its coverage is cached against the visible edition
    revisions, the index file identity and the encoder configuration."""
    encoder = _encoder_key()
    if state is None:
        state = tuple(sorted(shelf.get("books", {})))
    total_hint = shelf.get("count", 0)
    identity = _file_identity(True)
    if identity is None:
        return _result(0, total_hint, encoder)
    cards_key = ("shelf", state, total_hint)
    cached = _cache_get(_cache_key(True, identity, cards_key, encoder))
    if cached is not None:
        return _result(cached[0], cached[1], encoder)
    cards = reading_cards(db)
    entry = _measure(cards, True, identity, cards_key, encoder)
    if entry is None:
        return _unavailable(total_hint, encoder)
    return _result(entry[0], entry[1], encoder)


def availability(cards=None):
    """Explicit vector-index availability for the current publication cards.

    Status is one of ready, partial, stale, not_indexed, disabled, empty or
    unavailable.  After an interrupted build ``coverage`` stops short of the
    current card set; callers must surface ``partial``/``stale`` rather than
    treating the old vectors as matches for the new publication."""
    if cards is None:
        cards = active()
    encoder = _encoder_key()
    identity = _file_identity(False)
    if identity is None:
        entry = (0, len(cards), 0)
    else:
        entry = _measure(cards, False, identity, ("cards", tuple(cards)), encoder)
        if entry is None:
            return {**_unavailable(len(cards), encoder), "status": "unavailable"}
    info = _result(entry[0], entry[1], encoder)
    if not embeddings.enabled():
        state = "disabled"
    elif not cards:
        state = "empty"
    elif info["indexed"] == info["total"]:
        state = "ready"
    elif info["indexed"]:
        state = "partial"
    else:
        state = "stale" if entry[2] else "not_indexed"
    return {**info, "status": state}


def _stored_vector_count(reading=False):
    filename = path(reading)
    if not filename.exists():
        return 0
    try:
        with closing(sqlite3.connect(filename, timeout=2)) as con:
            return con.execute("SELECT count(*) FROM vectors").fetchone()[0]
    except sqlite3.Error:
        return 0


def _batch(batch, reading):
    for attempt in range(gateway.INDEX_RETRIES + 1):
        try:
            texts = list(batch.values())
            with gateway.index_attempt(attempt):
                values = (
                    embeddings.reading_batch(texts)
                    if reading
                    else embeddings.embed_texts(texts)
                )
            rows = []
            for k, v in zip(batch, values, strict=True):
                vec = embeddings.unit(v)
                if vec is None or vec.size != embeddings.dimensions():
                    raise embeddings.EmbeddingError("invalid_vector")
                rows.append((k, vec.astype("<f4").tobytes()))
            return rows
        except embeddings.EmbeddingError as exc:
            response = getattr(exc.__cause__, "response", None)
            if (
                response is not None
                and response.status_code in (400, 413, 422)
                and len(batch) > 1
            ):
                items = list(batch.items())
                mid = len(items) // 2
                return _batch(dict(items[:mid]), reading) + _batch(
                    dict(items[mid:]), reading
                )
            if attempt == gateway.INDEX_RETRIES or (
                response is not None and response.status_code not in gateway.TRANSIENT
            ):
                raise
            time.sleep(2**attempt)


def build(progress=None, reading=False, workers=1):
    if not embeddings.enabled():
        return
    if reading:
        with store.database() as db:
            cards = reading_cards(db)
    else:
        cards = active()
    bodies = {key(body): body for body in map(text, cards.values())}
    _bump_gen()
    _invalidate(reading)
    try:
        with closing(connect(reading)) as con:
            dim_bytes = embeddings.dimensions() * 4
            known = {
                r[0]
                for r in con.execute(
                    "SELECT hash FROM vectors WHERE length(value)=?",
                    (dim_bytes,),
                )
            }
            missing = [k for k in bodies if k not in known]
            size = 64 if reading else embeddings.BATCH_SIZE
            with ThreadPoolExecutor(max_workers=workers) as pool:
                for start in range(0, len(missing), size * workers):
                    futures = []
                    for offset in range(
                        start, min(start + size * workers, len(missing)), size
                    ):
                        batch = {
                            k: bodies[k] for k in missing[offset : offset + size]
                        }
                        futures.append(pool.submit(copy_context().run, _batch, batch, reading))
                    for idx, future in enumerate(futures):
                        rows = future.result()
                        with con:
                            con.executemany(
                                "INSERT OR REPLACE INTO vectors VALUES(?,?)", rows
                            )
                        if progress:
                            progress(start + idx * size + len(rows), len(missing))
            # Only currently published content is searchable, even during an update.
            with con:
                con.execute("DELETE FROM vectors WHERE length(value)!=?", (dim_bytes,))
                con.executemany(
                    "DELETE FROM vectors WHERE hash=?",
                    ((k,) for k in known - bodies.keys()),
                )
    finally:
        _bump_gen()
        _invalidate(reading)
        _matrix.cache_clear()


@lru_cache(maxsize=2)
def _matrix(filename, stamp, size, gen, items):
    with closing(sqlite3.connect(filename, timeout=2)) as con:
        data = dict(con.execute("SELECT hash,value FROM vectors"))
    ids = []
    values = []
    for pid, k in items:
        raw = data.get(k)
        if raw is None or len(raw) != embeddings.dimensions() * 4:
            continue
        value = np.frombuffer(raw, dtype="<f4")
        if not np.isfinite(value).all() or not np.isclose(
            np.linalg.norm(value), 1, atol=1e-4
        ):
            continue
        ids.append(pid)
        values.append(value)
    return ids, np.asarray(values, dtype="<f4")


def search(question, cards, limit, reading=False):
    info = {"model": embeddings.model(), "total": len(cards), "indexed": 0}
    if not embeddings.enabled():
        return [], {**info, "status": "disabled"}
    if not cards:
        return [], {**info, "status": "empty"}
    filename = path(reading)
    if not filename.exists():
        return [], {**info, "status": "not_indexed"}
    try:
        items = tuple((pid, key(text(card))) for pid, card in cards.items())
        gen = _current_gen()
        stat = filename.stat()
        ids, matrix = _matrix(filename, stat.st_mtime_ns, stat.st_size, gen, items)
        info["indexed"] = len(ids)
        if not ids:
            state = "stale" if _stored_vector_count(reading) else "not_indexed"
            return [], {**info, "status": state}
        vec = embeddings.unit(embeddings.embed_texts([question])[0])
        if vec is None or vec.size != matrix.shape[1]:
            raise embeddings.EmbeddingError("invalid_query")
        scores = matrix @ vec.astype("<f4")
        hits = [ids[i] for i in np.argsort(-scores, kind="stable")[:limit]]
        return hits, {
            **info,
            "status": "ready" if len(ids) == len(cards) else "partial",
            "candidates": len(hits),
        }
    except (OSError, sqlite3.Error, embeddings.EmbeddingError, ValueError):
        return [], {**info, "status": "unavailable"}


def reading_search(question, book="", chapter="", offset=0, limit=10):
    """Rank reading material separately from the reviewed QA evidence."""
    with store.database() as db:
        cards = reading_cards(db)
        scoped = {
            k: row
            for k, row in cards.items()
            if (not book or row["book"] == book)
            and (not chapter or row["chapter"] == chapter)
        }
        revisions = store.active_ids(db)
    hits, meta = (
        search(question, scoped, 40, reading=True)
        if scoped
        else ([], {"status": "empty"})
    )
    with store.database() as db:
        if revisions != store.active_ids(db):
            hits = []
            meta = {"status": "updated"}
        if not hits:
            return {
                **textbooks.search(db, question, book, chapter, None, offset, limit),
                "vectors": meta,
            }
    items = []
    for pid in hits[offset : offset + limit]:
        row = scoped[pid].copy()
        row.pop("rowid")
        row["url"] = textbooks.chapter_url(row["book"], row["chapter"], row["anchor"])
        row["summary"] = textbooks.reading_notes().get(
            (row["book"], row["chapter"], row["seq"])
        )
        items.append(row)
    return {"items": items, "total": len(hits), "vectors": meta}


if __name__ == "__main__":
    for reading in [False, True]:
        build(
            lambda done, total: print(f"{done}/{total}", flush=True),
            reading=reading,
            workers=4 if reading else 1,
        )
        with store.database() as db:
            cards = reading_cards(db) if reading else store.snapshot(db)[2]
        print(coverage(cards, reading), flush=True)
