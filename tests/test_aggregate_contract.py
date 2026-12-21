import ast
from copy import deepcopy
from pathlib import Path

import pytest

from benchmarks import aggregate_contract as contract


def card(pid, summary, source="demo"):
    return {
        "id": pid,
        "source": source,
        "summary": summary,
        "title": "公开教学卡",
        "revision": pid.rsplit(".", 1)[0],
    }


def answered_part(number, question, summary, pid):
    return {
        "id": number,
        "question": question,
        "status": "answered",
        "answer": summary,
        "claims": [
            {
                "text": summary,
                "citations": [pid],
                "subquestion_id": number,
            }
        ],
        "citation_ids": [pid],
        "trace": {"selected": "rag", "generator": "extract"},
    }


def gap_part(number, question, message, status="insufficient"):
    return {
        "id": number,
        "question": question,
        "status": status,
        "answer": message,
        "claims": [],
        "citation_ids": [],
        "trace": {"selected": "rag", "generator": "none"},
    }


def aggregate(parts, cards, status):
    return {
        "status": status,
        "answer": "\n".join(
            f"{number}. {part['question']}：{part['answer']}"
            for number, part in enumerate(parts, 1)
        ),
        "claims": [deepcopy(claim) for part in parts for claim in part["claims"]],
        "citations": cards,
        "subanswers": parts,
        "trace": {"selected": "rag", "generator": "extract"},
    }


def s4_response():
    """Public frozen S4 shape: two answered subquestions, one source each."""
    question_one = "P 波反映的是哪部分的电活动"
    question_two = "QRS 波群又反映哪部分的电活动"
    text_one = "P 波是心电图波形的一部分，反映心房的电活动。"
    text_two = "QRS 波群是心电图波形的一部分，反映心室的电活动。"
    cards = [
        card("medline.2", text_one, "medline"),
        card("medline.3", text_two, "medline"),
    ]
    parts = [
        answered_part(1, question_one, text_one, "medline.2"),
        answered_part(2, question_two, text_two, "medline.3"),
    ]
    return aggregate(parts, cards, "answered")


def partial_response():
    """Public M1/HM1 shape: one answered subquestion plus one evidence gap."""
    text = "在 PTB-XL 标注字典中，SR 表示窦性心律。"
    cards = [card("ptbxl.2", text, "ptbxl")]
    parts = [
        answered_part(1, "在标注中 SR 表示什么", text, "ptbxl.2"),
        gap_part(2, "请介绍 Holter 设备的存储容量", "已发布资料缺少该属性的直接依据。"),
    ]
    return aggregate(parts, cards, "partial")


def shared_citation_response():
    text = "Holter 是动态心电图检查的常用名称。"
    cards = [card("xmu.1", text, "xmu")]
    parts = [
        answered_part(1, "Holter 指的是什么", text, "xmu.1"),
        answered_part(2, "Holter 的常用名称是什么", text, "xmu.1"),
    ]
    return aggregate(parts, cards, "answered")


def single_answered_response():
    text = "Holter 是动态心电图检查的常用名称。"
    return {
        "status": "answered",
        "answer": text,
        "claims": [{"text": text, "citations": ["xmu.1"]}],
        "citations": [card("xmu.1", text, "xmu")],
        "trace": {"selected": "rag", "generator": "extract"},
    }


def refusal_response(status):
    messages = {
        "urgent": "如果你或身边的人正在发生紧急情况，请立即联系当地急救服务。",
        "clinical": "个人诊断或用药需要由医生结合病史和检查评估。可以查询报告中术语的一般含义。",
        "insufficient": "当前科普资料不提供当地收费或报销依据。",
        "clarify": "请补充具体的检查或术语名称。",
    }
    return {
        "status": status,
        "answer": messages[status],
        "claims": [],
        "citations": [],
        "trace": {"selected": None, "generator": "none"},
    }


def test_schema_and_version_are_traceable():
    assert contract.SCHEMA == "aggregate-extractive-response"
    assert contract.VERSION == "1.0"
    assert contract.CONTRACT_VERSION == "aggregate-extractive-response/1.0"
    result = contract.validate(s4_response())
    assert result["ok"] is True
    assert result["schema"] == contract.SCHEMA
    assert result["version"] == contract.VERSION
    assert result["contract_version"] == contract.CONTRACT_VERSION
    assert result["failures"] == [] and result["failed_fields"] == []


def test_module_has_no_app_dependency_and_validates_only_the_body():
    source = Path(contract.__file__).read_text(encoding="utf-8")
    tree = ast.parse(source)
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            names = [alias.name for alias in node.names]
        elif isinstance(node, ast.ImportFrom):
            names = [node.module or ""]
        else:
            continue
        assert all(not name.startswith("app") for name in names), names
    body = s4_response()
    before = deepcopy(body)
    assert contract.validate(body)["ok"] is True
    assert body == before


@pytest.mark.parametrize("body", [s4_response(), partial_response(), shared_citation_response(), single_answered_response()])
def test_legal_answer_shapes_pass(body):
    assert contract.validate(body)["ok"] is True
    assert contract.assert_valid(body)["ok"] is True


@pytest.mark.parametrize("status", ["urgent", "clinical", "insufficient", "clarify"])
def test_legal_refusal_and_safety_states_pass(status):
    assert contract.validate(refusal_response(status))["ok"] is True


def test_legal_compound_clarify_state_passes():
    parts = [
        gap_part(1, "这个英文标签的含义是什么", "请补充具体的术语。", "clarify"),
        gap_part(2, "规格是多少", "当前已发布资料未覆盖足以回答这个问题的证据。"),
    ]
    body = aggregate(parts, [], "clarify")
    assert contract.validate(body)["ok"] is True


def test_missing_fields_never_raise_on_malformed_input():
    samples = [
        None,
        [],
        "not a response",
        42,
        {},
        {"subanswers": None},
        {"subanswers": []},
        {
            "status": "answered",
            "answer": "x",
            "claims": [None],
            "citations": [],
        },
        {
            "status": "answered",
            "answer": 5,
            "claims": [],
            "citations": {},
        },
        {
            "status": "answered",
            "answer": "x",
            "claims": [],
            "citations": [],
            "subanswers": [None],
        },
        {
            "status": "answered",
            "answer": "x",
            "claims": [
                {
                    "text": "x",
                    "citations": ["a"],
                    "subquestion_id": [],
                }
            ],
            "citations": [{"id": "a"}],
        },
    ]
    for malformed in samples:
        result = contract.validate(malformed)
        assert result["ok"] is False
        assert result["failed_fields"]
        with pytest.raises(contract.AggregateContractError):
            contract.assert_valid(malformed)


MUTATIONS = {
    "append_answer_line": "answer",
    "delete_answer_line": "answer",
    "rewrite_answer": "answer",
    "reorder_answer_lines": "answer",
    "clear_top_claims": "claims",
    "duplicate_top_claim": "claims",
    "delete_top_claim": "claims",
    "rewrite_top_claim": "claims",
    "clear_subanswer_claims": "subanswers[0].claims",
    "misbind_subquestion_id": "subanswers[0].claims[0].subquestion_id",
    "swap_subanswer_claims": "subanswers[0].claims[0].subquestion_id",
    "reorder_subanswers": "subanswers[0].id",
    "delete_citation_card": "citations",
    "add_uncited_citation_card": "citations",
    "clear_citations": "citations",
    "rewrite_subanswer_id_as_bool": "subanswers[0].id",
    "rewrite_subanswer_id_as_string": "subanswers[0].id",
    "rewrite_subquestion_id_as_bool": "subanswers[0].claims[0].subquestion_id",
    "duplicate_subanswer_ids": "subanswers[1].id",
}


def mutate(name):
    body = deepcopy(s4_response())
    if name == "append_answer_line":
        body["answer"] += "\n3. 无依据的额外结论。"
    elif name == "delete_answer_line":
        body["answer"] = body["answer"].splitlines()[0]
    elif name == "rewrite_answer":
        body["answer"] = body["answer"].replace("心房", "心室")
    elif name == "reorder_answer_lines":
        first, second = body["answer"].splitlines()
        body["answer"] = "\n".join([second, first])
    elif name == "clear_top_claims":
        body["claims"] = []
    elif name == "duplicate_top_claim":
        body["claims"].append(deepcopy(body["claims"][0]))
    elif name == "delete_top_claim":
        body["claims"].pop()
    elif name == "rewrite_top_claim":
        body["claims"][0]["text"] = "改写后的结论。"
    elif name == "clear_subanswer_claims":
        body["subanswers"][0]["claims"] = []
    elif name == "misbind_subquestion_id":
        body["subanswers"][0]["claims"][0]["subquestion_id"] = 2
        body["claims"][0]["subquestion_id"] = 2
    elif name == "swap_subanswer_claims":
        body["subanswers"][0]["claims"][0]["subquestion_id"] = 2
        body["subanswers"][1]["claims"][0]["subquestion_id"] = 1
    elif name == "reorder_subanswers":
        body["subanswers"].reverse()
    elif name == "delete_citation_card":
        body["citations"].pop(0)
    elif name == "add_uncited_citation_card":
        body["citations"].append(card("medline.9", "未被引用的卡片", "medline"))
    elif name == "clear_citations":
        body["citations"] = []
    elif name == "rewrite_subanswer_id_as_bool":
        body["subanswers"][0]["id"] = True
    elif name == "rewrite_subanswer_id_as_string":
        body["subanswers"][0]["id"] = "1"
    elif name == "rewrite_subquestion_id_as_bool":
        body["subanswers"][0]["claims"][0]["subquestion_id"] = True
        body["claims"][0]["subquestion_id"] = True
    elif name == "duplicate_subanswer_ids":
        body["subanswers"][1]["id"] = 1
    else:
        raise AssertionError(name)
    return body


@pytest.mark.parametrize("name,field", MUTATIONS.items())
def test_s4_mutations_fail_with_failed_fields(name, field):
    body = mutate(name)
    result = contract.validate(body)
    assert result["ok"] is False
    assert field in result["failed_fields"], result["failed_fields"]
    with pytest.raises(contract.AggregateContractError) as error:
        contract.assert_valid(body)
    assert field in error.value.failed_fields
    assert field in str(error.value)


def test_citation_ids_must_be_sorted_unique_and_match_claims():
    text_a = "心电图记录心脏活动产生的电信号。"
    text_b = "P 波反映心房的电活动。"
    cards = [
        card("medline.1", text_a, "medline"),
        card("medline.2", text_b, "medline"),
    ]
    part = answered_part(1, "心电图和 P 波是什么", text_a, "medline.1")
    part["claims"].append(
        {
            "text": text_b,
            "citations": ["medline.2"],
            "subquestion_id": 1,
        }
    )
    part["answer"] = text_a + "\n" + text_b
    part["citation_ids"] = ["medline.1", "medline.2"]
    body = {
        "status": "answered",
        "answer": f"1. 心电图和 P 波是什么：{part['answer']}",
        "claims": deepcopy(part["claims"]),
        "citations": cards,
        "subanswers": [part],
    }
    assert contract.validate(body)["ok"] is True

    unsorted = deepcopy(body)
    unsorted["subanswers"][0]["citation_ids"] = ["medline.2", "medline.1"]
    result = contract.validate(unsorted)
    assert result["ok"] is False
    assert "subanswers[0].citation_ids" in result["failed_fields"]

    duplicate = deepcopy(body)
    duplicate["subanswers"][0]["citation_ids"] = ["medline.1", "medline.1"]
    assert "subanswers[0].citation_ids" in contract.validate(duplicate)["failed_fields"]

    missing = deepcopy(body)
    missing["subanswers"][0]["citation_ids"] = ["medline.1"]
    result = contract.validate(missing)
    assert result["ok"] is False
    assert "subanswers[0].citation_ids" in result["failed_fields"]


def test_extra_uncited_citation_fails_on_citations_field():
    body = deepcopy(partial_response())
    body["citations"].append(card("xmu.9", "没有 claim 引用它。", "xmu"))
    result = contract.validate(body)
    assert result["ok"] is False
    assert "citations" in result["failed_fields"]
    assert any(failure["code"] == "citation_not_referenced" for failure in result["failures"])


def test_answers_must_match_numbered_subanswer_text_bit_exactly():
    body = deepcopy(s4_response())
    body["answer"] = body["answer"].replace("：", ":", 1)
    result = contract.validate(body)
    assert result["ok"] is False
    assert "answer" in result["failed_fields"]
    assert any(failure["code"] == "aggregate_answer_mismatch" for failure in result["failures"])