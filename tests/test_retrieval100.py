import json
import re
from collections import Counter
from unittest.mock import Mock

import httpx
import pytest

from app import workflow
from app.models import Question
from app.recall import Recall
from app.retrieval import experiment
from benchmarks.retrieval import ROOT, evaluate, frozen, frozen_database, key
from benchmarks.strategies import METHODS, Trial, fuse, normalize, ordered


def test_frozen():
    cases = frozen()
    assert Counter(r["id"][0] for r in cases) == {
        "C": 20,
        "H": 25,
        "D": 20,
        "M": 15,
        "A": 10,
        "N": 10,
    }

    def norm(s):
        return re.sub(r"[\W_]+", "", s.casefold())

    old = norm(
        " ".join(p.read_text("utf8") for p in (ROOT / "benchmarks").glob("*.json"))
    )
    questions = {norm(r["question"]) for r in cases}
    assert len(questions) == len({r["id"] for r in cases}) == 100
    assert not any(q in old for q in questions)
    for r in cases:
        if r["id"][0] == "H":
            assert len({pid.split(".")[0] for pid in r["gold"]}) >= 2
        assert bool(r["gold"]) == (r["status"] == "answered")


@pytest.fixture
def cards():
    with frozen_database() as (articles, evidence):
        assert len(articles) == 9 and len(evidence) == 13
        yield evidence


def test_bm25(cards):
    assert {i for r in frozen() for i in r["gold"]} <= {key(c) for c in cards.values()}
    report = evaluate(frozen(), cards, Trial("bm25"), None)
    assert experiment.get() is None
    assert report["overall"]["api_calls"] == 0
    assert (
        report["overall"]["candidate_recall"]
        >= report["overall"]["eligible_recall"]
        > 0
    )
    assert report["overall"]["n"] == 100


def test_bm25_matches_uninstrumented_workflow(cards, monkeypatch):
    # Even on a machine with a generator key, the offline arm must stay extractive.
    monkeypatch.setenv("LINGSHU_API_KEY", "dummy")
    cases = frozen()
    rows = evaluate(cases, cards, Trial("bm25"), None)["rows"]
    for case, row in zip(cases, rows, strict=True):
        question = Question(
            question=case["question"],
            mode="rag",
            decision="local",
            generator="extract",
            semantic=False,
            rerank=False,
            candidate_limit=4,
            save_history=False,
        )
        result = workflow.answer(question, Recall(None))
        ids = {p for claim in result["claims"] for p in claim["citations"]}
        assert (row["status"], row["direct"]) == (
            result["status"],
            sorted(key(cards[p]) for p in ids),
        ), case["id"]


def test_fusion_and_validation():
    assert fuse(["a", "b"], ["c", "b"]) == ["b", "a", "c"]
    assert normalize([3, 4]) == [0.6, 0.8]
    for vec in ([0], [], [float("nan")]):
        with pytest.raises(ValueError):
            normalize(vec)
    for indexes in ([0, 0], [1], [0, 2], [0, True]):
        with pytest.raises(ValueError):
            ordered([{"index": i} for i in indexes], 2)


@pytest.mark.parametrize("method,count", [("pre", 1), ("post", 2), ("adaptive", 2)])
def test_expansion_order(cards, method, count):
    by_key = {key(c): i for i, c in cards.items()}
    qt = by_key["liberty.1"]
    qrs = by_key["medline.3"]
    link = {
        "from": "QT",
        "to": "QRS",
        "predicate": cards[qt]["relations"][0]["predicate"],
        "support": qt,
    }
    rows = [{"id": qt, "paths": [link]}]
    graph = Mock()
    graph.retrieve.return_value = [{"id": qrs, "paths": []}]
    trial = Trial(method)
    trial.dense = Mock(return_value=[qt])
    trial.decide = Mock(side_effect=["expand", "rerank"])
    sizes = []

    def rank(q, p, c):
        sizes.append(len(p))
        return list(reversed(p))

    trial.rerank = rank
    pool, _ = trial.search(
        Question(question="QT"), ["QT"], "definition", cards, [qt], rows, graph
    )
    assert sizes == [count]
    assert graph.retrieve.call_count == 1
    assert graph.retrieve.call_args.args[0] == ["QRS"]
    assert pool == ([qt, qrs] if method == "pre" else [qrs, qt])
    graph.reset_mock()
    trial.decide = Mock(return_value="clarify")
    pool, _ = trial.search(
        Question(question="QT"), ["QT"], "definition", cards, [qt, qrs], rows, graph
    )
    graph.retrieve.assert_not_called()
    if method == "adaptive":
        assert pool is None


@pytest.mark.parametrize("method", METHODS)
def test_pipeline_contract(cards, method, monkeypatch):
    trial = Trial(method)
    graph = Mock()
    graph.retrieve.return_value = []
    monkeypatch.setenv("WEMM_URL", "https://example.invalid/embed")
    monkeypatch.setenv("WEMM_MODEL", "mock")
    monkeypatch.setenv("QWEN_RERANK_URL", "https://example.invalid/rank")
    monkeypatch.setenv("TYPESAFE_API_KEY", "dummy")

    def respond(request):
        body = json.loads(request.content)
        if "input" in body:
            data = {
                "data": [
                    {"index": i, "embedding": [1, 2]} for i in range(len(body["input"]))
                ]
            }
        elif "documents" in body:
            data = {"results": [{"index": i} for i in range(len(body["documents"]))]}
        else:
            name = next(iter(body["questions"]))
            data = {
                "answers": {
                    name: {
                        "choice": "rag" if name == "route" else "answer",
                        "type": "choice",
                        "confidence": 0.9,
                    }
                }
            }
        return httpx.Response(200, json=data)

    with httpx.Client(transport=httpx.MockTransport(respond)) as trial.client:
        report = evaluate([frozen()[1]], cards, trial, graph)
    calls = report["overall"]["providers"]
    assert calls.get("wemm", 0) == (0 if method == "bm25" else 2)
    assert calls.get("qwen", 0) == int(method in {"pre", "post"})
    assert calls.get("jev", 0) == (2 if method == "adaptive" else 0)
    assert graph.retrieve.call_count == int(method in {"pre", "post", "graph"})


def test_retry():
    trial = Trial("wemm")
    trial.client = Mock()
    trial.client.post.side_effect = httpx.ConnectTimeout("timeout")
    with pytest.raises(httpx.ConnectTimeout):
        trial.post("wemm", "https://example.invalid", None, {})
    assert trial.retries == 1 and trial.calls["wemm"] == 2


def test_shared_gateway(monkeypatch):
    from benchmarks.strategies import MOARK, auth_headers, endpoint, model_name

    monkeypatch.setenv("MOARK_API_KEY", "test-only")
    monkeypatch.setenv("MOARK_BASE_URL", MOARK + "/")
    for prefix in ("WEMM", "QWEN_RERANK", "LINGSHU"):
        monkeypatch.delenv(prefix + "_URL", raising=False)
        monkeypatch.delenv(prefix + "_MODEL", raising=False)
    for provider, path in (
        ("wemm", "embeddings"),
        ("qwen", "rerank"),
        ("lingshu", "chat/completions"),
    ):
        url, key = endpoint(provider)
        assert url == MOARK + "/" + path
        assert auth_headers(url, key) == {
            "Authorization": "Bearer test-only",
            "X-Failover-Enabled": "true",
        }
    assert model_name("qwen") == "Qwen3-Reranker-8B"
    monkeypatch.setenv("WEMM_URL", "https://example.invalid/embedding")
    monkeypatch.delenv("WEMM_KEY", raising=False)
    assert auth_headers(*endpoint("wemm")) == {}
    monkeypatch.setenv("MOARK_BASE_URL", "https://example.invalid")
    with pytest.raises(ValueError):
        endpoint("qwen")


@pytest.mark.parametrize("field", ["content", "reasoning_content"])
def test_stream_requires_final_text(field, monkeypatch):
    from contextlib import nullcontext

    from benchmarks.moark_check import check_stream

    chunk = json.dumps({"choices": [{"delta": {field: "OK"}}]})
    client = Mock()
    response = Mock()
    client.stream.return_value = nullcontext(response)
    response.iter_lines.return_value = ["data: " + chunk, "data: [DONE]"]
    monkeypatch.setenv("LINGSHU_URL", "https://example.invalid/chat")
    if field == "content":
        check_stream(client)
    else:
        with pytest.raises(RuntimeError):
            check_stream(client)


def test_trial_runner_enforces_experiment_quota(cards, monkeypatch):
    from app import usage_governance
    from app.usage_governance import QuotaExceeded

    monkeypatch.setenv("HEARTQA_USAGE_EXPERIMENT_PER_WINDOW", "0")
    monkeypatch.setenv("WEMM_URL", "https://example.invalid/embed")
    monkeypatch.setenv("WEMM_MODEL", "mock")
    governor = usage_governance.Governor(usage_governance.load_config())
    sent = []

    def handler(request):
        sent.append(request)
        body = json.loads(request.content)
        data = [{"index": i, "embedding": [1.0]} for i in range(len(body["input"]))]
        return httpx.Response(
            200,
            json={"data": data, "usage": {"total_tokens": 2}},
            request=request,
        )

    trial = Trial("wemm")
    trial.client = httpx.Client(transport=httpx.MockTransport(handler))
    with usage_governance.governor_scope(governor):
        with pytest.raises(QuotaExceeded) as denied:
            evaluate([frozen()[1]], cards, trial, None)
    assert denied.value.reason == "experiment_quota"
    assert sent == [] and trial.calls["wemm"] == 0
    report = governor.report()
    experiment_counts = report["identities"]["experiment"]["counts"]
    assert experiment_counts.get("denied") == 1
    assert experiment_counts.get("attempts", 0) == 0
    assert report["categories"]["cloud"]["counts"].get("denied") == 1
    assert report["categories"]["cloud"]["counts"].get("attempts", 0) == 0
