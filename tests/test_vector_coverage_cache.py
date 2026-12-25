"""Regression tests for Issue #80: caching /health QA vector coverage safely."""

from concurrent.futures import ThreadPoolExecutor
from contextlib import closing
import os
import shutil
import sqlite3
from unittest.mock import patch

from fastapi.testclient import TestClient

from app import embeddings, store, vector_index as v
from app.graph import GraphUnavailable
from app.main import create_app


def _seed_vectors(cards, *, dim=None, corrupt_hashes=False):
    dim = dim or embeddings.dimensions()
    rows = []
    for idx, card in enumerate(cards.values()):
        digest = (
            f"stale-{idx}".encode("utf-8").ljust(32, b"\0")[:32]
            if corrupt_hashes
            else v.key(v.text(card))
        )
        rows.append((digest, bytes(dim * 4)))
    with closing(v.connect()) as con, con:
        con.executemany("INSERT OR REPLACE INTO vectors VALUES(?,?)", rows)


def test_health_reuses_qa_vector_coverage_without_rereading_or_rehashing(
    tmp_path, monkeypatch
):
    monkeypatch.setenv("ECG_DB", str(tmp_path / "qa.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    monkeypatch.setenv("WEMM_API_KEY", "")
    monkeypatch.delenv("NEO4J_URI", raising=False)
    v.clear_coverage_cache()

    with TestClient(create_app()) as client:
        monkeypatch.setenv("WEMM_API_KEY", "test-key")
        with store.database() as db:
            cards = store.snapshot(db)[2]

        # 1) Without vector file: not_indexed, zero connect/key calls.
        warm = client.get("/health").raise_for_status().json()["models"]["vectors"]
        assert warm["status"] == "not_indexed"
        assert warm["indexed"] == 0 and warm["total"] == len(cards)
        with (
            patch.object(v, "key", wraps=v.key) as digest,
            patch.object(v, "connect", wraps=v.connect) as reads,
        ):
            for _ in range(3):
                body = client.get("/health").raise_for_status().json()
                assert body["models"]["vectors"]["status"] == "not_indexed"
            assert reads.call_count == 0
            assert digest.call_count == 0

        # 2) With full vector file: warm once, then 3 GETs perform 0 connects and 0 hashes.
        _seed_vectors(cards)
        warm = client.get("/health").raise_for_status().json()["models"]["vectors"]
        assert warm["status"] == "ready"
        assert warm["indexed"] == len(cards) and warm["total"] == len(cards)
        with (
            patch.object(v, "key", wraps=v.key) as digest,
            patch.object(v, "connect", wraps=v.connect) as reads,
        ):
            for _ in range(3):
                body = client.get("/health").raise_for_status().json()
                assert body["models"]["vectors"]["status"] == "ready"
                assert body["models"]["vectors"]["indexed"] == len(cards)
            assert reads.call_count == 0
            assert digest.call_count == 0


def test_health_coverage_invalidates_on_incremental_replace_delete_and_corrupt(
    tmp_path, monkeypatch
):
    monkeypatch.setenv("ECG_DB", str(tmp_path / "qa.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    monkeypatch.setenv("WEMM_API_KEY", "")
    monkeypatch.delenv("NEO4J_URI", raising=False)
    v.clear_coverage_cache()

    with TestClient(create_app()) as client:
        monkeypatch.setenv("WEMM_API_KEY", "test-key")
        with store.database() as db:
            cards = store.snapshot(db)[2]
        items = list(cards.items())
        assert len(items) >= 3

        # Partial incremental write.
        _seed_vectors(dict(items[:1]))
        vec = client.get("/health").raise_for_status().json()["models"]["vectors"]
        assert vec["status"] == "partial" and vec["indexed"] == 1

        # Second incremental batch to same file.
        _seed_vectors(dict(items[1:]))
        vec = client.get("/health").raise_for_status().json()["models"]["vectors"]
        assert vec["status"] == "ready" and vec["indexed"] == len(cards)

        # In-place file overwrite with stale vectors AND forced identical mtime.
        stale_file = tmp_path / "stale.sqlite3"
        with closing(sqlite3.connect(stale_file)) as con, con:
            con.execute(
                "CREATE TABLE vectors(hash BLOB PRIMARY KEY, value BLOB NOT NULL)"
            )
            con.executemany(
                "INSERT INTO vectors VALUES(?,?)",
                (
                    (f"old-{i}".encode("utf-8").ljust(32, b"\0")[:32], bytes(embeddings.dimensions() * 4))
                    for i in range(len(cards))
                ),
            )
        target = v.path()
        orig_stat = target.stat()
        shutil.copyfile(stale_file, target)
        os.utime(target, ns=(orig_stat.st_atime_ns, orig_stat.st_mtime_ns))

        vec = client.get("/health").raise_for_status().json()["models"]["vectors"]
        assert vec["status"] == "stale" and vec["indexed"] == 0

        # Corrupted / unreadable index returns unavailable and is not poisoned in cache.
        target.write_bytes(b"not a sqlite database")
        vec = client.get("/health").raise_for_status().json()["models"]["vectors"]
        assert vec["status"] == "unavailable" and vec["indexed"] == 0

        # Deleting the index returns not_indexed.
        target.unlink()
        vec = client.get("/health").raise_for_status().json()["models"]["vectors"]
        assert vec["status"] == "not_indexed" and vec["indexed"] == 0


def test_health_coverage_tracks_publication_lifecycle_db_and_encoder_changes(
    tmp_path, monkeypatch
):
    db1 = tmp_path / "db1.sqlite3"
    db2 = tmp_path / "db2.sqlite3"
    monkeypatch.setenv("ECG_DB", str(db1))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    monkeypatch.setenv("WEMM_API_KEY", "")
    monkeypatch.delenv("NEO4J_URI", raising=False)
    v.clear_coverage_cache()

    with TestClient(create_app()) as client:
        monkeypatch.setenv("WEMM_API_KEY", "test-key")
        with store.database() as db:
            cards = store.snapshot(db)[2]
            sample_article = next(iter(store.published(db).values()))
        _seed_vectors(cards)
        vec = client.get("/health").raise_for_status().json()["models"]["vectors"]
        assert vec["status"] == "ready" and vec["indexed"] == len(cards)

        # Disabling model key switches status to disabled without losing indexed count.
        monkeypatch.setenv("WEMM_API_KEY", "")
        vec = client.get("/health").raise_for_status().json()["models"]["vectors"]
        assert vec["enabled"] is False and vec["status"] == "disabled"
        assert vec["indexed"] == len(cards)

        # Re-enabling and changing model invalidates cached hashes (now stale).
        monkeypatch.setenv("WEMM_API_KEY", "test-key")
        monkeypatch.setenv("WEMM_EMBEDDING_MODEL", "other-embed-model")
        vec = client.get("/health").raise_for_status().json()["models"]["vectors"]
        assert vec["status"] == "stale" and vec["indexed"] == 0
        monkeypatch.delenv("WEMM_EMBEDDING_MODEL", raising=False)

        # Publish a new revision -> partial; update -> total+2; rollback -> total+1; withdraw -> ready.
        p0 = sample_article.passages[0].model_copy(
            update={
                "section": "测试缓存章节",
                "summary": "测试缓存失效的已发布摘要。",
                "excerpt": "测试缓存失效的已发布原文摘录。",
            }
        )
        article = sample_article.model_copy(
            update={
                "source": "cache_test_src",
                "title": "缓存测试来源",
                "passages": [p0],
            }
        )
        with store.database(True) as db:
            rev1 = store.create(db, article, None, "admin")
            store.publish(db, rev1, "admin")
        vec = client.get("/health").raise_for_status().json()["models"]["vectors"]
        assert vec["status"] == "partial"
        assert vec["total"] == len(cards) + 1
        assert vec["indexed"] == len(cards)

        article_v2 = article.model_copy(
            update={
                "passages": [
                    p0,
                    p0.model_copy(
                        update={"section": "测试缓存章节二", "summary": "第二条发布摘要。"}
                    ),
                ]
            }
        )
        with store.database(True) as db:
            rev2 = store.create(db, article_v2, rev1, "admin")
            store.publish(db, rev2, "admin")
        vec = client.get("/health").raise_for_status().json()["models"]["vectors"]
        assert vec["total"] == len(cards) + 2 and vec["indexed"] == len(cards)

        # Rollback from rev2 to rev1 via retire + reinstate.
        with store.database(True) as db:
            store.retire(db, rev2, "admin")
            store.reinstate(db, rev1, "admin")
        vec = client.get("/health").raise_for_status().json()["models"]["vectors"]
        assert vec["total"] == len(cards) + 1 and vec["indexed"] == len(cards)

        with store.database(True) as db:
            store.retire(db, rev1, "admin")
        vec = client.get("/health").raise_for_status().json()["models"]["vectors"]
        assert vec["status"] == "ready"
        assert vec["total"] == len(cards) and vec["indexed"] == len(cards)

        # Switching ECG_DB path must not reuse db1's cache.
        monkeypatch.setenv("ECG_DB", str(db2))
        store.init()
        vec = client.get("/health").raise_for_status().json()["models"]["vectors"]
        assert vec["status"] == "not_indexed" and vec["indexed"] == 0


def test_health_does_not_cache_live_graph_or_model_status_and_handles_concurrency(
    tmp_path, monkeypatch
):
    monkeypatch.setenv("ECG_DB", str(tmp_path / "qa.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    monkeypatch.setenv("WEMM_API_KEY", "")
    monkeypatch.delenv("NEO4J_URI", raising=False)
    v.clear_coverage_cache()

    app = create_app()
    with TestClient(app) as client:
        monkeypatch.setenv("WEMM_API_KEY", "test-key")
        with store.database() as db:
            cards = store.snapshot(db)[2]
        _seed_vectors(cards)

        # Toggle Neo4j readiness dynamically; /health must reflect immediately.
        state = {"ready": True}

        class ToggleGraph:
            def retrieve(self, *args, **kwargs):
                if not state["ready"]:
                    raise GraphUnavailable("down")
                return []

        app.state.graph = ToggleGraph()
        assert client.get("/health").raise_for_status().json()["neo4j"] == "ready"
        state["ready"] = False
        assert client.get("/health").raise_for_status().json()["neo4j"] == "unavailable"
        state["ready"] = True

        # Concurrent availability checks never mix results or error.
        def check():
            with store.database() as db:
                snap_cards = store.snapshot(db)[2]
                ver = v.publication_version(db)
            return v.availability(snap_cards, version=ver)

        with ThreadPoolExecutor(max_workers=6) as pool:
            results = list(pool.map(lambda _: check(), range(24)))
        assert all(
            r["status"] == "ready" and r["indexed"] == len(cards) for r in results
        )
