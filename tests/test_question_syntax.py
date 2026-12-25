"""Question boundaries and comparison routing shared by both planners."""
import pytest

from app.compound import split_question
from app.decision import detect_intent
from app.entity_roles import scope
from app.plan_contract import build

CAT = {name: {"aliases": [name], "name": name, "kind": "术语"}
       for name in ("房颤", "窦房结", "P波", "心电图", "动态心电图")}


@pytest.mark.parametrize("text,expected", [
    ("房颤有哪些不同类型？", False),
    ("房颤（资料标题为“区别与比较”）是什么？", False),
    ("比较常见的房颤是什么？", False),
    ("房颤比较常见吗？", False),
    ("房颤和窦房结有何差异？", True),
    ("比较心电图和动态心电图", True),
    ("房颤与窦房结的不同", True),
    ("两者有什么不同？", True),
    ("哪个记录时间更长？", True),
])
def test_comparison_agreement(text, expected):
    assert (detect_intent(text) == "comparison") is expected
    assert (scope(text, CAT)["intent"] == "comparison") is expected
    assert (build(text, CAT).subquestions[0].intent == "comparison") is expected


@pytest.mark.parametrize("text,expected", [
    ("请解释“房颤是什么？”。P波是什么？", ["请解释“房颤是什么？”", "P波是什么"]),
    ("房颤（资料写着“什么是房颤？”，仅供参考）是什么？P波是什么？",
     ["房颤（资料写着“什么是房颤？”，仅供参考）是什么", "P波是什么"]),
    ("房颤是什么（名称，英文名）？", ["房颤是什么（名称，英文名）"]),
    ("“房颤是什么？P波是什么？”", ["房颤是什么", "P波是什么"]),
    ("房颤(另见资料;表1)是什么?P波是什么?", ["房颤(另见资料;表1)是什么", "P波是什么"]),
    ("房颤（未配对？P波是什么？", ["房颤（未配对", "P波是什么"]),
])
def test_balanced_boundaries_and_original_offsets(text, expected):
    assert split_question(text, CAT) == expected
    parts = build(text, CAT).subquestions
    assert [part.text for part in parts] == expected
    for part in parts:
        assert text[part.start:part.end] == part.text
        assert len(part.clauses) == 1
        for m in part.mentions:
            assert text[m.start:m.end] == m.surface


@pytest.mark.parametrize("note", ["不问时长", "不问窦房结"])
def test_exclusion_does_not_escape_parenthesis(note):
    text = f"房颤（{note}）是什么？"
    result = scope(text, CAT)
    assert result["targets"] == ["房颤"]
    assert result["query"] == text
    assert build(text, CAT).subquestions[0].targets == ["房颤"]


@pytest.mark.parametrize("text,expected", [
    ("动态心电图为什么比较适合捕捉偶发和阵发心律失常？", False),
    ("P波比较常见和明显吗？", False),
    ("比较普通心电图和动态心电图的记录时长", True),
])
def test_revision_degree(text, expected):
    assert (detect_intent(text) == "comparison") is expected
