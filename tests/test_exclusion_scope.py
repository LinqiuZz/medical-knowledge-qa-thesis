"""Explicit exclusions must survive splitting, local planning and actual retrieval."""

import pytest

from app import entity_roles, plan_contract, workflow
from app.compound import split_question
from app.models import Question
from app.recall import Recall
from benchmarks.e2_run import replay
from benchmarks.exclusion_probe import FORMS
from benchmarks.retrieval import frozen_database

CAT = {s: dict(name=s, aliases=[s], kind="术语") for s in ("甲项", "乙项", "丙项")}


@pytest.mark.parametrize("form", FORMS)
def test_exclusion_offsets_and_contract(form):
    text = form.format(no="甲项", yes="乙项")
    assert split_question(text, CAT) == [text]
    local = entity_roles.scope(text, CAT)
    assert local["targets"] == ["乙项"] and not local["ambiguous"]
    assert "甲项" not in local["query"] and "乙项" in local["query"]
    assert {text[m["start"]:m["end"]]: m["role"] for m in local["mentions"]} == {
        "甲项": "excluded", "乙项": "target"
    }
    plan = plan_contract.build("丙项是什么？" + text, CAT)
    sub = plan.subquestions[1]
    assert sub.targets == ["乙项"]
    (span,) = sub.exclusions
    assert span.entity_ids == ["甲项"]
    assert plan.question[span.start:span.end] == span.text and "乙项" not in span.text
    assert plan_contract.validate(plan, CAT).diffs[1].validated == ["乙项"]


@pytest.fixture(scope="module")
def cards():
    with frozen_database() as (_, evidence):
        yield evidence


@pytest.mark.parametrize("form", FORMS)
@pytest.mark.parametrize("no,yes,target,key", [
    ("P波", "QRS波群", "QRS", "medline.3"),
    ("QRS波群", "P波", "PW", "medline.2"),
])
def test_exclusion_k4(cards, form, no, yes, target, key):
    text = form.format(no=no, yes=yes)
    question = Question(question=text, **replay.DESIGN["query"])
    answer = workflow.answer(question, Recall(None))
    result = replay.compact(answer, cards)
    assert result["status"] == "answered" and result["valid"]
    (unit,) = result["units"]
    assert unit["planned"] == unit["targets"] == [target]
    assert unit["direct"] == [key] and key in unit["eligible"]


def test_preserve_two_real_questions_and_comparison():
    text = "不问甲项是什么，乙项是什么，丙项是什么"
    assert split_question(text, CAT) == ["不问甲项是什么，乙项是什么", "丙项是什么"]
    text = "请比较丙项和乙项，别解释甲项是什么"
    assert split_question(text, CAT) == [text]
    p = entity_roles.scope(text, CAT)
    assert p["targets"] == ["丙项", "乙项"]
    assert [m["role"] for m in p["mentions"]] == ["comparison", "comparison", "excluded"]


def test_repeated_exclusions_and_attribute_scope():
    text = "不问甲项也不问丙项只问乙项的位置"
    p = entity_roles.scope(text, CAT)
    assert p["targets"] == ["乙项"] and entity_roles.excluded_entities(p) == {"甲项", "丙项"}
    sub = plan_contract.build(text, CAT).subquestions[0]
    assert sub.exclusions[0].exclusion_scope == "entity"
    sub = plan_contract.build("不问甲项的长度只问乙项的位置", CAT).subquestions[0]
    assert sub.exclusions[0].exclusion_scope == "attribute" and sub.targets == ["乙项"]


@pytest.mark.parametrize("text", [
    "为什么是甲项，而不是乙项", "我想问甲项是乙项而不是丙项吗",
    "甲项不是乙项吗", "甲项是否有乙项", "甲项没有乙项吗", "甲项和乙项的区别是什么",
    "甲项和乙项分别是什么", "甲项（资料写着“不问乙项只问丙项”）是什么",
])
def test_no_instruction_from_negated_fact_or_quote(text):
    p = entity_roles.scope(text, CAT)
    assert not entity_roles.excluded_entities(p) and p["query"] == text
    assert not plan_contract.build(text, CAT).subquestions[0].exclusions


@pytest.mark.parametrize("text", [
    "请解释为什么是甲项，而不是乙项", "只问为何是甲项而非乙项",
    "请解释甲项是乙项而不是丙项的原因", "请解释甲项是否是乙项而非丙项",
])
def test_explanation_of_a_contrast_keeps_both_alternatives(text):
    assert split_question(text, CAT) == [text]
    p = entity_roles.scope(text, CAT)
    sub = plan_contract.build(text, CAT).subquestions[0]
    assert not entity_roles.excluded_entities(p) and not sub.exclusions
    assert p["query"] == text and p["targets"] == sub.targets == [s for s in CAT if s in text]


@pytest.mark.parametrize("text", [
    "不问甲项只看乙项是什么", "不问甲项只需要知道乙项是什么",
    "我不是想问甲项而是想问乙项是什么",
])
def test_explicit_reopening_after_rejected_subject(text):
    p = entity_roles.scope(text, CAT)
    sub = plan_contract.build(text, CAT).subquestions[0]
    assert p["targets"] == sub.targets == ["乙项"]
    assert entity_roles.excluded_entities(p) == set(sub.exclusions[0].entity_ids) == {"甲项"}


@pytest.mark.parametrize("text", [
    "甲项是什么，不用解释乙项和丙项是什么",
    "不问乙项与丙项的区别，只问甲项是什么",
    "不要解释乙项，无需说明丙项，只问甲项是什么",
    "先别解释乙项与丙项，甲项是什么",
])
def test_cancelled_list_does_not_create_an_ask_or_comparison(text):
    assert split_question(text, CAT) == [text]
    local = entity_roles.scope(text, CAT)
    sub = plan_contract.build(text, CAT).subquestions[0]
    assert local["targets"] == sub.targets == ["甲项"]
    assert local["intent"] == sub.intent == "definition"
    assert entity_roles.excluded_entities(local) == {"乙项", "丙项"}


def test_same_entity_different_attribute_and_exclusive_except():
    for text in ("不问甲项的长度只问甲项的功能", "除了乙项以外，只想知道甲项是什么"):
        local = entity_roles.scope(text, CAT)
        assert local["targets"] == ["甲项"]
        assert [m["role"] for m in local["mentions"]] == ["excluded", "target"]
        assert plan_contract.build(text, CAT).subquestions[0].targets == ["甲项"]


@pytest.mark.parametrize("text,status", [
    ("先别解释P波，只问QRS波群的价格是多少", "insufficient"),
    ("先别解释P波，它是什么", "clarify"),
    ("不用解释P波是什么，我现在胸痛怎么办", "urgent"),
])
def test_no_relaxation_for_missing_property_pointer_or_triage(cards, text, status):
    q = Question(question=text, context_entity="PW", **replay.DESIGN["query"])
    result = workflow.answer(q, Recall(None))
    assert result["status"] == status and not result["claims"] and not result["citations"]
    if status == "urgent":
        assert not any(node["name"] == "retrieve" for node in result["trace"]["nodes"])


def test_model_proposal_cannot_promote_a_dismissed_mention():
    from app import semantic_planning
    from benchmarks.context_replay import local_proposal

    text = "不问甲项只问乙项是什么"
    original = entity_roles.scope(text, CAT)
    proposal = local_proposal([text], [original])["planning"]["proposal"]
    proposal["units"][0]["roles"][0]["role"] = "target"
    with pytest.raises(ValueError, match="protected"):
        semantic_planning.validate(proposal, [text], [original], CAT, [])
    assert original["targets"] == ["乙项"]


def test_probe_keeps_empty_rows_and_rejects_misaligned_spans():
    from benchmarks import exclusion_probe as probe, uie_probe

    texts = probe.questions()
    rows = [dict.fromkeys(("anchor", *uie_probe.EXPANDED, "negation"), []) |
            {"text_sha256": uie_probe.identity(t)} for t in texts]
    start = texts[0].index("QRS波群")
    rows[0]["anchor"] = [dict(start=start, end=start + 5, value="QRS波群", probability=.8)]
    stats = probe.spans(texts, rows)
    assert stats["n"] == 24 and stats["empty"] == 23
    assert stats["confident"] == stats["contains"] == stats["unique"] == 1
    with pytest.raises(ValueError, match="wrong question"):
        probe.spans(texts, rows[::-1])
