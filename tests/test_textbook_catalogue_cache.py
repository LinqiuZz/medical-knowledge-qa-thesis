"""Regression tests for Issue #81: /api/textbooks reading coverage cache."""

from concurrent.futures import ThreadPoolExecutor
from contextlib import closing
from unittest.mock import patch

from fastapi.testclient import TestClient

from app import embeddings, store, textbooks, vector_index as v
from app.main import create_app
from app.models import Article


def _configure(monkeypatch, path, name="textbooks.sqlite3"):
    monkeypatch.setenv("ECG_DB", str(path / name))
    monkeypatch.setenv("ECG_SEED_PROFILE", "textbooks")
    monkeypatch.setenv("WEMM_API_KEY", "")
    monkeypatch.delenv("NEO4J_URI", raising=False)
    v.clear_coverage_cache()


def _seed(cards):
    value = bytes(4 * embeddings.dimensions())
    with closing(v.connect(True)) as con, con:
        con.executemany(
            "INSERT OR REPLACE INTO vectors VALUES(?,?)",
            ((v.key(v.text(card)), value) for card in cards.values()),
        )


def _matches_direct(client):
    body = client.get("/api/textbooks").raise_for_status().json()
    with store.database() as db:
        expected = v.coverage(v.reading_cards(db), reading=True)
    assert body["vectors"] == expected
    return body


def test_textbook_catalogue_skips_cards_without_reading_index_and_reuses_cache(
    tmp_path, monkeypatch
):
    _configure(monkeypatch, tmp_path)
    with TestClient(create_app()) as client:
        with store.database() as db:
            cards = v.reading_cards(db)
        assert len(cards) == 13575

        # Without a reading index even a cold catalogue call loads no body,
        # builds no dictionary rows, and hashes no card.
        with (
            patch.object(v, "reading_cards", wraps=v.reading_cards) as reads,
            patch.object(v, "key", wraps=v.key) as digest,
        ):
            for _ in range(3):
                body = client.get("/api/textbooks").raise_for_status().json()
                assert len(body["books"]) == 6
                assert (body["chapters"], body["count"]) == (98, 13575)
                assert body["vectors"]["indexed"] == 0
                assert body["vectors"]["total"] == 13575
            assert reads.call_count == 0
            assert digest.call_count == 0

        _seed(cards)
        warm = client.get("/api/textbooks").raise_for_status().json()
        assert warm["vectors"]["indexed"] == warm["vectors"]["total"] == 13575
        with (
            patch.object(v, "reading_cards", wraps=v.reading_cards) as reads,
            patch.object(v, "key", wraps=v.key) as digest,
        ):
            for _ in range(3):
                body = client.get("/api/textbooks").raise_for_status().json()
                assert body["vectors"] == warm["vectors"]
                assert (body["chapters"], body["count"]) == (98, 13575)
            assert reads.call_count == 0
            assert digest.call_count == 0
        assert _matches_direct(client)["vectors"] == warm["vectors"]


def test_textbook_catalogue_coverage_tracks_partial_corrupt_deleted_and_model_changes(
    tmp_path, monkeypatch
):
    _configure(monkeypatch, tmp_path)
    with TestClient(create_app()) as client:
        with store.database() as db:
            cards = v.reading_cards(db)
        ordered = list(cards.items())

        # Partial reading-index build, then an in-place incremental batch.
        _seed(dict(ordered[:7]))
        assert _matches_direct(client)["vectors"]["indexed"] == 7
        _seed(dict(ordered[7:459]))
        assert _matches_direct(client)["vectors"]["indexed"] == 459

        # Removing one stored vector must invalidate the cached statistics.
        with closing(v.connect(True)) as con, con:
            con.execute(
                "DELETE FROM vectors WHERE hash=?", (v.key(v.text(ordered[0][1])),)
            )
        assert _matches_direct(client)["vectors"]["indexed"] == 458

        # Corrupt and then delete the index: same answers as direct recompute.
        target = v.path(True)
        target.write_bytes(b"not a sqlite database")
        unavailable = _matches_direct(client)["vectors"]
        assert unavailable["status"] == "unavailable"
        assert unavailable["indexed"] == 0 and unavailable["total"] == 13575
        target.unlink()
        deleted = _matches_direct(client)["vectors"]
        assert deleted["indexed"] == 0 and deleted["total"] == 13575
        assert "status" not in deleted

        # Rebuild fully, then switch model / dimensions / base URL.
        _seed(cards)
        assert _matches_direct(client)["vectors"]["indexed"] == 13575
        monkeypatch.setenv("WEMM_EMBEDDING_MODEL", "other-embedding-model")
        assert _matches_direct(client)["vectors"]["indexed"] == 0
        monkeypatch.setenv("WEMM_BASE_URL", "https://example.invalid/v1")
        assert _matches_direct(client)["vectors"]["indexed"] == 0
        monkeypatch.delenv("WEMM_EMBEDDING_MODEL")
        monkeypatch.delenv("WEMM_BASE_URL")
        monkeypatch.setenv("WEMM_DIMENSIONS", "2")
        assert _matches_direct(client)["vectors"]["indexed"] == 0
        monkeypatch.delenv("WEMM_DIMENSIONS")
        assert _matches_direct(client)["vectors"]["indexed"] == 13575


def test_textbook_catalogue_coverage_tracks_revisions_retire_republish_and_partial_fts(
    tmp_path, monkeypatch
):
    _configure(monkeypatch, tmp_path)
    with TestClient(create_app()) as client:
        with store.database() as db:
            cards = v.reading_cards(db)
            removed = sum(card["book"] == "openrnas" for card in cards.values())
        _seed(cards)
        body = _matches_direct(client)
        assert body["vectors"]["indexed"] == body["vectors"]["total"] == 13575

        # Publish a revised textbook edition: visibility and totals stay valid.
        with store.database(True) as db:
            old = store.active(db, "book_openrnas")
            row = db.execute(
                "SELECT article FROM revision WHERE id=?", (old,)
            ).fetchone()
            article = Article.model_validate_json(row[0])
            article.title = "修订版" + article.title
            revised = store.create(db, article, old, "editor")
            store.publish(db, revised, "reviewer")
        body = _matches_direct(client)
        assert "openrnas" in body["books"]
        assert body["vectors"]["total"] == 13575

        # Withdrawing the revision removes the book from shelf and coverage.
        with store.database(True) as db:
            store.retire(db, revised, "reviewer")
        body = _matches_direct(client)
        assert "openrnas" not in body["books"] and len(body["books"]) == 5
        assert body["vectors"]["total"] == 13575 - removed
        assert body["vectors"]["indexed"] == 13575 - removed

        # Republishing restores it and must not reuse the old withdrawn state.
        with store.database(True) as db:
            store.reinstate(db, revised, "reviewer")
        body = _matches_direct(client)
        assert "openrnas" in body["books"]
        assert body["vectors"]["indexed"] == body["vectors"]["total"] == 13575

        # A partial textbook_fts rebuild (same shelf metadata, fewer rows)
        # invalidates the cached statistics and matches direct recomputation.
        with store.database(True) as db:
            db.execute("DELETE FROM textbook_fts WHERE book='openrnas'")
        body = _matches_direct(client)
        assert "openrnas" in body["books"]
        assert body["count"] == 13575
        assert body["vectors"]["total"] == 13575 - removed
        assert body["vectors"]["indexed"] == 13575 - removed


def test_textbook_catalogue_cache_is_scoped_by_database_and_handles_empty_shelf(
    tmp_path, monkeypatch
):
    _configure(monkeypatch, tmp_path, "one.sqlite3")
    with TestClient(create_app()) as client:
        with store.database() as db:
            cards = v.reading_cards(db)
        _seed(cards)
        first = client.get("/api/textbooks").raise_for_status().json()
        assert first["vectors"]["indexed"] == 13575

        # A different database has its own shelf, index file and cache entry.
        monkeypatch.setenv("ECG_DB", str(tmp_path / "two.sqlite3"))
        store.init()
        second = client.get("/api/textbooks").raise_for_status().json()
        assert second["vectors"]["indexed"] == 0
        assert second["vectors"]["total"] == 13575

        monkeypatch.setenv("ECG_DB", str(tmp_path / "one.sqlite3"))
        third = client.get("/api/textbooks").raise_for_status().json()
        assert third["vectors"]["indexed"] == 13575

        # Empty shelf keeps its shape and reports zero coverage without error.
        with store.database(True) as db:
            rows = db.execute(
                "SELECT id FROM revision WHERE state='published' "
                "AND source GLOB 'book_*'"
            ).fetchall()
            for (rid,) in rows:
                store.retire(db, rid, "reviewer")
        empty = _matches_direct(client)
        assert empty["books"] == {} and empty["count"] == 0 and empty["chapters"] == 0
        assert empty["vectors"]["indexed"] == 0 and empty["vectors"]["total"] == 0


def test_textbook_catalogue_concurrent_coverage_reads_are_consistent(
    tmp_path, monkeypatch
):
    _configure(monkeypatch, tmp_path)
    with TestClient(create_app()) as client:
        with store.database() as db:
            cards = v.reading_cards(db)
        _seed(cards)
        warm = client.get("/api/textbooks").raise_for_status().json()["vectors"]
        assert warm["indexed"] == warm["total"] == 13575

        def check(_):
            with store.database() as db:
                shelf = textbooks.shelf(db)
                return v.reading_coverage(db, shelf)

        with ThreadPoolExecutor(max_workers=6) as pool:
            results = list(pool.map(check, range(18)))
        assert all(result == warm for result in results)
