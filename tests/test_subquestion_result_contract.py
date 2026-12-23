"""Issue #28: business contract separated from the diagnostic trace."""

from __future__ import annotations

import copy
import json
import os
import uuid

import pytest
from fastapi.testclient import TestClient

from app import (
    entity_roles,
    personal,
    qa,
    qualification_adapter,
    review_assembly,
    store,
    subquestion_result,
    workflow,
)
from app.api import questions as questions_api
from app.main import create_app
from app.models import Question
from app.recall import Recall
from benchmarks.retrieval import frozen_database

S4 = "P 波反映的是哪部分的电活动？QRS 波群又反映哪部分的电活动？"
REFERENCE = "静息和动态心电图在记录时间上有什么区别？后者还有什么英文名？"
SHADOW_ENV = "HEARTQA_SUBQUESTION_REVIEW"
SHADOWS = (SHADOW_ENV, "HEARTQA_EVIDENCE_QUALIFY", "HEARTQA_PLAN_CONTRACT")
FORMAL_PART = (
    "id",
    "question",
    "status",
    "answer",
    "claims",
    "citation_ids",
    "contract",
)


def _ask(question, **options):
    payload = {
        "question": question,
        "mode": "rag",
        "decision": "local",
        "semantic": False,
        "rerank": False,
        "generator": "extract",
        "save_history": False,
        "candidate_limit": 4,
        **options,
    }
    return workflow.answer(Question(**payload), Recall(None))


def _formal(result):
    rows = result.get("subanswers") or [result]
    return {
        "status": result["status"],
        "answer": result["answer"],
        "claims": result["claims"],
        "citations": result["citations"],
        "subanswers": [
            {key: row.get(key) for key in FORMAL_PART} for row in rows
        ],
    }


def _capture_answer(question):
    captured = {}
    original = qa.assemble

    def spy(q, parts, start):
        captured["question"] = q
        captured["parts"] = copy.deepcopy(parts)
        captured["start"] = start
        return original(q, parts, start)

    qa.assemble = spy
    try:
        result = _ask(question)
    finally:
        qa.assemble = original
    assert captured["parts"]
    return result, captured


def _stream_result(response):
    assert response.status_code == 200
    lines = [line for line in response.iter_lines() if line]
    return json.loads(lines[-1].removeprefix("data: "))["data"]


@pytest.fixture
def core_store(tmp_path, monkeypatch):
    for name in list(os.environ):
        if name.endswith("_API_KEY"):
            monkeypatch.delenv(name, raising=False)
    for name in SHADOWS:
        monkeypatch.delenv(name, raising=False)
    monkeypatch.setenv("ECG_DB", str(tmp_path / "subquestion-result.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    store.init()


def test_contract_fields_capture_real_subquestion_metadata():
    with frozen_database():
        result, captured = _capture_answer(S4)

    assert result["status"] == "answered"
    first, second = result["subanswers"]
    for part in (first, second):
        contract = part["contract"]
        assert contract["version"] == subquestion_result.VERSION
        assert set(subquestion_result.blank()) <= set(contract)
        assert contract["status"] == part["status"] == "answered"
        assert contract["citation_ids"] == sorted(
            {pid for claim in part["claims"] for pid in claim["citations"]}
        )
        assert set(contract["source_revisions"]) == set(contract["citation_ids"])
        assert contract["candidate_ids"]
        assert contract["support_paths"] == part["trace"]["paths"]
        assert contract["selected"] == part["trace"]["selected"]
    assert first["contract"]["entities"] == ["PW"]
    assert second["contract"]["entities"] == ["QRS"]
    # S4 has no genuine dependency between the two subquestions.
    assert second["contract"]["context_sources"] == []
    assert captured["parts"][1]["trace"].get("context_sources") is None


def test_poisoning_trace_context_sources_no_longer_changes_assembly():
    with frozen_database():
        result, captured = _capture_answer(S4)
        baseline = qa.assemble(
            captured["question"], copy.deepcopy(captured["parts"]), captured["start"]
        )
        assert _formal(baseline) == _formal(result)

        poisoned_parts = copy.deepcopy(captured["parts"])
        poisoned_parts[1]["trace"]["context_sources"] = ["synthetic.999.1"]
        poisoned = qa.assemble(
            captured["question"], poisoned_parts, captured["start"]
        )

    assert poisoned["status"] == "answered"
    assert _formal(poisoned) == _formal(baseline)
    assert poisoned["subanswers"][1]["status"] == "answered"
    assert poisoned["subanswers"][1]["claims"]


def test_removing_or_desensitizing_trace_keeps_formal_result():
    with frozen_database():
        result, captured = _capture_answer(S4)
        baseline = qa.assemble(
            captured["question"], copy.deepcopy(captured["parts"]), captured["start"]
        )

        stripped_parts = copy.deepcopy(captured["parts"])
        for part in stripped_parts:
            part["trace"] = {}
        stripped = qa.assemble(captured["question"], stripped_parts, captured["start"])
        assert stripped["status"] == "answered"
        assert _formal(stripped) == _formal(baseline)

        redacted_parts = copy.deepcopy(captured["parts"])
        for part in redacted_parts:
            part["trace"] = {"redacted": True, "context_sources": ["synthetic.999.1"]}
        redacted = qa.assemble(captured["question"], redacted_parts, captured["start"])

    assert redacted["status"] == "answered"
    assert _formal(redacted) == _formal(baseline)


def test_missing_real_dependency_is_still_rejected():
    with frozen_database():
        result, captured = _capture_answer(S4)
        parts = copy.deepcopy(captured["parts"])
        parts[1]["contract"]["context_sources"] = ["synthetic.999.1"]
        degraded = qa.assemble(captured["question"], parts, captured["start"])

    assert result["status"] == "answered"
    assert degraded["status"] == "partial"
    assert degraded["subanswers"][0]["status"] == "answered"
    bad = degraded["subanswers"][1]
    assert bad["status"] == "insufficient"
    assert bad["claims"] == []
    assert bad["citation_ids"] == []
    assert bad["contract"]["status"] == "insufficient"
    assert bad["contract"]["citation_ids"] == []
    assert bad["contract"]["context_sources"] == []
    assert bad["contract"]["support_paths"] == []
    assert bad["contract"]["source_revisions"] == {}
    assert "重新查询" in bad["answer"]


def test_own_citation_as_earlier_dependency_is_not_accepted():
    with frozen_database():
        result, captured = _capture_answer(S4)
        parts = copy.deepcopy(captured["parts"])
        # A later subquestion cannot count its own citation as an already
        # accepted citation from a preceding subquestion.
        parts[1]["contract"]["context_sources"] = list(
            parts[1]["contract"]["citation_ids"]
        )
        degraded = qa.assemble(captured["question"], parts, captured["start"])

    assert result["status"] == "answered"
    assert degraded["status"] == "partial"
    assert degraded["subanswers"][1]["status"] == "insufficient"
    assert degraded["subanswers"][1]["claims"] == []


def test_cross_subquestion_citation_is_still_rejected():
    with frozen_database():
        result, captured = _capture_answer(S4)
        parts = copy.deepcopy(captured["parts"])
        foreign = list(parts[0]["contract"]["citation_ids"])
        parts[1]["claims"][0]["citations"] = foreign
        degraded = qa.assemble(captured["question"], parts, captured["start"])

    assert result["status"] == "answered"
    assert degraded["status"] == "partial"
    assert degraded["subanswers"][1]["status"] == "insufficient"
    assert degraded["subanswers"][1]["claims"] == []


def test_stale_source_revision_is_still_rejected():
    with frozen_database():
        result, captured = _capture_answer(S4)

        parts = copy.deepcopy(captured["parts"])
        parts[1]["contract"]["source_revisions"]["synthetic.999.1"] = "rev-missing"
        degraded = qa.assemble(captured["question"], parts, captured["start"])
        assert result["status"] == "answered"
        assert degraded["status"] == "partial"
        assert degraded["subanswers"][1]["status"] == "insufficient"

        # Deleting the contract revision map must not bypass the legacy local
        # citation-card revision check either.
        parts = copy.deepcopy(captured["parts"])
        parts[1]["contract"]["source_revisions"] = {}
        parts[1]["citations"][0]["revision"] = "0" * 32
        stale_card = qa.assemble(captured["question"], parts, captured["start"])

    assert stale_card["status"] == "partial"
    assert stale_card["subanswers"][1]["status"] == "insufficient"


def test_reference_contract_carries_dependency_fields():
    with frozen_database():
        result = _ask(REFERENCE)

    assert result["status"] == "answered"
    first, second = result["subanswers"]
    contract = second["contract"]
    assert contract["depends_on"] == [1]
    assert contract["context_sources"] == first["citation_ids"]
    assert contract["reference"] == "AMB"
    assert contract["entities"] == ["AMB"]
    assert contract["reference_failed"] is False
    assert second["trace"]["depends_on"] == 1
    assert second["trace"]["context_sources"] == first["citation_ids"]


def test_followup_resolution_survives_removing_trace_entities(monkeypatch):
    with frozen_database():
        baseline = _ask(REFERENCE)

        original_follow = entity_roles.follow

        def follow_without_trace(plan, parts, catalogue, evidence):
            for part in parts:
                part["trace"] = {}
            return original_follow(plan, parts, catalogue, evidence)

        monkeypatch.setattr(entity_roles, "follow", follow_without_trace)
        redacted = _ask(REFERENCE)

    assert baseline["status"] == "answered"
    assert redacted["status"] == "answered"
    assert _formal(redacted) == _formal(baseline)
    assert [part["contract"]["entities"] for part in redacted["subanswers"]] == [
        ["REST", "AMB"],
        ["AMB"],
    ]


def test_default_all_shadows_and_both_api_shapes_agree(core_store, monkeypatch):
    default = _ask(S4)
    assert default["status"] == "answered"

    with TestClient(create_app()) as client:
        payload = {
            "question": S4,
            "mode": "rag",
            "decision": "local",
            "semantic": False,
            "rerank": False,
            "generator": "extract",
            "save_history": False,
            "candidate_limit": 4,
        }
        plain_default = client.post("/api/qa", json=payload).json()
        stream_default = _stream_result(client.post("/api/qa/stream", json=payload))
        assert _formal(plain_default) == _formal(default)
        assert _formal(stream_default) == _formal(default)

        for name in SHADOWS:
            monkeypatch.setenv(name, "shadow")
        shadowed = _ask(S4)
        assert _formal(shadowed) == _formal(default)
        assert "qualification_shadow" in shadowed["subanswers"][0]["trace"]
        assert "plan_contract" in shadowed["trace"]
        assert shadowed["trace"]["subquestion_review"]["status"] == "ok"

        plain_shadow = client.post("/api/qa", json=payload).json()
        stream_shadow = _stream_result(client.post("/api/qa/stream", json=payload))

    assert _formal(plain_shadow) == _formal(default)
    assert _formal(stream_shadow) == _formal(default)
    assert "subquestion_review" in plain_shadow["trace"]
    assert "subquestion_review" in stream_shadow["trace"]


def test_qualification_side_channel_ignores_public_trace(core_store, monkeypatch):
    question = S4
    baseline = _ask(question)
    reviewable = baseline["subanswers"][0]["claims"][0]["citations"][0]

    def fake_shadow(query, question_text, candidates, **kwargs):
        reviewable_only = str(kwargs.get("subquestion_id")) == "1"
        verdicts = (
            [
                {
                    "candidate_id": reviewable,
                    "role": "direct",
                    "conclusion": "reviewable",
                    "reason": "semantic_uncertain",
                    "hard": False,
                    "reviewable": True,
                }
            ]
            if reviewable_only
            else []
        )
        return {
            "status": "ok",
            "mode": "shadow",
            "mapping": "forced",
            "target": "PW",
            "main_reason": "semantic_uncertain",
            "eligible_ids": [],
            "reviewable_ids": [reviewable] if verdicts else [],
            "reason_counts": {"semantic_uncertain": 1 if verdicts else 0},
            "candidate_count": len(candidates),
            "candidate_budget": kwargs.get("budget"),
            "verdicts": verdicts,
        }

    monkeypatch.setenv("HEARTQA_PLAN_CONTRACT", "shadow")
    monkeypatch.setenv("HEARTQA_EVIDENCE_QUALIFY", "shadow")
    monkeypatch.setattr(qualification_adapter, "shadow_record", fake_shadow)
    monkeypatch.setenv(SHADOW_ENV, "shadow")

    original_review = review_assembly.run_shadow
    seen = {}

    def polluted_review(*args, **kwargs):
        result_arg = args[1] if len(args) > 1 else kwargs.get("result")
        seen["qualification_shadows"] = kwargs.get("qualification_shadows")
        for part in result_arg.get("subanswers") or [result_arg]:
            trace = part.setdefault("trace", {})
            trace["qualification_shadow"] = {
                "status": "ok",
                "reviewable_ids": [],
                "verdicts": [],
            }
        return original_review(*args, **kwargs)

    monkeypatch.setattr(review_assembly, "run_shadow", polluted_review)
    result = _ask(question)

    record = result["trace"]["subquestion_review"]
    assert record["reviewable_requests"] == 1
    assert record["subquestions"][0]["review"]["option_count"] == 1
    assert seen["qualification_shadows"], "workflow must pass the explicit side channel"
    assert seen["qualification_shadows"][0]["qualification"]["reviewable_ids"] == [reviewable]
    assert "_shadow_inputs" not in result
    assert "qualification_shadows" not in result
    for part in result.get("subanswers") or [result]:
        assert "_shadow_inputs" not in part

def test_history_semantics_survive_trace_redaction(core_store, monkeypatch):
    with TestClient(create_app()) as client:
        password = uuid.uuid4().hex
        registered = client.post(
            "/api/auth/register", json={"username": "trace28", "password": password}
        )
        assert registered.status_code == 201
        headers = {
            "Authorization": "Bearer " + registered.json()["access_token"]
        }

        original_answer = questions_api.answer

        def answer_without_trace_entities(q, recall, observer=None, *, offline_plan=None):
            result = original_answer(
                q, recall, observer, offline_plan=offline_plan
            )
            for part in result.get("subanswers") or [result]:
                part.setdefault("trace", {}).pop("entities", None)
            return result

        monkeypatch.setattr(questions_api, "answer", answer_without_trace_entities)
        response = client.post(
            "/api/qa",
            json={
                "question": "P波是什么？",
                "decision": "local",
                "semantic": False,
                "rerank": False,
                "generator": "extract",
                "candidate_limit": 4,
            },
            headers=headers,
        )
        assert response.status_code == 200
        result = response.json()
        assert result["status"] == "answered"
        assert {topic["id"] for topic in result["conversation"]["topics"]} == {"PW"}
        detail = client.get(
            f"/api/history/{result['conversation']['id']}", headers=headers
        ).json()
        assert {topic["id"] for topic in detail["topics"]} == {"PW"}
        assert detail["responses"][0]["parts"][0]["entities"] == ["PW"]


def test_compound_history_method_reads_subquestion_contracts(core_store, monkeypatch):
    with TestClient(create_app()) as client:
        password = uuid.uuid4().hex
        registered = client.post(
            "/api/auth/register", json={"username": "method28", "password": password}
        )
        assert registered.status_code == 201
        headers = {"Authorization": "Bearer " + registered.json()["access_token"]}
        payload = {
            "question": "P波是什么？QRS波群是什么？",
            "decision": "local",
            "semantic": False,
            "rerank": False,
            "generator": "extract",
            "candidate_limit": 4,
        }
        original_answer = questions_api.answer

        def answer_with_poisoned_top_trace(q, recall, observer=None, *, offline_plan=None):
            result = original_answer(q, recall, observer, offline_plan=offline_plan)
            result.setdefault("trace", {})["selected"] = "POISONED"
            return result

        clean = client.post("/api/qa", json=payload, headers=headers)
        assert clean.status_code == 200
        clean_result = clean.json()
        monkeypatch.setattr(questions_api, "answer", answer_with_poisoned_top_trace)
        poisoned = client.post("/api/qa", json=payload, headers=headers)
        assert poisoned.status_code == 200
        poisoned_result = poisoned.json()
        clean_detail = client.get(
            f"/api/history/{clean_result['conversation']['id']}", headers=headers
        ).json()
        poisoned_detail = client.get(
            f"/api/history/{poisoned_result['conversation']['id']}", headers=headers
        ).json()

    assert clean_result["trace"]["selected"] == "rag"
    assert poisoned_result["trace"]["selected"] == "POISONED"
    assert [
        part["contract"]["selected"] for part in poisoned_result["subanswers"]
    ] == ["rag", "rag"]
    assert clean_detail["responses"][0]["method"] == "rag"
    assert poisoned_detail["responses"][0]["method"] == "rag"
    assert [
        part["entities"] for part in poisoned_detail["responses"][0]["parts"]
    ] == [["PW"], ["QRS"]]


def test_selected_method_aggregates_subquestion_contracts():
    def compound(subanswers, top="POISONED"):
        return {
            "status": "answered",
            "subanswers": subanswers,
            "trace": {"selected": top},
        }

    def contract_part(index, selected):
        contract = subquestion_result.blank("answered")
        contract.update(id=index, selected=selected)
        return {"id": index, "status": "answered", "contract": contract}

    def legacy_part(index, selected):
        trace = {} if selected is None else {"selected": selected}
        return {"id": index, "status": "answered", "trace": trace}

    assert personal._selected_method(
        compound([contract_part(1, "rag"), contract_part(2, "rag")])
    ) == "rag"
    assert personal._selected_method(
        compound([contract_part(1, "rag"), contract_part(2, "sag")])
    ) == "mixed"
    # A contract is authoritative even when selected is null; the aggregate
    # trace is diagnostic only and must not resurrect a method.
    assert personal._selected_method(
        compound([contract_part(1, None), contract_part(2, None)])
    ) is None
    assert personal._selected_method(
        compound([legacy_part(1, "rag"), legacy_part(2, "rag")])
    ) == "rag"
    assert personal._selected_method(
        compound([legacy_part(1, "rag"), legacy_part(2, "sag")])
    ) == "mixed"
    assert personal._selected_method(
        compound([legacy_part(1, None), legacy_part(2, None)], top="sag")
    ) == "sag"
    assert personal._selected_method({"trace": {"selected": "sag"}}) == "sag"
    single = subquestion_result.blank("answered")
    single.update(selected="sag")
    assert personal._selected_method(
        {"contract": single, "trace": {"selected": "rag"}}
    ) == "sag"


def test_legacy_contract_restores_excluded_entities():
    legacy = {
        "status": "answered",
        "answer": "资料不足。",
        "claims": [],
        "citations": [],
        "trace": {
            "roles": [
                {"role": "excluded", "entity_id": "C"},
                {"role": "target", "entity_id": "A"},
                {"role": "excluded", "entity_id": "D"},
                {"role": "excluded", "entity_id": None},
                "not-a-role",
            ],
            "target_entities": ["A", "B"],
            "entities": ["A", "B"],
            "selected": "rag",
        },
    }
    assert subquestion_result.get(legacy) is None
    assert subquestion_result.legacy(legacy)["excluded_entities"] == ["C", "D"]
    assert subquestion_result.view(legacy)["excluded_entities"] == ["C", "D"]
    record, _, _ = review_assembly._review_input(0, "1", legacy, {}, {}, None, {}, ["1"])
    assert record["excluded_entities"] == ["C", "D"]
    assert record["target_entities"] == ["A", "B"]


def test_gap_keeps_parsed_business_fields():
    with frozen_database():
        part = _ask("P波是什么？P波代表什么？心电图的导联和电极有什么区别？")["subanswers"][2]
    assert part["status"] == "clarify"
    assert part["contract"]["intent"] == "comparison"
    assert part["contract"]["entities"] == ["LEAD"]


def test_retry_and_grounded_do_not_require_trace(monkeypatch):
    from app import lingshu, subquestion_result

    q = Question(question="终点是什么？", mode="auto")
    contract = subquestion_result.blank("insufficient")
    contract.update(selected="rag", chain_complete=True)
    part = {"contract": contract, "status": "insufficient"}
    assert workflow._needs_retry(q, part)
    contract["fallback"] = True
    assert not workflow._needs_retry(q, part)
    part.update(status="answered", claims=[
        {"text": "桥接。", "citations": ["1"]},
        {"text": "终点。", "citations": ["2"]},
    ])
    contract["status"] = "answered"

    def tokens(prompt, system):
        assert "桥接。" not in prompt
        yield "终点。"

    monkeypatch.setattr(lingshu, "tokens", tokens)
    list(lingshu.grounded(q, part))
    assert part["lead"] == {"text": "终点。", "citations": ["2"]}


def test_retry_result_reads_contract_and_ignores_poisoned_trace(monkeypatch):
    q = Question(question="P波是什么？", mode="auto")
    contract = subquestion_result.blank("insufficient")
    contract.update(selected="rag", route_provider="jev", route_backup="hybrid")
    original = {
        "status": "insufficient",
        "contract": contract,
        "trace": {
            "selected": "sag",
            "decision": {"provider": "local", "backup": "stop"},
        },
    }
    assert workflow._needs_retry(q, original)

    seen = []

    def fake_answer(second, recall, *, reviewer, compound=False):
        seen.append((second.mode, second.decision))
        ans_contract = subquestion_result.blank("answered")
        ans_contract.update(selected=second.mode, route_provider="jev")
        return {
            "status": "answered",
            "answer": "ok",
            "claims": [],
            "citations": [],
            "contract": ans_contract,
        }

    monkeypatch.setattr(workflow.qa, "_answer_one", fake_answer)
    chosen = workflow._retry_result(q, original, False, None, None, 0)
    assert seen == [("hybrid", "jev")]
    assert chosen["status"] == "answered"
    assert [step["mode"] for step in chosen["trace"]["attempts"]] == ["rag", "hybrid"]

    # Without any trace at all, local rag retries with sag purely from contract.
    seen.clear()
    local_contract = subquestion_result.blank("insufficient")
    local_contract.update(selected="rag", route_provider="local")
    traceless = {"status": "insufficient", "contract": local_contract}
    assert workflow._needs_retry(q, traceless)
    chosen_local = workflow._retry_result(q, traceless, False, None, None, 0)
    assert seen == [("sag", "local")]
    assert [step["mode"] for step in chosen_local["trace"]["attempts"]] == ["rag", "sag"]

    # Legacy inputs without a v1 contract still fall back to trace.
    seen.clear()
    legacy_only = {
        "status": "insufficient",
        "trace": {
            "selected": "rag",
            "decision": {"provider": "local"},
            "retrieval_ms": 5.0,
        },
    }
    assert workflow._needs_retry(q, legacy_only)
    chosen_legacy = workflow._retry_result(q, legacy_only, False, None, None, 0)
    assert seen == [("sag", "local")]
    assert chosen_legacy["trace"]["retrieval_ms"] == 5.0
