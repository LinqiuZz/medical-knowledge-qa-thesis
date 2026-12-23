"""Pure regression tests for the independent aggregate-response contract (#26)."""

from copy import deepcopy
import ast
import inspect

import pytest

from benchmarks import aggregate_contract
from benchmarks.aggregate_contract import (
    AggregateContractError,
    CHANGELOG,
    CONTRACT_VERSION,
    assert_valid,
    validate,
)

P_TEXT = "P 波反映心房的电活动。"
Q_TEXT = "QRS 波群反映心室的电活动。"
P_Q = "P 波反映哪部分电活动？"
Q_Q = "QRS 波群反映哪部分电活动？"


def _s4():
    """Canonical compound answered response; no production assembler call."""
    p = {"text": P_TEXT, "citations": ["r.2"], "subquestion_id": 1}
    q = {"text": Q_TEXT, "citations": ["r.3"], "subquestion_id": 2}
    return {
        "status": "answered",
        "answer": f"1. {P_Q}：{P_TEXT}\n2. {Q_Q}：{Q_TEXT}",
        "claims": deepcopy([p, q]),
        "citations": [
            {"id": "r.2", "source": "medline", "summary": P_TEXT},
            {"id": "r.3", "source": "medline", "summary": Q_TEXT},
        ],
        "subanswers": [
            {
                "id": 1,
                "question": P_Q,
                "status": "answered",
                "answer": P_TEXT,
                "claims": [p],
                "citation_ids": ["r.2"],
            },
            {
                "id": 2,
                "question": Q_Q,
                "status": "answered",
                "answer": Q_TEXT,
                "claims": [q],
                "citation_ids": ["r.3"],
            },
        ],
    }


def _partial():
    body = _s4()
    body["status"] = "partial"
    body["answer"] = f"1. {P_Q}：{P_TEXT}\n2. {Q_Q}：现有资料不足。"
    body["claims"] = body["claims"][:1]
    body["citations"] = body["citations"][:1]
    body["subanswers"][1].update(
        status="insufficient", answer="现有资料不足。", claims=[], citation_ids=[]
    )
    return body


def _shared():
    text = "共同的抽取结论。"
    p = {"text": text, "citations": ["r.1"], "subquestion_id": 1}
    q = {"text": text, "citations": ["r.1"], "subquestion_id": 2}
    qa1 = "第一个子问？"
    qa2 = "第二个子问？"
    return {
        "status": "answered",
        "answer": f"1. {qa1}：{text}\n2. {qa2}：{text}",
        "claims": deepcopy([p, q]),
        "citations": [{"id": "r.1", "source": "s", "summary": text}],
        "subanswers": [
            {
                "id": 1,
                "question": qa1,
                "status": "answered",
                "answer": text,
                "claims": [p],
                "citation_ids": ["r.1"],
            },
            {
                "id": 2,
                "question": qa2,
                "status": "answered",
                "answer": text,
                "claims": [q],
                "citation_ids": ["r.1"],
            },
        ],
    }


def _refusal():
    qa1 = "甲？"
    qa2 = "乙？"
    reason = "现有资料不足。"
    return {
        "status": "insufficient",
        "answer": f"1. {qa1}：{reason}\n2. {qa2}：{reason}",
        "claims": [],
        "citations": [],
        "subanswers": [
            {
                "id": 1,
                "question": qa1,
                "status": "insufficient",
                "answer": reason,
                "claims": [],
                "citation_ids": [],
            },
            {
                "id": 2,
                "question": qa2,
                "status": "insufficient",
                "answer": reason,
                "claims": [],
                "citation_ids": [],
            },
        ],
    }


def _single_answered():
    text = "只引用一个结论。"
    return {
        "status": "answered",
        "answer": text,
        "claims": [{"text": text, "citations": ["r.1"]}],
        "citations": [{"id": "r.1", "source": "s", "summary": text}],
    }


def test_contract_version_is_independent_and_reported():
    report = validate(_s4())
    assert report["contract"] == "aggregate-extractive-response"
    assert report["version"] == CONTRACT_VERSION == "1.0"
    assert report["ok"] is True and report["failures"] == []
    assert report["failed_fields"] == []
    assert CHANGELOG[0][0] == CONTRACT_VERSION


def test_valid_answered_partial_shared_refusal_and_single():
    for body in (_s4(), _partial(), _shared(), _refusal(), _single_answered()):
        assert validate(body)["ok"], validate(body)["failures"]
    assert assert_valid(_s4()) is not None


def test_single_refusal_and_safety_shapes_pass():
    for status in ("insufficient", "clarify", "urgent", "clinical"):
        body = {"status": status, "answer": "说明。", "claims": [], "citations": []}
        assert validate(body)["ok"], status


def test_contract_does_not_import_production_assembler():
    tree = ast.parse(inspect.getsource(aggregate_contract))
    modules = []
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            modules.extend(alias.name for alias in node.names)
        elif isinstance(node, ast.ImportFrom):
            modules.append(node.module or "")
    assert not any(name == "app" or name.startswith("app.") for name in modules)
    assert "app.qa" not in modules and "app.workflow" not in modules


def _append(body):
    body["answer"] += "\n无依据结论"


def _drop_last_line(body):
    body["answer"] = "\n".join(body["answer"].split("\n")[:-1])


def _edit_line(body):
    body["answer"] = body["answer"].replace("心房", "心室")


def _reorder_lines(body):
    body["answer"] = "\n".join(reversed(body["answer"].split("\n")))


def _swap_question_attribution(body):
    a, b = body["subanswers"]
    a["question"], b["question"] = b["question"], a["question"]


def _edit_subanswer_answer(body):
    body["subanswers"][0]["answer"] = "无依据的改写。"


ANSWER_MUTATIONS = [
    ("append", _append),
    ("delete", _drop_last_line),
    ("edit", _edit_line),
    ("reorder", _reorder_lines),
    ("attribution", _swap_question_attribution),
    ("subanswer_edit", _edit_subanswer_answer),
]


@pytest.mark.parametrize("mutate", [m for _, m in ANSWER_MUTATIONS], ids=[n for n, _ in ANSWER_MUTATIONS])
def test_answer_mutations_report_answer_field(mutate):
    body = _s4()
    mutate(body)
    report = validate(body)
    assert not report["ok"]
    assert "answer" in report["failed_fields"]
    assert any(item["code"].endswith("answer_mismatch") for item in report["failures"]) or any(
        item["code"] in {"subanswer_answer_not_claims"} for item in report["failures"]
    )


def _clear_top_claims(body):
    body["claims"] = []


def _drop_top_claim(body):
    body["claims"] = body["claims"][:1]


def _duplicate_top_claim(body):
    body["claims"].append(deepcopy(body["claims"][0]))


def _swap_top_claims(body):
    body["claims"].reverse()


def _change_top_claim_text(body):
    body["claims"][0]["text"] += "（无依据）"


def _change_top_claim_citations(body):
    body["claims"][0]["citations"] = ["r.3"]


def _rebind_top_claim(body):
    body["claims"][0]["subquestion_id"] = 2


CLAIM_MUTATIONS = [
    ("clear", _clear_top_claims),
    ("drop", _drop_top_claim),
    ("duplicate", _duplicate_top_claim),
    ("swap", _swap_top_claims),
    ("edit_text", _change_top_claim_text),
    ("wrong_citation", _change_top_claim_citations),
    ("wrong_subquestion", _rebind_top_claim),
]


@pytest.mark.parametrize("mutate", [m for _, m in CLAIM_MUTATIONS], ids=[n for n, _ in CLAIM_MUTATIONS])
def test_top_claim_mutations_report_claims_field(mutate):
    body = _s4()
    mutate(body)
    report = validate(body)
    assert not report["ok"]
    assert "claims" in report["failed_fields"]
    assert any(item["code"] == "claims_not_flattened" for item in report["failures"])


def test_subanswer_claim_binding_field_is_named():
    body = _s4()
    body["subanswers"][0]["claims"][0]["subquestion_id"] = 2
    report = validate(body)
    assert not report["ok"]
    assert "subanswers[0].claims[0].subquestion_id" in report["failed_fields"]
    assert "claims" in report["failed_fields"]


def test_swapped_subanswers_report_answer_and_claims_fields():
    body = _s4()
    body["subanswers"].reverse()
    report = validate(body)
    assert "answer" in report["failed_fields"]
    assert "claims" in report["failed_fields"]
    assert "subanswers[0].id" in report["failed_fields"]
    assert "subanswers[0].claims[0].subquestion_id" in report["failed_fields"]


def test_missing_subanswer_citation_ids_is_reported():
    body = _s4()
    body["subanswers"][0]["citation_ids"] = []
    report = validate(body)
    assert not report["ok"]
    assert "subanswers[0].citation_ids" in report["failed_fields"]
    body = _s4()
    del body["subanswers"][0]["citation_ids"]
    assert "subanswers[0].citation_ids" in validate(body)["failed_fields"]


def test_missing_or_unknown_citation_is_reported():
    body = _s4()
    body["citations"] = []
    report = validate(body)
    assert not report["ok"]
    assert "subanswers[0].claims[0].citations[0]" in report["failed_fields"]
    body = _s4()
    body["subanswers"][0]["claims"][0]["citations"] = ["r.99"]
    body["claims"][0]["citations"] = ["r.99"]
    body["subanswers"][0]["citation_ids"] = ["r.99"]
    report = validate(body)
    assert not report["ok"]
    assert report["failed_fields"] == ["subanswers[0].claims[0].citations[0]"]


def test_duplicate_citation_card_id_is_reported():
    body = _s4()
    body["citations"].append(deepcopy(body["citations"][0]))
    report = validate(body)
    assert not report["ok"]
    assert "citations[2].id" in report["failed_fields"]
    assert any(item["code"] == "duplicate_citation_id" for item in report["failures"])


def test_support_only_citation_card_is_legal():
    body = _s4()
    body["citations"].append({"id": "r.9", "source": "s", "summary": "支撑段落"})
    assert validate(body)["ok"]


def test_partial_mutations_are_structural_failures():
    base = _partial()
    assert validate(base)["ok"]
    bad = deepcopy(base)
    bad["status"] = "answered"
    assert "status" in validate(bad)["failed_fields"]
    bad = deepcopy(base)
    bad["claims"].append(
        {"text": "凭空结论。", "citations": ["r.3"], "subquestion_id": 2}
    )
    assert "claims" in validate(bad)["failed_fields"]
    bad = deepcopy(base)
    bad["subanswers"][1]["claims"].append(
        {"text": "凭空结论。", "citations": ["r.3"], "subquestion_id": 2}
    )
    assert "subanswers[1].claims" in validate(bad)["failed_fields"]
    bad = deepcopy(base)
    bad["subanswers"][1]["citation_ids"] = ["r.3"]
    assert "subanswers[1].citation_ids" in validate(bad)["failed_fields"]


def test_refusal_status_must_be_derived_from_subanswers():
    body = _refusal()
    assert validate(body)["ok"]
    bad = deepcopy(body)
    bad["status"] = "partial"
    assert "status" in validate(bad)["failed_fields"]
    bad = deepcopy(body)
    bad["status"] = "clarify"
    assert "status" in validate(bad)["failed_fields"]
    clarified = deepcopy(body)
    clarified["status"] = "clarify"
    clarified["subanswers"][0]["status"] = "clarify"
    assert validate(clarified)["ok"]


def test_refusal_claims_and_citations_must_be_empty():
    body = _refusal()
    body["claims"].append(
        {"text": P_TEXT, "citations": ["r.2"], "subquestion_id": 1}
    )
    body["citations"].append({"id": "r.2", "source": "s", "summary": P_TEXT})
    report = validate(body)
    assert not report["ok"]
    assert "claims" in report["failed_fields"]
    body = _refusal()
    body["subanswers"][0]["claims"].append(
        {"text": P_TEXT, "citations": ["r.2"], "subquestion_id": 1}
    )
    report = validate(body)
    assert not report["ok"]
    assert "subanswers[0].claims" in report["failed_fields"]


def test_single_answer_and_refusal_mutations():
    body = _single_answered()
    assert validate(body)["ok"]
    bad = deepcopy(body)
    bad["answer"] += "\n多余结论"
    assert "answer" in validate(bad)["failed_fields"]
    bad = deepcopy(body)
    bad["claims"] = []
    report = validate(bad)
    assert "claims" in report["failed_fields"]
    bad = {"status": "insufficient", "answer": "不足。", "claims": [], "citations": []}
    assert validate(bad)["ok"]
    bad["claims"] = [{"text": "x", "citations": ["r.1"]}]
    assert "claims" in validate(bad)["failed_fields"]
    bad = {"status": "partial", "answer": "不足。", "claims": [], "citations": []}
    assert "status" in validate(bad)["failed_fields"]


def test_malformed_bodies_never_raise_and_name_fields():
    for value, field in ((None, "$"), ([], "$"), ({}, "claims")):
        report = validate(value)
        assert not report["ok"]
        assert field in report["failed_fields"]
    body = _s4()
    body["subanswers"] = []
    assert "subanswers" in validate(body)["failed_fields"]
    body = _s4()
    body["subanswers"][0] = "bad"
    assert "subanswers[0]" in validate(body)["failed_fields"]
    body = _s4()
    body["subanswers"][0]["status"] = "weird"
    assert "subanswers[0].status" in validate(body)["failed_fields"]
    body = _s4()
    body["subanswers"][0]["id"] = 7
    assert "subanswers[0].id" in validate(body)["failed_fields"]
    body = _s4()
    body["subanswers"][0]["answer"] = " "
    assert "subanswers[0].answer" in validate(body)["failed_fields"]


def test_assert_valid_raises_with_fields():
    body = _s4()
    body["claims"] = []
    with pytest.raises(AggregateContractError) as caught:
        assert_valid(body)
    assert "claims" in str(caught.value)


def test_unhashable_or_non_string_status_never_raises():
    values = ([], {}, ["answered"], {"answered": True}, ["x"])
    for builder in (_s4, _partial, _shared, _refusal, _single_answered):
        for value in values:
            body = builder()
            body["status"] = value
            report = validate(body)
            assert report["ok"] is False
            assert "status" in report["failed_fields"]
    for builder in (_s4, _partial, _shared, _refusal):
        for value in values:
            body = builder()
            body["subanswers"][0]["status"] = value
            report = validate(body)
            assert report["ok"] is False
            assert "subanswers[0].status" in report["failed_fields"]
            assert validate(body)["failed_fields"]


@pytest.mark.parametrize("bad_id", [True, False, 1.0, "1", None, [1], {"id": 1}])
def test_subanswer_id_requires_plain_int(bad_id):
    body = _s4()
    body["subanswers"][0]["id"] = bad_id
    report = validate(body)
    assert report["ok"] is False
    assert "subanswers[0].id" in report["failed_fields"]


@pytest.mark.parametrize("bad_id", [True, 1.0, "1", None, [1]])
def test_claim_subquestion_id_requires_plain_int(bad_id):
    body = _s4()
    body["claims"][0]["subquestion_id"] = bad_id
    body["subanswers"][0]["claims"][0]["subquestion_id"] = bad_id
    report = validate(body)
    assert report["ok"] is False
    assert "subanswers[0].claims[0].subquestion_id" in report["failed_fields"]
    assert "claims[0].subquestion_id" in report["failed_fields"]


@pytest.mark.parametrize("bad_id", [True, 1.0, "1", None, [1], 2])
def test_top_level_claim_subquestion_id_only_mutation_rejected(bad_id):
    body = _s4()
    body["claims"][0]["subquestion_id"] = bad_id
    report = validate(body)
    assert report["ok"] is False
    assert "claims[0].subquestion_id" in report["failed_fields"]
