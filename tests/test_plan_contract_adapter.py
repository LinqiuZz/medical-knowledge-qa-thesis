"""Default-off shadow wiring for the issue #7 plan contract (synthetic units)."""

from __future__ import annotations

import json

import pytest
from fastapi.testclient import TestClient

from app import entity_roles, gateway, plan_adapter, store, workflow
from app.main import create_app
from app.compound import split_question
from app.models import Question
from app.recall import Recall


CAT = {
    "AFIB": {"name": "心房颤动", "aliases": ["心房颤动", "房颤"], "kind": "疾病"},
    "SAN": {"name": "窦房结", "aliases": ["窦房结"], "kind": "结构"},
}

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
)


def units_for(question: str) -> list[str]:
    """The same normalisation/splitting the workflow actually feeds to plans."""
    return split_question(entity_roles.normalize(question, CAT), CAT)


def ask(question: str = "P波是什么？") -> dict:
    return workflow.answer(
        Question(
            question=question,
            decision="local",
            semantic=False,
            generator="extract",
            save_history=False,
        ),
        Recall(None),
    )


def stable(result: dict) -> dict:
    """What must not change when a shadow is switched on (ignore timings)."""
    return {
        "status": result.get("status"),
        "answer": result.get("answer"),
        "claims": result.get("claims"),
        "citations": result.get("citations"),
        "subanswers": [
            {
                "status": item.get("status"),
                "answer": item.get("answer"),
                "claims": item.get("claims"),
                "citations": item.get("citations"),
                "citation_ids": item.get("citation_ids"),
                "entities": item.get("trace", {}).get("entities"),
                "target_entities": item.get("trace", {}).get("target_entities"),
            }
            for item in result.get("subanswers", [])
        ],
        "trace": {
            "entities": result.get("trace", {}).get("entities"),
            "target_entities": result.get("trace", {}).get("target_entities"),
            "nodes": [
                (node.get("name"), node.get("status"))
                for node in result.get("trace", {}).get("nodes", [])
            ],
        },
    }


@pytest.fixture
def service(tmp_path, monkeypatch):
    for name in NO_KEY_ENV:
        monkeypatch.delenv(name, raising=False)
    monkeypatch.setenv("ECG_DB", str(tmp_path / "plan-shadow.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    monkeypatch.setattr(gateway, "transport", gateway.Gateway(2))
    store.init()
    return monkeypatch


def test_alignment_requires_one_to_one_normalised_text():
    question = "房颤是什么？它有哪些典型表现？"
    units = units_for(question)
    assert units == ["房颤是什么", "它有哪些典型表现"]
    shadow = plan_adapter.build_shadow(question, CAT, units, [["AFIB"], []])
    assert shadow["status"] == "ok"
    assert shadow["alignment"] == "normalized_text_equal"
    assert len(shadow["plan"]["subquestions"]) == len(units) == 2
    assert shadow["plan"]["subquestions"][1]["antecedent"] == 0

    # "分别" expands one contract subquestion into two workflow units: the
    # shadow must refuse index alignment rather than pair them by position.
    split = "房颤和窦房结分别是什么？"
    assert len(units_for(split)) == 2
    skipped = plan_adapter.build_shadow(split, CAT, units_for(split))
    assert skipped["status"] == "skipped"
    assert skipped["stage"] == "alignment"
    assert skipped["reason"] == "subquestion_count"
    assert skipped["detail"] == "1!=2"
    assert "plan" not in skipped

    # Same unit count is not enough when the text was rewritten/deduplicated.
    deduped = "房颤和心房颤动分别是什么？"
    assert units_for(deduped) == ["房颤是什么"]
    skipped = plan_adapter.build_shadow(deduped, CAT, units_for(deduped))
    assert skipped["status"] == "skipped"
    assert skipped["reason"] == "subquestion_text:0"


def test_alignment_refuses_a_drifted_or_mutated_unit_list():
    question = "房颤是什么？它有哪些典型表现？"
    units = units_for(question)
    units[1] = "它有哪些症状"
    skipped = plan_adapter.build_shadow(question, CAT, units)
    assert skipped["status"] == "skipped"
    assert skipped["reason"] == "subquestion_text:1"
    assert plan_adapter.build_shadow(question, CAT, units[:1])["reason"] == (
        "subquestion_count"
    )


def test_build_and_alignment_exceptions_are_recorded(monkeypatch):
    def boom(*args, **kwargs):
        raise RuntimeError("boom")

    monkeypatch.setattr(plan_adapter, "build", boom)
    failed = plan_adapter.build_shadow("房颤是什么？", CAT, ["房颤是什么"])
    assert failed["status"] == "error" and failed["stage"] == "build"
    assert failed["reason"] == "RuntimeError" and "boom" in failed["detail"]

    monkeypatch.undo()
    monkeypatch.setattr(plan_adapter, "align", boom)
    failed = plan_adapter.build_shadow("房颤是什么？", CAT, ["房颤是什么"])
    assert failed["status"] == "error" and failed["stage"] == "alignment"
    assert failed["reason"] == "RuntimeError"


def _answered_rows():
    return [
        {
            "status": "answered",
            "claims": [{"text": "one", "citations": ["ev-1"]}],
            "trace": {"entities": ["AFIB"], "target_entities": ["AFIB"]},
        },
        {
            "status": "answered",
            "claims": [{"text": "two", "citations": ["ev-1"]}],
            "trace": {"entities": ["AFIB"], "target_entities": ["AFIB"]},
        },
    ]


def test_trace_shadow_inherits_only_from_answered_direct_evidence():
    question = "房颤是什么？它有哪些典型表现？"
    shadow = plan_adapter.build_shadow(question, CAT, units_for(question))
    assert shadow["status"] == "ok"
    report = plan_adapter.trace_shadow(shadow, {"subanswers": _answered_rows()}, CAT)
    assert report["status"] == "ok"
    followed = report["report"]["diffs"][1]
    assert followed["raw"] == [] and followed["validated"] == ["AFIB"]
    assert [item["reason"] for item in followed["overrides"]] == [
        "antecedent_inherited"
    ]
    assert report["prior"][0]["direct_evidence"] == ["ev-1"]
    assert report["changed"] == [1]

    blocked_rows = _answered_rows()
    blocked_rows[0] = {"status": "clarify", "claims": [], "trace": {"entities": []}}
    blocked_rows[1] = {
        "status": "clarify",
        "claims": [],
        "trace": {"entities": [], "target_entities": []},
    }
    blocked = plan_adapter.trace_shadow(
        shadow, {"subanswers": blocked_rows}, CAT
    )
    assert blocked["status"] == "ok"
    diff = blocked["report"]["diffs"][1]
    assert diff["validated"] == diff["actual"] == []
    assert "antecedent_not_answered" in [
        item["reason"] for item in diff["overrides"]
    ]
    assert blocked["prior"][0]["direct_evidence"] == []
    # A blocked row is invisible to ValidationReport.changed(): callers must
    # read the overrides, exactly as the existing contract requires.
    assert 1 not in blocked["changed"]


def test_trace_shadow_marks_actual_overrides_and_catches_contract_errors():
    question = "房颤是什么？"
    shadow = plan_adapter.build_shadow(question, CAT, units_for(question))
    assert shadow["status"] == "ok"
    changed = plan_adapter.trace_shadow(
        shadow,
        {
            "status": "answered",
            "trace": {"entities": ["SAN"], "target_entities": ["AFIB"]},
        },
        CAT,
    )
    assert changed["status"] == "ok"
    diff = changed["report"]["diffs"][0]
    assert diff["raw"] == diff["validated"] == ["AFIB"]
    assert diff["actual"] == ["SAN"]
    assert any(item["stage"] == "actual" for item in diff["overrides"])
    assert all(item["reason"] for item in diff["overrides"])

    invalid = plan_adapter.trace_shadow(
        shadow,
        {"status": "answered", "trace": {"entities": ["NOPE"]}},
        CAT,
    )
    assert invalid["status"] == "error" and invalid["stage"] == "report"
    assert invalid["reason"] == "PlanContractError"
    assert "not published" in invalid["detail"]


def test_trace_shadow_rejects_a_result_count_that_does_not_align():
    question = "房颤是什么？它有哪些典型表现？"
    shadow = plan_adapter.build_shadow(question, CAT, units_for(question))
    skipped = plan_adapter.trace_shadow(
        shadow, {"status": "answered", "trace": {"entities": []}}, CAT
    )
    assert skipped["status"] == "skipped" and skipped["stage"] == "report"
    assert skipped["reason"] == "result_count"


@pytest.mark.parametrize("value", ["", "1", "enforce", "shadow "])
def test_plan_contract_is_off_unless_exactly_shadow(service, monkeypatch, value):
    def forbidden(*args, **kwargs):
        pytest.fail("shadow adapter ran with a non-shadow setting")

    monkeypatch.setenv("HEARTQA_PLAN_CONTRACT", value)
    monkeypatch.setattr(plan_adapter, "build_shadow", forbidden)
    monkeypatch.setattr(plan_adapter, "trace_shadow", forbidden)
    result = ask()
    assert result["status"] == "answered"
    assert "plan_contract" not in result["trace"]


def test_unset_plan_contract_adds_no_trace_and_never_calls_adapter(
    service, monkeypatch
):
    def forbidden(*args, **kwargs):
        pytest.fail("shadow adapter called while disabled")

    monkeypatch.setattr(plan_adapter, "build_shadow", forbidden)
    monkeypatch.setattr(plan_adapter, "trace_shadow", forbidden)
    result = ask()
    assert result["status"] == "answered"
    assert "plan_contract" not in result["trace"]
    assert "plan_contract" not in result["trace"].get("semantic_planning", {})


def test_shadow_adds_trace_but_keeps_the_single_answer_identical(
    service, monkeypatch
):
    baseline = ask()
    assert "plan_contract" not in baseline["trace"]
    assert baseline["status"] == "answered"

    monkeypatch.setenv("HEARTQA_PLAN_CONTRACT", "shadow")
    shadow = ask()
    assert stable(shadow) == stable(baseline)
    record = shadow["trace"]["plan_contract"]
    assert record["mode"] == "shadow" and record["status"] == "ok"
    diff = record["report"]["diffs"][0]
    assert diff["validated"] == diff["actual"] == shadow["trace"]["entities"]
    assert record["legacy"][0]["target_entities"] == ["PW"]


def test_shadow_reports_aligned_multiple_subquestions_without_changing_them(
    service, monkeypatch
):
    question = "P波是什么？QRS波群是什么？"
    baseline = ask(question)
    monkeypatch.setenv("HEARTQA_PLAN_CONTRACT", "shadow")
    shadow = ask(question)
    assert stable(shadow) == stable(baseline)
    assert len(shadow["subanswers"]) == 2
    record = shadow["trace"]["plan_contract"]
    assert record["status"] == "ok"
    assert [row["index"] for row in record["report"]["diffs"]] == [0, 1]
    assert [row["validated"] for row in record["report"]["diffs"]] == [
        ["PW"],
        ["QRS"],
    ]
    assert [row["actual"] for row in record["report"]["diffs"]] == [
        ["PW"],
        ["QRS"],
    ]


def test_shadow_alignment_failure_falls_back_and_is_recorded(service, monkeypatch):
    question = "P波和QRS波群分别是什么？"
    baseline = ask(question)
    assert "plan_contract" not in baseline["trace"]
    monkeypatch.setenv("HEARTQA_PLAN_CONTRACT", "shadow")
    shadow = ask(question)
    assert stable(shadow) == stable(baseline)
    record = shadow["trace"]["plan_contract"]
    assert record["status"] == "skipped" and record["stage"] == "alignment"
    assert record["reason"] == "subquestion_count"
    assert record["detail"] == "1!=2"


def test_shadow_build_exception_falls_back_and_is_recorded(service, monkeypatch):
    baseline = ask()
    monkeypatch.setenv("HEARTQA_PLAN_CONTRACT", "shadow")

    def boom(*args, **kwargs):
        raise RuntimeError("boom")

    monkeypatch.setattr(plan_adapter, "build", boom)
    shadow = ask()
    assert stable(shadow) == stable(baseline)
    record = shadow["trace"]["plan_contract"]
    assert record["status"] == "error" and record["stage"] == "build"
    assert record["reason"] == "RuntimeError" and "boom" in record["detail"]


def test_shadow_trace_exception_falls_back_and_is_recorded(service, monkeypatch):
    baseline = ask()
    monkeypatch.setenv("HEARTQA_PLAN_CONTRACT", "shadow")

    def boom(*args, **kwargs):
        raise RuntimeError("trace boom")

    monkeypatch.setattr(plan_adapter, "trace_shadow", boom)
    shadow = ask()
    assert stable(shadow) == stable(baseline)
    record = shadow["trace"]["plan_contract"]
    assert record["status"] == "error" and record["stage"] == "trace"
    assert "trace boom" in record["detail"]


def test_attribute_exclusion_is_recorded_as_an_actual_override(service, monkeypatch):
    question = "不问Holter时长，日记为什么要写不适的时间点？"
    baseline = ask(question)
    assert baseline["status"] == "answered"
    monkeypatch.setenv("HEARTQA_PLAN_CONTRACT", "shadow")
    result = ask(question)

    record = result["trace"]["plan_contract"]
    assert record["status"] == "ok"
    mention = record["plan"]["subquestions"][0]["mentions"][0]
    assert mention["surface"] == "Holter"
    assert mention["role"] == "attribute_excluded"
    qualifier = record["plan"]["subquestions"][0]["qualifiers"][0]
    assert qualifier["exclusion_scope"] == "attribute"
    diff = record["report"]["diffs"][0]
    assert diff["validated"] == [] and diff["actual"] == ["AMB"]
    assert diff["overrides"][-1]["reason"] == "shadow:legacy_retrieval_entities"
    assert record["changed"] == [0]
    assert stable(result) == stable(baseline)


def test_whole_entity_exclusion_still_records_a_plan_contract_error(
    service, monkeypatch
):
    question = "不问Holter，日记为什么要写不适的时间点？"
    baseline = ask(question)
    assert baseline["status"] == "answered"
    monkeypatch.setenv("HEARTQA_PLAN_CONTRACT", "shadow")
    result = ask(question)
    record = result["trace"]["plan_contract"]
    assert record["status"] == "error"
    assert record["stage"] == "report"
    assert record["reason"] == "PlanContractError"
    assert "actual target is explicitly excluded" in record["detail"]
    mention = record["plan"]["subquestions"][0]["mentions"][0]
    assert mention["role"] == "excluded"
    assert stable(result) == stable(baseline)


def test_d16_plan_contract_is_ok_over_json_and_stream(service, monkeypatch):
    question = "不问Holter时长，日记为什么要写不适的时间点？"
    baseline = ask(question)
    assert baseline["status"] == "answered"
    monkeypatch.setenv("HEARTQA_PLAN_CONTRACT", "shadow")
    monkeypatch.setenv("HEARTQA_EVIDENCE_QUALIFY", "shadow")
    monkeypatch.setenv("HEARTQA_SUBQUESTION_REVIEW", "shadow")
    payload = {
        "question": question,
        "decision": "local",
        "generator": "extract",
        "semantic": False,
        "save_history": False,
    }
    with TestClient(create_app()) as client:
        for path in ("/api/qa", "/api/qa/stream"):
            response = client.post(path, json=payload)
            assert response.status_code == 200
            if path.endswith("/stream"):
                lines = [line for line in response.iter_lines() if line]
                body = json.loads(lines[-1].removeprefix("data: "))["data"]
            else:
                body = response.json()
            record = body["trace"]["plan_contract"]
            assert record["status"] == "ok"
            assert record["report"]["diffs"][0]["validated"] == []
            assert record["report"]["diffs"][0]["actual"] == ["AMB"]
            mention = record["plan"]["subquestions"][0]["mentions"][0]
            assert mention["role"] == "attribute_excluded"
            assert stable(body) == stable(baseline)


def test_mixed_clause_conflict_is_still_recorded_as_a_plan_contract_error():
    catalogue = {
        **CAT,
        "AMB": {"name": "动态心电图", "aliases": ["Holter"], "kind": "检查"},
    }
    question = "不问房颤和Holter时长，日记为什么要写不适的时间点？"
    units = split_question(entity_roles.normalize(question, catalogue), catalogue)
    shadow = plan_adapter.build_shadow(question, catalogue, units)
    assert shadow["status"] == "ok"
    assert [m["role"] for m in shadow["plan"]["subquestions"][0]["mentions"]] == [
        "excluded",
        "attribute_excluded",
    ]
    assert shadow["plan"]["subquestions"][0]["qualifiers"][0]["exclusion_scope"] == (
        "mixed"
    )

    response = {"status": "answered", "claims": [], "trace": {"entities": ["AFIB"]}}
    record = plan_adapter.trace_shadow(shadow, response, catalogue)
    assert record["status"] == "error"
    assert record["stage"] == "report"
    assert record["reason"] == "PlanContractError"
    assert "actual target is explicitly excluded" in record["detail"]
