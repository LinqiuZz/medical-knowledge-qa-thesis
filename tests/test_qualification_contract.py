"""Contract tests for the issue #8 evidence-qualification seam.

All data here is synthetic: no frozen benchmark question, gold answer or
private receipt is read.  Tests assert both positive and negative bindings and
that hard conditions never become model-overridable 'semantic uncertainty'.
"""

from __future__ import annotations

import copy

import pytest

from app.qualification import (
    HARD_REASONS,
    REASON_DESCRIPTIONS,
    REVIEWABLE_REASONS,
    Constraint,
    EvidenceSpan,
    PublishedSnapshot,
    Subquestion,
    may_override_with_semantic_review,
    is_hard_reason,
    qualify,
)

ALIASES = {
    "a": ("甲酶", "甲"),
    "b": ("乙酶", "乙"),
    "c": ("丙酶", "丙"),
    "d": ("丁酶", "丁"),
    "e": ("戊酶", "戊"),
}
REVISION = "r1"


def snapshot(*, aliases=None, withdrawn=(), relations=(), ids=("p1",)):
    return PublishedSnapshot(
        revisions={candidate_id: REVISION for candidate_id in ids},
        withdrawn=frozenset(withdrawn),
        aliases=ALIASES if aliases is None else aliases,
        relations=tuple(relations),
    )


def candidate(
    summary,
    *,
    id="p1",
    revision=REVISION,
    entities=("a",),
    relations=(),
):
    return {
        "id": id,
        "revision": revision,
        "entities": list(entities),
        "summary": summary,
        "relations": list(relations),
    }


def question(constraint, *, target="a", excluded=(), aliases=()):
    return Subquestion(
        text="合成验收用子问",
        target=target,
        constraints=(constraint,),
        excluded=tuple(excluded),
        aliases=tuple(aliases),
    )


def reason_of(summary, constraint, **kwargs):
    snap = kwargs.pop("snap", None) or snapshot()
    entities = kwargs.pop("entities", ("a",))
    relations = kwargs.pop("relations", ())
    q = kwargs.pop("q", None) or question(constraint)
    result = qualify(q, snap, [candidate(summary, entities=entities, relations=relations)])
    assert result.candidate_count == 1
    return result.verdicts[0], result


# ---------------------------------------------------------------------------
# Determinism, order and immutability of the ordered candidate list
# ---------------------------------------------------------------------------


def test_repeated_qualification_is_deterministic_and_does_not_mutate_candidates():
    candidates = [
        candidate("无关句。甲酶抑制乙酶。", id="p1"),
        candidate("乙酶抑制甲酶。", id="p2"),
        candidate("甲酶属于转移酶。", id="p3"),
        candidate("甲酶抑制乙酶。", id="p4"),
    ]
    before = copy.deepcopy(candidates)
    q = question(Constraint(predicate="抑制", value="乙酶"))

    first = qualify(q, snapshot(ids=("p1", "p2", "p3", "p4")), candidates, budget=4)
    second = qualify(q, snapshot(ids=("p1", "p2", "p3", "p4")), candidates, budget=4)

    assert first == second
    assert candidates == before
    assert first.candidate_count == len(candidates) == 4
    assert first.candidate_budget == 4
    assert [v.candidate_id for v in first.verdicts] == [c["id"] for c in candidates]
    assert [v.reason for v in first.verdicts] == [
        "supported",
        "direction_conflict",
        "semantic_uncertain",
        "supported",
    ]
    assert first.eligible_ids == ("p1", "p4")
    assert first.main_reason == "supported"
    assert all(v.span is not None for v in first.verdicts if v.eligible)
    assert all(v.span is None for v in first.verdicts if not v.eligible)
    # Empty candidate list is a pure empty result (no invented candidates).
    empty = qualify(q, snapshot(), [])
    assert empty.verdicts == () and empty.candidate_count == 0


def test_eligible_verdict_has_exact_replayable_source_span():
    text = "无关句。甲酶可抑制乙酶。另一句。"
    verdict, result = reason_of(text, Constraint(predicate="抑制", value="乙酶"))
    span = verdict.span

    assert isinstance(span, EvidenceSpan)
    assert verdict.eligible and verdict.reason == "supported"
    assert not verdict.hard and not verdict.reviewable
    assert span.candidate_id == "p1" and span.revision == REVISION
    assert span.sentence_index == 1
    assert span.quote == "甲酶可抑制乙酶"
    assert text[span.start : span.end] == span.quote
    assert verdict.as_dict()["quote"] == span.quote
    assert result.main_reason == "supported"
    assert result.any_eligible


def test_main_reason_prefers_hard_violation_over_semantic_uncertainty():
    candidates = [
        candidate("甲酶属于转移酶。", id="p1"),
        candidate("甲酶抑制乙酶、丙酶和丁酶。", id="p2"),
    ]
    q = question(Constraint(predicate="抑制", quantity=2))
    result = qualify(q, snapshot(ids=("p1", "p2")), candidates)

    assert result.main_reason == "quantity_conflict"
    assert result.verdicts[0].reason == "semantic_uncertain"
    assert result.verdicts[1].reason == "quantity_conflict"
    assert result.reviewable_ids == ("p1",)


# ---------------------------------------------------------------------------
# Same-clause binding: direction, cross-sentence join, quantity, negation
# ---------------------------------------------------------------------------


@pytest.mark.parametrize(
    "summary",
    [
        "乙酶抑制甲酶。",
        "甲酶被乙酶抑制。",
    ],
)
def test_predicate_direction_conflict_is_hard(summary):
    verdict, _ = reason_of(summary, Constraint(predicate="抑制", value="乙酶"))
    assert not verdict.eligible
    assert verdict.reason == "direction_conflict"
    assert verdict.hard and not verdict.reviewable


def test_structured_relation_direction_is_checked_even_with_ambiguous_text():
    # The text is neutral; the published edge points the opposite way.
    relations = [{"subject": "b", "predicate": "抑制", "object": "a"}]
    verdict, _ = reason_of(
        "甲酶和乙酶之间含有该关系。",
        Constraint(predicate="抑制", value="乙酶"),
        relations=relations,
    )
    assert verdict.reason == "direction_conflict"
    assert verdict.hard and not verdict.reviewable


def test_cross_sentence_or_clause_join_is_not_eligible():
    for text in (
        "甲酶可以抑制。乙酶参与代谢。",
        "甲酶属于转移酶，抑制乙酶。",
    ):
        verdict, _ = reason_of(text, Constraint(predicate="抑制", value="乙酶"))
        assert not verdict.eligible
        assert verdict.reason == "cross_sentence"
        assert verdict.hard and not verdict.reviewable
    # The same pieces inside one sentence still qualify: no blanket rejection.
    good, _ = reason_of("甲酶属于转移酶。甲酶抑制乙酶。", Constraint(predicate="抑制", value="乙酶"))
    assert good.eligible


@pytest.mark.parametrize(
    ("summary", "quantity", "expected"),
    [
        ("甲酶抑制乙酶和丙酶。", 2, "supported"),
        ("甲酶抑制乙酶、丙酶和丁酶。", 2, "quantity_conflict"),
        ("甲酶抑制乙酶。", 2, "quantity_conflict"),
        ("甲酶抑制乙酶和丙酶。甲酶也抑制丁酶。", 3, "quantity_conflict"),
    ],
)
def test_quantity_must_match_the_same_clause_exactly(summary, quantity, expected):
    verdict, _ = reason_of(summary, Constraint(predicate="抑制", quantity=quantity))
    assert verdict.reason == expected
    assert verdict.eligible is (expected == "supported")
    if expected != "supported":
        assert verdict.hard and not verdict.reviewable


def test_negation_conflict_and_requested_negation():
    positive = question(Constraint(predicate="抑制", value="乙酶"))
    negative = question(Constraint(predicate="抑制", value="乙酶", negated=True))

    positive_v, _ = reason_of("甲酶不抑制乙酶。", positive.constraints[0], q=positive)
    assert positive_v.reason == "negation_conflict" and positive_v.hard

    negative_ok, _ = reason_of("甲酶不抑制乙酶。", negative.constraints[0], q=negative)
    assert negative_ok.eligible

    negative_bad, _ = reason_of("甲酶抑制乙酶。", negative.constraints[0], q=negative)
    assert negative_bad.reason == "negation_conflict" and negative_bad.hard


def test_modifier_and_qualifier_are_bound_in_the_same_clause():
    modifier = Constraint(predicate="抑制", value="乙酶", modifier="便携型")
    good, _ = reason_of("便携型甲酶抑制乙酶。", modifier)
    assert good.eligible

    bad, _ = reason_of("甲酶抑制乙酶。它是便携型。", modifier)
    assert bad.reason == "qualifier_conflict" and bad.hard

    qualifier = Constraint(predicate="抑制", value="乙酶", qualifier="空腹")
    assert reason_of("空腹时甲酶抑制乙酶。", qualifier)[0].eligible
    missing, _ = reason_of("甲酶抑制乙酶。", qualifier)
    assert missing.reason == "qualifier_conflict" and missing.hard


def test_numeric_value_conflict_is_hard_not_semantic_uncertainty():
    verdict, _ = reason_of("甲酶有3个亚基。", Constraint(predicate="有", value="4"))
    assert verdict.reason == "value_conflict"
    assert verdict.hard and not verdict.reviewable


# ---------------------------------------------------------------------------
# Homonyms, unique relations and multi-parent relations
# ---------------------------------------------------------------------------


@pytest.mark.parametrize(
    ("registered_id", "input_value"),
    [
        ("ABC", "ABC"),
        ("ABC", "abc"),
        ("abc", "ABC"),
        ("abc", "ＡＢＣ"),
        ("abc", "abc"),
    ],
)
def test_object_id_case_and_width_matching_keeps_structured_conflict(
    registered_id, input_value
):
    verdict, _ = reason_of(
        f"甲酶抑制{input_value}。",
        Constraint(predicate="抑制", value=input_value),
        snap=snapshot(aliases={**ALIASES, registered_id: ("别名",)}),
        relations=[{"subject": "a", "predicate": "抑制", "object": "b"}],
    )
    assert verdict.reason == "value_conflict"
    assert verdict.hard and not verdict.reviewable


def test_ambiguous_case_colliding_object_ids_are_never_guessed():
    snap = snapshot(aliases={**ALIASES, "ABC": ("丙酶",), "abc": ("丁酶",)})
    # Exact raw ID resolves unambiguously to ABC.
    exact_conflict, _ = reason_of(
        "甲酶抑制ABC。",
        Constraint(predicate="抑制", value="ABC"),
        snap=snap,
        relations=[{"subject": "a", "predicate": "抑制", "object": "abc"}],
    )
    assert exact_conflict.reason == "value_conflict"

    exact_match, _ = reason_of(
        "甲酶抑制ABC。",
        Constraint(predicate="抑制", value="ABC"),
        snap=snap,
        relations=[{"subject": "a", "predicate": "抑制", "object": "ABC"}],
    )
    assert exact_match.eligible

    # Fullwidth/mixed-case input cannot pick between ABC and abc.
    ambiguous_matching_one, _ = reason_of(
        "甲酶抑制ＡＢＣ。",
        Constraint(predicate="抑制", value="ＡＢＣ"),
        snap=snap,
        relations=[{"subject": "a", "predicate": "抑制", "object": "ABC"}],
    )
    assert not ambiguous_matching_one.eligible
    assert ambiguous_matching_one.reason == "ambiguous_relation"

    ambiguous_conflict, _ = reason_of(
        "甲酶抑制ＡＢＣ。",
        Constraint(predicate="抑制", value="ＡＢＣ"),
        snap=snap,
        relations=[{"subject": "a", "predicate": "抑制", "object": "b"}],
    )
    assert not ambiguous_conflict.eligible
    assert ambiguous_conflict.reason == "value_conflict"


def test_exact_id_match_is_isolated_from_other_entities_normalized_aliases():
    snap = snapshot(
        aliases={**ALIASES, "ABC": ("丙酶",), "abc": ("丁酶", "abc")}
    )
    conflict, _ = reason_of(
        "甲酶抑制ABC。",
        Constraint(predicate="抑制", value="ABC"),
        snap=snap,
        relations=[{"subject": "a", "predicate": "抑制", "object": "abc"}],
    )
    assert not conflict.eligible
    assert conflict.reason == "value_conflict"
    assert conflict.hard and not conflict.reviewable

    exact, _ = reason_of(
        "甲酶抑制ABC。",
        Constraint(predicate="抑制", value="ABC"),
        snap=snap,
        relations=[{"subject": "a", "predicate": "抑制", "object": "ABC"}],
    )
    assert exact.eligible

    # A folded ID colliding with another entity's alias is ambiguous, not guessed.
    folded_alias_snap = snapshot(
        aliases={**ALIASES, "ABC": ("丙酶",), "d": ("丁酶", "abc")}
    )
    ambiguous, _ = reason_of(
        "甲酶抑制abc。",
        Constraint(predicate="抑制", value="abc"),
        snap=folded_alias_snap,
        relations=[{"subject": "a", "predicate": "抑制", "object": "ABC"}],
    )
    assert not ambiguous.eligible
    assert ambiguous.reason == "ambiguous_relation"


@pytest.mark.parametrize(
    ("summary", "value", "expected_reason", "expected_eligible"),
    [
        ("甲酶有7mg。", "7g", "value_conflict", False),
        ("甲酶有7mg。", "0.007g", "supported", True),
        ("甲酶有7mg/mL。", "7mg", "value_conflict", False),
        ("甲酶有1000ms。", "1s", "supported", True),
        ("甲酶有7mV。", "7", "value_insufficient", False),
        ("甲酶有7。", "7mV", "value_insufficient", False),
        ("甲酶有7xyz。", "7xyz", "value_insufficient", False),
        ("甲酶有7xyz。", "7", "value_insufficient", False),
        ("甲酶有7。", "7xyz", "value_insufficient", False),
        ("甲酶有5mg-7mg。", "6mg", "supported", True),
        ("甲酶有5mg-7mg。", "-7mg", "value_conflict", False),
        ("甲酶有5次-7次。", "6次", "supported", True),
        ("甲酶有5次-7次。", "-7次", "value_conflict", False),
        ("甲酶有7℃。", "280.15K", "supported", True),
        ("甲酶有7℃。", "7K", "value_conflict", False),
    ],
)
def test_structured_numeric_semantics_are_hard_and_not_reviewable(
    summary, value, expected_reason, expected_eligible
):
    verdict, _ = reason_of(summary, Constraint(predicate="有", value=value))
    assert verdict.reason == expected_reason
    assert verdict.eligible is expected_eligible
    if expected_eligible:
        assert not verdict.hard
    else:
        assert verdict.hard and not verdict.reviewable
        assert not may_override_with_semantic_review(verdict.reason)


def test_value_insufficient_is_a_hard_reason_not_a_soft_uncertainty():
    assert "value_insufficient" in HARD_REASONS
    assert "value_insufficient" in REASON_DESCRIPTIONS
    assert "value_insufficient" not in REVIEWABLE_REASONS
    assert is_hard_reason("value_insufficient")
    assert not may_override_with_semantic_review("value_insufficient")
    verdict, result = reason_of("甲酶有7mg。", Constraint(predicate="有", value="7"))
    assert verdict.reason == "value_insufficient"
    assert verdict.hard and not verdict.reviewable
    assert result.reviewable_ids == ()


# ---------------------------------------------------------------------------
# Homonyms, unique relations and multi-parent relations
# ---------------------------------------------------------------------------


def test_shared_target_name_is_ambiguous_and_never_guessed():
    snap = PublishedSnapshot(
        revisions={"p1": REVISION},
        aliases={"a": ("甲",), "a2": ("甲",), "b": ("乙酶",)},
    )
    q = question(Constraint(predicate="抑制", value="乙酶"))
    verdict = qualify(q, snap, [candidate("甲抑制乙酶。")]).verdicts[0]
    assert verdict.reason == "ambiguous_subject"
    assert verdict.hard and not verdict.reviewable

    # A unique longer alias still binds the same target (ambiguity is per name).
    snap_long = PublishedSnapshot(
        revisions={"p1": REVISION},
        aliases={"a": ("甲酶", "甲"), "a2": ("甲",), "b": ("乙酶",)},
    )
    verdict_long = qualify(q, snap_long, [candidate("甲酶抑制乙酶。")]).verdicts[0]
    assert verdict_long.eligible


def test_unique_relation_is_eligible_but_multiple_parents_are_ambiguous():
    edge = ("a", "直接上位表型", "b")
    snap_one = snapshot(relations=(edge,))
    ok, _ = reason_of(
        "甲酶的直接上位表型是乙酶。",
        Constraint(predicate="直接上位表型", value="乙酶", unique=True),
        snap=snap_one,
        relations=[{"subject": "a", "predicate": "直接上位表型", "object": "b"}],
    )
    assert ok.eligible

    snap_many = snapshot(relations=(edge, ("a", "直接上位表型", "c")))
    bad, _ = reason_of(
        "甲酶的直接上位表型是乙酶。",
        Constraint(predicate="直接上位表型", value="乙酶", unique=True),
        snap=snap_many,
        relations=[{"subject": "a", "predicate": "直接上位表型", "object": "b"}],
    )
    assert bad.reason == "ambiguous_relation"
    assert bad.hard and not bad.reviewable

    # A non-unique ask may explicitly enumerate the two published parents.
    both, _ = reason_of(
        "甲酶的直接上位表型是乙酶和丙酶。",
        Constraint(predicate="直接上位表型", quantity=2),
        relations=[
            {"subject": "a", "predicate": "直接上位表型", "object": "b"},
            {"subject": "a", "predicate": "直接上位表型", "object": "c"},
        ],
    )
    assert both.eligible


# ---------------------------------------------------------------------------
# Publication snapshot, subject conflict and explicit exclusion are hard
# ---------------------------------------------------------------------------


def test_publication_snapshot_blocks_unpublished_withdrawn_and_stale_revision():
    q = question(Constraint(predicate="抑制", value="乙酶"))
    good = candidate("甲酶抑制乙酶。")

    unpublished = qualify(q, PublishedSnapshot(revisions={}), [good]).verdicts[0]
    assert unpublished.reason == "unpublished" and unpublished.hard

    withdrawn = qualify(
        q, snapshot(withdrawn=("p1",)), [good]
    ).verdicts[0]
    assert withdrawn.reason == "withdrawn" and withdrawn.hard

    stale = qualify(q, snapshot(), [dict(good, revision="r0")]).verdicts[0]
    assert stale.reason == "revision_mismatch" and stale.hard

    for verdict in (unpublished, withdrawn, stale):
        assert not verdict.reviewable
        assert not may_override_with_semantic_review(verdict.reason)


def test_subject_conflict_and_explicit_exclusion_are_hard():
    q = question(Constraint(predicate="抑制", value="乙酶"))
    wrong_subject = qualify(q, snapshot(), [candidate("乙酶抑制甲酶。", entities=("b",))]).verdicts[0]
    assert wrong_subject.reason == "subject_conflict" and wrong_subject.hard

    q_excluded = question(Constraint(predicate="抑制", value="乙酶"), excluded=("b",))
    excluded = qualify(
        q_excluded, snapshot(), [candidate("甲酶抑制乙酶。", entities=("a", "b"))]
    ).verdicts[0]
    assert excluded.reason == "explicit_exclusion" and excluded.hard

    q_target_excluded = question(Constraint(predicate="抑制"), excluded=("a",))
    target_excluded = qualify(
        q_target_excluded, snapshot(), [candidate("甲酶抑制乙酶。")]
    ).verdicts[0]
    assert target_excluded.reason == "explicit_exclusion" and target_excluded.hard


# ---------------------------------------------------------------------------
# Direct relation value vs endpoint attribute; uncertainty boundary
# ---------------------------------------------------------------------------


def test_direct_relation_value_does_not_answer_an_endpoint_attribute():
    relation_text = "甲酶的输入模块是乙酶。"
    direct = qualify(
        question(Constraint(predicate="输入模块", value="乙酶")),
        snapshot(),
        [candidate(relation_text)],
    ).verdicts[0]
    assert direct.eligible

    # Asking about the endpoint's own attribute must not borrow the relation
    # sentence (whose primary subject is a, not b).
    attr_q = question(Constraint(predicate="作用"), target="b")
    borrowed = qualify(
        attr_q, snapshot(), [candidate(relation_text, entities=("a", "b"))]
    ).verdicts[0]
    assert not borrowed.eligible
    assert borrowed.reason == "subject_conflict" and borrowed.hard

    own = qualify(
        attr_q, snapshot(), [candidate("乙酶的作用是催化反应。", entities=("b",))]
    ).verdicts[0]
    assert own.eligible


def test_semantic_uncertainty_is_the_only_reviewable_bucket():
    verdict, result = reason_of(
        "甲酶属于转移酶。", Constraint(predicate="抑制", value="乙酶")
    )
    assert verdict.reason == "semantic_uncertain"
    assert verdict.reviewable and not verdict.hard and not verdict.eligible
    assert result.reviewable_ids == ("p1",)
    assert may_override_with_semantic_review(verdict.reason)
    assert not is_hard_reason(verdict.reason)

    assert HARD_REASONS.isdisjoint(REVIEWABLE_REASONS)
    assert set(REASON_DESCRIPTIONS) == HARD_REASONS | REVIEWABLE_REASONS | {"supported"}
    assert is_hard_reason("unpublished")
    assert is_hard_reason("subject_conflict")
    assert is_hard_reason("explicit_exclusion")
    assert is_hard_reason("quantity_conflict")
    # None of the hard groups can be upgraded to eligible by a semantic pass.
    for reason in (
        "unpublished",
        "withdrawn",
        "revision_mismatch",
        "explicit_exclusion",
        "ambiguous_subject",
        "ambiguous_relation",
        "subject_conflict",
        "direction_conflict",
        "negation_conflict",
        "quantity_conflict",
        "value_conflict",
        "qualifier_conflict",
        "cross_sentence",
    ):
        assert reason in HARD_REASONS
        assert not may_override_with_semantic_review(reason)


# ---------------------------------------------------------------------------
# Review regressions: passive orientation, alias negation, empty predicate and
# repeated predicate occurrences.
# ---------------------------------------------------------------------------


@pytest.mark.parametrize(
    "summary",
    ["乙酶被甲酶抑制。", "乙酶由甲酶抑制。", "乙酶可被甲酶抑制。"],
)
def test_forward_passive_with_target_as_agent_is_eligible(summary):
    # value 被/由 target verb asserts target -> value: no other subject
    # mention may turn that into a subject or direction conflict.
    verdict, _ = reason_of(summary, Constraint(predicate="抑制", value="乙酶"))
    assert verdict.eligible and verdict.reason == "supported"
    assert verdict.span is not None and verdict.span.quote == summary.rstrip("。")


@pytest.mark.parametrize("summary", ["甲酶由乙酶抑制。"])
def test_reverse_passive_with_value_as_agent_stays_direction_conflict(summary):
    # target 被/由 value verb asserts value -> target: still reversed.
    verdict, _ = reason_of(summary, Constraint(predicate="抑制", value="乙酶"))
    assert not verdict.eligible
    assert verdict.reason == "direction_conflict"
    assert verdict.hard and not verdict.reviewable


def test_negation_ignores_bu_inside_entity_aliases():
    aliases = {
        "arr": ("心律不齐", "心律失常"),
        "pacer": ("异常起搏",),
        "adr": ("不良反应",),
        "allergy": ("过敏反应",),
    }
    snap = PublishedSnapshot(revisions={"p1": REVISION}, aliases=aliases)

    arrhythmia = qualify(
        Subquestion(
            text="合成验收用子问",
            target="arr",
            constraints=(Constraint(predicate="是", value="异常起搏"),),
        ),
        snap,
        [candidate("心律不齐是异常起搏引起的。", entities=("arr",))],
    ).verdicts[0]
    assert arrhythmia.eligible, arrhythmia.reason

    adverse = qualify(
        Subquestion(
            text="合成验收用子问",
            target="adr",
            constraints=(Constraint(predicate="包括", value="过敏反应"),),
        ),
        snap,
        [candidate("不良反应包括过敏反应。", entities=("adr",))],
    ).verdicts[0]
    assert adverse.eligible, adverse.reason


def test_empty_predicate_fast_path_requires_every_other_field_default():
    # The target-only fast path is still valid when nothing else is asked.
    plain, _ = reason_of("甲酶抑制乙酶。", Constraint())
    assert plain.eligible

    for constraint in (
        Constraint(value="乙酶"),
        Constraint(quantity=2),
        Constraint(negated=True),
        Constraint(modifier="便携型"),
        Constraint(qualifier="空腹"),
        Constraint(unique=True),
    ):
        verdict, _ = reason_of("甲酶抑制乙酶。", constraint)
        assert not verdict.eligible, constraint
        assert verdict.reason != "supported"

    # Even a satisfied extra field must not take the target-only fast path.
    satisfied, _ = reason_of("便携型甲酶抑制乙酶。", Constraint(modifier="便携型"))
    assert not satisfied.eligible
    assert satisfied.reason == "semantic_uncertain"


def test_earlier_hard_failure_suppresses_later_predicate_success():
    # The first occurrence fails the modifier binding; the later occurrence
    # is locally clean but must not erase that already accumulated HARD code.
    verdict, _ = reason_of(
        "甲酶抑制而便携型甲酶抑制乙酶。",
        Constraint(predicate="抑制", value="乙酶", modifier="便携型"),
    )
    assert not verdict.eligible
    assert verdict.reason == "qualifier_conflict"
    assert verdict.hard and not verdict.reviewable


def test_real_hard_verdict_is_never_semantic_reviewable():
    hard, _ = reason_of(
        "乙酶抑制甲酶。", Constraint(predicate="抑制", value="乙酶")
    )
    assert hard.reason == "direction_conflict" and hard.hard
    assert not hard.reviewable and hard.span is None
    assert not may_override_with_semantic_review(hard.reason)

    soft, result = reason_of(
        "甲酶属于转移酶。", Constraint(predicate="抑制", value="乙酶")
    )
    assert soft.reason == "semantic_uncertain" and soft.reviewable
    assert may_override_with_semantic_review(soft.reason)
    assert result.reviewable_ids == ("p1",)


def test_same_published_candidate_differs_by_subquestion_constraint():
    # One passage, one snapshot: eligibility belongs to the subquestion, not
    # to the candidate alone.  #19 relies on this to qualify each subquestion
    # over the same ordered candidate pool independently.
    candidates = [candidate("甲酶抑制乙酶。")]
    snap = snapshot()
    yes = qualify(
        question(Constraint(predicate="抑制", value="乙酶")), snap, candidates
    )
    no = qualify(
        question(Constraint(predicate="抑制", quantity=2)), snap, candidates
    )
    assert yes.verdicts[0].eligible
    assert not no.verdicts[0].eligible
    assert no.verdicts[0].reason == "quantity_conflict"
    assert no.verdicts[0].hard and not no.verdicts[0].reviewable


# Issue #20 B02: clause-order invariance, same-target direct conflict,
# clause-local vs structured hard separation, and #31 negation/numeric rules.
# ---------------------------------------------------------------------------


@pytest.mark.parametrize(
    ("constraint", "expected_eligible", "expected_reason"),
    [
        (Constraint(predicate="抑制", value="乙酶"), True, "supported"),
        (Constraint(predicate="抑制", value="丙酶", negated=True), True, "supported"),
        (Constraint(predicate="抑制", value="丙酶", negated=False), False, "negation_conflict"),
        (Constraint(predicate="抑制"), True, "supported"),
    ],
)
def test_b02_clause_order_invariance_on_mixed_polarity_targets(
    constraint, expected_eligible, expected_reason
):
    forward_text = "甲酶抑制乙酶，甲酶不抑制丙酶。"
    reverse_text = "甲酶不抑制丙酶，甲酶抑制乙酶。"

    forward, _ = reason_of(forward_text, constraint)
    reverse, _ = reason_of(reverse_text, constraint)

    assert forward.eligible is reverse.eligible is expected_eligible
    assert forward.reason == reverse.reason == expected_reason
    assert forward.hard is reverse.hard is (not expected_eligible)
    assert forward.reviewable is reverse.reviewable is False


@pytest.mark.parametrize(
    ("forward_text", "reverse_text", "constraint", "expected_reason"),
    [
        (
            "甲酶抑制乙酶，甲酶不抑制乙酶。",
            "甲酶不抑制乙酶，甲酶抑制乙酶。",
            Constraint(predicate="抑制", value="乙酶"),
            "negation_conflict",
        ),
        (
            "甲酶抑制乙酶，甲酶不抑制乙酶。",
            "甲酶不抑制乙酶，甲酶抑制乙酶。",
            Constraint(predicate="抑制", value="乙酶", negated=True),
            "negation_conflict",
        ),
        (
            "甲酶抑制乙酶，甲酶不抑制乙酶。",
            "甲酶不抑制乙酶，甲酶抑制乙酶。",
            Constraint(predicate="抑制"),
            "negation_conflict",
        ),
        (
            "甲酶抑制乙酶，乙酶抑制甲酶。",
            "乙酶抑制甲酶，甲酶抑制乙酶。",
            Constraint(predicate="抑制", value="乙酶"),
            "direction_conflict",
        ),
        (
            "甲酶抑制乙酶，甲酶被乙酶抑制。",
            "甲酶被乙酶抑制，甲酶抑制乙酶。",
            Constraint(predicate="抑制", value="乙酶"),
            "direction_conflict",
        ),
        (
            "甲酶有4个亚基，甲酶有3个亚基。",
            "甲酶有3个亚基，甲酶有4个亚基。",
            Constraint(predicate="有", value="4"),
            "value_conflict",
        ),
        (
            "甲酶抑制乙酶和丙酶，甲酶抑制乙酶。",
            "甲酶抑制乙酶，甲酶抑制乙酶和丙酶。",
            Constraint(predicate="抑制", quantity=2),
            "quantity_conflict",
        ),
    ],
)
def test_b02_same_target_direct_conflict_is_hard_in_both_clause_orders(
    forward_text, reverse_text, constraint, expected_reason
):
    forward, _ = reason_of(forward_text, constraint)
    reverse, _ = reason_of(reverse_text, constraint)

    assert forward.eligible is False and reverse.eligible is False
    assert forward.reason == reverse.reason == expected_reason
    assert forward.hard is True and reverse.hard is True
    assert forward.reviewable is False and reverse.reviewable is False
    assert not may_override_with_semantic_review(forward.reason)


def test_b02_structured_relation_hard_limit_stays_separate_from_clause_local_reasons():
    constraint = Constraint(predicate="抑制", value="乙酶")
    reverse_edge = [{"subject": "b", "predicate": "抑制", "object": "a"}]
    wrong_value_edge = [{"subject": "a", "predicate": "抑制", "object": "c"}]

    for text in ("甲酶抑制乙酶，甲酶不抑制丙酶。", "甲酶不抑制丙酶，甲酶抑制乙酶。"):
        clean, _ = reason_of(text, constraint)
        assert clean.eligible and clean.reason == "supported"

        dir_bad, _ = reason_of(text, constraint, relations=reverse_edge)
        assert not dir_bad.eligible
        assert dir_bad.reason == "direction_conflict"
        assert dir_bad.hard and not dir_bad.reviewable
        assert dir_bad.detail == "structured relation check failed"

        val_bad, _ = reason_of(text, constraint, relations=wrong_value_edge)
        assert not val_bad.eligible
        assert val_bad.reason == "value_conflict"
        assert val_bad.hard and not val_bad.reviewable
        assert val_bad.detail == "structured relation check failed"


def test_b02_pr31_negation_scope_and_numeric_hard_limits_hold():
    positive = Constraint(predicate="抑制", value="乙酶")
    negative = Constraint(predicate="抑制", value="乙酶", negated=True)

    # Long negation is not truncated by a fixed window; contrast/coordination stops scope.
    for text in (
        "甲酶并不会在正常生理状态下抑制乙酶。",
        "甲酶并未在正常生理状态下抑制乙酶。",
        "甲酶并非抑制乙酶。",
    ):
        v, _ = reason_of(text, positive)
        assert v.reason == "negation_conflict" and v.hard and not v.reviewable
        assert reason_of(text, negative)[0].eligible

    for text in ("甲酶不含铁但抑制乙酶。", "甲酶不结合铁并抑制乙酶。"):
        assert reason_of(text, positive)[0].eligible
        v, _ = reason_of(text, negative)
        assert v.reason == "negation_conflict" and v.hard

    # Whole-token numeric boundaries, ranges, thousands, and signed numbers.
    for text, value, expected in (
        ("甲酶有14个亚基。", "4", "value_conflict"),
        ("甲酶有4.5个亚基。", "4", "value_conflict"),
        ("甲酶有1,000个亚基。", "1000", "supported"),
        ("甲酶有5mg-7mg。", "7mg", "supported"),
        ("甲酶有5mg-7mg。", "-7mg", "value_conflict"),
        ("甲酶有-7个亚基。", "7", "value_conflict"),
        ("甲酶有－７个亚基。", "-7", "supported"),
    ):
        v, _ = reason_of(text, Constraint(predicate="有", value=value))
        assert v.reason == expected, (text, value)
        assert v.eligible is (expected == "supported")

    # Quantity hard conflict is not masked by a soft missing-value mismatch.
    qty_bad, _ = reason_of(
        "甲酶抑制丙酶。", Constraint(predicate="抑制", value="乙酶", quantity=2)
    )
    assert qty_bad.reason == "quantity_conflict" and qty_bad.hard and not qty_bad.reviewable


@pytest.mark.parametrize("value", ["0.002", "0.001", "2", "-3", "10"])
def test_scientific_dose_only_supports_the_complete_value(value):
    verdict, _ = reason_of("甲酶有2×10^-3 mg。", Constraint(predicate="有", value=value + " mg"))
    assert verdict.eligible is (value == "0.002")
    assert (verdict.reason == "supported") is (value == "0.002")


@pytest.mark.parametrize(
    ("summary", "expected"),
    [
        ("甲酶抑制丙酶。", "quantity_conflict"),
        ("甲酶抑制丙酶、丁酶和戊酶。", "quantity_conflict"),
        ("甲酶抑制丙酶和丁酶。", "semantic_uncertain"),
    ],
)
def test_quantity_conflict_cannot_be_hidden_by_a_soft_value_mismatch(summary, expected):
    # Asking for value 乙酶 makes value absent -> semantic_uncertain.  That soft
    # failure must not suppress an independent hard count mismatch; only the
    # row whose actual count equals the requested quantity stays reviewable.
    verdict, _ = reason_of(
        summary, Constraint(predicate="抑制", value="乙酶", quantity=2)
    )
    assert verdict.reason == expected
    assert verdict.eligible is False
    if expected == "quantity_conflict":
        assert verdict.hard and not verdict.reviewable
        assert not may_override_with_semantic_review(verdict.reason)
    else:
        assert not verdict.hard and verdict.reviewable
        assert may_override_with_semantic_review(verdict.reason)


def test_negation_scope_is_not_truncated_by_a_character_window():
    positive = Constraint(predicate="抑制", value="乙酶")
    negative = Constraint(predicate="抑制", value="乙酶", negated=True)
    for summary in (
        "甲酶并不会在正常生理状态下抑制乙酶。",
        "甲酶并未在正常生理状态下抑制乙酶。",
        "甲酶无法在正常生理状态下抑制乙酶。",
    ):
        verdict, _ = reason_of(summary, positive)
        assert verdict.reason == "negation_conflict", summary
        assert verdict.hard and not verdict.eligible
        accepted, _ = reason_of(summary, negative)
        assert accepted.eligible, summary


def test_negation_scope_stops_at_contrast_or_coordination():
    positive = Constraint(predicate="抑制", value="乙酶")
    negative = Constraint(predicate="抑制", value="乙酶", negated=True)
    for summary in (
        "甲酶不含铁但抑制乙酶。",
        "甲酶不结合铁并抑制乙酶。",
        "甲酶不结合铁而且抑制乙酶。",
    ):
        verdict, _ = reason_of(summary, positive)
        assert verdict.eligible, summary
        opposite, _ = reason_of(summary, negative)
        assert opposite.reason == "negation_conflict", summary
        assert opposite.hard


def test_negation_scope_does_not_split_the_negation_token_itself():
    positive = Constraint(predicate="抑制", value="乙酶")
    negative = Constraint(predicate="抑制", value="乙酶", negated=True)
    # 并非 contains 并: the coordination boundary must not strip it.
    verdict, _ = reason_of("甲酶并非抑制乙酶。", positive)
    assert verdict.reason == "negation_conflict" and verdict.hard
    accepted, _ = reason_of("甲酶并非抑制乙酶。", negative)
    assert accepted.eligible


def test_numeric_value_is_not_a_substring_of_another_number():
    constraint = Constraint(predicate="有", value="4")
    for summary in (
        "甲酶有14个亚基。",
        "甲酶有40个亚基。",
        "甲酶有4.5个亚基。",
        "14被甲酶有9个亚基。",
        "4.5被甲酶有9个亚基。",
    ):
        verdict, _ = reason_of(summary, constraint)
        assert verdict.reason == "value_conflict", summary
        assert verdict.hard and not verdict.reviewable


def test_equivalent_numeric_value_forms_are_supported():
    for summary in ("甲酶有4个亚基。", "甲酶有4.0个亚基。", "甲酶有04个亚基。"):
        verdict, _ = reason_of(summary, Constraint(predicate="有", value="4"))
        assert verdict.eligible and verdict.reason == "supported", summary


@pytest.mark.parametrize(
    "raw,value,expected_reason,expected_eligible",
    [
        ("5-7", "-7", "value_conflict", False),
        ("5-7", "7", "supported", True),
        ("5-7", "5", "supported", True),
        ("5\u22127", "-7", "value_conflict", False),
        ("5\u22127", "7", "supported", True),
        ("1,000", "1", "value_conflict", False),
        ("1,000", "1000", "supported", True),
        ("1,000", "1,000", "supported", True),
        ("1,234,567.50", "1234567.5", "supported", True),
        ("1,234,567.50", "1", "value_conflict", False),
        ("-7", "-7", "supported", True),
        ("\u22127", "-7", "supported", True),
        ("-7", "\u22127", "supported", True),
        ("-7", "7", "value_conflict", False),
        ("\uff0d\uff17", "7", "value_conflict", False),
        ("\uff0d\uff17", "-7", "supported", True),
        ("\uff0d\uff17", "\u22127", "supported", True),
        ("\ufe637", "7", "value_conflict", False),
        ("\ufe637", "-7", "supported", True),
        ("\uff0b\uff17", "7", "supported", True),
        ("\uff0b\uff17", "-7", "value_conflict", False),
        ("5\uff5e7", "7", "supported", True),
        ("5\u20137", "7", "supported", True),
        ("5\u20137", "-7", "value_conflict", False),
        ("-5--3", "-5", "supported", True),
        ("-5--3", "-3", "supported", True),
        ("-5--3", "3", "value_conflict", False),
        ("5 7", "57", "value_conflict", False),
        ("5 7", "5", "supported", True),
        ("5 7", "7", "supported", True),
        ("- 7", "-7", "value_conflict", False),
        ("- 7", "7", "supported", True),
        ("5 .7", "5.7", "value_conflict", False),
        ("5. 7", "5.7", "value_conflict", False),
        ("10\u00b2", "102", "value_conflict", False),
        # 10² is the number 100 under #47 structured powers, not a bare 10.
        ("10\u00b2", "10", "value_conflict", False),
        ("5\u76847", "57", "value_conflict", False),
        ("50%", "50", "supported", True),
        # Physical units (temperature/mass) against a bare value are now a
        # structured hard insufficient-unit result, not a pure numeric match.
        ("-5\u2103", "-5", "value_insufficient", False),
        ("-5\u2103", "5", "value_insufficient", False),
        ("10mg", "10", "value_insufficient", False),
        ("10mg", "1", "value_insufficient", False),
        # Same-dimension values that differ (including sign) are hard conflicts.
        ("\uff0d\uff17mg", "7mg", "value_conflict", False),
        ("\uff0d\uff17mg", "-7mg", "supported", True),
        ("5-7mg", "7mg", "supported", True),
        # #47 structured semantics: unitless claims against a physical unit are
        # value_insufficient; disjoint signed ranges are hard value_conflict.
        # The unit-bearing range rows added on PR #31 keep their supported
        # endpoints (and superscript ranges/powers follow the same comparator).
        ("5-7mg", "-7mg", "value_conflict", False),
        ("5mg-7mg", "7mg", "supported", True),
        ("5mg-7mg", "-7mg", "value_conflict", False),
        ("5mg-7mg", "7", "value_insufficient", False),
        ("5mg-7mg", "-7", "value_insufficient", False),
        ("5mg\u22127mg", "7mg", "supported", True),
        ("5mg\u22127mg", "-7mg", "value_conflict", False),
        ("5mg\u20137mg", "7mg", "supported", True),
        ("5mg\u20147mg", "7mg", "supported", True),
        ("5mg~7mg", "7mg", "supported", True),
        ("5mg\uff5e7mg", "7mg", "supported", True),
        ("5mg至7mg", "7mg", "supported", True),
        ("5mg到7mg", "7mg", "supported", True),
        ("5次-7次", "7次", "supported", True),
        ("5次-7次", "-7次", "value_conflict", False),
        ("5次-7次", "-7", "value_conflict", False),
        ("-7mg", "-7mg", "supported", True),
        ("-7mg", "7mg", "value_conflict", False),
        ("\u22127mg", "-7mg", "supported", True),
        ("\u22127mg", "7mg", "value_conflict", False),
        ("-0.5mV", "-0.5mV", "supported", True),
        ("-0.5mV", "0.5mV", "value_conflict", False),
        ("第1次测得-0.5mV", "-0.5mV", "supported", True),
        ("第1次测得-0.5mV", "0.5mV", "value_conflict", False),
        ("-10℃至-5℃", "-5℃", "supported", True),
        ("-10℃至-5℃", "5℃", "value_conflict", False),
        ("-10--5", "-5", "supported", True),
        ("-10--5", "5", "value_conflict", False),
        ("-10~-5", "-5", "supported", True),
        ("-10~-5", "5", "value_conflict", False),
        ("0.12s-0.20s", "0.20s", "supported", True),
        ("0.12s-0.20s", "-0.20s", "value_conflict", False),
        ("3:2", "3:2", "supported", True),
        ("13:20", "3:2", "value_conflict", False),
        ("1.5%", "1.5%", "supported", True),
        ("1.5%", "5%", "value_conflict", False),
        ("4×10^9/L-10×10^9/L", "10^9/L", "value_conflict", False),
        ("4×10^9/L-10×10^9/L", "4e9/L", "supported", True),
        ("5mm²-7mm²", "7mm²", "supported", True),
        ("5mm²-7mm²", "-7mm²", "value_conflict", False),
        ("5m²-7m²", "7m²", "supported", True),
        ("5m²-7m²", "-7m²", "value_conflict", False),
        ("10³-10⁴", "10⁴", "supported", True),
        ("10³-10⁴", "-10⁴", "value_conflict", False),
        ("1,000mg", "1000mg", "supported", True),
        ("14mg", "4mg", "value_conflict", False),
        ("14", "4", "value_conflict", False),
        ("4", "14", "value_conflict", False),
        ("4/14", "4", "supported", True),
        ("4/14", "14", "supported", True),
        ("4/14", "414", "value_conflict", False),
    ],
)
def test_numeric_ranges_thousands_and_signed_values_agree_with_subquestion_review(
    raw, value, expected_reason, expected_eligible
):
    from app import subquestion_review as sr

    text = f"甲酶有{raw}个亚基。"
    verdict, _ = reason_of(text, Constraint(predicate="有", value=value))
    assert verdict.eligible is expected_eligible
    assert verdict.reason == expected_reason

    part = {
        "id": "s1",
        "question": "甲酶有多少亚基？",
        "target_entities": ["A"],
        "candidates": [
            {"id": "p1", "summary": text, "entities": ["A"], "revision": "r1"}
        ],
        "claims": [{"text": f"甲酶有{value}个亚基。", "citations": ["p1"]}],
    }
    agg = sr.aggregate([part], citation_budget=4)
    assert agg["status"] == ("answered" if expected_eligible else "insufficient")


@pytest.mark.parametrize("raw,value,eligible", [
    ("5mg -7mg", "7mg", False),
    ("5mg -7mg", "-7mg", True),
    ("5mg　−7mg", "-7mg", True),
])
def test_separate_signed_values_preserve_sign_in_both_checks(raw, value, eligible):
    from app import subquestion_review as sr

    text = f"甲酶有{raw}个亚基。"
    verdict, _ = reason_of(text, Constraint(predicate="有", value=value))
    assert verdict.eligible is eligible
    assert (verdict.reason == "supported") is eligible
    part = {
        "id": "s1", "question": "甲酶有多少亚基？", "target_entities": ["A"],
        "candidates": [{"id": "p1", "summary": text, "entities": ["A"], "revision": "r1"}],
        "claims": [{"text": f"甲酶有{value}个亚基。", "citations": ["p1"]}],
    }
    result = sr.aggregate([part], citation_budget=4)
    assert result["status"] == ("answered" if eligible else "insufficient")


def test_ordinary_ascii_comma_still_splits_clauses_without_splitting_thousands():
    text = "甲酶有1,000个亚基,乙酶有2个亚基。"
    supported, _ = reason_of(text, Constraint(predicate="有", value="1000"))
    assert supported.eligible and supported.reason == "supported"

    # The ordinary comma separates 甲酶's clause from 乙酶's clause: 2 must not
    # match 甲酶 in the first clause, nor must 1,000 split into 1.
    wrong_one, _ = reason_of(text, Constraint(predicate="有", value="1"))
    assert not wrong_one.eligible and wrong_one.reason == "value_conflict"

    cross_clause, _ = reason_of(text, Constraint(predicate="有", value="2"))
    assert not cross_clause.eligible
    assert cross_clause.reason in {"value_conflict", "cross_sentence", "subject_conflict"}

    # Non-thousands comma with space must not merge 1 and 000 into 1000.
    spaced, _ = reason_of("甲酶有1, 000个亚基。", Constraint(predicate="有", value="1000"))
    assert not spaced.eligible and spaced.reason == "value_conflict"


@pytest.mark.parametrize("summary", [
    "甲酶为7mg而乙酶为10mg。",
    "甲酶的剂量为7mg而甲酶的阈值为10mg。",
    "甲酶的剂量为7mg而阈值为10mg。",
    "甲酶的剂量为7mg阈值为10mg。",
    "甲酶有5mg -7mg。",
])
def test_bound_quantity_cannot_be_borrowed_from_another_assertion(summary):
    signed = "-7mg" in summary
    predicate, value = ("有", "7mg") if signed else ("为", "10mg")
    verdict, _ = reason_of(summary, Constraint(predicate=predicate, value=value))
    assert not verdict.eligible and verdict.hard and not verdict.reviewable


@pytest.mark.parametrize(("evidence", "expected"), [
    ("A 为 5mg -7mg。", "conflict"),
    ("A 为 5mg-7mg。", "equivalent"),
])
def test_signed_token_is_not_a_positive_range_when_separated(evidence, expected):
    from app.numeric_semantics import check_claim_text

    assert check_claim_text("A 为 7mg。", [evidence]).outcome.value == expected


@pytest.mark.parametrize(("summary", "predicate", "value"), [
    ("甲酶为7mg而乙酶为10mg。", "为", "7mg"),
    ("甲酶的剂量为7mg而甲酶的阈值为10mg。", "剂量为", "7mg"),
    ("甲酶有5mg -7mg。", "有", "-7mg"),
    ("甲酶有5mg-7mg。", "有", "7mg"),
])
def test_quantity_proven_by_bound_assertion_is_supported(summary, predicate, value):
    verdict, _ = reason_of(summary, Constraint(predicate=predicate, value=value))
    assert verdict.eligible and verdict.reason == "supported"


@pytest.mark.parametrize(("raw", "value", "expected_reason", "expected_eligible"), [
    ("10²", "100", "supported", True),
    ("10²", "1000", "value_conflict", False),
    ("10⁻³", "0.001", "supported", True),
    ("0⁻²", "0", "value_insufficient", False),
    ("5 mV·s", "0.005 V·s", "supported", True),
    ("5 mV·s", "5 mV/s", "value_conflict", False),
    ("50%", "50倍", "value_conflict", False),
])
def test_superscript_powers_and_product_units_agree_in_both_checks(
    raw, value, expected_reason, expected_eligible
):
    from app import subquestion_review as sr

    text = f"甲酶为{raw}。"
    verdict, _ = reason_of(text, Constraint(predicate="为", value=value))
    assert verdict.eligible is expected_eligible
    assert verdict.reason == expected_reason
    part = {
        "id": "s1", "question": "甲酶数值是多少？", "target_entities": ["A"],
        "candidates": [{"id": "p1", "summary": text, "entities": ["A"], "revision": "r1"}],
        "claims": [{"text": f"甲酶为{value}。", "citations": ["p1"]}],
    }
    result = sr.aggregate([part], citation_budget=4)
    assert result["status"] == ("answered" if expected_eligible else "insufficient")


@pytest.mark.parametrize(
    "summary,predicate,value,expected_reason,expected_eligible",
    [
        ("甲酶有[5,7]mg。", "有", "6mg", "supported", True),
        ("甲酶有[5,7]mg。", "有", "7mg", "supported", True),
        ("甲酶有[5,7]mg。", "有", "8mg", "value_conflict", False),
        ("甲酶有 [5, 7] mg。", "有", "6mg", "supported", True),
        ("甲酶有[5，7]mg。", "有", "6mg", "supported", True),
        ("甲酶有[5,7)mg。", "有", "5mg", "supported", True),
        ("甲酶有[5,7)mg。", "有", "7mg", "value_conflict", False),
        ("甲酶有(5,7]mg。", "有", "5mg", "value_conflict", False),
        ("甲酶的阈值为[5,7]mg。", "为", "6mg", "supported", True),
        ("甲酶的阈值为 [5,7]mg。", "阈值为", "6mg", "supported", True),
    ],
)
def test_bracket_intervals_are_bound_in_qualification(
    summary, predicate, value, expected_reason, expected_eligible
):
    verdict, _ = reason_of(
        summary, Constraint(predicate=predicate, value=value)
    )
    assert verdict.reason == expected_reason
    assert verdict.eligible is expected_eligible
    assert verdict.hard is (not expected_eligible)
    assert verdict.reviewable is False


@pytest.mark.parametrize(
    "summary,constraint,expected_reason,expected_eligible",
    [
        ("甲酶有5 mg×s。", Constraint(predicate="有", value="5mg"), "value_conflict", False),
        ("甲酶有5 mg＊s。", Constraint(predicate="有", value="5mg"), "value_conflict", False),
        ("甲酶有5 mg∙s。", Constraint(predicate="有", value="5mg"), "value_conflict", False),
        ("甲酶有5 mg・s。", Constraint(predicate="有", value="5mg"), "value_conflict", False),
        ("甲酶有5 mg·(s)。", Constraint(predicate="有", value="5mg"), "value_insufficient", False),
        ("甲酶有5 mg×s。", Constraint(predicate="有", value="5mg*s"), "supported", True),
        ("甲酶有CD4+。", Constraint(predicate="有", value="4"), "value_insufficient", False),
        ("甲酶有IL-6。", Constraint(predicate="有", value="-6"), "value_insufficient", False),
        ("甲酶有SpO2 98%。", Constraint(predicate="有", value="2"), "value_conflict", False),
        ("甲酶有SpO2 98%。", Constraint(predicate="有", value="98%"), "supported", True),
        ("甲酶有7个小时。", Constraint(predicate="有", value="7小时"), "supported", True),
        ("甲酶有7周岁。", Constraint(predicate="有", value="7周"), "value_insufficient", False),
    ],
)
def test_product_identifiers_and_cjk_units_are_shared_in_qualification(
    summary, constraint, expected_reason, expected_eligible
):
    verdict, _ = reason_of(summary, constraint)
    assert verdict.reason == expected_reason
    assert verdict.eligible is expected_eligible
    assert verdict.hard is (not expected_eligible)
