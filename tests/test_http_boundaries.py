"""Exercise the ASGI boundary with a real multipart parser and an isolated database."""

import asyncio
import io
import uuid
import zipfile
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app import attachments, auth, store
from app.main import app, create_app


@pytest.fixture
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("ECG_DB", str(tmp_path / "qa.db"))
    monkeypatch.setenv("ECG_ATTACHMENT_DIR", str(tmp_path / "uploads"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    for name in ("WEMM_API_KEY", "NEO4J_URI", "LINGSHU_API_KEY", "JEV_API_KEY"):
        monkeypatch.delenv(name, raising=False)
    with TestClient(app) as connection:
        yield connection


@pytest.mark.parametrize("declared", [None, b"1", b"99999999"])
def test_wire_limit_stops_before_entire_form(client, monkeypatch, declared):
    monkeypatch.setattr(attachments, "MAX_BYTES", 16)
    boundary = b'--test\r\nContent-Disposition: form-data; name="file"; filename="a.txt"\r\n\r\n'
    # A small last field must not make the whole multipart request acceptable.
    blocks = [
        boundary + b"x" * (1100 * 1024),
        b"y" * (1100 * 1024),
        b"\r\n" + boundary + b"ok\r\n--test--\r\n",
    ]
    headers = [(b"content-type", b"multipart/form-data; boundary=test")]
    if declared is not None:
        headers.append((b"content-length", declared))
    scope = {
        "type": "http",
        "http_version": "1.1",
        "asgi": {"version": "3.0", "spec_version": "2.4"},
        "scheme": "http",
        "method": "POST",
        "path": "/api/attachments",
        "query_string": b"",
        "headers": headers,
        "client": ("test", 1),
        "server": ("test", 80),
        "root_path": "",
    }
    sent = []
    consumed = []

    async def receive():
        if len(consumed) == len(blocks):
            return {"type": "http.disconnect"}
        consumed.append(blocks[len(consumed)])
        return {
            "type": "http.request",
            "body": consumed[-1],
            "more_body": len(consumed) < len(blocks),
        }

    async def send(message):
        sent.append(message)

    asyncio.run(app(scope, receive, send))
    assert sent[0]["status"] == 413
    assert len(consumed) == (0 if declared == b"99999999" else 2)
    assert dict(sent[0]["headers"])[b"cache-control"] == b"no-store"
    assert not list(attachments.directory().glob("*/meta.json"))


def test_delete_busy_attachment_is_retryable(client, monkeypatch):
    response = client.post("/api/attachments", files={"file": ("a.txt", b"hello")})
    aid = response.json()["id"]
    endpoint = "/api/attachments/" + aid
    original = Path.unlink

    def busy(path, *args, **kwargs):
        if path.name == "source" and path.parent.name == aid:
            raise PermissionError("private file path")
        return original(path, *args, **kwargs)

    with monkeypatch.context() as patch:
        patch.setattr(Path, "unlink", busy)
        problem = client.delete(endpoint)
        assert problem.status_code == 409 and "private" not in problem.text
        assert client.get(endpoint + "/file").content == b"hello"
    assert client.delete(endpoint).json() == {"ok": True}
    assert not (attachments.directory() / aid).exists()


@pytest.mark.parametrize("error", [RuntimeError, NotImplementedError])
def test_unreadable_docx_returns_415_and_no_orphans(client, monkeypatch, error):
    raw = io.BytesIO()
    with zipfile.ZipFile(raw, "w") as doc:
        doc.writestr("word/document.xml", "<test/>")

    def unsupported(*args, **kwargs):
        raise error("private archive details")

    monkeypatch.setattr(zipfile.ZipFile, "read", unsupported)
    response = client.post(
        "/api/attachments", files={"file": ("a.docx", raw.getvalue())}
    )
    assert response.status_code == 415
    assert "private" not in response.text
    assert not list(attachments.directory().iterdir())


def test_canonical_login_preserves_owner_and_disallows_admin_shadow(client):
    account = {"username": "Alice", "password": uuid.uuid4().hex}
    assert client.post("/api/auth/register", json=account).status_code == 201
    account["username"] = "alice"
    response = client.post("/api/auth/login", json=account)
    assert response.status_code == 200
    assert response.json()["account"]["username"] == "Alice"
    with pytest.raises(ValueError):
        auth.set_admin("ALICE", uuid.uuid4().hex)
    with store.database() as db:
        assert db.execute("SELECT count(*) FROM account").fetchone()[0] == 1


def test_independent_application_lifespans(client):
    from unittest.mock import Mock

    first, second = Mock(driver=None), Mock(driver=None)
    a = create_app(graph_factory=lambda: first)
    b = create_app(graph_factory=lambda: second)
    assert a.openapi() == b.openapi() == app.openapi()
    with TestClient(a) as left:
        with TestClient(b) as right:
            assert left.app.state.graph is first
            assert right.app.state.graph is second
            assert left.get("/docs").status_code == right.get("/").status_code == 200
        second.close.assert_called_once()
        first.close.assert_not_called()
    first.close.assert_called_once()


def test_existing_case_collision_requires_exact_name(client):
    # Old databases may contain two rows that differ only in ASCII case.
    for name in ("Alice", "alice"):
        with store.database(True) as db:
            db.execute(
                "INSERT INTO account(name,salt,digest,role) VALUES(?,?,?,'user')",
                (name, b"example", auth.digest("sample-passphrase", b"example")),
            )
    for name, expected in (("Alice", 200), ("alice", 200), ("ALICE", 401)):
        result = client.post(
            "/api/auth/login", json={"username": name, "password": "sample-passphrase"}
        )
        assert result.status_code == expected
        if expected == 200:
            assert result.json()["account"]["username"] == name


def test_password_change_rechecks_session_after_hashing(client, monkeypatch):
    password = uuid.uuid4().hex
    user = {"username": "owner", "password": password}
    token = client.post("/api/auth/register", json=user).json()["access_token"]
    original = auth.digest
    new = uuid.uuid4().hex

    def concurrent_logout(value, salt):
        if value == new:
            with store.database(True) as db:
                db.execute(
                    "DELETE FROM session WHERE token=?", (auth.token_hash(token),)
                )
        return original(value, salt)

    monkeypatch.setattr(auth, "digest", concurrent_logout)
    response = client.post(
        "/api/auth/password",
        headers={"Authorization": "Bearer " + token},
        json={"current_password": password, "new_password": new},
    )
    assert response.status_code == 401
    assert client.post("/api/auth/login", json=user).status_code == 200
