"""Issue #18 integration tests for the default-off QuestionPlan shadow.

Only synthetic text and the seeded core catalogue are used.  Every test clears
cloud keys, uses a temporary SQLite database and never performs a real model
call; the shadow path itself is offline and has no model/retrieval side effects.
"""

from __future__ import annotations

import hashlib
import json
from concurrent.futures import ThreadPoolExecutor
from copy import deepcopy

import pytest
from fastapi.testclient import TestClient

from app import decision, entity_roles, gateway, plan_adapter, store, workflow
from app.compound import split_question
from app.main import create_app
from app.plan_contract import PlanContractError, QuestionPlan, build, validate


CAT = {
    "AFIB": {"name": "心房颤动", "aliases": ["心房颤动", "房颤"], "kind": "疾病"},
    "SAN": {"name": "窦房结", "aliases": ["窦房结"], "kind": "结构"},
    "PW": {"name": "P波", "aliases": ["P波", "P wave"], "kind": "波形"},
    "QRS": {"name": "QRS波群", "aliases": ["QRS波群", "QRS"], "kind": "波形"},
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
    "HEARTQA_MODEL_LEDGER",
    "HEARTQA_SUBQUESTION_REVIEW",
    "HEARTQA_EVIDENCE_QUALIFY",
)

# (label, question, raw, validated, actual, override reasons)
# Raw/validated/actual are per subquestion, in workflow order.  The set is the
# same offline input used for the denominator report in the PR body.
CONTROLLED = (
    ("parallel", "P波和QRS波群有什么作用？", [["PW", "QRS"]], [["PW", "QRS"]], [["PW", "QRS"]], {}),
    ("comparison", "P波和QRS波群有什么区别？", [["PW", "QRS"]], [["PW", "QRS"]], [["PW", "QRS"]], {}),
    ("negation", "不要解释P波，QRS波群是什么？", [["QRS"]], [["QRS"]], [["QRS"]], {}),
    ("background", "在窦性心律的背景下，P波是什么？", [["PW"]], [["PW"]], [["PW"]], {}),
    ("repeated-name", "P波是什么？P波有什么作用？", [["PW"], ["PW"]], [["PW"], ["PW"]], [["PW"], ["PW"]], {}),
    ("cross-reference", "P波是什么？它有什么特点？", [["PW"], []], [["PW"], ["PW"]], [["PW"], ["PW"]], {"antecedent_inherited": 1}),
    ("prior-without-evidence", "P波有什么作用？它是什么？", [["PW"], []], [["PW"], []], [["PW"], []], {"antecedent_not_answered": 1}),
    ("condition", "如果出现P波，QRS波群会怎样？", [["QRS"]], [["QRS"]], [["PW", "QRS"]], {"legacy_retrieval_entities": 1}),
)
TARGET_BY_QUESTION = {"P波是什么？": ["PW"], "QRS波群是什么？": ["QRS"], "正常心电图标签是什么？": ["NORM"], "窦性心律是什么？": ["SR"]}


def entry(name: str, *aliases: str, kind: str = "术语") -> dict:
    return {"name": name, "aliases": list(aliases) or [name], "kind": kind}


def units_for(question: str, catalogue: dict = CAT) -> list[str]:
    """The same normalization/splitting the workflow feeds to its plans."""

    return split_question(entity_roles.normalize(question, catalogue), catalogue)


def payload(question: str) -> dict:
    return {
        "question": question,
        "decision": "local",
        "semantic": False,
        "generator": "extract",
        "save_history": False,
    }


def _sha(question: str) -> str:
    return hashlib.sha256(question.encode("utf-8")).hexdigest()


def _call(client: TestClient, path: str, question: str):
    response = client.post(path, json=payload(question))
    assert response.status_code == 200
    if path.endswith("/stream"):
        events = [
            json.loads(line.removeprefix("data: "))
            for line in response.iter_lines()
            if line
        ]
        return events, events[-1]["data"]
    return None, response.json()


def _stable(value):
    """Remove timings and the one new opt-in trace key for before/after checks."""

    if isinstance(value, dict):
        return {
            key: _stable(item)
            for key, item in value.items()
            if key != "plan_contract" and not key.endswith("_ms")
        }
    if isinstance(value, list):
        return [_stable(item) for item in value]
    return value


def _keys(value) -> set[str]:
    if isinstance(value, dict):
        return set(value) | {key for item in value.values() for key in _keys(item)}
    if isinstance(value, list):
        return {key for item in value for key in _keys(item)}
    return set()


@pytest.fixture
def client(tmp_path, monkeypatch):
    for name in NO_KEY_ENV:
        monkeypatch.delenv(name, raising=False)
    monkeypatch.setenv("ECG_DB", str(tmp_path / "plan-shadow.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    monkeypatch.setattr(gateway, "transport", gateway.Gateway(2))
    with TestClient(create_app()) as connection:
        yield connection


def _shadow(client: TestClient, question: str = "P波是什么？") -> dict:
    events, result = _call(client, "/api/qa", question)
    assert events is None
    return result["trace"]["plan_contract"]


# ---------------------------------------------------------------------------
# Pure adapter and alignment contract
# ---------------------------------------------------------------------------


def test_alignment_requires_one_to_one_normalised_text():
    question = "房颤是什么？它有哪些典型表现？"
    units = units_for(question)
    assert units == ["房颤是什么", "它有哪些典型表现"]
    shadow = plan_adapter.build_shadow(question, CAT, units, [["AFIB"], []])
    assert shadow["status"] == "ok"
    assert shadow["alignment"] == "normalized_text_equal"
    assert shadow["plan"]["subquestions"][1]["antecedent"] == 0

    # "分别" expands one contract subquestion into two workflow units.  Never
    # pair them by ordinal position: the adapter must refuse instead.
    split = "房颤和窦房结分别是什么？"
    assert len(units_for(split)) == 2
    skipped = plan_adapter.build_shadow(split, CAT, units_for(split))
    assert skipped["status"] == "skipped"
    assert skipped["stage"] == "alignment"
    assert skipped["reason"] == "subquestion_count"
    assert skipped["detail"] == "1!=2"
    assert skipped["subquestions"] == 1 and skipped["units"] == 2
    assert "plan" not in skipped

    # Equal counts do not excuse a rewritten/deduplicated unit.
    deduped = "房颤和心房颤动分别是什么？"
    units = units_for(deduped)
    assert units == ["房颤是什么"]
    skipped = plan_adapter.build_shadow(deduped, CAT, units)
    assert skipped["status"] == "skipped"
    assert skipped["reason"] == "subquestion_text:0"
    assert "plan" not in skipped


def test_alignment_refuses_drifted_or_mutated_unit_lists():
    question = "房颤是什么？它有哪些典型表现？"
    units = units_for(question)
    shadow = plan_adapter.build_shadow(question, CAT, units)
    assert shadow["status"] == "ok"

    drifted = list(units)
    drifted[1] = "它有哪些表现"
    skipped = plan_adapter.build_shadow(question, CAT, drifted)
    assert skipped["status"] == "skipped"
    assert skipped["reason"] == "subquestion_text:1"

    extra = plan_adapter.build_shadow(question, CAT, [*units, "再补一个"])
    assert extra["reason"] == "subquestion_count"
    assert extra["detail"] == "2!=3"


def test_build_and_alignment_exceptions_are_sanitized(monkeypatch):
    question = "房颤是什么？"
    units = units_for(question)
    original_build = plan_adapter.build
    with monkeypatch.context() as patch:
        def boom(*args, **kwargs):
            raise RuntimeError("boom " + question)

        patch.setattr(plan_adapter, "build", boom)
        failed = plan_adapter.build_shadow(question, CAT, units)
    assert failed["status"] == "error" and failed["stage"] == "build"
    assert failed["reason"] == "RuntimeError"
    assert failed["reason_code"] == "unexpected_error"
    assert failed["question_sha256"] == _sha(question)
    assert "boom" not in json.dumps(failed, ensure_ascii=False)
    assert question not in json.dumps(failed, ensure_ascii=False)
    assert "detail" not in failed

    with monkeypatch.context() as patch:
        def bad_align(*args, **kwargs):
            raise ValueError("secret " + question)

        patch.setattr(plan_adapter, "align", bad_align)
        failed = plan_adapter.build_shadow(question, CAT, units)
    assert failed["status"] == "error" and failed["stage"] == "alignment"
    assert failed["reason"] == "ValueError"
    assert failed["reason_code"] == "invalid_input"
    assert "secret" not in json.dumps(failed, ensure_ascii=False)
    assert question not in json.dumps(failed, ensure_ascii=False)


def test_trace_shadow_is_sanitized_and_binds_stable_subquestion_ids():
    question = "房颤是什么？它有哪些典型表现？"
    shadow = plan_adapter.build_shadow(
        question, CAT, units_for(question), [["AFIB"], ["AFIB"]]
    )
    response = {
        "status": "partial",
        "subanswers": [
            {
                "id": 1,
                "status": "answered",
                "claims": [{"citations": ["ev-1"]}],
                "trace": {"entities": ["AFIB"], "target_entities": ["AFIB"]},
            },
            {
                "id": 2,
                "status": "insufficient",
                "claims": [],
                "trace": {"entities": ["AFIB"], "target_entities": ["AFIB"]},
            },
        ],
    }
    record = plan_adapter.trace_shadow(shadow, response, CAT)
    blob = json.dumps(record, ensure_ascii=False)
    assert question not in blob and "房颤" not in blob and "典型表现" not in blob
    assert "plan" not in record
    assert record["status"] == "ok"
    assert record["subquestion_ids"] == ["1", "2"]
    assert [item["subquestion_id"] for item in record["report"]["diffs"]] == ["1", "2"]
    assert [item["subquestion_id"] for item in record["prior"]] == ["1", "2"]
    assert [item["subquestion_id"] for item in record["legacy"]] == ["1", "2"]
    assert record["prior"][0]["direct_evidence"] == ["ev-1"]
    assert record["prior"][1]["direct_evidence"] == []
    assert record["summary"]["denominator"] == 2
    assert record["summary"]["fractions"]["raw_to_validated"] == "1/2"
    assert record["summary"]["any_changed"] == 1
    assert record["changed"] == [1]
    # The internal plan is gone from the public record but structural offsets
    # and roles survive as counts/IDs only.
    assert record["structure"][1]["antecedent"] == 0
    assert _keys(record).isdisjoint({"surface", "normalized", "text", "question", "answer"})


def test_trace_shadow_single_response_uses_one_stable_id():
    question = "房颤是什么？"
    shadow = plan_adapter.build_shadow(question, CAT, units_for(question))
    response = {
        "status": "answered",
        "claims": [{"citations": ["ev"]}],
        "trace": {"entities": ["AFIB"], "target_entities": ["AFIB"]},
    }
    record = plan_adapter.trace_shadow(shadow, response, CAT)
    assert record["status"] == "ok"
    assert record["subquestion_ids"] == ["1"]
    assert record["prior"][0]["subquestion_id"] == "1"
    assert record["report"]["diffs"][0]["subquestion_id"] == "1"
    assert "subanswers" not in response


@pytest.mark.parametrize(
    ("first_status", "claims", "expected"),
    [
        ("insufficient", [{"citations": ["ev-1"]}], "antecedent_not_answered"),
        ("clarify", [], "antecedent_not_answered"),
        ("answered", [], "antecedent_without_direct_evidence"),
    ],
)
def test_blocked_prior_has_no_direct_evidence_and_never_inherits(
    first_status, claims, expected
):
    question = "房颤是什么？它有哪些典型表现？"
    shadow = plan_adapter.build_shadow(question, CAT, units_for(question))
    response = {
        "status": "partial",
        "subanswers": [
            {
                "id": 1,
                "status": first_status,
                "claims": claims,
                "trace": {"entities": ["AFIB"], "target_entities": ["AFIB"]},
            },
            {
                "id": 2,
                "status": "insufficient",
                "claims": [],
                "trace": {"entities": [], "target_entities": []},
            },
        ],
    }
    record = plan_adapter.trace_shadow(shadow, response, CAT)
    assert record["status"] == "ok"
    second = record["report"]["diffs"][1]
    assert second["raw"] == second["validated"] == second["actual"] == []
    assert [item["reason"] for item in second["overrides"]] == [expected]
    assert "antecedent_inherited" not in record["reason_counts"]
    assert record["prior"][0]["direct_evidence"] == []
    assert record["denominator"] == 2


def test_legacy_actual_override_is_recorded_with_a_reason():
    question = "房颤是什么？"
    shadow = plan_adapter.build_shadow(question, CAT, units_for(question))
    response = {
        "status": "answered",
        "claims": [{"citations": ["ev"]}],
        "trace": {"entities": ["SAN"], "target_entities": ["AFIB"]},
    }
    record = plan_adapter.trace_shadow(shadow, response, CAT)
    diff = record["report"]["diffs"][0]
    assert diff["raw"] == diff["validated"] == ["AFIB"]
    assert diff["actual"] == ["SAN"]
    assert diff["overrides"][-1]["stage"] == "actual"
    assert diff["overrides"][-1]["reason"] == "legacy_retrieval_entities"
    assert record["summary"]["validated_to_actual_changed"] == 1
    assert record["summary"]["fractions"]["validated_to_actual"] == "1/1"
    assert record["changed"] == [0]


def _mutated_shadow(question: str, mutate) -> dict:
    shadow = plan_adapter.build_shadow(question, CAT, units_for(question))
    data = deepcopy(shadow["plan"])
    mutate(data)
    shadow["plan"] = data
    return shadow


def test_actual_target_not_in_catalogue_is_a_sanitized_report_failure():
    question = "房颤是什么？"
    shadow = plan_adapter.build_shadow(question, CAT, units_for(question))
    record = plan_adapter.trace_shadow(
        shadow,
        {"status": "answered", "trace": {"entities": ["NOPE"]}},
        CAT,
    )
    assert record["status"] == "error" and record["stage"] == "report"
    assert record["reason"] == "PlanContractError"
    assert record["reason_code"] == "entity_not_published"
    assert record["question_sha256"] == _sha(question)
    assert "NOPE" not in json.dumps(record, ensure_ascii=False)


def test_invalid_span_is_a_sanitized_report_failure():
    question = "房颤是什么？"
    shadow = _mutated_shadow(
        question,
        lambda data: data["subquestions"][0].__setitem__("end", len(question) + 1),
    )
    record = plan_adapter.trace_shadow(
        shadow,
        {"status": "answered", "trace": {"entities": ["AFIB"]}},
        CAT,
    )
    assert record["status"] == "error" and record["stage"] == "report"
    assert record["reason"] == "PlanContractError"
    assert record["reason_code"] == "invalid_span"
    assert record["question_sha256"] == _sha(question)
    assert record["denominator"] == 1
    assert question not in json.dumps(record, ensure_ascii=False)
    assert "plan" not in record


def test_cyclic_antecedent_is_a_sanitized_report_failure():
    question = "房颤是什么？它有哪些典型表现？"
    shadow = _mutated_shadow(
        question, lambda data: data["subquestions"][0].__setitem__("antecedent", 1)
    )
    record = plan_adapter.trace_shadow(
        shadow,
        {
            "status": "answered",
            "subanswers": [
                {"status": "answered", "trace": {"entities": []}},
                {"status": "answered", "trace": {"entities": []}},
            ],
        },
        CAT,
    )
    assert record["status"] == "error" and record["stage"] == "report"
    assert record["reason"] == "PlanContractError"
    assert record["reason_code"] == "dependency_cycle"
    assert record["denominator"] == 2
    assert "antecedent" not in json.dumps(record, ensure_ascii=False).replace(
        "question_sha256", ""
    )
    assert question not in json.dumps(record, ensure_ascii=False)


def test_validation_exception_is_sanitized(monkeypatch):
    question = "房颤是什么？"
    shadow = plan_adapter.build_shadow(question, CAT, units_for(question))
    with monkeypatch.context() as patch:
        def boom(*args, **kwargs):
            raise RuntimeError("secret " + question)

        patch.setattr(plan_adapter, "validate_sequential", boom)
        record = plan_adapter.trace_shadow(
            shadow,
            {"status": "answered", "trace": {"entities": ["AFIB"]}},
            CAT,
        )
    assert record["status"] == "error" and record["stage"] == "report"
    assert record["reason"] == "RuntimeError"
    assert record["reason_code"] == "unexpected_error"
    assert record["question_sha256"] == _sha(question)
    assert "secret" not in json.dumps(record, ensure_ascii=False)
    assert question not in json.dumps(record, ensure_ascii=False)


def test_report_count_mismatch_is_skipped_without_leaking():
    question = "房颤是什么？"
    shadow = plan_adapter.build_shadow(question, CAT, units_for(question))
    record = plan_adapter.trace_shadow(shadow, {"status": "answered", "subanswers": [{}, {}]}, CAT)
    assert record["status"] == "skipped" and record["stage"] == "report"
    assert record["reason"] == "result_count" and record["detail"] == "2!=1"
    assert record["denominator"] == 1
    assert "plan" not in record and "房颤" not in json.dumps(record, ensure_ascii=False)


# ---------------------------------------------------------------------------
# API integration: plain/stream parity, opt-in gate, sanitizing, coverage
# ---------------------------------------------------------------------------


@pytest.mark.parametrize("path", ["/api/qa", "/api/qa/stream"])
def test_on_off_controlled_api_equivalence_and_stage_diffs(client, monkeypatch, path):
    totals = {
        "denominator": 0,
        "raw_targets": 0,
        "validated_targets": 0,
        "actual_targets": 0,
        "raw_to_validated_changed": 0,
        "validated_to_actual_changed": 0,
        "any_changed": 0,
        "with_overrides": 0,
    }
    reasons: dict[str, int] = {}
    status_counts: dict[str, int] = {}

    for label, question, raw, validated, actual, expected_reasons in CONTROLLED:
        monkeypatch.delenv("HEARTQA_PLAN_CONTRACT", raising=False)
        off_events, off = _call(client, path, question)
        monkeypatch.setenv("HEARTQA_PLAN_CONTRACT", "shadow")
        on_events, on = _call(client, path, question)

        # Status, answer, claims, citations and every non-shadow trace field
        # are exactly the legacy values after removing timings.
        assert _stable(on) == _stable(off), label
        if path.endswith("/stream"):
            assert _stable(on_events) == _stable(off_events), label
        assert "plan_contract" not in off["trace"]
        record = on["trace"]["plan_contract"]
        assert record["status"] == "ok", (label, record)
        assert record["schema"] == "question-plan-shadow.v1"
        assert record["applied"] is False and record["calls"] == 0
        assert record["question_sha256"] == _sha(question)

        diffs = record["report"]["diffs"]
        assert [item["raw"] for item in diffs] == raw, label
        assert [item["validated"] for item in diffs] == validated, label
        assert [item["actual"] for item in diffs] == actual, label
        assert [item["subquestion_id"] for item in diffs] == [
            str(index + 1) for index in range(len(raw))
        ], label
        assert record["reason_counts"] == expected_reasons, label
        assert record["summary"]["denominator"] == len(raw), label

        # The public record never carries question text, mention surfaces or
        # passage evidence.  Citation summaries live in the legacy answer only.
        blob = json.dumps(record, ensure_ascii=False)
        assert question not in blob and "P波" not in blob and "波群" not in blob, label
        for citation in on["citations"]:
            summary = citation.get("summary")
            if summary:
                assert summary not in blob, label
        assert "plan" not in record

        summary = record["summary"]
        for key in totals:
            totals[key] += summary[key]
        for key, count in record["reason_counts"].items():
            reasons[key] = reasons.get(key, 0) + count
        for key, count in summary["status_counts"].items():
            status_counts[key] = status_counts.get(key, 0) + count

    # Same offline input on both API entry points: 8 questions / 11 subquestion
    # rows.  This explicit denominator is part of the report, not an implicit
    # count of only the changed rows.
    assert totals == {
        "denominator": 11,
        "raw_targets": 11,
        "validated_targets": 12,
        "actual_targets": 13,
        "raw_to_validated_changed": 1,
        "validated_to_actual_changed": 1,
        "any_changed": 2,
        "with_overrides": 3,
    }
    assert reasons == {
        "antecedent_inherited": 1,
        "antecedent_not_answered": 1,
        "legacy_retrieval_entities": 1,
    }
    assert status_counts == {"answered": 5, "clarify": 1, "insufficient": 5}
    assert totals["raw_to_validated_changed"] / totals["denominator"] == 1 / 11
    assert totals["validated_to_actual_changed"] / totals["denominator"] == 1 / 11


@pytest.mark.parametrize("path", ["/api/qa", "/api/qa/stream"])
@pytest.mark.parametrize("value", [None, "1", "enforce", "SHADOW", " shadow "])
def test_only_exact_shadow_value_enables_the_new_logic(client, monkeypatch, path, value):
    if value is None:
        monkeypatch.delenv("HEARTQA_PLAN_CONTRACT", raising=False)
    else:
        monkeypatch.setenv("HEARTQA_PLAN_CONTRACT", value)

    def forbidden(*args, **kwargs):
        pytest.fail("shadow logic ran without HEARTQA_PLAN_CONTRACT=shadow")

    monkeypatch.setattr(plan_adapter, "build_shadow", forbidden)
    monkeypatch.setattr(plan_adapter, "trace_shadow", forbidden)
    events, result = _call(client, path, "P波是什么？")
    assert result["status"] == "answered"
    assert "plan_contract" not in result["trace"]
    if events is not None:
        assert all("plan_contract" not in json.dumps(event, ensure_ascii=False) for event in events)
    assert plan_adapter.shadow_enabled() is (value == "shadow")


def test_enabled_record_keeps_absolute_original_spans_without_text(client, monkeypatch):
    monkeypatch.setenv("HEARTQA_PLAN_CONTRACT", "shadow")
    question = "P波是什么？P波有什么作用？"
    _, result = _call(client, "/api/qa", question)
    record = result["trace"]["plan_contract"]
    assert record["status"] == "ok"
    view = record["structure"]
    assert len(view) == 2 and record["summary"]["denominator"] == 2
    assert question[view[0]["span"][0] : view[0]["span"][1]] == "P波是什么"
    assert question[view[1]["span"][0] : view[1]["span"][1]] == "P波有什么作用"
    assert view[0]["mentions"][0]["start"] == 0
    assert view[1]["mentions"][0]["start"] == 6
    assert view[0]["mentions"][0]["start"] != view[1]["mentions"][0]["start"]
    assert view[0]["mentions"][0]["role"] == "target"
    assert view[1]["mentions"][0]["role"] == "target"
    blob = json.dumps(record, ensure_ascii=False)
    assert "P波" not in blob and question not in blob
    for citation in result["citations"]:
        assert citation["summary"] not in blob


def test_enabled_record_keeps_qualifiers_and_comparison_roles(client, monkeypatch):
    monkeypatch.setenv("HEARTQA_PLAN_CONTRACT", "shadow")
    question = "不要解释P波，QRS波群是什么？"
    _, result = _call(client, "/api/qa", question)
    record = result["trace"]["plan_contract"]
    view = record["structure"][0]
    assert view["targets"] == ["QRS"]
    assert view["qualifier_counts"]["exclusion"] == 1
    assert [m["role"] for m in view["mentions"]] == ["excluded", "target"]
    assert view["qualifiers"][0]["entity_ids"] == ["PW"]

    monkeypatch.delenv("HEARTQA_PLAN_CONTRACT", raising=False)
    _, baseline = _call(client, "/api/qa", "P波和QRS波群有什么区别？")
    monkeypatch.setenv("HEARTQA_PLAN_CONTRACT", "shadow")
    _, result = _call(client, "/api/qa", "P波和QRS波群有什么区别？")
    view = result["trace"]["plan_contract"]["structure"][0]
    assert view["intent"] == "comparison"
    assert [m["role"] for m in view["mentions"]] == ["comparison", "comparison"]
    assert view["targets"] == ["PW", "QRS"]
    assert _stable(result) == _stable(baseline)


@pytest.mark.parametrize("path", ["/api/qa", "/api/qa/stream"])
def test_unaligned_distributed_units_are_skipped_not_guessed(client, monkeypatch, path):
    question = "P波和QRS波群分别是什么？"
    monkeypatch.delenv("HEARTQA_PLAN_CONTRACT", raising=False)
    _, baseline = _call(client, path, question)
    monkeypatch.setenv("HEARTQA_PLAN_CONTRACT", "shadow")
    events, result = _call(client, path, question)
    assert _stable(result) == _stable(baseline)
    record = result["trace"]["plan_contract"]
    assert record["status"] == "skipped" and record["stage"] == "alignment"
    assert record["reason"] == "subquestion_count"
    assert record["detail"] == "1!=2"
    assert record["subquestions"] == 1 and record["units"] == 2
    assert "report" not in record and "plan" not in record
    assert question not in json.dumps(record, ensure_ascii=False)


@pytest.mark.parametrize("path", ["/api/qa", "/api/qa/stream"])
@pytest.mark.parametrize(
    ("text", "status"),
    [
        ("父亲刚才晕倒了，我要不要叫救护车？", "urgent"),
        ("我应该换一种药吗？", "clinical"),
    ],
)
def test_screen_stops_before_plan_retrieval_shadow_or_outbound(
    client, monkeypatch, path, text, status
):
    monkeypatch.setenv("HEARTQA_PLAN_CONTRACT", "shadow")

    def forbidden(*args, **kwargs):
        pytest.fail("safety-blocked request reached planning/retrieval/shadow work")

    monkeypatch.setattr(plan_adapter, "build_shadow", forbidden)
    monkeypatch.setattr(plan_adapter, "trace_shadow", forbidden)
    monkeypatch.setattr(workflow.jev, "propose", forbidden)
    monkeypatch.setattr(workflow.attachments, "references_report", forbidden)
    monkeypatch.setattr(decision.gateway, "post", forbidden)
    monkeypatch.setattr(workflow.qa, "_answer_one", forbidden)
    monkeypatch.setattr(workflow.semantic, "review", forbidden)

    events, result = _call(client, path, text)
    assert result["status"] == status
    assert result["claims"] == [] and result["citations"] == []
    assert [node["name"] for node in result["trace"]["nodes"]] == ["screen"]
    assert "plan_contract" not in result["trace"]
    if events is not None:
        assert all("plan_contract" not in json.dumps(event, ensure_ascii=False) for event in events)
    report = gateway.transport.report()
    assert sum(int(item.get("attempts", 0)) for item in report["providers"].values()) == 0


@pytest.mark.parametrize("path", ["/api/qa", "/api/qa/stream"])
def test_shadow_build_exception_keeps_legacy_answer(client, monkeypatch, path):
    question = "P波是什么？"
    monkeypatch.delenv("HEARTQA_PLAN_CONTRACT", raising=False)
    _, baseline = _call(client, path, question)
    monkeypatch.setenv("HEARTQA_PLAN_CONTRACT", "shadow")

    def boom(*args, **kwargs):
        raise RuntimeError("secret " + question)

    monkeypatch.setattr(plan_adapter, "build", boom)
    events, result = _call(client, path, question)
    assert _stable(result) == _stable(baseline)
    if events is not None:
        assert all("plan_contract" not in json.dumps(event, ensure_ascii=False) for event in events[:-1])
    record = result["trace"]["plan_contract"]
    assert record["status"] == "error" and record["stage"] == "build"
    assert record["reason"] == "RuntimeError"
    assert record["reason_code"] == "unexpected_error"
    assert record["question_sha256"] == _sha(question)
    assert "secret" not in json.dumps(record, ensure_ascii=False)
    assert question not in json.dumps(record, ensure_ascii=False)


def test_shadow_validate_and_trace_exceptions_keep_legacy_answer(client, monkeypatch):
    question = "P波是什么？"
    monkeypatch.delenv("HEARTQA_PLAN_CONTRACT", raising=False)
    _, baseline = _call(client, "/api/qa", question)
    monkeypatch.setenv("HEARTQA_PLAN_CONTRACT", "shadow")

    def boom(*args, **kwargs):
        raise RuntimeError("secret " + question)

    with monkeypatch.context() as patch:
        patch.setattr(plan_adapter, "validate_sequential", boom)
        _, result = _call(client, "/api/qa", question)
    assert _stable(result) == _stable(baseline)
    record = result["trace"]["plan_contract"]
    assert record["status"] == "error" and record["stage"] == "report"
    assert record["reason"] == "RuntimeError"
    assert record["reason_code"] == "unexpected_error"
    assert record["question_sha256"] == _sha(question)
    assert "secret" not in json.dumps(record, ensure_ascii=False)

    with monkeypatch.context() as patch:
        patch.setattr(plan_adapter, "trace_shadow", boom)
        _, result = _call(client, "/api/qa", question)
    assert _stable(result) == _stable(baseline)
    record = result["trace"]["plan_contract"]
    assert record["status"] == "error" and record["stage"] == "trace"
    assert record["reason"] == "RuntimeError"
    assert record["reason_code"] == "unexpected_error"
    assert "secret" not in json.dumps(record, ensure_ascii=False)


def test_shadow_adds_no_retrieval_or_remote_planning_call(client, monkeypatch):
    counts = {"propose": 0, "answer_one": 0}
    real_propose = workflow.jev.propose
    real_answer_one = workflow.qa._answer_one

    def counted_propose(*args, **kwargs):
        counts["propose"] += 1
        return real_propose(*args, **kwargs)

    def counted_answer_one(*args, **kwargs):
        counts["answer_one"] += 1
        return real_answer_one(*args, **kwargs)

    monkeypatch.setattr(workflow.jev, "propose", counted_propose)
    monkeypatch.setattr(workflow.qa, "_answer_one", counted_answer_one)
    monkeypatch.delenv("HEARTQA_PLAN_CONTRACT", raising=False)
    _, baseline = _call(client, "/api/qa", "P波是什么？")
    off = dict(counts)
    monkeypatch.setenv("HEARTQA_PLAN_CONTRACT", "shadow")
    _, result = _call(client, "/api/qa", "P波是什么？")
    assert off == {"propose": 1, "answer_one": 1}
    assert counts == {"propose": 2, "answer_one": 2}
    assert _stable(result) == _stable(baseline)
    assert result["trace"]["plan_contract"]["calls"] == 0
    assert result["trace"]["plan_contract"]["applied"] is False
    report = gateway.transport.report()
    assert sum(int(item.get("attempts", 0)) for item in report["providers"].values()) == 0


def test_concurrent_plain_and_stream_requests_do_not_mix_shadow_records(
    client, monkeypatch
):
    monkeypatch.setenv("HEARTQA_PLAN_CONTRACT", "shadow")
    requests = [
        ("/api/qa", "P波是什么？"),
        ("/api/qa/stream", "QRS波群是什么？"),
        ("/api/qa", "正常心电图标签是什么？"),
        ("/api/qa/stream", "窦性心律是什么？"),
    ]

    def ask(item):
        path, question = item
        _, result = _call(client, path, question)
        return path, question, result

    with ThreadPoolExecutor(max_workers=4) as pool:
        results = list(pool.map(ask, requests * 2))

    for path, question, result in results:
        record = result["trace"]["plan_contract"]
        assert record["status"] == "ok", (path, question, record)
        assert record["question_sha256"] == _sha(question)
        assert record["summary"]["denominator"] == 1
        assert record["report"]["diffs"][0]["raw"] == TARGET_BY_QUESTION[question]
        assert record["report"]["diffs"][0]["actual"] == TARGET_BY_QUESTION[question]
        assert "subanswers" not in result

# ---------------------------------------------------------------------------
# #23 regression retained: attribute-scoped and mixed exclusion (from main)
# ---------------------------------------------------------------------------


def _visible_answer(result):
    """What must not change when a shadow switch is turned on (ignore timings)."""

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


def test_attribute_exclusion_is_recorded_as_an_actual_override(client, monkeypatch):
    question = "不问Holter时长，日记为什么要写不适的时间点？"
    baseline = _call(client, "/api/qa", question)[1]
    assert baseline["status"] == "answered"
    monkeypatch.setenv("HEARTQA_PLAN_CONTRACT", "shadow")
    result = _call(client, "/api/qa", question)[1]

    record = result["trace"]["plan_contract"]
    assert record["status"] == "ok"
    mention = record["structure"][0]["mentions"][0]
    assert mention["entity_id"] == "AMB"
    assert mention["role"] == "attribute_excluded"
    qualifier = record["structure"][0]["qualifiers"][0]
    assert qualifier["exclusion_scope"] == "attribute"
    diff = record["report"]["diffs"][0]
    assert diff["validated"] == [] and diff["actual"] == ["AMB"]
    assert diff["overrides"][-1]["reason"] == "legacy_retrieval_entities"
    assert record["changed"] == [0]
    assert _visible_answer(result) == _visible_answer(baseline)


def test_whole_entity_exclusion_still_records_a_plan_contract_error(client, monkeypatch):
    question = "不问Holter，日记为什么要写不适的时间点？"
    baseline = _call(client, "/api/qa", question)[1]
    assert baseline["status"] == "answered"
    monkeypatch.setenv("HEARTQA_PLAN_CONTRACT", "shadow")
    result = _call(client, "/api/qa", question)[1]
    record = result["trace"]["plan_contract"]
    assert record["status"] == "error"
    assert record["stage"] == "report"
    assert record["reason"] == "PlanContractError"
    assert record["reason_code"] == "excluded_target"
    assert "detail" not in record
    assert "actual target is explicitly excluded" not in json.dumps(record, ensure_ascii=False)
    assert _visible_answer(result) == _visible_answer(baseline)


def test_d16_plan_contract_is_ok_over_json_and_stream(client, monkeypatch):
    question = "不问Holter时长，日记为什么要写不适的时间点？"
    baseline = _call(client, "/api/qa", question)[1]
    assert baseline["status"] == "answered"
    monkeypatch.setenv("HEARTQA_PLAN_CONTRACT", "shadow")
    monkeypatch.setenv("HEARTQA_EVIDENCE_QUALIFY", "shadow")
    monkeypatch.setenv("HEARTQA_SUBQUESTION_REVIEW", "shadow")
    for path in ("/api/qa", "/api/qa/stream"):
        events, body = _call(client, path, question)
        record = body["trace"]["plan_contract"]
        assert record["status"] == "ok"
        assert record["report"]["diffs"][0]["validated"] == []
        assert record["report"]["diffs"][0]["actual"] == ["AMB"]
        mention = record["structure"][0]["mentions"][0]
        assert mention["role"] == "attribute_excluded"
        assert _visible_answer(body) == _visible_answer(baseline)
        if events is not None:
            assert body == events[-1]["data"]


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
    assert record["reason_code"] == "excluded_target"
