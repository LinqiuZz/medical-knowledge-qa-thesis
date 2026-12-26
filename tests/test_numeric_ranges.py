"""Direct unit tests for shared numeric token and unit-range parsing (#8/#11)."""

from __future__ import annotations

import pytest

from app.numeric import (
    canonicalize_numeric_text,
    numeric_phrase_present,
    numeric_sign_conflict,
    numeric_spans,
    numeric_tokens,
    numeric_value,
)


@pytest.mark.parametrize(
    "text, expected_tokens",
    [
        # Positive ranges with and without units and across all range connectors
        ("5-7", {"5", "7"}),
        ("5\u22127", {"5", "7"}),
        ("5mg-7mg", {"5", "7"}),
        ("5mg\u22127mg", {"5", "7"}),
        ("5mg\u20137mg", {"5", "7"}),
        ("5mg\u20147mg", {"5", "7"}),
        ("5mg~7mg", {"5", "7"}),
        ("5mg\uff5e7mg", {"5", "7"}),
        ("5mg至7mg", {"5", "7"}),
        ("5mg到7mg", {"5", "7"}),
        ("5 mg-7 mg", {"5", "7"}),
        ("5mg - 7mg", {"5", "7"}),
        ("5次-7次", {"5", "7"}),
        ("5次/分-7次/分", {"5", "7"}),
        ("5个亚基-7个亚基", {"5", "7"}),
        ("1,000mg-2,000mg", {"1000", "2000"}),
        # True negative values (ASCII and Unicode minus)
        ("-7mg", {"-7"}),
        ("\u22127mg", {"-7"}),
        ("-0.5mV", {"-0.5"}),
        ("ST段压低-0.5mV", {"-0.5"}),
        ("第1次测得-0.5mV", {"1", "-0.5"}),
        ("甲酶1有-7mg", {"1", "-7"}),
        ("V1导联压低-0.5mV", {"1", "-0.5"}),
        ("5 -7", {"5", "-7"}),
        ("5mg -7mg", {"5", "-7"}),
        ("1e-3", {"0.001"}),
        ("1.5E-5", {"0.000015"}),
        ("10^-9/L", {"0.000000001"}),
        ("4/-7", {"4", "-7"}),
        # Negative ranges (and negative-to-positive range)
        ("-10℃至-5℃", {"-10", "-5"}),
        ("-10℃到-5℃", {"-10", "-5"}),
        ("-10--5", {"-10", "-5"}),
        ("-10~-5", {"-10", "-5"}),
        ("-10℃--5℃", {"-10", "-5"}),
        ("-10℃- -5℃", {"-10", "-5"}),
        ("-10℃-5℃", {"-10", "5"}),
        # Decimals, ratios and percentages
        ("0.12s-0.20s", {"0.12", "0.2"}),
        ("3:2", {"3", "2"}),
        ("1.5%", {"1.5"}),
        ("1.5%-2.5%", {"1.5", "2.5"}),
        # Superscripts and scientific notation
        ("10^9/L", {"1000000000"}),
        ("4×10^9/L-10×10^9/L", {"4000000000", "10000000000"}),
        ("mm²", set()),
        ("m²", set()),
        ("5mm²-7mm²", {"5", "7"}),
        ("5m²-7m²", {"5", "7"}),
        ("10³", {"10"}),
        ("10³-10⁴", {"10"}),
        ("5×10⁻³-7×10⁻³", {"5", "10", "7"}),
    ],
)
def test_numeric_tokens_handles_unit_ranges_signs_ratios_and_scientific(
    text, expected_tokens
):
    assert numeric_tokens(text) == expected_tokens
    spans = numeric_spans(text)
    assert len(spans) >= len(expected_tokens)
    for start, end in spans:
        assert 0 <= start < end <= len(text)


@pytest.mark.parametrize(
    "value, text, expected",
    [
        # Positive unit ranges support upper bound and reject negative upper bound
        ("7mg", "5mg-7mg", True),
        ("5mg", "5mg-7mg", True),
        ("-7mg", "5mg-7mg", False),
        ("7m", "5mg-7mg", False),
        ("7mg", "5mg\u22127mg", True),
        ("-7mg", "5mg\u22127mg", False),
        ("7mg", "5mg\u20137mg", True),
        ("-7mg", "5mg\u20137mg", False),
        ("7mg", "5mg\u20147mg", True),
        ("7mg", "5mg~7mg", True),
        ("7mg", "5mg\uff5e7mg", True),
        ("7mg", "5mg至7mg", True),
        ("7mg", "5mg到7mg", True),
        ("7次", "5次-7次", True),
        ("-7次", "5次-7次", False),
        ("7", "5-7", True),
        ("-7", "5-7", False),
        ("2000mg", "1,000mg-2,000mg", True),
        ("-2000mg", "1,000mg-2,000mg", False),
        # True negatives
        ("-7mg", "-7mg", True),
        ("7mg", "-7mg", False),
        ("-7mg", "\u22127mg", True),
        ("7mg", "\u22127mg", False),
        ("7mg", "共7次，-7mg", False),
        ("-0.5mV", "ST段压低-0.5mV", True),
        ("0.5mV", "ST段压低-0.5mV", False),
        ("-0.5mV", "第1次测得-0.50mV", True),
        # Negative ranges
        ("-5℃", "-10℃至-5℃", True),
        ("5℃", "-10℃至-5℃", False),
        ("-5", "-10--5", True),
        ("5", "-10--5", False),
        ("-5", "-10~-5", True),
        ("5", "-10~-5", False),
        ("-5℃", "-10℃--5℃", True),
        ("5℃", "-10℃--5℃", False),
        # Decimals, ratios and percentages
        ("0.20s", "0.12s-0.20s", True),
        ("0.12s", "0.12s-0.20s", True),
        ("-0.20s", "0.12s-0.20s", False),
        ("3:2", "房室传导3:2", True),
        ("3:2", "房室传导13:20", False),
        ("1.5%", "占1.5%", True),
        ("5%", "共5例，占1.5%", False),
        ("2.5%", "1.5%-2.5%", True),
        ("-2.5%", "1.5%-2.5%", False),
        # Superscripts and scientific expressions
        ("10^9/L", "白细胞4×10^9/L-10×10^9/L", False),
        ("4e9/L", "白细胞4×10^9/L-10×10^9/L", True),
        ("-10×10^9/L", "白细胞4×10^9/L-10×10^9/L", False),
        ("mm²", "面积5mm²-7mm²", True),
        ("m²", "面积5m²-7m²", True),
        ("7mm²", "面积5mm²-7mm²", True),
        ("-7mm²", "面积5mm²-7mm²", False),
        ("7m²", "面积5m²-7m²", True),
        ("-7m²", "面积5m²-7m²", False),
        ("10³", "数量10³-10⁴", True),
        ("10⁴", "数量10³-10⁴", True),
        ("-10⁴", "数量10³-10⁴", False),
    ],
)
def test_numeric_phrase_present_boundaries(value, text, expected):
    assert numeric_phrase_present(value, text) is expected


def test_canonicalize_and_numeric_value_preserve_range_operators():
    assert canonicalize_numeric_text("0.12s-0.20s") == "0.12s-0.2s"
    assert canonicalize_numeric_text("5mg\u22127mg") == "5mg-7mg"
    assert canonicalize_numeric_text("5mg+7mg") == "5mg+7mg"
    assert numeric_value("-7") == "-7"
    assert numeric_value("\u22120.50") == "-0.5"
    assert numeric_value("5mg-7mg") is None
    assert numeric_value("5-7") is None


@pytest.mark.parametrize(
    "value, text, expected",
    [
        # Positive range bounds contradict a requested negative value.
        ("-7mg", "甲酶有5-7mg个亚基。", True),
        ("-7mg", "甲酶有5mg-7mg个亚基。", True),
        ("-7mg", "甲酶有5mg\u22127mg个亚基。", True),
        ("-7次", "甲酶有5次-7次。", True),
        ("-0.20s", "间期0.12s-0.20s。", True),
        ("-10\u2074", "数量10\u00b3-10\u2074。", True),
        # A negative explicit value contradicts a requested positive one.
        ("7mg", "甲酶有5mg -7mg个亚基。", True),
        ("7mg", "甲酶有-7mg个亚基。", True),
        ("0.5mV", "ST段压低-0.5mV。", True),
        ("5\u2103", "温度-10\u2103至-5\u2103。", True),
        # Same sign (or a supported endpoint) is not a conflict.
        ("7mg", "甲酶有5-7mg个亚基。", False),
        ("-7mg", "甲酶有5mg -7mg个亚基。", False),
        ("-7mg", "甲酶有-7mg个亚基。", False),
        # A magnitude that never occurs is a missing value, not a sign conflict.
        ("4mg", "甲酶有14mg个亚基。", False),
        ("4", "甲酶有14个亚基。", False),
        ("5mg", "甲酶有5-7mg个亚基。", False),
        ("7mg", "甲酶有7mg个亚基。", False),
        ("", "甲酶有7mg个亚基。", False),
        ("7mg", "", False),
    ],
)
def test_numeric_sign_conflict_requires_opposite_sign_magnitude(value, text, expected):
    assert numeric_sign_conflict(value, text) is expected
