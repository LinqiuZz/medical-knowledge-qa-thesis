import sqlite3

import numpy as np
import pytest

from app import hnsw_index as ann, vector_index as v


@pytest.fixture
def corpus(tmp_path, monkeypatch):
    for name in ("VECTOR_BACKEND", "HNSW_M", "HNSW_EF_CONSTRUCTION", "HNSW_EF_SEARCH"):
        monkeypatch.delenv(name, raising=False)
    for prefix in ("QA", "READING"):
        for setting in ("VECTOR_BACKEND", "HNSW_EF_SEARCH"):
            monkeypatch.delenv(f"{prefix}_{setting}", raising=False)
    return tmp_path / "qa.db", ("url", "m", 4), list("abcd"), np.eye(4, dtype="f")


def test_off_and_fallback(corpus, monkeypatch):
    fn, enc, ids, matrix = corpus
    cards = {pid: {"body": pid, "heading": "head"} for pid in ids}
    monkeypatch.setattr(v, "path", lambda reading: fn)
    monkeypatch.setattr(v, "_encoder_key", lambda: enc)
    monkeypatch.setattr(v.embeddings, "enabled", lambda: True)
    monkeypatch.setattr(v.embeddings, "dimensions", lambda: 4)
    monkeypatch.setattr(v.embeddings, "embed_texts", lambda texts: [matrix[1]])
    with sqlite3.connect(fn) as db:
        db.execute("CREATE TABLE vectors(hash BLOB, value BLOB)")
        db.executemany("INSERT INTO vectors VALUES (?,?)",
                       [(key, matrix[i].tobytes())
                        for i, (_, key) in enumerate(v._items(cards, True, enc))])
    db.close()
    expected, info = v.search("q", cards, 2, reading=True)
    assert expected == ["b", "a"] and "backend" not in info
    monkeypatch.setenv("VECTOR_BACKEND", "hnsw")
    hits, info = v.search("q", cards, 2, reading=True)
    assert hits == expected and info["backend"] == "flat_fallback"
    monkeypatch.setenv("HNSW_EF_SEARCH", "-1")
    assert v.search("q", cards, 2, reading=True)[0] == expected


def test_publish_extend_reload_and_invalidate(corpus, monkeypatch):
    pytest.importorskip("hnswlib")
    fn, enc, ids, matrix = corpus
    assert ann.publish(fn, enc, ids[:2], matrix[:2]) == "rebuilt"
    assert ann.publish(*corpus) == "extended"
    assert ann.publish(*corpus) == "unchanged"
    assert ann.search(*corpus, matrix[3], 1) == ["d"]
    assert ann.search(fn, enc, ids, matrix.copy(), matrix[0], 1) == ["a"]
    assert ann.search(fn, enc, ids[:-1], matrix[:-1], matrix[3], 1) is None
    assert ann.search(fn, enc, ids[::-1], matrix.copy(), matrix[0], 1) is None
    assert ann.search(fn, enc, ids, matrix[::-1].copy(), matrix[0], 1) is None
    other = ("url", "m2", 4)
    assert ann.search(fn, other, ids, matrix, matrix[0], 1) is None
    assert ann.publish(fn, other, ids, matrix) == "rebuilt"
    assert ann.publish(fn, other, ids[:-1], matrix[:-1]) == "rebuilt"
    assert ann.publish(*corpus) == "rebuilt"
    monkeypatch.setenv("HNSW_M", "16")
    assert ann.search(*corpus, matrix[0], 1) is None
    monkeypatch.delenv("HNSW_M")
    graph, manifest = ann._paths(fn)
    graph.write_bytes(b"bad")
    assert ann.search(*corpus, matrix[0], 1) is None
    assert ann.publish(*corpus) == "rebuilt"
    manifest.write_text("{}", encoding="utf8")
    assert ann.search(*corpus, matrix[0], 1) is None


def test_build_publish_withdraw_and_recover(corpus, monkeypatch):
    pytest.importorskip("hnswlib")
    fn, enc, ids, matrix = corpus
    cards = {pid: {"body": pid, "heading": "head"} for pid in ids}
    monkeypatch.setenv("VECTOR_BACKEND", "hnsw")
    monkeypatch.setattr(v, "path", lambda reading: fn)
    monkeypatch.setattr(v, "active", lambda: cards)
    monkeypatch.setattr(v, "_encoder_key", lambda: enc)
    monkeypatch.setattr(v.embeddings, "enabled", lambda: True)
    monkeypatch.setattr(v.embeddings, "dimensions", lambda: 4)
    monkeypatch.setattr(v.embeddings, "embed_texts", lambda texts: [matrix[1]])
    monkeypatch.setattr(v, "_batch", lambda batch, reading: [
        (key, matrix[ids.index(body[-1])].tobytes()) for key, body in batch.items()
    ])
    v.build()
    hits, info = v.search("q", cards, 1)
    assert hits == ["b"] and info["backend"] == "hnsw"
    del cards["b"]
    hits, info = v.search("q", cards, 1)
    assert "b" not in hits and info["backend"] == "flat_fallback"
    v.build()
    hits, info = v.search("q", cards, 1)
    assert "b" not in hits and info["backend"] == "hnsw"
    ann._paths(fn)[0].write_bytes(b"broken")
    hits, info = v.search("q", cards, 1)
    assert hits == ["a"] and info["backend"] == "flat_fallback"


@pytest.mark.parametrize("qa,reading", [("flat", "flat"), ("flat", "hnsw"),
                                         ("hnsw", "flat"), ("hnsw", "hnsw")])
def test_independent_backends(corpus, monkeypatch, qa, reading):
    pytest.importorskip("hnswlib")
    fn, enc, ids, matrix = corpus
    cards = {pid: {"body": pid, "heading": "head"} for pid in ids}
    paths = [fn, fn.with_name("reading.db")]
    monkeypatch.setattr(v, "path", lambda reading: paths[reading])
    monkeypatch.setattr(v, "_encoder_key", lambda: enc)
    monkeypatch.setattr(v.embeddings, "enabled", lambda: True)
    monkeypatch.setattr(v.embeddings, "dimensions", lambda: 4)
    monkeypatch.setattr(v.embeddings, "embed_texts", lambda texts: [matrix[0]])
    monkeypatch.setenv("VECTOR_BACKEND", "hnsw")
    monkeypatch.setenv("QA_VECTOR_BACKEND", qa)
    monkeypatch.setenv("READING_VECTOR_BACKEND", reading)
    for flag in (False, True):
        values = matrix[::-1].copy() if flag else matrix
        db = v.connect(flag)
        try:
            with db:
                db.executemany("INSERT INTO vectors VALUES (?,?)", [
                    (key, vec.tobytes()) for (_, key), vec in
                    zip(v._items(cards, flag, enc), values)
                ])
        finally:
            db.close()
        ann.publish(paths[flag], enc, ids, values)
    for flag, expected in [(True, reading), (False, qa), (True, reading)]:
        hits, meta = v.search("q", cards, 1, reading=flag)
        assert hits == (["d"] if flag else ["a"])
        assert meta.get("backend", "flat") == expected
    monkeypatch.setenv("READING_HNSW_EF_SEARCH", "0")
    assert v.search("q", cards, 1, True)[1].get("backend", "flat") == (
        "flat_fallback" if reading == "hnsw" else "flat")
    assert v.search("q", cards, 1)[1].get("backend", "flat") == qa
