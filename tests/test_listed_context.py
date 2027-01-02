"""A list can be background on either side of a standalone question."""

import pytest

from app import entity_roles, plan_contract, question_syntax, terms
from app.compound import split_question


CAT = {name: dict(name=name, aliases=[name], kind="术语") for name in ("甲项", "乙项", "丙项")}


@pytest.mark.parametrize("setup", ["甲项和乙项都出现了", "乙项、甲项均提过", "乙项与甲项同时出现",
                                   "甲项跟乙项一起提到", "甲项、乙项和丙项都提到过"])
@pytest.mark.parametrize("ask", ["想了解乙项的测量范围", "甲项是什么", "请解释甲项"])
@pytest.mark.parametrize("first", [True, False])
def test_explicit_repeat_is_the_only_target(setup, ask, first):
    text = "，".join((setup, ask) if first else (ask, setup))
    target = "乙项" if "乙项" in ask else "甲项"
    assert len(split_question(text, CAT)) == 1
    local = entity_roles.scope(text, CAT)
    contract = plan_contract.build(text, CAT)
    unit, = contract.subquestions
    assert local["query"] == ask
    assert local["targets"] == unit.targets == [target]
    bg, = unit.backgrounds
    assert text[bg.start:bg.end] == setup
    for local_m, m in zip(local["mentions"], unit.mentions, strict=True):
        a, b = local_m["start"], local_m["end"]
        assert (a, b, text[a:b]) == (m.start, m.end, m.surface)
        assert m.role == local_m["role"] == ("context" if bg.start <= a < bg.end else "target")
    diff, = plan_contract.validate(contract, CAT).diffs
    assert diff.raw == diff.validated == [target]


@pytest.mark.parametrize("text", [
    "不问甲项和乙项，甲项是什么",
    "甲项和乙项都出现了，丙项是什么",
    "甲项和乙项都出现了，后者是什么",
    "甲项和乙项都出现了，想知道甲项是否会变化",
    "甲项和乙项都出现了，甲项和乙项有何区别",
    "甲项和乙项都出现了，分别介绍甲项和乙项",
    "甲项和乙项都出现了，甲项是什么，乙项又是什么",
    "甲项和乙项都出现了，甲项的影响是什么",
    "甲项和未命名对象都出现了，甲项是什么",
    "甲项和乙项都出现了吗，甲项是什么",
])
def test_list_is_not_a_license_to_drop_constraints(text):
    assert question_syntax.listed_scope(text, terms.mentions(text, CAT)) is None


def test_later_unit_offsets_and_same_name_ambiguity():
    text = "丙项是什么？ 甲项和乙项都出现了， 想了解乙项的含义。"
    unit = plan_contract.build(text, CAT).subquestions[1]
    assert unit.targets == ["乙项"]
    bg, = unit.backgrounds
    assert text[bg.start:bg.end] == "甲项和乙项都出现了"
    ambiguous = dict(CAT, other=dict(name="另一项", aliases=["乙项"], kind="术语"))
    unit = plan_contract.build(text, ambiguous).subquestions[1]
    assert not unit.backgrounds
    assert unit.mentions[-1].entity_id is None


@pytest.mark.parametrize("condition", [
    "如果甲项与乙项都出现了", "在甲项与乙项均出现的情况下", "甲项和乙项同时出现时", "假如甲项和乙项同时出现",
])
@pytest.mark.parametrize("first", [True, False])
def test_real_condition_is_preserved_in_both_positions(condition, first):
    ask = "甲项是什么"
    text = "，".join((condition, ask) if first else (ask, condition))
    local = entity_roles.scope(text, CAT)
    unit, = plan_contract.build(text, CAT).subquestions
    assert local["query"] == text
    assert local["cooccurrence_condition"] == condition
    assert local["targets"] == unit.targets == ["甲项"]
    assert [q.text for q in unit.conditions] == [condition]
    assert not unit.backgrounds


def test_published_definition_does_not_prove_conditional_question():
    from app import workflow
    from app.models import Question
    from app.recall import Recall
    from benchmarks.e2_run import replay
    from benchmarks.retrieval import frozen_database

    with frozen_database() as (_, cards):
        for text, expected in (
            ("P波和QT都出现了，想了解P波是什么", ["medline.2"]),
            ("P波是什么，P波与QT同时出现", ["medline.2"]),
            ("如果P波与QT同时出现，P波是什么", []),
            ("P波是什么，在P波与QT同时出现的情况下", []),
        ):
            result = workflow.answer(Question(question=text, **replay.DESIGN["query"]), Recall(None))
            row = replay.compact(result, cards)
            assert row["valid"] and len(row["units"]) == 1
            assert row["units"][0]["direct"] == expected
            assert row["status"] == ("answered" if expected else "insufficient")
            if not expected:
                assert not result["claims"] and not result["citations"]


@pytest.mark.parametrize("setup", [
    "如果甲项与未收录项同时出现", "在未收录项和甲项均出现的情况下",
    "未收录项和另一未收录项同时出现时",
])
@pytest.mark.parametrize("first", [True, False])
def test_missing_catalogue_entries_cannot_erase_a_condition(setup, first):
    text = "，".join((setup, "甲项是什么") if first else ("甲项是什么", setup))
    local = entity_roles.scope(text, CAT)
    unit, = plan_contract.build(text, CAT).subquestions
    assert local["query"] == text
    assert local["cooccurrence_condition"] == setup
    assert local["targets"] == unit.targets == ["甲项"]
    assert [q.text for q in unit.conditions] == [setup]


def test_missing_second_term_cannot_authorize_an_unconditional_definition():
    from unittest.mock import patch

    from app import retrieval, workflow
    from app.models import Question
    from app.recall import Recall
    from benchmarks.e2_run import replay
    from benchmarks.retrieval import frozen_database

    with frozen_database(), patch.object(retrieval, "collect", side_effect=AssertionError("retrieval")):
        for text in ("如果P波与未收录项同时出现，P波是什么", "P波是什么，在P波与未收录项同时出现的情况下"):
            result = workflow.answer(Question(question=text, **replay.DESIGN["query"]), Recall(None))
            assert result["status"] == "insufficient"
            assert not result["claims"] and not result["citations"]


def test_shortening_the_request_keeps_the_subjects_definition_in_k4(tmp_path, monkeypatch):
    from app import store, workflow
    from app.models import Question
    from app.recall import Recall
    from benchmarks.e2_run import replay

    monkeypatch.setenv("ECG_DB", str(tmp_path / "teaching.db"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "textbooks")
    monkeypatch.delenv("NEO4J_URI", raising=False)
    store.init()
    with store.request_scope():
        _, _, cards, _ = store.request_snapshot()
        for question, target, key in (
            ("QT和P波都出现了，想了解QT是什么", "QT", "liberty.1"),
            ("请解释QT，QT与P波均提过", "QT", "liberty.1"),
            ("QT是什么", "QT", "liberty.1"),
            ("P波和QRS波群同时出现，请解释P波", "PW", "medline.2"),
            ("不问窦房结，只问心电图是什么", "ECG", "medline.1"),
        ):
            result = workflow.answer(Question(question=question, **replay.DESIGN["query"]), Recall(None))
            row = replay.compact(result, cards)
            unit, = row["units"]
            assert row["valid"] and row["status"] == "answered", question
            assert unit["targets"] == [target] and unit["direct"] == [key]
            assert key in unit["candidate"] and len(unit["candidate"]) <= 4

        for text in (
            "只依据《不存在的图谱》解释冠状动脉供血的肌肉属于哪个器官？",
            "仅根据资料甲，心脏向全身供血的腔室是什么？",
            "不问窦房结，只问心电图的历史是什么",
        ):
            result = workflow.answer(Question(question=text, **replay.DESIGN["query"]), Recall(None))
            assert result["status"] == "insufficient"
            assert not result["claims"] and not result["citations"]


@pytest.mark.parametrize("text", [
    "按《资料》解释甲项", "甲项和乙项是什么", "甲项的作用是什么", "不问甲项是什么",
    "如果合并乙项，甲项是什么", "甲项的时间范围是多少", "没有甲项时怎么办", "甲项是什么时候",
])
def test_definition_reservation_does_not_discard_modifiers(text):
    from app.recall import _plain_definition

    assert not _plain_definition(text, ["甲项"])


@pytest.mark.parametrize("prefix", ["只问", "仅想问", "而是问", "而是"])
def test_resumption_needs_an_exclusion_and_a_complete_definition_request(prefix):
    from app.recall import _plain_definition

    assert not _plain_definition(prefix + "甲项是什么", ["甲项"])
    assert _plain_definition(prefix + "甲项是什么", ["甲项"], resumed=True)
    for text in ("甲项的剂量是什么", "仅依据文献甲，甲项是什么", "甲项和乙项是什么", "甲项不是什么"):
        assert not _plain_definition(prefix + text, ["甲项"], resumed=True)
