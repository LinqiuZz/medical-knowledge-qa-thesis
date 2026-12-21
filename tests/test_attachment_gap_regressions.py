"""Regression tests for gaps found while re-verifying issue #34 against PR #45.

Covers early-rejection UploadFile closing, non-finite float env configuration,
cross-account/in-flight attachment isolation from QA/meta/file endpoints, exact
raw-byte and per-owner file-count quota boundaries, and repeated idempotent
delete/cleanup behaviour.  Temp directories and synthetic payloads only.
"""

from __future__ import annotations

import asyncio
import json
import os
import subprocess
import sys
import threading
import time
import uuid

import pytest
from fastapi.testclient import TestClient

from app import attachments
from app.main import create_app


@pytest.fixture
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("ECG_DB", str(tmp_path / "qa.sqlite3"))
    monkeypatch.setenv("ECG_ATTACHMENT_DIR", str(tmp_path / "uploads"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    for name in (
        "NEO4J_URI",
        "JEV_API_KEY",
        "TYPESAFE_API_KEY",
        "WEMM_API_KEY",
        "LINGSHU_API_KEY",
        "QWEN_RERANK_API_KEY",
    ):
        monkeypatch.delenv(name, raising=False)
    monkeypatch.setattr(attachments, "UPLOAD_PER_MINUTE_USER", 1000)
    monkeypatch.setattr(attachments, "UPLOAD_PER_MINUTE_GUEST", 1000)
    monkeypatch.setattr(attachments, "UPLOAD_PER_MINUTE_TOTAL", 1000)
    attachments.reset_runtime_state()
    with TestClient(create_app()) as c:
        yield c
    attachments.reset_runtime_state()


def _register(client, username: str) -> dict[str, str]:
    password = uuid.uuid4().hex
    resp = client.post(
        "/api/auth/register", json={"username": username, "password": password}
    )
    assert resp.status_code == 201
    return {"Authorization": "Bearer " + resp.json()["access_token"]}


class _DummyUpload:
    def __init__(self, filename: str, payload: bytes = b"x"):
        self.filename = filename
        self._payload = payload
        self._sent = False
        self.closed = False

    async def read(self, size: int = -1) -> bytes:
        if self._sent:
            return b""
        self._sent = True
        return self._payload

    async def close(self) -> None:
        self.closed = True


def test_early_upload_rejections_always_close_upload_handle(tmp_path, monkeypatch):
    monkeypatch.setenv("ECG_ATTACHMENT_DIR", str(tmp_path / "uploads"))
    monkeypatch.setattr(attachments, "UPLOAD_PER_MINUTE_USER", 100)
    monkeypatch.setattr(attachments, "UPLOAD_PER_MINUTE_GUEST", 100)
    monkeypatch.setattr(attachments, "UPLOAD_PER_MINUTE_TOTAL", 100)
    attachments.reset_runtime_state()

    async def scenario():
        # Unsupported extension is rejected before the folder/try block.
        bad_ext = _DummyUpload("payload.exe", b"MZ")
        with pytest.raises(attachments.HTTPException) as exc:
            await attachments.save(bad_ext, None, False)
        assert exc.value.status_code == 415
        assert bad_ext.closed is True

        # Per-user upload rate rejection must still close the spooled upload.
        monkeypatch.setattr(attachments, "UPLOAD_PER_MINUTE_USER", 1)
        attachments.reset_runtime_state()
        first = _DummyUpload("first.txt", b"first")
        await attachments.save(first, "rate_alice", False)
        assert first.closed is True
        limited = _DummyUpload("second.txt", b"second")
        with pytest.raises(attachments.HTTPException) as exc:
            await attachments.save(limited, "rate_alice", False)
        assert exc.value.status_code == 429
        assert exc.value.headers["X-HeartQA-Error-Code"] == "rate_limited"
        assert limited.closed is True

        # Initial storage file-count rejection happens before folder creation.
        monkeypatch.setattr(attachments, "UPLOAD_PER_MINUTE_USER", 100)
        monkeypatch.setattr(attachments, "MAX_USER_FILES", 1)
        attachments.reset_runtime_state()
        first_file = _DummyUpload("one.txt", b"1")
        await attachments.save(first_file, "quota_bob", False)
        assert first_file.closed is True
        over_count = _DummyUpload("two.txt", b"2")
        with pytest.raises(attachments.HTTPException) as exc:
            await attachments.save(over_count, "quota_bob", False)
        assert exc.value.status_code == 413
        assert exc.value.headers["X-HeartQA-Error-Code"] == "quota_files_exceeded"
        assert over_count.closed is True
        assert attachments.inflight_snapshot() == {}

    asyncio.run(scenario())
    attachments.reset_runtime_state()


def test_non_finite_float_env_configuration_falls_back_to_defaults(monkeypatch):
    for raw in ("inf", "-inf", "nan", "NaN", "Infinity", "not-a-number"):
        monkeypatch.setenv("HEARTQA_ATTACHMENT_TEST_FLOAT", raw)
        assert attachments._env_float("HEARTQA_ATTACHMENT_TEST_FLOAT", 12.5) == 12.5
    monkeypatch.setenv("HEARTQA_ATTACHMENT_TEST_FLOAT", "2.5")
    assert attachments._env_float("HEARTQA_ATTACHMENT_TEST_FLOAT", 12.5) == 2.5
    monkeypatch.setenv("HEARTQA_ATTACHMENT_TEST_FLOAT", "-3")
    assert attachments._env_float("HEARTQA_ATTACHMENT_TEST_FLOAT", 12.5) == 0.05

    # With non-finite environment values the module limits keep safe defaults
    # and the background cleaner thread stays alive.
    env = dict(os.environ)
    env.update(
        {
            "HEARTQA_ATTACHMENT_PARSE_TIMEOUT": "inf",
            "HEARTQA_ATTACHMENT_PARSE_WAIT": "nan",
            "HEARTQA_ATTACHMENT_CLEANUP_INTERVAL": "inf",
            "HEARTQA_ATTACHMENT_FULL_CLEANUP_COOLDOWN": "-inf",
        }
    )
    script = (
        "import json, time\n"
        "from app import attachments\n"
        "cleaner = attachments.AttachmentCleaner()\n"
        "cleaner.start()\n"
        "time.sleep(0.1)\n"
        "alive = cleaner._thread is not None and cleaner._thread.is_alive()\n"
        "cleaner.stop()\n"
        "print(json.dumps({"
        "'limits': attachments.limits(), "
        "'parse_timeout': attachments.PARSE_TIMEOUT_SECONDS, "
        "'parse_wait': attachments.PARSE_WAIT_SECONDS, "
        "'cleanup_interval': attachments.CLEANUP_INTERVAL_SECONDS, "
        "'cooldown': attachments.FULL_CLEANUP_COOLDOWN_SECONDS, "
        "'alive': alive}))\n"
    )
    out = subprocess.check_output(
        [sys.executable, "-c", script], env=env, text=True
    )
    result = json.loads(out)
    assert result["parse_timeout"] == 15.0
    assert result["parse_wait"] == 5.0
    assert result["cleanup_interval"] == 30.0
    assert result["cooldown"] == 2.0
    assert result["limits"]["parse_timeout_seconds"] == 15.0
    assert result["limits"]["cleanup_interval_seconds"] == 30.0
    assert result["alive"] is True


def test_cross_account_and_inflight_attachment_ids_cannot_reach_qa_or_files(client, monkeypatch):
    alice = _register(client, "gap_alice")
    bob = _register(client, "gap_bob")
    uploaded = client.post(
        "/api/attachments?semantic=false",
        headers=alice,
        files={"file": ("alice.txt", b"P wave teaching note", "text/plain")},
    )
    assert uploaded.status_code == 200
    aid = uploaded.json()["id"]

    assert client.get(f"/api/attachments/{aid}", headers=alice).status_code == 200
    assert client.get(f"/api/attachments/{aid}/file", headers=alice).status_code == 200
    for headers in (bob, None):
        assert client.get(f"/api/attachments/{aid}", headers=headers).status_code == 404
        assert client.get(f"/api/attachments/{aid}/file", headers=headers).status_code == 404
        for path in ("/api/qa", "/api/qa/stream", "/api/qa/compare"):
            response = client.post(
                path,
                headers=headers,
                json={
                    "question": "P波是什么？",
                    "mode": "rag",
                    "attachments": [aid],
                },
            )
            assert response.status_code == 404, path
        assert client.delete(f"/api/attachments/{aid}", headers=headers).status_code == 404

    # While an upload is still in flight it has no committed metadata, so even
    # the owner cannot download it or route it into QA; other accounts get 404 too.
    entered = threading.Event()
    release = threading.Event()
    captured = {}
    real_read = attachments._read_text

    def blocking_read(path):
        captured["aid"] = path.parent.name
        entered.set()
        release.wait(timeout=10)
        return real_read(path)

    monkeypatch.setattr(attachments, "_read_text", blocking_read)
    result = {}

    def upload_inflight():
        result["resp"] = client.post(
            "/api/attachments?semantic=false",
            headers=alice,
            files={"file": ("inflight.txt", b"inflight content", "text/plain")},
        )

    worker = threading.Thread(target=upload_inflight)
    worker.start()
    try:
        assert entered.wait(timeout=10)
        in_aid = captured["aid"]
        assert attachments.inflight_snapshot() != {}
        for headers in (alice, bob, None):
            assert client.get(f"/api/attachments/{in_aid}/file", headers=headers).status_code == 404
            response = client.post(
                "/api/qa",
                headers=headers,
                json={"question": "P波是什么？", "mode": "rag", "attachments": [in_aid]},
            )
            assert response.status_code == 404
        assert client.delete(f"/api/attachments/{in_aid}", headers=alice).status_code == 409
        assert client.delete(f"/api/attachments/{in_aid}", headers=bob).status_code == 404
    finally:
        release.set()
        worker.join(timeout=10)
    assert result["resp"].status_code == 200
    assert attachments.inflight_snapshot() == {}

    done_aid = result["resp"].json()["id"]
    # Expire lazily and confirm QA/meta/file reject it and remove its directory.
    meta_path = attachments.directory() / done_aid / "meta.json"
    meta = json.loads(meta_path.read_text("utf-8"))
    meta["created_at"] -= 10_000
    meta["expires_at"] = meta["created_at"] + 60
    meta_path.write_text(json.dumps(meta), "utf-8")
    assert client.get(f"/api/attachments/{done_aid}/file", headers=alice).status_code == 404
    assert client.post(
        "/api/qa",
        headers=alice,
        json={"question": "P波是什么？", "mode": "rag", "attachments": [done_aid]},
    ).status_code == 404
    assert not (attachments.directory() / done_aid).exists()

    # Idempotent delete can be repeated and blocks later QA references.
    assert client.delete(f"/api/attachments/{aid}", headers=alice).json() == {"ok": True}
    assert client.delete(f"/api/attachments/{aid}", headers=alice).json() == {"ok": True}
    assert client.post(
        "/api/qa",
        headers=alice,
        json={"question": "P波是什么？", "mode": "rag", "attachments": [aid]},
    ).status_code == 404
    assert attachments.inflight_snapshot() == {}


def test_exact_byte_and_file_count_quota_boundaries(client, monkeypatch):
    monkeypatch.setattr(attachments, "MAX_BYTES", 16)
    exact = client.post(
        "/api/attachments?semantic=false",
        files={"file": ("exact.txt", b"a" * 16, "text/plain")},
    )
    assert exact.status_code == 200
    over = client.post(
        "/api/attachments?semantic=false",
        files={"file": ("over.txt", b"a" * 17, "text/plain")},
    )
    assert over.status_code == 413
    assert over.headers["x-heartqa-error-code"] == "file_too_large"
    assert over.headers["x-heartqa-retryable"] == "false"

    # Per-user exact bytes boundary and file count boundary.
    alice = _register(client, "bound_alice")
    monkeypatch.setattr(attachments, "MAX_BYTES", 1024)
    monkeypatch.setattr(attachments, "MAX_USER_BYTES", 10)
    monkeypatch.setattr(attachments, "MAX_USER_FILES", 2)
    attachments.reset_runtime_state()
    for aid in list(attachments.directory().iterdir()):
        attachments.purge(aid.name)
    attachments.reset_runtime_state()

    ten = client.post(
        "/api/attachments?semantic=false",
        headers=alice,
        files={"file": ("ten.txt", b"a" * 10, "text/plain")},
    )
    assert ten.status_code == 200
    eleven = client.post(
        "/api/attachments?semantic=false",
        headers=alice,
        files={"file": ("eleven.txt", b"a" * 11, "text/plain")},
    )
    assert eleven.status_code == 413
    assert eleven.headers["x-heartqa-error-code"] == "quota_user_bytes_exceeded"

    bob = _register(client, "bound_bob")
    first = client.post(
        "/api/attachments?semantic=false",
        headers=bob,
        files={"file": ("b1.txt", b"1", "text/plain")},
    )
    second = client.post(
        "/api/attachments?semantic=false",
        headers=bob,
        files={"file": ("b2.txt", b"2", "text/plain")},
    )
    assert first.status_code == second.status_code == 200
    third = client.post(
        "/api/attachments?semantic=false",
        headers=bob,
        files={"file": ("b3.txt", b"3", "text/plain")},
    )
    assert third.status_code == 413
    assert third.headers["x-heartqa-error-code"] == "quota_files_exceeded"
    assert third.headers["x-heartqa-retryable"] == "false"

    # Repeated cleanup passes stay idempotent while live files are retained.
    first_pass = attachments.cleanup(force=True, batch_size=0)
    second_pass = attachments.cleanup(force=True, batch_size=0)
    assert first_pass["removed"] == 0
    assert second_pass["removed"] == 0
    assert (attachments.directory() / ten.json()["id"] / "meta.json").is_file()
    assert attachments.inflight_snapshot() == {}