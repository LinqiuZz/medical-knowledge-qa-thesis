"""WeMM text and image encoding for attachments and the publication index."""

from __future__ import annotations

import base64
import binascii
import io
import math
import os

import httpx
import numpy as np

DEFAULT_BASE_URL = "https://api.moark.com/v1"
DEFAULT_MODEL = "WeMM-Embedding-9B"
DEFAULT_DIMENSIONS = 2048
BATCH_SIZE = 16
REQUEST_TIMEOUT = 60.0
QUERY_TIMEOUT = 8.0
IMAGE_EDGE = 1600
IMAGE_MAX_PIXELS = 40_000_000
JPEG_QUALITY = 85


class EmbeddingError(Exception):
    """The optional provider was unavailable or returned malformed vectors."""


def _key() -> str:
    return os.getenv("WEMM_API_KEY", "").strip()


def enabled() -> bool:
    return bool(_key())


def base_url() -> str:
    return (
        os.getenv("WEMM_BASE_URL", DEFAULT_BASE_URL).strip() or DEFAULT_BASE_URL
    ).rstrip("/")


def model() -> str:
    return os.getenv("WEMM_EMBEDDING_MODEL", DEFAULT_MODEL).strip() or DEFAULT_MODEL


def dimensions() -> int:
    try:
        value = int(os.getenv("WEMM_DIMENSIONS", str(DEFAULT_DIMENSIONS)))
    except ValueError:
        return DEFAULT_DIMENSIONS
    return value if 1 <= value <= 32768 else DEFAULT_DIMENSIONS


def _parse(body, count: int) -> list[list[float]]:
    if not isinstance(body, dict) or not isinstance(body.get("data"), list):
        raise EmbeddingError("invalid_response")
    items = body["data"]
    if len(items) != count:
        raise EmbeddingError("invalid_count")
    if all(
        isinstance(item, dict) and isinstance(item.get("index"), int) for item in items
    ):
        indexed = sorted((item["index"], item) for item in items)
        if [index for index, _item in indexed] != list(range(count)):
            raise EmbeddingError("invalid_index")
        items = [item for _index, item in indexed]
    expected = dimensions()
    vectors = []
    for item in items:
        if not isinstance(item, dict):
            raise EmbeddingError("invalid_item")
        embedding = item.get("embedding")
        if not isinstance(embedding, list) or len(embedding) != expected:
            raise EmbeddingError("invalid_dimensions")
        try:
            vector = [float(value) for value in embedding]
        except (TypeError, ValueError) as exc:
            raise EmbeddingError("invalid_values") from exc
        if any(not math.isfinite(value) for value in vector):
            raise EmbeddingError("invalid_values")
        vectors.append(vector)
    return vectors


def _request(inputs: list[dict]) -> list[list[float]]:
    key = _key()
    if not key:
        raise EmbeddingError("missing_key")
    # Interactive single-text requests should fail over promptly. Large batches
    # and image uploads use the longer indexing budget.
    small = len(inputs) == 1 and "text" in inputs[0] and len(inputs[0]["text"]) <= 600
    timeout = QUERY_TIMEOUT if small else REQUEST_TIMEOUT
    try:
        response = httpx.post(
            base_url() + "/embeddings",
            headers={"Authorization": "Bearer " + key},
            json={
                "model": model(),
                "dimensions": dimensions(),
                "input": inputs,
            },
            timeout=httpx.Timeout(timeout, connect=min(6, timeout)),
        )
        response.raise_for_status()
        body = response.json()
    except (httpx.HTTPError, ValueError) as exc:
        raise EmbeddingError(type(exc).__name__) from exc
    return _parse(body, len(inputs))


def _embed(inputs: list[dict]) -> list[list[float]]:
    vectors: list[list[float]] = []
    for start in range(0, len(inputs), BATCH_SIZE):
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
