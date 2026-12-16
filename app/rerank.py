"""One text-only rerank of the bounded, published first-pass pool."""

import math
import os
from time import perf_counter

import httpx

MODEL = "Qwen3-Reranker-8B"
URL = "https://api.moark.com/v1/rerank"


def enabled():
    return bool(os.getenv("QWEN_RERANK_API_KEY", "").strip())


def _scores(payload, size):
    if not isinstance(payload, dict) or payload.get("model", MODEL) != MODEL:
        raise ValueError("unexpected model")
    items = payload.get("results")
    if not isinstance(items, list) or len(items) != size:
        raise ValueError("missing scores")
    scores = {}
    for row in items:
        if not isinstance(row, dict):
            raise TypeError("invalid result")
        i, score = row.get("index"), row.get("relevance_score")
        if (
            type(i) is not int
            or not 0 <= i < size
            or i in scores
            or type(score) not in (float, int)
            or not 0 <= score <= 1
            or not math.isfinite(score)
        ):
            raise ValueError("invalid ranking")
        scores[i] = score
    return scores


def rank(question, candidates, evidence):
    ids = list(dict.fromkeys(pid for pid in candidates if pid in evidence))
    info = {"model": MODEL, "candidates": len(ids)}
    if len(ids) < 2:
        return ids, {**info, "status": "too_few"}
    if not enabled():
        return ids, {**info, "status": "missing_key"}

    # No attachments, account information, conversation, raw responses or URLs.
    docs = [
        "\n".join(
            evidence[pid][field] for field in ("title", "section", "summary", "excerpt")
        )[:1800]
        for pid in ids
    ]
    start = perf_counter()
    try:
        response = httpx.post(
            URL,
            headers={
                "Authorization": "Bearer " + os.environ["QWEN_RERANK_API_KEY"].strip()
            },
            json={
                "model": MODEL,
                "query": question,
                "documents": docs,
                "top_n": len(ids),
                "return_documents": False,
            },
            timeout=httpx.Timeout(12, connect=5),
            trust_env=False,
            follow_redirects=False,
        )
        response.raise_for_status()
        scores = _scores(response.json(), len(ids))
    except httpx.HTTPStatusError as exc:
        info["status"] = f"http_{exc.response.status_code}"
    except httpx.HTTPError:
        info["status"] = "unavailable"
    except (TypeError, ValueError, RecursionError):
        info["status"] = "invalid_response"
    else:
        order = sorted(range(len(ids)), key=scores.get, reverse=True)
        info.update(status="ready", changed=order != list(range(len(ids))))
        ids = [ids[i] for i in order]
    info["elapsed_ms"] = round((perf_counter() - start) * 1000, 2)
    return ids, info
