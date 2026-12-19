"""Request-scoped images and documents used as retrieval references.

Uploads are kept in their own directory rather than in the published corpus:
they are not evidence and must not silently become medical sources.  A
request references them by opaque IDs, and the QA response carries the
retrieved passages/images alongside (never instead of) published citations.

Text extraction is deliberately local and conservative.  Images are not OCRed
here.  When WeMM is configured, text chunks and images are embedded for
attachment ranking; provider failures fall back to local lexical ranking.
"""

from __future__ import annotations

import json
import math
import os
import re
import shutil
import time
import uuid
import zipfile
from collections import Counter
from pathlib import Path
from threading import Lock
from xml.etree import ElementTree

from fastapi import HTTPException, UploadFile
from starlette.concurrency import run_in_threadpool

from . import embeddings, store

# One file per upload, five attachments per question.  The request body
# ASGI policy caps multipart bytes before parsing; the streaming check
# below is the authoritative limit.
MAX_BYTES = 50 * 1024 * 1024
MAX_FILES = 5
MAX_REFERENCES = 9
MAX_TEXT_REFERENCES = 4
MAX_CHUNKS = 400
MAX_INDEX_CHARS = 400_000
MAX_PDF_PAGES = 200
MAX_DOCX_XML = 16 * 1024 * 1024
CHUNK_CHARS = 900
CHUNK_OVERLAP = 80
TTL_SECONDS = 24 * 60 * 60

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


def directory() -> Path:
    """Directory for uploads, overridable for tests and isolated deployments."""
    path = Path(
        os.getenv("ECG_ATTACHMENT_DIR", str(store.ROOT / "runtime" / "attachments"))
    ).resolve()
    path.mkdir(parents=True, exist_ok=True)
    return path


def _check_id(value: str) -> str:
    if not isinstance(value, str) or not _ID.fullmatch(value):
        raise HTTPException(404, "附件不存在或已过期，请重新上传。")
    return value


def _url(aid: str) -> str:
    return f"/api/attachments/{aid}/file"


def _write_json(path: Path, value) -> None:
    temporary = path.with_name(path.name + ".tmp")
    temporary.write_text(
        json.dumps(value, ensure_ascii=False, separators=(",", ":")), "utf-8"
    )
    os.replace(temporary, path)


def _load_meta(aid: str) -> dict:
    aid = _check_id(aid)
    path = directory() / aid / "meta.json"
    try:
        meta = json.loads(path.read_text("utf-8"))
    except (OSError, ValueError, TypeError):
        raise HTTPException(404, "附件不存在或已过期，请重新上传。") from None
    if not isinstance(meta, dict) or meta.get("id") != aid:
        raise HTTPException(404, "附件不存在或已过期，请重新上传。")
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
    result["has_text"] = bool(meta.get("chunks"))
    return result


def cleanup() -> None:
    """Drop expired uploads and abandoned partial directories.

    Called at request boundaries; a 24-hour window keeps an attachment alive
    long enough for the browser to fetch images back from an answer.
    """
    folder = directory()
    now = time.time()
    with _LOCK:
        try:
            children = list(folder.iterdir())
        except OSError:
            return
        for child in children:
            if not child.is_dir() or not _ID.fullmatch(child.name):
                continue
            meta = child / "meta.json"
            try:
                data = json.loads(meta.read_text("utf-8"))
                age = now - float(data["created_at"])
            except (OSError, ValueError, TypeError, KeyError):
                # A failed upload never reaches meta.json. Give any in-flight
                # directory a grace period instead of deleting it mid-write.
                try:
                    age = now - child.stat().st_mtime
                except OSError:
                    continue
                if age < 3600:
                    continue
            if age > TTL_SECONDS:
                shutil.rmtree(child, ignore_errors=True)


def check_owner(aid: str, owner: str | None) -> None:
    if _load_meta(aid).get("owner") != owner:
        raise HTTPException(404, "附件不存在或已过期，请重新上传。")


def get(aid: str) -> dict:
    cleanup()
    return _public(_load_meta(aid))


def delete(aid: str) -> None:
    cleanup()
    folder = directory() / _check_id(aid)
    with _LOCK:
        meta = folder / "meta.json"
        if not meta.is_file():
            raise HTTPException(404, "附件不存在或已过期，请重新上传。")
        try:
            # Keep ownership metadata until the payload is gone so the same
            # owner can retry after a Windows preview closes its file handle.
            (folder / "source").unlink(missing_ok=True)
            (folder / "chunks.json").unlink(missing_ok=True)
            meta.unlink()
            folder.rmdir()
        except OSError:
            raise HTTPException(409, "附件暂时无法删除，请关闭预览后重试。") from None


def file(aid: str) -> tuple[dict, Path]:
    cleanup()
    meta = _load_meta(aid)
    path = directory() / _check_id(aid) / "source"
    if not path.is_file():
        raise HTTPException(404, "附件不存在或已过期，请重新上传。")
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
            raise HTTPException(
                415, "图片内容无法识别，请选择有效的 PNG、JPG、WEBP 或 GIF 图片。"
            )
        if actual != expected:
            raise HTTPException(415, "图片内容与文件扩展名不符，请重新选择文件。")
        return actual
    if expected == "pdf" and not head.startswith(b"%PDF-"):
        raise HTTPException(415, "文件内容不是有效的 PDF。")
    if expected == "docx" and not head.startswith(b"PK\x03\x04"):
        raise HTTPException(415, "文件内容不是有效的 DOCX 文档。")
    return expected


def _clean_text(value: str) -> str:
    value = value.replace("\x00", "")
    value = value.replace("\r\n", "\n").replace("\r", "\n")
    return re.sub(r"\n{3,}", "\n\n", value).strip()


def _decode_text(data: bytes) -> str:
    encodings = ["utf-8-sig"]
    if data.startswith((b"\xff\xfe", b"\xfe\xff")):
        encodings = ["utf-16", "utf-8-sig"]
    else:
        encodings += ["gb18030", "utf-16"]
    for encoding in encodings:
        try:
            text = data.decode(encoding)
        except (UnicodeDecodeError, UnicodeError):
            continue
        sample = text[:20000]
        if sample:
            printable = sum(
                character.isprintable() or character.isspace() for character in sample
            )
            if printable / len(sample) < 0.82:
                continue
        return text
    raise HTTPException(415, "无法识别文本文件编码，请转换为 UTF-8 后重新上传。")


def _read_text(path: Path) -> str:
    return _decode_text(path.read_bytes())


def _pdf_blocks(path: Path) -> tuple[list[tuple[str, str]], str | None]:
    try:
        from pypdf import PdfReader
        from pypdf.errors import PyPdfError
    except ImportError:  # pragma: no cover - declared in requirements
        return [], "PDF 解析组件不可用，未建立文字索引。"
    try:
        reader = PdfReader(str(path))
        if reader.is_encrypted:
            try:
                reader.decrypt("")
            except (
                ValueError,
                TypeError,
                RuntimeError,
                PyPdfError,
                NotImplementedError,
            ):
                raise HTTPException(415, "PDF 已加密，无法提取文字。") from None
        blocks: list[tuple[str, str]] = []
        total = 0
        truncated = False
        for number, page in enumerate(reader.pages, 1):
            if number > MAX_PDF_PAGES:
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
            if not text:
                continue
            if total + len(text) > MAX_INDEX_CHARS:
                text = text[: MAX_INDEX_CHARS - total]
                truncated = True
            if text:
                blocks.append((f"第 {number} 页", text))
                total += len(text)
            if total >= MAX_INDEX_CHARS:
                truncated = True
                break
        return blocks, ("只索引了前 200 页或前 400000 个字符。" if truncated else None)
    except HTTPException:
        raise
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
        raise HTTPException(415, "无法解析该 PDF 文件。") from None


def _docx_blocks(path: Path) -> tuple[list[tuple[str, str]], str | None]:
    try:
        with zipfile.ZipFile(path) as archive:
            info = archive.getinfo("word/document.xml")
            if info.file_size > MAX_DOCX_XML:
                return [], "文档正文过大，未建立全文索引。"
            raw = archive.read(info)
        root = ElementTree.fromstring(raw)
    except (zipfile.BadZipFile, KeyError, ElementTree.ParseError, ValueError, OSError, RuntimeError, EOFError):
        raise HTTPException(415, "无法解析该 DOCX 文档。") from None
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
    semantic: bool = True,
) -> dict:
    kind = "image" if fmt in _IMAGE_FORMATS else "document"
    warning = None
    chunks: list[dict] = []
    chars = 0
    embedded = False
    if kind == "document":
        if fmt == "pdf":
            blocks, warning = _pdf_blocks(target)
        elif fmt == "docx":
            blocks, warning = _docx_blocks(target)
        else:
            text = _read_text(target)
            blocks = [("正文", text)] if text.strip() else []
        chunks, chars, truncated = _chunks(blocks)
        if truncated:
            warning = "正文较长，只索引了前 400000 个字符、400 段或 200 页。"
        if not chunks and warning is None:
            warning = "未提取到可检索文字，仍作为附件参考保留。"
        try:
            embedded = semantic and _embed_chunks(chunks)
        except embeddings.EmbeddingError:
            for chunk in chunks:
                chunk.pop("embedding", None)
    image_embedding = _embed_image(target) if semantic and kind == "image" else None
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
        "created_at": time.time(),
    }
    _write_json(folder / "chunks.json", chunks)
    _write_json(folder / "meta.json", meta)
    return _public(meta)


async def save(
    upload: UploadFile, owner: str | None = None, semantic: bool = True
) -> dict:
    cleanup()
    name = _safe_name(upload.filename)
    ext = Path(name).suffix.lower()
    if ext not in _ALLOWED:
        raise HTTPException(
            415,
            "暂不支持该文件类型。可上传 PNG、JPG、WEBP、GIF、PDF、DOCX、TXT、MD、CSV 或 JSON。",
        )
    aid = uuid.uuid4().hex
    folder = directory() / aid
    folder.mkdir(parents=True, exist_ok=False)
    target = folder / "source"
    head = bytearray()
    total = 0
    try:
        with target.open("wb") as out:
            while True:
                piece = await upload.read(1024 * 1024)
                if not piece:
                    break
                total += len(piece)
                if total > MAX_BYTES:
                    raise HTTPException(413, "单个附件不能超过 50 MB。")
                if len(head) < 512:
                    head.extend(piece[: 512 - len(head)])
                out.write(piece)
        if total == 0:
            raise HTTPException(422, "附件内容为空。")
        fmt = _format(ext, bytes(head))
        return await run_in_threadpool(
            _index, aid, name, fmt, total, folder, target, owner, semantic
        )
    except Exception:
        shutil.rmtree(folder, ignore_errors=True)
        raise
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


def references_report(
    ids: list[str], question: str, semantic: bool = True
) -> tuple[list[dict], dict]:
    """Return attachment references and the ranking metadata for the trace."""
    cleanup()
    unique = list(dict.fromkeys(ids or []))
    if not unique:
        return [], {"ranking": "local-text"}
    resources = [(_load_meta(aid), _load_chunks(aid)) for aid in unique]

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
    has_vectors = any(entry["chunk"].get("embedding") for entry in entries) or any(
        meta.get("embedding") for meta, _chunks in resources if meta["kind"] == "image"
    )
    if semantic and embeddings.enabled() and has_vectors:
        try:
            query = embeddings.unit(embeddings.embed_texts([question])[0])
            if query is None:
                raise embeddings.EmbeddingError("invalid_query_vector")
            for position, entry in enumerate(entries):
                vector = embeddings.unpack(entry["chunk"].get("embedding"))
                if vector is not None and vector.shape == query.shape:
                    semantic_text[position] = float(query @ vector)
            for meta, _chunks in resources:
                if meta["kind"] != "image":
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
                else {"provider": "wemm", "error": "no_usable_vectors"}
            )
        except embeddings.EmbeddingError as exc:
            embedding_info = {"provider": "wemm", "error": type(exc).__name__}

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
                "section": "",
                "text": "",
                "score": 0,
                "match": "file",
            }
        )
    report = {"ranking": "wemm-embedding" if embedded else "local-text"}
    if embedding_info:
        report["embedding"] = embedding_info
    return [*text_references, *images, *files][:MAX_REFERENCES], report


def references(ids: list[str], question: str) -> list[dict]:
    """Compatibility wrapper for callers that only need the reference list."""
    return references_report(ids, question)[0]
