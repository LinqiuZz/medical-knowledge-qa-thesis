import json
import math

import httpx
import pytest

from app import rerank
from benchmarks.independent_eval import ARMS, QWEN_ARM, _grade


def test_rerank_scores_preserve_identity_and_hide_private_fields(monkeypatch):
    monkeypatch.setenv("QWEN_RERANK_API_KEY", "test-key")
    evidence = {
        pid: {
            "title": pid,
            "section": "A",
            "summary": "中文",
            "excerpt": "P wave",
            "notes": "private",
        }
        for pid in ["a", "b", "c"]
    }

    def post(url, **kwargs):
        assert url == "https://api.moark.com/v1/rerank"
        assert kwargs["headers"]["Authorization"] == "Bearer test-key"
        payload = kwargs["json"]
        assert payload["model"] == "Qwen3-Reranker-8B"
        assert payload["top_n"] == 3 and not payload["return_documents"]
        assert payload["documents"][1] == "b\nA\n中文\nP wave"
        assert "private" not in str(payload)
        return httpx.Response(
            200,
            request=httpx.Request("POST", url),
            json={
                "model": rerank.MODEL,
                "results": [
                    {
                        "index": i,
                        "relevance_score": score,
                        "document": {"text": "private"},
                    }
                    for i, score in [(2, 0.3), (1, 0.9), (0, 0.3)]
                ],
            },
        )

    monkeypatch.setattr(rerank.httpx, "post", post)
    ids, trace = rerank.rank("P波", ["a", "b", "a", "unpublished", "c"], evidence)
    assert ids == ["b", "a", "c"] and trace["changed"] and trace["status"] == "ready"
    assert "private" not in str(trace) and "P波" not in str(trace)


@pytest.mark.parametrize(
    "idx,score",
    [
        (0, 1),
        (-1, 0.3),
        (2, 0.4),
        (True, 0.3),
        (1, True),
        (1, math.nan),
        (1, math.inf),
        (1, -0.1),
        (1, 1.01),
    ],
)
def test_invalid_scores_or_indices_rejected(idx, score):
    with pytest.raises(ValueError):
        rerank._scores(
            {
                "results": [
                    {"index": 0, "relevance_score": 0},
                    {"index": idx, "relevance_score": score},
                ]
            },
            2,
        )


def test_fail_closed_benchmark_and_runtime_fallback(monkeypatch):
    evidence = {
        i: {"title": i, "section": "段", "summary": "摘要", "excerpt": "text"}
        for i in "ab"
    }

    def timeout(*args, **kwargs):
        raise httpx.ReadTimeout("sensitive")

    monkeypatch.setattr(rerank.httpx, "post", timeout)
    monkeypatch.delenv("QWEN_RERANK_API_KEY", raising=False)
    assert rerank.rank("q", list("ab"), evidence)[1]["status"] == "missing_key"
    monkeypatch.setenv("QWEN_RERANK_API_KEY", "test")
    ids, info = rerank.rank("q", list("ab"), evidence)
    assert ids == list("ab") and info["status"] == "unavailable"
    assert "sensitive" not in json.dumps(info)
    case = {"id": "X", "expected": ["a:1"], "hops": 1}
    body = {"trace": {"selected": "hybrid", "rerank": info}}
    for arm in (QWEN_ARM, ARMS["hybrid"]):
        with pytest.raises(ValueError, match="重排"):
            _grade(case, body, arm)


def test_pre_retrieval_clarification_is_not_a_vector_hit():
    case = {"id": "X", "expected": ["a:1"], "hops": 1}
    body = {
        "status": "clarify",
        "trace": {
            "selected": None,
            "decision": {"provider": "none"},
            "retrieval_ms": None,
        },
    }
    row = _grade(case, body, ARMS["vector"])
    assert row["pre_retrieval"] and not row["complete"] and row["vectors"] is None
    body["trace"]["selected"] = "rag"
    with pytest.raises(ValueError, match="向量召回"):
        _grade(case, body, ARMS["vector"])
