import json
from collections import Counter

import httpx
import pytest
from fastapi.testclient import TestClient

from app import decision, rerank, workflow
from app.main import app
from app.models import Question
from benchmarks import adaptive_eval as bench


@pytest.fixture()
def service(tmp_path, monkeypatch):
    monkeypatch.setenv("ECG_DB", str(tmp_path / "kb.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    monkeypatch.setenv("JEV_API_KEY", "test-jev")
    monkeypatch.setenv("QWEN_RERANK_API_KEY", "test-rank")
    for name in (
        "JEV_API_URL",
        "JEV_MODEL",
        "NEO4J_URI",
        "WEMM_API_KEY",
        "LINGSHU_API_KEY",
        "LANGFUSE_BASE_URL",
    ):
        monkeypatch.delenv(name, raising=False)
    with TestClient(app) as client:
        yield client


def choice(value, score=0.01):
    return {"type": "choice", "choice": value, "confidence": score}


def provider(monkeypatch, gate, backup="stop"):
    calls = []

    def post(url, **options):
        p = options["json"]
        if url == rerank.URL:
            calls.append("qwen")
            body = {
                "model": rerank.MODEL,
                "results": [
                    {"index": i, "relevance_score": 0.5}
                    for i in range(len(p["documents"]))
                ],
            }
        else:
            assert url == decision.DEFAULT_JEV_URL
            if "route" in p["questions"]:
                calls.append("jev_route")
                assert "backup" in p["questions"]
                body = {"answers": {"route": choice("rag"), "backup": choice(backup)}}
            else:
                calls.append("jev_rerank")
                assert set(p["questions"]) == {"rerank"}
                assert set(p["state"]) == {
                    "question",
                    "route",
                    "intent",
                    "pool_size",
                    "seed_size",
                    "primary_ranks",
                    "edge_ranks",
                    "steps",
                    "relation_lookup",
                    "endpoint_lookup",
                }
                if gate == "timeout":
                    raise httpx.ReadTimeout("do not expose")
                body = {"answers": {"rerank": gate}}
        return httpx.Response(200, request=httpx.Request("POST", url), json=body)

    monkeypatch.setattr(httpx, "post", post)
    return calls


def ask(client, **updates):
    return (
        client.post(
            "/api/qa",
            json={
                "question": "P波是什么？",
                "generator": "extract",
                "save_history": False,
                **updates,
            },
        )
        .raise_for_status()
        .json()
    )


@pytest.mark.parametrize(
    "policy,verdict,expected",
    [
        (False, "rerank", ["jev_route"]),
        (True, "keep", ["jev_route", "qwen"]),
        ("jev", "keep", ["jev_route", "jev_rerank"]),
        ("jev", "rerank", ["jev_route", "jev_rerank", "qwen"]),
        (None, "rerank", ["jev_route", "jev_rerank", "qwen"]),
    ],
)
def test_jev_controls_calls(service, monkeypatch, policy, verdict, expected):
    calls = provider(monkeypatch, choice(verdict))
    body = ask(service, rerank=policy, semantic=None if policy is None else False)
    t = body["trace"]
    assert body["status"] == "answered"
    assert t["decision"]["provider"] == "jev" and t["decision"]["confidence"] == 0.01
    assert calls == expected
    if policy is None:
        with pytest.raises(ValueError, match="semantic retrieval"):
            bench.check(t, Counter(calls), "jev")
    else:
        bench.check(t, Counter(calls), policy)
    with pytest.raises(ValueError, match="counters"):
        bench.check(t, Counter(calls + ["qwen"]), policy)
    if "jev_rerank" in calls:
        assert t["rerank_decision"]["choice"] == verdict
        assert any(node.get("rerank_choice") == verdict for node in t["nodes"])


@pytest.mark.parametrize(
    "gate",
    [
        "timeout",
        choice("other"),
        choice("rerank", True),
        choice("rerank", -1),
        {},
        None,
    ],
)
def test_invalid_gate_never_forces_qwen(service, monkeypatch, gate):
    calls = provider(monkeypatch, gate)
    body = ask(service, rerank="jev", semantic=False)
    t = body["trace"]
    assert calls == ["jev_route", "jev_rerank"]
    assert "do not expose" not in str(t)
    assert t["rerank_decision"]["status"] == "unavailable" and not t.get("rerank")
    with pytest.raises(RuntimeError, match="gate unavailable"):
        bench.check(t, Counter(calls), "jev")


def test_compound_counts_and_boundaries(service, monkeypatch):
    calls = provider(monkeypatch, choice("rerank"))
    assert ask(service, question="我现在胸痛呼吸困难怎么办？")["status"] == "urgent"
    ask(service, decision="local")
    ask(service, decision="trained")
    assert calls == []
    body = ask(service, question="P波和QRS波群是什么？", rerank="jev")
    assert len(body["subanswers"]) == 2
    assert body["trace"]["retrieval_api_calls"] == {
        "jev_route": 2,
        "jev_rerank": 2,
        "qwen": 2,
    }
    assert len(calls) == 6
    monkeypatch.delenv("JEV_API_KEY")
    t = ask(service, rerank="jev")["trace"]
    assert t["rerank_decision"]["status"] == "missing_key" and len(calls) == 6


def test_backup_selected_by_jev_and_first_use_retained(service, monkeypatch):
    calls = provider(monkeypatch, choice("rerank"), "hybrid")
    q = Question(question="P波是什么？", rerank="jev")
    first = ask(service, rerank="jev")
    first["status"] = "insufficient"
    state = {"question": q, "current": q, "units": [q.question], "result": first}
    assert workflow.next_retrieval(state) == "retry"

    def alt(q, *args, **kwargs):
        assert q.mode == "hybrid" and q.decision == "jev"
        return {
            "status": "answered",
            "trace": {
                "selected": "hybrid",
                "retrieval_ms": 13,
                "retrieval_api_calls": {"jev_route": 0, "jev_rerank": 1, "qwen": 0},
                "rerank_decision": {"choice": "keep", "status": "ready"},
            },
        }

    monkeypatch.setattr(workflow.qa, "_answer_one", alt)
    from types import SimpleNamespace

    updated = workflow.retry(
        state, SimpleNamespace(context=SimpleNamespace(recall=None, reviewer=None))
    )["result"]["trace"]
    assert updated["selected"] == "hybrid" and updated["retrieval_api_calls"] == {
        "jev_route": 1,
        "jev_rerank": 2,
        "qwen": 1,
    }
    assert len(calls) == 3
    bench.check(updated, Counter(jev_route=1, jev_rerank=2, qwen=1), "jev")
    first["trace"]["decision"]["backup"] = "stop"
    assert workflow.next_retrieval(state) == "retry"
    first["contract"]["route_backup"] = "stop"
    assert workflow.next_retrieval(state) == "collect"


def test_dataset_is_frozen_and_distinct(tmp_path, monkeypatch):
    from app import store

    monkeypatch.setenv("ECG_DB", str(tmp_path / "book.db"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "textbooks")
    store.init()
    cases = bench.load_cases()
    from app.planning import parse

    with store.database() as db:
        _, catalogue, evidence, vocabulary = store.snapshot(db)
        for case in cases:
            plan = parse(
                Question(question=case["question"]), catalogue, evidence, vocabulary
            )
            assert plan.ids == [case["anchor"]]
            assert len(plan.path.steps) == case["hops"]
    assert len({q["anchor"] for q in cases}) == 24
    assert Counter(q["hops"] for q in cases) == {2: 12, 3: 12}
    for file in (
        "independent-20261216",
        "independent-v2-20261216",
        "distractors-20261216",
    ):
        old = json.loads(
            bench.SOURCE.with_name(file + ".json").read_text(encoding="utf8")
        )
        rows = old["questions"] if isinstance(old, dict) else old
        assert {q["anchor"] for q in rows}.isdisjoint(q["anchor"] for q in cases)
