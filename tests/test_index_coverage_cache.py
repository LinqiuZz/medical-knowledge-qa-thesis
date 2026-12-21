"""Regression tests for issues #80 and #81 (index coverage caching).

The tests replace every model call with local synthetic embeddings and use
temporary SQLite databases only.
"""

import os
import sqlite3
import threading
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app import embeddings, lingshu, observability, store, textbooks, vector_index
from app.graph import GraphUnavailable
from app.main import create_app
from app.models import Article

ORIG_KEY = vector_index.key
ORIG_TEXT = vector_index.text
ORIG_READING_CARDS = vector_index.reading_cards


def card(number):
    return {
        "id": f"item.{number}",
        "title": f"标题 {number}",
        "section": f"章节 {number}",
        "summary": f"摘要 {number}",
        "terms": [f"术语 {number}"],
        "excerpt": f"摘录 {number}",
    }


def hashes_for(cards, subset=None):
    values = list(cards.values())
    if subset is not None:
        values = values[subset]
    return [ORIG_KEY(ORIG_TEXT(value)) for value in values]


def write_vectors(filename, hashes, dimensions):
    filename = Path(filename)
    if filename.exists():
        filename.unlink()
    con = sqlite3.connect(filename)
    try:
        con.execute(
            "CREATE TABLE vectors(hash BLOB PRIMARY KEY, value BLOB NOT NULL)"
        )
        con.executemany(
            "INSERT INTO vectors VALUES(?,?)",
            ((digest, b"\x00" * (dimensions * 4)) for digest in hashes),
        )
        con.commit()
    finally:
        con.close()


def replace_vectors(filename, hashes, dimensions):
    con = sqlite3.connect(filename)
    try:
        con.execute(
            "CREATE TABLE IF NOT EXISTS vectors(hash BLOB PRIMARY KEY, value BLOB NOT NULL)"
        )
        with con:
            con.execute("DELETE FROM vectors")
            con.executemany(
                "INSERT INTO vectors VALUES(?,?)",
                ((digest, b"\x00" * (dimensions * 4)) for digest in hashes),
            )
    finally:
        con.close()


def direct_availability(cards, reading=False):
    """Recompute coverage straight from the index file, bypassing the cache."""
    filename = vector_index.path(reading)
    dimensions = embeddings.dimensions()
    total = len(cards)
    if not filename.exists():
        indexed = stored = 0
        unavailable = False
    else:
        try:
            con = sqlite3.connect(filename, timeout=2)
            try:
                available = {
                    row[0]
                    for row in con.execute(
                        "SELECT hash FROM vectors WHERE length(value)=?",
                        (dimensions * 4,),
                    )
                }
                stored = con.execute("SELECT count(*) FROM vectors").fetchone()[0]
            finally:
                con.close()
        except sqlite3.Error:
            indexed = stored = 0
            unavailable = True
        else:
            indexed = sum(
                ORIG_KEY(ORIG_TEXT(value)) in available for value in cards.values()
            )
            unavailable = False
    if unavailable:
        return {
            "indexed": 0,
            "total": total,
            "stored": 0,
            "status": "unavailable",
        }
    if not embeddings.enabled():
        status = "disabled"
    elif not cards:
        status = "empty"
    elif indexed == total:
        status = "ready"
    elif indexed:
        status = "partial"
    else:
        status = "stale" if stored else "not_indexed"
    return {"indexed": indexed, "total": total, "stored": stored, "status": status}


def assert_availability_matches_direct(cards, reading=False):
    actual = vector_index.availability(cards)
    expected = direct_availability(cards, reading)
    assert actual["indexed"] == expected["indexed"]
    assert actual["total"] == expected["total"]
    assert actual["status"] == expected["status"]
    return actual


def assert_reading_matches_direct(response):
    with store.database() as db:
        shelf, _state = textbooks.shelf_state(db)
        cards = ORIG_READING_CARDS(db)
    expected = direct_availability(cards, reading=True)
    vectors = response["vectors"]
    assert response["count"] == shelf["count"] == len(cards)
    assert vectors["total"] == expected["total"]
    assert vectors["indexed"] == expected["indexed"]
    if expected["status"] == "unavailable":
        assert vectors["status"] == "unavailable"


def counted(monkeypatch):
    counts = {"key": 0, "connect": 0, "reading_cards": 0}

    def key(body):
        counts["key"] += 1
        return ORIG_KEY(body)

    def connect(reading=False):
        counts["connect"] += 1
        _orig = connect.original
        return _orig(reading)

    connect.original = vector_index.connect

    def reading_cards(db):
        counts["reading_cards"] += 1
        return ORIG_READING_CARDS(db)

    monkeypatch.setattr(vector_index, "key", key)
    monkeypatch.setattr(vector_index, "connect", connect)
    monkeypatch.setattr(vector_index, "reading_cards", reading_cards)
    return counts


def reset(counts):
    for name in counts:
        counts[name] = 0


def sample_article(source, tag, version="v1", passages=2):
    first = f"CACHE_{tag}_A"
    second = f"CACHE_{tag}_B"
    return Article.model_validate(
        {
            "source": source,
            "title": f"缓存测试 {tag} {version}",
            "publisher": "缓存测试出版社",
            "url": f"https://example.org/cache/{source}#{version}",
            "entities": [
                {"id": first, "name": f"缓存甲{tag}", "kind": "结构"},
                {"id": second, "name": f"缓存乙{tag}", "kind": "结构"},
            ],
            "passages": [
                {
                    "section": f"第{n}章 第{n}节",
                    "excerpt": f"缓存甲与缓存乙相连。{version} {tag} {n}",
                    "summary": f"缓存摘要 {version} {tag} {n}",
                    "terms": [f"缓存甲{tag}", f"缓存乙{tag}"],
                    "entities": [first, second],
                    "relations": [
                        {"subject": first, "predicate": "连接", "object": second}
                    ],
                    "kind": "definition",
                }
                for n in range(1, passages + 1)
            ],
        }
    )


@pytest.fixture
def kb(tmp_path, monkeypatch):
    monkeypatch.setenv("ECG_DB", str(tmp_path / "kb.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    monkeypatch.setenv("WEMM_API_KEY", "test")
    monkeypatch.setenv("WEMM_DIMENSIONS", "2")
    monkeypatch.delenv("WEMM_BASE_URL", raising=False)
    monkeypatch.delenv("WEMM_EMBEDDING_MODEL", raising=False)
    monkeypatch.delenv("NEO4J_URI", raising=False)
    store.init()
    return tmp_path


@pytest.fixture
def catalog_client(tmp_path, monkeypatch):
    monkeypatch.setenv("ECG_DB", str(tmp_path / "textbooks.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "textbooks")
    monkeypatch.setenv("WEMM_API_KEY", "")
    monkeypatch.setenv("WEMM_DIMENSIONS", "4")
    for name in (
        "WEMM_BASE_URL",
        "WEMM_EMBEDDING_MODEL",
        "NEO4J_URI",
        "JEV_API_KEY",
        "TYPESAFE_API_KEY",
        "LINGSHU_API_KEY",
        "QWEN_RERANK_API_KEY",
    ):
        monkeypatch.delenv(name, raising=False)
    with TestClient(create_app()) as client:
        yield client


def test_health_reuses_cached_coverage_but_keeps_live_status(tmp_path, monkeypatch):
    monkeypatch.setenv("ECG_DB", str(tmp_path / "health.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    monkeypatch.setenv("WEMM_API_KEY", "")
    monkeypatch.setenv("WEMM_DIMENSIONS", "4")
    for name in (
        "WEMM_BASE_URL",
        "WEMM_EMBEDDING_MODEL",
        "NEO4J_URI",
        "JEV_API_KEY",
        "TYPESAFE_API_KEY",
        "LINGSHU_API_KEY",
        "QWEN_RERANK_API_KEY",
    ):
        monkeypatch.delenv(name, raising=False)
    with TestClient(create_app()) as client:
        with store.database() as db:
            cards = dict(store.snapshot(db)[2])
        assert cards
        counts = counted(monkeypatch)
        first = client.get("/health").raise_for_status().json()
        vectors = first["models"]["vectors"]
        assert set(vectors) == {
            "enabled",
            "model",
            "dimensions",
            "indexed",
            "total",
            "status",
        }
        assert (vectors["indexed"], vectors["total"], vectors["status"]) == (
            0,
            len(cards),
            "disabled",
        )
        assert counts == {"key": 0, "connect": 0, "reading_cards": 0}

        write_vectors(
            vector_index.path(),
            hashes_for(cards),
            4,
        )
        warm = client.get("/health").raise_for_status().json()
        assert warm["models"]["vectors"]["indexed"] == len(cards)
        assert counts["connect"] == 1
        assert counts["key"] == len(cards)
        reset(counts)

        responses = [client.get("/health").raise_for_status().json() for _ in range(3)]
        assert counts == {"key": 0, "connect": 0, "reading_cards": 0}
        for item in responses:
            vectors = item["models"]["vectors"]
            assert vectors["indexed"] == vectors["total"] == len(cards)
            assert vectors["status"] == "disabled" and vectors["enabled"] is False
            assert vectors["model"] == embeddings.model()
            assert vectors["dimensions"] == 4
            assert set(item["textbooks"]) == {"books", "chapters", "paragraphs"}

        # Enabling the model flips availability without another index scan.
        monkeypatch.setenv("WEMM_API_KEY", "test")
        enabled = client.get("/health").raise_for_status().json()
        assert enabled["models"]["vectors"]["status"] == "ready"
        assert enabled["models"]["vectors"]["enabled"] is True
        assert counts == {"key": 0, "connect": 0, "reading_cards": 0}

        # The health response itself is never cached: graph/model state stays live.
        monkeypatch.setattr(lingshu, "enabled", lambda: True)
        monkeypatch.setattr(observability, "status", lambda: "configured")
        graph = client.app.state.graph

        def unavailable(*_args, **_kwargs):
            raise GraphUnavailable("offline")

        monkeypatch.setattr(graph, "retrieve", unavailable)
        live = client.get("/health").raise_for_status().json()
        assert live["neo4j"] == "unavailable"
        assert live["models"]["lingshu"] is True
        assert live["models"]["langfuse"] == "configured"
        assert live["models"]["vectors"]["status"] == "ready"
        assert counts == {"key": 0, "connect": 0, "reading_cards": 0}


def test_coverage_states_and_invalidation(tmp_path, monkeypatch):
    monkeypatch.setenv("ECG_DB", str(tmp_path / "states.sqlite3"))
    monkeypatch.setenv("WEMM_DIMENSIONS", "3")
    monkeypatch.delenv("WEMM_BASE_URL", raising=False)
    monkeypatch.delenv("WEMM_EMBEDDING_MODEL", raising=False)
    cards = {f"p.{n}": card(n) for n in range(4)}
    filename = vector_index.path()
    monkeypatch.delenv("WEMM_API_KEY", raising=False)
    disabled = vector_index.availability(cards)
    assert disabled["status"] == "disabled" and disabled["enabled"] is False
    plain = vector_index.coverage(cards)
    assert set(plain) == {"enabled", "model", "dimensions", "indexed", "total"}
    assert plain["indexed"] == 0 and plain["total"] == 4

    monkeypatch.setenv("WEMM_API_KEY", "test")
    assert_availability_matches_direct(cards)
    assert vector_index.availability(cards)["status"] == "not_indexed"
    assert vector_index.availability({})["status"] == "empty"

    replace_vectors(filename, hashes_for(cards, slice(0, 2)), 3)
    partial = assert_availability_matches_direct(cards)
    assert partial["status"] == "partial" and partial["indexed"] == 2

    replace_vectors(filename, hashes_for(cards), 3)
    ready = assert_availability_matches_direct(cards)
    assert ready["status"] == "ready" and ready["indexed"] == 4

    changed = {f"q.{n}": card(100 + n) for n in range(4)}
    stale = assert_availability_matches_direct(changed)
    assert stale["status"] == "stale" and stale["indexed"] == 0

    filename.write_bytes(b"this is not a sqlite index")
    corrupt = assert_availability_matches_direct(changed)
    assert corrupt["status"] == "unavailable"
    assert vector_index.coverage(changed)["status"] == "unavailable"
    assert vector_index.availability(changed)["status"] == "unavailable"

    filename.unlink()
    deleted = assert_availability_matches_direct(changed)
    assert deleted["status"] == "not_indexed" and deleted["indexed"] == 0

    replace_vectors(filename, hashes_for(changed), 3)
    assert vector_index.availability(changed)["status"] == "ready"
    monkeypatch.delenv("WEMM_API_KEY")
    assert vector_index.availability(changed)["status"] == "disabled"
    monkeypatch.setenv("WEMM_API_KEY", "test")
    assert vector_index.availability(changed)["status"] == "ready"


def test_index_cache_invalidates_on_publication_build_replace_delete_and_config(
    kb, monkeypatch
):
    def embed(texts):
        return [[1.0, 0.0] for _ in texts]

    monkeypatch.setattr(embeddings, "embed_texts", embed)
    vector_index.build()
    cards = vector_index.active()
    assert assert_availability_matches_direct(cards)["status"] == "ready"

    article = sample_article("cache_src_a", "a", "v1", 2)
    with store.database(True) as db:
        rid = store.create(db, article, None, "editor")
        store.publish(db, rid, "reviewer")
    cards2 = vector_index.active()
    assert len(cards2) == len(cards) + 2
    pending = assert_availability_matches_direct(cards2)
    assert pending["status"] == "partial" and pending["indexed"] == len(cards)

    # Interrupted/partial build must invalidate the previous ready cache entry.
    monkeypatch.setattr(embeddings, "BATCH_SIZE", 1)
    calls = {"n": 0}

    def flaky(texts):
        calls["n"] += 1
        if calls["n"] > 1:
            raise embeddings.EmbeddingError("interrupted")
        return [[1.0, 0.0] for _ in texts]

    monkeypatch.setattr(embeddings, "embed_texts", flaky)
    monkeypatch.setattr(vector_index.time, "sleep", lambda _: None)
    with pytest.raises(embeddings.EmbeddingError):
        vector_index.build()
    interrupted = assert_availability_matches_direct(cards2)
    assert interrupted["status"] == "partial"
    assert interrupted["indexed"] == len(cards) + 1

    monkeypatch.setattr(embeddings, "BATCH_SIZE", 16)
    monkeypatch.setattr(embeddings, "embed_texts", embed)
    vector_index.build()
    assert assert_availability_matches_direct(cards2)["status"] == "ready"

    with store.database(True) as db:
        store.retire(db, rid, "reviewer")
    withdrawn_cards = vector_index.active()
    withdrawn = assert_availability_matches_direct(withdrawn_cards)
    assert withdrawn["status"] == "ready"
    assert all(
        item["source"] != "cache_src_a" for item in withdrawn_cards.values()
    )

    with store.database(True) as db:
        store.reinstate(db, rid, "operator")
    reinstated_cards = vector_index.active()
    assert len(reinstated_cards) == len(cards2)
    reinstated = assert_availability_matches_direct(reinstated_cards)
    assert reinstated["status"] == "ready"

    # Replace the index at the same path while preserving mtime: the cache must
    # still notice via size/inode/ctime/header probe and rebuild its result.
    index_path = vector_index.path()
    original_stat = index_path.stat()
    replacement = kb / "replacement.sqlite3"
    write_vectors(
        replacement,
        [ORIG_KEY(f"unrelated-{n}") for n in range(len(reinstated_cards))],
        2,
    )
    os.utime(
        replacement,
        ns=(original_stat.st_atime_ns, original_stat.st_mtime_ns),
    )
    os.replace(replacement, index_path)
    replaced = assert_availability_matches_direct(reinstated_cards)
    assert replaced["status"] == "stale" and replaced["indexed"] == 0

    index_path.unlink()
    deleted = assert_availability_matches_direct(reinstated_cards)
    assert deleted["status"] == "not_indexed" and deleted["indexed"] == 0

    vector_index.build()
    assert vector_index.availability()["status"] == "ready"

    # Switching the database path switches the index path too.
    original_db = store.path()
    monkeypatch.setenv("ECG_DB", str(kb / "other.sqlite3"))
    moved = assert_availability_matches_direct(reinstated_cards)
    assert moved["status"] == "not_indexed" and moved["indexed"] == 0
    monkeypatch.setenv("ECG_DB", str(original_db))
    restored = assert_availability_matches_direct(reinstated_cards)
    assert restored["status"] == "ready"

    # Encoder base_url/model/dimensions are part of the cache identity.
    for name, value, restore in (
        ("WEMM_EMBEDDING_MODEL", "other-model", None),
        ("WEMM_BASE_URL", "https://other.example/v1", None),
        ("WEMM_DIMENSIONS", "3", "2"),
    ):
        monkeypatch.setenv(name, value)
        switched = assert_availability_matches_direct(reinstated_cards)
        assert switched["indexed"] == 0
        assert switched["total"] == len(reinstated_cards)
        if restore is None:
            monkeypatch.delenv(name, raising=False)
        else:
            monkeypatch.setenv(name, restore)
        back = assert_availability_matches_direct(reinstated_cards)
        assert back["status"] == "ready"


def test_concurrent_reads_do_not_mix_index_versions(tmp_path, monkeypatch):
    monkeypatch.setenv("ECG_DB", str(tmp_path / "concurrent.sqlite3"))
    monkeypatch.setenv("WEMM_API_KEY", "test")
    monkeypatch.setenv("WEMM_DIMENSIONS", "2")
    monkeypatch.delenv("WEMM_BASE_URL", raising=False)
    monkeypatch.delenv("WEMM_EMBEDDING_MODEL", raising=False)
    cards = {f"k.{n}": card(n) for n in range(4)}
    hashes = hashes_for(cards)
    filename = vector_index.path()
    write_vectors(filename, hashes[:1], 2)

    stop = threading.Event()
    errors = []
    seen = set()

    def writer():
        con = sqlite3.connect(filename, timeout=5)
        try:
            for n in range(40):
                rows = hashes if n % 2 else hashes[:1]
                with con:
                    con.execute("DELETE FROM vectors")
                    con.executemany(
                        "INSERT INTO vectors VALUES(?,?)",
                        ((digest, b"\x00" * 8) for digest in rows),
                    )
        finally:
            con.close()
            stop.set()

    def reader():
        while not stop.is_set():
            try:
                info = vector_index.availability(cards)
            except Exception as exc:  # pragma: no cover - surfaced below
                errors.append(exc)
                return
            assert info["total"] == len(cards)
            if info["status"] == "unavailable":
                assert info["indexed"] == 0
            else:
                assert (info["indexed"], info["status"]) in {
                    (1, "partial"),
                    (4, "ready"),
                }, info
            seen.add((info["indexed"], info["status"]))

    threads = [threading.Thread(target=reader) for _ in range(4)]
    for thread in threads:
        thread.start()
    with ThreadPoolExecutor(max_workers=1) as pool:
        pool.submit(writer).result()
    for thread in threads:
        thread.join()
    assert not errors
    assert seen <= {(1, "partial"), (4, "ready"), (0, "unavailable")}

    replace_vectors(filename, hashes, 2)
    final = assert_availability_matches_direct(cards)
    assert final["status"] == "ready" and final["indexed"] == 4


def test_catalog_without_reading_index_skips_full_text(catalog_client, monkeypatch):
    client = catalog_client
    counts = counted(monkeypatch)
    first = client.get("/api/textbooks").raise_for_status().json()
    assert first["chapters"] == 98 and first["count"] == 13575
    assert first["vectors"] == {
        "enabled": False,
        "model": embeddings.model(),
        "dimensions": 4,
        "indexed": 0,
        "total": 13575,
    }
    for _ in range(3):
        assert client.get("/api/textbooks").raise_for_status().json() == first
    assert counts == {"key": 0, "connect": 0, "reading_cards": 0}

    with store.database(True) as db:
        db.execute("DELETE FROM textbook_edition")
    empty = client.get("/api/textbooks").raise_for_status().json()
    assert empty["books"] == {} and empty["chapters"] == 0 and empty["count"] == 0
    assert empty["vectors"]["indexed"] == 0 and empty["vectors"]["total"] == 0
    assert counts == {"key": 0, "connect": 0, "reading_cards": 0}


def test_catalog_caches_reading_coverage_after_warm(catalog_client, monkeypatch):
    client = catalog_client
    with store.database() as db:
        shelf, _state = textbooks.shelf_state(db)
        cards = ORIG_READING_CARDS(db)
    assert len(cards) == shelf["count"] == 13575
    write_vectors(vector_index.path(True), hashes_for(cards), 4)

    counts = counted(monkeypatch)
    warm = client.get("/api/textbooks").raise_for_status().json()
    assert warm["vectors"]["indexed"] == warm["vectors"]["total"] == len(cards)
    assert counts["reading_cards"] == 1
    assert counts["connect"] == 1
    assert counts["key"] == len(cards)
    reset(counts)

    responses = [client.get("/api/textbooks").raise_for_status().json() for _ in range(3)]
    assert counts == {"key": 0, "connect": 0, "reading_cards": 0}
    for response in responses:
        vectors = response["vectors"]
        assert vectors["indexed"] == vectors["total"] == len(cards)
        assert vectors["enabled"] is False and vectors["dimensions"] == 4
        assert (response["chapters"], response["count"]) == (98, 13575)


def test_catalog_revalidates_visibility_revisions_partial_and_deleted_index(
    catalog_client, monkeypatch
):
    client = catalog_client
    with store.database() as db:
        cards = ORIG_READING_CARDS(db)
    write_vectors(vector_index.path(True), hashes_for(cards), 4)
    counts = counted(monkeypatch)
    assert_reading_matches_direct(client.get("/api/textbooks").raise_for_status().json())
    reset(counts)
    client.get("/api/textbooks").raise_for_status()
    assert counts["reading_cards"] == 0

    source, book = "book_openrnha", "openrnha"
    with store.database(True) as db:
        old = store.active(db, source)
        row = db.execute("SELECT article FROM revision WHERE id=?", (old,)).fetchone()
        article = Article.model_validate_json(row[0])
        article.title = "修订版" + article.title
        revised = store.create(db, article, old, "editor")
        store.publish(db, revised, "reviewer")
    reset(counts)
    revised_response = client.get("/api/textbooks").raise_for_status().json()
    assert counts["reading_cards"] == 1
    assert book in revised_response["books"]
    assert_reading_matches_direct(revised_response)
    assert revised_response["vectors"]["indexed"] == 13575

    with store.database(True) as db:
        store.retire(db, revised, "reviewer")
    reset(counts)
    withdrawn = client.get("/api/textbooks").raise_for_status().json()
    assert counts["reading_cards"] == 1
    assert book not in withdrawn["books"]
    assert withdrawn["count"] < 13575
    assert_reading_matches_direct(withdrawn)
    assert withdrawn["vectors"]["indexed"] == withdrawn["vectors"]["total"]
    assert client.get("/api/textbooks/search?book=" + book).json()["total"] == 0

    with store.database(True) as db:
        store.reinstate(db, old, "operator")
    reset(counts)
    restored = client.get("/api/textbooks").raise_for_status().json()
    # The exact earlier visibility state may legitimately hit its cached entry.
    assert counts["reading_cards"] <= 1
    assert book in restored["books"] and restored["count"] == 13575
    assert_reading_matches_direct(restored)
    assert restored["vectors"]["indexed"] == 13575

    with store.database() as db:
        visible = ORIG_READING_CARDS(db)
    missing = ORIG_KEY(ORIG_TEXT(next(iter(visible.values()))))
    con = sqlite3.connect(vector_index.path(True))
    try:
        with con:
            con.execute("DELETE FROM vectors WHERE hash=?", (missing,))
    finally:
        con.close()
    reset(counts)
    partial = client.get("/api/textbooks").raise_for_status().json()
    assert counts["reading_cards"] == 1
    assert_reading_matches_direct(partial)
    assert partial["vectors"]["indexed"] == 13574

    vector_index.path(True).unlink()
    reset(counts)
    gone = client.get("/api/textbooks").raise_for_status().json()
    assert counts["reading_cards"] == 0
    assert gone["vectors"]["indexed"] == 0
    assert gone["vectors"]["total"] == 13575


def test_catalog_partial_build_and_encoder_path_switch(
    catalog_client, tmp_path, monkeypatch
):
    client = catalog_client
    monkeypatch.setenv("WEMM_API_KEY", "test")
    with store.database() as db:
        cards = ORIG_READING_CARDS(db)
    write_vectors(vector_index.path(True), [], 4)

    calls = {"n": 0}

    def flaky(texts):
        calls["n"] += 1
        if calls["n"] > 1:
            raise embeddings.EmbeddingError("interrupted")
        return [[1.0, 0.0, 0.0, 0.0] for _ in texts]

    monkeypatch.setattr(embeddings, "reading_batch", flaky)
    monkeypatch.setattr(vector_index.time, "sleep", lambda _: None)
    with pytest.raises(embeddings.EmbeddingError):
        vector_index.build(reading=True, workers=1)
    assert calls["n"] > 1
    partial = client.get("/api/textbooks").raise_for_status().json()
    assert partial["vectors"]["indexed"] == 64
    assert partial["vectors"]["total"] == len(cards)
    assert_reading_matches_direct(partial)

    monkeypatch.setattr(
        embeddings,
        "reading_batch",
        lambda texts: [[1.0, 0.0, 0.0, 0.0] for _ in texts],
    )
    vector_index.build(reading=True, workers=1)
    full = client.get("/api/textbooks").raise_for_status().json()
    assert full["vectors"]["indexed"] == len(cards)

    monkeypatch.setenv("WEMM_EMBEDDING_MODEL", "another-encoder")
    other = client.get("/api/textbooks").raise_for_status().json()
    assert other["vectors"]["indexed"] == 0
    assert other["vectors"]["total"] == len(cards)
    assert other["vectors"]["model"] == "another-encoder"
    assert_reading_matches_direct(other)
    monkeypatch.delenv("WEMM_EMBEDDING_MODEL", raising=False)
    back = client.get("/api/textbooks").raise_for_status().json()
    assert back["vectors"]["indexed"] == len(cards)

    monkeypatch.setenv("ECG_DB", str(tmp_path / "other.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    store.init()
    switched = client.get("/api/textbooks").raise_for_status().json()
    assert switched["books"] == {} and switched["count"] == 0
    assert switched["vectors"]["indexed"] == 0
    assert switched["vectors"]["total"] == 0


def test_catalog_search_and_pagination_unchanged(catalog_client, monkeypatch):
    client = catalog_client
    page = client.get("/ui/books.html")
    assert page.status_code == 200 and "/ui/app.js" in page.text

    first = (
        client.get("/api/textbooks/search?q=心输出量&limit=1")
        .raise_for_status()
        .json()
    )
    assert first["items"]
    for _ in range(3):
        client.get("/api/textbooks").raise_for_status()
    assert (
        client.get("/api/textbooks/search?q=心输出量&limit=1")
        .raise_for_status()
        .json()
        == first
    )
    second = (
        client.get("/api/textbooks/search?q=心输出量&limit=1&offset=1")
        .raise_for_status()
        .json()
    )
    assert second["items"] != first["items"]
    scoped = (
        client.get("/api/textbooks/search?book=openrnas&chapter=ch7basicecg&limit=5")
        .raise_for_status()
        .json()
    )
    assert scoped["total"] > 0
    assert all(
        item["book"] == "openrnas" and item["chapter"] == "ch7basicecg"
        for item in scoped["items"]
    )

    monkeypatch.setenv("WEMM_API_KEY", "test")
    monkeypatch.setattr(
        embeddings,
        "reading_batch",
        lambda texts: [[1.0, 0.0, 0.0, 0.0] for _ in texts],
    )
    monkeypatch.setattr(
        embeddings, "embed_texts", lambda texts: [[1.0, 0.0, 0.0, 0.0] for _ in texts]
    )
    vector_index.build(reading=True, workers=1)
    semantic = (
        client.get("/api/textbooks/search?q=心脏&semantic=true&limit=5")
        .raise_for_status()
        .json()
    )
    assert len(semantic["items"]) == 5
    assert semantic["vectors"]["status"] == "ready"
    semantic_next = (
        client.get("/api/textbooks/search?q=心脏&semantic=true&limit=5&offset=5")
        .raise_for_status()
        .json()
    )
    assert semantic_next["items"] != semantic["items"]
    filtered = (
        client.get(
            "/api/textbooks/search?q=心脏&semantic=true"
            "&book=openrnas&chapter=ch7basicecg&limit=5"
        )
        .raise_for_status()
        .json()
    )
    assert filtered["total"] > 0
    assert all(
        item["book"] == "openrnas" and item["chapter"] == "ch7basicecg"
        for item in filtered["items"]
    )
    cached = client.get("/api/textbooks").raise_for_status().json()
    assert cached["vectors"]["indexed"] == cached["vectors"]["total"] == 13575