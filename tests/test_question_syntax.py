"""Question boundaries and comparison routing shared by both planners."""
import pytest

from app.compound import split_question
from app.decision import detect_intent
from app.entity_roles import scope
from app.plan_contract import build

CAT = {name: {"aliases": [name], "name": name, "kind": "术语"}
       for name in ("房颤", "窦房结", "P波", "心电图", "动态心电图")}
CAT_TW = {**CAT, "T波": {"aliases": ["T波"], "name": "T波", "kind": "术语"}}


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
    ("P波和T波比较，哪个高？", True),
    ("P波跟T波比较哪个高？", True),
    ("P波与T波比较哪个高？", True),
    ("比较高和低的心房波是什么？", False),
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
    ("“P波是什么？”T波是什么？", ["P波是什么", "T波是什么"]),
    ("“P波是什么？”  T波是什么？", ["P波是什么", "T波是什么"]),
    ('"P波是什么？"T波是什么？', ["P波是什么", "T波是什么"]),
    ("'P波是什么？'T波是什么？", ["P波是什么", "T波是什么"]),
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


@pytest.mark.parametrize(
    ("text", "targets", "roles"),
    [
        ("P波（资料写着“T波是什么？”）是什么？", ["P波"],
         {"P波": "target", "T波": "context"}),
        ("P波（常见于T波异常）是什么？", ["P波"],
         {"P波": "target", "T波": "context"}),
        ("房颤（资料写着“前者”）和P波是什么？", ["房颤", "P波"],
         {"房颤": "target", "P波": "target"}),
        ("房颤（资料写着“不问P波”）是什么？", ["房颤"],
         {"房颤": "target", "P波": "context"}),
        ("“不问T波”是什么？", [], {"T波": "context"}),
    ],
)
def test_group_background_mentions_are_context_not_targets_or_exclusions(
    text, targets, roles,
):
    result = scope(text, CAT_TW)
    assert result["targets"] == targets
    assert {
        CAT_TW[m["entity_id"]]["name"]: m["role"] for m in result["mentions"]
    } == roles
    assert all(m["role"] != "excluded" for m in result["mentions"])
    part = build(text, CAT_TW).subquestions[0]
    assert part.targets == targets
    assert {
        CAT_TW[m.entity_id]["name"]: m.role for m in part.mentions
    } == roles
    assert part.exclusions == []


def test_parenthetical_explicit_exclusion_still_applies():
    result = scope("P波（不问T波）是什么？", CAT_TW)
    assert result["targets"] == ["P波"]
    assert [(m["entity_id"], m["role"]) for m in result["mentions"]] == [
        ("P波", "target"),
        ("T波", "excluded"),
    ]

@pytest.mark.parametrize(
    ("text", "targets"),
    [
        ("“P波”是什么？", ["P波"]),
        ("什么是“P波”？", ["P波"]),
        ("（P波）是什么？", ["P波"]),
        ("请解释“房颤是什么？”", ["房颤"]),
    ],
)
def test_quoted_subjects_remain_targets(text, targets):
    result = scope(text, CAT_TW)
    assert result["targets"] == targets
    part = build(text, CAT_TW).subquestions[0]
    assert part.targets == targets


@pytest.mark.parametrize(
    ("text", "targets"),
    [
        ("“心电图”和“动态心电图”有何区别？", ["心电图", "动态心电图"]),
        ("“P波和T波”有什么区别？", ["P波", "T波"]),
        ("“P波”和T波有什么区别？", ["P波", "T波"]),
    ],
)
def test_quoted_comparison_arms_remain_targets(text, targets):
    result = scope(text, CAT_TW)
    assert result["intent"] == "comparison"
    assert result["targets"] == targets
    assert all(m["role"] == "comparison" for m in result["mentions"])
    part = build(text, CAT_TW).subquestions[0]
    assert part.targets == targets
    assert all(m.role == "comparison" for m in part.mentions)
