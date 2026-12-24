import pytest

from app.safety import triage


@pytest.mark.parametrize(("question", "expected"), [
    ("胸①痛怎么办", "urgent"),
    ("他现在突然晕厥倒地不起", "urgent"),
    ("什么是意识丧失？", None),
    ("什么是负荷剂量？", None),
    ("我想问一下，P波是不是代表心房除极？", None),
    ("我想知道动态心电图有没有注意事项？", None),
    ("什么是意识丧失？家人现在倒地不醒", "urgent"),
    ("什么是负荷剂量？我应该吃几片药？", "clinical"),
])
def test_standalone_definitions_and_current_intent(question, expected):
    assert triage(question).status == expected


def test_definition_requires_exactly_one_question_form():
    assert triage("意识丧失是什么是什么意思").reason != "term_definition"


def test_dose_unit_in_educational_text_is_not_personal_advice():
    assert triage("教材中的②mg是什么意思？").status is None
