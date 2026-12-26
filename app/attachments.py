"""Request-scoped images and documents used as retrieval references.

Uploads are kept in their own directory rather than in the published corpus:
they are not evidence and must not silently become medical sources.  A
request references them by opaque IDs, and the QA response carries the
retrieved passages/images alongside (never instead of) published citations.

Resource governance (issue #34):
- Environment-configurable, format-aware caps for raw bytes, decompressed DOCX
  XML, XML elements, text read window, PDF pages/parse timeout, and image
  pixels/dimensions, with parser-level XML DTD/entity rejection.
- Lock-protected in-memory committed + in-flight quota ledger eliminating
  TOCTOU races and per-chunk disk scans on the event loop.
- Lazy TTL enforcement in ``_load_meta`` paired with round-robin batched
  cleanup and cooperative cancellation during threadpool parsing.  PDF text
  extraction runs in a killable child process so a timeout or client disconnect
  also bounds a single wedged ``pypdf`` call.
"""

from __future__ import annotations

import json
import math
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
import uuid
import zipfile
from collections import Counter
from pathlib import Path
from threading import BoundedSemaphore, Event, Lock, Thread
import warnings
from xml.etree import ElementTree
from xml.parsers import expat

from fastapi import HTTPException, UploadFile
from PIL import Image, UnidentifiedImageError
from starlette.concurrency import run_in_threadpool

from . import embeddings, gateway, store


def _env_int(name: str, default: int, *, minimum: int = 1) -> int:
    raw = os.getenv(name, "").strip()
    if not raw:
        return default
    try:
        value = int(raw)
    except ValueError:
        return default
    return max(minimum, value)


def _env_float(name: str, default: float, *, minimum: float = 0.05) -> float:
    raw = os.getenv(name, "").strip()
    if not raw:
        return default
    try:
        value = float(raw)
    except ValueError:
        return default
    return max(minimum, value)


# One file per upload, five attachments per question.  The request body
# ASGI policy caps multipart bytes before parsing; the streaming check
# below is the authoritative limit.
MAX_BYTES = _env_int("HEARTQA_ATTACHMENT_MAX_BYTES", 50 * 1024 * 1024)
MAX_FILES = 5
MAX_REFERENCES = 9
MAX_TEXT_REFERENCES = 4
MAX_CHUNKS = 400
MAX_INDEX_CHARS = 400_000
MAX_TEXT_READ_BYTES = _env_int(
    "HEARTQA_ATTACHMENT_MAX_TEXT_READ_BYTES", 2 * 1024 * 1024
)
MAX_PDF_PAGES = _env_int("HEARTQA_ATTACHMENT_MAX_PDF_PAGES", 200)
MAX_DOCX_XML = _env_int("HEARTQA_ATTACHMENT_MAX_DOCX_XML", 16 * 1024 * 1024)
MAX_DOCX_ELEMENTS = _env_int("HEARTQA_ATTACHMENT_MAX_DOCX_ELEMENTS", 200_000)
MAX_IMAGE_PIXELS = _env_int("HEARTQA_ATTACHMENT_MAX_IMAGE_PIXELS", 25_000_000)
MAX_IMAGE_EDGE = _env_int("HEARTQA_ATTACHMENT_MAX_IMAGE_EDGE", 12_000)
PARSE_TIMEOUT_SECONDS = _env_float("HEARTQA_ATTACHMENT_PARSE_TIMEOUT", 15.0)
MAX_PARSE_CONCURRENCY = _env_int("HEARTQA_ATTACHMENT_PARSE_CONCURRENCY", 4)
PARSE_WAIT_SECONDS = _env_float("HEARTQA_ATTACHMENT_PARSE_WAIT", 5.0)
_PDF_WORKER = Path(__file__).with_name("pdf_worker.py")
_PDF_POLL_SECONDS = 0.02
_PDF_TERMINATE_GRACE_SECONDS = 0.5
CHUNK_CHARS = 900
CHUNK_OVERLAP = 80
TTL_SECONDS = _env_int("HEARTQA_ATTACHMENT_TTL_SECONDS", 24 * 60 * 60)
GUEST_TTL_SECONDS = _env_int("HEARTQA_ATTACHMENT_GUEST_TTL_SECONDS", 2 * 60 * 60)
ORPHAN_GRACE_SECONDS = _env_int("HEARTQA_ATTACHMENT_ORPHAN_GRACE_SECONDS", 3600)
CLEANUP_INTERVAL_SECONDS = _env_float("HEARTQA_ATTACHMENT_CLEANUP_INTERVAL", 30.0)
CLEANUP_BATCH_SIZE = _env_int("HEARTQA_ATTACHMENT_CLEANUP_BATCH", 32)
FULL_CLEANUP_COOLDOWN_SECONDS = _env_float(
    "HEARTQA_ATTACHMENT_FULL_CLEANUP_COOLDOWN", 2.0
)

# Storage and rate quotas (configurable via HEARTQA_ATTACHMENT_* env vars or monkeypatch).
MAX_TOTAL_BYTES = _env_int(
    "HEARTQA_ATTACHMENT_MAX_TOTAL_BYTES", 1024 * 1024 * 1024
)
MAX_TOTAL_FILES = _env_int("HEARTQA_ATTACHMENT_MAX_TOTAL_FILES", 500)
MAX_USER_BYTES = _env_int("HEARTQA_ATTACHMENT_MAX_USER_BYTES", 200 * 1024 * 1024)
MAX_GUEST_BYTES = _env_int("HEARTQA_ATTACHMENT_MAX_GUEST_BYTES", 100 * 1024 * 1024)
MAX_USER_FILES = _env_int("HEARTQA_ATTACHMENT_MAX_USER_FILES", 40)
MAX_GUEST_FILES = _env_int("HEARTQA_ATTACHMENT_MAX_GUEST_FILES", 20)
UPLOAD_PER_MINUTE_USER = _env_int("HEARTQA_ATTACHMENT_USER_PER_MINUTE", 30)
UPLOAD_PER_MINUTE_GUEST = _env_int("HEARTQA_ATTACHMENT_GUEST_PER_MINUTE", 15)
UPLOAD_PER_MINUTE_TOTAL = _env_int("HEARTQA_ATTACHMENT_TOTAL_PER_MINUTE", 120)

_IMAGE_FORMATS = {
    "png": "image/png",
    "jpeg": "image/jpeg",
    "gif": "image/gif",
    "webp": "image/webp",
}
_ALLOWED = {
    ".png": "png",
    ".jpg": "jpeg",
    ".jpeg": "jpeg",
    ".gif": "gif",
    ".webp": "webp",
    ".pdf": "pdf",
    ".docx": "docx",
    ".txt": "text",
    ".md": "text",
    ".markdown": "text",
    ".csv": "text",
    ".json": "text",
}
_MEDIA = {
    **_IMAGE_FORMATS,
    "pdf": "application/pdf",
    "docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "text": "text/plain; charset=utf-8",
}
_ID = re.compile(r"^[0-9a-f]{32}$")

_LOCK = Lock()
_RATE_LOCK = Lock()
_IMAGE_LOCK = Lock()
_CLEANUP_LOCK = Lock()
_LAST_CLEANUP = 0.0
_LAST_FULL_CLEANUP = float("-inf")
_CLEANUP_CURSOR: str | None = None
_COMMITTED_DIR: Path | None = None
_COMMITTED: dict[str, tuple[str | None, int]] = {}
_INFLIGHT: dict[str, tuple[str | None, int]] = {}
_PARSE_SLOTS = BoundedSemaphore(MAX_PARSE_CONCURRENCY)
_USER_UPLOAD_WINDOW = gateway.Window(UPLOAD_PER_MINUTE_USER)
_GUEST_UPLOAD_WINDOW = gateway.Window(UPLOAD_PER_MINUTE_GUEST)
_TOTAL_UPLOAD_WINDOW = gateway.Window(UPLOAD_PER_MINUTE_TOTAL)
_ACTIVE_PARSE_LIMIT = MAX_PARSE_CONCURRENCY


class _UnsafeXmlError(ValueError):
    """Raised by the Expat parser when DTD or entity declarations appear."""


class _UploadCancelled(Exception):
    """Raised cooperatively inside threadpool parsing when a request aborts."""


def _error(
    status: int,
    detail: str,
    *,
    retryable: bool,
    retry_after: int | None = None,
    code: str = "attachment_error",
) -> HTTPException:
    headers = {
        "X-HeartQA-Retryable": "true" if retryable else "false",
        "X-HeartQA-Error-Code": code,
    }
    if retry_after is not None:
        headers["Retry-After"] = str(max(1, int(retry_after)))
    return HTTPException(status, detail, headers=headers)


def _ttl_for(owner: str | None) -> int:
    """Return effective retention seconds for an authenticated user or guest."""
    base = max(1, int(TTL_SECONDS))
    if owner is None:
        return min(base, max(1, int(GUEST_TTL_SECONDS)))
    return base


def too_large_message(limit_bytes: int | None = None) -> str:
    """Format a human-readable single-file size error shared by ASGI policy and save()."""
    cap = MAX_BYTES if limit_bytes is None else int(limit_bytes)
    if cap >= 1024 * 1024 and cap % (1024 * 1024) == 0:
        span = f"{cap // (1024 * 1024)} MB"
    elif cap >= 1024 * 1024:
        span = f"{cap / (1024 * 1024):.1f} MB（{cap} 字节）"
    else:
        span = f"{cap} 字节"
    return f"单个附件不能超过 {span}，请压缩或拆分文件后重新上传。"


def _parse_semaphore() -> BoundedSemaphore:
    """Return the active parse concurrency semaphore, adapting if tests lower MAX_PARSE_CONCURRENCY."""
    global _PARSE_SLOTS, _ACTIVE_PARSE_LIMIT
    with _LOCK:
        if _ACTIVE_PARSE_LIMIT != MAX_PARSE_CONCURRENCY:
            _ACTIVE_PARSE_LIMIT = max(1, int(MAX_PARSE_CONCURRENCY))
            _PARSE_SLOTS = BoundedSemaphore(_ACTIVE_PARSE_LIMIT)
        return _PARSE_SLOTS


def reset_runtime_state() -> None:
    """Reset in-memory quota ledger, rate windows, cleanup cursor and parse slots."""
    global _LAST_CLEANUP, _LAST_FULL_CLEANUP, _CLEANUP_CURSOR, _COMMITTED_DIR
    global _USER_UPLOAD_WINDOW, _GUEST_UPLOAD_WINDOW, _TOTAL_UPLOAD_WINDOW
    global _PARSE_SLOTS, _ACTIVE_PARSE_LIMIT
    with _LOCK:
        _INFLIGHT.clear()
        _COMMITTED.clear()
        _COMMITTED_DIR = None
        _LAST_CLEANUP = 0.0
        _LAST_FULL_CLEANUP = float("-inf")
        _CLEANUP_CURSOR = None
        _ACTIVE_PARSE_LIMIT = max(1, int(MAX_PARSE_CONCURRENCY))
        _PARSE_SLOTS = BoundedSemaphore(_ACTIVE_PARSE_LIMIT)
        with _RATE_LOCK:
            _USER_UPLOAD_WINDOW = gateway.Window(max(1, int(UPLOAD_PER_MINUTE_USER)))
            _GUEST_UPLOAD_WINDOW = gateway.Window(max(1, int(UPLOAD_PER_MINUTE_GUEST)))
            _TOTAL_UPLOAD_WINDOW = gateway.Window(max(1, int(UPLOAD_PER_MINUTE_TOTAL)))


def limits(*, authenticated: bool | None = None) -> dict:
    """Expose effective attachment limits for client UX and operational inspection."""
    guest_ttl = _ttl_for(None)
    user_ttl = _ttl_for("user")
    payload = {
        "allowed_extensions": sorted(_ALLOWED),
        "supported_formats": {
            "images": sorted(ext for ext, fmt in _ALLOWED.items() if fmt in _IMAGE_FORMATS),
            "documents": sorted(
                ext for ext, fmt in _ALLOWED.items() if fmt not in _IMAGE_FORMATS
            ),
        },
        "max_bytes": MAX_BYTES,
        "max_files_per_question": MAX_FILES,
        "max_text_read_bytes": MAX_TEXT_READ_BYTES,
        "max_pdf_pages": MAX_PDF_PAGES,
        "max_docx_xml_bytes": MAX_DOCX_XML,
        "max_docx_elements": MAX_DOCX_ELEMENTS,
        "max_image_pixels": MAX_IMAGE_PIXELS,
        "max_image_edge": MAX_IMAGE_EDGE,
        "parse_timeout_seconds": PARSE_TIMEOUT_SECONDS,
        "max_parse_concurrency": MAX_PARSE_CONCURRENCY,
        "ttl_seconds": user_ttl,
        "guest_ttl_seconds": guest_ttl,
        "orphan_grace_seconds": ORPHAN_GRACE_SECONDS,
        "cleanup_interval_seconds": CLEANUP_INTERVAL_SECONDS,
        "cleanup_batch_size": CLEANUP_BATCH_SIZE,
        "max_total_bytes": MAX_TOTAL_BYTES,
        "max_total_files": MAX_TOTAL_FILES,
        "max_user_bytes": MAX_USER_BYTES,
        "max_guest_bytes": MAX_GUEST_BYTES,
        "max_user_files": MAX_USER_FILES,
        "max_guest_files": MAX_GUEST_FILES,
        "upload_per_minute_user": UPLOAD_PER_MINUTE_USER,
        "upload_per_minute_guest": UPLOAD_PER_MINUTE_GUEST,
        "upload_per_minute_total": UPLOAD_PER_MINUTE_TOTAL,
    }
    if authenticated is not None:
        payload["effective"] = {
            "role": "user" if authenticated else "guest",
            "ttl_seconds": user_ttl if authenticated else guest_ttl,
            "max_account_bytes": MAX_USER_BYTES if authenticated else MAX_GUEST_BYTES,
            "max_account_files": MAX_USER_FILES if authenticated else MAX_GUEST_FILES,
            "upload_per_minute": (
                UPLOAD_PER_MINUTE_USER if authenticated else UPLOAD_PER_MINUTE_GUEST
            ),
        }
    return payload


def inflight_snapshot() -> dict[str, tuple[str | None, int]]:
    """Return a copy of currently reserved in-flight uploads (for diagnostics/tests)."""
    with _LOCK:
        return dict(_INFLIGHT)


def directory() -> Path:
    """Directory for uploads, overridable for tests and isolated deployments."""
    path = Path(
        os.getenv("ECG_ATTACHMENT_DIR", str(store.ROOT / "runtime" / "attachments"))
    ).resolve()
    path.mkdir(parents=True, exist_ok=True)
    return path


def _ensure_ledger_locked(folder: Path) -> None:
    """Hydrate the in-memory committed usage index once per attachment directory."""
    global _COMMITTED_DIR
    if _COMMITTED_DIR == folder:
        return
    _COMMITTED.clear()
    try:
        children = list(folder.iterdir())
    except OSError:
        _COMMITTED_DIR = folder
        return
    for child in children:
        if not child.is_dir() or not _ID.fullmatch(child.name):
            continue
        meta_path = child / "meta.json"
        try:
            data = json.loads(meta_path.read_text("utf-8"))
            size = max(0, int(data.get("size", 0)))
            owner = data.get("owner")
        except (OSError, ValueError, TypeError):
            continue
        _COMMITTED[child.name] = (owner, size)
    _COMMITTED_DIR = folder


def _check_id(value: str) -> str:
    if not isinstance(value, str) or not _ID.fullmatch(value):
        raise _error(404, "附件不存在或已过期，请重新上传。", retryable=False)
    return value


def _url(aid: str) -> str:
    return f"/api/attachments/{aid}/file"


def _write_json(path: Path, value) -> None:
    temporary = path.with_name(path.name + ".tmp")
    temporary.write_text(
        json.dumps(value, ensure_ascii=False, separators=(",", ":")), "utf-8"
    )
    os.replace(temporary, path)


def _is_expired(meta: dict, now: float | None = None) -> bool:
    created = meta.get("created_at")
    if not isinstance(created, (int, float)) or isinstance(created, bool):
        return False
    current = time.time() if now is None else now
    ttl = _ttl_for(meta.get("owner"))
    if (current - float(created)) > ttl:
        return True
    expires = meta.get("expires_at")
    if (
        isinstance(expires, (int, float))
        and not isinstance(expires, bool)
        and current > float(expires)
    ):
        return True
    return False


def _remove_dir(folder: Path) -> bool:
    for attempt in range(4):
        shutil.rmtree(folder, ignore_errors=True)
        if not folder.exists():
            return True
        if attempt < 3:
            time.sleep(0.005)
    return not folder.exists()


def _load_meta(aid: str) -> dict:
    aid = _check_id(aid)
    folder = directory() / aid
    path = folder / "meta.json"
    try:
        meta = json.loads(path.read_text("utf-8"))
    except (OSError, ValueError, TypeError):
        raise _error(404, "附件不存在或已过期，请重新上传。", retryable=False) from None
    if not isinstance(meta, dict) or meta.get("id") != aid:
        raise _error(404, "附件不存在或已过期，请重新上传。", retryable=False)
    if _is_expired(meta):
        # Enforce TTL strictly even between throttled/batched cleanup passes.
        if _remove_dir(folder):
            with _LOCK:
                if _COMMITTED_DIR == folder.parent:
                    _COMMITTED.pop(aid, None)
        raise _error(404, "附件不存在或已过期，请重新上传。", retryable=False)
    return meta


def _load_chunks(aid: str) -> list[dict]:
    path = directory() / aid / "chunks.json"
    try:
        value = json.loads(path.read_text("utf-8"))
    except (OSError, ValueError, TypeError):
        return []
    if not isinstance(value, list):
        return []
    return [
        item
        for item in value
        if isinstance(item, dict) and isinstance(item.get("text"), str) and item["text"]
    ]


def _expires_at(meta: dict) -> float | None:
    created = meta.get("created_at")
    if not isinstance(created, (int, float)) or isinstance(created, bool):
        return None
    computed = float(created) + _ttl_for(meta.get("owner"))
    stored = meta.get("expires_at")
    if isinstance(stored, (int, float)) and not isinstance(stored, bool):
        return min(float(stored), computed)
    return computed


def _public(meta: dict) -> dict:
    fields = (
        "id",
        "name",
        "kind",
        "format",
        "size",
        "content_type",
        "url",
        "chars",
        "chunks",
        "warning",
        "embedded",
        "created_at",
    )
    result = {key: meta.get(key) for key in fields}
    ttl = _ttl_for(meta.get("owner"))
    result["expires_at"] = _expires_at(meta)
    result["ttl_seconds"] = ttl
    result["has_text"] = bool(meta.get("chunks"))
    result["processing_mode"] = (
        "wemm-embedding" if meta.get("embedded") else "local"
    )
    result["revoked"] = bool(meta.get("revoked", False))
    return result


def external_policy() -> dict:
    """Disclose purpose, data scope, and target service for optional cloud processing."""
    from . import lingshu

    return {
        "default_mode": "local",
        "purposes": {
            "embedding": {
                "id": "embedding",
                "label": "附件向量化（语义检索排序）",
                "enabled": embeddings.enabled(),
                "target_service": embeddings.service_label(),
                "model": embeddings.model(),
                "purpose": "为上传附件生成语义向量并按问题相关性排序，仅用于本次附件参考排序。",
                "data_scope": "文档提取文字片段或压缩后的图片数据，以及本次问题文本（不写入公开知识库）。",
            },
            "multimodal": {
                "id": "multimodal",
                "label": "附件多模态教学解读",
                "enabled": lingshu.enabled(),
                "target_service": lingshu.service_label(),
                "model": lingshu.MODEL,
                "purpose": "读取附件中的图片或匹配文字节选，经内容校验后生成教学说明。",
                "data_scope": "本次问题文本、压缩后的图片数据及最多 4 段匹配附件节选（每段不超过 700 字）。",
            },
        },
    }


def _is_revoked(aid: str) -> bool:
    try:
        return bool(_load_meta(aid).get("revoked", False))
    except HTTPException:
        return True


def resolve_consent(
    ids: list[str], consent=None, *, metas: dict[str, dict] | None = None
) -> dict:
    """Fail-closed consent resolution separating embedding and multimodal uses."""
    unique = list(dict.fromkeys(ids or []))
    if consent is None:
        status = "local"
        want_embedding = False
        want_multimodal = False
        scoped = None
    elif isinstance(consent, dict):
        status = consent.get("status", "local")
        want_embedding = bool(consent.get("embedding", False))
        want_multimodal = bool(consent.get("multimodal", False))
        scoped = consent.get("attachment_ids")
    else:
        status = getattr(consent, "status", "local")
        want_embedding = bool(getattr(consent, "embedding", False))
        want_multimodal = bool(getattr(consent, "multimodal", False))
        scoped = getattr(consent, "attachment_ids", None)

    if status not in {"local", "granted", "cancelled", "revoked"}:
        status = "local"

    if status != "granted":
        return {
            "status": status,
            "embedding": False,
            "multimodal": False,
            "embedding_ids": [],
            "multimodal_ids": [],
            "trace": {
                "status": status,
                "embedding": False,
                "multimodal": False,
                "purposes": [],
                "scoped_count": 0,
            },
        }

    if scoped is not None:
        allowed_set = set(scoped)
        candidate_ids = [aid for aid in unique if aid in allowed_set]
    else:
        # A granted status without an explicit attachment scope is ambiguous.
        # Fail closed instead of treating it as authorization for every upload.
        candidate_ids = []

    eligible_ids = []
    revoked_any = False
    for aid in candidate_ids:
        meta = metas.get(aid) if metas is not None else None
        is_revoked = bool(meta.get("revoked")) if meta is not None else _is_revoked(aid)
        if is_revoked:
            revoked_any = True
            continue
        eligible_ids.append(aid)

    embedding_allowed = want_embedding and bool(eligible_ids)
    multimodal_allowed = want_multimodal and bool(eligible_ids)
    if candidate_ids and not eligible_ids and revoked_any:
        effective_status = "revoked"
    elif not embedding_allowed and not multimodal_allowed:
        effective_status = "local"
    else:
        effective_status = "granted"

    purposes = [
        name
        for name, ok in (
            ("embedding", embedding_allowed),
            ("multimodal", multimodal_allowed),
        )
        if ok
    ]
    return {
        "status": effective_status,
        "embedding": embedding_allowed,
        "multimodal": multimodal_allowed,
        "embedding_ids": eligible_ids if embedding_allowed else [],
        "multimodal_ids": eligible_ids if multimodal_allowed else [],
        "trace": {
            "status": effective_status,
            "embedding": embedding_allowed,
            "multimodal": multimodal_allowed,
            "purposes": purposes,
            "scoped_count": len(eligible_ids) if effective_status == "granted" else 0,
        },
    }


def revoke(aid: str) -> dict:
    """Revoke external processing consent for one attachment and scrub cached vectors."""
    cleanup()
    aid = _check_id(aid)
    folder = directory() / aid
    with _LOCK:
        meta = _load_meta(aid)
        chunks = _load_chunks(aid)
        changed_chunks = False
        for chunk in chunks:
            if "embedding" in chunk:
                chunk.pop("embedding", None)
                changed_chunks = True
        meta["revoked"] = True
        meta["embedded"] = False
        meta["embedding"] = None
        if changed_chunks or (folder / "chunks.json").is_file():
            _write_json(folder / "chunks.json", chunks)
        _write_json(folder / "meta.json", meta)
        return _public(meta)


def _refund_window(window: gateway.Window, key: str) -> None:
    with window.lock:
        entry = window.windows.get(key)
        if entry is None:
            return
        end, count = entry
        if count <= 1:
            window.windows.pop(key, None)
        else:
            window.windows[key] = (end, count - 1)


def _check_upload_rate(owner: str | None, client_key: str) -> None:
    with _RATE_LOCK:
        window = _USER_UPLOAD_WINDOW if owner is not None else _GUEST_UPLOAD_WINDOW
        limit = max(
            1,
            int(UPLOAD_PER_MINUTE_USER if owner is not None else UPLOAD_PER_MINUTE_GUEST),
        )
        if window.limit != limit:
            window.limit = limit
        key = f"user:{owner}" if owner is not None else f"guest:{client_key or 'unknown'}"
        delay = window.take(key)
        if delay:
            raise _error(
                429,
                f"附件上传过于频繁，请 {delay} 秒后重试。",
                retryable=True,
                retry_after=delay,
                code="rate_limited",
            )
        total_limit = max(1, int(UPLOAD_PER_MINUTE_TOTAL))
        if _TOTAL_UPLOAD_WINDOW.limit != total_limit:
            _TOTAL_UPLOAD_WINDOW.limit = total_limit
        total_delay = _TOTAL_UPLOAD_WINDOW.take("total")
        if total_delay:
            _refund_window(window, key)
            raise _error(
                429,
                f"当前服务附件上传频率已达上限，请 {total_delay} 秒后重试。",
                retryable=True,
                retry_after=total_delay,
                code="service_rate_limited",
            )


def _try_reserve_locked(
    folder: Path, owner: str | None, aid: str, pending_bytes: int, *, check_count: bool
) -> tuple[bool, str | None, int]:
    _ensure_ledger_locked(folder)
    total_committed = sum(size for _, size in _COMMITTED.values())
    total_committed_files = len(_COMMITTED)
    owner_committed_bytes = sum(size for who, size in _COMMITTED.values() if who == owner)
    owner_committed_files = sum(1 for who, _ in _COMMITTED.values() if who == owner)

    inflight_total = sum(size for k, (_, size) in _INFLIGHT.items() if k != aid)
    inflight_total_files = sum(1 for k in _INFLIGHT if k != aid)
    inflight_owner_bytes = sum(
        size for k, (who, size) in _INFLIGHT.items() if k != aid and who == owner
    )
    inflight_owner_files = sum(
        1 for k, (who, _) in _INFLIGHT.items() if k != aid and who == owner
    )

    owner_file_limit = MAX_USER_FILES if owner is not None else MAX_GUEST_FILES
    owner_byte_limit = MAX_USER_BYTES if owner is not None else MAX_GUEST_BYTES
    owner_files = owner_committed_files + inflight_owner_files + (1 if check_count else 0)
    owner_bytes = owner_committed_bytes + inflight_owner_bytes + pending_bytes
    service_files = total_committed_files + inflight_total_files + (1 if check_count else 0)
    service_bytes = total_committed + inflight_total + pending_bytes

    if check_count and owner_files > owner_file_limit:
        return False, "file_count", owner_file_limit
    if check_count and service_files > MAX_TOTAL_FILES:
        return False, "total_files", MAX_TOTAL_FILES
    if owner_bytes > owner_byte_limit:
        return False, "owner_bytes", owner_byte_limit
    if service_bytes > MAX_TOTAL_BYTES:
        return False, "total_bytes", MAX_TOTAL_BYTES
    _INFLIGHT[aid] = (owner, pending_bytes)
    return True, None, 0


def _raise_quota_error(reason: str | None, limit_value: int) -> None:
    if reason == "file_count":
        raise _error(
            413,
            f"当前附件数量已达上限（最多保留 {limit_value} 个），请删除旧附件后重试。",
            retryable=False,
            code="quota_files_exceeded",
        )
    if reason == "total_files":
        raise _error(
            413,
            f"服务附件总数量已达上限（{limit_value} 个），请稍后重试或联系管理员清理。",
            retryable=True,
            retry_after=30,
            code="quota_total_files_exceeded",
        )
    if reason == "owner_bytes":
        raise _error(
            413,
            "当前账号附件存储空间已达上限，请删除旧附件后重试。",
            retryable=False,
            code="quota_user_bytes_exceeded",
        )
    raise _error(
        413,
        "服务附件总存储空间已满，请稍后重试或联系管理员清理。",
        retryable=True,
        retry_after=30,
        code="quota_total_bytes_exceeded",
    )


def _should_trigger_full_cleanup_locked(now: float) -> bool:
    global _LAST_FULL_CLEANUP
    cooldown = max(0.0, float(FULL_CLEANUP_COOLDOWN_SECONDS))
    if (now - _LAST_FULL_CLEANUP) < cooldown:
        return False
    _LAST_FULL_CLEANUP = now
    return True


def _check_storage_quota(
    folder: Path, owner: str | None, aid: str, pending_bytes: int, *, check_count: bool = False
) -> None:
    """Enforce global and per-owner storage and file-count budgets atomically in memory."""
    global _LAST_FULL_CLEANUP
    with _LOCK:
        ok, reason, limit_value = _try_reserve_locked(
            folder, owner, aid, pending_bytes, check_count=check_count
        )
        if ok:
            return
        run_cleanup = _should_trigger_full_cleanup_locked(time.monotonic())
    if run_cleanup:
        # Reclaim expired attachments once outside _LOCK, then recheck atomically.
        cleanup(force=True, batch_size=0)
        with _LOCK:
            _LAST_FULL_CLEANUP = time.monotonic()
            ok, reason, limit_value = _try_reserve_locked(
                folder, owner, aid, pending_bytes, check_count=check_count
            )
        if ok:
            return
    _raise_quota_error(reason, limit_value)


async def _check_storage_quota_async(
    folder: Path, owner: str | None, aid: str, pending_bytes: int, *, check_count: bool = False
) -> None:
    """Non-blocking quota reservation for async handlers (offloads cleanup if needed)."""
    global _LAST_FULL_CLEANUP
    with _LOCK:
        ok, reason, limit_value = _try_reserve_locked(
            folder, owner, aid, pending_bytes, check_count=check_count
        )
        if ok:
            return
        run_cleanup = _should_trigger_full_cleanup_locked(time.monotonic())
    if run_cleanup:
        await run_in_threadpool(cleanup, force=True, batch_size=0)
        with _LOCK:
            _LAST_FULL_CLEANUP = time.monotonic()
            ok, reason, limit_value = _try_reserve_locked(
                folder, owner, aid, pending_bytes, check_count=check_count
            )
        if ok:
            return
    _raise_quota_error(reason, limit_value)


def cleanup(
    *,
    force: bool = False,
    batch_size: int | None = None,
    respect_interval: bool = True,
) -> dict:
    """Drop expired uploads and abandoned partial directories in round-robin batches.

    Runs outside the global quota lock so concurrent uploads and QA reads are
    not blocked while old directories are removed.  A persistent cursor advances
    across sorted attachment IDs so active entries never starve expired ones.
    ``batch_size <= 0`` scans all candidates in one pass.
    """
    global _LAST_CLEANUP, _CLEANUP_CURSOR
    effective_batch = CLEANUP_BATCH_SIZE if batch_size is None else batch_size
    now = time.time()
    if not force and respect_interval:
        with _LOCK:
            if now - _LAST_CLEANUP < CLEANUP_INTERVAL_SECONDS:
                return {"scanned": 0, "removed": 0, "reclaimed_bytes": 0, "throttled": True}
    if not _CLEANUP_LOCK.acquire(blocking=force):
        return {"scanned": 0, "removed": 0, "reclaimed_bytes": 0, "throttled": True}
    try:
        folder = directory()
        try:
            children = sorted(
                (c for c in folder.iterdir() if c.is_dir() and _ID.fullmatch(c.name)),
                key=lambda p: p.name,
            )
        except OSError:
            return {"scanned": 0, "removed": 0, "reclaimed_bytes": 0, "throttled": False}
        with _LOCK:
            active_ids = set(_INFLIGHT)
            cursor = None if effective_batch <= 0 else _CLEANUP_CURSOR

        if cursor is not None:
            tail = [c for c in children if c.name > cursor]
            ordered = tail if tail else children
        else:
            ordered = children

        scanned = 0
        removed = 0
        reclaimed = 0
        last_name: str | None = None
        reached_end = True
        for child in ordered:
            if child.name in active_ids:
                continue
            if effective_batch > 0 and scanned >= effective_batch:
                reached_end = False
                break
            scanned += 1
            last_name = child.name
            meta = child / "meta.json"
            size_hint = 0
            expired = False
            try:
                data = json.loads(meta.read_text("utf-8"))
                created = data.get("created_at") if isinstance(data, dict) else None
                if (
                    not isinstance(data, dict)
                    or not isinstance(created, (int, float))
                    or isinstance(created, bool)
                ):
                    raise ValueError("invalid meta.json")
                size_hint = max(0, int(data.get("size", 0)))
                expired = _is_expired(data, now=now)
            except (OSError, ValueError, TypeError, KeyError, AttributeError):
                # Orphan or corrupted meta.json directory uses its own grace window.
                try:
                    age = now - child.stat().st_mtime
                except OSError:
                    continue
                expired = age >= ORPHAN_GRACE_SECONDS
            if expired:
                with _LOCK:
                    if child.name in _INFLIGHT:
                        continue
                if _remove_dir(child):
                    removed += 1
                    reclaimed += size_hint
                    with _LOCK:
                        if _COMMITTED_DIR == folder:
                            _COMMITTED.pop(child.name, None)

        if effective_batch <= 0:
            with _LOCK:
                if _COMMITTED_DIR == folder:
                    phantom_candidates = [
                        aid for aid in _COMMITTED if aid not in _INFLIGHT
                    ]
                else:
                    phantom_candidates = []
            missing = [aid for aid in phantom_candidates if not (folder / aid).exists()]
            if missing:
                with _LOCK:
                    if _COMMITTED_DIR == folder:
                        for aid in missing:
                            if aid not in _INFLIGHT and not (folder / aid).exists():
                                _COMMITTED.pop(aid, None)

        with _LOCK:
            _LAST_CLEANUP = time.time()
            if effective_batch > 0:
                _CLEANUP_CURSOR = None if reached_end else last_name
            else:
                _CLEANUP_CURSOR = None
        return {
            "scanned": scanned,
            "removed": removed,
            "reclaimed_bytes": reclaimed,
            "throttled": False,
        }
    finally:
        _CLEANUP_LOCK.release()


class AttachmentCleaner:
    """Lifespan-managed daemon thread running batched cleanup on a schedule."""

    def __init__(
        self,
        *,
        interval: float | None = None,
        batch_size: int | None = None,
    ) -> None:
        self._interval = interval
        self._batch_size = batch_size
        self._stop = Event()
        self._thread: Thread | None = None
        self.runs = 0
        self.last_report: dict | None = None

    def start(self) -> None:
        if self._thread is not None and self._thread.is_alive():
            return
        self._stop.clear()
        self._thread = Thread(
            target=self._loop,
            name="attachment-cleanup",
            daemon=True,
        )
        self._thread.start()

    def stop(self, timeout: float = 2.0) -> None:
        self._stop.set()
        thread = self._thread
        if thread is not None and thread.is_alive():
            thread.join(timeout=timeout)
        self._thread = None

    def run_once(self, *, force: bool = False) -> dict:
        batch = CLEANUP_BATCH_SIZE if self._batch_size is None else self._batch_size
        report = cleanup(force=force, batch_size=batch, respect_interval=False)
        if not report.get("throttled"):
            self.runs += 1
        self.last_report = report
        return report

    def _loop(self) -> None:
        while not self._stop.is_set():
            wait_seconds = max(
                0.05,
                float(
                    CLEANUP_INTERVAL_SECONDS
                    if self._interval is None
                    else self._interval
                ),
            )
            if self._stop.wait(wait_seconds):
                break
            try:
                self.run_once(force=False)
            except Exception:  # pragma: no cover - defensive daemon guard
                continue


def check_owner(aid: str, owner: str | None) -> None:
    if _load_meta(aid).get("owner") != owner:
        raise _error(404, "附件不存在或已过期，请重新上传。", retryable=False)


def get(aid: str) -> dict:
    cleanup()
    return _public(_load_meta(aid))


def _unlink_artifacts(folder: Path, *, keep_meta_until_done: bool) -> None:
    for name in ("source", "chunks.json", "chunks.json.tmp", "meta.json.tmp"):
        (folder / name).unlink(missing_ok=True)
    meta = folder / "meta.json"
    if not keep_meta_until_done:
        meta.unlink(missing_ok=True)
    else:
        meta.unlink()


def purge(aid: str) -> bool:
    """Idempotently remove a non-in-flight attachment directory. Returns True if removed."""
    aid = _check_id(aid)
    root = directory()
    folder = root / aid
    with _LOCK:
        if aid in _INFLIGHT:
            return False
        if not folder.exists():
            if _COMMITTED_DIR == root:
                _COMMITTED.pop(aid, None)
            return False
        try:
            _unlink_artifacts(folder, keep_meta_until_done=False)
            if folder.exists():
                folder.rmdir()
        except OSError:
            raise _error(
                409,
                "附件暂时无法删除，请关闭文件预览后重试。",
                retryable=True,
                retry_after=2,
            ) from None
        if _COMMITTED_DIR == root:
            _COMMITTED.pop(aid, None)
    return True


def delete(aid: str, *, owner: str | None = None, idempotent: bool = False) -> bool:
    """Delete an attachment; when idempotent=True, already-absent IDs succeed safely."""
    cleanup()
    aid = _check_id(aid)
    root = directory()
    folder = root / aid
    with _LOCK:
        if aid in _INFLIGHT:
            inflight_owner, _ = _INFLIGHT[aid]
            if inflight_owner != owner:
                raise _error(404, "附件不存在或已过期，请重新上传。", retryable=False)
            raise _error(
                409,
                "附件仍在上传处理中，请稍后重试删除。",
                retryable=True,
                retry_after=2,
            )
        meta_path = folder / "meta.json"
        if not meta_path.is_file():
            if _COMMITTED_DIR == root:
                _COMMITTED.pop(aid, None)
            if idempotent:
                return False
            raise _error(404, "附件不存在或已过期，请重新上传。", retryable=False)
        if owner is not None or idempotent:
            try:
                data = json.loads(meta_path.read_text("utf-8"))
            except (OSError, ValueError, TypeError):
                data = {}
            if data.get("owner") != owner:
                raise _error(404, "附件不存在或已过期，请重新上传。", retryable=False)
        try:
            # Remove payload and temp files first so ownership stays verifiable if
            # Windows holds an open preview handle on `source`.
            for name in ("source", "chunks.json", "chunks.json.tmp", "meta.json.tmp"):
                (folder / name).unlink(missing_ok=True)
            meta_path.unlink()
        except OSError:
            raise _error(
                409,
                "附件暂时无法删除，请关闭预览后重试。",
                retryable=True,
                retry_after=2,
            ) from None
        try:
            folder.rmdir()
        except OSError:
            shutil.rmtree(folder, ignore_errors=True)
        if _COMMITTED_DIR == root:
            _COMMITTED.pop(aid, None)
    return True


def file(aid: str) -> tuple[dict, Path]:
    cleanup()
    meta = _load_meta(aid)
    path = directory() / _check_id(aid) / "source"
    if not path.is_file():
        raise _error(404, "附件不存在或已过期，请重新上传。", retryable=False)
    return meta, path


def _safe_name(filename: str | None) -> str:
    raw = (filename or "").replace("\\", "/").rsplit("/", 1)[-1]
    raw = re.sub(r"[\x00-\x1f\x7f]", "", raw).strip()
    return raw[:180] or "附件"


def _image_format(head: bytes) -> str | None:
    if head.startswith(b"\x89PNG\r\n\x1a\n"):
        return "png"
    if head.startswith(b"\xff\xd8\xff"):
        return "jpeg"
    if head[:6] in {b"GIF87a", b"GIF89a"}:
        return "gif"
    if head[:4] == b"RIFF" and head[8:12] == b"WEBP":
        return "webp"
    return None


def _format(ext: str, head: bytes) -> str:
    expected = _ALLOWED[ext]
    if expected in _IMAGE_FORMATS:
        actual = _image_format(head)
        if actual is None:
            raise _error(
                415,
                "图片内容无法识别，请选择有效的 PNG、JPG、WEBP 或 GIF 图片重新上传。",
                retryable=False,
            )
        if actual != expected:
            raise _error(
                415,
                "图片内容与文件扩展名不符，请核对格式后重新选择文件。",
                retryable=False,
            )
        return actual
    if expected == "pdf" and not head.startswith(b"%PDF-"):
        raise _error(
            415, "文件内容不是有效的 PDF，请导出标准 PDF 后重新上传。", retryable=False
        )
    if expected == "docx" and not head.startswith(b"PK\x03\x04"):
        raise _error(
            415,
            "文件内容不是有效的 DOCX 文档，请另存为 .docx 后重新上传。",
            retryable=False,
        )
    return expected


def _validate_image(path: Path, cancel: Event | None = None) -> None:
    """Thread-safely verify image headers, pixel/edge caps and structural integrity."""
    if cancel is not None and cancel.is_set():
        raise _UploadCancelled()
    with _IMAGE_LOCK:
        old_limit = Image.MAX_IMAGE_PIXELS
        # Set Pillow's internal decompression guard to our configured cap instead
        # of disabling it globally, and keep access serialized under _IMAGE_LOCK.
        Image.MAX_IMAGE_PIXELS = max(1, int(MAX_IMAGE_PIXELS))
        try:
            with warnings.catch_warnings():
                warnings.simplefilter("ignore", Image.DecompressionBombWarning)
                with Image.open(path) as im:
                    width, height = im.size
                    if width <= 0 or height <= 0:
                        raise _error(
                            415,
                            "图片尺寸无效，请重新选择图片。",
                            retryable=False,
                            code="invalid_image",
                        )
                    if (
                        width > MAX_IMAGE_EDGE
                        or height > MAX_IMAGE_EDGE
                        or (width * height) > MAX_IMAGE_PIXELS
                    ):
                        raise _error(
                            413,
                            f"图片分辨率超过上限（单边不超过 {MAX_IMAGE_EDGE} 像素且总像素不超过 {MAX_IMAGE_PIXELS}），请压缩后重试。",
                            retryable=False,
                            code="image_pixels_exceeded",
                        )
                    if cancel is not None and cancel.is_set():
                        raise _UploadCancelled()
                    im.verify()
        except (HTTPException, _UploadCancelled):
            raise
        except Image.DecompressionBombError:
            raise _error(
                413,
                f"图片分辨率超过上限（总像素不超过 {MAX_IMAGE_PIXELS}），请压缩后重试。",
                retryable=False,
                code="image_pixels_exceeded",
            ) from None
        except (UnidentifiedImageError, OSError, ValueError, SyntaxError):
            raise _error(
                415,
                "图片文件已损坏或无法解析，请重新导出后上传。",
                retryable=False,
                code="corrupt_image",
            ) from None
        finally:
            Image.MAX_IMAGE_PIXELS = old_limit


def _clean_text(value: str) -> str:
    value = value.replace("\x00", "")
    value = value.replace("\r\n", "\n").replace("\r", "\n")
    return re.sub(r"\n{3,}", "\n\n", value).strip()


def _decode_text(data: bytes, *, truncated: bool = False) -> str:
    encodings = ["utf-8-sig"]
    if data.startswith((b"\xff\xfe", b"\xfe\xff")):
        encodings = ["utf-16", "utf-8-sig"]
    else:
        encodings += ["gb18030", "utf-16"]
    for encoding in encodings:
        candidates = [data]
        if truncated and encoding in ("utf-8-sig", "gb18030", "utf-16"):
            candidates.extend(data[:-trim] for trim in (1, 2, 3) if len(data) > trim)
        for sample_bytes in candidates:
            try:
                text = sample_bytes.decode(encoding)
            except (UnicodeDecodeError, UnicodeError):
                continue
            sample = text[:20000]
            if sample:
                printable = sum(
                    character.isprintable() or character.isspace()
                    for character in sample
                )
                if printable / len(sample) < 0.82:
                    continue
            return text
    raise _error(
        415,
        "无法识别文本文件编码，请转换为 UTF-8 后重新上传。",
        retryable=False,
    )


def _read_text(path: Path) -> tuple[str, str | None]:
    limit = max(1, int(MAX_TEXT_READ_BYTES))
    with path.open("rb") as fp:
        raw = fp.read(limit + 1)
    truncated = len(raw) > limit
    if truncated:
        raw = raw[:limit]
    text = _decode_text(raw, truncated=truncated)
    warning = (
        f"文本文件较大，仅读取前 {limit} 字节用于检索索引。" if truncated else None
    )
    return text, warning


def _pdf_timeout_error() -> HTTPException:
    return _error(
        408,
        "PDF 解析超过时限，已中止处理，请拆分或简化文档后重试。",
        retryable=True,
        retry_after=5,
        code="parse_timeout",
    )


def _pdf_corrupt_error() -> HTTPException:
    return _error(
        415,
        "无法解析该 PDF 文件，请检查文件是否损坏并重新导出后上传。",
        retryable=False,
    )


def _terminate_pdf_worker(process: subprocess.Popen) -> None:
    """Stop the isolated parser and wait for it so its file handles are closed."""
    if process.poll() is None:
        try:
            process.terminate()
        except OSError:
            pass
        try:
            process.wait(timeout=_PDF_TERMINATE_GRACE_SECONDS)
        except subprocess.TimeoutExpired:
            try:
                process.kill()
            except OSError:
                pass
            try:
                process.wait(timeout=2.0)
            except subprocess.TimeoutExpired:  # pragma: no cover - OS refused to reap
                pass


def _pdf_blocks(
    path: Path, cancel: Event | None = None
) -> tuple[list[tuple[str, str]], str | None]:
    """Extract PDF text in a killable child process.

    ``pypdf`` cannot be interrupted inside a single ``PdfReader`` or
    ``extract_text`` call, so checking the clock or the cancel event only at page
    boundaries cannot bound a blocked parse.  A lightweight worker owns the
    parse; this process enforces the deadline and the client-disconnect event by
    terminating the worker.  ``_index`` then releases the parse slot and
    ``save`` removes the temporary directory and ``_INFLIGHT`` reservation.
    """
    if cancel is not None and cancel.is_set():
        raise _UploadCancelled()
    if not _PDF_WORKER.is_file():  # pragma: no cover - packaging guard
        return [], "PDF 解析组件不可用，未建立文字索引。"
    started = time.monotonic()
    timeout = max(0.01, float(PARSE_TIMEOUT_SECONDS))
    with tempfile.TemporaryDirectory(prefix="heartqa-pdf-") as scratch:
        scratch_path = Path(scratch)
        request_path = scratch_path / "request.json"
        result_path = scratch_path / "result.json"
        request_path.write_text(
            json.dumps(
                {
                    "source": str(path),
                    "timeout": timeout,
                    "max_pages": max(1, int(MAX_PDF_PAGES)),
                    "max_chars": max(1, int(MAX_INDEX_CHARS)),
                }
            ),
            "utf-8",
        )
        try:
            process = subprocess.Popen(
                [sys.executable, str(_PDF_WORKER), str(request_path), str(result_path)],
                stdin=subprocess.DEVNULL,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
                creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0),
            )
        except OSError:
            raise _pdf_corrupt_error() from None
        timed_out = False
        cancelled = False
        try:
            while True:
                if cancel is not None and cancel.is_set():
                    cancelled = True
                    break
                remaining = timeout - (time.monotonic() - started)
                if remaining <= 0:
                    timed_out = True
                    break
                try:
                    process.wait(timeout=min(_PDF_POLL_SECONDS, remaining))
                except subprocess.TimeoutExpired:
                    continue
                break
        finally:
            _terminate_pdf_worker(process)
        if cancelled:
            raise _UploadCancelled()
        if timed_out:
            raise _pdf_timeout_error()
        if process.returncode != 0:
            raise _pdf_corrupt_error()
        try:
            result = json.loads(result_path.read_text("utf-8"))
        except (OSError, ValueError, TypeError):
            result = None
        if not isinstance(result, dict):
            raise _pdf_corrupt_error()
        if result.get("ok"):
            raw_blocks = result.get("blocks")
            blocks: list[tuple[str, str]] = []
            if isinstance(raw_blocks, list):
                for item in raw_blocks:
                    if (
                        isinstance(item, (list, tuple))
                        and len(item) == 2
                        and isinstance(item[0], str)
                        and isinstance(item[1], str)
                        and item[1]
                    ):
                        blocks.append((item[0], item[1]))
            warning = result.get("warning")
            return blocks, warning if isinstance(warning, str) else None
        error = result.get("error")
        if error == "parse_timeout":
            raise _pdf_timeout_error()
        if error == "pdf_encrypted":
            raise _error(
                415,
                "PDF 已加密，请解除密码保护后重新上传。",
                retryable=False,
                code="pdf_encrypted",
            )
        raise _pdf_corrupt_error()


def _parse_xml_strict(
    raw: bytes,
    *,
    max_elements: int | None = None,
    cancel: Event | None = None,
    started: float | None = None,
) -> ElementTree.Element:
    """Parse XML while forbidding DTD/entity declarations and enforcing streaming element caps."""
    element_limit = max(
        1, int(MAX_DOCX_ELEMENTS if max_elements is None else max_elements)
    )
    deadline = (
        None if started is None else started + max(0.01, float(PARSE_TIMEOUT_SECONDS))
    )
    elements = 0

    def _forbid(*_args, **_kwargs):
        raise _UnsafeXmlError("XML DTD/entity declarations are forbidden")

    def _check_budget() -> None:
        if cancel is not None and cancel.is_set():
            raise _UploadCancelled()
        if deadline is not None and time.monotonic() > deadline:
            raise _error(
                408,
                "DOCX 解析超时，请简化或拆分文档后重试。",
                retryable=True,
                retry_after=5,
                code="parse_timeout",
            )

    def _on_start_element(_name, _attrs) -> None:
        nonlocal elements
        elements += 1
        if elements > element_limit:
            raise _error(
                413,
                f"DOCX 结构元素数量超过上限（{element_limit}），请拆分文档后重试。",
                retryable=False,
                code="docx_elements_exceeded",
            )
        if (elements & 4095) == 0:
            _check_budget()

    _check_budget()
    checker = expat.ParserCreate()
    checker.StartDoctypeDeclHandler = _forbid
    checker.EntityDeclHandler = _forbid
    checker.UnparsedEntityDeclHandler = _forbid
    checker.ExternalEntityRefHandler = _forbid
    checker.StartElementHandler = _on_start_element
    try:
        view = memoryview(raw)
        step = 65536
        total = len(view)
        if total == 0:
            checker.Parse(b"", True)
        else:
            for offset in range(0, total, step):
                _check_budget()
                end = min(total, offset + step)
                checker.Parse(view[offset:end], end >= total)
    except expat.ExpatError as exc:
        raise ElementTree.ParseError(str(exc)) from exc
    _check_budget()
    return ElementTree.fromstring(raw)


def _docx_blocks(
    path: Path, cancel: Event | None = None
) -> tuple[list[tuple[str, str]], str | None]:
    xml_limit = max(1, int(MAX_DOCX_XML))
    started = time.monotonic()
    try:
        with zipfile.ZipFile(path) as archive:
            info = archive.getinfo("word/document.xml")
            if info.file_size > xml_limit:
                raise _error(
                    413,
                    f"DOCX 正文展开体积超过上限（{xml_limit} 字节），请拆分文档后重试。",
                    retryable=False,
                )
            buf = bytearray()
            with archive.open(info) as stream:
                while True:
                    if cancel is not None and cancel.is_set():
                        raise _UploadCancelled()
                    if (time.monotonic() - started) > PARSE_TIMEOUT_SECONDS:
                        raise _error(
                            408,
                            "DOCX 解析超时，请简化或拆分文档后重试。",
                            retryable=True,
                            retry_after=5,
                            code="parse_timeout",
                        )
                    step = min(65536, xml_limit + 1 - len(buf))
                    chunk = stream.read(step)
                    if not chunk:
                        break
                    buf.extend(chunk)
                    if len(buf) > xml_limit:
                        raise _error(
                            413,
                            f"DOCX 正文实际展开体积超过上限（{xml_limit} 字节），已中止解析，请拆分文档后重试。",
                            retryable=False,
                        )
            raw = bytes(buf)
        root = _parse_xml_strict(
            raw,
            max_elements=MAX_DOCX_ELEMENTS,
            cancel=cancel,
            started=started,
        )
    except (HTTPException, _UploadCancelled):
        raise
    except _UnsafeXmlError:
        raise _error(
            415,
            "DOCX 包含不安全的 XML 实体声明，已拒绝解析，请另存为标准文档后重试。",
            retryable=False,
        ) from None
    except (
        zipfile.BadZipFile,
        KeyError,
        ElementTree.ParseError,
        ValueError,
        OSError,
        RuntimeError,
        EOFError,
    ):
        raise _error(
            415,
            "无法解析该 DOCX 文档，请确认文件未损坏并重新另存为 .docx 后上传。",
            retryable=False,
        ) from None
    namespace = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
    paragraphs = []
    for paragraph in root.iter(namespace + "p"):
        text = "".join(
            node.text or "" for node in paragraph.iter(namespace + "t")
        ).strip()
        if text:
            paragraphs.append(text)
    return ([("正文", "\n".join(paragraphs))] if paragraphs else []), None


def _window(text: str) -> list[str]:
    if len(text) <= CHUNK_CHARS:
        return [text]
    chunks = []
    start = 0
    while start < len(text):
        end = min(len(text), start + CHUNK_CHARS)
        if end < len(text):
            cut = max(
                (
                    text.rfind(mark, start + CHUNK_CHARS // 2, end)
                    for mark in "\n。！？；.!?;"
                ),
                default=-1,
            )
            if cut > start:
                end = cut + 1
        piece = text[start:end].strip()
        if piece:
            chunks.append(piece)
        if end >= len(text):
            break
        start = max(end - CHUNK_OVERLAP, start + 1)
    return chunks


def _chunks(blocks: list[tuple[str, str]]) -> tuple[list[dict], int, bool]:
    chunks: list[dict] = []
    total = 0
    truncated = False
    for section, raw in blocks:
        text = _clean_text(raw)
        if not text:
            continue
        remaining = MAX_INDEX_CHARS - total
        if remaining <= 0:
            truncated = True
            break
        if len(text) > remaining:
            text = text[:remaining]
            truncated = True
        total += len(text)
        for piece in _window(text):
            if len(chunks) >= MAX_CHUNKS:
                truncated = True
                break
            chunks.append({"section": section, "text": piece})
        if truncated:
            break
    return chunks, total, truncated


def _embed_chunks(chunks: list[dict]) -> bool:
    """Return whether every chunk received a vector; never partially assign."""
    if not chunks or not embeddings.enabled():
        return False
    vectors = embeddings.embed_texts([chunk["text"] for chunk in chunks])
    if len(vectors) != len(chunks):
        raise embeddings.EmbeddingError("invalid_count")
    packed = [embeddings.pack(vector) for vector in vectors]
    for chunk, value in zip(chunks, packed):
        chunk["embedding"] = value
    return True


def _embed_image(target: Path) -> str | None:
    if not embeddings.enabled():
        return None
    try:
        return embeddings.pack(embeddings.embed_image(target.read_bytes()))
    except embeddings.EmbeddingError:
        return None


def _index(
    aid: str,
    name: str,
    fmt: str,
    size: int,
    folder: Path,
    target: Path,
    owner: str | None = None,
    semantic: bool = False,
    cancel: Event | None = None,
) -> dict:
    sem = _parse_semaphore()
    if not sem.acquire(timeout=max(0.01, float(PARSE_WAIT_SECONDS))):
        retry = max(1, int(math.ceil(PARSE_WAIT_SECONDS)))
        raise _error(
            429,
            f"当前附件解析并发已满，请 {retry} 秒后重试。",
            retryable=True,
            retry_after=retry,
            code="parse_busy",
        )
    committed = False
    try:
        kind = "image" if fmt in _IMAGE_FORMATS else "document"
        warning = None
        chunks: list[dict] = []
        chars = 0
        embedded = False
        try:
            if cancel is not None and cancel.is_set():
                raise _UploadCancelled()
            if kind == "image":
                _validate_image(target, cancel=cancel)
            else:
                if fmt == "pdf":
                    blocks, warning = _pdf_blocks(target, cancel=cancel)
                elif fmt == "docx":
                    blocks, warning = _docx_blocks(target, cancel=cancel)
                else:
                    text, warning = _read_text(target)
                    blocks = [("正文", text)] if text.strip() else []
                if cancel is not None and cancel.is_set():
                    raise _UploadCancelled()
                chunks, chars, truncated = _chunks(blocks)
                if truncated and warning is None:
                    warning = (
                        f"正文较长，只索引了前 {MAX_INDEX_CHARS} 个字符、{MAX_CHUNKS} 段或 {MAX_PDF_PAGES} 页。"
                    )
                if not chunks and warning is None:
                    warning = "未提取到可检索文字，仍作为附件参考保留。"
        finally:
            sem.release()

        if cancel is not None and cancel.is_set():
            raise _UploadCancelled()
        if kind != "image":
            try:
                embedded = semantic and _embed_chunks(chunks)
            except embeddings.EmbeddingError:
                for chunk in chunks:
                    chunk.pop("embedding", None)
        if cancel is not None and cancel.is_set():
            raise _UploadCancelled()
        image_embedding = _embed_image(target) if semantic and kind == "image" else None
        created_at = time.time()
        meta = {
            "owner": owner,
            "id": aid,
            "name": name,
            "kind": kind,
            "format": fmt,
            "size": size,
            "content_type": _MEDIA[fmt],
            "url": _url(aid),
            "chars": chars,
            "chunks": len(chunks),
            "warning": warning,
            "embedded": embedded or bool(image_embedding),
            "embedding": image_embedding,
            "created_at": created_at,
            "revoked": False,
            "expires_at": created_at + _ttl_for(owner),
        }
        # Atomically transition from _INFLIGHT to _COMMITTED while writing metadata
        # so concurrent quota checks never double-count or under-count this upload.
        with _LOCK:
            if cancel is not None and cancel.is_set():
                raise _UploadCancelled()
            _write_json(folder / "chunks.json", chunks)
            _write_json(folder / "meta.json", meta)
            _ensure_ledger_locked(folder.parent)
            _INFLIGHT.pop(aid, None)
            _COMMITTED[aid] = (owner, size)
            committed = True
        return _public(meta)
    except BaseException:
        if not committed:
            with _LOCK:
                _INFLIGHT.pop(aid, None)
            _remove_dir(folder)
        raise


async def save(
    upload: UploadFile,
    owner: str | None = None,
    semantic: bool = False,
    client_key: str = "local",
    *,
    cancel: Event | None = None,
) -> dict:
    await run_in_threadpool(cleanup)
    _check_upload_rate(owner, client_key)
    name = _safe_name(upload.filename)
    ext = Path(name).suffix.lower()
    if ext not in _ALLOWED:
        raise _error(
            415,
            "暂不支持该文件类型。可上传 PNG、JPG、WEBP、GIF、PDF、DOCX、TXT、MD、CSV 或 JSON。",
            retryable=False,
        )
    root = directory()
    aid = uuid.uuid4().hex
    await _check_storage_quota_async(root, owner, aid, 0, check_count=True)
    folder = root / aid
    cancel = cancel if cancel is not None else Event()
    committed = False
    try:
        folder.mkdir(parents=True, exist_ok=False)
        target = folder / "source"
        head = bytearray()
        total = 0
        read_chunk = min(65536, max(1024, int(MAX_BYTES) + 1))
        with target.open("wb") as out:
            while True:
                if cancel.is_set():
                    raise _UploadCancelled()
                piece = await upload.read(read_chunk)
                if not piece:
                    break
                total += len(piece)
                if total > MAX_BYTES:
                    raise _error(
                        413,
                        too_large_message(MAX_BYTES),
                        retryable=False,
                        code="file_too_large",
                    )
                await _check_storage_quota_async(
                    root, owner, aid, total, check_count=False
                )
                if len(head) < 512:
                    head.extend(piece[: 512 - len(head)])
                out.write(piece)
        if total == 0:
            raise _error(422, "附件内容为空，请选择非空文件重新上传。", retryable=False)
        fmt = _format(ext, bytes(head))
        result = await run_in_threadpool(
            _index, aid, name, fmt, total, folder, target, owner, semantic, cancel
        )
        if cancel.is_set():
            raise _UploadCancelled()
        committed = True
        return result
    except _UploadCancelled:
        raise _error(
            499, "附件上传已取消。", retryable=True, code="upload_cancelled"
        ) from None
    except BaseException:
        cancel.set()
        raise
    finally:
        try:
            with _LOCK:
                _INFLIGHT.pop(aid, None)
                if not committed and _COMMITTED_DIR == root:
                    _COMMITTED.pop(aid, None)
            if not committed:
                await run_in_threadpool(_remove_dir, folder)
        finally:
            await upload.close()


def _terms(text: str) -> Counter:
    return Counter(
        token for token in store.tokens(text) if len(token) > 1 or token.isascii()
    )


def matches_question(ids: list[str], question: str) -> bool:
    """Check for a local text anchor without requesting semantic embeddings."""
    query_terms = set(_terms(question))
    for aid in dict.fromkeys(ids):
        for chunk in _load_chunks(aid):
            overlap = query_terms.intersection(_terms(chunk["text"]))
            if len(overlap) >= 2 or any(
                token.isascii() and len(token) >= 4 for token in overlap
            ):
                return True
    return False


def _reference_text(meta: dict, chunk: dict, index: int) -> dict:
    return {
        "id": f"{meta['id']}:{index}",
        "attachment_id": meta["id"],
        "name": meta["name"],
        "kind": "text",
        "format": meta.get("format"),
        "url": meta["url"],
        "expires_at": _expires_at(meta),
        "section": chunk.get("section", ""),
        "text": chunk.get("text", ""),
    }


def _lexical_scores(entries: list[dict], query_terms: set[str]) -> dict[int, float]:
    if not entries or not query_terms:
        return {}
    document_frequency = Counter(
        token for entry in entries for token in entry["counts"]
    )
    count = len(entries)
    average = max(1.0, sum(entry["length"] for entry in entries) / count)
    scores = {}
    for position, entry in enumerate(entries):
        counts, length = entry["counts"], entry["length"]
        score = 0.0
        for token in query_terms:
            frequency = counts.get(token, 0)
            if not frequency:
                continue
            frequency_in_documents = document_frequency.get(token, 0)
            inverse = math.log(
                1.0
                + (count - frequency_in_documents + 0.5)
                / (frequency_in_documents + 0.5)
            )
            score += inverse * (
                frequency
                * 2.2
                / (frequency + 1.2 * (1 - 0.75 + 0.75 * length / average))
            )
        if score:
            score += 0.25 * len(query_terms & entry["name_terms"])
        if score > 0:
            scores[position] = score
    return scores


def _preview_references(resources: list[tuple[dict, list[dict]]]) -> list[dict]:
    previews = []
    for meta, chunks in resources:
        if not chunks:
            continue
        reference = _reference_text(meta, chunks[0], 0)
        reference.update({"score": 0, "match": "preview"})
        previews.append(reference)
        if len(previews) >= MAX_TEXT_REFERENCES:
            break
    return previews


def _text_references(
    entries: list[dict],
    lexical: dict[int, float],
    semantic: dict[int, float],
    fused: bool,
) -> list[dict]:
    if fused:
        lexical_rank = {
            position: rank
            for rank, position in enumerate(
                sorted(lexical, key=lambda p: (-lexical[p], p)), 1
            )
        }
        semantic_rank = {
            position: rank
            for rank, position in enumerate(
                sorted(semantic, key=lambda p: (-semantic[p], p)), 1
            )
        }
        ranked = []
        for position in set(lexical_rank) | set(semantic_rank):
            score = 0.0
            matches = []
            if position in semantic_rank:
                score += 1.0 / (60 + semantic_rank[position])
                matches.append("embedding")
            if position in lexical_rank:
                score += 1.0 / (60 + lexical_rank[position])
                matches.append("keyword")
            ranked.append((score, position, matches))
        ranked.sort(key=lambda item: (-item[0], item[1]))
        result = []
        for score, position, matches in ranked:
            entry = entries[position]
            reference = _reference_text(entry["meta"], entry["chunk"], entry["index"])
            reference.update(
                {
                    "score": round(score, 6),
                    "match": "hybrid" if len(matches) == 2 else matches[0],
                }
            )
            result.append(reference)
            if len(result) >= MAX_TEXT_REFERENCES:
                break
        return result

    result = []
    for position in sorted(lexical, key=lambda p: (-lexical[p], p)):
        entry = entries[position]
        reference = _reference_text(entry["meta"], entry["chunk"], entry["index"])
        reference.update({"score": round(lexical[position], 6), "match": "keyword"})
        result.append(reference)
        if len(result) >= MAX_TEXT_REFERENCES:
            break
    return result


def _image_references(
    resources: list[tuple[dict, list[dict]]],
    query_terms: set[str],
    semantic: dict[str, float],
) -> list[dict]:
    ranked = []
    for meta, _chunks in resources:
        if meta["kind"] != "image":
            continue
        overlap = len(query_terms & set(_terms(meta["name"])))
        semantic_score = semantic.get(meta["id"])
        reference = {
            "id": f"{meta['id']}:image",
            "attachment_id": meta["id"],
            "name": meta["name"],
            "kind": "image",
            "format": meta.get("format"),
            "url": meta["url"],
            "expires_at": _expires_at(meta),
            "section": "",
            "text": "",
            "score": overlap,
            "match": "image",
        }
        if semantic_score is None:
            key = (1, -overlap, 0)
        else:
            reference["score"] = round(semantic_score, 6)
            key = (0, -semantic_score, -overlap)
        ranked.append((key, reference))
    ranked.sort(key=lambda item: item[0])
    return [reference for _key, reference in ranked]


def _ensure_embedded(
    resources: list[tuple[dict, list[dict]]],
    consented_ids: set[str],
    cancel_check=None,
) -> None:
    """Embed only consented, unrevoked attachments that do not yet have vectors."""
    for meta, chunks in resources:
        aid = meta["id"]
        if aid not in consented_ids:
            continue
        if (cancel_check and cancel_check()) or _is_revoked(aid):
            raise embeddings.EmbeddingError("cancelled")
        folder = directory() / aid
        if meta["kind"] == "document":
            if not chunks or all(chunk.get("embedding") for chunk in chunks):
                continue
            if _embed_chunks(chunks):
                with _LOCK:
                    if _is_revoked(aid):
                        for chunk in chunks:
                            chunk.pop("embedding", None)
                        raise embeddings.EmbeddingError("cancelled")
                    meta["embedded"] = True
                    _write_json(folder / "chunks.json", chunks)
                    _write_json(folder / "meta.json", meta)
        elif meta["kind"] == "image":
            if meta.get("embedding"):
                continue
            source = folder / "source"
            if not source.is_file():
                continue
            packed = embeddings.pack(embeddings.embed_image(source.read_bytes()))
            with _LOCK:
                if _is_revoked(aid):
                    raise embeddings.EmbeddingError("cancelled")
                meta["embedding"] = packed
                meta["embedded"] = True
                _write_json(folder / "meta.json", meta)


def references_report(
    ids: list[str],
    question: str,
    semantic: bool = False,
    *,
    consent=None,
    cancel_check=None,
) -> tuple[list[dict], dict]:
    """Return attachment references and the ranking metadata for the trace."""
    cleanup()
    unique = list(dict.fromkeys(ids or []))
    if not unique:
        return [], {"ranking": "local-text", "consent": resolve_consent([], consent)["trace"]}
    resources = [(_load_meta(aid), _load_chunks(aid)) for aid in unique]
    metas = {meta["id"]: meta for meta, _chunks in resources}
    resolved = resolve_consent(unique, consent, metas=metas)
    consented_ids = set(resolved["embedding_ids"])

    query_terms = set(_terms(question))
    entries = []
    for meta, chunks in resources:
        for index, chunk in enumerate(chunks):
            counts = _terms(chunk["text"])
            entries.append(
                {
                    "meta": meta,
                    "chunk": chunk,
                    "index": index,
                    "counts": counts,
                    "length": sum(counts.values()),
                    "name_terms": set(_terms(meta["name"])),
                }
            )
    lexical = _lexical_scores(entries, query_terms)
    semantic_text: dict[int, float] = {}
    semantic_images: dict[str, float] = {}
    embedded = False
    embedding_info = None
    allow_embedding = (
        resolved["embedding"]
        and (semantic is not False)
        and embeddings.enabled()
    )
    if allow_embedding:
        def _stopped() -> bool:
            return bool(cancel_check and cancel_check()) or any(
                _is_revoked(aid) for aid in consented_ids
            )

        try:
            with embeddings.cancel_scope(_stopped):
                _ensure_embedded(resources, consented_ids, cancel_check=_stopped)
                has_vectors = any(
                    entry["meta"]["id"] in consented_ids
                    and entry["chunk"].get("embedding")
                    for entry in entries
                ) or any(
                    meta["id"] in consented_ids and meta.get("embedding")
                    for meta, _chunks in resources
                    if meta["kind"] == "image"
                )
                if has_vectors:
                    if _stopped():
                        raise embeddings.EmbeddingError("cancelled")
                    query_vectors = embeddings.embed_texts([question])
                    if not query_vectors:
                        raise embeddings.EmbeddingError("invalid_query_vector")
                    query = embeddings.unit(query_vectors[0])
                    if query is None:
                        raise embeddings.EmbeddingError("invalid_query_vector")
                    for position, entry in enumerate(entries):
                        if entry["meta"]["id"] not in consented_ids:
                            continue
                        vector = embeddings.unpack(entry["chunk"].get("embedding"))
                        if vector is not None and vector.shape == query.shape:
                            semantic_text[position] = float(query @ vector)
                    for meta, _chunks in resources:
                        if meta["kind"] != "image" or meta["id"] not in consented_ids:
                            continue
                        vector = embeddings.unpack(meta.get("embedding"))
                        if vector is not None and vector.shape == query.shape:
                            semantic_images[meta["id"]] = float(query @ vector)
                    embedded = bool(semantic_text or semantic_images)
                    embedding_info = (
                        {
                            "provider": "wemm",
                            "model": embeddings.model(),
                            "dimensions": embeddings.dimensions(),
                        }
                        if embedded
                        else {
                            "provider": "wemm",
                            "error": "no_usable_vectors",
                            "notice": "附件向量化未返回可用结果，已自动切换为本地文本排序。",
                        }
                    )
        except embeddings.EmbeddingError as exc:
            reason = str(exc) or type(exc).__name__
            notice = (
                "已取消附件向量化授权，已切换为本地文本排序。"
                if reason == "cancelled"
                else "附件向量化未完成，已自动切换为本地文本排序。"
            )
            embedding_info = {
                "provider": "wemm",
                "error": type(exc).__name__,
                "reason": reason,
                "notice": notice,
            }

    if embedded:
        text_references = _text_references(entries, lexical, semantic_text, fused=True)
    else:
        text_references = _text_references(entries, lexical, semantic_text, fused=False)
    if not text_references:
        text_references = _preview_references(resources)
    images = _image_references(resources, query_terms, semantic_images)
    files = []
    for meta, chunks in resources:
        if meta["kind"] == "image" or chunks:
            continue
        files.append(
            {
                "id": f"{meta['id']}:file",
                "attachment_id": meta["id"],
                "name": meta["name"],
                "kind": "file",
                "format": meta.get("format"),
                "url": meta["url"],
                "expires_at": _expires_at(meta),
                "section": "",
                "text": "",
                "score": 0,
                "match": "file",
            }
        )
    report = {
        "ranking": "wemm-embedding" if embedded else "local-text",
        "consent": resolved["trace"],
    }
    if embedding_info:
        report["embedding"] = embedding_info
    return [*text_references, *images, *files][:MAX_REFERENCES], report


def references(ids: list[str], question: str) -> list[dict]:
    """Compatibility wrapper for callers that only need the reference list."""
    return references_report(ids, question)[0]
