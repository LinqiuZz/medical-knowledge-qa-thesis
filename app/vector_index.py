"""Exact cosine search over published passages, keyed by content and encoder."""

import hashlib
import logging
import weakref
import sqlite3
import time
from concurrent.futures import ThreadPoolExecutor
from contextlib import closing
from contextvars import copy_context
from functools import lru_cache
from threading import Lock

import numpy as np

from . import hnsw_index, db_trace, embeddings, gateway, store, textbooks

_gen_lock = Lock()
_build_gen = 0
_coverage_lock = Lock()
_coverage_cache = {}
_COVERAGE_CACHE_MAX = 32
_UNREADABLE = object()


def _bump_gen():
    global _build_gen
    with _gen_lock:
        _build_gen += 1
        gen = _build_gen
    clear_coverage_cache()
    return gen


def _current_gen():
    with _gen_lock:
        return _build_gen


def clear_coverage_cache():
    with _coverage_lock:
        _coverage_cache.clear()


def _path_identity(filename):
    try:
        st = filename.stat()
    except OSError:
        return None
    return (st.st_dev, st.st_ino)


def _publication_token(db_path, active_ids):
    return (
        str(db_path.resolve()),
        _path_identity(db_path),
        tuple(sorted(active_ids)),
    )


def publication_version(db):
    """Stable token for the currently published QA evidence set."""
    return _publication_token(store.path(), store.active_ids(db))


def _wal_fingerprint(filename):
    wal = filename.with_name(filename.name + "-wal")
    try:
        st = wal.stat()
    except OSError:
        return None
    try:
        with wal.open("rb") as fh:
            head = fh.read(32)
            tail_offset = max(0, st.st_size - 4096)
            fh.seek(tail_offset)
            tail = fh.read(4096)
    except OSError:
        return _UNREADABLE
    return (
        st.st_dev,
        st.st_ino,
        st.st_size,
        st.st_mtime_ns,
        hashlib.sha256(head + tail).digest(),
    )


def _index_fingerprint(filename):
    """Fast, stat+header+tail fingerprint without opening a SQLite connection.

    Captures delete, in-place overwrite (even with identical size/mtime/counter),
    incremental batch writes, and WAL changes while remaining ~0.05ms.
    """
    if not filename.exists():
        return None
    try:
        st = filename.stat()
        with filename.open("rb") as fh:
            head = fh.read(100)
            if len(head) < 100 or not head.startswith(b"SQLite format 3\x00"):
                return _UNREADABLE
            tail_offset = max(0, st.st_size - 4096)
            fh.seek(tail_offset)
            tail = fh.read(4096)
    except OSError:
        return _UNREADABLE
    wal = _wal_fingerprint(filename)
    if wal is _UNREADABLE:
        return _UNREADABLE
    return (
        st.st_dev,
        st.st_ino,
        st.st_size,
        st.st_mtime_ns,
        head[24:32],
        head[40:44],
        hashlib.sha256(tail).digest(),
        wal,
    )


def path(reading=False):
    return store.path().with_suffix(
        ".reading-vectors.sqlite3" if reading else ".vectors.sqlite3"
    )


def reading_cards(db, book="", chapter=""):
    available = textbooks.shelf(db)["books"]
    if not available or (book and book not in available):
        return {}
    params = [book] if book else list(available)
    marks = ",".join("?" for _ in params)
    sql = f"SELECT rowid,* FROM textbook_fts WHERE book IN ({marks})"
    if chapter:
        sql += " AND chapter=?"
        params.append(chapter)
    return {str(r["rowid"]): dict(r) for r in db.execute(sql, params)}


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


def _prefix(encoder):
    url, model, dim = encoder
    return f"{url}\0{model}\0{dim}\0".encode()


def _digest(prefix, body):
    return hashlib.sha256(prefix + body.encode()).digest()


def key(body):
    return _digest(_prefix(_encoder_key()), body)


_digest_lock = Lock()
_qa_cache = None


@lru_cache(maxsize=2)
def _reading_items(prefix, rows):
    # FTS rowids can survive edits. Bind both scope and exact text in order.
    db_trace.count("vector_digest_hashes", len(rows))
    return tuple((pid, _digest(prefix, heading + "\n" + body))
                 for pid, heading, body in rows)


def _items(cards, reading, encoder):
    global _qa_cache
    prefix = _prefix(encoder)
    if reading:
        rows = tuple((pid, c["heading"], c["body"]) for pid, c in cards.items())
        return _reading_items(prefix, rows)

    def compute():
        db_trace.count("vector_digest_hashes", len(cards))
        return tuple((pid, _digest(prefix, text(c))) for pid, c in cards.items())

    # Only store.Evidence has the immutable publication snapshot contract.
    # A new publication creates a new instance, even at unchanged row count.
    if not isinstance(cards, store.Evidence):
        return compute()
    with _digest_lock:
        if _qa_cache and _qa_cache[0]() is cards and _qa_cache[1] == prefix:
            return _qa_cache[2]
        items = compute()
        _qa_cache = (weakref.ref(cards), prefix, items)
        return items


def _stable_top(scores, limit):
    n = len(scores)
    if not 0 < limit < n // 4 or n < 512 or not np.isfinite(scores).all():
        return np.argsort(-scores, kind="stable")[:limit]
    cutoff = np.partition(scores, n - limit)[n - limit]
    better = np.flatnonzero(scores > cutoff)
    # Partition does not preserve the original order of boundary ties.
    ties = np.flatnonzero(scores == cutoff)[:limit - len(better)]
    return np.concatenate((better[np.argsort(-scores[better], kind="stable")], ties))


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


def _coverage_cache_key(reading, filename, version, total, fp, encoder_key, gen):
    return (
        bool(reading),
        str(filename.resolve()),
        version,
        total,
        fp,
        encoder_key,
        gen,
    )


def _compute_coverage_stats(cards, reading=False, *, version=None):
    filename = path(reading)
    encoder_key = _encoder_key()
    fp = _index_fingerprint(filename)
    if fp is None:
        return 0, len(cards), 0, True

    gen_before = _current_gen()
    cache_key = None
    if version is not None and fp is not _UNREADABLE:
        cache_key = _coverage_cache_key(
            reading, filename, version, len(cards), fp, encoder_key, gen_before
        )
        with _coverage_lock:
            cached = _coverage_cache.get(cache_key)
        if cached is not None:
            return cached[0], cached[1], cached[2], True

    dim_bytes = encoder_key[2] * 4
    try:
        with closing(connect(reading)) as con:
            available = set()
            stored_count = 0
            for digest, val_len in con.execute(
                "SELECT hash, length(value) FROM vectors"
            ):
                stored_count += 1
                if val_len == dim_bytes:
                    available.add(digest)
    except (sqlite3.Error, OSError):
        return 0, len(cards), 0, False

    prefix = _prefix(encoder_key)
    count = sum(_digest(prefix, text(c)) in available for c in cards.values())
    total = len(cards)
    if (
        cache_key is not None
        and _current_gen() == gen_before
        and _index_fingerprint(filename) == fp
    ):
        with _coverage_lock:
            if len(_coverage_cache) >= _COVERAGE_CACHE_MAX:
                _coverage_cache.clear()
            _coverage_cache[cache_key] = (count, total, stored_count)
    return count, total, stored_count, True


def _coverage_payload(stats):
    count, total, _stored, ok = stats
    if not ok:
        return {
            "enabled": embeddings.enabled(),
            "model": embeddings.model(),
            "dimensions": embeddings.dimensions(),
            "total": total,
            "indexed": 0,
            "status": "unavailable",
        }
    return {
        "enabled": embeddings.enabled(),
        "model": embeddings.model(),
        "dimensions": embeddings.dimensions(),
        "indexed": count,
        "total": total,
    }


def _reading_total(db, books):
    if not books:
        return 0
    marks = ",".join("?" for _ in books)
    return db.execute(
        "SELECT count(*) FROM textbook_fts WHERE book IN (" + marks + ")", books
    ).fetchone()[0]


def _reading_state(db, shelf):
    """(version, total) for visible reading cards from metadata and index shape.

    No paragraph body is selected.  The shape (per-book row count and rowid
    checksum) catches a partial textbook_fts rebuild, while the QA publication
    token and edition rows cover revision visibility and edition changes."""
    books = tuple(sorted(shelf["books"]))
    if books:
        marks = ",".join("?" for _ in books)
        shape = tuple(
            tuple(row)
            for row in db.execute(
                "SELECT book, count(*), coalesce(sum(rowid),0) FROM textbook_fts "
                "WHERE book IN (" + marks + ") GROUP BY book ORDER BY book",
                books,
            )
        )
    else:
        shape = ()
    total = sum(row[1] for row in shape)
    edition = tuple(
        tuple(row)
        for row in db.execute(
            "SELECT book,revision,digest FROM textbook_edition ORDER BY book,revision"
        )
    )
    active = [
        row[0]
        for row in db.execute(
            "SELECT id FROM revision WHERE state='published' AND source GLOB 'book_*'"
        )
    ]
    version = (
        _publication_token(store.path(), active),
        books,
        shelf["count"],
        shelf["chapters"],
        edition,
        shape,
    )
    return version, total


def reading_publication_version(db, shelf=None):
    if shelf is None:
        shelf = textbooks.shelf(db)
    return _reading_state(db, shelf)[0]


def reading_coverage(db, shelf=None, *, version=None):
    """Reading-index coverage without loading paragraph bodies on a cache hit.

    On a miss, or after any reading-index / edition / visibility change, this
    falls back to the same card calculation as coverage(..., reading=True)."""
    if shelf is None:
        shelf = textbooks.shelf(db)
    books = tuple(shelf["books"])
    filename = path(True)
    fp = _index_fingerprint(filename)
    if fp is None:
        total = _reading_total(db, books)
        return _coverage_payload((0, total, 0, True))
    if version is None:
        version, total = _reading_state(db, shelf)
    else:
        total = _reading_total(db, books)
    encoder_key = _encoder_key()
    gen_before = _current_gen()
    if fp is not _UNREADABLE:
        cache_key = _coverage_cache_key(
            True, filename, version, total, fp, encoder_key, gen_before
        )
        with _coverage_lock:
            cached = _coverage_cache.get(cache_key)
        if cached is not None:
            return _coverage_payload((cached[0], cached[1], cached[2], True))
    cards = reading_cards(db)
    return _coverage_payload(
        _compute_coverage_stats(cards, reading=True, version=version)
    )


def coverage(cards, reading=False, *, version=None):
    return _coverage_payload(
        _compute_coverage_stats(cards, reading=reading, version=version)
    )


def availability(cards=None, *, version=None):
    """Explicit vector-index availability for the current publication cards.

    Status is one of ready, partial, stale, not_indexed, disabled, empty or
    unavailable.  After an interrupted build ``coverage`` stops short of the
    current card set; callers must surface ``partial``/``stale`` rather than
    treating the old vectors as matches for the new publication."""
    if cards is None:
        with store.database() as db:
            cards = store.snapshot(db)[2]
            version = publication_version(db)
    count, total, stored_count, ok = _compute_coverage_stats(
        cards, reading=False, version=version
    )
    enabled = embeddings.enabled()
    base = {
        "enabled": enabled,
        "model": embeddings.model(),
        "dimensions": embeddings.dimensions(),
        "indexed": count if ok else 0,
        "total": total,
    }
    if not ok:
        state = "unavailable"
    elif not enabled:
        state = "disabled"
    elif not cards:
        state = "empty"
    elif count == total:
        state = "ready"
    elif count:
        state = "partial"
    else:
        state = "stale" if stored_count else "not_indexed"
    return {**base, "status": state}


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
    prefix = _prefix(_encoder_key())
    bodies = {_digest(prefix, body): body for body in map(text, cards.values())}
    _bump_gen()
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
                        batch = {k: bodies[k] for k in missing[offset : offset + size]}
                        futures.append(pool.submit(copy_context().run, _batch, batch, reading))
                    for idx, future in enumerate(futures):
                        rows = future.result()
                        with con:
                            con.executemany(
                                "INSERT OR REPLACE INTO vectors VALUES(?,?)", rows
                            )
                        _bump_gen()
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
        _matrix.cache_clear()
    if hnsw_index.enabled(reading):
        try:
            prepare_hnsw(reading)
        except Exception as exc:
            logging.getLogger(__name__).warning("HNSW build skipped: %s", type(exc).__name__)


def prepare_hnsw(reading=False):
    if reading:
        with store.database() as db:
            cards = reading_cards(db)
    else:
        cards = active()
    encoder = _encoder_key()
    filename = path(reading)
    stat = filename.stat()
    ids, matrix = _matrix(filename, stat.st_mtime_ns, stat.st_size, _current_gen(),
                          _items(cards, reading, encoder))
    return hnsw_index.publish(filename, encoder, ids, matrix)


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
        encoder = _encoder_key()
        items = _items(cards, reading, encoder)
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
        if encoder != _encoder_key():
            raise embeddings.EmbeddingError("encoder_changed")
        hits = None
        if hnsw_index.enabled(reading):
            hits = hnsw_index.search(filename, encoder, ids, matrix, vec, limit, reading=reading)
            info["backend"] = "hnsw" if hits is not None else "flat_fallback"
        if hits is None:
            scores = matrix @ vec.astype("<f4")
            hits = [ids[i] for i in _stable_top(scores, limit)]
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
        # The pinned edition already has chapter counts. Preserve the public
        # vector metadata without constructing cards that cannot be scored.
        enabled = embeddings.enabled()
        if not enabled or not path(reading=True).exists():
            total = sum(
                part["count"]
                for bid, entry in textbooks.shelf(db)["books"].items()
                if not book or bid == book
                for cid, part in entry["chapters"].items()
                if not chapter or cid == chapter
            )
            meta = {"status": "empty"}
            if total:
                meta = {
                    "model": embeddings.model(),
                    "total": total,
                    "indexed": 0,
                    "status": "not_indexed" if enabled else "disabled",
                }
            return {
                **textbooks.search(db, question, book, chapter, None, offset, limit),
                "vectors": meta,
            }
        scoped = reading_cards(db, book, chapter)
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
