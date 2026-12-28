"""Issue #7 planning-contract tests: synthetic catalogue only, no network/DB."""

from __future__ import annotations

import json

import pytest

from app.plan_contract import (
    PlanContractError,
    PriorState,
    QuestionPlan,
    build,
    validate,
)
from app.terms import norm


def entry(name: str, *aliases: str, kind: str = "术语") -> dict:
    return {"name": name, "aliases": list(aliases) or [name], "kind": kind}


CATALOGUE = {
    "AFIB": entry("心房颤动", "心房颤动", "房颤", kind="疾病"),
    "SAN": entry("窦房结", kind="结构"),
    "AVN": entry("房室结", kind="结构"),
    "P": entry("P波", kind="波形"),
}
DELISTED = {key: value for key, value in CATALOGUE.items() if key != "AFIB"}
AMBIGUOUS = {
    **CATALOGUE,
    "TACHY_A": entry("心动过速甲", "心动过速"),
    "TACHY_B": entry("心动过速乙", "心动过速"),
}
ATTRIBUTE_CATALOGUE = {
    **CATALOGUE,
    "AMB": entry("动态心电图", "动态心电图", "Holter", kind="检查"),
}


def check_offsets(plan: QuestionPlan) -> None:
    """Every text field must be the exact slice of the original question."""
    question = plan.question
    for expected, sub in enumerate(plan.subquestions):
        assert sub.index == expected
        assert question[sub.start : sub.end] == sub.text
        assert sub.normalized == norm(sub.text)
        cursor = sub.start
        for clause in sub.clauses:
            assert question[clause.start : clause.end] == clause.text
            assert clause.start >= cursor
            cursor = clause.end
        previous_end = sub.start
        for mention in sub.mentions:
            assert question[mention.start : mention.end] == mention.surface
            assert mention.start >= previous_end
            previous_end = mention.end
            clause = sub.clauses[mention.clause]
            assert clause.start <= mention.start < mention.end <= clause.end
            assert mention.entity_id is None or mention.entity_id in mention.candidates
        for qualifier in sub.qualifiers:
            assert question[qualifier.start : qualifier.end] == qualifier.text
            clause = sub.clauses[qualifier.clause]
            assert clause.start <= qualifier.start < qualifier.end <= clause.end


@pytest.mark.parametrize(
    ("question", "background_text"),
    [
        ("在窦房结的背景下，房颤是什么意思？", "在窦房结的背景下"),
        ("在窦房结背景下房颤是什么意思？", "在窦房结背景下"),
        ("房颤是什么意思，窦房结只是背景。", "窦房结只是背景"),
    ],
)
def test_background_before_and_after_is_context(question, background_text):
    plan = build(question, CATALOGUE)
    assert len(plan.subquestions) == 1
    sub = plan.subquestions[0]
    assert sub.targets == ["AFIB"]
    roles = {m.surface: m.role for m in sub.mentions}
    assert roles == {"窦房结": "context", "房颤": "target"}
    assert sub.backgrounds and sub.backgrounds[0].text == background_text
    assert sub.backgrounds[0].entity_ids == ["SAN"]
    check_offsets(plan)


def test_repeated_surface_keeps_distinct_absolute_occurrences():
    question = "房颤是什么？房颤有哪些类型？"
    plan = build(question, CATALOGUE)
    assert len(plan.subquestions) == 2
    first, second = plan.subquestions
    assert first.mentions[0].start == question.index("房颤") == 0
    assert second.mentions[0].start == question.index("房颤", 1) == 6
    assert first.mentions[0].surface == second.mentions[0].surface == "房颤"
    assert first.mentions[0].start != second.mentions[0].start
    assert first.targets == second.targets == ["AFIB"]
    check_offsets(plan)

    # Two spellings of the same entity: both mentions remain, the target is
    # listed once at its first occurrence.
    repeated = build("房颤和心房颤动分别是什么？", CATALOGUE).subquestions[0]
    assert [m.surface for m in repeated.mentions] == ["房颤", "心房颤动"]
    assert [m.start for m in repeated.mentions] == [0, 3]
    assert [m.entity_id for m in repeated.mentions] == ["AFIB", "AFIB"]
    assert repeated.targets == ["AFIB"]
    check_offsets(build("房颤和心房颤动分别是什么？", CATALOGUE))


@pytest.mark.parametrize(
    ("question", "exclusion_text"),
    [
        ("不要解释窦房结，房颤是什么意思？", "不要解释窦房结"),
        ("房颤是什么意思，不要解释窦房结。", "不要解释窦房结"),
        ("不是窦房结，房颤是什么意思？", "不是窦房结"),
        ("排除窦房结，房颤是什么意思？", "排除窦房结"),
    ],
)
def test_explicit_exclusion_never_enters_targets(question, exclusion_text):
    plan = build(question, CATALOGUE)
    sub = plan.subquestions[0]
    excluded = [m for m in sub.mentions if m.role == "excluded"]
    assert [m.entity_id for m in excluded] == ["SAN"]
    assert "SAN" not in sub.targets and sub.targets == ["AFIB"]
    assert [q.text for q in sub.exclusions] == [exclusion_text]
    assert sub.exclusions[0].entity_ids == ["SAN"]
    report = validate(plan, CATALOGUE)
    diff = report.diffs[0]
    assert "SAN" not in diff.raw and "SAN" not in diff.validated and "SAN" not in diff.actual
    assert diff.raw == diff.validated == diff.actual == ["AFIB"]
    check_offsets(plan)


@pytest.mark.parametrize(
    ("question", "condition_text"),
    [
        ("如果出现房颤，窦房结会怎样？", "如果出现房颤"),
        ("当房颤发作时，窦房结会怎样？", "当房颤发作时"),
    ],
)
def test_conditional_clause_is_a_qualifier_and_not_a_target(question, condition_text):
    plan = build(question, CATALOGUE)
    sub = plan.subquestions[0]
    assert sub.targets == ["SAN"]
    assert {m.surface: m.role for m in sub.mentions} == {
        "房颤": "context",
        "窦房结": "target",
    }
    assert [q.text for q in sub.conditions] == [condition_text]
    assert sub.conditions[0].entity_ids == ["AFIB"]
    assert sub.mentions[0].clause == sub.conditions[0].clause == 0
    check_offsets(plan)


def test_coordination_and_comparison_preserve_first_occurrence_order():
    coordinated = build("房颤和窦房结分别是什么？", CATALOGUE).subquestions[0]
    assert coordinated.intent == "definition"
    assert coordinated.targets == ["AFIB", "SAN"]
    assert [m.role for m in coordinated.mentions] == ["target", "target"]
    assert [m.start for m in coordinated.mentions] == [0, 3]

    compared = build("比较窦房结和房颤的区别", CATALOGUE).subquestions[0]
    assert compared.intent == "comparison"
    assert compared.targets == ["SAN", "AFIB"]
    assert [m.role for m in compared.mentions] == ["comparison", "comparison"]

    reversed_order = build("比较房颤和窦房结的区别", CATALOGUE).subquestions[0]
    assert reversed_order.targets == ["AFIB", "SAN"]
    assert [m.start for m in reversed_order.mentions] == [
        reversed_order.start + reversed_order.text.index("房颤"),
        reversed_order.start + reversed_order.text.index("窦房结"),
    ]


def _followup_plan():
    question = "房颤是什么？它有哪些典型表现？"
    plan = build(question, CATALOGUE)
    return question, plan


def test_antecedent_requires_answered_prior_with_direct_evidence():
    question, plan = _followup_plan()
    assert len(plan.subquestions) == 2
    first, follow = plan.subquestions
    assert first.targets == ["AFIB"]
    assert follow.start == question.index("它")
    assert follow.antecedent == 0
    assert follow.mentions == [] and follow.targets == []
    check_offsets(plan)

    blocked = validate(plan, CATALOGUE)
    assert blocked.diffs[1].validated == blocked.diffs[1].actual == []
    assert [o.reason for o in blocked.diffs[1].overrides] == ["antecedent_not_answered"]

    prior = [PriorState(index=0, status="answered", targets=["AFIB"], direct_evidence=["ev-1"])]
    ok = validate(plan, CATALOGUE, prior=prior)
    diff = ok.diffs[1]
    assert diff.raw == [] and diff.validated == ["AFIB"] and diff.actual == ["AFIB"]
    assert [o.reason for o in diff.overrides] == ["antecedent_inherited"]
    assert diff.overrides[0].stage == "validated"
    assert diff.overrides[0].before == [] and diff.overrides[0].after == ["AFIB"]
    assert plan.subquestions[1].targets == []  # validation never rewrites the draft


@pytest.mark.parametrize(
    ("state", "catalogue", "reason"),
    [
        (PriorState(index=0, status="clarify", targets=["AFIB"], direct_evidence=["ev"]), CATALOGUE, "antecedent_not_answered"),
        (PriorState(index=0, status="answered", targets=["AFIB"], direct_evidence=[]), CATALOGUE, "antecedent_without_direct_evidence"),
        (PriorState(index=0, status="answered", targets=["AFIB", "SAN"], direct_evidence=["ev"]), CATALOGUE, "antecedent_ambiguous"),
        (PriorState(index=0, status="answered", targets=["AFIB"], direct_evidence=["ev"]), DELISTED, "antecedent_not_published"),
    ],
)
def test_blocked_antecedent_never_guesses(state, catalogue, reason):
    _, plan = _followup_plan()
    report = validate(plan, catalogue, prior=[state])
    diff = report.diffs[1]
    assert diff.validated == diff.actual == []
    assert reason in [o.reason for o in diff.overrides]
    assert "antecedent_inherited" not in [o.reason for o in diff.overrides]


def test_inconsistent_prior_targets_block_inheritance():
    _, plan = _followup_plan()
    wrong = PriorState(
        index=0, status="answered", targets=["SAN"], direct_evidence=["ev"]
    )
    report = validate(plan, CATALOGUE, prior=[wrong])
    diff = report.diffs[1]
    assert diff.validated == diff.actual == []
    assert [item.reason for item in diff.overrides] == ["antecedent_state_mismatch"]
    assert diff.overrides[0].before == diff.overrides[0].after == []
    assert "antecedent_inherited" not in report.reason_counts()


def test_pointer_cannot_select_from_inconsistent_prior_targets():
    plan = build("比较房颤和窦房结的区别。前者有什么特点？", CATALOGUE)
    assert plan.subquestions[0].targets == ["AFIB", "SAN"]
    wrong = PriorState(
        index=0, status="answered", targets=["SAN"], direct_evidence=["ev"]
    )
    report = validate(plan, CATALOGUE, prior=[wrong])
    assert report.diffs[1].validated == report.diffs[1].actual == []
    assert report.diffs[1].overrides[0].reason == "antecedent_state_mismatch"

@pytest.mark.parametrize(("word", "pointer", "expected"), [("前者", "first", "AFIB"), ("后者", "last", "SAN")])
def test_pointer_can_select_one_of_the_prior_comparison_targets(word, pointer, expected):
    question = f"比较房颤和窦房结的区别。{word}有什么特点？"
    plan = build(question, CATALOGUE)
    assert plan.subquestions[1].antecedent == 0
    assert plan.subquestions[1].pointer == pointer
    prior = PriorState(index=0, status="answered", targets=["AFIB", "SAN"], direct_evidence=["ev"])
    report = validate(plan, CATALOGUE, prior=[prior])
    assert report.diffs[1].validated == [expected]
    assert report.diffs[1].overrides[0].reason == "antecedent_inherited"


def test_inherited_target_is_inserted_at_its_anaphor_occurrence():
    plan = build("房颤是什么？它和窦房结有什么区别？", CATALOGUE)
    follow = plan.subquestions[1]
    assert follow.targets == ["SAN"]
    prior = PriorState(index=0, status="answered", targets=["AFIB"], direct_evidence=["ev"])
    report = validate(plan, CATALOGUE, prior=[prior])
    assert report.diffs[1].raw == ["SAN"]
    assert report.diffs[1].validated == ["AFIB", "SAN"]
    assert report.diffs[1].overrides[-1].reason == "antecedent_inherited"

    backward = build("房颤是什么？窦房结和它有什么区别？", CATALOGUE)
    report = validate(backward, CATALOGUE, prior=[prior])
    assert report.diffs[1].validated == ["SAN", "AFIB"]


def test_ambiguous_alias_is_kept_as_candidates_and_never_becomes_a_target():
    plan = build("心动过速是什么？", AMBIGUOUS)
    sub = plan.subquestions[0]
    assert len(sub.mentions) == 1
    mention = sub.mentions[0]
    assert mention.entity_id is None
    assert mention.candidates == ["TACHY_A", "TACHY_B"]
    assert mention.role == "unknown"
    assert sub.targets == []
    report = validate(plan, AMBIGUOUS)
    assert report.diffs[0].validated == report.diffs[0].actual == []
    check_offsets(plan)


def test_validation_records_removal_of_unpublished_target():
    plan = build("房颤是什么意思？", CATALOGUE)
    report = validate(plan, DELISTED)
    diff = report.diffs[0]
    assert diff.raw == ["AFIB"]
    assert diff.validated == diff.actual == []
    assert [o.reason for o in diff.overrides] == ["entity_not_published"]
    assert diff.overrides[0].before == ["AFIB"] and diff.overrides[0].after == []


def test_actual_override_is_explicit_and_guarded():
    plan = build("房颤是什么意思？", CATALOGUE)
    plain = validate(plan, CATALOGUE)
    assert plain.diffs[0].raw == plain.diffs[0].validated == plain.diffs[0].actual == ["AFIB"]
    assert plain.diffs[0].overrides == []

    with pytest.raises(PlanContractError, match="requires a reason"):
        validate(plan, CATALOGUE, actual={0: ["SAN"]})

    changed = validate(
        plan, CATALOGUE, actual={0: ["SAN"]}, actual_reasons={0: "resolver_override"}
    )
    diff = changed.diffs[0]
    assert diff.validated == ["AFIB"] and diff.actual == ["SAN"]
    assert diff.overrides[-1].stage == "actual"
    assert diff.overrides[-1].reason == "resolver_override"
    assert diff.overrides[-1].before == ["AFIB"] and diff.overrides[-1].after == ["SAN"]

    with pytest.raises(PlanContractError, match="not published"):
        validate(plan, CATALOGUE, actual={0: ["NOPE"]}, actual_reasons={0: "x"})

    excluded_plan = build("不要解释窦房结，房颤是什么意思？", CATALOGUE)
    with pytest.raises(PlanContractError, match="explicitly excluded"):
        validate(
            excluded_plan,
            CATALOGUE,
            actual={0: ["SAN"]},
            actual_reasons={0: "x"},
        )


def test_attribute_scoped_exclusion_does_not_exclude_whole_entity():
    question = "不问Holter时长，日记为什么要写不适的时间点？"
    plan = build(question, ATTRIBUTE_CATALOGUE)
    sub = plan.subquestions[0]
    assert [m.surface for m in sub.mentions] == ["Holter"]
    assert sub.mentions[0].role == "attribute_excluded"
    assert sub.targets == []
    assert sub.exclusions[0].exclusion_scope == "attribute"
    assert sub.exclusions[0].entity_ids == ["AMB"]
    check_offsets(plan)

    report = validate(
        plan,
        ATTRIBUTE_CATALOGUE,
        actual={0: ["AMB"]},
        actual_reasons={0: "shadow:legacy_retrieval_entities"},
    )
    diff = report.diffs[0]
    assert diff.raw == diff.validated == []
    assert diff.actual == ["AMB"]
    assert diff.overrides[-1].stage == "actual"
    assert diff.overrides[-1].reason == "shadow:legacy_retrieval_entities"
    assert report.changed() == [diff]


def test_whole_entity_exclusion_is_still_rejected_as_actual_target():
    question = "不问Holter，日记为什么要写不适的时间点？"
    plan = build(question, ATTRIBUTE_CATALOGUE)
    sub = plan.subquestions[0]
    assert [m.surface for m in sub.mentions] == ["Holter"]
    assert sub.mentions[0].role == "excluded"
    assert sub.exclusions[0].exclusion_scope == "entity"
    check_offsets(plan)
    with pytest.raises(PlanContractError, match="actual target is explicitly excluded"):
        validate(
            plan,
            ATTRIBUTE_CATALOGUE,
            actual={0: ["AMB"]},
            actual_reasons={0: "shadow:legacy_retrieval_entities"},
        )


def test_later_attribute_does_not_relax_an_earlier_whole_entity_exclusion():
    question = "不问房颤和Holter时长，日记为什么要写不适的时间点？"
    plan = build(question, ATTRIBUTE_CATALOGUE)
    sub = plan.subquestions[0]
    assert [m.surface for m in sub.mentions] == ["房颤", "Holter"]
    assert [m.role for m in sub.mentions] == ["excluded", "attribute_excluded"]
    assert sub.exclusions[0].exclusion_scope == "mixed"
    check_offsets(plan)

    with pytest.raises(PlanContractError, match="actual target is explicitly excluded"):
        validate(
            plan,
            ATTRIBUTE_CATALOGUE,
            actual={0: ["AFIB"]},
            actual_reasons={0: "shadow:legacy_retrieval_entities"},
        )
    report = validate(
        plan,
        ATTRIBUTE_CATALOGUE,
        actual={0: ["AMB"]},
        actual_reasons={0: "shadow:legacy_retrieval_entities"},
    )
    assert report.diffs[0].validated == []
    assert report.diffs[0].actual == ["AMB"]

    # The independent retest sentence has two attribute tails in one clause:
    # the second tail must not reclassify the earlier whole-entity exclusion.
    question = "不问Holter本身也不问P波的振幅，只问窦房结的位置？"
    plan = build(question, ATTRIBUTE_CATALOGUE)
    sub = plan.subquestions[0]
    assert [(m.surface, m.role) for m in sub.mentions] == [
        ("Holter", "excluded"),
        ("P波", "attribute_excluded"),
        ("窦房结", "target"),
    ]
    assert sub.targets == ["SAN"]
    assert sub.exclusions[0].exclusion_scope == "mixed"
    check_offsets(plan)
    with pytest.raises(PlanContractError, match="actual target is explicitly excluded"):
        validate(
            plan,
            ATTRIBUTE_CATALOGUE,
            actual={0: ["AMB"]},
            actual_reasons={0: "shadow:legacy_retrieval_entities"},
        )


def test_validator_rejects_corrupt_slices_order_and_excluded_targets():
    compared = build("比较窦房结和房颤的区别", CATALOGUE)
    data = compared.model_dump()
    data["subquestions"][0]["targets"] = ["AFIB", "SAN"]
    with pytest.raises(PlanContractError, match="first-occurrence"):
        validate(QuestionPlan.model_validate(data), CATALOGUE)

    data = compared.model_dump()
    data["subquestions"][0]["mentions"][0]["surface"] = "错误的名字"
    with pytest.raises(PlanContractError, match="surface"):
        validate(QuestionPlan.model_validate(data), CATALOGUE)

    excluded = build("不要解释窦房结，房颤是什么意思？", CATALOGUE)
    data = excluded.model_dump()
    data["subquestions"][0]["targets"] = ["AFIB", "SAN"]
    with pytest.raises(PlanContractError, match="excluded entity in targets"):
        validate(QuestionPlan.model_validate(data), CATALOGUE)

    data = compared.model_dump()
    data["subquestions"][0]["mentions"][0]["clause"] = 99
    with pytest.raises(PlanContractError, match="mention clause"):
        validate(QuestionPlan.model_validate(data), CATALOGUE)


def test_plan_and_report_are_serializable_and_deterministic():
    question = "房颤是什么？它有哪些典型表现？"
    first = build(question, CATALOGUE)
    second = build(question, CATALOGUE)
    assert first == second
    assert first.model_dump_json() == second.model_dump_json()
    assert QuestionPlan.model_validate_json(first.model_dump_json()) == first
    assert json.loads(first.model_dump_json())["subquestions"][1]["antecedent"] == 0

    prior = [{"index": 0, "status": "answered", "targets": ["AFIB"], "direct_evidence": ["ev"]}]
    one = validate(first, CATALOGUE, prior=prior)
    two = validate(second, CATALOGUE, prior=prior)
    assert one == two
    assert one.actual_targets == [["AFIB"], ["AFIB"]]
    assert one.model_dump_json() == two.model_dump_json()
    assert [item.index for item in one.changed()] == [1]
    assert one.reason_counts() == {"antecedent_inherited": 1}


def test_all_observed_spans_are_exact_slices_of_the_original_question():
    questions = [
        "在窦房结的背景下，房颤是什么意思？",
        "房颤是什么意思，窦房结只是背景。",
        "房颤和窦房结分别是什么？",
        "比较房颤和窦房结的区别。前者有什么特点？",
        "如果出现房颤，窦房结会怎样？",
        "不要解释窦房结，房颤是什么意思？",
    ]
    for question in questions:
        check_offsets(build(question, CATALOGUE))


def test_excluded_entity_cannot_reappear_as_an_explicit_target():
    plan = build("不要解释窦房结，房颤和窦房结分别是什么？", CATALOGUE)
    sub = plan.subquestions[0]
    assert [m.role for m in sub.mentions] == ["excluded", "target", "target"]
    assert sub.targets == ["AFIB"]
    assert "SAN" not in sub.targets
    check_offsets(plan)


@pytest.mark.parametrize(
    "question",
    [
        "“房颤是什么？”",
        "““房颤是什么？””",
        "（房颤是什么？）",
        "（房颤是什么）？",
        "\u3000房颤是什么？\u3000",
    ],
)
def test_wrapper_and_unicode_space_trimming_keeps_absolute_offsets(question):
    plan = build(question, CATALOGUE)
    assert len(plan.subquestions) == 1
    sub = plan.subquestions[0]
    assert sub.text == "房颤是什么"
    assert question[sub.start : sub.end] == sub.text
    assert sub.targets == ["AFIB"]
    assert [m.role for m in sub.mentions] == ["target"]
    check_offsets(plan)


@pytest.mark.parametrize(
    "question",
    [
        "房颤是什么？（请简要回答）",
        "房颤是什么？\u3000（请简要回答）\u3000",
    ],
)
def test_parenthetical_instruction_after_question_is_not_a_subquestion(question):
    plan = build(question, CATALOGUE)
    assert [sub.text for sub in plan.subquestions] == ["房颤是什么"]
    check_offsets(plan)


def test_punctuation_only_span_is_skipped():
    plan = build("房颤是什么？……", CATALOGUE)
    assert [sub.text for sub in plan.subquestions] == ["房颤是什么"]
    check_offsets(plan)


@pytest.mark.parametrize(
    "question",
    ["除此之外房颤还有什么表现？", "房颤无需治疗吗？"],
)
def test_bare_discourse_and_modal_cues_do_not_exclude_the_main_target(question):
    plan = build(question, CATALOGUE)
    sub = plan.subquestions[0]
    assert sub.targets == ["AFIB"]
    assert [m.role for m in sub.mentions] == ["target"]
    assert sub.exclusions == []
    check_offsets(plan)


def test_exclusion_cue_only_excludes_its_following_object():
    plan = build("房颤不要解释窦房结", CATALOGUE)
    sub = plan.subquestions[0]
    assert [(m.surface, m.role) for m in sub.mentions] == [
        ("房颤", "target"),
        ("窦房结", "excluded"),
    ]
    assert sub.targets == ["AFIB"]
    assert [q.text for q in sub.exclusions] == ["不要解释窦房结"]
    assert sub.exclusions[0].entity_ids == ["SAN"]
    check_offsets(plan)


def test_exclusion_verb_with_an_object_still_excludes():
    plan = build("房颤无需解释窦房结吗？", CATALOGUE)
    sub = plan.subquestions[0]
    assert sub.targets == ["AFIB"]
    assert [(m.surface, m.role) for m in sub.mentions] == [
        ("房颤", "target"),
        ("窦房结", "excluded"),
    ]
    assert sub.exclusions[0].entity_ids == ["SAN"]
    check_offsets(plan)


@pytest.mark.parametrize(
    "question",
    ["房颤有哪些不同的类型？", "房颤有哪些不同类型的表现？", "房颤的不同类型和表现有哪些？"],
)
def test_attributive_different_is_not_a_comparison(question):
    plan = build(question, CATALOGUE)
    sub = plan.subquestions[0]
    assert sub.intent != "comparison"
    assert [m.role for m in sub.mentions] == ["target"]
    assert sub.targets == ["AFIB"]
    check_offsets(plan)


@pytest.mark.parametrize(
    "question",
    ["房颤和窦房结有什么不同？", "房颤与窦房结的不同"],
)
def test_different_with_two_targets_is_still_a_comparison(question):
    plan = build(question, CATALOGUE)
    sub = plan.subquestions[0]
    assert sub.intent == "comparison"
    assert [m.role for m in sub.mentions] == ["comparison", "comparison"]
    assert sub.targets == ["AFIB", "SAN"]
    check_offsets(plan)

def test_validator_rejects_out_of_range_span_after_build():
    plan = build("房颤是什么？", CATALOGUE)
    data = plan.model_dump()
    question = "房颤是什么？"
    data["subquestions"][0]["end"] = len(question) + 1
    corrupted = QuestionPlan.model_validate(data)
    with pytest.raises(PlanContractError, match="bad span") as error:
        validate(corrupted, CATALOGUE)
    assert question not in str(error.value)


def test_validator_rejects_cyclic_antecedent_as_must_be_earlier():
    plan = build("房颤是什么？它有哪些典型表现？", CATALOGUE)
    data = plan.model_dump()
    data["subquestions"][0]["antecedent"] = 1
    corrupted = QuestionPlan.model_validate(data)
    with pytest.raises(PlanContractError, match="earlier subquestion"):
        validate(corrupted, CATALOGUE)
