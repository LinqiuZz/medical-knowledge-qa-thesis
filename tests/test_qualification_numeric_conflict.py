"""Regression tests for unit-bearing numeric sign conflicts (#8, Round 34).

The #31 tree parsed 5-7mg as positive bounds but still reported a requested
-7mg (or 7mg against 5mg -7mg) as reviewable semantic_uncertain.  These are
explicit sign contradictions and must be hard value_conflict verdicts that a
model review cannot override.
"""

from __future__ import annotations

import pytest

from app.qualification import (
    Constraint,
    PublishedSnapshot,
    Subquestion,
    is_hard_reason,
    may_override_with_semantic_review,
    qualify,
)

ALIASES = {"a": ("甲酶",)}
REVISION = "r1"


def _verdict(summary: str, value: str):
    snapshot = PublishedSnapshot(revisions={"p1": REVISION}, aliases=ALIASES)
    candidate = {
        "id": "p1",
        "revision": REVISION,
        "entities": ["a"],
        "summary": summary,
    }
    question = Subquestion(
        text="甲酶有多少亚基？",
        target="a",
        constraints=(Constraint(predicate="有", value=value),),
    )
    return qualify(question, snapshot, [candidate]).verdicts[0]


@pytest.mark.parametrize(
    ("summary", "value"),
    [
        ("甲酶有5-7mg个亚基。", "-7mg"),
        ("甲酶有5mg-7mg个亚基。", "-7mg"),
        ("甲酶有5mg−7mg个亚基。", "-7mg"),
        ("甲酶有5mg -7mg个亚基。", "7mg"),
        ("甲酶有5mg　−7mg个亚基。", "7mg"),
        ("甲酶有-7mg个亚基。", "7mg"),
        ("甲酶有5次-7次。", "-7次"),
        ("甲酶有0.12s-0.20s个亚基。", "-0.20s"),
        ("甲酶有-10℃至-5℃个亚基。", "5℃"),
        ("甲酶有10³-10⁴个亚基。", "-10⁴"),
    ],
)
def test_unit_bearing_numeric_sign_conflict_is_hard_and_not_reviewable(summary, value):
    verdict = _verdict(summary, value)
    assert verdict.eligible is False
    assert verdict.reason == "value_conflict"
    assert verdict.hard is True
    assert verdict.reviewable is False
    assert is_hard_reason(verdict.reason)
    assert may_override_with_semantic_review(verdict.reason) is False


@pytest.mark.parametrize(
    ("summary", "value"),
    [
        ("甲酶有5-7mg个亚基。", "7mg"),
        ("甲酶有5mg-7mg个亚基。", "7mg"),
        ("甲酶有5mg -7mg个亚基。", "-7mg"),
        ("甲酶有5mg　−7mg个亚基。", "-7mg"),
        ("甲酶有-7mg个亚基。", "-7mg"),
        ("甲酶有-10℃至-5℃个亚基。", "-5℃"),
    ],
)
def test_supported_range_endpoints_and_signed_values_stay_supported(summary, value):
    verdict = _verdict(summary, value)
    assert verdict.eligible is True
    assert verdict.reason == "supported"
    assert verdict.span is not None


@pytest.mark.parametrize(
    ("summary", "value", "expected_status"),
    [
        ("甲酶有5-7mg个亚基。", "-7mg", "insufficient"),
        ("甲酶有5mg-7mg个亚基。", "-7mg", "insufficient"),
        ("甲酶有5mg -7mg个亚基。", "7mg", "insufficient"),
        ("甲酶有5-7mg个亚基。", "7mg", "answered"),
        ("甲酶有5mg -7mg个亚基。", "-7mg", "answered"),
    ],
)
def test_subquestion_review_agrees_on_signed_unit_conflicts(
    summary, value, expected_status
):
    from app import subquestion_review as sr

    part = {
        "id": "s1",
        "question": "甲酶有多少亚基？",
        "target_entities": ["A"],
        "candidates": [
            {"id": "p1", "summary": summary, "entities": ["A"], "revision": "r1"}
        ],
        "claims": [{"text": f"甲酶有{value}个亚基。", "citations": ["p1"]}],
    }
    agg = sr.aggregate([part], citation_budget=4)
    assert agg["status"] == expected_status
