"""Qualification regression for the scope of capability connectors."""

import pytest

from app.qualification import Constraint, PublishedSnapshot, Subquestion, qualify


@pytest.mark.parametrize(
    ("summary", "negated"),
    [
        ("甲酶不依赖钙离子即可抑制乙酶。", False),
        ("甲酶不结合铁仍可抑制乙酶。", False),
        ("甲酶不依赖钙离子才能抑制乙酶。", False),
        ("甲酶仍可不抑制乙酶。", True),
        ("甲酶并非仍可抑制乙酶。", True),
    ],
)
def test_negation_binds_to_the_requested_predicate(summary, negated):
    snapshot = PublishedSnapshot(revisions={"p1": "r1"}, aliases={"a": ("甲酶",)})
    candidate = {"id": "p1", "revision": "r1", "entities": ["a"], "summary": summary}

    for polarity in (negated, not negated):
        question = Subquestion(
            text="甲酶是否抑制乙酶？",
            target="a",
            constraints=(Constraint(predicate="抑制", value="乙酶", negated=polarity),),
        )
        verdict = qualify(question, snapshot, [candidate]).verdicts[0]
        if polarity == negated:
            assert verdict.eligible and verdict.reason == "supported"
        else:
            assert verdict.reason == "negation_conflict"
            assert verdict.hard and not verdict.reviewable and not verdict.eligible
