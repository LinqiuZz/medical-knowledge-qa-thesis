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
from app.qualification import (
    HARD_REASONS,
    Constraint,
    PublishedSnapshot,
    Subquestion,
    qualify,
)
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


# ---------------------------------------------------------------------------
# Issue #20 B02: adapter stage audit, empty legacy claims reaching reviewer,
# shared passage attribution, and /api/qa vs /api/qa/stream comparison.
# ---------------------------------------------------------------------------


def _visible_answer(payload):
    """Strip trace/timing so Shadow ON vs Shadow OFF user-visible outputs compare directly."""
    visible = {
        key: payload[key]
        for key in ("status", "answer", "claims", "citations")
        if key in payload
    }
    if "subanswers" in payload:
        visible["subanswers"] = [
            {
                key: part[key]
                for key in ("id", "question", "status", "answer", "claims", "citation_ids")
                if key in part
            }
            for part in payload["subanswers"]
        ]
    return visible


def test_b02_empty_legacy_claims_reaches_simulated_reviewer_with_full_stage_audit():
    ordered_ids = [
        "c_elig",
        "c_rev",
        "c_bg",
        "c_sup",
        "c_withdrawn",
        "c_missing_rev",
        "c_hard_subj",
    ]
    evidence = {
        "c_elig": {"revision": "r1", "entities": ["A"], "summary": "A 抑制 B。"},
        "c_rev": {"revision": "r1", "entities": ["A"], "summary": "A 参与调控 B 的活性。"},
        "c_bg": {"revision": "r1", "entities": ["A"], "summary": "A 的背景简介。", "role": "background"},
        "c_sup": {"revision": "r1", "entities": ["A", "B"], "summary": "A 连接到 B。", "role": "support"},
        "c_withdrawn": {"revision": "old", "entities": ["A"], "summary": "旧版下架资料。"},
        "c_missing_rev": {"entities": ["A"], "summary": "缺失版本号的候选。"},
        "c_hard_subj": {"revision": "r1", "entities": ["B"], "summary": "B 的主语冲突段落。"},
    }
    verdicts = [
        {"candidate_id": "c_elig", "revision": "r1", "eligible": True, "reason": "supported", "hard": False, "reviewable": False},
        {"candidate_id": "c_rev", "revision": "r1", "eligible": False, "reason": "semantic_uncertain", "hard": False, "reviewable": True},
        {"candidate_id": "c_bg", "revision": "r1", "eligible": False, "reason": "semantic_uncertain", "hard": False, "reviewable": True},
        {"candidate_id": "c_sup", "revision": "r1", "eligible": False, "reason": "semantic_uncertain", "hard": False, "reviewable": True},
        {"candidate_id": "c_withdrawn", "revision": "old", "eligible": False, "reason": "withdrawn", "hard": True, "reviewable": False},
        {"candidate_id": "c_missing_rev", "revision": "", "eligible": False, "reason": "semantic_uncertain", "hard": False, "reviewable": True},
        {"candidate_id": "c_hard_subj", "revision": "r1", "eligible": False, "reason": "subject_conflict", "hard": True, "reviewable": False},
    ]
    legacy_result = {
        "status": "insufficient",
        "answer": "未找到足够依据。",
        "claims": [],
        "citations": [],
        "trace": {
            "entities": ["A"],
            "target_entities": ["A"],
            "paths": [{"from": "A", "to": "B", "support": "c_sup"}],
            "filter": {
                "retrieved": len(ordered_ids),
                "eligible": 0,
                "candidates": [{"id": cid, "entities": evidence[cid]["entities"]} for cid in ordered_ids],
            },
            "qualification_shadow": {
                "status": "ok",
                "mode": "shadow",
                "eligible_ids": ["c_elig"],
                "reviewable_ids": ["c_rev", "c_bg", "c_sup", "c_missing_rev"],
                "verdicts": verdicts,
                "candidate_count": len(ordered_ids),
            },
        },
    }
    q = Question(question="A 抑制 B 吗？", decision="local", save_history=False, limit=4)

    received_requests = []

    def sim_reviewer(request):
        received_requests.append(request)
        return {"action": "select", "candidate_id": request["candidate_ids"][0]}

    shadow = qa.subquestion_review_shadow(
        q,
        legacy_result,
        evidence=evidence,
        active_ids={"r1"},
        reviewer=sim_reviewer,
    )

    # Only the genuinely reviewable direct candidate reached the simulated reviewer.
    assert len(received_requests) == 1
    assert received_requests[0]["candidate_ids"] == ["c_rev"]
    assert shadow["projected_status"] == "answered"
    assert shadow["actual_status"] == "insufficient"
    assert shadow["subanswers"][0]["direct_citations"] == ["c_rev"]
    # Real legacy result was never mutated.
    assert legacy_result["status"] == "insufficient"
    assert legacy_result["claims"] == []

    # Check per-candidate stage audit on the exact same ordered snapshot.
    audit = shadow["audit"][0]
    assert audit["candidate_ids"] == ordered_ids
    by_cid = {row["candidate_id"]: row for row in audit["candidates"]}

    assert by_cid["c_elig"]["adapter"]["direct_eligible"] is True
    assert by_cid["c_elig"]["adapter"]["legacy_cited"] is False
    assert by_cid["c_elig"]["review_entry"]["in_review_pool"] is False

    assert by_cid["c_rev"]["adapter"]["direct_eligible"] is False
    assert by_cid["c_rev"]["adapter"]["legacy_cited"] is False
    assert by_cid["c_rev"]["adapter"]["provisional_direct"] is True
    assert by_cid["c_rev"]["review_entry"]["in_review_pool"] is True
    assert by_cid["c_rev"]["review_entry"]["sent_to_review"] is True
    assert by_cid["c_rev"]["aggregate"]["cited_direct"] is True

    assert by_cid["c_bg"]["adapter"]["role"] == "background"
    assert by_cid["c_bg"]["review_entry"]["in_review_pool"] is False
    assert by_cid["c_bg"]["elimination_reason"] == "background_only"

    assert by_cid["c_sup"]["adapter"]["role"] == "support"
    assert by_cid["c_sup"]["review_entry"]["in_review_pool"] is False
    assert by_cid["c_sup"]["aggregate"]["cited_support"] is True

    assert by_cid["c_withdrawn"]["review_entry"]["in_review_pool"] is False
    assert "unpublished" in by_cid["c_withdrawn"]["review_entry"]["hard_limits"]
    assert by_cid["c_withdrawn"]["elimination_stage"] == "qualification"
    assert by_cid["c_withdrawn"]["elimination_reason"] == "withdrawn"

    assert by_cid["c_missing_rev"]["review_entry"]["in_review_pool"] is False
    assert "unpublished" in by_cid["c_missing_rev"]["review_entry"]["hard_limits"]
    assert by_cid["c_missing_rev"]["elimination_stage"] == "review_entry"
    assert by_cid["c_missing_rev"]["elimination_reason"] == "unpublished"

    assert by_cid["c_hard_subj"]["review_entry"]["in_review_pool"] is False
    assert "subject_conflict" in by_cid["c_hard_subj"]["review_entry"]["hard_limits"]
    assert by_cid["c_hard_subj"]["elimination_stage"] == "qualification"
    assert by_cid["c_hard_subj"]["elimination_reason"] == "subject_conflict"

    assert shadow["summary"]["candidate_count"] == 7
    assert shadow["summary"]["eligible_count"] == 1
    assert shadow["summary"]["legacy_cited_count"] == 0
    assert shadow["summary"]["sent_to_review_count"] == 1

    # Explicitly attempting to select background, support, withdrawn, or missing-revision fails.
    for forbidden in ("c_bg", "c_sup", "c_withdrawn", "c_missing_rev", "c_hard_subj"):
        attempt = qa.subquestion_review_shadow(
            q,
            legacy_result,
            evidence=evidence,
            active_ids={"r1"},
            decisions={"1": {"action": "select", "candidate_id": forbidden}},
        )
        assert attempt["projected_status"] == "insufficient"
        assert attempt["subanswers"][0]["direct_citations"] == []
        assert attempt["subanswers"][0]["review"]["status"] == "invalid"


def test_b02_uncited_candidates_are_not_uniformly_promoted_without_qualification():
    evidence = {
        "c1": {"revision": "r1", "entities": ["A"], "summary": "A 的一般背景。"},
        "c2": {"revision": "r1", "entities": ["A"], "summary": "另一段未引用资料。"},
    }
    legacy_result = {
        "status": "insufficient",
        "answer": "未找到足够依据。",
        "claims": [],
        "citations": [],
        "trace": {
            "entities": ["A"],
            "target_entities": ["A"],
            "filter": {
                "retrieved": 2,
                "eligible": 0,
                "candidates": [
                    {"id": "c1", "entities": ["A"], "reasons": ["filtered_out"]},
                    {"id": "c2", "entities": ["A"], "reasons": ["required_mismatch"]},
                ],
            },
        },
    }
    q = Question(question="A 的指标是多少？", decision="local", save_history=False, limit=4)
    shadow = qa.subquestion_review_shadow(
        q, legacy_result, evidence=evidence, active_ids={"r1"}
    )
    assert shadow["summary"]["candidate_count"] == 2
    assert shadow["summary"]["eligible_count"] == 0
    assert shadow["summary"]["legacy_cited_count"] == 0
    assert shadow["summary"]["sent_to_review_count"] == 0
    for row in shadow["audit"][0]["candidates"]:
        assert row["adapter"]["role"] == "background"
        assert row["adapter"]["direct_eligible"] is False
        assert row["adapter"]["legacy_cited"] is False
        assert row["review_entry"]["in_review_pool"] is False


def test_b02_shared_passage_across_two_subquestions_in_adapter_integration():
    evidence = {
        "p_shared": {"revision": "r1", "entities": ["A", "B"], "summary": "A 的阈值为 5。"},
        "p_b_rev": {"revision": "r1", "entities": ["B"], "summary": "B 的阈值可能为 7。"},
    }
    legacy_result = {
        "status": "partial",
        "answer": "1. A：A 的阈值为 5。\n2. B：暂无依据。",
        "claims": [{"text": "A 的阈值为 5。", "citations": ["p_shared"], "subquestion_id": 1}],
        "citations": [{"id": "p_shared", "revision": "r1", "summary": "A 的阈值为 5。"}],
        "subanswers": [
            {
                "id": 1,
                "question": "A 的阈值是多少？",
                "status": "answered",
                "claims": [{"text": "A 的阈值为 5。", "citations": ["p_shared"]}],
                "trace": {
                    "entities": ["A"],
                    "target_entities": ["A"],
                    "filter": {"candidates": [{"id": "p_shared", "entities": ["A", "B"]}]},
                    "qualification_shadow": {
                        "status": "ok",
                        "eligible_ids": ["p_shared"],
                        "reviewable_ids": [],
                        "verdicts": [
                            {"candidate_id": "p_shared", "revision": "r1", "eligible": True, "reason": "supported", "hard": False, "reviewable": False}
                        ],
                    },
                },
            },
            {
                "id": 2,
                "question": "B 的阈值是多少？",
                "status": "insufficient",
                "claims": [],
                "trace": {
                    "entities": ["B"],
                    "target_entities": ["B"],
                    "filter": {
                        "candidates": [
                            {"id": "p_shared", "entities": ["A", "B"]},
                            {"id": "p_b_rev", "entities": ["B"]},
                        ]
                    },
                    "qualification_shadow": {
                        "status": "ok",
                        "eligible_ids": [],
                        "reviewable_ids": ["p_b_rev"],
                        "verdicts": [
                            {"candidate_id": "p_shared", "revision": "r1", "eligible": False, "reason": "subject_conflict", "hard": True, "reviewable": False},
                            {"candidate_id": "p_b_rev", "revision": "r1", "eligible": False, "reason": "semantic_uncertain", "hard": False, "reviewable": True},
                        ],
                    },
                },
            },
        ],
        "trace": {},
    }
    q = Question(question="A 和 B 的阈值分别是多少？", decision="local", save_history=False, limit=4)

    # Attempt to select p_shared for subquestion 2 must fail hard limit while subquestion 1 stays answered.
    shadow = qa.subquestion_review_shadow(
        q,
        legacy_result,
        evidence=evidence,
        active_ids={"r1"},
        decisions={"2": {"action": "select", "candidate_id": "p_shared"}},
    )
    assert shadow["projected_status"] == "partial"
    assert shadow["subanswers"][0]["status"] == "answered"
    assert shadow["subanswers"][0]["direct_citations"] == ["p_shared"]
    assert shadow["subanswers"][1]["status"] == "insufficient"
    assert shadow["subanswers"][1]["direct_citations"] == []
    assert shadow["subanswers"][1]["review"]["status"] == "invalid"
    assert shadow["subanswers"][1]["review"]["reason"] == "hard_limit"
    assert "subject_conflict" in shadow["subanswers"][1]["review"]["hard_limits"]

    s1_audit = {r["candidate_id"]: r for r in shadow["audit"][0]["candidates"]}
    s2_audit = {r["candidate_id"]: r for r in shadow["audit"][1]["candidates"]}
    assert s1_audit["p_shared"]["adapter"]["role"] == "direct"
    assert s1_audit["p_shared"]["adapter"]["direct_eligible"] is True
    assert s1_audit["p_shared"]["adapter"]["legacy_cited"] is True
    assert s2_audit["p_shared"]["adapter"]["role"] == "background"
    assert s2_audit["p_shared"]["adapter"]["direct_eligible"] is False
    assert s2_audit["p_shared"]["elimination_reason"] == "subject_conflict"
    assert s2_audit["p_b_rev"]["review_entry"]["in_review_pool"] is True


def test_b02_dual_endpoints_compare_counts_and_preserve_user_output_and_default_off(
    core_store, monkeypatch
):
    payload = {
        "question": "P波和QRS波群是什么？",
        "decision": "local",
        "generator": "extract",
        "semantic": False,
        "rerank": False,
        "save_history": False,
        "candidate_limit": 4,
    }
    monkeypatch.setattr(gateway, "transport", gateway.Gateway(2))

    # 1. Shadow OFF (default): zero extra execution on both /api/qa and /api/qa/stream.
    shadow_calls = []

    def forbid_qual(*args, **kwargs):
        shadow_calls.append("qual")
        raise AssertionError("qualification shadow ran when switch is off")

    def forbid_review(*args, **kwargs):
        shadow_calls.append("review")
        raise AssertionError("review shadow ran when switch is off")

    with monkeypatch.context() as mp:
        mp.setattr(qualification_adapter, "shadow_record", forbid_qual)
        mp.setattr(qa, "subquestion_review_shadow", forbid_review)
        with TestClient(create_app()) as client:
            off_qa = client.post("/api/qa", json=payload).json()
            off_stream = _stream_result(client.post("/api/qa/stream", json=payload))

    assert shadow_calls == []
    assert "subquestion_review" not in off_qa["trace"]
    assert "subquestion_review" not in off_stream["trace"]
    assert all("qualification_shadow" not in p["trace"] for p in off_qa["subanswers"])
    assert all("qualification_shadow" not in p["trace"] for p in off_stream["subanswers"])
    assert _visible_answer(off_qa) == _visible_answer(off_stream)

    # 2. Shadow ON: deterministic local qualification verdicts over the real ordered candidates.
    monkeypatch.setattr(gateway, "transport", gateway.Gateway(2))
    monkeypatch.setenv("HEARTQA_EVIDENCE_QUALIFY", "shadow")
    monkeypatch.setenv(SHADOW_ENV, "shadow")

    def synthetic_qual_shadow(db, query, question_text, candidates, **kwargs):
        target_ids = set(query.ids or ())
        prefer_review = "QRS" in question_text
        verdicts = []
        eligible_ids = []
        reviewable_ids = []
        reason_counts = {}
        assigned_primary = False
        for cand in candidates:
            cid = str(cand["id"])
            rev = str(cand.get("revision") or "")
            entities = [str(e) for e in (cand.get("entities") or ())]
            matches_target = bool(entities and entities[0] in target_ids)
            if matches_target and not assigned_primary:
                if prefer_review:
                    reason, eligible, hard, rev_flag = "semantic_uncertain", False, False, True
                    reviewable_ids.append(cid)
                else:
                    reason, eligible, hard, rev_flag = "supported", True, False, False
                    eligible_ids.append(cid)
                assigned_primary = True
            else:
                reason, eligible, hard, rev_flag = "subject_conflict", False, True, False
            reason_counts[reason] = reason_counts.get(reason, 0) + 1
            verdicts.append(
                {
                    "candidate_id": cid,
                    "revision": rev,
                    "eligible": eligible,
                    "reason": reason,
                    "hard": hard,
                    "reviewable": rev_flag,
                    "detail": "",
                }
            )
        return {
            "status": "ok",
            "mode": "shadow",
            "mapping": "synthetic.b02",
            "target": query.ids[0] if query.ids else "",
            "main_reason": "supported" if eligible_ids else "semantic_uncertain",
            "eligible_ids": eligible_ids,
            "reviewable_ids": reviewable_ids,
            "reason_counts": reason_counts,
            "candidate_count": len(candidates),
            "candidate_budget": kwargs.get("budget"),
            "verdicts": verdicts,
        }

    monkeypatch.setattr(qualification_adapter, "shadow_record", synthetic_qual_shadow)

    with TestClient(create_app()) as client:
        on_qa = client.post("/api/qa", json=payload).json()
        on_stream = _stream_result(client.post("/api/qa/stream", json=payload))

    # User-visible outputs stay identical to Shadow OFF across both endpoints.
    assert _visible_answer(on_qa) == _visible_answer(off_qa)
    assert _visible_answer(on_stream) == _visible_answer(off_stream)

    qa_review = on_qa["trace"]["subquestion_review"]
    stream_review = on_stream["trace"]["subquestion_review"]

    # Both endpoints report identical candidate/pool/dispatched counts and
    # rejection reasons.  No reviewer/decisions were supplied, so the single
    # reviewable candidate stays in the frozen pool without a review call.
    assert qa_review["summary"] == stream_review["summary"]
    assert qa_review["summary"]["candidate_count"] > 2
    assert qa_review["summary"]["eligible_count"] == 1
    assert qa_review["summary"]["review_pool_count"] == 1
    assert qa_review["summary"]["sent_to_review_count"] == 0
    assert qa_review["summary"]["review_calls"] == 0
    assert qa_review["reviewable_requests"] == 1
    assert qa_review["summary"]["rejection_reasons"].get("subject_conflict", 0) >= 1
    pooled = [
        row
        for audit in qa_review["audit"]
        for row in audit["candidates"]
        if row["review_entry"]["in_review_pool"]
    ]
    assert len(pooled) == 1
    assert pooled[0]["review_entry"]["sent_to_review"] is False
    assert qa_review["audit"] == stream_review["audit"]
    assert qa_review["terminal_signature"] == stream_review["terminal_signature"]
    assert qa_review["extra_requests"] == stream_review["extra_requests"] == 0

    # Zero real model / network calls.
    attempts = {
        name: counts.get("attempts", 0)
        for name, counts in gateway.transport.report()["providers"].items()
    }
    assert not any(attempts.values()), attempts


# ---------------------------------------------------------------------------
# Round 3 fix: every qualification hard reason reaches the adapter/review
# hard limits, legacy citations cannot revive a hard-rejected candidate,
# sent_to_review counts only actual review calls, and the real dual endpoint
# path runs real qualification without a synthetic receipt.
# ---------------------------------------------------------------------------


HARD_LIMIT_EXPECTATIONS = {
    "withdrawn": "unpublished",
    "unpublished": "unpublished",
    "revision_mismatch": "unpublished",
    "subject_conflict": "subject_conflict",
    "ambiguous_subject": "subject_conflict",
    "explicit_exclusion": "excluded",
    "quantity_conflict": "numeric_conflict",
    "value_conflict": "numeric_conflict",
    "direction_conflict": "direction_conflict",
    "negation_conflict": "negation_conflict",
    "qualifier_conflict": "qualifier_conflict",
    "ambiguous_relation": "ambiguous_relation",
    "cross_sentence": "cross_sentence",
}


def test_b02_qualification_hard_limit_map_covers_every_hard_reason():
    assert set(HARD_REASONS) == set(HARD_LIMIT_EXPECTATIONS)
    assert qa._QUALIFICATION_HARD_LIMIT_MAP == HARD_LIMIT_EXPECTATIONS
    assert set(HARD_LIMIT_EXPECTATIONS.values()) <= set(review.HARD_LIMITS)


@pytest.mark.parametrize("reason,limit", sorted(HARD_LIMIT_EXPECTATIONS.items()))
def test_b02_every_qualification_hard_reason_blocks_legacy_cited_candidate(
    reason, limit
):
    q = Question(question="A 抑制 B 吗？", decision="local", save_history=False, limit=4)
    evidence = {"c1": {"revision": "r1", "entities": ["A"], "summary": "A 抑制 B。"}}
    legacy_result = {
        "status": "answered",
        "answer": "A 抑制 B。",
        "claims": [{"text": "A 抑制 B。", "citations": ["c1"]}],
        "citations": [{"id": "c1", "revision": "r1", "summary": "A 抑制 B。"}],
        "trace": {
            "entities": ["A"],
            "target_entities": ["A"],
            "filter": {"candidates": [{"id": "c1", "entities": ["A"]}]},
            "qualification_shadow": {
                "status": "ok",
                "mode": "shadow",
                "eligible_ids": [],
                "reviewable_ids": [],
                "verdicts": [
                    {
                        "candidate_id": "c1",
                        "revision": "r1",
                        "eligible": False,
                        "reason": reason,
                        "hard": True,
                        "reviewable": False,
                    }
                ],
                "candidate_count": 1,
            },
        },
    }
    shadow = qa.subquestion_review_shadow(
        q, legacy_result, evidence=evidence, active_ids={"r1"}
    )

    assert shadow["actual_status"] == "answered"
    assert shadow["projected_status"] == "insufficient"
    part = shadow["subanswers"][0]
    assert part["status"] == "insufficient"
    assert part["reason"] == limit
    assert part["claims"] == []
    assert part["direct_citations"] == []
    row = shadow["audit"][0]["candidates"][0]
    adapter = row["adapter"]
    assert adapter["legacy_cited"] is True
    assert adapter["direct_eligible"] is False
    assert adapter["reviewable"] is False
    assert adapter["role"] != "direct"
    assert adapter["hard_limits"] == [limit]
    assert adapter["drop_reason"] == reason
    assert row["review_entry"]["in_review_pool"] is False
    assert row["review_entry"]["hard_limits"] == [limit]
    assert row["review_entry"]["drop_reason"] == limit
    assert row["elimination_stage"] == "qualification"
    assert row["elimination_reason"] == reason
    assert row["final_disposition"] == "eliminated"
    assert shadow["summary"]["sent_to_review_count"] == 0
    assert shadow["summary"]["review_pool_count"] == 0
    assert shadow["summary"]["rejection_reasons"] == {reason: 1}

    # Supplying a decision cannot revive the hard-rejected candidate.
    attempted = qa.subquestion_review_shadow(
        q,
        legacy_result,
        evidence=evidence,
        active_ids={"r1"},
        decisions={"1": {"action": "select", "candidate_id": "c1"}},
    )
    assert attempted["projected_status"] == "insufficient"
    assert attempted["subanswers"][0]["direct_citations"] == []
    assert attempted["subanswers"][0]["claims"] == []
    assert attempted["audit"][0]["candidates"][0]["review_entry"]["in_review_pool"] is False


@pytest.mark.parametrize(
    "summary,constraint,expected",
    [
        (
            "乙酶抑制甲酶。",
            Constraint(predicate="抑制", value="乙酶"),
            "direction_conflict",
        ),
        (
            "甲酶不抑制乙酶。",
            Constraint(predicate="抑制", value="乙酶"),
            "negation_conflict",
        ),
        (
            "甲酶不依赖钙离子即可抑制乙酶。",
            Constraint(predicate="抑制", value="乙酶"),
            "supported",
        ),
    ],
)
def test_b02_real_qualify_hard_verdicts_reach_review_aggregate(
    summary, constraint, expected
):
    snapshot = PublishedSnapshot(
        revisions={"c1": "r1"}, aliases={"A": ("甲酶",), "B": ("乙酶",)}
    )
    q = Question(question="甲酶抑制乙酶吗？", decision="local", save_history=False, limit=4)
    subquestion = Subquestion(
        text=q.question, target="A", constraints=(constraint,)
    )
    candidate = {
        "id": "c1",
        "revision": "r1",
        "entities": ["A"],
        "summary": summary,
    }
    verdict = qualify(subquestion, snapshot, [candidate]).verdicts[0].as_dict()
    assert verdict["reason"] == expected
    assert verdict["eligible"] is (expected == "supported")
    assert verdict["hard"] is (expected != "supported")

    legacy_result = {
        "status": "answered",
        "answer": "甲酶抑制乙酶。",
        "claims": [{"text": "甲酶抑制乙酶。", "citations": ["c1"]}],
        "citations": [{"id": "c1", "revision": "r1", "summary": summary}],
        "trace": {
            "entities": ["A"],
            "target_entities": ["A"],
            "filter": {"candidates": [{"id": "c1", "entities": ["A"]}]},
            "qualification_shadow": {
                "status": "ok",
                "mode": "shadow",
                "eligible_ids": ["c1"] if verdict["eligible"] else [],
                "reviewable_ids": [],
                "verdicts": [verdict],
                "candidate_count": 1,
            },
        },
    }
    shadow = qa.subquestion_review_shadow(
        q, legacy_result, evidence={"c1": candidate}, active_ids={"r1"}
    )
    row = shadow["audit"][0]["candidates"][0]
    part = shadow["subanswers"][0]
    if expected == "supported":
        assert shadow["projected_status"] == "answered"
        assert part["status"] == "answered" and part["reason"] is None
        assert part["direct_citations"] == ["c1"]
        assert row["adapter"]["role"] == "direct"
        assert row["adapter"]["direct_eligible"] is True
        assert row["adapter"]["hard_limits"] == []
        assert row["review_entry"]["hard_limits"] == []
    else:
        assert shadow["projected_status"] == "insufficient"
        assert part["status"] == "insufficient"
        assert part["reason"] == expected
        assert part["claims"] == []
        assert part["direct_citations"] == []
        assert row["adapter"]["role"] != "direct"
        assert row["adapter"]["hard_limits"] == [expected]
        assert row["review_entry"]["in_review_pool"] is False
        assert row["review_entry"]["hard_limits"] == [expected]
        assert row["elimination_stage"] == "qualification"
        assert row["elimination_reason"] == expected


def test_b02_sent_to_review_counts_only_actual_review_calls():
    q = Question(question="A 的阈值是多少？", decision="local", save_history=False, limit=4)
    evidence = {
        "c1": {"revision": "r1", "entities": ["A"], "summary": "A 的阈值为 5。"}
    }
    legacy_result = {
        "status": "insufficient",
        "answer": "未找到足够依据。",
        "claims": [],
        "citations": [],
        "trace": {
            "entities": ["A"],
            "target_entities": ["A"],
            "filter": {"candidates": [{"id": "c1", "entities": ["A"]}]},
            "qualification_shadow": {
                "status": "ok",
                "mode": "shadow",
                "eligible_ids": [],
                "reviewable_ids": ["c1"],
                "verdicts": [
                    {
                        "candidate_id": "c1",
                        "revision": "r1",
                        "eligible": False,
                        "reason": "semantic_uncertain",
                        "hard": False,
                        "reviewable": True,
                    }
                ],
                "candidate_count": 1,
            },
        },
    }

    # No reviewer/decisions: pool is populated, but nothing is sent.
    default = qa.subquestion_review_shadow(
        q, legacy_result, evidence=evidence, active_ids={"r1"}
    )
    assert default["summary"] == {
        "candidate_count": 1,
        "eligible_count": 0,
        "legacy_cited_count": 0,
        "review_pool_count": 1,
        "sent_to_review_count": 0,
        "review_calls": 0,
        "rejection_reasons": {},
    }
    assert default["reviewable_requests"] == 1
    assert default["extra_requests"] == 0
    assert default["projected_status"] == "insufficient"
    part = default["subanswers"][0]
    assert part["review"]["status"] == "not_called"
    assert part["review"]["calls"] == 0
    row = default["audit"][0]["candidates"][0]
    assert row["review_entry"]["in_review_pool"] is True
    assert row["review_entry"]["sent_to_review"] is False
    assert row["final_disposition"] == "review_pool"

    # An actual reviewer call (even keep, which does not promote an answer)
    # moves the candidate from the pool into the dispatched count.
    received = []

    def reviewer(request):
        received.append(request["candidate_ids"])
        return {"action": "keep"}

    reviewed = qa.subquestion_review_shadow(
        q,
        legacy_result,
        evidence=evidence,
        active_ids={"r1"},
        reviewer=reviewer,
    )
    assert received == [["c1"]]
    assert reviewed["reviewable_requests"] == 1
    assert reviewed["extra_requests"] == 1
    assert reviewed["summary"]["review_pool_count"] == 1
    assert reviewed["summary"]["sent_to_review_count"] == 1
    assert reviewed["summary"]["review_calls"] == 1
    assert reviewed["projected_status"] == "insufficient"
    part = reviewed["subanswers"][0]
    assert part["review"]["status"] == "reviewed"
    assert part["review"]["action"] == "keep"
    row = reviewed["audit"][0]["candidates"][0]
    assert row["review_entry"]["in_review_pool"] is True
    assert row["review_entry"]["sent_to_review"] is True


def test_b02_real_dual_endpoints_run_qualification_and_review_chain(
    core_store, monkeypatch
):
    payload = {
        "question": "P波和QRS波群是什么？",
        "decision": "local",
        "generator": "extract",
        "semantic": False,
        "rerank": False,
        "save_history": False,
        "candidate_limit": 4,
    }
    monkeypatch.setattr(gateway, "transport", gateway.Gateway(2))
    with TestClient(create_app()) as client:
        baseline = client.post("/api/qa", json=payload).json()

    monkeypatch.setenv("HEARTQA_EVIDENCE_QUALIFY", "shadow")
    monkeypatch.setenv(SHADOW_ENV, "shadow")
    with TestClient(create_app()) as client:
        on_qa = client.post("/api/qa", json=payload).json()
        on_stream = _stream_result(client.post("/api/qa/stream", json=payload))

    assert on_qa["status"] == on_stream["status"] == baseline["status"] == "answered"
    assert _visible_answer(on_qa) == _visible_answer(baseline)
    assert _visible_answer(on_stream) == _visible_answer(baseline)

    for result in (on_qa, on_stream):
        assert len(result["subanswers"]) == 2
        for part in result["subanswers"]:
            qualification = part["trace"]["qualification_shadow"]
            assert qualification["status"] == "ok"
            assert qualification["mapping"] == "query.definition"
            assert qualification["candidate_count"] == len(qualification["verdicts"]) > 0
            assert any(
                verdict["reason"] == "supported"
                for verdict in qualification["verdicts"]
            )
        shadow = result["trace"]["subquestion_review"]
        assert shadow["status"] == "ok"
        assert shadow["actual_status"] == shadow["projected_status"] == "answered"
        assert shadow["summary"]["eligible_count"] == 2
        assert shadow["summary"]["legacy_cited_count"] == 2
        assert shadow["summary"]["review_pool_count"] == 0
        assert shadow["summary"]["sent_to_review_count"] == 0
        assert shadow["summary"]["review_calls"] == 0
        assert shadow["reviewable_requests"] == 0
        assert shadow["summary"]["rejection_reasons"].get("subject_conflict", 0) >= 1
        rows = [row for audit in shadow["audit"] for row in audit["candidates"]]
        eligible_rows = [row for row in rows if row["qualification"]["eligible"]]
        assert len(eligible_rows) == 2
        for row in eligible_rows:
            assert row["qualification"]["status"] == "ok"
            assert row["adapter"]["direct_eligible"] is True
            assert row["adapter"]["legacy_cited"] is True
            assert row["adapter"]["hard_limits"] == []

    qa_review = on_qa["trace"]["subquestion_review"]
    stream_review = on_stream["trace"]["subquestion_review"]
    assert qa_review["summary"] == stream_review["summary"]
    assert qa_review["audit"] == stream_review["audit"]
    assert qa_review["terminal_signature"] == stream_review["terminal_signature"]
    assert qa_review["extra_requests"] == stream_review["extra_requests"] == 0
    attempts = {
        name: counts.get("attempts", 0)
        for name, counts in gateway.transport.report()["providers"].items()
    }
    assert not any(attempts.values()), attempts
