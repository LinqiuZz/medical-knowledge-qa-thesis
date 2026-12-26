"""WeMM text and image encoding for attachments and the publication index."""

from __future__ import annotations

import base64
import binascii
import io
import math
import os
from contextlib import contextmanager
from contextvars import ContextVar

import httpx
import numpy as np

from . import gateway

DEFAULT_BASE_URL = "https://api.moark.com/v1"
DEFAULT_MODEL = "WeMM-Embedding-9B"
DEFAULT_DIMENSIONS = 2048
BATCH_SIZE = 16
REQUEST_TIMEOUT = 60.0
QUERY_TIMEOUT = 8.0
IMAGE_EDGE = 1600
IMAGE_MAX_PIXELS = 40_000_000
JPEG_QUALITY = 85

_cancel_check: ContextVar = ContextVar("wemm_cancel_check", default=None)


@contextmanager
def cancel_scope(check):
    token = _cancel_check.set(check)
    try:
        yield
    finally:
        _cancel_check.reset(token)


def _is_cancelled() -> bool:
    check = _cancel_check.get()
    return bool(check and check())


class EmbeddingError(Exception):
    """The optional provider was unavailable or returned malformed vectors."""

    def __init__(self, message: str = "", *, abandon_reason: str | None = None):
        super().__init__(message)
        self.abandon_reason = abandon_reason


def _ensure_not_cancelled() -> None:
    if _is_cancelled():
        raise EmbeddingError("cancelled", abandon_reason="cancelled")


def _key() -> str:
    return os.getenv("WEMM_API_KEY", "").strip()


def enabled() -> bool:
    return bool(_key())


def base_url() -> str:
    return (
        os.getenv("WEMM_BASE_URL", DEFAULT_BASE_URL).strip() or DEFAULT_BASE_URL
    ).rstrip("/")


def service_label() -> str:
    return gateway.sanitize_service_label(base_url())


def model() -> str:
    return os.getenv("WEMM_EMBEDDING_MODEL", DEFAULT_MODEL).strip() or DEFAULT_MODEL


def dimensions() -> int:
    try:
        value = int(os.getenv("WEMM_DIMENSIONS", str(DEFAULT_DIMENSIONS)))
    except ValueError:
        return DEFAULT_DIMENSIONS
    return value if 1 <= value <= 32768 else DEFAULT_DIMENSIONS


def _parse(body, count: int) -> list[list[float]]:
    if not isinstance(body, dict) or body.get("error"):
        raise EmbeddingError("invalid_response")
    items = body.get("data")
    if not isinstance(items, list):
        raise EmbeddingError("invalid_response")
    if len(items) != count:
        raise EmbeddingError("invalid_count")
    if any(isinstance(item, dict) and "index" in item for item in items):
        if not all(
            isinstance(item, dict) and type(item.get("index")) is int for item in items
        ):
            raise EmbeddingError("invalid_index")
        indexed = sorted(
            ((item["index"], pos, item) for pos, item in enumerate(items)),
            key=lambda entry: (entry[0], entry[1]),
        )
        if [index for index, _pos, _item in indexed] != list(range(count)):
            raise EmbeddingError("invalid_index")
        items = [item for _index, _pos, item in indexed]
    expected = dimensions()
    vectors = []
    for item in items:
        if not isinstance(item, dict):
            raise EmbeddingError("invalid_item")
        embedding = item.get("embedding")
        if not isinstance(embedding, list) or len(embedding) != expected:
            raise EmbeddingError("invalid_dimensions")
        vector = []
        norm_sq = 0.0
        for value in embedding:
            if type(value) not in (int, float):
                raise EmbeddingError("invalid_values")
            number = float(value)
            if not math.isfinite(number):
                raise EmbeddingError("invalid_values")
            vector.append(number)
            norm_sq += number * number
        if norm_sq <= 1e-24:
            raise EmbeddingError("invalid_vector")
        vectors.append(vector)
    return vectors


def _request(inputs: list[dict]) -> list[list[float]]:
    _ensure_not_cancelled()
    key = _key()
    if not key:
        raise EmbeddingError("missing_key")
    # Interactive single-text requests should fail over promptly. Large batches
    # and image uploads use the longer indexing budget.
    small = len(inputs) == 1 and "text" in inputs[0] and len(inputs[0]["text"]) <= 600
    timeout = QUERY_TIMEOUT if small else REQUEST_TIMEOUT
    try:
        with gateway.send_guard(_ensure_not_cancelled):
            body = gateway.post(
                "wemm",
                base_url() + "/embeddings",
                headers={"Authorization": "Bearer " + key},
                json={
                    "model": model(),
                    "dimensions": dimensions(),
                    "input": inputs,
                },
                timeout=timeout,
            )
    except EmbeddingError:
        raise
    except (httpx.HTTPError, ValueError, TypeError, OSError) as exc:
        raise EmbeddingError(type(exc).__name__) from exc
    return _parse(body, len(inputs))


def _embed(inputs: list[dict]) -> list[list[float]]:
    vectors: list[list[float]] = []
    for start in range(0, len(inputs), BATCH_SIZE):
        if _is_cancelled():
            raise EmbeddingError("cancelled")
        vectors.extend(_request(inputs[start : start + BATCH_SIZE]))
    return vectors


def reading_batch(texts):
    """Bounded background batch for the public textbook corpus."""
    return _request([{"text": value} for value in texts])


def embed_texts(texts: list[str]) -> list[list[float]]:
    if not texts:
        return []
    if any(not isinstance(text, str) or not text for text in texts):
        raise EmbeddingError("empty_text")
    return _embed([{"text": text} for text in texts])


def _image_bytes(raw: bytes) -> bytes:
    try:
        from PIL import Image, ImageOps
    except ImportError as exc:
        raise EmbeddingError("image_processor_unavailable") from exc
    try:
        with Image.open(io.BytesIO(raw)) as source:
            try:
                source.seek(0)
            except OSError:
                pass
            if source.width * source.height > IMAGE_MAX_PIXELS:
                raise EmbeddingError("image_too_large")
            image = ImageOps.exif_transpose(source)
            image.thumbnail((IMAGE_EDGE, IMAGE_EDGE), Image.Resampling.LANCZOS)
            has_alpha = image.mode in {"RGBA", "LA"} or (
                image.mode == "P" and "transparency" in image.info
            )
            if has_alpha:
                rgba = image.convert("RGBA")
                background = Image.new("RGB", rgba.size, (255, 255, 255))
                background.paste(rgba, mask=rgba.getchannel("A"))
                image = background
            elif image.mode != "RGB":
                image = image.convert("RGB")
            output = io.BytesIO()
            image.save(output, format="JPEG", quality=JPEG_QUALITY)
            return output.getvalue()
    except EmbeddingError:
        raise
    except Exception as exc:
        raise EmbeddingError("image_preprocess_failed") from exc


def image_data(raw: bytes) -> str:
    encoded = base64.b64encode(_image_bytes(raw)).decode("ascii")
    return "data:image/jpeg;base64," + encoded


def embed_image(raw: bytes) -> list[float]:
    return _embed([{"image": image_data(raw)}])[0]


def unit(vector) -> np.ndarray | None:
    try:
        array = np.asarray(vector, dtype=np.float64)
    except (TypeError, ValueError):
        return None
    if array.ndim != 1 or not np.isfinite(array).all():
        return None
    norm = float(np.linalg.norm(array))
    if norm <= 1e-12:
        return None
    return array / norm


def pack(vector) -> str:
    normalized = unit(vector)
    if normalized is None:
        raise EmbeddingError("invalid_vector")
    return base64.b64encode(normalized.astype("<f4").tobytes()).decode("ascii")


def unpack(value) -> np.ndarray | None:
    if not isinstance(value, str) or not value:
        return None
    try:
        raw = base64.b64decode(value, validate=True)
    except (binascii.Error, ValueError):
        return None
    vector = np.frombuffer(raw, dtype="<f4")
    return unit(vector)
