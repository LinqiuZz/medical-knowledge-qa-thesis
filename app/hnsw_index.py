"""Optional HNSW sidecar. SQLite and the current published matrix stay authoritative."""
import hashlib
from functools import lru_cache
import json
import logging
import os
import tempfile
import weakref
from pathlib import Path
from threading import Lock

import numpy as np

_lock = Lock()
_log = logging.getLogger(__name__)


def enabled(reading=False):
    key = "READING_VECTOR_BACKEND" if reading else "QA_VECTOR_BACKEND"
    return os.getenv(key, os.getenv("VECTOR_BACKEND", "flat")).strip().lower() == "hnsw"


def _setting(name, default, low, high):
    n = int(os.getenv(name, str(default)))
    if not low <= n <= high:
        raise ValueError(name)
    return n


@lru_cache(maxsize=1)
def _backend():
    from importlib.metadata import version, PackageNotFoundError
    try:
        backend = "chroma-" + version("chroma-hnswlib")
    except PackageNotFoundError:
        backend = "upstream-" + version("hnswlib")
    return backend


def _params(encoder):
    m = _setting("HNSW_M", 32, 2, 128)
    ef = _setting("HNSW_EF_CONSTRUCTION", 200, m, 4096)
    token = hashlib.sha256(json.dumps(encoder).encode()).hexdigest()
    return [1, _backend(), token, m, ef]


def _digest(ids, matrix):
    h = hashlib.sha256(json.dumps(ids, separators=(",", ":")).encode())
    h.update(memoryview(matrix).cast("B"))
    return h.hexdigest()


def _paths(filename):
    return Path(str(filename) + ".hnsw"), Path(str(filename) + ".hnsw.json")


def _load(filename, params, ids, matrix, append=False):
    import hnswlib
    graph, manifest = _paths(filename)
    meta = json.loads(manifest.read_text("utf8"))
    n = meta["count"]
    if (meta["params"] != params or not 0 < n <= len(ids)
            or (not append and n != len(ids))
            or meta["snapshot"] != _digest(ids[:n], matrix[:n])):
        raise ValueError("stale index")
    # Load the verified bytes even if a parallel publisher replaces the file.
    with tempfile.TemporaryDirectory(dir=graph.parent) as tmp:
        copy = Path(tmp) / "index"
        with graph.open("rb") as src, copy.open("wb") as dst:
            h = hashlib.sha256()
            while chunk := src.read(1024 * 1024):
                h.update(chunk)
                dst.write(chunk)
        if h.hexdigest() != meta["sha256"]:
            raise ValueError("damaged index")
        index = hnswlib.Index(space="cosine", dim=matrix.shape[1])
        index.load_index(str(copy), max_elements=len(ids))
    if index.get_current_count() != n:
        raise ValueError("index count mismatch")
    return index, n


def publish(filename, encoder, ids, matrix):
    """Extend a verified unchanged prefix. Rebuild on edits, reorder or withdrawal."""
    import hnswlib
    params = _params(encoder)
    graph, manifest = _paths(filename)
    if not ids:
        return "empty"
    try:
        index, n = _load(filename, params, ids, matrix, append=True)
    except Exception:
        n = 0
        index = hnswlib.Index(space="cosine", dim=matrix.shape[1])
        index.init_index(max_elements=len(ids), M=params[-2], ef_construction=params[-1])
    if n == len(ids):
        return "unchanged"
    index.add_items(matrix[n:], np.arange(n, len(ids)), num_threads=1)
    with tempfile.TemporaryDirectory(dir=graph.parent) as tmp:
        data = Path(tmp) / "graph"
        meta = Path(tmp) / "manifest"
        index.save_index(str(data))
        with data.open("rb") as f:
            digest = hashlib.file_digest(f, "sha256").hexdigest()
        meta.write_text(json.dumps(dict(params=params, count=len(ids),
                                        snapshot=_digest(ids, matrix), sha256=digest)), "utf8")
        with _lock:
            os.replace(data, graph)
            os.replace(meta, manifest)
            _cache.pop(filename, None)
    return "extended" if n else "rebuilt"


# One live matrix per corpus. Never use a graph bound to a different row order.
_cache = {}


def search(filename, encoder, ids, matrix, vec, limit, *, reading=False):
    if not 0 < limit < len(ids):
        return None
    try:
        key = "READING_HNSW_EF_SEARCH" if reading else "QA_HNSW_EF_SEARCH"
        ef = _setting(key, os.getenv("HNSW_EF_SEARCH", "64"), 1, 10000)
        params = _params(encoder)
        stamp = tuple((s.st_mtime_ns, s.st_size, s.st_ino)
                      for s in (p.stat() for p in _paths(filename)))
        with _lock:
            cached = _cache.get(filename)
            if (not cached or cached[0]() is not matrix or cached[1] != params
                    or cached[2] != stamp or cached[4] is not ids):
                index, _ = _load(filename, params, ids, matrix)
                if len(_cache) >= 2:
                    _cache.clear()
                _cache[filename] = (weakref.ref(matrix), params, stamp, index, ids)
            else:
                index = cached[3]
            index.set_ef(max(ef, limit))
            labels, distances = index.knn_query(vec, k=limit, num_threads=1)
        rows = labels[0]
        if (len(set(rows)) != limit or np.any(rows >= len(ids))
                or np.any(rows < 0) or not np.isfinite(distances).all()):
            raise ValueError("invalid labels")
        return [ids[i] for i in rows[np.lexsort((rows, distances[0]))]]
    except Exception as exc:
        _log.debug("HNSW fallback: %s", type(exc).__name__)
        return None
