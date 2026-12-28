"""Contract tests for the structured numeric semantics of issue #47.

All examples are synthetic strings; no frozen benchmark data is read.
"""

from __future__ import annotations

import random
from decimal import Decimal, localcontext
from fractions import Fraction

import pytest

from app.numeric_semantics import (
    Comparator,
    Outcome,
    assess_value_text,
    check_claim_text,
    compare_quantities,
    lookup_unit,
    parse_mentions,
    parse_quantity,
)


def q(text):
    quantity = parse_quantity(text)
    assert quantity is not None, text
    return quantity


def outcome(evidence, claim):
    return compare_quantities(q(evidence), q(claim)).outcome


@pytest.mark.parametrize(
    "evidence,claim,expected",
    [
        ("7mg", "7mg", Outcome.EQUIVALENT),
        ("7mg", "7g", Outcome.CONFLICT),
        ("7mg", "0.007g", Outcome.EQUIVALENT),
        ("7mg", "7000μg", Outcome.EQUIVALENT),
        ("7mg", "7", Outcome.INSUFFICIENT),
        ("7", "7mg", Outcome.INSUFFICIENT),
        ("7mg/mL", "7mg", Outcome.CONFLICT),
        ("7mg", "7mg/mL", Outcome.CONFLICT),
        ("1000ms", "1s", Outcome.EQUIVALENT),
        ("1h", "3600s", Outcome.EQUIVALENT),
        ("1min", "60s", Outcome.EQUIVALENT),
        ("60bpm", "1Hz", Outcome.EQUIVALENT),
        ("1Hz", "60bpm", Outcome.EQUIVALENT),
        ("60次/分", "1Hz", Outcome.EQUIVALENT),
        ("7mV", "7", Outcome.INSUFFICIENT),
        ("7", "7mV", Outcome.INSUFFICIENT),
        ("7xyz", "7xyz", Outcome.INSUFFICIENT),
        ("7xyz", "7", Outcome.INSUFFICIENT),
        ("7", "7xyz", Outcome.INSUFFICIENT),
        ("7mg", "7mL", Outcome.CONFLICT),
        ("7℃", "280.15K", Outcome.EQUIVALENT),
        ("-40℃", "233.15K", Outcome.EQUIVALENT),
        ("7℃", "7K", Outcome.CONFLICT),
        ("1mmol/L", "1mM", Outcome.EQUIVALENT),
        ("1mM", "1mmol/L", Outcome.EQUIVALENT),
        ("1mg/dL", "10mg/L", Outcome.EQUIVALENT),
        ("1mg/mL", "1g/L", Outcome.EQUIVALENT),
        ("1mm/s", "0.001m/s", Outcome.EQUIVALENT),
        ("1L", "1000mL", Outcome.EQUIVALENT),
        ("0.1mg", "100μg", Outcome.EQUIVALENT),
        ("1.234567890123456789g", "1234.567890123456789mg", Outcome.EQUIVALENT),
        ("0.3g", "300mg", Outcome.EQUIVALENT),
        ("0.3g", "300.0001mg", Outcome.CONFLICT),
        ("7mg/kg", "0.007g/kg", Outcome.EQUIVALENT),
    ],
)
def test_unit_and_dimension_truth_table(evidence, claim, expected):
    assert outcome(evidence, claim) is expected


def test_parse_quantity_structure_for_ranges_and_units():
    point = q("7mg")
    assert point.comparator is Comparator.EQ
    assert (point.low, point.high) == (Decimal("7"), Decimal("7"))
    assert point.unit.dimension == "mass"
    assert point.well_formed

    range_ = q("5-7mg")
    assert range_.comparator is Comparator.RANGE
    assert (range_.low, range_.high) == (Decimal("5"), Decimal("7"))
    assert range_.low_inclusive and range_.high_inclusive
    assert range_.unit.symbol == "mg"

    count_range = q("5次-7次")
    assert count_range.unit.dimension == "count"
    assert (count_range.low, count_range.high) == (Decimal("5"), Decimal("7"))

    negative = q("-5--3")
    assert (negative.low, negative.high) == (Decimal("-5"), Decimal("-3"))
    assert negative.unit is None

    negative_unit = q("-5mg--3mg")
    assert (negative_unit.low, negative_unit.high) == (Decimal("-5"), Decimal("-3"))
    assert negative_unit.unit.dimension == "mass"

    mixed = q("5mg-7g")
    assert (mixed.low, mixed.high) == (Decimal("5"), Decimal("7000"))
    assert mixed.unit.symbol == "mg"

    assert q("5mg-7mL").well_formed is False
    assert parse_quantity("abc") is None
    assert parse_quantity("CD4+") is None
    assert q("7mg/100mL").unit.known is False
    assert q("7 mg/kg/d").unit.known is True


@pytest.mark.parametrize(
    "evidence,claim,expected",
    [
        ("5-7mg", "5mg", Outcome.EQUIVALENT),
        ("5-7mg", "7mg", Outcome.EQUIVALENT),
        ("5-7mg", "6mg", Outcome.EQUIVALENT),
        ("5-7mg", "4mg", Outcome.CONFLICT),
        ("5-7mg", "8mg", Outcome.CONFLICT),
        ("5-7mg", "4-6mg", Outcome.INSUFFICIENT),
        ("5-7mg", "4-8mg", Outcome.INSUFFICIENT),
        ("5-7mg", "8-9mg", Outcome.CONFLICT),
        ("[5,7]mg", "5mg", Outcome.EQUIVALENT),
        ("(5,7)mg", "5mg", Outcome.CONFLICT),
        ("(5,7)mg", "6mg", Outcome.EQUIVALENT),
        (">5mg", "6mg", Outcome.EQUIVALENT),
        (">5mg", "5mg", Outcome.CONFLICT),
        (">=5mg", "5mg", Outcome.EQUIVALENT),
        (">=5mg", "4.9mg", Outcome.CONFLICT),
        ("<5mg", "5mg", Outcome.CONFLICT),
        ("<5mg", "4mg", Outcome.EQUIVALENT),
        ("<=5mg", "5mg", Outcome.EQUIVALENT),
        ("<=5mg", "6mg", Outcome.CONFLICT),
        ("不超过7mg", "7mg", Outcome.EQUIVALENT),
        ("不超过7mg", "6mg", Outcome.EQUIVALENT),
        ("不超过7mg", "8mg", Outcome.CONFLICT),
        ("至少5mg", "5mg", Outcome.EQUIVALENT),
        ("至少5mg", "6mg", Outcome.EQUIVALENT),
        ("至少5mg", "4mg", Outcome.CONFLICT),
        ("不低于5mg", "5.1mg", Outcome.EQUIVALENT),
        ("不高于5mg", "4mg", Outcome.EQUIVALENT),
        ("5mg以上", "6mg", Outcome.EQUIVALENT),
        ("5mg以上", "5mg", Outcome.EQUIVALENT),
        ("5mg以上", "4mg", Outcome.CONFLICT),
        ("5mg以下", "4mg", Outcome.EQUIVALENT),
        ("5mg以下", "5mg", Outcome.EQUIVALENT),
        ("5mg以下", "6mg", Outcome.CONFLICT),
        ("约7mg", "7mg", Outcome.EQUIVALENT),
        ("约7mg", "7.4mg", Outcome.EQUIVALENT),
        ("约7mg", "7.6mg", Outcome.CONFLICT),
        ("7mg", "约7mg", Outcome.EQUIVALENT),
        ("7mg", "约7.4mg", Outcome.CONFLICT),
        ("约等于7mg", "7mg", Outcome.EQUIVALENT),
        ("5mg左右", "5mg", Outcome.EQUIVALENT),
        ("≥5mg", "5mg", Outcome.EQUIVALENT),
        ("≤5mg", "5mg", Outcome.EQUIVALENT),
        ("＜5mg", "4mg", Outcome.EQUIVALENT),
        ("≤5mg", "5.1mg", Outcome.CONFLICT),
    ],
)
def test_comparator_ranges_and_open_boundaries(evidence, claim, expected):
    assert outcome(evidence, claim) is expected


def test_fullwidth_and_separator_normalization():
    assert outcome("7mg", "７ｍｇ") is Outcome.EQUIVALENT
    assert outcome("７ｍｇ", "7mg") is Outcome.EQUIVALENT
    assert outcome("－７mg", "-7mg") is Outcome.EQUIVALENT
    assert outcome("－７mg", "7mg") is Outcome.CONFLICT
    assert outcome("＜5mg", "4mg") is Outcome.EQUIVALENT
    assert outcome("1,000mg", "1000mg") is Outcome.EQUIVALENT
    assert outcome("5～7mg", "6mg") is Outcome.EQUIVALENT
    assert outcome("5 到 7mg", "6mg") is Outcome.EQUIVALENT
    assert outcome("7.0mg", "7mg") is Outcome.EQUIVALENT
    assert outcome("07mg", "7mg") is Outcome.EQUIVALENT


def test_binding_metadata_for_subjects_and_attributes():
    mentions = parse_mentions("A 为 7mg，B 为 10mg。")
    assert [(m.subject, m.attribute) for m in mentions] == [("A", None), ("B", None)]
    assert not any(m.subject_ambiguous for m in mentions)

    mentions = parse_mentions("A 的剂量为 7mg，半衰期为 10h。")
    assert [(m.subject, m.attribute) for m in mentions] == [
        ("A", "剂量"),
        ("A", "半衰期"),
    ]

    mentions = parse_mentions("A 的剂量为7mg和10mg。")
    assert [(m.subject, m.attribute) for m in mentions] == [
        ("A", "剂量"),
        ("A", "剂量"),
    ]

    ambiguous = parse_mentions("A 和 B 分别为 7mg 和 10mg。")
    assert len(ambiguous) == 2
    assert all(m.subject is None and m.subject_ambiguous for m in ambiguous)

    mentions = parse_mentions("甲酶的剂量为 7mg；乙酶的剂量为 10mg。", subjects=("甲酶", "乙酶"))
    assert [(m.subject, m.attribute) for m in mentions] == [
        ("甲酶", "剂量"),
        ("乙酶", "剂量"),
    ]


@pytest.mark.parametrize(
    "claim,evidence,expected",
    [
        ("A 为 7mg。", ["A 为 7mg，B 为 10mg。"], Outcome.EQUIVALENT),
        ("B 为 10mg。", ["A 为 7mg，B 为 10mg。"], Outcome.EQUIVALENT),
        ("A 为 10mg。", ["A 为 7mg，B 为 10mg。"], Outcome.CONFLICT),
        ("C 为 7mg。", ["A 为 7mg，B 为 10mg。"], Outcome.INSUFFICIENT),
        ("A 为 7mg。", ["A 为 7g。"], Outcome.CONFLICT),
        ("A 为 7mg。", ["A 为 0.007g。"], Outcome.EQUIVALENT),
        ("A 为 7mg/mL。", ["A 为 7mg。"], Outcome.CONFLICT),
        ("A 为 1000ms。", ["A 为 1s。"], Outcome.EQUIVALENT),
        ("A 为 7mV。", ["A 为 7。"], Outcome.INSUFFICIENT),
        ("A 为 7xyz。", ["A 为 7xyz。"], Outcome.INSUFFICIENT),
        ("A 为 7mg。", ["A 为 7xyz。"], Outcome.INSUFFICIENT),
        (
            "A 的剂量为 10h。",
            ["A 的剂量为 7mg，A 的半衰期为 10h。"],
            Outcome.CONFLICT,
        ),
        (
            "A 的半衰期为 10h。",
            ["A 的剂量为 7mg，A 的半衰期为 10h。"],
            Outcome.EQUIVALENT,
        ),
        (
            "A 为 7mg。",
            ["A 和 B 分别为 7mg 和 10mg。"],
            Outcome.INSUFFICIENT,
        ),
        (
            "阈值为 5。",
            ["A 的阈值为 5，B 的阈值为 7。"],
            Outcome.INSUFFICIENT,
        ),
        ("阈值为 5。", ["A 的阈值为 5。"], Outcome.EQUIVALENT),
        ("A 的阈值为 5。", ["A 的阈值为 5mg。"], Outcome.INSUFFICIENT),
        ("A 的阈值为 5mg。", ["A 的阈值为 5。"], Outcome.INSUFFICIENT),
    ],
)
def test_claim_checks_bind_subjects_and_attributes(claim, evidence, expected):
    check = check_claim_text(claim, evidence)
    assert check.outcome is expected
    if expected is not Outcome.EQUIVALENT:
        assert check.mismatches
        assert check.numbers


def test_cross_subject_value_is_not_rescued_by_another_subject():
    check = check_claim_text(
        "A 为 10mg。", ["A 为 7mg，B 为 10mg。"]
    )
    assert check.outcome is Outcome.CONFLICT
    assert check.numbers == ("10",)
    assert check.codes == ("value_conflict",)


@pytest.mark.parametrize(
    "value,text,expected",
    [
        ("7mg", "甲酶有7mg。", Outcome.EQUIVALENT),
        ("7mg", "甲酶有7g。", Outcome.CONFLICT),
        ("7mg", "甲酶有7。", Outcome.INSUFFICIENT),
        ("7mV", "甲酶有7。", Outcome.INSUFFICIENT),
        ("7", "甲酶有7mV。", Outcome.INSUFFICIENT),
        ("7mg", "甲酶有7xyz。", Outcome.INSUFFICIENT),
        ("7xyz", "甲酶有7xyz。", Outcome.INSUFFICIENT),
        ("6mg", "甲酶有5-7mg。", Outcome.EQUIVALENT),
        ("8mg", "甲酶有5-7mg。", Outcome.CONFLICT),
        ("7", "甲酶有5-7mg。", Outcome.INSUFFICIENT),
        ("5-7mg", "甲酶有6mg。", Outcome.INSUFFICIENT),
        ("1000ms", "甲酶有1s。", Outcome.EQUIVALENT),
        ("7mg", "甲酶有 7 mg。", Outcome.EQUIVALENT),
        ("4个亚基", "甲酶有4个亚基。", Outcome.EQUIVALENT),
        ("4", "甲酶有4个亚基。", Outcome.EQUIVALENT),
        ("5 7", "甲酶有5个，甲酶有7个。", Outcome.EQUIVALENT),
        ("4/14", "甲酶有4个，甲酶有14个。", Outcome.EQUIVALENT),
        ("CD4+", "甲酶有4个亚基。", None),
        ("IL-6", "甲酶有6个。", None),
        ("非数值", "甲酶有7mg。", None),
    ],
)
def test_assess_value_text_returns_structured_outcomes(value, text, expected):
    assessment = assess_value_text(value, text)
    if expected is None:
        assert assessment is None
    else:
        assert assessment is not None
        assert assessment.outcome is expected


_DIMENSION_POOLS = {
    "mass": ["ng", "μg", "mg", "g", "kg"],
    "volume": ["μL", "mL", "cL", "dL", "L"],
    "length": ["nm", "μm", "mm", "cm", "dm", "m", "km"],
    "amount": ["nmol", "μmol", "mmol", "mol", "kmol"],
    "time": ["μs", "ms", "s", "min", "h"],
}


def _fmt(value: Decimal) -> str:
    if value == 0:
        return "0"
    return format(value.normalize(), "f")


def _decimal_from_fraction(value: Fraction) -> Decimal:
    with localcontext() as context:
        context.prec = 80
        return Decimal(value.numerator) / Decimal(value.denominator)


def test_property_conversion_within_a_dimension_is_equivalent():
    rng = random.Random(20261219)
    for _ in range(80):
        pool = rng.choice(list(_DIMENSION_POOLS.values()))
        fine_index = rng.randrange(len(pool) - 1)
        coarse_index = rng.randrange(fine_index + 1, len(pool))
        fine = pool[fine_index]
        coarse = pool[coarse_index]
        value = Decimal(rng.randint(1, 999_999)) / Decimal(1000)
        converted = _decimal_from_fraction(
            Fraction(value)
            * lookup_unit(coarse).exact_factor
            / lookup_unit(fine).exact_factor
        )
        evidence = f"{_fmt(value)}{coarse}"
        claim = f"{_fmt(converted)}{fine}"
        assert outcome(evidence, claim) is Outcome.EQUIVALENT, (evidence, claim)
        assert outcome(claim, evidence) is Outcome.EQUIVALENT, (claim, evidence)


def test_property_self_comparison_and_same_dimension_distinct_values():
    rng = random.Random(20261219)
    units = [unit for pool in _DIMENSION_POOLS.values() for unit in pool]
    for _ in range(60):
        unit = rng.choice(units)
        value = Decimal(rng.randint(-999, 999))
        text = f"{_fmt(value)}{unit}"
        assert outcome(text, text) is Outcome.EQUIVALENT, text
        other = value + Decimal(rng.randint(1, 50))
        assert outcome(f"{_fmt(value)}{unit}", f"{_fmt(other)}{unit}") is Outcome.CONFLICT
        assert outcome(f"{_fmt(other)}{unit}", f"{_fmt(value)}{unit}") is Outcome.CONFLICT


def test_property_different_physical_dimensions_always_conflict():
    rng = random.Random(20261219)
    dimensions = list(_DIMENSION_POOLS)
    for _ in range(50):
        first_dimension, second_dimension = rng.sample(dimensions, 2)
        first_unit = rng.choice(_DIMENSION_POOLS[first_dimension])
        second_unit = rng.choice(_DIMENSION_POOLS[second_dimension])
        value = _fmt(Decimal(rng.randint(1, 999_999)) / Decimal(1000))
        assert (
            outcome(f"{value}{first_unit}", f"{value}{second_unit}")
            is Outcome.CONFLICT
        ), (first_unit, second_unit)
        assert (
            outcome(f"{value}{second_unit}", f"{value}{first_unit}")
            is Outcome.CONFLICT
        ), (second_unit, first_unit)


def test_property_negation_is_symmetric_for_unitless_points():
    rng = random.Random(20261219)
    for _ in range(60):
        left = Decimal(rng.randint(-500, 500))
        right = Decimal(rng.randint(-500, 500))
        expected = outcome(_fmt(left), _fmt(right))
        assert outcome(_fmt(-left), _fmt(-right)) is expected, (left, right)


def test_property_fullwidth_and_thousands_normalization_preserve_values():
    rng = random.Random(20261219)
    fullwidth = str.maketrans("0123456789.-", "０１２３４５６７８９．－")
    for _ in range(50):
        value = Decimal(rng.randint(-99_999, 99_999)) / Decimal(100)
        ascii_text = _fmt(value)
        assert outcome(ascii_text, ascii_text.translate(fullwidth)) is Outcome.EQUIVALENT
        integer = Decimal(rng.randint(1000, 9_999_999))
        assert outcome(f"{int(integer)}", f"{int(integer):,}") is Outcome.EQUIVALENT
        assert (
            outcome(f"{int(integer)}mg", f"{int(integer):,}mg") is Outcome.EQUIVALENT
        )


def test_property_range_containment_and_negated_ranges():
    rng = random.Random(20261219)
    for _ in range(50):
        low_int = rng.randint(1, 500)
        high_int = low_int + rng.randint(1, 50)
        low, high = Decimal(low_int), Decimal(high_int)
        middle = (low + high) / 2
        range_text = f"{_fmt(low)}-{_fmt(high)}mg"
        assert outcome(range_text, f"{_fmt(middle)}mg") is Outcome.EQUIVALENT
        assert outcome(range_text, f"{_fmt(high + 1)}mg") is Outcome.CONFLICT
        assert outcome(range_text, f"{_fmt(low - 1)}mg") is Outcome.CONFLICT
        negated = f"-{_fmt(high)}--{_fmt(low)}mg"
        assert outcome(negated, f"-{_fmt(middle)}mg") is Outcome.EQUIVALENT
        assert outcome(negated, f"-{_fmt(low - 1)}mg") is Outcome.CONFLICT


def test_property_unknown_units_never_become_equivalent():
    rng = random.Random(20261219)
    for _ in range(30):
        value = Decimal(rng.randint(1, 999))
        text = f"{_fmt(value)}xyz"
        assert outcome(text, text) is Outcome.INSUFFICIENT
        assert outcome(text, f"{_fmt(value)}") is Outcome.INSUFFICIENT


def test_property_comparator_boundary_is_strict_or_inclusive():
    rng = random.Random(20261219)
    for _ in range(50):
        value = Decimal(rng.randint(1, 9999)) / Decimal(10)
        text = _fmt(value)
        assert outcome(f">{text}mg", f"{text}mg") is Outcome.CONFLICT
        assert outcome(f">={text}mg", f"{text}mg") is Outcome.EQUIVALENT
        assert outcome(f"<{text}mg", f"{text}mg") is Outcome.CONFLICT
        assert outcome(f"<={text}mg", f"{text}mg") is Outcome.EQUIVALENT
        above = value + Decimal("0.1")
        assert outcome(f">{text}mg", f"{_fmt(above)}mg") is Outcome.EQUIVALENT
        assert outcome(f"<{text}mg", f"{_fmt(value - Decimal('0.1'))}mg") is Outcome.EQUIVALENT


def test_known_unit_round_trip_for_composites():
    for expression, dimension in [
        ("mg/mL", "mass/volume"),
        ("mmol/L", "amount/volume"),
        ("mm/s", "length/time"),
        ("IU/L", "iu/volume"),
        ("mg/kg", "mass/mass"),
        ("mL/min", "volume/time"),
    ]:
        unit = lookup_unit(expression)
        assert unit is not None and unit.dimension == dimension, expression
    frequency = lookup_unit("次/分")
    assert frequency is not None and frequency.dimension == "frequency"
    assert lookup_unit("xyz") is None


@pytest.mark.parametrize("span,value,expected", [
    ("[5,7]", 6, Outcome.EQUIVALENT),
    ("[5,7)", 5, Outcome.EQUIVALENT),
    ("[5,7)", 7, Outcome.CONFLICT),
    ("(5,7]", 5, Outcome.CONFLICT),
    ("(5,7]", 7, Outcome.EQUIVALENT),
])
def test_bracket_in_sentence_retains_binding(span, value, expected):
    evidence = f"A 的阈值为 {span}mg。"
    assert len(parse_mentions(evidence)) == 1
    assert check_claim_text(f"A 的阈值为 {value}mg。", [evidence]).outcome is expected


@pytest.mark.parametrize("unit", ["岁", "级"])
def test_unknown_chinese_suffix_is_not_unitless(unit):
    assert check_claim_text(f"A 为 7{unit}。", ["A 为 7。"]).outcome is Outcome.INSUFFICIENT


@pytest.mark.parametrize(
    "evidence,claim,expected",
    [
        ("10²", "100", Outcome.EQUIVALENT),
        ("10²", "1000", Outcome.CONFLICT),
        ("10³", "1000", Outcome.EQUIVALENT),
        ("2³", "8", Outcome.EQUIVALENT),
        ("10⁻³", "0.001", Outcome.EQUIVALENT),
        ("-10²", "-100", Outcome.EQUIVALENT),
        ("10²mg", "0.1g", Outcome.EQUIVALENT),
        ("5 mV·s", "0.005 V·s", Outcome.EQUIVALENT),
        ("5 mV·s", "5 mV/s", Outcome.CONFLICT),
        ("5 mg*min", "5 mg/min", Outcome.CONFLICT),
        ("5 mg·h/L", "0.005 g·h/L", Outcome.EQUIVALENT),
        ("5 mg·h/L", "5 mg/h/L", Outcome.CONFLICT),
        ("5 mg*xyz", "5 mg", Outcome.INSUFFICIENT),
        ("50%", "50倍", Outcome.CONFLICT),
        ("2倍", "2倍", Outcome.EQUIVALENT),
        ("2倍", "3倍", Outcome.CONFLICT),
        ("2倍", "2", Outcome.INSUFFICIENT),
    ],
)
def test_superscript_powers_product_units_and_multiplier_boundaries(evidence, claim, expected):
    assert outcome(evidence, claim) is expected


def test_zero_to_non_positive_superscript_power_is_conservative():
    parsed = parse_quantity("0⁻²")
    assert parsed is not None and parsed.well_formed is False
    assert outcome("0⁻²", "0") is Outcome.INSUFFICIENT


@pytest.mark.parametrize(
    "evidence,claim,expected",
    [
        ("5 mg×s", "5 mg*s", Outcome.EQUIVALENT),
        ("5 mg＊s", "5 mg*s", Outcome.EQUIVALENT),
        ("5 mg∙s", "5 mg*s", Outcome.EQUIVALENT),
        ("5 mg・s", "5 mg*s", Outcome.EQUIVALENT),
        ("5 mg·s", "5 mg*s", Outcome.EQUIVALENT),
        ("5 mg x s", "5 mg*s", Outcome.EQUIVALENT),
        ("5 mg×s", "5 mg", Outcome.CONFLICT),
        ("5 mg＊s", "5 mg", Outcome.CONFLICT),
        ("5 mg∙s", "5 mg", Outcome.CONFLICT),
        ("5 mg・s", "5 mg", Outcome.CONFLICT),
        ("5 mg x s", "5 mg", Outcome.CONFLICT),
    ],
)
def test_all_product_operator_spellings_carry_the_same_dimension(evidence, claim, expected):
    assert outcome(evidence, claim) is expected


@pytest.mark.parametrize("text", ["5 mg·(s)", "5 mg/(kg·d)", "5 mg/", "5 mg（秒）"])
def test_unparseable_unit_tails_fail_closed_instead_of_truncating(text):
    mentions = parse_mentions(text)
    assert len(mentions) == 1
    unit = mentions[0].quantity.unit
    assert unit is not None and unit.known is False
    assert mentions[0].end == len(text)
    assert outcome(text, "5 mg") is Outcome.INSUFFICIENT


def test_cjk_compound_units_keep_the_longest_meaning():
    assert outcome("7个小时", "7小时") is Outcome.EQUIVALENT
    assert outcome("7个小时", "7个") is Outcome.CONFLICT
    assert outcome("7个星期", "7周") is Outcome.EQUIVALENT
    assert outcome("4个亚基", "4个亚基") is Outcome.EQUIVALENT
    for text in ("7周岁", "7个月"):
        unit = parse_mentions(text)[0].quantity.unit
        assert unit is not None and unit.known is False
    assert outcome("7周岁", "7周") is Outcome.INSUFFICIENT
    assert outcome("7个月", "7个") is Outcome.INSUFFICIENT


def test_identifier_digits_are_never_extracted_as_numeric_mentions():
    assert parse_mentions("CD4+") == ()
    assert parse_mentions("IL-6") == ()
    mentions = parse_mentions("SpO2 98%。")
    assert [(m.text, m.quantity.unit.symbol) for m in mentions] == [("98%", "%")]
    # A bare number after a whitespace separator is still a mention.
    assert [m.text for m in parse_mentions("CD4+ 4个")] == ["4个"]
    for claim, evidence in (
        ("A 为 4。", "A 为 CD4+。"),
        ("A 为 -6。", "A 为 IL-6。"),
        ("A 为 2。", "A 为 SpO2 98%。"),
    ):
        check = check_claim_text(claim, [evidence], subjects=("A",))
        assert check.outcome is not Outcome.EQUIVALENT
        assert check.mismatches
    assert (
        check_claim_text("A 为 98%。", ["A 为 SpO2 98%。"], subjects=("A",)).outcome
        is Outcome.EQUIVALENT
    )
    # Unit ranges must not be filtered out as identifiers (5mg-7mg).
    assert (
        check_claim_text("A 为 7mg。", ["A 为 5mg-7mg。"], subjects=("A",)).outcome
        is Outcome.EQUIVALENT
    )


def test_scientific_coefficients_keep_precision_and_do_not_support_partial_values():
    evidence = "2.00×10^-3 mg"
    assert q(evidence).low.as_tuple() == Decimal("0.00200").as_tuple()
    assert assess_value_text("0.002 mg", evidence).outcome is Outcome.EQUIVALENT
    for claim in ("0.001 mg", "-3 mg", "2 mg"):
        assert assess_value_text(claim, evidence).outcome is Outcome.CONFLICT
    assert not q("10^1001 mg").well_formed


@pytest.mark.parametrize("sign", ["⁺", "⁻"])
def test_superscript_sign_without_digits_is_not_a_value(sign):
    assert not q("10" + sign).well_formed
    assert outcome("10" + sign + " mg", "10 mg") is Outcome.INSUFFICIENT
    assert outcome("10", "10" + sign) is Outcome.INSUFFICIENT


def test_fullwidth_interval_and_percentage_preserve_boundaries_and_offsets():
    text = "甲为（５，７］ｍｇ，乙为５％。"
    first, second = parse_mentions(text)
    assert text[first.start:first.end] == "（５，７］ｍｇ"
    assert text[second.start:second.end] == "５％"
    assert first.quantity.low_inclusive is False
    assert first.quantity.high_inclusive is True
    assert second.quantity.unit.symbol == "%"
    assert outcome("（５，７）ｍｇ", "(5,7)mg") is Outcome.EQUIVALENT
    assert outcome("５％", "50‰") is Outcome.EQUIVALENT
    assert outcome("５％", "5‰") is Outcome.CONFLICT
