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


@pytest.mark.parametrize(
    "evidence,claim,supported",
    [
        ("没有5mg", "有5mg", False),
        ("有5mg", "没有5mg", False),
        ("没有达到5mg", "达到5mg", False),
        ("没有5mg", "没有5mg", True),
        ("没有5-7mg", "没有6mg", False),
        ("没有5mg，但甲酶有7mg", "有7mg", True),
        ("没有5mg，但有7mg", "有7mg", True),
        ("没有5mg，但乙酶有7mg", "有7mg", False),
        ("有5mg", "有5mg", True),
    ],
)
def test_numeric_review_polarity(evidence, claim, supported):
    from app.subquestion_review import aggregate

    part = {
        "id": "s",
        "target_entities": ["甲酶"],
        "candidates": [
            dict(id="p", summary=f"甲酶{evidence}。", entities=["甲酶"], revision="r")
        ],
        "claims": [dict(text=f"甲酶{claim}。", citations=["p"])],
    }
    result = aggregate([part], citation_budget=4)
    assert result["status"] == ("answered" if supported else "insufficient")
    assert result["citations"] == (["p"] if supported else [])
