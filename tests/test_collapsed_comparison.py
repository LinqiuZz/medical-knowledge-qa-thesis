"""Two normalized mentions can refer to only one published subject."""

from unittest.mock import patch

import pytest

from app import entity_roles, gateway, retrieval, semantic_planning, workflow
from app.compound import split_question
from app.models import Question
from app.recall import Recall
from benchmarks.e2_run import replay
from benchmarks.retrieval import frozen_database


CAT = {
    "x": {"name": "甲项", "aliases": ["甲项", "甲类"], "kind": "术语"},
    "y": {"name": "乙项", "aliases": ["乙项"], "kind": "术语"},
}


@pytest.mark.parametrize("question", [
    "甲项和甲项算两种不同的术语吗？",
    "请问甲项与甲项是不是两个不同概念？",
    "甲项跟甲项各自表示什么？",
    "甲项、甲项分别是指什么？",
    "甲项与甲项有什么区别？",
])
def test_coordinated_repeat_requires_clarification(question):
    assert len(split_question(question, CAT)) == 1
    plan = entity_roles.scope(question, CAT)
    assert plan["ambiguous"] and plan["targets"] == ["x"]
    assert [question[m["start"]:m["end"]] for m in plan["mentions"]] == ["甲项", "甲项"]


@pytest.mark.parametrize("question", [
    "甲项和乙项算两种不同的术语吗？",
    "甲项和甲类是同一个术语吗？",
    "甲项与甲项是同一种概念吗？",
    "第一次甲项和第二次甲项分别表示什么？",
    "甲项与甲项的属性有什么区别？",
    "甲项和甲项在不同情况下如何使用？",
    "不问甲项，只问甲项的定义。",
    "甲项出现时，甲项代表什么？",
])
def test_distinct_or_qualified_mentions_keep_their_original_roles(question):
    assert not entity_roles.scope(question, CAT)["ambiguous"]


def test_catalogue_spelling_takes_precedence_over_variant_expansion():
    catalogue = {
        "a": {"name": "心电图", "aliases": ["心电图"], "kind": "检查"},
        "b": {"name": "心电途", "aliases": ["心电途"], "kind": "检查"},
    }
    question = entity_roles.normalize("心电途与心电图是不是两种不同的检查？", catalogue)
    plan = entity_roles.scope(question, catalogue)
    assert not plan["ambiguous"] and plan["targets"] == ["b", "a"]


def test_high_confidence_cannot_reinterpret_a_collapsed_pair_as_one_target():
    text = "甲项和甲项分别表示什么？"
    proposal = {"units": [{
        "confidence": 1.0, "antecedent": None, "disposition": "accept",
        "roles": [{"role": r, "confidence": 1.0} for r in ("target", "context")],
    }]}
    with pytest.raises(ValueError, match="protected"):
        semantic_planning.validate(proposal, [text], [entity_roles.scope(text, CAT)], CAT, [])


@pytest.mark.parametrize("followup", ["后一项是什么", "两者分别是什么", "它们各自指什么"])
def test_unresolved_comparison_does_not_generate_followup_subjects(followup):
    first = "甲项和甲项有什么区别"
    assert split_question(f"{first}？{followup}？", CAT) == [first, followup]


def test_two_distinct_subjects_can_still_be_distributed():
    assert split_question("甲项和乙项有什么区别？两者分别是什么？", CAT) == [
        "甲项和乙项有什么区别", "甲项是什么", "乙项是什么",
    ]


def test_published_variant_collision_precedes_retrieval():
    with (
        frozen_database(),
        patch.object(gateway, "post", side_effect=AssertionError("unexpected model")) as model,
        patch.object(retrieval, "collect", side_effect=AssertionError("unexpected retrieval")) as collect,
    ):
        for text in (
            "心电图与心电途是不是两项不同的检查？",
            "心电伪叉和心电伪差各自指什么？",
            "霍尔特跟Holter有什么不同？",
            "心电图与心电途有什么区别？后一项是什么？",
            "霍尔特与Holter有什么区别？两者分别是什么？",
        ):
            result = workflow.answer(Question(question=text, **replay.DESIGN["query"]), Recall(None))
            assert result["status"] == "clarify"
            assert not result["claims"] and not result["citations"]
        model.assert_not_called()
        collect.assert_not_called()


def test_independent_question_does_not_inherit_the_ambiguity():
    with frozen_database() as (_, cards):
        question = "心电图与心电途有什么区别？那QRS波群是什么？"
        result = workflow.answer(Question(question=question, **replay.DESIGN["query"]), Recall(None))
        units = replay.compact(result, cards)["units"]
        assert result["status"] == "partial"
        assert [list(unit["direct"]) for unit in units] == [[], ["medline.3"]]
