"""Regression coverage for scientific notation in the shared numeric parser."""

import pytest

from app.numeric import numeric_phrase_present, numeric_tokens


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
