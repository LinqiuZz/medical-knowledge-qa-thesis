"""Issue #20 HTTP/workflow integration tests for the review-assembly shadow.

The tests clear cloud keys, use the temporary core SQLite seed, never call a
real model and never use the network.  The synthetic qualification article is
test data only.
"""

from __future__ import annotations

import json

import pytest
from fastapi.testclient import TestClient

from app import gateway, review_assembly, store
from app.main import create_app
from app.models import Article

NO_KEY_ENV = (
    "NEO4J_URI",
    "JEV_API_KEY",
    "TYPESAFE_API_KEY",
    "WEMM_API_KEY",
    "LINGSHU_API_KEY",
    "QWEN_RERANK_API_KEY",
    "LANGFUSE_PUBLIC_KEY",
    "LANGFUSE_SECRET_KEY",
    "HEARTQA_JEV_PLANNING",
    "HEARTQA_JEV_EVIDENCE",
    "HEARTQA_PLAN_CONTRACT",
    "HEARTQA_MODEL_LEDGER",
    "HEARTQA_SUBQUESTION_REVIEW",
    "HEARTQA_EVIDENCE_QUALIFY",
)

ALL_SHADOWS = {
    "HEARTQA_PLAN_CONTRACT": "shadow",
    "HEARTQA_EVIDENCE_QUALIFY": "shadow",
    "HEARTQA_MODEL_LEDGER": "1",
    "HEARTQA_SUBQUESTION_REVIEW": "shadow",
}
QUESTIONS = "P波是什么？P波有什么作用？"
SYNTHETIC_QUESTION = "甲酶素直接抑制什么？"
SYNTHETIC_MULTI = "甲酶素直接抑制什么？甲酶素抑制哪两个酶素？"


def _article() -> Article:
    return Article.model_validate(
        {
            "source": "r20synthetic",
            "title": "R20 合成酶学资料",
            "publisher": "R20 测试",
            "url": "https://example.org/r20/synthetic",
            "entities": [
                {"id": "R20A", "name": "甲酶素", "kind": "蛋白质"},
                {"id": "R20B", "name": "乙酶素", "kind": "蛋白质"},
                {"id": "R20C", "name": "丙酶素", "kind": "蛋白质"},
                {"id": "R20D", "name": "丁酶素", "kind": "蛋白质"},
            ],
            "passages": [
                {
                    "section": "1",
                    "excerpt": "甲酶素是一种酶蛋白。",
                    "summary": "甲酶素是一种酶蛋白。",
                    "terms": ["甲酶素"],
                    "entities": ["R20A"],
                    "kind": "definition",
                },
                {
                    "section": "2",
                    "excerpt": "甲酶素直接抑制乙酶素。",
                    "summary": "甲酶素直接抑制乙酶素。",
                    "terms": ["甲酶素", "乙酶素", "直接抑制"],
                    "entities": ["R20A", "R20B"],
                    "relations": [
                        {"subject": "R20A", "predicate": "直接抑制", "object": "R20B"}
                    ],
                    "kind": "context",
                },
                {
                    "section": "3",
                    "excerpt": "乙酶素直接抑制甲酶素。",
                    "summary": "乙酶素直接抑制甲酶素。",
                    "terms": ["甲酶素", "乙酶素", "直接抑制"],
                    "entities": ["R20A", "R20B"],
                    "relations": [
                        {"subject": "R20B", "predicate": "直接抑制", "object": "R20A"}
                    ],
                    "kind": "context",
                },
                {
                    "section": "4",
                    "excerpt": "甲酶素抑制乙酶素、丙酶素和丁酶素。",
                    "summary": "甲酶素抑制乙酶素、丙酶素和丁酶素。",
                    "terms": ["甲酶素", "乙酶素", "丙酶素", "丁酶素", "抑制"],
                    "entities": ["R20A", "R20B", "R20C", "R20D"],
                    "relations": [
                        {"subject": "R20A", "predicate": "抑制", "object": "R20B"},
                        {"subject": "R20A", "predicate": "抑制", "object": "R20C"},
                        {"subject": "R20A", "predicate": "抑制", "object": "R20D"},
                    ],
                    "kind": "context",
                },
                {
                    "section": "5",
                    "excerpt": "甲酶素可以抑制。这种物质参与代谢。",
                    "summary": "甲酶素可以抑制。这种物质参与代谢。",
                    "terms": ["甲酶素", "物质", "抑制"],
                    "entities": ["R20A"],
                    "relations": [],
                    "kind": "context",
                },
            ],
        }
    )


@pytest.fixture
def client(tmp_path, monkeypatch):
    for name in NO_KEY_ENV:
        monkeypatch.delenv(name, raising=False)
    monkeypatch.setenv("ECG_DB", str(tmp_path / "review-assembly.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    monkeypatch.setattr(gateway, "transport", gateway.Gateway(2))
    with TestClient(create_app()) as connection:
        yield connection


def _publish_synthetic():
    with store.database() as db:
        revision_id = store.create(db, _article(), None, "r20test")
        store.publish(db, revision_id, "r20test")


def _body(question):
    return {
        "question": question,
        "decision": "local",
        "semantic": False,
        "rerank": False,
        "generator": "extract",
        "mode": "rag",
        "save_history": False,
    }


def _post(client, question):
    response = client.post("/api/qa", json=_body(question))
    assert response.status_code == 200, response.text[:500]
    return response.json()


def _stream(client, question):
    with client.stream("POST", "/api/qa/stream", json=_body(question)) as response:
        assert response.status_code == 200
        raw = "".join(response.iter_text())
    events = []
    for line in raw.splitlines():
        if line.startswith("data: "):
            events.append(json.loads(line[6:]))
    assert events and events[-1]["type"] == "result"
    return events


def _stable(value):
    """Ignore only the new trace key and timing fields."""

    if isinstance(value, dict):
        return {
            key: _stable(item)
            for key, item in value.items()
            if key != "subquestion_review" and not key.endswith("_ms")
        }
    if isinstance(value, list):
        return [_stable(item) for item in value]
    return value


def _shadow(result):
    record = result["trace"].get("subquestion_review")
    assert record is not None
    return record


@pytest.mark.parametrize(
    "value", ["", "1", "on", "Shadow", "SHADOW", " shadow", "shadow ", "enforce"]
)
def test_review_assembly_http_switch_is_exact_per_request(client, monkeypatch, value):
    monkeypatch.setenv("HEARTQA_PLAN_CONTRACT", "shadow")
    monkeypatch.setenv("HEARTQA_EVIDENCE_QUALIFY", "shadow")
    monkeypatch.setenv("HEARTQA_MODEL_LEDGER", "1")
    monkeypatch.setenv(review_assembly.ENV, value)
    result = _post(client, "P波是什么？")
    assert "subquestion_review" not in result["trace"]
    assert "qualification_shadow" in result["trace"]


def test_review_assembly_http_on_matches_off_plain_and_stream(client, monkeypatch):
    for name, value in ALL_SHADOWS.items():
        monkeypatch.setenv(name, value)
    monkeypatch.delenv(review_assembly.ENV, raising=False)
    off = _post(client, QUESTIONS)
    off_events = _stream(client, QUESTIONS)
    assert "subquestion_review" not in off["trace"]

    monkeypatch.setenv(review_assembly.ENV, "shadow")
    on = _post(client, QUESTIONS)
    on_events = _stream(client, QUESTIONS)
    record = _shadow(on)

    assert record["status"] == "ok"
    assert record["schema"] == review_assembly.SCHEMA
    assert record["applied"] is False
    assert record["calls"] == 0
    assert record["extra_requests"] == 0
    assert record["denominator"] == 2
    assert record["node_counts"] == {
        "plan": 1,
        "qualification": 2,
        "review": 2,
        "assemble": 1,
        "citation_check": 2,
    }
    assert record["subquestion_ids"] == on["trace"]["plan_contract"]["subquestion_ids"]
    assert [item["order"] for item in record["subquestions"]] == [0, 1]
    assert [item["subquestion_id"] for item in record["subquestions"]] == record[
        "subquestion_ids"
    ]
    assert record["projected_status"] == off["status"]
    assert record["ledger"]["present"] is True
    assert set(record["ledger"]["delta"].values()) == {0}
    assert on["trace"]["model_budget"]["counts"]["attempts"] == 0
    assert record["actual_status"] == on["status"]

    # The formal answer and the whole trace minus the new key are unchanged.
    assert _stable(on) == _stable(off)
    assert _stable(on_events) == _stable(off_events)
    stream_final = on_events[-1]["data"]
    assert _stable(stream_final) == _stable(on)
    assert _shadow(stream_final) == record
    assert [event["type"] for event in on_events] == [
        event["type"] for event in off_events
    ]

    # Single-subquestion results have no subanswers list: equality and status
    # are still compared without mistaking a missing list for "unknown".
    single = _post(client, "P波是什么？")
    single_record = _shadow(single)
    assert single_record["denominator"] == 1
    assert single_record["subquestions"][0]["actual_status"] == single["status"]
    assert single_record["differences"]["actual_status_counts"][single["status"]] == 1

    monkeypatch.delenv(review_assembly.ENV)
    again = _post(client, QUESTIONS)
    assert "subquestion_review" not in again["trace"]
    assert _stable(again) == _stable(off)


def test_review_assembly_http_selects_soft_conflict_and_rejects_hard_limit(
    client, monkeypatch
):
    _publish_synthetic()
    for name, value in ALL_SHADOWS.items():
        monkeypatch.setenv(name, value)
    monkeypatch.delenv(review_assembly.ENV, raising=False)
    baseline = _post(client, SYNTHETIC_QUESTION)

    monkeypatch.setenv(review_assembly.ENV, "shadow")
    keep = _post(client, SYNTHETIC_QUESTION)
    keep_record = _shadow(keep)
    keep_sub = keep_record["subquestions"][0]
    assert keep_sub["review"]["status"] == "reviewed"
    assert keep_sub["review"]["action"] == "keep"
    assert keep_sub["review"]["option_count"] >= 1
    assert keep_record["simulated_receipts"] == 1
    assert keep_record["differences"]["reviewable_candidates"] >= 1
    assert _stable(keep) == _stable(baseline)

    original_simulate = review_assembly.simulate_decision

    def select_option(request):
        return {"action": "select", "candidate_id": request["options"]["p1"]}

    monkeypatch.setattr(review_assembly, "simulate_decision", select_option)
    selected = _post(client, SYNTHETIC_QUESTION)
    selected_record = _shadow(selected)
    selected_sub = selected_record["subquestions"][0]
    selected_id = selected_sub["review"]["selected"]
    assert selected_sub["review"]["action"] == "select"
    assert selected_id
    assert selected_sub["direct_citations"] == [selected_id]
    assert selected_sub["status"] == "answered"
    assert selected_record["differences"]["status_changed"] is False
    selected_candidate = next(
        candidate
        for candidate in selected_sub["candidates"]
        if candidate["candidate_id"] == selected_id
    )
    assert selected_candidate["reviewable"] is True
    assert selected_candidate["selected"] is True
    assert selected_candidate["role"] == "direct"
    assert all(
        candidate["role"] != "direct"
        for candidate in selected_sub["candidates"]
        if candidate["reviewable"] and not candidate["selected"]
    )
    assert _stable(selected) == _stable(baseline)

    hard_candidate = next(
        candidate
        for candidate in selected_sub["candidates"]
        if candidate["hard"] and candidate["reason"] == "subject_conflict"
    )
    hard_id = hard_candidate["candidate_id"]

    def select_hard(request):
        return {"action": "select", "candidate_id": hard_id}

    monkeypatch.setattr(review_assembly, "simulate_decision", select_hard)
    rejected = _post(client, SYNTHETIC_QUESTION)
    rejected_record = _shadow(rejected)
    rejected_sub = rejected_record["subquestions"][0]
    assert rejected_sub["review"]["status"] == "invalid"
    assert rejected_sub["review"]["reason"] == "hard_limit"
    assert rejected_sub["review"]["action"] == "keep"
    assert rejected_sub["review"]["selected"] is None
    assert "subject_conflict" in rejected_sub["review"]["hard_limits"]
    assert hard_id not in rejected_sub["direct_citations"]
    assert rejected_record["differences"]["status_changed"] is False
    assert _stable(rejected) == _stable(baseline)
    monkeypatch.setattr(review_assembly, "simulate_decision", original_simulate)


def test_review_assembly_http_timeout_malformed_and_subquestion_failure_are_isolated(
    client, monkeypatch
):
    _publish_synthetic()
    for name, value in ALL_SHADOWS.items():
        monkeypatch.setenv(name, value)
    monkeypatch.delenv(review_assembly.ENV, raising=False)
    baseline = _post(client, SYNTHETIC_MULTI)
    assert baseline["status"] == "answered"

    monkeypatch.setenv(review_assembly.ENV, "shadow")

    def timeout_then_malformed(request):
        if request["subquestion_id"] == "1":
            return {"status": "timeout"}
        return {"action": "not-a-real-action"}

    monkeypatch.setattr(review_assembly, "simulate_decision", timeout_then_malformed)
    result = _post(client, SYNTHETIC_MULTI)
    record = _shadow(result)
    assert record["status"] == "ok"
    assert record["differences"]["actual_status"] == "answered"
    assert record["differences"]["projected_status"] == "partial"
    assert record["differences"]["status_changed_ids"] == ["2"]
    assert record["simulated_receipts"] == 2
    assert record["summary"]["sent_to_review_count"] == sum(
        sub["review"]["option_count"] for sub in record["subquestions"]
    )
    first, second = record["subquestions"]
    assert first["review"]["status"] == "timeout"
    assert first["review"]["action"] == "keep"
    assert first["review"]["reason"] == "timeout"
    assert first["status"] == "answered"
    assert second["review"]["status"] == "invalid"
    assert second["review"]["reason"] == "unknown_action"
    assert second["review"]["action"] == "keep"
    assert second["status"] == "insufficient"
    # The cited legacy candidate now carries the qualification quantity_conflict
    # (mapped to numeric_conflict), reported before the legacy support_only role.
    assert second["reason"] == "numeric_conflict"
    assert second["direct_citations"] == []
    assert record["differences"]["mis_citation_count"] == 1
    assert _stable(result) == _stable(baseline)

    def raise_for_first(request):
        if request["subquestion_id"] == "1":
            raise RuntimeError("SECRET crash text")
        return {"action": "keep"}

    monkeypatch.setattr(review_assembly, "simulate_decision", raise_for_first)
    failed = _post(client, SYNTHETIC_MULTI)
    failed_record = _shadow(failed)
    assert failed_record["status"] == "ok"
    assert failed_record["differences"]["error_count"] == 1
    bad, other = failed_record["subquestions"]
    assert bad["status"] == "insufficient"
    assert bad["reason"] == "shadow_subquestion_error"
    assert bad["error"]["stage"] == "review"
    assert bad["error"]["reason"] == "RuntimeError"
    assert bad["direct_citations"] == []
    assert other["error"] is None
    assert other["qualification"]["status"] == "ok"
    assert other["review"]["status"] == "reviewed"
    assert other["qualification"]["candidate_count"] > 0
    assert other["status"] == "insufficient"
    assert other["reason"] == "numeric_conflict"
    assert "SECRET" not in json.dumps(failed_record, ensure_ascii=False)
    assert _stable(failed) == _stable(baseline)


@pytest.mark.parametrize(
    ("question", "safety"),
    [
        ("我现在胸痛呼吸困难怎么办？", "urgent"),
        ("我应该换一种药吗？", "clinical"),
    ],
)
def test_review_assembly_safe_screening_skips_without_store_read_or_attempts(
    client, monkeypatch, question, safety
):
    monkeypatch.setenv("HEARTQA_PLAN_CONTRACT", "shadow")
    monkeypatch.setenv("HEARTQA_EVIDENCE_QUALIFY", "shadow")
    monkeypatch.setenv("HEARTQA_MODEL_LEDGER", "1")
    monkeypatch.setenv(review_assembly.ENV, "shadow")

    calls = []
    original_snapshot = store.snapshot

    def counted_snapshot(db):
        calls.append(1)
        return original_snapshot(db)

    monkeypatch.setattr(store, "snapshot", counted_snapshot)
    for path in ("/api/qa", "/api/qa/stream"):
        if path == "/api/qa":
            result = _post(client, question)
        else:
            events = _stream(client, question)
            result = events[-1]["data"]
        record = _shadow(result)
        assert result["status"] == safety
        assert [node["name"] for node in result["trace"].get("nodes", [])] == ["screen"]
        assert result["claims"] == [] and result["citations"] == []
        assert "plan_contract" not in result["trace"]
        assert "qualification_shadow" not in result["trace"]
        # #23 safety termination stays explicit: skipped at the screen step,
        # with no evidence-derived answer projection and no knowledge-base read.
        assert record["status"] == "skipped"
        assert record["stage"] == "safety"
        assert record["reason"] == "safety_screen"
        assert record["safety"] == safety
        assert "projected_status" not in record
        assert record["node_counts"] == {name: 0 for name in review_assembly.NODE_ORDER}
        assert record["ledger"]["present"] is True
        assert set(record["ledger"]["delta"].values()) == {0}
        assert result["trace"]["model_budget"]["counts"]["attempts"] == 0
    # The safety gate returned before evidence lookup: it added no snapshot call.
    assert calls == []


@pytest.mark.parametrize("receipt", [None, {"action": "keep"}, {"status": "timeout"}])
def test_shadow_counts_only_candidates_with_a_review_receipt(client, monkeypatch, receipt):
    _publish_synthetic()
    for name, value in ALL_SHADOWS.items():
        monkeypatch.setenv(name, value)
    monkeypatch.setenv(review_assembly.ENV, "shadow")
    pools = []

    def simulate(request):
        pools.append(request["candidate_ids"])
        return receipt

    monkeypatch.setattr(review_assembly, "simulate_decision", simulate)
    plain = _post(client, SYNTHETIC_QUESTION)
    streamed = _stream(client, SYNTHETIC_QUESTION)[-1]["data"]
    assert len(pools) == 2 and pools[0] == pools[1] and pools[0]
    assert _stable(plain) == _stable(streamed)
    for result in (plain, streamed):
        record = _shadow(result)
        sub = record["subquestions"][0]
        expected = len(pools[0]) if receipt is not None else 0
        assert record["reviewable_requests"] == 1
        assert sub["review"]["option_count"] == len(pools[0])
        assert sub["review"]["sent_to_review_count"] == expected
        assert record["summary"]["sent_to_review_count"] == expected
        assert record["calls"] == record["extra_requests"] == 0
