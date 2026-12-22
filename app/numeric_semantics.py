"""Deterministic quantity comparisons. No network or floating point conversion."""
import re
import unicodedata
from dataclasses import dataclass
from decimal import Decimal, localcontext
from enum import Enum
from fractions import Fraction


class Comparison(str, Enum):
    EQUIVALENT = "equivalent"
    CONFLICT = "conflict"
    INSUFFICIENT = "insufficient"


@dataclass(frozen=True)
class Quantity:
    low: Fraction
    high: Fraction | None
    closed: tuple[bool, bool]
    operator: str
    unit: str
    dimension: tuple
    known: bool


@dataclass(frozen=True)
class QuantityMention:
    quantity: Quantity
    subject: str
    attribute: str
    span: tuple[int, int]


# Unit keys are case-sensitive: mM (millimolar) is not mm (millimetre) and M
# (molar) is not m (metre).  Common upper/lower case spellings of unambiguous
# units are listed explicitly, and any other spelling is fail-closed unknown.
# ML (which can denote megaliter in SI) and non-standard Kg are deliberately
# not folded to mL / kg; they remain unknown/insufficient.
_UNITS = {}
for dimension, scales in {
    "mass": {
        "kg": 1000, "KG": 1000, "g": 1, "mg": ".001", "MG": ".001",
        "μg": ".000001", "ug": ".000001", "ng": ".000000001",
    },
    "volume": {
        "l": 1, "L": 1, "ml": ".001", "mL": ".001",
        "μl": ".000001", "uL": ".000001", "μL": ".000001",
    },
    "time": {"s": 1, "ms": ".001", "min": 60, "h": 3600},
    "length": {"m": 1, "cm": ".01", "mm": ".001"},
    "voltage": {
        "v": 1, "V": 1, "mv": ".001", "mV": ".001", "μv": ".000001",
        "μV": ".000001", "uv": ".000001", "uV": ".000001",
    },
    "amount": {"mol": 1, "mmol": ".001", "MMOL": ".001", "μmol": ".000001"},
    # Conventional millimetre of mercury is defined by the standard atmosphere:
    # 760 mmHg = 101325 Pa exactly, so 760 mmHg and 101325 Pa compare equal.
    "pressure": {
        "mmHg": Fraction(101325, 760), "MMHG": Fraction(101325, 760),
        "Pa": 1, "pa": 1, "kPa": 1000, "kpa": 1000,
    },
    "frequency": {"Hz": 1, "hz": 1, "bpm": Fraction(1, 60), "BPM": Fraction(1, 60)},
    "temperature": {"°C": 1, "°c": 1, "°F": Fraction(5, 9), "°f": Fraction(5, 9), "K": 1, "k": 1},
    "equivalent": {"eq": 1, "Eq": 1, "meq": ".001", "mEq": ".001", "MEQ": ".001"},
    "percent": {"%": 1}, "multiplier": {"倍": 1}, "activity": {"iu": 1, "IU": 1},
}.items():
    for name, scale in scales.items():
        _UNITS[name] = dimension, Fraction(scale)

_SUPER = "⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺"
_TRANS = str.maketrans(_SUPER, "0123456789-+")
_NUM = r"[+-]?(?:(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?|\.\d+)(?:\^[+-]?\d+)?"
_UNIT = r"(?:°[cCfF]|[A-Za-zμ]+(?:\^\d+)?|%|倍|岁|级)(?:[/·*][A-Za-zμ]+(?:\^\d+)?)*"
_TOKEN = re.compile(
    rf"(?<![\d.])(?:(?P<open>[\[(])\s*(?P<lo>{_NUM})\s*,\s*(?P<hi>{_NUM})\s*(?P<close>[\])])"
    rf"|(?P<op><=|>=|[<>≤≥≈=])?\s*(?P<value>{_NUM})(?:\s*(?:-|~|至|–|—)\s*(?P<end>{_NUM}))?)"
    rf"(?!\d)(?!\.\d)(?:\s*(?P<unit>{_UNIT}))?"
)


def normalize(text):
    text = re.sub(f"[{_SUPER}]+", lambda m: "^" + m[0].translate(_TRANS), str(text or ""))
    return unicodedata.normalize("NFKC", text).replace("−", "-")


def _scale(unit):
    dimensions = {}
    factor = Fraction(1)
    sign = 1
    for term in re.split(r"([/·*])", unit):
        if term in ("/", "·", "*"):
            sign = -1 if term == "/" else 1
            continue
        name, _, power = term.partition("^")
        if not name:
            continue
        if name not in _UNITS or power not in ("", "2", "3"):
            return None, None
        dimension, scale = _UNITS[name]
        if dimension == "temperature" and name != unit:
            return None, None
        exponent = sign * int(power or 1)
        dimensions[dimension] = dimensions.get(dimension, 0) + exponent
        factor *= scale ** exponent
    return tuple(sorted((k, v) for k, v in dimensions.items() if v)), factor


def _quantity(m):
    unit = m["unit"] or ""
    dimension, scale = _scale(unit)
    operator = m["op"] or "="
    operator = {"≤": "<=", "≥": ">="}.get(operator, operator)
    upper = m["hi"] or m["end"]
    closed = (m["open"] != "(", m["close"] != ")")

    def convert(token):
        base, _, power = token.replace(",", "").partition("^")
        if len(base) > 128 or len(power) > 3 or abs(int(power or 1)) > 32:
            raise ValueError
        value = Fraction(Decimal(base)) ** int(power or 1)
        if unit in ("°f", "°F"):
            value -= 32
        if unit in ("k", "K"):
            value -= Fraction("273.15")
        return value * (scale or 1)

    try:
        low = convert(m["lo"] or m["value"])
        high = convert(upper) if upper else None
        known = dimension is not None and (high is None or (low <= high and not m["op"]))
    except (ValueError, ZeroDivisionError, ArithmeticError):
        low, high, known = Fraction(0), None, False
    return Quantity(low, high, closed, operator, unit, dimension or (), known)


def parse(text):
    text = normalize(text)
    last = 0
    previous_subject = ""
    for m in _TOKEN.finditer(text):
        prefix = re.split(r"[，,。;!?\n]", text[last:m.start()])[-1]
        label = re.sub(r"\s+|(?:为|是|等于)$", "", prefix.strip())
        subject, _, attribute = label.partition("的")
        if not attribute:
            parts = re.fullmatch(r"(.+?)(剂量|浓度|时间|振幅|阈值|电压|长度|频率|温度)", label)
            if parts:
                subject, attribute = parts.groups()
            elif label in ("剂量", "浓度", "时间", "振幅", "阈值", "电压", "长度", "频率", "温度"):
                subject, attribute = previous_subject, label
        yield QuantityMention(_quantity(m), subject, attribute, m.span())
        previous_subject, last = subject, m.end()


def _close(left, right):
    if left == right:
        return True
    scale = max(abs(left), abs(right))
    return bool(scale) and abs(left - right) <= scale * Fraction(1, 10**9)


def _same_value(left, right):
    if left is None or right is None:
        return left is None and right is None
    return _close(left, right)


def compare(left, right):
    if not left.known or not right.known or bool(left.unit) != bool(right.unit):
        return Comparison.INSUFFICIENT
    if (
        left.dimension != right.dimension
        or left.closed != right.closed
        or left.operator != right.operator
        or not _same_value(left.low, right.low)
        or not _same_value(left.high, right.high)
    ):
        return Comparison.CONFLICT
    return Comparison.EQUIVALENT


def assess(claim, evidence):
    available = list(parse(evidence))
    for requested in parse(claim):
        matches = [m for m in available if
                   (not requested.subject or m.subject == requested.subject)
                   and (not requested.attribute or m.attribute == requested.attribute)]
        if not matches:
            yield requested, Comparison.INSUFFICIENT
            continue
        outcomes = {compare(requested.quantity, m.quantity) for m in matches}
        if len(outcomes) != 1 or (not requested.subject and len({m.subject for m in matches}) > 1):
            yield requested, Comparison.INSUFFICIENT
        else:
            yield requested, outcomes.pop()


def canonical_decimal(value):
    """Canonical plain-decimal text for a Fraction (no reduced fraction strings)."""
    if value == 0:
        return "0"
    with localcontext() as context:
        context.prec = max(28, len(str(abs(value.numerator))) + len(str(value.denominator)) + 8)
        decimal_value = Decimal(value.numerator) / Decimal(value.denominator)
        normalised = decimal_value.normalize()
    if normalised == 0:
        return "0"
    return format(normalised, "f")


def missing_numbers(claim, evidence):
    return sorted({canonical_decimal(m.quantity.low) for m, outcome in assess(claim, evidence)
                   if outcome != Comparison.EQUIVALENT})


def _finding_outcome(left, right):
    outcome = compare(left, right)
    if (
        outcome == Comparison.INSUFFICIENT
        and left.known
        and right.known
        and bool(left.unit) != bool(right.unit)
    ):
        # A known parsed quantity versus a bare number is a definite
        # incompatibility, not an unknown spelling.
        return Comparison.CONFLICT
    return outcome


def finding_outcome(claim, evidence):
    """Single-value counterpart of ``numeric_findings``.

    Returns the same outcome classification ``numeric_findings`` would use
    for the requested claim number, including the definite CONFLICT for a
    known unit versus a bare number.
    """

    available = list(parse(evidence))
    for requested in parse(claim):
        matches = [
            m for m in available
            if (not requested.subject or m.subject == requested.subject)
            and (not requested.attribute or m.attribute == requested.attribute)
        ]
        if not matches:
            return Comparison.INSUFFICIENT
        outcomes = {
            _finding_outcome(requested.quantity, m.quantity) for m in matches
        }
        if (
            len(outcomes) != 1
            or (not requested.subject and len({m.subject for m in matches}) > 1)
        ):
            return Comparison.INSUFFICIENT
        return outcomes.pop()
    return Comparison.INSUFFICIENT


def numeric_findings(claim, evidence):
    """Split claim numbers into definite conflicts and unknown/uncomparable."""

    available = list(parse(evidence))
    conflicts: set[str] = set()
    unresolved: set[str] = set()
    for requested in parse(claim):
        matches = [
            m for m in available
            if (not requested.subject or m.subject == requested.subject)
            and (not requested.attribute or m.attribute == requested.attribute)
        ]
        number = canonical_decimal(requested.quantity.low)
        if not matches:
            unresolved.add(number)
            continue
        outcomes = {
            _finding_outcome(requested.quantity, m.quantity) for m in matches
        }
        if (
            len(outcomes) != 1
            or (not requested.subject and len({m.subject for m in matches}) > 1)
        ):
            unresolved.add(number)
            continue
        outcome = outcomes.pop()
        if outcome == Comparison.CONFLICT:
            conflicts.add(number)
        elif outcome == Comparison.INSUFFICIENT:
            unresolved.add(number)
    return sorted(conflicts), sorted(unresolved)


def numeric_value(text):
    return bool(_TOKEN.fullmatch(normalize(text)))