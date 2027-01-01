"""Issue #8: 没有 must not prove a positive predicate, even with an exact value."""

import pytest

from app.qualification import Constraint, PublishedSnapshot, Subquestion, qualify


@pytest.mark.parametrize(
    "summary,predicate,value,negated,supported",
    [
        ("甲酶没有5mg。", "有", "5mg", False, False),
        ("甲酶没有5mg。", "有", "5mg", True, True),
        ("甲酶有5mg。", "有", "5mg", False, True),
        ("甲酶有5mg。", "有", "5mg", True, False),
        ("甲酶没有结合底物。", "结合", "底物", False, False),
        ("甲酶没有结合底物。", "结合", "底物", True, True),
        ("甲酶没有结合底物但释放产物。", "释放", "产物", False, True),
        ("没有酶有5mg。", "有", "5mg", False, True),
    ],
)
def test_local_polarity(summary, predicate, value, negated, supported):
    alias = "没有酶" if summary.startswith("没有酶") else "甲酶"
    snapshot = PublishedSnapshot(revisions={"p": "r"}, aliases={"a": (alias,)})
    question = Subquestion(
        text=f"{alias}是否{predicate}{value}？",
        target="a",
        constraints=(Constraint(predicate=predicate, value=value, negated=negated),),
    )
    candidate = dict(id="p", revision="r", entities=["a"], summary=summary)
    verdict = qualify(question, snapshot, [candidate]).verdicts[0]
    assert verdict.eligible is supported
    if not supported:
        assert verdict.reason == "negation_conflict"
        assert verdict.hard and not verdict.reviewable
