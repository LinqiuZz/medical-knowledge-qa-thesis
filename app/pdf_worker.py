"""Isolated PDF text extraction for attachment ingestion.

The API process runs this file as a short-lived child process so a PDF parse that
blocks inside ``pypdf`` (or merely takes too long) can be terminated at the hard
deadline or as soon as the uploading client disconnects.  Only the standard
library and ``pypdf`` are imported here so spawning stays cheap.

Usage: ``python app/pdf_worker.py <request.json> <result.json>``.  The request
holds ``source``, ``timeout``, ``max_pages`` and ``max_chars``.  The result is
``{"ok": true, "blocks": [[section, text], ...], "warning": ...}}`` or
``{"ok": false, "error": "parse_timeout" | "pdf_encrypted" | "parse_error"}``.
"""

from __future__ import annotations

import json
import os
import re
import sys
import threading
import time
from pathlib import Path


def _clean_text(value: str) -> str:
    """Same normalisation as ``attachments._clean_text`` (kept local to avoid heavy imports)."""
    value = value.replace("\x00", "")
    value = value.replace("\r\n", "\n").replace("\r", "\n")
    return re.sub(r"\n{3,}", "\n\n", value).strip()


def _write_result(path: Path, payload: dict) -> None:
    temporary = path.with_name(path.name + ".tmp")
    temporary.write_text(
        json.dumps(payload, ensure_ascii=False, separators=(",", ":")), "utf-8"
    )
    os.replace(temporary, path)


def _arm_watchdog(seconds: float) -> None:
    """Exit even if the parent disappears while one pypdf call is wedged."""

    def _expire() -> None:
        time.sleep(seconds)
        os._exit(124)

    threading.Thread(target=_expire, name="pdf-parse-watchdog", daemon=True).start()


def extract(request: dict) -> dict:
    started = time.monotonic()
    timeout = max(0.01, float(request.get("timeout", 15.0)))
    max_pages = max(1, int(request.get("max_pages", 200)))
    max_chars = max(1, int(request.get("max_chars", 400_000)))
    deadline = started + timeout
    _arm_watchdog(timeout + 0.5)

    def _timed_out() -> bool:
        return time.monotonic() > deadline

    try:
        from pypdf import PdfReader
        from pypdf.errors import PyPdfError
    except ImportError:  # pragma: no cover - declared in requirements
        return {
            "ok": True,
            "blocks": [],
            "warning": "PDF 解析组件不可用，未建立文字索引。",
        }

    try:
        with open(request["source"], "rb") as fp:
            reader = PdfReader(fp)
            if reader.is_encrypted:
                try:
                    decrypted = reader.decrypt("")
                except (
                    ValueError,
                    TypeError,
                    RuntimeError,
                    PyPdfError,
                    NotImplementedError,
                ):
                    decrypted = False
                if not decrypted:
                    return {"ok": False, "error": "pdf_encrypted"}
            blocks: list[list[str]] = []
            total = 0
            truncated = False
            for number, page in enumerate(reader.pages, 1):
                if _timed_out():
                    return {"ok": False, "error": "parse_timeout"}
                if number > max_pages:
                    truncated = True
                    break
                try:
                    text = _clean_text(page.extract_text() or "")
                except (
                    PyPdfError,
                    ValueError,
                    TypeError,
                    KeyError,
                    AttributeError,
                    OverflowError,
                    IndexError,
                    RecursionError,
                ):
                    text = ""
                if _timed_out():
                    return {"ok": False, "error": "parse_timeout"}
                if not text:
                    continue
                if total >= max_chars:
                    truncated = True
                    break
                if total + len(text) > max_chars:
                    text = text[: max_chars - total]
                    truncated = True
                if text:
                    blocks.append([f"第 {number} 页", text])
                    total += len(text)
            if _timed_out():
                return {"ok": False, "error": "parse_timeout"}
        warning = (
            f"只索引了前 {max_pages} 页或前 {max_chars} 个字符。" if truncated else None
        )
        return {"ok": True, "blocks": blocks, "warning": warning}
    except (
        PyPdfError,
        ValueError,
        TypeError,
        KeyError,
        AttributeError,
        OverflowError,
        IndexError,
        RecursionError,
        OSError,
    ):
        return {"ok": False, "error": "parse_error"}


def main(argv: list[str]) -> int:
    if len(argv) != 3:
        return 2
    request_path = Path(argv[1])
    result_path = Path(argv[2])
    try:
        request = json.loads(request_path.read_text("utf-8"))
        result = extract(request)
    except Exception:  # pragma: no cover - defensive child guard
        result = {"ok": False, "error": "parse_error"}
    _write_result(result_path, result)
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))