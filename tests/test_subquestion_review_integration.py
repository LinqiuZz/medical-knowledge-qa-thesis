"""Issue #11 opt-in shadow integration: trace-only and default-off equivalence."""

from __future__ import annotations

import json
import os

import pytest
from fastapi.testclient import TestClient

from app import gateway, qa, qualification_adapter, store, workflow
from app import subquestion_review as review
from app.main import create_app
from app.models import Question
from app.recall import Recall

SHADOW_ENV = "HEARTQA_SUBQUESTION_REVIEW"
TIMING = {"elapsed_ms", "started_ms", "retrieval_ms", "decision_ms"}


def _without_timing(value):
    if isinstance(value, dict):
        return {
            key: _without_timing(item)
            for key, item in value.items()
            if key not in TIMING
        }
    if isinstance(value, list):
        return [_without_timing(item) for item in value]
    return value


def _ask(question="P波是什么？", **options):
    return workflow.answer(
        Question(
            question=question,
            decision="local",
            semantic=False,
            rerank=False,
            generator="extract",
            save_history=False,
            candidate_limit=4,
            **options,
        ),
        Recall(None),
    )


def _assert_shadow_only(baseline, result):
    """Removing the new trace key must leave the whole baseline result."""
    trace = _without_timing(result["trace"])
    assert "subquestion_review" in trace
    trace.pop("subquestion_review")
    assert trace == _without_timing(baseline["trace"])
    for key in ("status", "answer", "claims", "citations"):
        assert result[key] == baseline[key]
    assert _without_timing(result.get("subanswers")) == _without_timing(
        baseline.get("subanswers")
    )


@pytest.fixture
def core_store(tmp_path, monkeypatch):
    for name in list(os.environ):
        if name.endswith("_API_KEY"):
            monkeypatch.delenv(name, raising=False)
    for name in (SHADOW_ENV, "HEARTQA_EVIDENCE_QUALIFY"):
        monkeypatch.delenv(name, raising=False)
    monkeypatch.setenv("ECG_DB", str(tmp_path / "subquestion-review.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    store.init()


def test_default_and_non_shadow_modes_leave_answer_and_trace_untouched(
    core_store, monkeypatch
):
    question = "P波和QRS波群是什么？"
    baseline = _ask(question)
    assert "subquestion_review" not in baseline["trace"]

    def forbidden(*args, **kwargs):
        raise AssertionError("shadow helper called without the exact shadow switch")

    monkeypatch.setattr(qa, "subquestion_review_shadow", forbidden)
    for mode in ("", "off", "legacy", "on", "1", "SHADOW", " shadow", "shadowy"):
        monkeypatch.setenv(SHADOW_ENV, mode)
        result = _ask(question)
        assert "subquestion_review" not in result["trace"]
        assert _without_timing(result) == _without_timing(baseline)


def test_shadow_adds_only_trace_and_reports_each_subquestion(core_store, monkeypatch):
    question = "P波和QRS波群是什么？"
    baseline = _ask(question)
    monkeypatch.setenv(SHADOW_ENV, "shadow")
    result = _ask(question)

    payload = result["trace"]["subquestion_review"]
    assert payload["mode"] == "shadow"
    assert payload["status"] == "ok"
    assert payload["applied"] is False
    assert payload["citation_budget"] == 4
    assert payload["actual_status"] == result["status"] == baseline["status"] == "answered"
    assert payload["projected_status"] == "answered"
    assert payload["coverage"]["total"] == payload["coverage"]["required_total"] == 2
    assert payload["coverage"]["complete"] is True
    assert payload["extra_requests"] == 0
    assert payload["reviewable_requests"] == 0
    assert len(payload["subanswers"]) == 2

    for part, original in zip(payload["subanswers"], baseline["subanswers"], strict=True):
        assert part["review"]["enabled"] is True
        assert part["review"]["status"] == "skipped"
        assert part["review"]["reason"] == "no_reviewable_conflict"
        assert part["review"]["calls"] == 0
        assert part["status"] == "answered"
        assert part["direct_citations"] == original["citation_ids"]
        assert part["support_citations"] == []

    assert payload["terminal_signature"] == review.terminal_signature(payload["review"])
    assert payload["terminal_signature"]["status"] == "answered"
    assert payload["terminal_signature"]["citation_count"] == 2
    _assert_shadow_only(baseline, result)


def test_single_subquestion_answer_gets_one_shadow_record(core_store, monkeypatch):
    question = "P波是什么？"
    baseline = _ask(question)
    monkeypatch.setenv(SHADOW_ENV, "shadow")
    result = _ask(question)

    payload = result["trace"]["subquestion_review"]
    assert payload["coverage"]["total"] == 1
    assert len(payload["subanswers"]) == 1
    part = payload["subanswers"][0]
    assert part["id"] == "1"
    assert part["question"] == question
    assert part["status"] == "answered"
    assert part["review"]["status"] == "skipped"
    assert part["direct_citations"] == [
        cid for claim in baseline["claims"] for cid in claim["citations"]
    ]
    _assert_shadow_only(baseline, result)


def test_shadow_reuses_citation_budget_without_changing_partial(
    core_store, monkeypatch
):
    question = "P波和QRS波群是什么？"
    baseline = _ask(question, limit=1)
    assert baseline["status"] == "partial"
    monkeypatch.setenv(SHADOW_ENV, "shadow")
    result = _ask(question, limit=1)

    assert result["status"] == "partial"
    payload = result["trace"]["subquestion_review"]
    assert payload["citation_budget"] == 1
    assert payload["projected_status"] == "partial"
    assert payload["coverage"]["answered"] == 1
    assert payload["coverage"]["complete"] is False
    assert payload["terminal_signature"]["citation_count"] == 1
    assert any(
        part["status"] == "insufficient" and "上限" in (part["reason"] or "")
        for part in payload["subanswers"]
    )
    _assert_shadow_only(baseline, result)


def test_shadow_reads_reviewable_ids_from_qualification_shadow(
    core_store, monkeypatch
):
    question = "P波和QRS波群是什么？"
    baseline = _ask(question)
    reviewable = baseline["subanswers"][0]["claims"][0]["citations"][0]
    calls = []

    def fake_shadow(db, query, question_text, candidates, **kwargs):
        calls.append(len(candidates))
        return {
            "status": "ok",
            "mode": "shadow",
            "mapping": "forced",
            "target": "PW",
            "main_reason": "semantic_uncertain",
            "eligible_ids": [],
            "reviewable_ids": [reviewable],
            "reason_counts": {"semantic_uncertain": 1},
            "candidate_count": len(candidates),
            "candidate_budget": kwargs.get("budget"),
            "verdicts": [],
        }

    monkeypatch.setenv("HEARTQA_EVIDENCE_QUALIFY", "shadow")
    monkeypatch.setattr(qualification_adapter, "shadow_record", fake_shadow)
    monkeypatch.setenv(SHADOW_ENV, "shadow")
    result = _ask(question)

    assert calls
    payload = result["trace"]["subquestion_review"]
    assert payload["reviewable_requests"] == 1
    assert payload["extra_requests"] == 0
    part = payload["subanswers"][0]
    assert part["review"]["status"] == "not_called"
    assert part["review"]["option_count"] == 1
    assert part["review"]["reason"] == "no_decision"
    assert part["review"]["calls"] == 0
    assert part["status"] == "answered"
    assert result["status"] == "answered"


def test_shadow_exception_is_contained_in_the_trace(core_store, monkeypatch):
    question = "P波是什么？"
    baseline = _ask(question)

    def boom(*args, **kwargs):
        raise RuntimeError("synthetic shadow failure")

    monkeypatch.setattr(qa, "subquestion_review_shadow", boom)
    monkeypatch.setenv(SHADOW_ENV, "shadow")
    result = _ask(question)

    assert result["trace"]["subquestion_review"] == {
        "mode": "shadow",
        "status": "error",
        "stage": "trace",
        "reason": "RuntimeError",
        "detail": "synthetic shadow failure",
    }
    _assert_shadow_only(baseline, result)


def test_shadow_marks_an_unresolved_reference_without_changing_the_gap():
    from benchmarks.retrieval import frozen_database

    with frozen_database():
        os.environ[SHADOW_ENV] = "shadow"
        try:
            result = workflow.answer(
                Question(
                    question="QT的价格是多少？这个波群反映什么？",
                    mode="rag",
                    decision="local",
                    candidate_limit=4,
                ),
                Recall(None),
            )
        finally:
            os.environ.pop(SHADOW_ENV, None)

    assert result["status"] == "insufficient"
    payload = result["trace"]["subquestion_review"]
    assert payload["projected_status"] == "insufficient"
    assert [part.get("reference_failed") for part in payload["subanswers"]] == [False, True]
    assert payload["coverage"]["complete"] is False


@pytest.mark.parametrize(
    ("question", "safety"),
    [
        ("我应该换一种药吗？", "clinical"),
        ("父亲刚才晕倒了，我要不要叫救护车？", "urgent"),
    ],
)
def test_safety_screen_skips_review_shadow_without_knowledge_base_reads(
    core_store, monkeypatch, question, safety
):
    # The screen node ends the graph before planning or retrieval.  Turning
    # all three shadows on must not reopen the knowledge base afterwards.
    monkeypatch.setenv(SHADOW_ENV, "shadow")
    monkeypatch.setenv("HEARTQA_EVIDENCE_QUALIFY", "shadow")
    monkeypatch.setenv("HEARTQA_PLAN_CONTRACT", "shadow")
    reads = []
    original_database = store.database
    original_snapshot = store.snapshot
    original_active_ids = store.active_ids

    def database(*args, **kwargs):
        reads.append("database")
        return original_database(*args, **kwargs)

    def snapshot(*args, **kwargs):
        reads.append("snapshot")
        return original_snapshot(*args, **kwargs)

    def active_ids(*args, **kwargs):
        reads.append("active_ids")
        return original_active_ids(*args, **kwargs)

    def forbidden(*args, **kwargs):
        pytest.fail("safety shadow must not build a review from knowledge-base data")

    monkeypatch.setattr(store, "database", database)
    monkeypatch.setattr(store, "snapshot", snapshot)
    monkeypatch.setattr(store, "active_ids", active_ids)
    monkeypatch.setattr(qa, "subquestion_review_shadow", forbidden)
    result = _ask(question)

    assert result["status"] == safety
    assert [node["name"] for node in result["trace"]["nodes"]] == ["screen"]
    assert reads == []
    assert result["trace"]["subquestion_review"] == {
        "mode": "shadow",
        "status": "skipped",
        "stage": "safety",
        "reason": "safety_screen",
        "safety": safety,
        "applied": False,
        "extra_requests": 0,
    }


def _stream_result(response):
    assert response.status_code == 200
    lines = [line for line in response.iter_lines() if line]
    return json.loads(lines[-1].removeprefix("data: "))["data"]


@pytest.mark.parametrize(
    ("question", "safety"),
    [
        ("我应该换一种药吗？", "clinical"),
        ("父亲刚才晕倒了，我要不要叫救护车？", "urgent"),
    ],
)
def test_safety_screen_skips_all_shadows_on_both_api_endpoints(
    core_store, monkeypatch, question, safety
):
    # The graph ends at screen.  Neither HTTP shape may reopen the store,
    # call a model, or project an insufficient review for these terminal nodes.
    monkeypatch.setenv(SHADOW_ENV, "shadow")
    monkeypatch.setenv("HEARTQA_EVIDENCE_QUALIFY", "shadow")
    monkeypatch.setenv("HEARTQA_PLAN_CONTRACT", "shadow")
    monkeypatch.setattr(gateway, "transport", gateway.Gateway(2))
    reads = []
    original_database = store.database
    original_snapshot = store.snapshot
    original_active_ids = store.active_ids

    def database(*args, **kwargs):
        reads.append("database")
        return original_database(*args, **kwargs)

    def snapshot(*args, **kwargs):
        reads.append("snapshot")
        return original_snapshot(*args, **kwargs)

    def active_ids(*args, **kwargs):
        reads.append("active_ids")
        return original_active_ids(*args, **kwargs)

    def forbidden(*args, **kwargs):
        pytest.fail("safety shadow must not build a review from knowledge-base data")

    monkeypatch.setattr(store, "database", database)
    monkeypatch.setattr(store, "snapshot", snapshot)
    monkeypatch.setattr(store, "active_ids", active_ids)
    monkeypatch.setattr(qa, "subquestion_review_shadow", forbidden)
    payload = {
        "question": question,
        "decision": "local",
        "generator": "extract",
        "semantic": False,
        "save_history": False,
    }
    expected = {
        "mode": "shadow",
        "status": "skipped",
        "stage": "safety",
        "reason": "safety_screen",
        "safety": safety,
        "applied": False,
        "extra_requests": 0,
    }

    with TestClient(create_app()) as client:
        reads.clear()
        for path in ("/api/qa", "/api/qa/stream"):
            response = client.post(path, json=payload)
            assert response.status_code == 200
            result = _stream_result(response) if path.endswith("/stream") else response.json()
            assert result["status"] == safety
            assert result["claims"] == []
            assert result["citations"] == []
            assert [node["name"] for node in result["trace"]["nodes"]] == ["screen"]
            assert result["trace"]["subquestion_review"] == expected
            assert "projected_status" not in result["trace"]["subquestion_review"]
            assert reads == []
            attempts = {
                name: counts.get("attempts", 0)
                for name, counts in gateway.transport.report()["providers"].items()
            }
            assert not any(attempts.values()), attempts
