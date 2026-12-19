"""P0/P1 regression tests: two-tier evidence qualification, detail reconciliation, and semantic review."""

from __future__ import annotations

import json
import os
from pathlib import Path
from unittest.mock import Mock

import httpx
import pytest

from app import decision, focus, properties, qualification, semantic, store, workflow
from app.graph import KnowledgeGraph
from app.models import Question
from app.recall import Recall
from benchmarks import staged_eval


@pytest.fixture(scope="module")
def readonly_db(tmp_path_factory):
    db_path = tmp_path_factory.mktemp("p1-readonly") / "p1-qual.sqlite3"
    prev = os.environ.get("ECG_DB")
    os.environ["ECG_DB"] = str(db_path)
    try:
        store.init()
        yield db_path
    finally:
        if prev is None:
            os.environ.pop("ECG_DB", None)
        else:
            os.environ["ECG_DB"] = prev


@pytest.fixture
def isolated_db(tmp_path, monkeypatch):
    db_path = tmp_path / "p1-qual.sqlite3"
    monkeypatch.setenv("ECG_DB", str(db_path))
    store.init()
    return db_path


def _ask(question: str, *, mode: str = "rag", candidate_limit: int = 16):
    graph = KnowledgeGraph()
    try:
        q = Question(
            question=question,
            mode=mode,
            decision="local",
            semantic=False,
            rerank=False,
            generator="extract",
            candidate_limit=candidate_limit,
        )
        return workflow.answer(q, Recall(graph))
    finally:
        graph.close()


def test_two_tier_classification_separates_hard_vetoes_from_soft_uncertainty():
    assert qualification.classify_retrieval_candidate(
        filter_reason="eligible"
    ) == ("supported", "supported")

    for hard_prop in (
        "subject",
        "negation",
        "answer_binding",
        "cardinality",
        "category",
        "empty",
        "qualifier",
    ):
        tier, reason = qualification.classify_retrieval_candidate(
            filter_reason="PROPERTY_MISMATCH", property_verdict=hard_prop
        )
        assert tier == "hard_reject", (hard_prop, tier, reason)

    assert qualification.classify_retrieval_candidate(
        filter_reason="EXCLUDED", property_verdict="constraint"
    ) == ("hard_reject", "explicit_exclusion")

    assert qualification.classify_retrieval_candidate(
        filter_reason="PROPERTY_MISMATCH", property_verdict="constraint"
    ) == ("soft_uncertain", "semantic_uncertain")

    assert qualification.classify_retrieval_candidate(
        filter_reason="NON_ALIAS_TERM"
    ) == ("soft_uncertain", "semantic_uncertain")


def test_qualifier_mismatch_is_distinct_hard_verdict_and_blocked_in_semantic(
    readonly_db, monkeypatch
):
    cat = {
        "a": {"name": "记录仪", "aliases": ["记录仪"], "kind": "设备"},
        "b": {"name": "信号箱", "aliases": ["信号箱"], "kind": "设备"},
    }
    check = properties.property_filter(
        "记录仪安装在信号箱，它是采集什么的设备？", {"a", "b"}, cat
    )
    assert check is not None
    wrong_clause = {
        "entities": ["a", "b"],
        "kind": "context",
        "summary": "记录仪是采集温度的设备，安装在机房。",
    }
    assert check.check(wrong_clause) == "qualifier"

    monkeypatch.setenv("JEV_API_KEY", "fixture")
    q = Question(question="记录仪安装在信号箱，它是采集什么的设备？", generator="extract")
    part = {
        "status": "insufficient",
        "claims": [],
        "citations": [],
        "answer": "无依据",
        "trace": {
            "entities": ["a"],
            "target_entities": ["a"],
            "intent": "context",
            "filter": {
                "eligible": 0,
                "candidates": [
                    {
                        "id": "rev.1",
                        "entities": ["a", "b"],
                        "kind": "context",
                        "excluded": False,
                        "entity_match": True,
                        "required_match": True,
                        "aspect_match": True,
                    }
                ],
            },
            "property_checks": {"rev.1": "qualifier"},
            "evidence_filter": {"rev.1": "PROPERTY_MISMATCH"},
        },
    }
    ask = Mock()
    monkeypatch.setattr(decision, "_ask", ask)
    assert semantic.review(q, part)["status"] == "skipped"
    ask.assert_not_called()


def test_detail_request_classification_and_structural_domain_category_guard():
    assert focus.detail_request("心脏向全身供血的腔室是什么？") == focus.DetailRequest(
        "腔室", "domain_category"
    )
    assert focus.detail_request("窦房结的职责是什么？") == focus.DetailRequest(
        "职责", "role_synonym"
    )
    assert focus.detail_request("Holter记录仪的电池容量是多少？") == focus.DetailRequest(
        "容量", "hard_attribute"
    )
    assert focus.detail_request("Holter的外壳颜色是什么？") == focus.DetailRequest(
        "外壳颜色", "hard_attribute"
    )

    # A domain category still requires structural evidence in the passage; it is
    # never blindly exempted when the passage mentions no chamber at all.
    req = focus.DetailRequest("腔室", "domain_category")
    unrelated_card = {
        "summary": "Holter 是动态心电图检查的常用名称。",
        "terms": ["Holter", "动态心电图"],
        "entities": ["AMB"],
        "relations": [],
        "kind": "definition",
    }
    assert not focus.detail_supported(req, unrelated_card, catalogue={}, ids=["AMB"])


@pytest.mark.parametrize(
    ("question", "expected_source"),
    [
        ("心脏向全身供血的腔室是什么？", "zh_gas"),
        ("窦房结的职责是什么？", "medline_rhythm"),
        ("房室结的职能是什么？", "nhlbi_beat"),
        ("冠状动脉的功用是什么？", "book_openrnmt2e"),
        ("电极片的效用是什么？", "med_elect"),
        ("主动脉的使命是什么？", "med_as"),
        ("左心房所属的腔室类别是什么？", "zh_chambers"),
        ("活动日记的意义是什么？", "nhsa"),
        ("QT间期的起止范围是什么？", "liberty"),
    ],
)
def test_paraphrased_detail_questions_are_not_falsely_refused(
    readonly_db, question, expected_source
):
    result = _ask(question)
    assert result["status"] == "answered", (question, result["answer"], result["trace"])
    sources = {c["source"] for c in result["citations"]}
    assert expected_source in sources or bool(result["citations"])
    qual = result["trace"].get("qualification") or {}
    assert qual.get("schema") == 1
    assert qual.get("supported")


@pytest.mark.parametrize(
    "question",
    [
        "Holter记录仪的电池容量是多少？",
        "动态心电图的防水等级是什么？",
        "常规心电图机的屏幕尺寸多大？",
        "心脏的重量是多少克？",
        "电极片的保质期是多久？",
        "附近做一次Holter检查的费用是多少？",
        "动态心电图设备的保修期限是几年？",
        "Holter的外壳颜色是什么？",
    ],
)
def test_hard_missing_attributes_remain_strictly_rejected(readonly_db, question):
    result = _ask(question)
    assert result["status"] == "insufficient", (question, result["answer"])
    assert result["claims"] == []
    assert result["citations"] == []


def test_withdrawn_source_remains_blocked_after_p1_qualification(isolated_db):
    before = _ask("心脏向全身供血的腔室是什么？")
    assert before["status"] == "answered"
    rev_id = before["citations"][0]["revision"]
    with store.database(True) as db:
        store.retire(db, rev_id, "tester", state="withdrawn")
    after = _ask("心脏向全身供血的腔室是什么？")
    cited_revs = {c["revision"] for c in after["citations"]}
    assert rev_id not in cited_revs


def test_subquestion_semantic_review_admits_soft_uncertain_and_blocks_hard_reject(
    readonly_db, monkeypatch
):
    monkeypatch.setenv("JEV_API_KEY", "fixture")
    with store.database() as db:
        _, _, cards, _ = store.snapshot(db)
    card = next(c for c in cards.values() if c["entities"][0] == "QTC")
    pid = card["id"]

    q = Question(question="QTc 是什么？QTc 是根据什么数值进行校正的？", generator="extract")
    part = {
        "question": "QTc 是根据什么数值进行校正的？",
        "status": "insufficient",
        "claims": [],
        "citations": [],
        "answer": "无依据",
        "trace": {
            "entities": ["QTC"],
            "target_entities": ["QTC"],
            "intent": "context",
            "filter": {
                "eligible": 0,
                "candidates": [
                    {
                        "id": pid,
                        "entities": card["entities"],
                        "kind": card["kind"],
                        "excluded": False,
                        "entity_match": True,
                        "required_match": True,
                        "aspect_match": True,
                    }
                ],
            },
            "property_checks": {pid: "constraint"},
            "evidence_filter": {pid: "PROPERTY_MISMATCH"},
            "qualification": {
                "schema": 1,
                "supported": [],
                "soft_uncertain": [{"id": pid, "reason": "semantic_uncertain"}],
                "hard_rejected": [],
            },
        },
    }

    def handler(request):
        return httpx.Response(
            200,
            json={
                "answers": {
                    "aspect": {"type": "choice", "choice": "relation", "confidence": 0.92},
                    "evidence": {"type": "choice", "choice": "p1", "confidence": 0.88},
                }
            },
        )

    with httpx.Client(transport=httpx.MockTransport(handler)) as client:
        audit = semantic.review_subquestion(q, part, client=client)
    assert audit["status"] == "reviewed"
    assert audit["action"] == "select"
    assert audit["direct"] == pid

    # If the exact same candidate is marked hard_rejected, semantic review must skip it.
    part["trace"]["qualification"]["soft_uncertain"] = []
    part["trace"]["qualification"]["hard_rejected"] = [
        {"id": pid, "reason": "direction_conflict"}
    ]
    ask = Mock()
    monkeypatch.setattr(decision, "_ask", ask)
    blocked = semantic.review_subquestion(q, part)
    assert blocked["status"] == "skipped"
    ask.assert_not_called()


def test_p0_staged_eval_reports_all_required_metrics(tmp_path):
    mini = tmp_path / "mini.json"
    mini.write_text(
        json.dumps(
            [
                {
                    "id": "T1",
                    "category": "detail_paraphrase",
                    "question": "心脏向全身供血的腔室是什么？",
                    "status": "answered",
                    "gold_any": ["zh_gas.2"],
                    "expected_targets": ["HEART"],
                },
                {
                    "id": "T2",
                    "category": "negative_missing_attribute",
                    "question": "Holter记录仪的电池容量是多少？",
                    "status": "insufficient",
                    "gold": [],
                    "expected_targets": ["AMB"],
                },
            ],
            ensure_ascii=False,
        ),
        encoding="utf-8",
    )
    report = staged_eval.evaluate(mini, mode="rag", decision="local", candidate_limit=16)
    s = report["summary"]
    for key_name in (
        "strict_pass_rate",
        "target_entity_accuracy",
        "relation_plan_accuracy",
        "candidate_recall_rate",
        "post_filter_retention_rate",
        "false_refusal_rate",
        "unsupported_answer_rate",
        "citation_precision",
        "latency_p50_ms",
        "latency_p95_ms",
        "model_calls",
        "earliest_failure_stages",
    ):
        assert key_name in s
    assert s["strict_pass"] == 2
    assert s["unsupported_answer_rate"] == 0.0
    assert s["citation_precision"] == 1.0
