import os
import sqlite3
from concurrent.futures import ThreadPoolExecutor
from contextlib import closing
from threading import Event
from types import SimpleNamespace
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient

from app import auth, backup, store
from app.graph import GraphUnavailable
from app.main import app


@pytest.fixture
def reader(tmp_path, monkeypatch):
    monkeypatch.setenv("ECG_DB", str(tmp_path / "reader.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "full")
    if os.getenv("ECG_TEST_BOLT"):
        monkeypatch.setenv("NEO4J_URI", os.environ["ECG_TEST_BOLT"])
        monkeypatch.setenv("ECG_GRAPH_SCOPE", "ecg-audit-" + uuid4().hex)
    else:
        monkeypatch.delenv("NEO4J_URI", raising=False)
    with TestClient(app) as client:
        password = uuid4().hex
        auth.set_admin("editor", password)
        login = client.post(
            "/api/auth/login", json={"username": "editor", "password": password}
        )
        headers = {"Authorization": "Bearer " + login.json()["access_token"]}
        yield client, headers


def current(client, headers, source):
    rows = client.get("/api/admin/sources", headers=headers).json()
    rid = next(row["id"] for row in rows if row["source"] == source)
    return client.get(f"/api/revisions/{rid}", headers=headers).json()


def draft(client, headers, revision):
    response = client.post(
        "/api/revisions",
        headers=headers,
        json={"article": revision["article"], "base_revision": revision["id"]},
    )
    assert response.status_code == 201
    return response.json()["revision"]


def test_rejected_and_stale_publication_leave_no_extra_backups(reader, tmp_path):
    client, headers = reader
    original = current(client, headers, "btch")
    accepted = draft(client, headers, original)
    rejected = draft(client, headers, original)
    stale = draft(client, headers, original)
    review = client.post(
        f"/api/revisions/{rejected}/review",
        headers=headers,
        json={"decision": "rejected", "note": "来源待核"},
    )
    assert review.status_code == 200

    folder = tmp_path / "backups"
    for _ in range(2):
        assert (
            client.post(
                f"/api/revisions/{rejected}/publish", headers=headers
            ).status_code
            == 409
        )
    assert list(folder.glob("*.sqlite3")) == []
    assert current(client, headers, "btch")["id"] == original["id"]

    assert (
        client.post(f"/api/revisions/{accepted}/publish", headers=headers).status_code
        == 200
    )
    (saved,) = folder.glob("*.sqlite3")
    with closing(sqlite3.connect(saved)) as db:
        old = db.execute(
            "SELECT id FROM revision WHERE source='btch' AND state='published'"
        ).fetchone()
        assert old == (original["id"],)
    assert (
        client.post(f"/api/revisions/{stale}/publish", headers=headers).status_code
        == 409
    )
    assert list(folder.glob("*.sqlite3")) == [saved]
    assert current(client, headers, "btch")["id"] == accepted


def test_repeated_publication_does_not_resync_or_write(reader, monkeypatch, tmp_path):
    client, headers = reader
    rid = draft(client, headers, current(client, headers, "btch"))
    url = f"/api/revisions/{rid}/publish"
    first = client.post(url, headers=headers)
    assert first.status_code == 200
    before = client.get("/api/admin/audit", headers=headers).json()
    saved = list((tmp_path / "backups").glob("*.sqlite3"))
    assert len(saved) == 1
    calls = []

    def unavailable(articles):
        calls.append(list(articles))
        raise GraphUnavailable("graph temporarily unavailable")

    with monkeypatch.context() as scope:
        scope.setattr(app.state.graph, "driver", object())
        scope.setattr(app.state.graph, "sync", unavailable)
        retry = client.post(url, headers=headers)
    assert retry.status_code == 200
    assert retry.json() == first.json()
    assert calls == []
    assert client.get("/api/admin/audit", headers=headers).json() == before
    assert list((tmp_path / "backups").glob("*.sqlite3")) == saved
    assert client.get(f"/api/evidence/{rid}.1").status_code == 200


def test_backup_failure_leaves_unpublished_draft(reader, monkeypatch):
    client, headers = reader
    original = current(client, headers, "btch")
    rid = draft(client, headers, original)

    def unavailable():
        raise OSError("disk full")

    monkeypatch.setattr(backup, "snapshot", unavailable)
    with pytest.raises(OSError, match="disk full"):
        client.post(f"/api/revisions/{rid}/publish", headers=headers)
    assert current(client, headers, "btch")["id"] == original["id"]
    assert client.get(f"/api/revisions/{rid}", headers=headers).json()["review"] is None
    assert client.get(f"/api/evidence/{rid}.1").status_code == 404


def test_restore_failure_has_no_destination_and_can_retry(
    reader, monkeypatch, tmp_path
):
    client, headers = reader
    original = current(client, headers, "btch")
    saved = backup.snapshot()
    dest = tmp_path / "restored.sqlite3"

    def unavailable(*args):
        raise sqlite3.OperationalError("audit write failed")

    before = set(tmp_path.iterdir())
    with monkeypatch.context() as scope:
        scope.setattr(store, "log", unavailable)
        with pytest.raises(sqlite3.OperationalError, match="audit write failed"):
            backup.restore(saved, dest)
    assert set(tmp_path.iterdir()) == before
    assert saved.exists()
    assert backup.restore(saved, dest) == dest
    with closing(sqlite3.connect(dest)) as restored:
        assert restored.execute("PRAGMA integrity_check").fetchone() == ("ok",)
        assert restored.execute(
            "SELECT id FROM revision WHERE source='btch' AND state='published'"
        ).fetchone() == (original["id"],)
        assert restored.execute("SELECT count(*) FROM lex").fetchone() == (97,)
        assert restored.execute("SELECT count(*) FROM session").fetchone() == (0,)
        assert restored.execute(
            "SELECT target FROM audit WHERE action='restore'"
        ).fetchall() == [(dest.name,)]

    before_bytes = dest.read_bytes()
    with pytest.raises(FileExistsError):
        backup.restore(saved, dest)
    assert dest.read_bytes() == before_bytes


@pytest.mark.parametrize("use_hardlink", [False, True])
def test_restore_never_replaces_destination_created_during_rebuild(
    reader, monkeypatch, tmp_path, use_hardlink
):
    saved = backup.snapshot()
    dest = tmp_path / "concurrent.sqlite3"
    log = store.log

    def concurrent_create(*args):
        dest.write_bytes(b"existing output")
        log(*args)

    if use_hardlink:
        monkeypatch.setattr(backup, "os", SimpleNamespace(name="posix"))
    monkeypatch.setattr(store, "log", concurrent_create)
    with pytest.raises(FileExistsError):
        backup.restore(saved, dest)
    assert dest.read_bytes() == b"existing output"
    assert not list(tmp_path.glob(".restore-*"))


def test_graph_view_rechecks_publications_after_read(reader, monkeypatch):
    client, headers = reader
    rid = current(client, headers, "btch")["id"]
    pid = f"{rid}.1"
    reached = Event()
    released = Event()
    graph = app.state.graph
    original_retrieve = graph.retrieve
    row_with_support = {
        "id": pid,
        "paths": [{"from": "AMB", "predicate": "比较", "to": "REST", "support": pid}],
    }

    def retrieve(anchors, revisions, limit):
        rows = [row_with_support] if rid in revisions else []
        if graph.driver:
            rows = original_retrieve(anchors, revisions, limit)
        if rid in revisions:
            assert any(edge["support"] == pid for row in rows for edge in row["paths"])
            reached.set()
            assert released.wait(5)
        return rows

    monkeypatch.setattr(graph, "retrieve", retrieve)
    with ThreadPoolExecutor(max_workers=1) as pool:
        pending = pool.submit(client.get, "/api/graph/AMB")
        try:
            assert reached.wait(5)
            assert (
                client.post(
                    f"/api/revisions/{rid}/withdraw", headers=headers
                ).status_code
                == 200
            )
            assert client.get(f"/api/evidence/{pid}").status_code == 404
        finally:
            released.set()
        response = pending.result(timeout=5)
    assert response.status_code == 409
    active = client.get("/api/graph/AMB")
    assert active.status_code == 200
    assert all(edge["support"] != pid for edge in active.json()["edges"])
    assert pid not in active.json()["passages"]
