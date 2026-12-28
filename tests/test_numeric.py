"""Regression coverage for scientific notation in the shared numeric parser."""

import pytest

from app.numeric import numeric_phrase_present, numeric_spans, numeric_tokens, numeric_value


@pytest.mark.parametrize(
    ("text", "expected"),
    [
        ("1e-3 mg", {"0.001"}),
        ("1.5E-5 mg", {"0.000015"}),
        ("1e3", {"1000"}),
        ("-1e-3 mg", {"-0.001"}),
        ("10^-9 mol/L", {"0.000000001"}),
    ],
)
def test_scientific_notation_is_one_numeric_token(text, expected):
    assert numeric_tokens(text) == expected


def test_scientific_notation_does_not_match_its_signed_exponent_as_a_value():
    assert numeric_phrase_present("-3 mg", "1e-3 mg") is False
    assert numeric_phrase_present("3 mg", "1e-3 mg") is False
    assert numeric_phrase_present("0.001 mg", "1e-3 mg") is True
    assert numeric_phrase_present("-9 mol/L", "10^-9 mol/L") is False
    assert numeric_phrase_present("9 mol/L", "10^-9 mol/L") is False


@pytest.mark.parametrize(
    ("expression", "expected"),
    [
        ("2×10^-3", "0.002"),
        ("-2.5 × 10 ^ −3", "-0.0025"),
        ("３×１０^＋２", "300"),
        ("1.25*10^2", "125"),
        ("2x10^-3", "0.002"),
    ],
)
def test_scientific_coefficient_is_part_of_one_value(expression, expected):
    assert numeric_value(expression) == expected
    assert numeric_tokens(expression) == {expected}
    assert numeric_spans(expression + " mg") == ((0, len(expression)),)
    assert numeric_phrase_present(expected + " mg", expression + " mg")
    assert numeric_phrase_present(expression + " mg", expected + " mg")


def test_scientific_range_and_plain_multiplication_remain_distinct():
    assert numeric_tokens("2×10^-3-4×10^-3 mg") == {"0.002", "0.004"}
    assert numeric_tokens("2×10 mg") == {"2", "10"}
