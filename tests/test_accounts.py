import smtplib
import sqlite3
import ssl
import time
import uuid
from types import SimpleNamespace

import pytest
from fastapi import HTTPException
from fastapi.testclient import TestClient

from app import auth, store
from app.main import app


@pytest.fixture
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    monkeypatch.setenv("ECG_DB", str(tmp_path / "qa.sqlite3"))
    monkeypatch.setenv("ECG_ATTACHMENT_DIR", str(tmp_path / "files"))
    for name in ["NEO4J_URI", "TYPESAFE_API_KEY", "JEV_API_KEY", "WEMM_API_KEY"]:
        monkeypatch.delenv(name, raising=False)
    with TestClient(app) as c:
        yield c


def account(client, name, admin=False):
    password = uuid.uuid4().hex
    if admin:
        auth.set_admin(name, password)
    r = client.post(
        "/api/auth/" + ("login" if admin else "register"),
        json={"username": name, "password": password},
    )
    assert r.status_code == (200 if admin else 201)
    return {"Authorization": "Bearer " + r.json()["access_token"]}


def test_permissions_and_ownership(client):
    alice = account(client, "alice")
    bob = account(client, "bob")
    admin = account(client, "editor", True)
    assert client.get("/api/history").status_code == 401
    for path in [
        "/api/admin/audit",
        "/api/revisions",
        "/api/admin/sources",
        "/api/sources/xmu/history",
    ]:
        assert client.get(path, headers=alice).status_code == 403
    assert client.post("/api/admin/graph/sync", headers=bob).status_code == 403
    assert client.get("/api/admin/audit", headers=admin).status_code == 200
    assert (
        client.patch(
            "/api/auth/me", headers=bob, json={"nickname": "王同学", "role": "admin"}
        ).status_code
        == 422
    )
    assert (
        client.patch("/api/auth/me", headers=bob, json={"nickname": "王同学"}).json()[
            "nickname"
        ]
        == "王同学"
    )
    for who in [alice, None, admin]:
        assert (
            client.post(
                "/api/qa", headers=who, json={"question": "P波是什么？", "mode": "rag"}
            ).status_code
            == 200
        )
    assert (
        client.post(
            "/api/qa",
            headers=alice,
            json={"question": "QT间期是什么", "save_history": False},
        ).status_code
        == 200
    )
    entries = client.get("/api/history?q=P波", headers=alice).json()
    assert entries["total"] == 1
    key = "/api/history/" + str(entries["items"][0]["id"])
    result = client.get(key, headers=alice).json()["responses"][0]["parts"][0]
    assert result["answer"] and result["sources"]
    assert client.get(key, headers=bob).status_code == 404
    assert client.delete(key, headers=bob).status_code == 404
    assert client.get(key, headers=admin).status_code == 403
    assert client.delete("/api/history", headers=bob).json()["deleted"] == 0
    assert client.get("/api/history", headers=alice).json()["total"] == 1
    assert client.delete(key, headers=alice).json()["deleted"] == 1
    assert client.get(key, headers=alice).status_code == 404
    with pytest.raises(ValueError):
        auth.set_admin("alice", uuid.uuid4().hex)


def test_password_and_registration(client):
    body = {"username": "小明", "password": uuid.uuid4().hex}
    bad = client.post("/api/auth/register", json={**body, "role": "admin"})
    assert bad.status_code == 422 and body["password"] not in bad.text
    assert (
        client.post(
            "/api/auth/register", json={**body, "password": "short"}
        ).status_code
        == 422
    )
    first = client.post("/api/auth/register", json=body).json()
    assert first["account"]["role"] == "user"
    assert client.post("/api/auth/register", json=body).status_code == 409
    second = client.post("/api/auth/login", json=body).json()
    headers = [
        {"Authorization": "Bearer " + x["access_token"]} for x in (first, second)
    ]
    change = {"current_password": body["password"], "new_password": uuid.uuid4().hex}
    assert (
        client.post("/api/auth/password", headers=headers[0], json=change).status_code
        == 200
    )
    for h in headers:
        assert client.get("/api/history", headers=h).status_code == 401
        assert (
            client.post("/api/qa", headers=h, json={"question": "P波"}).status_code
            == 401
        )
    assert client.post("/api/auth/login", json=body).status_code == 401
    body["password"] = change["new_password"]
    assert client.post("/api/auth/login", json=body).status_code == 200


def test_attachments_are_scoped_and_not_archived(client):
    alice = account(client, "alice")
    bob = account(client, "bob")
    meta = client.post(
        "/api/attachments",
        headers=alice,
        files={"file": ("readme.txt", b"private-note-8072", "text/plain")},
    ).json()
    path = "/api/attachments/" + meta["id"]
    body = {"question": "P波是什么？", "attachments": [meta["id"]]}
    for h in (None, bob):
        assert client.get(path, headers=h).status_code == 404
        assert client.get(path + "/file", headers=h).status_code == 404
        assert client.delete(path, headers=h).status_code == 404
        assert client.post("/api/qa", headers=h, json=body).status_code == 404
    assert client.post("/api/qa", headers=alice, json=body).status_code == 200
    row = client.get("/api/history", headers=alice).json()["items"][0]
    raw = client.get("/api/history/" + str(row["id"]), headers=alice).text
    assert "private-note-8072" not in raw and meta["id"] not in raw


def test_upgrade_old_admin(tmp_path, monkeypatch):
    db = tmp_path / "old.sqlite3"
    monkeypatch.setenv("ECG_DB", str(db))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    with sqlite3.connect(db) as old:
        old.execute(
            "CREATE TABLE account(name TEXT PRIMARY KEY, salt BLOB NOT NULL,digest BLOB NOT NULL)"
        )
        old.execute("INSERT INTO account VALUES('legacy',?,?)", (b"111", b"222"))
    store.init()
    with store.database(True) as con:
        con.execute(
            "INSERT INTO account(name,salt,digest) VALUES('later',?,?)",
            (b"333", b"444"),
        )
    store.init()
    with store.database() as con:
        assert dict(con.execute("SELECT name,role FROM account")) == {
            "later": "user",
            "legacy": "admin",
        }


def test_web_session_and_pagination(client):
    login = client.post(
        "/api/auth/register?web=true",
        json={"username": "webtest", "password": uuid.uuid4().hex},
        headers={"X-HeartQA": "guest"},
    )
    assert login.status_code == 201
    assert "access_token" not in login.json()
    assert "httponly" in login.headers["set-cookie"].lower()
    cookie = {"X-HeartQA": login.json()["marker"]}
    assert (
        client.get("/api/auth/me", headers={"X-HeartQA": "restore"}).json()["account"][
            "role"
        ]
        == "user"
    )
    assert client.get("/api/history").status_code == 401
    assert client.get("/api/history", headers={"X-HeartQA": "stale"}).status_code == 401
    for question in ("P波是什么？", "心电图是什么？", "QT间期是什么？"):
        result = client.post(
            "/api/qa", headers=cookie, json={"question": question, "mode": "rag"}
        )
        assert result.status_code == 200
    page = client.get("/api/history?limit=1&offset=1", headers=cookie)
    assert page.headers["cache-control"] == "no-store"
    assert (
        page.json()["total"] == 3
        and page.json()["items"][0]["question"] == "心电图是什么？"
    )
    assert client.post("/api/auth/logout", headers=cookie).status_code == 200
    assert client.get("/api/history", headers=cookie).status_code == 401


def ask(client, who, text, parent=None, **kw):
    return client.post(
        "/api/qa",
        headers=who,
        json={"question": text, "mode": "rag", "reply_to": parent, **kw},
    )


def test_followup_private_branch_and_delete(client):
    who = account(client, "alice")
    first = ask(client, who, "P波是什么？").json()["conversation"]
    pid = first["id"]
    assert [i["id"] for i in first["topics"]] == ["PW"]
    for actor, status in [
        (None, 401),
        (account(client, "bob"), 404),
        (account(client, "editor", True), 403),
    ]:
        assert ask(client, actor, "它反映什么？", pid).status_code == status
    assert ask(client, who, "它反映什么？", pid, context_entity="QT").status_code == 409
    assert ask(client, who, "它反映什么？", True).status_code == 422
    temp = ask(client, who, "它反映什么？", pid, save_history=False).json()
    assert temp["status"] == "answered" and "conversation" not in temp
    follow = ask(client, who, "反映什么？", pid).json()
    assert follow["status"] == "answered" and follow["claims"][0]["citations"]
    child = follow["conversation"]["id"]

    def detail(i):
        return client.get(f"/api/history/{i}", headers=who).json()

    assert [i["id"] for i in detail(pid)["children"]] == [child]
    assert detail(child)["parent"]["id"] == pid
    assert detail(child)["context_entity"] == "PW"
    assert client.delete(f"/api/history/{pid}", headers=who).status_code == 200
    assert (
        detail(child)["parent_id"] is None and detail(child)["context_entity"] == "PW"
    )
    assert ask(client, who, "它反映什么？", pid).status_code == 404


def test_followup_ambiguity_and_order(client):
    who = account(client, "reader")
    first = ask(client, who, "P波是什么？QRS波群是什么？").json()["conversation"]
    pid = first["id"]
    assert {i["id"] for i in first["topics"]} == {"PW", "QRS"}
    gap = ask(client, who, "它反映什么？", pid).json()
    assert gap["status"] == "clarify" and gap["conversation"]["needs_choice"]
    compare = client.post(
        "/api/qa/compare?expanded=true",
        headers=who,
        json={"question": "它代表什么？", "reply_to": pid},
    ).json()
    assert compare["hybrid"]["status"] == "clarify"
    assert client.get("/api/history", headers=who).json()["total"] == 1
    for text, kw, key in [
        ("前者反映什么？", {}, "PW"),
        ("前一项反映什么？", {}, "PW"),
        ("后一个反映什么？", {}, "QRS"),
        ("后者反映什么？", {}, "QRS"),
        ("它反映什么？", {"context_entity": "QRS"}, "QRS"),
    ]:
        response = ask(client, who, text, pid, **kw).json()
        assert response["status"] == "answered" and response["trace"]["entities"] == [
            key
        ]
        assert response["conversation"]["parent_id"] == pid
    for text in ["QT间期是什么？", "QT间期是什么？它反映什么？", "我该吃什么药？"]:
        result = ask(client, who, text, pid).json()
        assert (
            result["conversation"]["parent_id"] is None
            and result["conversation"]["context_entity"] is None
        )
        if "药" in text:
            assert result["status"] == "clinical"


def test_followup_requires_live_evidence(client):
    who = account(client, "learner")
    saved = ask(client, who, "P波是什么？").json()
    pid = saved["conversation"]["id"]
    with store.database(True) as db:
        db.execute(
            "UPDATE revision SET state='withdrawn' WHERE id=?",
            (saved["citations"][0]["revision"],),
        )
    turn = client.get(f"/api/history/{pid}", headers=who).json()
    assert turn["topics"] == []
    assert turn["responses"][0]["parts"][0]["sources"][0]["state"] == "unavailable"
    assert ask(client, who, "它反映什么？", pid).status_code == 409


def test_partial_and_pre_migration_history(client):
    import json

    who = account(client, "learner")
    turn = ask(client, who, "P波是什么？T波是什么？").json()["conversation"]
    # Core fixtures intentionally lack the second term. Never silently pick the first.
    assert [t["id"] for t in turn["topics"]] == ["PW"]
    assert ask(client, who, "它反映什么？", turn["id"]).json()["status"] == "clarify"
    pid = ask(client, who, "P波是什么？").json()["conversation"]["id"]
    with store.database(True) as db:
        raw = json.loads(
            db.execute(
                "SELECT responses FROM qa_history WHERE id=?", (pid,)
            ).fetchone()[0]
        )
        del raw[0]["parts"][0]["entities"]
        db.execute(
            "UPDATE qa_history SET responses=? WHERE id=?", (json.dumps(raw), pid)
        )
        db.execute("DROP INDEX history_children")
        db.execute("ALTER TABLE qa_history DROP COLUMN parent_id")
        db.execute("ALTER TABLE qa_history DROP COLUMN context_entity")
    store.init()
    store.init()
    assert (
        ask(client, who, "它反映什么？", pid).json()["conversation"]["context_entity"]
        == "PW"
    )


def test_followup_parent_removed_during_retrieval(client, monkeypatch):
    from app.api import questions

    who = account(client, "learner")
    parent = ask(client, who, "P波是什么？").json()["conversation"]["id"]
    original = questions.answer

    def remove(*args, **kwargs):
        response = original(*args, **kwargs)
        with store.database(True) as db:
            db.execute("DELETE FROM qa_history WHERE id=?", (parent,))
        return response

    monkeypatch.setattr(questions, "answer", remove)
    assert ask(client, who, "它反映什么？", parent).status_code == 404
    assert client.get("/api/history", headers=who).json()["total"] == 0


@pytest.mark.parametrize(
    ("question", "expected"),
    [
        ("后者反映什么？前者反映什么？", ["QRS", "PW"]),
        ("后一项反映什么？前一项反映什么？", ["QRS", "PW"]),
        ("前者反映什么？后者反映什么？", ["PW", "QRS"]),
    ],
)
def test_compound_ordinals_across_turns(client, question, expected):
    actor = account(client, "reader")
    parent = ask(client, actor, "P波是什么？QRS波群是什么？").json()["conversation"][
        "id"
    ]
    result = ask(client, actor, question, parent).json()
    assert result["status"] == "answered"
    assert result["conversation"]["parent_id"] == parent
    assert result["conversation"]["context_entity"] is None
    for part, key in zip(result["subanswers"], expected, strict=True):
        assert part["trace"]["entities"] == [key]
        assert part["claims"][0]["citations"]
    assert (
        ask(client, actor, question, parent, _prior_pair=["QT", "TW"]).status_code
        == 422
    )
    assert (
        ask(client, actor, "P波是什么，它反映什么？", parent).json()["conversation"][
            "parent_id"
        ]
        is None
    )


def test_english_alias_phrase_preserves_order_and_escapes_fts():
    with sqlite3.connect(":memory:") as db:
        db.execute("CREATE VIRTUAL TABLE lex USING fts5(pid UNINDEXED,content)")
        db.executemany(
            "INSERT INTO lex VALUES(?,?)",
            [("a", "mitral valve"), ("b", "valve area"), ("c", "mitral other valve")],
        )
        assert store.lexical(db, "问", 16, ['mitral "valve"']) == ["a"]
        assert store.lexical(db, "问", 16, ["valve mitral"]) == []
        assert len(store.lexical(db, "mitral valve", 16)) == 3


def test_email_code_disabled_by_default_without_smtp(client, monkeypatch):
    monkeypatch.delenv("SMTP_HOST", raising=False)
    monkeypatch.delenv("HEARTQA_EMAIL_LOCAL_PREVIEW", raising=False)
    for purpose in ("register", "reset"):
        res = client.post(
            "/api/auth/email-code",
            json={"email": "victim@heartqa.edu.cn", "purpose": purpose},
        )
        assert res.status_code == 503
        assert "preview_code" not in res.json()


def test_email_verification_register_login_and_reset(client, monkeypatch):
    monkeypatch.delenv("SMTP_HOST", raising=False)
    monkeypatch.setenv("HEARTQA_EMAIL_LOCAL_PREVIEW", "1")
    email = "learner@heartqa.edu.cn"
    password = uuid.uuid4().hex
    # Email supplied without code must be rejected
    assert (
        client.post(
            "/api/auth/register",
            json={"username": "邮箱用户", "password": password, "email": email},
        ).status_code
        == 400
    )
    # Request code in explicit local preview mode
    sent = client.post(
        "/api/auth/email-code", json={"email": email, "purpose": "register"}
    )
    assert sent.status_code == 200
    code = sent.json()["preview_code"]
    assert len(code) == 6 and code.isdigit()
    # Immediate resend hits 60s per-email cooldown
    assert (
        client.post(
            "/api/auth/email-code", json={"email": email, "purpose": "register"}
        ).status_code
        == 429
    )
    # Wrong code fails
    assert (
        client.post(
            "/api/auth/register",
            json={
                "username": "邮箱用户",
                "password": password,
                "email": email,
                "email_code": "000000" if code != "000000" else "999999",
            },
        ).status_code
        == 400
    )
    # Valid code registers and binds email
    reg = client.post(
        "/api/auth/register",
        json={
            "username": "邮箱用户",
            "password": password,
            "email": email,
            "email_code": code,
        },
    )
    assert reg.status_code == 201
    assert reg.json()["account"]["email"] == email
    # Duplicate email request rejected
    assert (
        client.post(
            "/api/auth/email-code", json={"email": email, "purpose": "register"}
        ).status_code
        == 409
    )
    # Login via bound email works
    logged = client.post(
        "/api/auth/login", json={"username": email, "password": password}
    )
    assert logged.status_code == 200
    token = logged.json()["access_token"]
    # Password reset via email code invalidates old session
    reset_req = client.post(
        "/api/auth/email-code", json={"email": email, "purpose": "reset"}
    )
    assert reset_req.status_code == 200
    reset_code = reset_req.json()["preview_code"]
    new_pwd = uuid.uuid4().hex
    assert (
        client.post(
            "/api/auth/reset-password",
            json={"email": email, "email_code": reset_code, "new_password": new_pwd},
        ).status_code
        == 200
    )
    assert (
        client.get("/api/history", headers={"Authorization": "Bearer " + token}).status_code
        == 401
    )
    assert (
        client.post(
            "/api/auth/login", json={"username": email, "password": new_pwd}
        ).status_code
        == 200
    )
    # Non-existent email on reset still returns 200 without leaking preview_code
    ghost = client.post(
        "/api/auth/email-code",
        json={"email": "nobody@heartqa.edu.cn", "purpose": "reset"},
    )
    assert ghost.status_code == 200
    assert "preview_code" not in ghost.json()


def test_email_code_invalidated_after_max_failed_attempts(client, monkeypatch):
    monkeypatch.delenv("SMTP_HOST", raising=False)
    monkeypatch.setenv("HEARTQA_EMAIL_LOCAL_PREVIEW", "1")
    email = "bruteforce@heartqa.edu.cn"
    password = uuid.uuid4().hex
    sent = client.post(
        "/api/auth/email-code", json={"email": email, "purpose": "register"}
    )
    assert sent.status_code == 200
    valid_code = sent.json()["preview_code"]
    wrong_code = "000000" if valid_code != "000000" else "999999"
    for _ in range(5):
        res = client.post(
            "/api/auth/register",
            json={
                "username": "暴力测试",
                "password": password,
                "email": email,
                "email_code": wrong_code,
            },
        )
        assert res.status_code == 400
    # After 5 wrong attempts the valid code itself must be permanently invalidated.
    exhausted = client.post(
        "/api/auth/register",
        json={
            "username": "暴力测试",
            "password": password,
            "email": email,
            "email_code": valid_code,
        },
    )
    assert exhausted.status_code == 400


def test_smtp_error_does_not_leak_internal_exception_details(client, monkeypatch):
    import smtplib

    monkeypatch.setenv("SMTP_HOST", "smtp.internal.local")
    monkeypatch.setenv("SMTP_PORT", "465")
    monkeypatch.delenv("HEARTQA_EMAIL_LOCAL_PREVIEW", raising=False)

    def boom(*args, **kwargs):
        raise smtplib.SMTPAuthenticationError(535, b"SECRET_PASSWORD_LEAK")

    monkeypatch.setattr(smtplib, "SMTP_SSL", boom)
    res = client.post(
        "/api/auth/email-code",
        json={"email": "smtp-test@heartqa.edu.cn", "purpose": "register"},
    )
    assert res.status_code == 502
    assert "SECRET_PASSWORD_LEAK" not in res.text
    assert "smtp.internal.local" not in res.text

def test_smtp_ssl_uses_verified_certificate_context(client, monkeypatch):
    captured = {}

    class FakeSSL:
        def __init__(self, host, port, timeout=None, context=None):
            captured["context"] = context

        def __enter__(self):
            return self

        def __exit__(self, *exc):
            return False

        def login(self, user, password):
            pass

        def send_message(self, message):
            pass

    monkeypatch.setenv("SMTP_HOST", "smtp.heartqa.edu.cn")
    monkeypatch.setenv("SMTP_PORT", "465")
    monkeypatch.delenv("HEARTQA_EMAIL_LOCAL_PREVIEW", raising=False)
    monkeypatch.setattr(smtplib, "SMTP_SSL", FakeSSL)
    res = client.post(
        "/api/auth/email-code",
        json={"email": "tls465@heartqa.edu.cn", "purpose": "register"},
    )
    assert res.status_code == 200
    context = captured["context"]
    assert context is not None
    assert context.verify_mode == ssl.CERT_REQUIRED
    assert context.check_hostname is True


def test_smtp_starttls_uses_verified_certificate_context(client, monkeypatch):
    captured = {}

    class FakePlain:
        def __init__(self, host, port, timeout=None):
            pass

        def __enter__(self):
            return self

        def __exit__(self, *exc):
            return False

        def ehlo(self):
            pass

        def starttls(self, context=None):
            captured["context"] = context

        def login(self, user, password):
            pass

        def send_message(self, message):
            pass

    monkeypatch.setenv("SMTP_HOST", "smtp.heartqa.edu.cn")
    monkeypatch.setenv("SMTP_PORT", "587")
    monkeypatch.delenv("HEARTQA_EMAIL_LOCAL_PREVIEW", raising=False)
    monkeypatch.setattr(smtplib, "SMTP", FakePlain)
    res = client.post(
        "/api/auth/email-code",
        json={"email": "tls587@heartqa.edu.cn", "purpose": "register"},
    )
    assert res.status_code == 200
    context = captured["context"]
    assert context is not None
    assert context.verify_mode == ssl.CERT_REQUIRED
    assert context.check_hostname is True


def test_email_code_send_does_not_hold_database_write_lock(client, monkeypatch):
    monkeypatch.delenv("SMTP_HOST", raising=False)
    monkeypatch.setenv("HEARTQA_EMAIL_LOCAL_PREVIEW", "1")
    seen = {}

    def probe_send(email, purpose, code):
        # A second writer must be able to commit while the mail is "in flight".
        con = sqlite3.connect(store.path(), timeout=1, isolation_level=None)
        try:
            con.execute("BEGIN IMMEDIATE")
            con.execute(
                "INSERT INTO audit(actor,action,target) VALUES('probe','email_wait','x')"
            )
            con.commit()
            seen["wrote"] = True
        finally:
            con.close()
        return "local"

    monkeypatch.setattr(auth, "send_email_code", probe_send)
    res = client.post(
        "/api/auth/email-code",
        json={"email": "lockprobe@heartqa.edu.cn", "purpose": "register"},
    )
    assert res.status_code == 200
    assert seen == {"wrote": True}


def test_email_code_smtp_failure_releases_cooldown(client, monkeypatch):
    monkeypatch.setenv("SMTP_HOST", "smtp.internal.local")
    monkeypatch.setenv("SMTP_PORT", "465")
    monkeypatch.delenv("HEARTQA_EMAIL_LOCAL_PREVIEW", raising=False)

    def boom(*args, **kwargs):
        raise smtplib.SMTPAuthenticationError(535, b"bad")

    monkeypatch.setattr(smtplib, "SMTP_SSL", boom)
    first = client.post(
        "/api/auth/email-code",
        json={"email": "retry@heartqa.edu.cn", "purpose": "register"},
    )
    assert first.status_code == 502

    class FakeSSL:
        def __init__(self, *args, **kwargs):
            pass

        def __enter__(self):
            return self

        def __exit__(self, *exc):
            return False

        def login(self, *args):
            pass

        def send_message(self, *args):
            pass

    monkeypatch.setattr(smtplib, "SMTP_SSL", FakeSSL)
    second = client.post(
        "/api/auth/email-code",
        json={"email": "retry@heartqa.edu.cn", "purpose": "register"},
    )
    assert second.status_code == 200


def test_email_code_requests_are_rate_limited_per_client(client, monkeypatch):
    monkeypatch.delenv("SMTP_HOST", raising=False)
    monkeypatch.setenv("HEARTQA_EMAIL_LOCAL_PREVIEW", "1")
    monkeypatch.setattr(auth, "_ip_hits", {})
    monkeypatch.setattr(auth, "EMAIL_CODE_IP_LIMIT", 3)
    for index in range(3):
        res = client.post(
            "/api/auth/email-code",
            json={"email": f"throttle{index}@heartqa.edu.cn", "purpose": "register"},
        )
        assert res.status_code == 200
    blocked = client.post(
        "/api/auth/email-code",
        json={"email": "throttle3@heartqa.edu.cn", "purpose": "register"},
    )
    assert blocked.status_code == 429


def test_email_code_smtp_failure_restores_previous_valid_code(client, monkeypatch):
    monkeypatch.delenv("SMTP_HOST", raising=False)
    monkeypatch.setenv("HEARTQA_EMAIL_LOCAL_PREVIEW", "1")
    email = "resend-keep@heartqa.edu.cn"
    first = client.post(
        "/api/auth/email-code", json={"email": email, "purpose": "register"}
    )
    assert first.status_code == 200
    code = first.json()["preview_code"]
    with store.database(True) as db:
        db.execute(
            "UPDATE email_code SET sent_at=sent_at-61"
            " WHERE email=? AND purpose='register'",
            (email,),
        )
        previous = dict(
            db.execute(
                "SELECT code_hash,expires_at,sent_at,used,attempts FROM email_code"
                " WHERE email=? AND purpose='register'",
                (email,),
            ).fetchone()
        )

    monkeypatch.setenv("SMTP_HOST", "smtp.internal.local")
    monkeypatch.setenv("SMTP_PORT", "465")
    monkeypatch.delenv("HEARTQA_EMAIL_LOCAL_PREVIEW", raising=False)

    def boom(*args, **kwargs):
        raise smtplib.SMTPAuthenticationError(535, b"bad")

    monkeypatch.setattr(smtplib, "SMTP_SSL", boom)
    resent = client.post(
        "/api/auth/email-code", json={"email": email, "purpose": "register"}
    )
    assert resent.status_code == 502
    with store.database() as db:
        restored = db.execute(
            "SELECT code_hash,expires_at,sent_at,used,attempts FROM email_code"
            " WHERE email=? AND purpose='register'",
            (email,),
        ).fetchone()
    assert restored is not None
    assert dict(restored) == previous

    registered = client.post(
        "/api/auth/register",
        json={
            "username": "保留旧码",
            "password": uuid.uuid4().hex,
            "email": email,
            "email_code": code,
        },
    )
    assert registered.status_code == 201


def test_email_code_ip_buckets_are_bounded(client, monkeypatch):
    monkeypatch.setattr(auth, "_ip_hits", {})
    monkeypatch.setattr(auth, "EMAIL_CODE_IP_MAX_BUCKETS", 2, raising=False)

    def request(host):
        return SimpleNamespace(client=SimpleNamespace(host=host))

    auth._throttle_email_code(request("192.0.2.1"))
    auth._throttle_email_code(request("192.0.2.2"))
    with pytest.raises(HTTPException) as refused:
        auth._throttle_email_code(request("192.0.2.3"))
    assert refused.value.status_code == 429
    assert set(auth._ip_hits) == {"192.0.2.1", "192.0.2.2"}

    # An existing client is still admitted while the bucket table is full.
    auth._throttle_email_code(request("192.0.2.1"))
    assert set(auth._ip_hits) == {"192.0.2.1", "192.0.2.2"}

    # Once every bucket has fallen out of the window, they are reclaimed and
    # a new client is admitted again.
    stale = time.monotonic() - auth.EMAIL_CODE_IP_WINDOW - 1
    for host in ("192.0.2.1", "192.0.2.2"):
        auth._ip_hits[host] = [stale]
    auth._throttle_email_code(request("192.0.2.3"))
    assert set(auth._ip_hits) == {"192.0.2.3"}
