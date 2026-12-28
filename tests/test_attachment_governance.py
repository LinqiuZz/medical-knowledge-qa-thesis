"""Attachment resource limits, Zip-bomb/XXE defense, atomic quotas & cleanup tests (issue #34).

Uses synthetic small payloads and low test thresholds in temporary directories,
with zero cloud keys or external model calls.
"""

from __future__ import annotations

import asyncio
import functools
import io
import json
import os
import socket
import struct
import subprocess
import sys
import threading
import time
import zipfile
from uuid import uuid4

import httpx
import pytest
import uvicorn
from fastapi.testclient import TestClient
from PIL import Image
from pypdf import PdfWriter

from app import attachments, embeddings
from app.main import create_app


def _make_docx(
    xml_body: str | bytes, *, fake_file_size: int | None = None
) -> bytes:
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        zf.writestr("word/document.xml", xml_body)
    raw = bytearray(buf.getvalue())
    if fake_file_size is not None:
        local_idx = raw.find(b"PK\x03\x04")
        cd_idx = raw.find(b"PK\x01\x02")
        assert local_idx != -1 and cd_idx != -1
        struct.pack_into("<I", raw, local_idx + 22, fake_file_size)
        struct.pack_into("<I", raw, cd_idx + 24, fake_file_size)
    return bytes(raw)


def _make_png(width: int = 8, height: int = 8) -> bytes:
    buf = io.BytesIO()
    Image.new("RGB", (width, height), "navy").save(buf, "PNG")
    return buf.getvalue()


def _make_pdf(pages: int = 1) -> bytes:
    writer = PdfWriter()
    for _ in range(pages):
        writer.add_blank_page(width=200, height=200)
    buf = io.BytesIO()
    writer.write(buf)
    return buf.getvalue()


@functools.lru_cache(maxsize=8)
def _make_slow_pdf(
    ops_per_page: tuple[int, ...] = (800,), chunk: int = 20_000
) -> bytes:
    """Build a real PDF whose single-page ``extract_text`` blocks for seconds.

    Each page holds ``ops`` text-showing operators with one ``chunk``-character
    string.  Token counts stay tiny (so pypdf's stream parsing budget is not
    hit) while all the time is spent inside one ``extract_text`` call; no
    monkeypatching of the parser is involved.
    """
    n_pages = len(ops_per_page)
    page_ids = [4 + 2 * index for index in range(n_pages)]
    content_ids = [5 + 2 * index for index in range(n_pages)]
    kids = " ".join(f"{page_id} 0 R" for page_id in page_ids)
    objects = [
        b"<< /Type /Catalog /Pages 2 0 R >>",
        f"<< /Type /Pages /Kids [{kids}] /Count {n_pages} >>".encode("ascii"),
        b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    ]
    for page_id, content_id, ops in zip(page_ids, content_ids, ops_per_page):
        objects.append(
            f"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] "
            f"/Resources << /Font << /F1 3 0 R >> >> /Contents {content_id} 0 R >>".encode("ascii")
        )
        content = (b"BT /F1 12 Tf 72 720 Td (" + b"A" * chunk + b") Tj ET\n") * ops
        objects.append(
            b"<< /Length " + str(len(content)).encode("ascii") + b" >>\nstream\n" + content + b"endstream"
        )
    out = bytearray(b"%PDF-1.4\n")
    offsets = []
    for index, body in enumerate(objects, 1):
        offsets.append(len(out))
        out += f"{index} 0 obj\n".encode("ascii") + body + b"\nendobj\n"
    xref = len(out)
    out += f"xref\n0 {len(objects) + 1}\n".encode("ascii") + b"0000000000 65535 f \n"
    for offset in offsets:
        out += f"{offset:010d} 00000 n \n".encode("ascii")
    out += f"trailer\n<< /Size {len(objects) + 1} /Root 1 0 R >>\nstartxref\n{xref}\n%%EOF\n".encode("ascii")
    return bytes(out)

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
    for name in (
        "HEARTQA_LOGIN_PER_MINUTE",
        "HEARTQA_REGISTER_PER_MINUTE",
        "HEARTQA_GUEST_PER_MINUTE",
    ):
        monkeypatch.setenv(name, "1000")
    monkeypatch.setattr(attachments, "UPLOAD_PER_MINUTE_USER", 1000)
    monkeypatch.setattr(attachments, "UPLOAD_PER_MINUTE_GUEST", 1000)
    monkeypatch.setattr(attachments, "UPLOAD_PER_MINUTE_TOTAL", 1000)
    attachments.reset_runtime_state()
    with TestClient(create_app()) as c:
        yield c
    attachments.reset_runtime_state()


def _register(client, username: str) -> dict[str, str]:
    password = uuid4().hex
    resp = client.post(
        "/api/auth/register", json={"username": username, "password": password}
    )
    assert resp.status_code == 201
    return {"Authorization": "Bearer " + resp.json()["access_token"]}


def test_disconnected_http_upload_releases_storage_and_parse_slot(client, monkeypatch):
    parsing = threading.Event()
    disconnected = threading.Event()
    release = threading.Event()
    read_docx = attachments._docx_blocks

    def wait_for_disconnect(path, *, cancel):
        parsing.set()
        while not release.wait(0.01):
            if cancel.is_set():
                disconnected.set()
                break
        return read_docx(path, cancel=cancel)

    monkeypatch.setattr(attachments, "_docx_blocks", wait_for_disconnect)
    monkeypatch.setattr(attachments, "MAX_PARSE_CONCURRENCY", 1)
    monkeypatch.setattr(attachments, "MAX_GUEST_FILES", 1)
    root = attachments.directory()
    with socket.socket() as listener:
        listener.bind(("127.0.0.1", 0))
        port = listener.getsockname()[1]
        server = uvicorn.Server(
            uvicorn.Config(create_app(), lifespan="off", log_level="warning", ws="none")
        )
        worker = threading.Thread(target=server.run, kwargs={"sockets": [listener]}, daemon=True)
        worker.start()
        try:
            deadline = time.monotonic() + 5
            while not server.started and time.monotonic() < deadline:
                time.sleep(0.01)
            assert server.started
            payload = _make_docx(
                '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
                "<w:body/></w:document>"
            )
            body = (
                b'--sample\r\nContent-Disposition: form-data; name="file"; filename="sample.docx"\r\n'
                b'Content-Type: application/octet-stream\r\n\r\n' + payload + b'\r\n--sample--\r\n'
            )
            with socket.create_connection(("127.0.0.1", port), timeout=5) as connection:
                headers = (
                    "POST /api/attachments?semantic=false HTTP/1.1\r\nHost: localhost\r\n"
                    f"Content-Type: multipart/form-data; boundary=sample\r\nContent-Length: {len(body)}\r\n\r\n"
                )
                connection.sendall(headers.encode("ascii") + body)
                assert parsing.wait(5)
                connection.shutdown(socket.SHUT_RDWR)
            assert disconnected.wait(3), "the parser did not receive the client disconnect"
            deadline = time.monotonic() + 5
            while any(root.iterdir()) and time.monotonic() < deadline:
                time.sleep(0.01)
            assert not list(root.iterdir())
            followup = httpx.post(
                f"http://127.0.0.1:{port}/api/attachments?semantic=false",
                files={"file": ("next.txt", b"offline follow-up")},
                timeout=5,
            )
            assert followup.status_code == 200, followup.text
        finally:
            release.set()
            server.should_exit = True
            worker.join(10)
        assert not worker.is_alive()


def test_limits_endpoint_and_env_overrides(client):
    guest_resp = client.get("/api/attachments/limits")
    assert guest_resp.status_code == 200
    body = guest_resp.json()
    assert body["max_bytes"] == attachments.MAX_BYTES
    assert body["ttl_seconds"] == attachments.TTL_SECONDS
    assert body["guest_ttl_seconds"] == min(
        attachments.TTL_SECONDS, attachments.GUEST_TTL_SECONDS
    )
    assert body["effective"]["role"] == "guest"
    assert body["effective"]["ttl_seconds"] == body["guest_ttl_seconds"]
    assert ".pdf" in body["allowed_extensions"]

    alice = _register(client, "limits_alice")
    user_resp = client.get("/api/attachments/limits", headers=alice)
    assert user_resp.status_code == 200
    user_body = user_resp.json()
    assert user_body["effective"]["role"] == "user"
    assert user_body["effective"]["ttl_seconds"] == user_body["ttl_seconds"]
    assert user_body["effective"]["max_account_files"] == attachments.MAX_USER_FILES

    env = dict(os.environ)
    env.update(
        {
            "HEARTQA_ATTACHMENT_MAX_BYTES": "12345",
            "HEARTQA_ATTACHMENT_MAX_TOTAL_BYTES": "98765",
            "HEARTQA_ATTACHMENT_MAX_TOTAL_FILES": "88",
            "HEARTQA_ATTACHMENT_MAX_USER_BYTES": "54321",
            "HEARTQA_ATTACHMENT_USER_PER_MINUTE": "7",
            "HEARTQA_ATTACHMENT_TOTAL_PER_MINUTE": "25",
            "HEARTQA_ATTACHMENT_TTL_SECONDS": "600",
            "HEARTQA_ATTACHMENT_GUEST_TTL_SECONDS": "120",
        }
    )
    out = subprocess.check_output(
        [
            sys.executable,
            "-c",
            "import json; from app import attachments; print(json.dumps(attachments.limits()))",
        ],
        env=env,
        text=True,
    )
    cfg = json.loads(out)
    assert cfg["max_bytes"] == 12345
    assert cfg["max_total_bytes"] == 98765
    assert cfg["max_total_files"] == 88
    assert cfg["max_user_bytes"] == 54321
    assert cfg["upload_per_minute_user"] == 7
    assert cfg["upload_per_minute_total"] == 25
    assert cfg["ttl_seconds"] == 600
    assert cfg["guest_ttl_seconds"] == 120


def test_docx_zip_bomb_utf16_xxe_exact_boundary_and_element_cap(client, monkeypatch):
    monkeypatch.setattr(attachments, "MAX_DOCX_XML", 4096)
    monkeypatch.setattr(attachments, "MAX_DOCX_ELEMENTS", 20)

    # Valid small DOCX passes and exposes expires_at.
    small_xml = (
        '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
        "<w:body><w:p><w:r><w:t>正常教学段落</w:t></w:r></w:p></w:body></w:document>"
    )
    ok = client.post(
        "/api/attachments?semantic=false",
        files={"file": ("ok.docx", _make_docx(small_xml), "application/octet-stream")},
    )
    assert ok.status_code == 200
    meta = ok.json()
    assert meta["chunks"] == 1
    assert meta["expires_at"] > meta["created_at"]

    # Exact XML byte boundary == MAX_DOCX_XML passes without truncation.
    prefix = '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>'
    suffix = "</w:t></w:r></w:p></w:body></w:document>"
    exact_xml = prefix + ("B" * (4096 - len(prefix.encode()) - len(suffix.encode()))) + suffix
    assert len(exact_xml.encode("utf-8")) == 4096
    ok_exact = client.post(
        "/api/attachments?semantic=false",
        files={"file": ("exact.docx", _make_docx(exact_xml), "application/octet-stream")},
    )
    assert ok_exact.status_code == 200

    # Spoofed ZIP header claiming file_size=32 is rejected with zero orphans.
    bomb_xml = prefix + ("A" * 20000) + suffix
    bomb = _make_docx(bomb_xml, fake_file_size=32)
    resp = client.post(
        "/api/attachments?semantic=false",
        files={"file": ("bomb.docx", bomb, "application/octet-stream")},
    )
    assert resp.status_code in (413, 415)

    # Streaming inflation beyond MAX_DOCX_XML even when header file_size <= limit -> 413.
    read_calls: list[int] = []

    class InflatingStream:
        def __enter__(self):
            return self

        def __exit__(self, *args):
            return False

        def read(self, n=-1):
            read_calls.append(n)
            return b"X" * (n if n > 0 else 8192)

    stream_payload = _make_docx(small_xml)
    with monkeypatch.context() as patch:
        patch.setattr(zipfile.ZipFile, "open", lambda self, info, *a, **kw: InflatingStream())
        resp_stream = client.post(
            "/api/attachments?semantic=false",
            files={"file": ("stream-bomb.docx", stream_payload, "application/octet-stream")},
        )
    assert resp_stream.status_code == 413
    assert sum(read_calls) <= 4097

    # Element count > MAX_DOCX_ELEMENTS -> 413.
    many_xml = (
        '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'
        + "<w:p><w:r><w:t>x</w:t></w:r></w:p>" * 8
        + "</w:body></w:document>"
    )
    resp_elems = client.post(
        "/api/attachments?semantic=false",
        files={"file": ("elems.docx", _make_docx(many_xml), "application/octet-stream")},
    )
    assert resp_elems.status_code == 413

    # UTF-8, UTF-16LE, and UTF-16BE DTD/ENTITY injections are all rejected at parser level (415).
    xxe = '<?xml version="1.0"?><!DOCTYPE foo [<!ENTITY x "boom">]><w:document><t>&x;</t></w:document>'
    for encoding in ("utf-8", "utf-16", "utf-16-be"):
        encoded = xxe.encode(encoding)
        if encoding == "utf-16-be":
            encoded = b"\xfe\xff" + encoded
        resp_xxe = client.post(
            "/api/attachments?semantic=false",
            files={"file": (f"xxe-{encoding}.docx", _make_docx(encoded), "application/octet-stream")},
        )
        assert resp_xxe.status_code == 415

    assert attachments.inflight_snapshot() == {}
    assert len(list(attachments.directory().iterdir())) == 2


def test_text_pdf_and_image_boundaries_with_concurrent_image_safety(client, monkeypatch):
    monkeypatch.setattr(attachments, "MAX_TEXT_READ_BYTES", 64)
    monkeypatch.setattr(attachments, "MAX_IMAGE_PIXELS", 100)
    monkeypatch.setattr(attachments, "MAX_IMAGE_EDGE", 16)
    monkeypatch.setattr(attachments, "MAX_PDF_PAGES", 2)

    # Text: exact boundary (64 bytes) -> no truncation warning; > 64 bytes -> truncated warning; bad encoding -> 415.
    r_exact_txt = client.post(
        "/api/attachments?semantic=false",
        files={"file": ("exact.txt", b"a" * 64, "text/plain")},
    )
    assert r_exact_txt.status_code == 200 and r_exact_txt.json()["warning"] is None

    r_long_txt = client.post(
        "/api/attachments?semantic=false",
        files={"file": ("long.txt", ("心电图教学示例" * 40).encode("utf-8"), "text/plain")},
    )
    assert r_long_txt.status_code == 200 and r_long_txt.json()["warning"] is not None

    r_bad_txt = client.post(
        "/api/attachments?semantic=false",
        files={"file": ("bad.txt", b"\x80\x81\x82\x83\x84" * 7, "text/plain")},
    )
    assert r_bad_txt.status_code == 415

    # PDF: valid small (2 pages == MAX_PDF_PAGES), over-page (3 pages), corrupt (415).
    r_pdf_ok = client.post(
        "/api/attachments?semantic=false",
        files={"file": ("ok.pdf", _make_pdf(2), "application/pdf")},
    )
    assert r_pdf_ok.status_code == 200

    r_pdf_over = client.post(
        "/api/attachments?semantic=false",
        files={"file": ("over.pdf", _make_pdf(3), "application/pdf")},
    )
    assert r_pdf_over.status_code == 200
    assert "2 页" in (r_pdf_over.json()["warning"] or "")

    r_pdf_bad = client.post(
        "/api/attachments?semantic=false",
        files={"file": ("bad.pdf", b"%PDF-1.7\ncorrupted", "application/pdf")},
    )
    assert r_pdf_bad.status_code == 415

    # Image: exact pixel cap (10x10), over pixel cap (11x10 -> 413), over edge cap (17x2 -> 413), corrupt -> 415.
    r_img_ok = client.post(
        "/api/attachments?semantic=false",
        files={"file": ("ok.png", _make_png(10, 10), "image/png")},
    )
    assert r_img_ok.status_code == 200
    file_resp = client.get(r_img_ok.json()["url"])
    assert file_resp.status_code == 200
    assert "sandbox" in file_resp.headers.get("content-security-policy", "")

    assert (
        client.post(
            "/api/attachments?semantic=false",
            files={"file": ("big-px.png", _make_png(11, 10), "image/png")},
        ).status_code
        == 413
    )
    assert (
        client.post(
            "/api/attachments?semantic=false",
            files={"file": ("big-edge.png", _make_png(17, 2), "image/png")},
        ).status_code
        == 413
    )
    assert (
        client.post(
            "/api/attachments?semantic=false",
            files={"file": ("bad.png", b"\x89PNG\r\n\x1a\n" + b"\x00" * 16, "image/png")},
        ).status_code
        == 415
    )

    # Concurrent image validation must never leave Image.MAX_IMAGE_PIXELS mutated to None
    # and must consistently return 413 for oversized images.
    orig_limit = Image.MAX_IMAGE_PIXELS
    small_path = attachments.directory() / "probe_small.png"
    big_path = attachments.directory() / "probe_big.png"
    small_path.write_bytes(_make_png(8, 8))
    big_path.write_bytes(_make_png(12, 12))
    barrier = threading.Barrier(4)
    outcomes: list[int] = []

    def validate_worker(target):
        barrier.wait()
        try:
            attachments._validate_image(target)
            outcomes.append(200)
        except Exception as exc:
            outcomes.append(getattr(exc, "status_code", 500))

    threads = [
        threading.Thread(target=validate_worker, args=(small_path if i % 2 == 0 else big_path,))
        for i in range(4)
    ]
    for t in threads:
        t.start()
    for t in threads:
        t.join(timeout=5)
    small_path.unlink(missing_ok=True)
    big_path.unlink(missing_ok=True)
    assert Image.MAX_IMAGE_PIXELS == orig_limit
    assert sorted(outcomes) == [200, 200, 413, 413]


def test_cancelled_read_and_parse_release_slots_and_block_qa_and_embeddings(
    client, monkeypatch
):
    embed_calls = []
    monkeypatch.setattr(embeddings, "enabled", lambda: True)
    monkeypatch.setattr(embeddings, "embed_texts", lambda *a, **kw: embed_calls.append(1))
    monkeypatch.setattr(embeddings, "embed_image", lambda *a, **kw: embed_calls.append(1))

    # Rejected upload never calls embeddings and cannot enter QA/stream/compare.
    bad = client.post(
        "/api/attachments?semantic=true",
        files={"file": ("bad.png", b"\x89PNG\r\n\x1a\n" + b"\x00" * 16, "image/png")},
    )
    assert bad.status_code == 415
    assert embed_calls == []
    fake_id = uuid4().hex
    assert client.post("/api/qa", json={"question": "P波是什么？", "attachments": [fake_id]}).status_code == 404
    assert client.post("/api/qa/stream", json={"question": "P波是什么？", "attachments": [fake_id]}).status_code == 404
    assert client.post("/api/qa/compare", json={"question": "P波是什么？", "attachments": [fake_id]}).status_code == 404

    # Mid-read cancellation cleans temp dir and inflight quota.
    class CancellingUpload:
        filename = "midway.txt"

        def __init__(self):
            self.calls = 0
            self.closed = False

        async def read(self, size: int = -1) -> bytes:
            self.calls += 1
            if self.calls == 1:
                return b"first-chunk-"
            raise asyncio.CancelledError()

        async def close(self):
            self.closed = True

    upload = CancellingUpload()
    with pytest.raises(asyncio.CancelledError):
        asyncio.run(attachments.save(upload, owner="alice", semantic=True))
    assert upload.closed is True
    assert attachments.inflight_snapshot() == {}
    assert list(attachments.directory().iterdir()) == []
    assert embed_calls == []

    # Parse-stage cooperative cancellation skips metadata write, embeddings, and frees slot.
    monkeypatch.setattr(attachments, "MAX_PARSE_CONCURRENCY", 1)
    attachments.reset_runtime_state()
    cancel = threading.Event()
    cancel.set()
    folder = attachments.directory() / uuid4().hex
    folder.mkdir()
    src = folder / "source"
    src.write_bytes(b"hello")
    with pytest.raises(attachments._UploadCancelled):
        attachments._index(folder.name, "a.txt", "text", 5, folder, src, "alice", True, cancel)
    assert not folder.exists()
    assert embed_calls == []
    # Parse slot was released -> next upload succeeds.
    monkeypatch.setattr(embeddings, "enabled", lambda: False)
    after = client.post(
        "/api/attachments?semantic=false",
        files={"file": ("after.txt", b"ok", "text/plain")},
    )
    assert after.status_code == 200


def test_concurrent_quota_no_toctou_idempotent_delete_and_rate_limit(client, monkeypatch):
    alice = _register(client, "alice")
    bob = _register(client, "bob")

    monkeypatch.setattr(attachments, "MAX_USER_BYTES", 100)
    monkeypatch.setattr(attachments, "MAX_TOTAL_BYTES", 140)
    monkeypatch.setattr(attachments, "MAX_USER_FILES", 2)

    # Concurrent uploads from Alice (two 60B files -> 120B > 100B): at most 1 may succeed.
    barrier = threading.Barrier(2)
    statuses: list[int] = []

    def upload_60():
        barrier.wait()
        r = client.post(
            "/api/attachments?semantic=false",
            headers=alice,
            files={"file": ("c.txt", b"a" * 60, "text/plain")},
        )
        statuses.append(r.status_code)

    threads = [threading.Thread(target=upload_60) for _ in range(2)]
    for t in threads:
        t.start()
    for t in threads:
        t.join(timeout=5)
    assert sorted(statuses) == [200, 413]

    # Bob is isolated and can upload 60B (total 120 <= 140), but a second 30B hits global 140B.
    b1 = client.post(
        "/api/attachments?semantic=false",
        headers=bob,
        files={"file": ("b1.txt", b"b" * 60, "text/plain")},
    )
    assert b1.status_code == 200
    b2 = client.post(
        "/api/attachments?semantic=false",
        headers=bob,
        files={"file": ("b2.txt", b"b" * 30, "text/plain")},
    )
    assert b2.status_code == 413

    # Cross-account delete returns 404; owner delete is idempotent across repeated calls.
    bid = b1.json()["id"]
    assert client.delete(f"/api/attachments/{bid}", headers=alice).status_code == 404
    assert client.delete(f"/api/attachments/{bid}", headers=bob).json() == {"ok": True}
    assert client.delete(f"/api/attachments/{bid}", headers=bob).json() == {"ok": True}

    # Upload rate limit returns 429 with Retry-After and X-HeartQA-Retryable: true.
    monkeypatch.setattr(attachments, "UPLOAD_PER_MINUTE_USER", 1)
    attachments.reset_runtime_state()
    assert (
        client.post(
            "/api/attachments?semantic=false",
            headers=alice,
            files={"file": ("r1.txt", b"ok", "text/plain")},
        ).status_code
        == 200
    )
    limited = client.post(
        "/api/attachments?semantic=false",
        headers=alice,
        files={"file": ("r2.txt", b"ok", "text/plain")},
    )
    assert limited.status_code == 429
    assert int(limited.headers["retry-after"]) >= 1
    assert limited.headers["x-heartqa-retryable"] == "true"


def test_ttl_enforcement_round_robin_cleanup_and_orphan_grace(client, monkeypatch):
    monkeypatch.setattr(attachments, "TTL_SECONDS", 60)
    monkeypatch.setattr(attachments, "ORPHAN_GRACE_SECONDS", 3600)
    monkeypatch.setattr(attachments, "CLEANUP_INTERVAL_SECONDS", 300.0)
    root = attachments.directory()

    # 1) Seed 33 live directories (prefixed '0000...') + 5 expired directories ('ffff...').
    for i in range(33):
        aid = f"{i:032x}"
        d = root / aid
        d.mkdir()
        (d / "source").write_bytes(b"live")
        (d / "chunks.json").write_text("[]", "utf-8")
        (d / "meta.json").write_text(
            json.dumps({"id": aid, "owner": None, "size": 4, "created_at": time.time()}),
            "utf-8",
        )
    expired_ids = []
    for i in range(5):
        aid = f"ffff{i:028x}"
        expired_ids.append(aid)
        d = root / aid
        d.mkdir()
        (d / "source").write_bytes(b"old-data")
        (d / "chunks.json").write_text("[]", "utf-8")
        (d / "meta.json").write_text(
            json.dumps({"id": aid, "owner": None, "size": 8, "created_at": time.time() - 3600}),
            "utf-8",
        )

    # Even while throttled cleanup hasn't reached an expired ID, lazy TTL enforcement
    # blocks direct read, download and QA usage immediately (404).
    probe_expired = expired_ids[0]
    assert client.get(f"/api/attachments/{probe_expired}").status_code == 404
    assert client.post("/api/qa", json={"question": "P波是什么？", "attachments": [probe_expired]}).status_code == 404

    # Round-robin cursor advances past the 33 live directories instead of starving expired ones.
    pass1 = attachments.cleanup(force=True, batch_size=32)
    pass2 = attachments.cleanup(force=True, batch_size=32)
    assert pass1["scanned"] == 32
    assert pass2["removed"] >= 4
    for aid in expired_ids:
        assert not (root / aid).exists()
    # Second cleanup pass is idempotent with 0 removals.
    pass3 = attachments.cleanup(force=True, batch_size=0)
    assert pass3["removed"] == 0

    # 2) Orphan directory without meta.json past ORPHAN_GRACE_SECONDS (7200s) is removed
    # even when TTL_SECONDS is still 86400s.
    monkeypatch.setattr(attachments, "TTL_SECONDS", 86400)
    orphan = root / uuid4().hex
    orphan.mkdir()
    (orphan / "source").write_bytes(b"partial")
    old_ts = time.time() - 7200
    os.utime(orphan, (old_ts, old_ts))
    cleaned = attachments.cleanup(force=True, batch_size=0)
    assert cleaned["removed"] == 1
    assert not orphan.exists()


def test_parse_concurrency_limit_and_parse_timeouts_release_resources(client, monkeypatch):
    monkeypatch.setattr(attachments, "MAX_PARSE_CONCURRENCY", 1)
    monkeypatch.setattr(attachments, "PARSE_WAIT_SECONDS", 0.05)
    attachments.reset_runtime_state()

    entered = threading.Event()
    release = threading.Event()
    real_read = attachments._read_text

    def slow_read(path):
        entered.set()
        release.wait(timeout=5)
        return real_read(path)

    monkeypatch.setattr(attachments, "_read_text", slow_read)
    first_result = {}

    def worker():
        first_result["resp"] = client.post(
            "/api/attachments?semantic=false",
            files={"file": ("slow.txt", b"hello-slow", "text/plain")},
        )

    t = threading.Thread(target=worker)
    t.start()
    assert entered.wait(timeout=5)
    try:
        second = client.post(
            "/api/attachments?semantic=false",
            files={"file": ("busy.txt", b"hello-busy", "text/plain")},
        )
        assert second.status_code == 429
        assert int(second.headers["retry-after"]) >= 1
        assert second.headers["x-heartqa-retryable"] == "true"
        assert second.headers["x-heartqa-error-code"] == "parse_busy"
    finally:
        release.set()
        t.join(timeout=5)
    assert first_result["resp"].status_code == 200
    assert attachments.inflight_snapshot() == {}
    monkeypatch.setattr(attachments, "_read_text", real_read)

    # PDF parse deadline interrupts a real single-page blocking extract_text() call,
    # returns 408 (retryable), cleans the temp dir and frees the parse slot.
    existing_dirs = {path.name for path in attachments.directory().iterdir()}
    monkeypatch.setattr(attachments, "PARSE_TIMEOUT_SECONDS", 0.25)
    started = time.monotonic()
    pdf_timeout = client.post(
        "/api/attachments?semantic=false",
        files={"file": ("slow.pdf", _make_slow_pdf(), "application/pdf")},
    )
    assert time.monotonic() - started < 1.5, "PDF timeout did not interrupt the blocking parse"
    assert pdf_timeout.status_code == 408
    assert pdf_timeout.headers["x-heartqa-retryable"] == "true"
    assert pdf_timeout.headers["x-heartqa-error-code"] == "parse_timeout"
    assert attachments.inflight_snapshot() == {}
    assert {path.name for path in attachments.directory().iterdir()} == existing_dirs

    # DOCX parse timeout returns 408 (retryable), cleans temp dir and frees parse slot.
    monkeypatch.setattr(attachments, "PARSE_TIMEOUT_SECONDS", 0.05)
    small_xml = (
        '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
        "<w:body><w:p><w:r><w:t>ok</w:t></w:r></w:p></w:body></w:document>"
    )

    class SlowDocxStream:
        def __enter__(self):
            return self

        def __exit__(self, *args):
            return False

        def read(self, n=-1):
            time.sleep(0.08)
            return b"<w:document/>"

    docx_payload = _make_docx(small_xml)
    with monkeypatch.context() as patch:
        patch.setattr(zipfile.ZipFile, "open", lambda self, info, *a, **kw: SlowDocxStream())
        docx_timeout = client.post(
            "/api/attachments?semantic=false",
            files={"file": ("slow.docx", docx_payload, "application/octet-stream")},
        )
    assert docx_timeout.status_code == 408
    assert docx_timeout.headers["x-heartqa-retryable"] == "true"
    assert docx_timeout.headers["x-heartqa-error-code"] == "parse_timeout"
    assert attachments.inflight_snapshot() == {}

    # Slot is free so a normal upload succeeds immediately.
    monkeypatch.setattr(attachments, "PARSE_TIMEOUT_SECONDS", 15.0)
    follow = client.post(
        "/api/attachments?semantic=false",
        files={"file": ("after.txt", b"slot-free", "text/plain")},
    )
    assert follow.status_code == 200


@pytest.mark.parametrize(
    ("filename", "fmt", "payload"),
    [
        ("cancel.txt", "text", b"sample-text-data"),
        ("cancel.pdf", "pdf", _make_pdf(1)),
        ("cancel.png", "png", _make_png(8, 8)),
        (
            "cancel.docx",
            "docx",
            _make_docx(
                '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
                "<w:body><w:p><w:r><w:t>cancel</w:t></w:r></w:p></w:body></w:document>"
            ),
        ),
    ],
)
def test_mid_read_and_parse_cancellation_across_all_four_formats(
    tmp_path, monkeypatch, filename, fmt, payload
):
    monkeypatch.setenv("ECG_ATTACHMENT_DIR", str(tmp_path / f"cancel_{fmt}"))
    monkeypatch.setattr(attachments, "MAX_PARSE_CONCURRENCY", 1)
    monkeypatch.setattr(attachments, "UPLOAD_PER_MINUTE_USER", 100)
    monkeypatch.setattr(attachments, "UPLOAD_PER_MINUTE_TOTAL", 100)
    attachments.reset_runtime_state()

    class MidReadCancel:
        def __init__(self):
            self.filename = filename
            self.step = 0
            self.closed = False

        async def read(self, size: int = -1) -> bytes:
            self.step += 1
            if self.step == 1:
                return payload[: max(1, min(16, len(payload)))]
            raise asyncio.CancelledError()

        async def close(self):
            self.closed = True

    up = MidReadCancel()
    with pytest.raises(asyncio.CancelledError):
        asyncio.run(attachments.save(up, owner="alice", semantic=False))
    assert up.closed is True
    assert attachments.inflight_snapshot() == {}
    assert list(attachments.directory().iterdir()) == []

    # Parse-stage cooperative cancellation across all 4 formats releases dir and parse slot.
    folder = attachments.directory() / uuid4().hex
    folder.mkdir()
    src = folder / "source"
    src.write_bytes(payload)
    cancel = threading.Event()
    cancel.set()
    with pytest.raises(attachments._UploadCancelled):
        attachments._index(folder.name, filename, fmt, len(payload), folder, src, "alice", False, cancel)
    assert not folder.exists()
    assert attachments.inflight_snapshot() == {}
    # Confirm parse slot is released (acquire succeeds immediately).
    sem = attachments._parse_semaphore()
    assert sem.acquire(blocking=False) is True
    sem.release()


def test_guest_vs_user_retention_and_service_wide_file_and_rate_limits(client, monkeypatch):
    alice = _register(client, "ret_alice")
    bob = _register(client, "ret_bob")

    # 1) Guest retention (GUEST_TTL_SECONDS) is shorter than authenticated user retention (TTL_SECONDS).
    monkeypatch.setattr(attachments, "TTL_SECONDS", 3600)
    monkeypatch.setattr(attachments, "GUEST_TTL_SECONDS", 10)

    guest_up = client.post(
        "/api/attachments?semantic=false",
        files={"file": ("guest.txt", b"guest-data", "text/plain")},
    )
    user_up = client.post(
        "/api/attachments?semantic=false",
        headers=alice,
        files={"file": ("user.txt", b"user-data", "text/plain")},
    )
    assert guest_up.status_code == 200 and user_up.status_code == 200
    g_meta = guest_up.json()
    u_meta = user_up.json()
    assert g_meta["ttl_seconds"] == 10
    assert u_meta["ttl_seconds"] == 3600
    assert g_meta["expires_at"] < u_meta["expires_at"]

    # Backdate both created_at/expires_at by 30s: guest expires (>10s), user remains valid (<3600s).
    for aid, ttl in ((g_meta["id"], 10), (u_meta["id"], 3600)):
        meta_path = attachments.directory() / aid / "meta.json"
        data = json.loads(meta_path.read_text("utf-8"))
        data["created_at"] -= 30
        data["expires_at"] = data["created_at"] + ttl
        meta_path.write_text(json.dumps(data), "utf-8")

    assert client.get(f"/api/attachments/{g_meta['id']}").status_code == 404
    assert client.get(f"/api/attachments/{u_meta['id']}", headers=alice).status_code == 200

    # 2) Service-wide MAX_TOTAL_FILES applies across distinct accounts.
    monkeypatch.setattr(attachments, "MAX_TOTAL_FILES", 2)
    b1 = client.post(
        "/api/attachments?semantic=false",
        headers=bob,
        files={"file": ("b1.txt", b"ok", "text/plain")},
    )
    assert b1.status_code == 200
    b2 = client.post(
        "/api/attachments?semantic=false",
        headers=bob,
        files={"file": ("b2.txt", b"ok", "text/plain")},
    )
    assert b2.status_code == 413
    assert b2.headers["x-heartqa-error-code"] == "quota_total_files_exceeded"
    assert b2.headers["x-heartqa-retryable"] == "true"

    # 3) Service-wide UPLOAD_PER_MINUTE_TOTAL caps aggregate rate across users and guests.
    monkeypatch.setattr(attachments, "MAX_TOTAL_FILES", 100)
    monkeypatch.setattr(attachments, "UPLOAD_PER_MINUTE_USER", 100)
    monkeypatch.setattr(attachments, "UPLOAD_PER_MINUTE_GUEST", 100)
    monkeypatch.setattr(attachments, "UPLOAD_PER_MINUTE_TOTAL", 2)
    attachments.reset_runtime_state()
    assert (
        client.post(
            "/api/attachments?semantic=false",
            headers=alice,
            files={"file": ("t1.txt", b"1", "text/plain")},
        ).status_code
        == 200
    )
    assert (
        client.post(
            "/api/attachments?semantic=false",
            headers=bob,
            files={"file": ("t2.txt", b"2", "text/plain")},
        ).status_code
        == 200
    )
    throttled = client.post(
        "/api/attachments?semantic=false",
        files={"file": ("t3.txt", b"3", "text/plain")},
    )
    assert throttled.status_code == 429
    assert throttled.headers["x-heartqa-error-code"] == "service_rate_limited"
    assert throttled.headers["x-heartqa-retryable"] == "true"
    assert int(throttled.headers["retry-after"]) >= 1


def test_lifespan_background_cleaner_coexists_with_uploads_and_qa(tmp_path, monkeypatch):
    monkeypatch.setenv("ECG_DB", str(tmp_path / "bg.sqlite3"))
    monkeypatch.setenv("ECG_ATTACHMENT_DIR", str(tmp_path / "bg_uploads"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    for name in ("NEO4J_URI", "JEV_API_KEY", "TYPESAFE_API_KEY", "WEMM_API_KEY", "LINGSHU_API_KEY", "QWEN_RERANK_API_KEY"):
        monkeypatch.delenv(name, raising=False)
    monkeypatch.setattr(attachments, "TTL_SECONDS", 60)
    monkeypatch.setattr(attachments, "GUEST_TTL_SECONDS", 60)
    monkeypatch.setattr(attachments, "CLEANUP_INTERVAL_SECONDS", 0.06)
    monkeypatch.setattr(attachments, "CLEANUP_BATCH_SIZE", 2)
    monkeypatch.setattr(attachments, "UPLOAD_PER_MINUTE_GUEST", 1000)
    monkeypatch.setattr(attachments, "UPLOAD_PER_MINUTE_TOTAL", 1000)
    attachments.reset_runtime_state()

    root = attachments.directory()
    expired_ids = []
    for i in range(10):
        aid = f"eeee{i:028x}"
        expired_ids.append(aid)
        d = root / aid
        d.mkdir()
        (d / "source").write_bytes(b"expired-body")
        (d / "chunks.json").write_text("[]", "utf-8")
        (d / "meta.json").write_text(
            json.dumps({"id": aid, "owner": None, "size": 12, "created_at": time.time() - 3600}),
            "utf-8",
        )

    with TestClient(create_app()) as c:
        cleaner = c.app.state.attachment_cleaner
        # Live upload & QA succeed while the background cleaner sweeps expired batches.
        upload = c.post(
            "/api/attachments?semantic=false",
            files={"file": ("live.txt", "P波反映心房除极过程。".encode("utf-8"), "text/plain")},
        )
        assert upload.status_code == 200
        qa = c.post(
            "/api/qa",
            json={"question": "P波是什么？", "mode": "rag", "attachments": [upload.json()["id"]]},
        )
        assert qa.status_code == 200

        deadline = time.monotonic() + 5.0
        while time.monotonic() < deadline:
            if cleaner.runs >= 1 and all(not (root / aid).exists() for aid in expired_ids):
                break
            time.sleep(0.05)
        assert cleaner.runs >= 1
        for aid in expired_ids:
            assert not (root / aid).exists()
        assert (root / upload.json()["id"] / "meta.json").is_file()
    attachments.reset_runtime_state()


def test_compatibility_with_safety_screen_semantic_flag_and_peak_resource_budget(
    client, monkeypatch
):
    import tracemalloc

    embed_calls = []
    ref_calls = []
    monkeypatch.setattr(embeddings, "enabled", lambda: True)
    monkeypatch.setattr(embeddings, "embed_texts", lambda *a, **kw: embed_calls.append("text"))
    monkeypatch.setattr(embeddings, "embed_image", lambda *a, **kw: embed_calls.append("image"))

    # #35 compatibility: semantic=false skips external embeddings completely.
    up = client.post(
        "/api/attachments?semantic=false",
        files={"file": ("teaching.txt", "P波心房除极教学资料。".encode("utf-8"), "text/plain")},
    )
    assert up.status_code == 200
    assert embed_calls == []

    # #33 compatibility: urgent/clinical safety screen must not invoke attachment retrieval.
    real_report = attachments.references_report

    def spy_report(*args, **kwargs):
        ref_calls.append(args)
        return real_report(*args, **kwargs)

    monkeypatch.setattr(attachments, "references_report", spy_report)
    urgent = client.post(
        "/api/qa",
        json={
            "question": "我现在突然剧烈胸痛喘不上气怎么办？",
            "mode": "rag",
            "attachments": [up.json()["id"]],
        },
    )
    assert urgent.status_code == 200
    assert urgent.json()["status"] == "urgent"
    assert ref_calls == []

    # Desensitized peak resource & timing sanity check across all 4 formats.
    monkeypatch.setattr(attachments, "references_report", real_report)
    monkeypatch.setattr(embeddings, "enabled", lambda: False)
    tracemalloc.start()
    started = time.perf_counter()
    try:
        samples = [
            ("s.txt", b"P wave atrial depolarization", "text/plain"),
            ("s.pdf", _make_pdf(2), "application/pdf"),
            ("s.png", _make_png(16, 16), "image/png"),
            (
                "s.docx",
                _make_docx(
                    '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
                    "<w:body><w:p><w:r><w:t>QRS teaching note</w:t></w:r></w:p></w:body></w:document>"
                ),
                "application/octet-stream",
            ),
        ]
        ids = []
        for fname, raw, mime in samples:
            r = client.post("/api/attachments?semantic=false", files={"file": (fname, raw, mime)})
            assert r.status_code == 200
            ids.append(r.json()["id"])
        qa_resp = client.post(
            "/api/qa",
            json={"question": "P波是什么？", "mode": "rag", "attachments": ids},
        )
        assert qa_resp.status_code == 200
        _, peak_bytes = tracemalloc.get_traced_memory()
    finally:
        tracemalloc.stop()
    elapsed_ms = (time.perf_counter() - started) * 1000
    assert peak_bytes < 64 * 1024 * 1024
    assert elapsed_ms < 15_000
    assert attachments.inflight_snapshot() == {}


def test_commit_window_cancellation_cleans_committed_ledger_and_phantom_pruning(
    tmp_path, monkeypatch
):
    monkeypatch.setenv("ECG_ATTACHMENT_DIR", str(tmp_path / "commit_cancel"))
    monkeypatch.setattr(attachments, "MAX_USER_BYTES", 32)
    monkeypatch.setattr(attachments, "MAX_USER_FILES", 1)
    monkeypatch.setattr(attachments, "UPLOAD_PER_MINUTE_USER", 100)
    monkeypatch.setattr(attachments, "UPLOAD_PER_MINUTE_TOTAL", 100)
    attachments.reset_runtime_state()

    real_run = attachments.run_in_threadpool
    remove_offloaded = []

    async def cancel_after_index(func, *args, **kwargs):
        if func is attachments._index:
            # Execute _index to completion (writes meta.json & adds to _COMMITTED),
            # then simulate task cancellation right before `committed = True`.
            await real_run(func, *args, **kwargs)
            raise asyncio.CancelledError()
        if func is attachments._remove_dir:
            remove_offloaded.append(args[0])
        return await real_run(func, *args, **kwargs)

    monkeypatch.setattr(attachments, "run_in_threadpool", cancel_after_index)

    class SimpleUpload:
        def __init__(self, filename: str, payload: bytes):
            self.filename = filename
            self._payload = payload
            self._sent = False
            self.closed = False

        async def read(self, size: int = -1) -> bytes:
            if self._sent:
                return b""
            self._sent = True
            return self._payload

        async def close(self):
            self.closed = True

    up = SimpleUpload("race.txt", b"x" * 24)
    with pytest.raises(asyncio.CancelledError):
        asyncio.run(attachments.save(up, owner="alice", semantic=False))

    assert up.closed is True
    assert len(remove_offloaded) == 1
    assert attachments.inflight_snapshot() == {}
    assert attachments._COMMITTED == {}
    assert list(attachments.directory().iterdir()) == []

    # Quota was not leaked: Alice can immediately upload a full-quota file.
    monkeypatch.setattr(attachments, "run_in_threadpool", real_run)
    up2 = SimpleUpload("ok.txt", b"y" * 24)
    meta = asyncio.run(attachments.save(up2, owner="alice", semantic=False))
    assert meta["size"] == 24

    # Full cleanup prunes phantom _COMMITTED entries whose dirs disappeared, without touching _INFLIGHT.
    phantom_id = uuid4().hex
    inflight_id = uuid4().hex
    with attachments._LOCK:
        attachments._COMMITTED[phantom_id] = ("alice", 10)
        attachments._INFLIGHT[inflight_id] = ("bob", 10)
    try:
        attachments.cleanup(force=True, batch_size=0)
        with attachments._LOCK:
            assert phantom_id not in attachments._COMMITTED
            assert meta["id"] in attachments._COMMITTED
            assert inflight_id in attachments._INFLIGHT
    finally:
        with attachments._LOCK:
            attachments._INFLIGHT.pop(inflight_id, None)


def test_docx_streaming_element_cap_aborts_before_elementtree_dom(client, monkeypatch):
    import tracemalloc

    monkeypatch.setattr(attachments, "MAX_DOCX_XML", 2 * 1024 * 1024)
    monkeypatch.setattr(attachments, "MAX_DOCX_ELEMENTS", 100)

    xml_many = (
        '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'
        + "<w:p><w:r><w:t>a</w:t></w:r></w:p>" * 2000
        + "</w:body></w:document>"
    )
    payload = _make_docx(xml_many)

    fromstring_calls = []
    real_fromstring = attachments.ElementTree.fromstring

    def fail_if_called(raw):
        fromstring_calls.append(len(raw))
        return real_fromstring(raw)

    tracemalloc.start()
    try:
        with monkeypatch.context() as patch:
            patch.setattr(attachments.ElementTree, "fromstring", fail_if_called)
            resp = client.post(
                "/api/attachments?semantic=false",
                files={"file": ("many.docx", payload, "application/octet-stream")},
            )
        _, peak_bytes = tracemalloc.get_traced_memory()
    finally:
        tracemalloc.stop()

    assert resp.status_code == 413
    assert resp.headers["x-heartqa-error-code"] == "docx_elements_exceeded"
    assert fromstring_calls == []
    assert peak_bytes < 16 * 1024 * 1024
    assert list(attachments.directory().iterdir()) == []

    # Cooperative cancel and timeout checks inside _parse_xml_strict.
    raw_5000 = (
        b'<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
        + b"<a/>" * 5000
        + b"</w:document>"
    )
    cancel = threading.Event()
    cancel.set()
    with pytest.raises(attachments._UploadCancelled):
        attachments._parse_xml_strict(raw_5000, max_elements=10000, cancel=cancel)

    monkeypatch.setattr(attachments, "PARSE_TIMEOUT_SECONDS", 0.01)
    with pytest.raises(attachments.HTTPException) as exc_info:
        attachments._parse_xml_strict(
            raw_5000, max_elements=10000, started=time.monotonic() - 1.0
        )
    assert exc_info.value.status_code == 408
    assert exc_info.value.headers["X-HeartQA-Error-Code"] == "parse_timeout"


def test_pdf_single_page_and_page_cap_timeout_and_encrypted_pdf_error(client, monkeypatch):
    # 1) A real single-page PDF whose extract_text() takes seconds is killed at the
    # deadline (no monkeypatched sleep) and returns 408 parse_timeout.
    monkeypatch.setattr(attachments, "PARSE_TIMEOUT_SECONDS", 0.25)
    started = time.monotonic()
    r1 = client.post(
        "/api/attachments?semantic=false",
        files={"file": ("single-slow.pdf", _make_slow_pdf(), "application/pdf")},
    )
    assert time.monotonic() - started < 1.5
    assert r1.status_code == 408
    assert r1.headers["x-heartqa-error-code"] == "parse_timeout"
    assert attachments.inflight_snapshot() == {}
    assert list(attachments.directory().iterdir()) == []

    # 2) Multi-page PDF hitting MAX_PDF_PAGES whose second indexed page blocks past
    # the deadline -> 408 (not 200 truncated); the worker is killed mid-page.
    monkeypatch.setattr(attachments, "MAX_PDF_PAGES", 2)
    monkeypatch.setattr(attachments, "PARSE_TIMEOUT_SECONDS", 0.6)
    r2 = client.post(
        "/api/attachments?semantic=false",
        files={"file": ("cap-slow.pdf", _make_slow_pdf((1, 800, 1)), "application/pdf")},
    )
    assert r2.status_code == 408
    assert r2.headers["x-heartqa-error-code"] == "parse_timeout"
    assert attachments.inflight_snapshot() == {}
    assert list(attachments.directory().iterdir()) == []

    # 3) Password-protected encrypted PDF returns dedicated 415 message (not generic corrupt error).
    monkeypatch.setattr(attachments, "PARSE_TIMEOUT_SECONDS", 15.0)
    writer = PdfWriter()
    writer.add_blank_page(width=200, height=200)
    writer.encrypt("secret-pass")
    buf = io.BytesIO()
    writer.write(buf)
    r_enc = client.post(
        "/api/attachments?semantic=false",
        files={"file": ("locked.pdf", buf.getvalue(), "application/pdf")},
    )
    assert r_enc.status_code == 415
    assert "PDF 已加密" in r_enc.json()["detail"]
    assert r_enc.headers["x-heartqa-error-code"] == "pdf_encrypted"
    assert list(attachments.directory().iterdir()) == []


def test_pdf_blocking_parse_timeout_interrupts_worker_and_releases_slot_quota_dir(
    client, monkeypatch
):
    """Regression for round2 S-2: timeout must stop the parse, not reject afterwards."""
    monkeypatch.setattr(attachments, "MAX_PARSE_CONCURRENCY", 1)
    monkeypatch.setattr(attachments, "MAX_GUEST_FILES", 1)
    monkeypatch.setattr(attachments, "PARSE_TIMEOUT_SECONDS", 0.3)
    attachments.reset_runtime_state()
    root = attachments.directory()
    payload = _make_slow_pdf()  # ~16 MB, one extract_text() call takes ~4 s
    result: dict = {}
    timing: dict = {}

    def upload():
        started = time.monotonic()
        try:
            result["resp"] = client.post(
                "/api/attachments?semantic=false",
                files={"file": ("blocked.pdf", payload, "application/pdf")},
            )
        finally:
            timing["elapsed"] = time.monotonic() - started

    worker = threading.Thread(target=upload)
    worker.start()
    worker.join(timeout=2.0)
    assert not worker.is_alive(), "408 was returned only after extract_text() finished"
    assert timing["elapsed"] < 2.0
    assert result["resp"].status_code == 408
    assert result["resp"].headers["x-heartqa-error-code"] == "parse_timeout"
    assert result["resp"].headers["x-heartqa-retryable"] == "true"
    # Slot, in-flight quota reservation and source directory are already released.
    assert attachments.inflight_snapshot() == {}
    assert list(root.iterdir()) == []
    sem = attachments._parse_semaphore()
    assert sem.acquire(blocking=False) is True
    sem.release()
    # With MAX_GUEST_FILES=1 a leaked reservation would reject this with 413.
    follow = client.post(
        "/api/attachments?semantic=false",
        files={"file": ("after.txt", b"slot-free", "text/plain")},
    )
    assert follow.status_code == 200, follow.text
    assert attachments.inflight_snapshot() == {}


def test_pdf_blocking_parse_cancel_event_returns_499_and_releases_resources(
    tmp_path, monkeypatch
):
    monkeypatch.setenv("ECG_ATTACHMENT_DIR", str(tmp_path / "pdf_cancel"))
    monkeypatch.setattr(attachments, "MAX_PARSE_CONCURRENCY", 1)
    monkeypatch.setattr(attachments, "MAX_GUEST_FILES", 1)
    monkeypatch.setattr(attachments, "PARSE_TIMEOUT_SECONDS", 15.0)
    monkeypatch.setattr(attachments, "UPLOAD_PER_MINUTE_GUEST", 1000)
    monkeypatch.setattr(attachments, "UPLOAD_PER_MINUTE_TOTAL", 1000)
    attachments.reset_runtime_state()
    payload = _make_slow_pdf()
    cancel = threading.Event()
    outcome: dict = {}

    class OneShotUpload:
        filename = "blocked.pdf"

        def __init__(self, data: bytes):
            self._data = data
            self._sent = False
            self.closed = False

        async def read(self, size: int = -1) -> bytes:
            if self._sent:
                return b""
            self._sent = True
            return self._data

        async def close(self):
            self.closed = True

    upload = OneShotUpload(payload)

    def run_save():
        try:
            asyncio.run(attachments.save(upload, None, False, cancel=cancel))
            outcome["status"] = 200
        except attachments.HTTPException as exc:
            outcome["status"] = exc.status_code
            outcome["code"] = exc.headers.get("X-HeartQA-Error-Code")

    worker = threading.Thread(target=run_save)
    worker.start()
    deadline = time.monotonic() + 8
    while time.monotonic() < deadline:
        snap = attachments.inflight_snapshot()
        if snap and next(iter(snap.values()))[1] == len(payload):
            break
        time.sleep(0.01)
    else:
        raise AssertionError("upload body was never fully written")
    time.sleep(0.4)  # let the isolated parser enter its single extract_text() call
    cancelled_at = time.monotonic()
    cancel.set()
    worker.join(timeout=2.0)
    assert not worker.is_alive(), "cancel event did not interrupt the blocking PDF parse"
    assert time.monotonic() - cancelled_at < 2.0
    assert outcome["status"] == 499
    assert outcome.get("code") == "upload_cancelled"
    assert upload.closed is True
    assert attachments.inflight_snapshot() == {}
    assert list(attachments.directory().iterdir()) == []
    sem = attachments._parse_semaphore()
    assert sem.acquire(blocking=False) is True
    sem.release()


def test_pdf_blocking_parse_real_tcp_disconnect_frees_slot_quota_and_temp_files(
    client, monkeypatch
):
    monkeypatch.setattr(attachments, "MAX_PARSE_CONCURRENCY", 1)
    monkeypatch.setattr(attachments, "MAX_GUEST_FILES", 1)
    monkeypatch.setattr(attachments, "PARSE_TIMEOUT_SECONDS", 15.0)
    attachments.reset_runtime_state()
    root = attachments.directory()
    payload = _make_slow_pdf()
    with socket.socket() as listener:
        listener.bind(("127.0.0.1", 0))
        port = listener.getsockname()[1]
        server = uvicorn.Server(
            uvicorn.Config(create_app(), lifespan="off", log_level="warning", ws="none")
        )
        worker = threading.Thread(target=server.run, kwargs={"sockets": [listener]}, daemon=True)
        worker.start()
        try:
            deadline = time.monotonic() + 5
            while not server.started and time.monotonic() < deadline:
                time.sleep(0.01)
            assert server.started
            body = (
                b'--sample\r\nContent-Disposition: form-data; name="file"; filename="blocked.pdf"\r\n'
                b"Content-Type: application/pdf\r\n\r\n" + payload + b"\r\n--sample--\r\n"
            )
            with socket.create_connection(("127.0.0.1", port), timeout=5) as connection:
                headers = (
                    "POST /api/attachments?semantic=false HTTP/1.1\r\nHost: localhost\r\n"
                    f"Content-Type: multipart/form-data; boundary=sample\r\nContent-Length: {len(body)}\r\n\r\n"
                )
                connection.sendall(headers.encode("ascii") + body)
                deadline = time.monotonic() + 8
                uploaded = False
                while time.monotonic() < deadline:
                    for folder in root.iterdir():
                        source = folder / "source"
                        if source.is_file() and source.stat().st_size == len(payload):
                            uploaded = True
                    if uploaded:
                        break
                    time.sleep(0.01)
                assert uploaded, "upload did not finish writing the source"
                time.sleep(0.4)  # inside the blocking single-page extract_text() call
                assert attachments.inflight_snapshot() != {}
                connection.shutdown(socket.SHUT_RDWR)
            disconnected_at = time.monotonic()
            deadline = disconnected_at + 2.0
            while time.monotonic() < deadline:
                if attachments.inflight_snapshot() == {} and not any(root.iterdir()):
                    sem = attachments._parse_semaphore()
                    if sem.acquire(blocking=False):
                        sem.release()
                        break
                time.sleep(0.02)
            assert time.monotonic() - disconnected_at < 2.0
            assert attachments.inflight_snapshot() == {}
            assert list(root.iterdir()) == []
            sem = attachments._parse_semaphore()
            assert sem.acquire(blocking=False) is True
            sem.release()
            # MAX_GUEST_FILES=1 and the single parse slot: a leaked reservation or
            # still-running parse would reject this follow-up with 413/429.
            followup = httpx.post(
                f"http://127.0.0.1:{port}/api/attachments?semantic=false",
                files={"file": ("next.txt", b"offline follow-up", "text/plain")},
                timeout=5,
            )
            assert followup.status_code == 200, followup.text
        finally:
            server.should_exit = True
            worker.join(10)
    assert not worker.is_alive()


def test_slow_wemm_embedding_does_not_occupy_parse_slots(client, monkeypatch):
    monkeypatch.setattr(attachments, "MAX_PARSE_CONCURRENCY", 1)
    monkeypatch.setattr(attachments, "PARSE_WAIT_SECONDS", 0.05)
    attachments.reset_runtime_state()

    entered = threading.Event()
    release = threading.Event()

    def slow_embed_texts(texts):
        entered.set()
        release.wait(timeout=5)
        return [[1.0, 0.0] for _ in texts]

    monkeypatch.setattr(embeddings, "enabled", lambda: True)
    monkeypatch.setattr(embeddings, "embed_texts", slow_embed_texts)

    first = {}

    def upload_semantic():
        first["resp"] = client.post(
            "/api/attachments?semantic=true&consent_embedding=true",
            files={"file": ("wemm.txt", b"P wave atrial depolarization", "text/plain")},
        )

    t = threading.Thread(target=upload_semantic)
    t.start()
    assert entered.wait(timeout=5)
    try:
        # While slow WeMM network I/O is pending, local semantic=false upload must not hit 429 parse_busy.
        fast = client.post(
            "/api/attachments?semantic=false",
            files={"file": ("local.txt", b"QRS ventricular depolarization", "text/plain")},
        )
        assert fast.status_code == 200
    finally:
        release.set()
        t.join(timeout=5)

    assert first["resp"].status_code == 200
    assert first["resp"].json()["embedded"] is True
    assert attachments.inflight_snapshot() == {}


def test_cross_account_delete_inflight_returns_404_not_409(client, monkeypatch):
    alice = _register(client, "inflight_alice")
    bob = _register(client, "inflight_bob")

    entered = threading.Event()
    release = threading.Event()
    captured = {}
    real_read = attachments._read_text

    def blocking_read(path):
        captured["aid"] = path.parent.name
        entered.set()
        release.wait(timeout=5)
        return real_read(path)

    monkeypatch.setattr(attachments, "_read_text", blocking_read)
    result = {}

    def alice_upload():
        result["resp"] = client.post(
            "/api/attachments?semantic=false",
            headers=alice,
            files={"file": ("hold.txt", b"in-flight-body", "text/plain")},
        )

    t = threading.Thread(target=alice_upload)
    t.start()
    assert entered.wait(timeout=5)
    try:
        aid = captured["aid"]
        # Cross-account & guest must get 404 (never leak 409 for another user's in-flight upload).
        assert client.delete(f"/api/attachments/{aid}", headers=bob).status_code == 404
        assert client.delete(f"/api/attachments/{aid}").status_code == 404
        # Owner gets 409 while still in-flight.
        owner_del = client.delete(f"/api/attachments/{aid}", headers=alice)
        assert owner_del.status_code == 409
    finally:
        release.set()
        t.join(timeout=5)

    assert result["resp"].status_code == 200
    assert client.delete(f"/api/attachments/{captured['aid']}", headers=alice).status_code == 200


def test_quota_saturation_cooldown_prevents_full_cleanup_thundering_herd(client, monkeypatch):
    alice = _register(client, "herd_alice")
    monkeypatch.setattr(attachments, "MAX_USER_FILES", 1)
    monkeypatch.setattr(attachments, "FULL_CLEANUP_COOLDOWN_SECONDS", 2.0)
    attachments.reset_runtime_state()

    first = client.post(
        "/api/attachments?semantic=false",
        headers=alice,
        files={"file": ("seed.txt", b"seed", "text/plain")},
    )
    assert first.status_code == 200

    full_calls = []
    real_cleanup = attachments.cleanup

    def spy_cleanup(*args, **kwargs):
        if kwargs.get("force") and kwargs.get("batch_size") == 0:
            full_calls.append(1)
        return real_cleanup(*args, **kwargs)

    monkeypatch.setattr(attachments, "cleanup", spy_cleanup)
    barrier = threading.Barrier(6)
    statuses = []

    def flood():
        barrier.wait()
        r = client.post(
            "/api/attachments?semantic=false",
            headers=alice,
            files={"file": ("over.txt", b"x", "text/plain")},
        )
        statuses.append(r.status_code)

    threads = [threading.Thread(target=flood) for _ in range(6)]
    for t in threads:
        t.start()
    for t in threads:
        t.join(timeout=5)

    assert statuses == [413] * 6
    assert len(full_calls) == 1


def test_global_rate_limit_rejection_does_not_deduct_personal_window(client, monkeypatch):
    alice = _register(client, "rate_alice")
    bob = _register(client, "rate_bob")

    monkeypatch.setattr(attachments, "UPLOAD_PER_MINUTE_USER", 1)
    monkeypatch.setattr(attachments, "UPLOAD_PER_MINUTE_TOTAL", 1)
    attachments.reset_runtime_state()

    # Alice consumes the 1 global slot.
    assert (
        client.post(
            "/api/attachments?semantic=false",
            headers=alice,
            files={"file": ("a.txt", b"1", "text/plain")},
        ).status_code
        == 200
    )
    # Bob is rejected by the global rate limit, NOT his personal limit.
    denied = client.post(
        "/api/attachments?semantic=false",
        headers=bob,
        files={"file": ("b1.txt", b"2", "text/plain")},
    )
    assert denied.status_code == 429
    assert denied.headers["x-heartqa-error-code"] == "service_rate_limited"

    # Once global capacity opens up (without resetting Bob's personal window), Bob still has his 1 personal slot.
    monkeypatch.setattr(attachments, "UPLOAD_PER_MINUTE_TOTAL", 10)
    retry = client.post(
        "/api/attachments?semantic=false",
        headers=bob,
        files={"file": ("b2.txt", b"3", "text/plain")},
    )
    assert retry.status_code == 200


def test_corrupted_meta_missing_created_at_reclaimed_and_cleaner_skips_foreground_throttle(
    client, monkeypatch
):
    monkeypatch.setattr(attachments, "TTL_SECONDS", 86400)
    monkeypatch.setattr(attachments, "ORPHAN_GRACE_SECONDS", 3600)
    monkeypatch.setattr(attachments, "CLEANUP_INTERVAL_SECONDS", 300.0)
    root = attachments.directory()

    old_ts = time.time() - 7200
    missing_ts_dir = root / uuid4().hex
    missing_ts_dir.mkdir()
    (missing_ts_dir / "meta.json").write_text(json.dumps({"id": missing_ts_dir.name, "size": 5}), "utf-8")
    os.utime(missing_ts_dir, (old_ts, old_ts))

    bad_ts_dir = root / uuid4().hex
    bad_ts_dir.mkdir()
    (bad_ts_dir / "meta.json").write_text(
        json.dumps({"id": bad_ts_dir.name, "created_at": "invalid", "size": 5}), "utf-8"
    )
    os.utime(bad_ts_dir, (old_ts, old_ts))

    fresh_corrupt_dir = root / uuid4().hex
    fresh_corrupt_dir.mkdir()
    (fresh_corrupt_dir / "meta.json").write_text("{}", "utf-8")

    # Foreground cleanup sets _LAST_CLEANUP; AttachmentCleaner.run_once(force=False)
    # must still execute (not time-throttled) and reclaim both aged corrupted directories.
    attachments.cleanup(force=True, batch_size=0)
    assert not missing_ts_dir.exists()
    assert not bad_ts_dir.exists()
    assert fresh_corrupt_dir.exists()

    # Verify AttachmentCleaner skips _LAST_CLEANUP time throttle and does not count throttled runs.
    cleaner = attachments.AttachmentCleaner(interval=0.1, batch_size=10)
    report = cleaner.run_once(force=False)
    assert report["throttled"] is False
    assert cleaner.runs == 1

    # When _CLEANUP_LOCK is held, run_once(force=False) returns throttled=True without incrementing runs.
    assert attachments._CLEANUP_LOCK.acquire(blocking=False) is True
    try:
        skipped = cleaner.run_once(force=False)
        assert skipped["throttled"] is True
        assert cleaner.runs == 1
    finally:
        attachments._CLEANUP_LOCK.release()

    # Also verify references_report exposes expires_at consistently for text, image, and file references.
    r_txt = client.post("/api/attachments?semantic=false", files={"file": ("t.txt", b"P wave note", "text/plain")})
    r_img = client.post("/api/attachments?semantic=false", files={"file": ("i.png", _make_png(8, 8), "image/png")})
    r_file = client.post("/api/attachments?semantic=false", files={"file": ("f.txt", b"   \n", "text/plain")})
    refs, _ = attachments.references_report(
        [r_txt.json()["id"], r_img.json()["id"], r_file.json()["id"]],
        "P wave",
        semantic=False,
    )
    assert len(refs) == 3
    for ref in refs:
        assert isinstance(ref.get("expires_at"), (int, float))
        assert ref["expires_at"] > time.time()
