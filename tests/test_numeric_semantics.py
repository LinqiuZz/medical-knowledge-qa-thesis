"""Shared semantic comparisons and invariants for #47."""
import pytest
from app.numeric_semantics import Comparison, assess, compare, parse, missing_numbers


def quantity(text):
    mention, = parse(text)
    return mention.quantity


@pytest.mark.parametrize("a,b", [
    ("7mg", "0.007g"), ("7mg/mL", "7g/L"), ("1mmol/L", "0.001mol/L"),
    ("10mm/s", "1cm/s"), ("1000ms", "1s"), ("０．１Ｖ", "100mV"),
    ("1,000", "1000"), ("－７", "−7"), ("4个亚基", "4"),
    ("10²", "100"), ("10⁻³", ".001"), ("2³", "8"), ("1m²", "1000000mm²"),
    ("37°C", "98.6°F"), ("0℃", "273.15K"), ("5-7mg", "[0.005,0.007]g"),
    ("(-3,-1]mV", "(-0.003,-0.001]V"), ("≤10ms", "<=0.01s"),
    ("1mg·h/L", "3600mg*s/L"), ("1Hz", "60bpm"),
])
def test_equivalent(a, b):
    left, right = quantity(a), quantity(b)
    assert compare(left, right) == compare(right, left) == Comparison.EQUIVALENT
    assert not missing_numbers(a, b)


@pytest.mark.parametrize("a,b", [
    ("7mg", "7g"), ("7mg/mL", "7mg"), ("7mV", "7mg"), ("5-7", "-7"),
    ("[1,2)", "[1,2]"), ("(1,2]", "[1,2]"), ("<1", "≤1"), ("≈1", "1"),
    ("50%", "50倍"), ("7mV·s", "7mV/s"), ("1mg·h/L", "1mg/h/L"),
])
def test_conflict(a, b):
    left, right = quantity(a), quantity(b)
    assert compare(left, right) == compare(right, left) == Comparison.CONFLICT
    assert missing_numbers(a, b)


@pytest.mark.parametrize("a,b", [
    ("7xyz", "7xyz"), ("7xyz", "7"), ("7mV", "7"), ("7岁", "7"),
    ("7级", "7级"), ("7mg*xyz", "7mg"), ("0⁻²", "0"), ("[3,2]", "2"),
])
def test_unknown_is_never_equivalent(a, b):
    assert compare(quantity(a), quantity(b)) == Comparison.INSUFFICIENT
    assert missing_numbers(a, b)


def test_binding_and_ambiguity():
    evidence = "甲药剂量为7mg，乙药剂量为10mg。"
    assert not missing_numbers("甲药剂量为0.007g", evidence)
    assert missing_numbers("甲药剂量为10mg", evidence)
    assert missing_numbers("甲药浓度为7mg", evidence)
    assert next(assess("7mg", evidence))[1] == Comparison.INSUFFICIENT
    assert missing_numbers("57", "5 7")
    assert missing_numbers("7", "5-7")


def test_conversion_and_dimension_invariants():
    for n in range(-32, 33):
        for large, small in [("g", "mg"), ("s", "ms"), ("V", "mV"), ("m", "mm")]:
            q = quantity(f"{n}{large}")
            assert compare(q, q) == Comparison.EQUIVALENT
            assert compare(q, quantity(f"{1000*n}{small}")) == Comparison.EQUIVALENT
            assert compare(q, quantity(f"{n}mol")) == Comparison.CONFLICT
