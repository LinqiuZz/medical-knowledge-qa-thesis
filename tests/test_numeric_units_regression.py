"""Regression tests for N2 numeric units, unknown/conflict split and shadow scope."""
import pytest

from app import numeric_semantics as ns
from app import subquestion_review as sr
from app.numeric_semantics import Comparison, assess, compare, missing_numbers, parse
from app.qualification import Constraint, PublishedSnapshot, Subquestion, qualify


def quantity(text):
    mention, = parse(text)
    return mention.quantity


@pytest.mark.parametrize("a,b", [
    ("140 mEq/L", "140 meq/L"),
    ("140 mEq/L", "140 MEQ/L"),
    ("1 mEq", "0.001 eq"),
    ("1 Eq", "1 eq"),
    ("1 Eq", "1000 mEq"),
    ("5 MG", "5 mg"),
    ("5 mg", "0.005 g"),
    ("10 IU", "10 iu"),
    ("1 L", "1 l"),
    ("760 MMHG", "760 mmHg"),
    ("760 MMHG", "101325 Pa"),
    ("70 KG", "70 kg"),
    ("5 MMOL/L", "5 mmol/L"),
    ("60 BPM", "60 bpm"),
    ("60 BPM", "1 Hz"),
])
def test_unambiguous_unit_alias_variants_are_equivalent(a, b):
    left, right = quantity(a), quantity(b)
    assert compare(left, right) == compare(right, left) == Comparison.EQUIVALENT
    assert next(assess(a, b))[1] == Comparison.EQUIVALENT
    assert not missing_numbers(a, b)
    assert ns.numeric_findings(a, b) == ([], [])


@pytest.mark.parametrize("a,b", [
    ("5 mM", "5 mm"),
    ("5M", "5m"),
    ("5 mM", "5 mM"),
    ("5M", "5M"),
    ("5 mM", "5 mmol/L"),
    ("5 Mg", "5 mg"),
    ("5 G", "5 g"),
    ("5 ML", "5 mL"),
    ("5 Kg", "5 kg"),
    ("5 xyz", "5 mg"),
])
def test_case_ambiguous_or_unknown_units_never_compare_equal(a, b):
    left, right = quantity(a), quantity(b)
    outcome = compare(left, right)
    assert outcome != Comparison.EQUIVALENT
    assert outcome == Comparison.INSUFFICIENT
    assert next(assess(a, b))[1] == Comparison.INSUFFICIENT


def test_length_units_are_not_replaced_by_case_ambiguous_aliases():
    assert compare(quantity("5 m"), quantity("5 m")) == Comparison.EQUIVALENT
    assert compare(quantity("5 mm"), quantity("5 mm")) == Comparison.EQUIVALENT
    assert compare(quantity("5 mm"), quantity("0.005 m")) == Comparison.EQUIVALENT
    # M is not added as metre and mM is not added as millimetre.
    assert compare(quantity("5M"), quantity("5m")) == Comparison.INSUFFICIENT
    assert compare(quantity("5 mM"), quantity("5 mm")) == Comparison.INSUFFICIENT


@pytest.mark.parametrize("a,b,expected", [
    ("760 MMHG", "101325 Pa", Comparison.EQUIVALENT),
    ("760 MMHG", "100 Pa", Comparison.CONFLICT),
    ("1 kPa", "1000 Pa", Comparison.EQUIVALENT),
    ("1 kPa", "999 Pa", Comparison.CONFLICT),
    ("37°C", "98.6°F", Comparison.EQUIVALENT),
    ("0℃", "273.15 K", Comparison.EQUIVALENT),
])
def test_exact_rational_conversions_are_unchanged(a, b, expected):
    assert compare(quantity(a), quantity(b)) == expected


def test_numeric_findings_split_conflict_from_unknown():
    assert ns.numeric_findings("140 mEq/L", "140 meq/L") == ([], [])
    assert ns.numeric_findings("A 的阈值为 9。", "A 的阈值为 5。") == (["9"], [])
    conflicts, unresolved = ns.numeric_findings("5 mM", "5 mM")
    assert conflicts == [] and unresolved == ["5"]
    conflicts, unresolved = ns.numeric_findings("5 xyz", "5 xyz")
    assert conflicts == [] and unresolved == ["5"]
    # Existing hard-fail representation mismatch stays a conflict for callers.
    assert ns.numeric_findings("7mV", "7") == (["0.007"], [])


def _candidate(cid="p1", summary="A 的阈值为 5。", **extra):
    data = {
        "id": cid,
        "entities": ["A"],
        "summary": summary,
        "role": "direct",
    }
    data.update(extra)
    return data


def _answer(cid="p1", summary="A 的阈值为 5。", claim_text=None):
    return {
        "id": "s1",
        "question": "A 的阈值是多少？",
        "required": True,
        "target_entities": ["A"],
        "candidates": [_candidate(cid, summary)],
        "claims": [{"text": claim_text or summary, "citations": [cid]}],
        "status": "answered",
    }


@pytest.mark.parametrize("summary,claim", [
    ("A 的阈值为 140 mEq/L。", "A 的阈值为 140 mEq/L。"),
    ("A 的阈值为 140 mEq/L。", "A 的阈值为 140 meq/L。"),
    ("A 的阈值为 140 mEq/L。", "A 的阈值为 140 MEQ/L。"),
    ("A 的阈值为 0.14 mol/L。", "A 的阈值为 140 MMOL/L。"),
    ("A 的阈值为 5 mg。", "A 的阈值为 5 MG。"),
])
def test_subquestion_review_accepts_equivalent_unit_spellings(summary, claim):
    part = _answer(summary=summary, claim_text=claim)
    result = sr.aggregate([part], citation_budget=4)
    state = result["subanswers"][0]
    assert result["status"] == "answered"
    assert state["reason"] is None
    assert "numeric_conflict" not in sr.hard_limit_reasons(
        part["candidates"][0], claim_text=claim
    )


def test_subquestion_review_keeps_conflict_hard_and_unknown_separate():
    conflict = _answer(summary="A 的阈值为 140 mEq/L。",
                       claim_text="A 的阈值为 150 mEq/L。")
    result = sr.aggregate([conflict], citation_budget=4)
    state = result["subanswers"][0]
    assert state["reason"] == "numeric_conflict"
    assert state["issues"][0]["numbers"] == ["0.15"]
    assert "numeric_conflict" in sr.hard_limit_reasons(
        conflict["candidates"][0], claim_text="A 的阈值为 150 mEq/L。"
    )

    unknown = _answer(summary="A 的阈值为 5 xyz。",
                      claim_text="A 的阈值为 5 xyz。")
    result = sr.aggregate([unknown], citation_budget=4)
    state = result["subanswers"][0]
    assert state["status"] == "insufficient"
    assert state["reason"] == "numeric_insufficient"
    assert state["reason"] != "numeric_conflict"
    assert state["issues"][0]["numbers"] == ["5"]
    assert "numeric_conflict" not in sr.hard_limit_reasons(
        unknown["candidates"][0], claim_text="A 的阈值为 5 xyz。"
    )

    # A known unit versus a bare number still stays a definite hard conflict
    # for the existing hard-gate contract.
    assert "numeric_conflict" in sr.hard_limit_reasons(
        _candidate(summary="A 的阈值为 7。"), claim_text="A 的阈值为 7 mV。"
    )


def _snapshot():
    return PublishedSnapshot(
        revisions={"p1": "r1"},
        withdrawn=frozenset(),
        aliases={"a": ("甲酶", "甲")},
        relations=(),
    )


def _qualify(summary, value):
    subquestion = Subquestion(
        text="合成数值子问",
        target="a",
        constraints=(Constraint(predicate="浓度为", value=value),),
        excluded=(),
        aliases=("甲酶", "甲"),
        id="q1",
    )
    candidate = {
        "id": "p1",
        "revision": "r1",
        "entities": ["a"],
        "summary": summary,
        "relations": [],
    }
    return qualify(subquestion, _snapshot(), [candidate]).verdicts[0]


@pytest.mark.parametrize("summary,value", [
    ("甲酶浓度为 140 mEq/L。", "140 mEq/L"),
    ("甲酶浓度为 140 mEq/L。", "140 meq/L"),
    ("甲酶浓度为 140 mEq/L。", "140 MEQ/L"),
    ("甲酶浓度为 5 mg。", "5 MG"),
    ("甲酶浓度为 60 bpm。", "60 BPM"),
])
def test_qualification_unit_aliases_are_bound(summary, value):
    verdict = _qualify(summary, value)
    assert verdict.eligible, verdict.reason
    assert verdict.reason == "supported"


def test_qualification_value_conflict_and_unknown_are_distinct():
    conflict = _qualify("甲酶浓度为 150 mEq/L。", "140 mEq/L")
    assert conflict.reason == "value_conflict" and conflict.hard

    unknown = _qualify("甲酶浓度为 5 xyz。", "5 xyz")
    assert unknown.reason == "value_insufficient"
    assert unknown.hard and not unknown.reviewable

    # Case-ambiguous spellings must stay fail-closed, not become length units.
    ambiguous = _qualify("甲酶浓度为 5 mm。", "5 mM")
    assert ambiguous.reason == "value_insufficient"
    assert not ambiguous.eligible
    molar = _qualify("甲酶浓度为 5 m。", "5 M")
    assert molar.reason == "value_insufficient"
    assert not molar.eligible


def test_bare_number_versus_unit_is_conflict_across_modules():
    # Known unit versus bare number is a definite conflict in qualification,
    # numeric_findings and subquestion_review (same hard, non-reviewable class).
    verdict = _qualify("甲酶浓度为 7。", "7 mV")
    assert verdict.reason == "value_conflict"
    assert verdict.hard and not verdict.reviewable
    assert ns.finding_outcome("7 mV", "甲酶浓度为 7。") == Comparison.CONFLICT
    conflicts, unresolved = ns.numeric_findings("7 mV", "甲酶浓度为 7。")
    assert conflicts == ["0.007"] and unresolved == []
    assert "numeric_conflict" in sr.hard_limit_reasons(
        _candidate(summary="甲酶浓度为 7。"), claim_text="甲酶浓度为 7 mV。"
    )
    # Unknown spelling remains insufficient/unknown in every module.
    unknown = _qualify("甲酶浓度为 5 xyz。", "5 xyz")
    assert unknown.reason == "value_insufficient"
    assert unknown.hard and not unknown.reviewable
    assert ns.finding_outcome("5 xyz", "甲酶浓度为 5 xyz。") == Comparison.INSUFFICIENT
    assert ns.numeric_findings("5 xyz", "甲酶浓度为 5 xyz。") == ([], ["5"])


def test_ml_and_kg_case_spellings_stay_fail_closed():
    # ML may mean megaliter in SI and Kg is non-standard; neither is folded.
    for left, right in (
        ("5 ML", "5 mL"), ("5 ML", "0.005 L"),
        ("5 Kg", "5 kg"), ("5 Kg", "5000 g"),
        ("5 Mg", "5 mg"), ("5 G", "5 g"),
        ("5 mM", "5 mm"), ("5M", "5m"),
    ):
        assert compare(quantity(left), quantity(right)) == Comparison.INSUFFICIENT
        assert next(assess(left, right))[1] == Comparison.INSUFFICIENT
    for other in ("5 mL", "5 mm", "5 mM", "5 m", "5 M"):
        assert compare(quantity("5 ML"), quantity(other)) == Comparison.INSUFFICIENT
    assert ns.numeric_findings("5 ML", "5 mL") == ([], ["5"])
    assert ns.numeric_findings("5 Kg", "5 kg") == ([], ["5"])


def test_value_present_uses_case_preserving_numeric_parse():
    from app.qualification import _value_present
    assert _value_present("140 mEq/L", "140 meq/L")
    assert _value_present("140 MEQ/L", "140 mEq/L")
    assert _value_present("60 BPM", "1 Hz")
    assert not _value_present("5 mM", "5 mm")
    assert not _value_present("5 M", "5 m")