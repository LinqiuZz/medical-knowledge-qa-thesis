"""Control preparation uses published data only and rejects a damaged index."""

import sqlite3
from contextlib import closing

import pytest

from app import store
from benchmarks.e2_prep.prepare import file_hash, published_only


def make_source(path):
    with closing(sqlite3.connect(path)) as con, con:
        con.executescript(store.SCHEMA)
        con.execute(
            "INSERT INTO account(name, salt, digest) VALUES ('demo',X'00',X'01')"
        )
        con.execute("INSERT INTO session VALUES ('not-a-token','demo',0)")
        con.execute(
            "INSERT INTO qa_history(owner,question,mode,created_at,responses) VALUES ('demo','private','rag',0,'{}')"
        )
        for i, state in enumerate(("draft", "withdrawn", "superseded", "published"), 1):
            rid = f"r{i}"
            con.execute(
                "INSERT INTO revision(id,source,version,article,state) VALUES(?,?,?,?,?)",
                (rid, "source", i, "{}", state),
            )
            con.execute("INSERT INTO passage VALUES(?,?,?)", (rid + ".1", rid, "{}"))
            con.execute(
                "INSERT INTO lex(rowid,pid,content) VALUES(?,?,?)",
                (i * 10, rid + ".1", "sample"),
            )
        con.execute(
            "INSERT INTO audit(actor,action,target) VALUES ('demo','edit','r4')"
        )
        con.execute(
            "INSERT INTO review(revision,decision,actor,note) VALUES ('r4','approved','demo','private')"
        )


def test_projection_skips_private_and_unpublished_rows_and_preserves_fts_order(
    tmp_path,
):
    source = tmp_path / "source.db"
    dest = tmp_path / "control.db"
    make_source(source)
    before = file_hash(source)
    counts = published_only(source, dest)
    assert file_hash(source) == before
    assert counts == {
        "account": 0,
        "session": 0,
        "qa_history": 0,
        "audit": 0,
        "review": 0,
        "revision": 1,
        "passage": 1,
        "lex": 1,
    }
    with closing(sqlite3.connect(dest)) as db:
        assert db.execute(
            "SELECT rowid,pid FROM lex WHERE lex MATCH 'sample'"
        ).fetchall() == [(40, "r4.1")]
    with pytest.raises(FileExistsError):
        published_only(source, dest)


def test_missing_published_index_row_blocks_preparation(tmp_path):
    source = tmp_path / "source.db"
    make_source(source)
    with closing(sqlite3.connect(source)) as db, db:
        db.execute("DELETE FROM lex WHERE pid='r4.1'")
    with pytest.raises(ValueError, match="Incomplete lexical projection"):
        published_only(source, tmp_path / "incomplete.db")
