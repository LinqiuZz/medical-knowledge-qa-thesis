"""Structured numeric semantics shared by qualification (#8) and review (#11).

The module is the single source of truth for meaning of numeric statements:

* lexical recognition stays in app.numeric (fullwidth digits/signs, Unicode
  minus, thousands separators, superscripts and negative signs keep their
  existing token boundaries);
* this module turns numeric fragments into Quantity objects with a value or
  interval (open/closed bounds), comparator, whitelist unit, dimension and a
  bound subject / attribute (QuantityMention);
* compare_quantities is the deterministic comparator used by both evidence
  qualification and citation verification. It returns exactly one of
  EQUIVALENT / CONFLICT / INSUFFICIENT.

Unit handling is deliberately a small explicit medical / ECG whitelist using
Decimal conversions. There is no fuzzy fallback to a pure numeric set:
unknown units (7xyz), a physical unit on one side only (7mV vs 7) and missing
units are always INSUFFICIENT. Dimensionless count units (4个亚基) and percent
remain compatible with a bare number so the existing counting regressions keep
their behaviour.
"""

from __future__ import annotations

import re
import unicodedata
from dataclasses import dataclass, field, replace
from decimal import Decimal, localcontext
from enum import Enum
from fractions import Fraction
from typing import Any, Iterable, Sequence

from .numeric import NUMBER_TOKEN, _CN_UNIT_SEG, decimal_number, normalize_numeric_text

__all__ = [
    "Comparator",
    "Outcome",
    "Unit",
    "Quantity",
    "QuantityMention",
    "Comparison",
    "ValueAssessment",
    "ClaimMismatch",
    "NumericClaimCheck",
    "lookup_unit",
    "parse_quantity",
    "parse_mentions",
    "compare_quantities",
    "assess_value_text",
    "check_claim_text",
]


class Outcome(str, Enum):
    """Deterministic result of comparing a claim with evidence."""

    EQUIVALENT = "equivalent"
    CONFLICT = "conflict"
    INSUFFICIENT = "insufficient"


class Comparator(str, Enum):
    """Comparison operator attached to one numeric expression."""

    EQ = "="
    LT = "<"
    LE = "<="
    GT = ">"
    GE = ">="
    APPROX = "≈"
    RANGE = "range"


@dataclass(frozen=True, slots=True)
class Unit:
    """A parsed unit.

    dimension is None for an unrecognised suffix such as xyz. For a known
    unit, base = value * factor + offset converts a value into the
    dimension's canonical base unit (g, L, s, mol, V, m, Hz, Pa, K, IU, ...).
    """

    symbol: str
    dimension: str | None
    factor: Decimal | None = None
    offset: Decimal = Decimal("0")
    exact_factor: Fraction | None = field(default=None, compare=False, repr=False)
    exact_offset: Fraction = field(default=Fraction(0), compare=False, repr=False)

    @property
    def known(self) -> bool:
        return self.dimension is not None


@dataclass(frozen=True, slots=True)
class Quantity:
    """A structured numeric value: point or interval plus comparator/unit.

    low/high are the literal bounds in unit. A bare point uses low == high
    with inclusive bounds and comparator '='. A range (5-7) uses comparator
    'range' and inclusive defaults. Open bounds arise from < / > (or explicit
    bracket syntax) and are kept in low_inclusive / high_inclusive. tolerance
    is the half-ULP window of an approximate value, derived from the literal's
    decimal precision.
    """

    low: Decimal | None
    high: Decimal | None
    low_inclusive: bool
    high_inclusive: bool
    comparator: Comparator
    unit: Unit | None = None
    raw: str = ""
    tolerance: Decimal | None = None
    well_formed: bool = True

    @property
    def is_point(self) -> bool:
        return (
            self.well_formed
            and self.low is not None
            and self.high is not None
            and self.low == self.high
            and self.comparator in (Comparator.EQ, Comparator.APPROX)
        )

    @property
    def is_range(self) -> bool:
        return self.well_formed and self.comparator is Comparator.RANGE


@dataclass(frozen=True, slots=True)
class QuantityMention:
    """A numeric mention located in text, with its local subject/attribute."""

    quantity: Quantity
    start: int
    end: int
    text: str
    subject: str | None = None
    attribute: str | None = None
    subject_ambiguous: bool = False
    attribute_ambiguous: bool = False
    negated_phrase: str = ""


@dataclass(frozen=True, slots=True)
class Comparison:
    """Outcome plus a stable machine-readable reason code."""

    outcome: Outcome
    code: str
    detail: str = ""
    evidence: Quantity | None = None
    claim: Quantity | None = None

    @property
    def ok(self) -> bool:
        return self.outcome is Outcome.EQUIVALENT


@dataclass(frozen=True, slots=True)
class ValueAssessment:
    """Aggregate of comparing one requested value expression with text."""

    outcome: Outcome
    code: str
    detail: str = ""
    comparisons: tuple[Comparison, ...] = ()


@dataclass(frozen=True, slots=True)
class ClaimMismatch:
    """One claim mention that evidence does not prove."""

    mention: QuantityMention
    outcome: Outcome
    code: str
    detail: str = ""


@dataclass(frozen=True, slots=True)
class NumericClaimCheck:
    """Result of checking every numeric mention in a claim against evidence."""

    claim_mentions: tuple[QuantityMention, ...] = ()
    mismatches: tuple[ClaimMismatch, ...] = ()

    @property
    def checked(self) -> bool:
        return bool(self.claim_mentions)

    @property
    def outcome(self) -> Outcome | None:
        if not self.claim_mentions:
            return None
        if not self.mismatches:
            return Outcome.EQUIVALENT
        if any(item.outcome is Outcome.CONFLICT for item in self.mismatches):
            return Outcome.CONFLICT
        return Outcome.INSUFFICIENT

    @property
    def numbers(self) -> tuple[str, ...]:
        labels = {_quantity_label(item.mention.quantity) for item in self.mismatches}
        return tuple(sorted(labels))

    @property
    def codes(self) -> tuple[str, ...]:
        return tuple(dict.fromkeys(item.code for item in self.mismatches))


# ---------------------------------------------------------------------------
# Explicit unit whitelist (Decimal factors to a canonical base unit)
# ---------------------------------------------------------------------------

_ATOM_ROWS: list[tuple[str, str, str | Decimal, str, tuple[str, ...]]] = [
    # mass, base g
    ("kg", "mass", "1000", "0", ("kg", "千克", "公斤")),
    ("g", "mass", "1", "0", ("g", "克")),
    ("mg", "mass", "0.001", "0", ("mg", "毫克")),
    ("μg", "mass", "0.000001", "0", ("μg", "µg", "ug", "mcg", "微克")),
    ("ng", "mass", "0.000000001", "0", ("ng", "纳克")),
    ("pg", "mass", "0.000000000001", "0", ("pg", "皮克")),
    # volume, base L
    ("L", "volume", "1", "0", ("L", "l", "升")),
    ("mL", "volume", "0.001", "0", ("mL", "ml", "毫升")),
    ("dL", "volume", "0.1", "0", ("dL", "dl", "分升")),
    ("cL", "volume", "0.01", "0", ("cL", "cl", "厘升")),
    ("μL", "volume", "0.000001", "0", ("μL", "µL", "uL", "ul", "微升")),
    ("nL", "volume", "0.000000001", "0", ("nL", "nl", "纳升")),
    # time, base s
    ("h", "time", "3600", "0", ("h", "hr", "hrs", "小时", "个小时", "个钟头")),
    ("min", "time", "60", "0", ("min", "mins", "分钟", "分")),
    ("s", "time", "1", "0", ("s", "秒")),
    ("ms", "time", "0.001", "0", ("ms", "毫秒")),
    ("μs", "time", "0.000001", "0", ("μs", "µs", "us", "微秒")),
    ("ns", "time", "0.000000001", "0", ("ns", "纳秒")),
    ("d", "time", "86400", "0", ("d", "day", "days", "天", "日")),
    ("周", "time", "604800", "0", ("周", "星期", "个星期", "个礼拜")),
    # amount of substance, base mol
    ("mol", "amount", "1", "0", ("mol", "摩尔")),
    ("mmol", "amount", "0.001", "0", ("mmol", "毫摩尔")),
    ("μmol", "amount", "0.000001", "0", ("μmol", "µmol", "umol", "微摩尔")),
    ("nmol", "amount", "0.000000001", "0", ("nmol", "纳摩尔")),
    ("pmol", "amount", "0.000000000001", "0", ("pmol", "皮摩尔")),
    ("kmol", "amount", "1000", "0", ("kmol",)),
    # common molar shorthands -> amount/volume
    ("mmol/L", "amount/volume", "0.001", "0", ("mM",)),
    ("μmol/L", "amount/volume", "0.000001", "0", ("μM", "uM")),
    ("nmol/L", "amount/volume", "0.000000001", "0", ("nM",)),
    ("pmol/L", "amount/volume", "0.000000000001", "0", ("pM",)),
    ("mol/L", "amount/volume", "1", "0", ("M",)),
    # equivalent, base Eq
    ("Eq", "equivalent", "1", "0", ("Eq", "当量")),
    ("mEq", "equivalent", "0.001", "0", ("mEq", "meq", "毫当量")),
    ("μEq", "equivalent", "0.000001", "0", ("μEq", "µEq", "uEq")),
    # voltage, base V
    ("kV", "voltage", "1000", "0", ("kV",)),
    ("V", "voltage", "1", "0", ("V", "伏")),
    ("mV", "voltage", "0.001", "0", ("mV", "毫伏")),
    ("μV", "voltage", "0.000001", "0", ("μV", "µV", "uV", "微伏")),
    # length, base m
    ("km", "length", "1000", "0", ("km", "千米", "公里")),
    ("m", "length", "1", "0", ("m", "米")),
    ("dm", "length", "0.1", "0", ("dm", "分米")),
    ("cm", "length", "0.01", "0", ("cm", "厘米")),
    ("mm", "length", "0.001", "0", ("mm", "毫米")),
    ("μm", "length", "0.000001", "0", ("μm", "µm", "um", "微米")),
    ("nm", "length", "0.000000001", "0", ("nm", "纳米")),
    # frequency, base Hz
    ("GHz", "frequency", "1000000000", "0", ("GHz", "吉赫兹")),
    ("MHz", "frequency", "1000000", "0", ("MHz", "兆赫兹")),
    ("kHz", "frequency", "1000", "0", ("kHz", "千赫兹")),
    ("Hz", "frequency", "1", "0", ("Hz", "赫兹")),
    # pressure, base Pa
    ("kPa", "pressure", "1000", "0", ("kPa", "千帕")),
    ("Pa", "pressure", "1", "0", ("Pa", "帕")),
    ("mmHg", "pressure", "133.322387415", "0", ("mmHg", "毫米汞柱")),
    # absolute temperature, base K
    ("K", "temperature", "1", "0", ("K", "开尔文")),
    ("℃", "temperature", "1", "273.15", ("℃", "°C", "摄氏度")),
    # international units
    ("IU", "iu", "1", "0", ("IU", "国际单位")),
    ("mIU", "iu", "0.001", "0", ("mIU", "毫国际单位")),
    ("U", "iu", "1", "0", ("U",)),
    ("mU", "iu", "0.001", "0", ("mU",)),
    # dimensionless ratio family (percent is compared at face value: 50% == 50)
    ("%", "percent", "1", "0", ("%",)),
    ("‰", "percent", "0.1", "0", ("‰",)),
    ("倍", "multiplier", "1", "0", ("倍",)),
]

_COUNT_SYMBOLS = (
    "个", "只", "条", "项", "例", "人", "名", "枚", "粒", "片", "支", "组",
    "种", "类", "套", "张", "道", "根", "对", "份", "台", "本", "颗", "滴",
    "处", "侧", "段", "句", "步", "件", "位", "株", "孔", "管", "瓶", "盒",
    "包", "袋", "次",
)
for _count_symbol in _COUNT_SYMBOLS:
    _ATOM_ROWS.append((_count_symbol, "count", "1", "0", (_count_symbol,)))

with localcontext() as _ctx:  # one beat per minute, expressed in Hz
    _ctx.prec = 50
    _BPM_FACTOR = Decimal(1) / Decimal(60)
_ATOM_ROWS.append(("bpm", "frequency", _BPM_FACTOR, "0", ("bpm",)))

_ATOM_TABLE: dict[str, Unit] = {}
for _canonical, _dimension, _factor, _offset, _aliases in _ATOM_ROWS:
    _factor_decimal = Decimal(_factor) if not isinstance(_factor, Decimal) else _factor
    _offset_decimal = Decimal(_offset)
    if _canonical == "bpm":
        _exact_factor = Fraction(1, 60)
    else:
        _exact_factor = Fraction(_factor_decimal)
    _unit = Unit(
        _canonical,
        _dimension,
        _factor_decimal,
        _offset_decimal,
        _exact_factor,
        Fraction(_offset_decimal),
    )
    for _alias in _aliases:
        _ATOM_TABLE[_alias] = _unit
    _ATOM_TABLE.setdefault(_canonical, _unit)

_CJK_SURFACES = tuple(
    sorted(
        (surface for surface in _ATOM_TABLE if any(ord(ch) > 0x2E7F for ch in surface)),
        key=len,
        reverse=True,
    )
)
# CJK compounds that begin with a known one-character atom (个/周) but are not
# that unit: 7个月 is not 7个 and 7周岁 is not 7周.  They must be matched before
# the shorter known atom and stay an unknown unit (conservative insufficient).
_CJK_UNKNOWN_COMPOUNDS = ("个月", "周岁")
_SUPERSCRIPT_CHARS = "⁰¹²³⁴⁵⁶⁷⁸⁹"
_SUPERSCRIPT_TABLE = str.maketrans(_SUPERSCRIPT_CHARS, "0123456789")
_UNIT_RUN_RE = re.compile(r"[A-Za-zµμ%‰℃°⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+")
_DIMENSIONLESS_DIMENSIONS = frozenset({"count", "percent"})
_UNIT_OPERATORS = "/／·•⋅*×＊∙・"
_UNIT_OPENERS = "([（【"
_UNIT_CLOSERS = ")]）】"
_UNIT_OPEN_TO_CLOSE = {"(": ")", "[": "]", "（": "）", "【": "】"}


def _normalize_unit_key(text: str) -> str:
    key = str(text or "").strip()
    key = key.replace("／", "/")
    for product_symbol in ("·", "•", "⋅", "×", "＊", "∙", "・"):
        key = key.replace(product_symbol, "*")
    return re.sub(r"\s+", "", key)


def lookup_unit(text: str) -> Unit | None:
    """Return a whitelist Unit for a full unit expression, else None."""

    def atom_for(piece: str) -> Unit | None:
        atom = _ATOM_TABLE.get(piece)
        if atom is not None:
            return atom
        power = re.search(r"[⁰¹²³⁴⁵⁶⁷⁸⁹]+$", piece)
        if power is None:
            return None
        base = _ATOM_TABLE.get(piece[: power.start()])
        if base is None or base.offset != 0 or base.factor is None:
            return None
        exponent = int(power.group(0).translate(_SUPERSCRIPT_TABLE))
        if not 1 <= exponent <= 4:
            return None
        with localcontext() as context:
            context.prec = 50
            factor = base.factor ** exponent
        exact_base = base.exact_factor if base.exact_factor is not None else Fraction(base.factor)
        return Unit(
            piece,
            f"{base.dimension}^{exponent}",
            factor,
            Decimal("0"),
            exact_base ** exponent,
            Fraction(0),
        )

    key = _normalize_unit_key(text)
    if not key:
        return None
    parts = key.split("/")
    numerator = [piece for piece in parts[0].split("*") if piece]
    denominator = [
        piece for part in parts[1:] for piece in part.split("*") if piece
    ]
    if not numerator or (len(parts) > 1 and not denominator):
        return None
    numerator_units: list[Unit] = []
    denominator_units: list[Unit] = []
    for piece in numerator:
        atom = atom_for(piece)
        if atom is None:
            return None
        numerator_units.append(atom)
    for piece in denominator:
        atom = atom_for(piece)
        if atom is None:
            return None
        denominator_units.append(atom)
    if not denominator_units and len(numerator_units) == 1:
        return numerator_units[0]
    with localcontext() as context:
        context.prec = 50
        factor = Decimal(1)
        for atom in numerator_units:
            factor *= atom.factor  # type: ignore[operator]
        for atom in denominator_units:
            factor /= atom.factor  # type: ignore[operator]
    exact = Fraction(1)
    for atom in numerator_units:
        exact *= atom.exact_factor if atom.exact_factor is not None else Fraction(atom.factor)
    for atom in denominator_units:
        exact /= atom.exact_factor if atom.exact_factor is not None else Fraction(atom.factor)
    numerator_dims = sorted(atom.dimension for atom in numerator_units if atom.dimension)
    denominator_dims = sorted(
        atom.dimension for atom in denominator_units if atom.dimension
    )
    dimension = "*".join(numerator_dims)
    if denominator_dims:
        dimension = f"{dimension}/{'*'.join(denominator_dims)}"
    if dimension == "count/time":
        # A count per unit time is a frequency; this lets bpm match 次/min.
        dimension = "frequency"
    symbol = "*".join(atom.symbol for atom in numerator_units)
    if denominator_units:
        symbol = f"{symbol}/{'*'.join(atom.symbol for atom in denominator_units)}"
    return Unit(symbol, dimension, factor, Decimal("0"), exact, Fraction(0))


# ---------------------------------------------------------------------------
# Comparators and lexical cues
# ---------------------------------------------------------------------------

_PREFIX_COMPARATORS: tuple[tuple[str, Comparator], ...] = tuple(
    sorted(
        (
            (">=", Comparator.GE),
            ("<=", Comparator.LE),
            ("≥", Comparator.GE),
            ("≤", Comparator.LE),
            ("≈", Comparator.APPROX),
            (">", Comparator.GT),
            ("<", Comparator.LT),
            ("=", Comparator.EQ),
            ("大于等于", Comparator.GE),
            ("小于等于", Comparator.LE),
            ("不低于", Comparator.GE),
            ("不小于", Comparator.GE),
            ("不少于", Comparator.GE),
            ("不超过", Comparator.LE),
            ("不高于", Comparator.LE),
            ("不大于", Comparator.LE),
            ("至少", Comparator.GE),
            ("最少", Comparator.GE),
            ("至多", Comparator.LE),
            ("最多", Comparator.LE),
            ("超过", Comparator.GT),
            ("高于", Comparator.GT),
            ("大于", Comparator.GT),
            ("多于", Comparator.GT),
            ("低于", Comparator.LT),
            ("小于", Comparator.LT),
            ("少于", Comparator.LT),
            ("不足", Comparator.LT),
            ("约等于", Comparator.APPROX),
            ("大约是", Comparator.APPROX),
            ("大约", Comparator.APPROX),
            ("约为", Comparator.APPROX),
            ("约有", Comparator.APPROX),
            ("接近", Comparator.APPROX),
            ("约", Comparator.APPROX),
            ("等于", Comparator.EQ),
        ),
        key=lambda item: len(item[0]),
        reverse=True,
    )
)
_SUFFIX_COMPARATORS: tuple[tuple[str, Comparator], ...] = tuple(
    sorted(
        (
            ("及以上", Comparator.GE),
            ("或以上", Comparator.GE),
            ("以上", Comparator.GE),
            ("及以下", Comparator.LE),
            ("或以下", Comparator.LE),
            ("以下", Comparator.LE),
            ("以内", Comparator.LE),
            ("之内", Comparator.LE),
            ("左右", Comparator.APPROX),
            ("上下", Comparator.APPROX),
        ),
        key=lambda item: len(item[0]),
        reverse=True,
    )
)
_RANGE_SYMBOLS = frozenset({"-", "−", "–", "—", "~", "～", "〜", "至", "到"})
_RANGE_SEPARATORS = ("至", "到", "-", "−", "–", "—", "~", "～", "〜")

_TRAILING_CUES: tuple[str, ...] = tuple(
    sorted(
        {
            "分别为", "分别", "各为", "依次为", "约等于", "不大于", "不小于",
            "不低于", "不超过", "不高于", "不少于", "大于等于", "小于等于",
            "大约是", "大约", "约为", "约有", "接近", "超过", "高于", "大于",
            "多于", "低于", "小于", "少于", "不足", "至少", "至多", "最多",
            "最少", "等于", "达到", "显示", "保持", "维持", "包括", "呈现",
            "为", "是", "有", "达", "呈", "在", "约", "较", "<=", ">=",
            "≥", "≤", "≈", "<", ">", "=", ":", "：", "第",
        },
        key=len,
        reverse=True,
    )
)
_LEADING_CONNECTORS: tuple[str, ...] = tuple(
    sorted(
        {
            "以及", "还有", "并且", "而且", "同时", "另外", "此外", "其中",
            "分别", "和", "及", "与", "或", "、", "，", ",", "；", ";", "：", ":",
        },
        key=len,
        reverse=True,
    )
)
_ATTRIBUTE_SUFFIXES: tuple[str, ...] = (
    "阈值", "剂量", "浓度", "含量", "水平", "范围", "速率", "频率", "时间",
    "时长", "数量", "数目", "个数", "次数", "步数", "重量", "体重", "温度",
    "血压", "心率", "面积", "体积", "比例", "分数", "指数", "系数", "窗口",
    "限值", "上限", "下限", "标准", "结果", "指标", "参数", "程度", "等级",
    "值", "量", "期", "率", "度", "数", "压", "温", "重", "长", "高", "宽",
    "深",
)
_SUBJECT_CONNECTORS = ("以及", "和", "与", "及", "、", "或", "分别")
_GENERIC_NON_SUBJECTS = frozenset(
    {"测得", "测量", "检测", "检查", "观察", "显示", "提示", "记录"}
)


# ---------------------------------------------------------------------------
# Small text helpers
# ---------------------------------------------------------------------------

def _skip_ws(text: str, pos: int) -> int:
    while pos < len(text) and text[pos].isspace():
        pos += 1
    return pos


_UNIT_SUFFIX_ZH = re.compile(_CN_UNIT_SEG)


def _match_atom(text: str, pos: int) -> tuple[str, int, bool] | None:
    """Return (surface, end, known) for one unit atom at pos."""

    if pos >= len(text):
        return None
    char = text[pos]
    if char.isascii() or char in "µμ%‰℃°":
        run = _UNIT_RUN_RE.match(text, pos)
        if run is None:
            return None
        surface = run.group(0)
        return surface, run.end(), lookup_unit(surface) is not None
    if any(ord(ch) > 0x2E7F for ch in char):
        for surface in _CJK_UNKNOWN_COMPOUNDS:
            if text.startswith(surface, pos):
                return surface, pos + len(surface), False
        for surface in _CJK_SURFACES:
            if text.startswith(surface, pos):
                return surface, pos + len(surface), True
        suffix = _UNIT_SUFFIX_ZH.match(text, pos)
        if suffix:
            return suffix.group(), suffix.end(), False
    return None


def _unit_group_end(text: str, pos: int) -> int | None:
    """Return the end of a balanced bracket group at pos, if one starts there."""

    if pos >= len(text) or text[pos] not in _UNIT_OPENERS:
        return None
    stack: list[str] = []
    for index in range(pos, len(text)):
        char = text[index]
        if char in _UNIT_OPENERS:
            stack.append(_UNIT_OPEN_TO_CLOSE[char])
        elif char in _UNIT_CLOSERS:
            if not stack or char != stack[-1]:
                return None
            stack.pop()
            if not stack:
                return index + 1
    return len(text)


def _match_unit_prefix(text: str, pos: int) -> tuple[Unit | None, int]:
    """Match the longest unit expression starting at/after pos.

    Returns (None, pos) when there is no unit at all; an unrecognised
    Latin-looking suffix is returned as an unknown Unit (never as a bare
    number) so that 7xyz cannot silently fall back to 7.  Every product
    operator in the same family (×, ＊, ∙, ・, ·, •, ⋅, * and spaced x) is
    parsed as multiplication; an operator or parenthesised tail the whitelist
    cannot parse fails closed as an unknown unit instead of being dropped.
    """

    start = _skip_ws(text, pos)
    if start >= len(text):
        return None, pos
    first = _match_atom(text, start)
    if first is None:
        return None, pos
    atom, end, known = first
    expression = atom
    full_end = end
    best_unit: Unit | None = None
    best_end = end
    if known:
        best_unit = lookup_unit(atom)
    while True:
        cursor = _skip_ws(text, full_end)
        if cursor >= len(text):
            break
        char = text[cursor]
        # Whitespace-separated x/X is multiplication (5 mg x s); if no atom
        # follows it still consumes the x so a dangling operator fails closed.
        spaced_x = char in "xX" and cursor > full_end
        if char in _UNIT_OPERATORS or spaced_x:
            operator = "/" if char in "/／" else "*"
            nxt_pos = _skip_ws(text, cursor + 1)
            nxt = _match_atom(text, nxt_pos)
            if nxt is None:
                # No atom follows: consume the tail so unknown composites
                # such as 5 mg·(s), 5 mg/(kg·d) or 5 mg/ cannot fail open.
                group_end = _unit_group_end(text, nxt_pos)
                if group_end is not None:
                    full_end = group_end
                else:
                    tail = re.match(r"[^\s，。；;、,;！？!?]+", text[cursor + 1 :])
                    full_end = cursor + 1 + (tail.end() if tail else 0)
                expression = (
                    f"{expression}{operator}"
                    + text[cursor + 1 : full_end].replace(" ", "")
                )
                break
            next_atom, next_end, next_known = nxt
            expression = f"{expression}{operator}{next_atom}"
            full_end = next_end
            if next_known:
                candidate = lookup_unit(expression)
                if candidate is not None:
                    best_unit, best_end = candidate, next_end
            continue
        if char in "（(":
            group_end = _unit_group_end(text, cursor)
            if group_end is not None:
                full_end = group_end
                expression += text[cursor:full_end].replace(" ", "")
                break
        if cursor > full_end:
            nxt = _match_atom(text, cursor)
            if nxt is not None:
                next_atom, next_end, next_known = nxt
                if next_known and (atom.isascii() or next_atom.isascii()):
                    expression = f"{expression}*{next_atom}"
                    full_end = next_end
                    candidate = lookup_unit(expression)
                    if candidate is not None:
                        best_unit, best_end = candidate, next_end
                    continue
        else:
            break
        break
    if best_unit is not None:
        if full_end > best_end:
            return Unit(text[start:full_end].replace(" ", ""), None), full_end
        cursor = _skip_ws(text, best_end)
        if cursor < len(text) and text[cursor] in "/／":
            # A trailing slash the whitelist cannot parse (e.g. 7mg/100mL):
            # fail closed instead of silently reading only 7mg.
            tail = re.match(
                r"[/／]\s*[A-Za-z0-9µμ.%]+(?:\s*[/／]\s*[A-Za-z0-9µμ.%]+)*",
                text[cursor:],
            )
            stop = cursor + (tail.end() if tail else 0)
            return Unit(text[start:stop].replace(" ", ""), None), stop
        return best_unit, best_end
    if not known or len(expression) > len(atom):
        return Unit(expression, None), full_end
    return None, pos


# ---------------------------------------------------------------------------
# Range / token grouping
# ---------------------------------------------------------------------------

def _is_unit_text(text: str) -> bool:
    return bool(text) and lookup_unit(text) is not None


def _range_mode(
    norm: str,
    previous: re.Match[str],
    following: re.Match[str],
    *,
    previous_end: int | None = None,
) -> str | None:
    """Classify how two adjacent numeric tokens form a range, if they do."""

    previous_end = previous.end() if previous_end is None else previous_end
    following_start = following.start()
    gap = norm[previous_end:following_start]
    stripped = gap.strip()
    sign = following.group("sign")
    if following_start == previous_end and sign == "-":
        return "attached"
    if stripped in _RANGE_SYMBOLS:
        return "signed"
    if sign == "-" and not gap[-1:].isspace() and _is_unit_text(stripped):
        # 5mg-7mg / 5次-7次: the dash attached to 7 belongs to the range.
        return "unit_sign"
    for separator in _RANGE_SEPARATORS:
        if stripped.endswith(separator):
            unit_part = stripped[: -len(separator)].strip()
            if not unit_part or _is_unit_text(unit_part):
                return "unit_range"
            break
    return None


def _numeric_token_value(norm: str, match: re.Match[str]) -> tuple[Decimal, int, bool]:
    """Value, end and validity of one numeric token, folding an attached superscript power (10³)."""

    value = decimal_number(match.group(0))
    if value is None:
        return Decimal(0), match.end(), False
    pos = match.end()
    sign = 1
    if pos < len(norm) and norm[pos] in "⁺⁻":
        sign = -1 if norm[pos] == "⁻" else 1
        pos += 1
    start = pos
    while pos < len(norm) and norm[pos] in _SUPERSCRIPT_CHARS:
        pos += 1
    if pos == start:
        # A sign without digits is an incomplete exponent, not a bare number.
        return value, pos, pos == match.end()
    exponent = sign * int(norm[start:pos].translate(_SUPERSCRIPT_TABLE))
    if abs(exponent) > 99 or (value == 0 and exponent <= 0):
        return value, pos, False
    try:
        with localcontext() as context:
            context.prec = 50
            magnitude = abs(value) ** exponent
    except ArithmeticError:
        return value, pos, False
    if value < 0:
        magnitude = -magnitude
    return magnitude, pos, True


def _approx_tolerance(value: Decimal) -> Decimal:
    exponent = value.as_tuple().exponent
    if not isinstance(exponent, int):
        return Decimal("0")
    return Decimal(5).scaleb(exponent - 1)


def _apply_comparator(quantity: Quantity, comparator: Comparator) -> Quantity:
    value = quantity.low
    if value is None:
        return replace(quantity, well_formed=False)
    if comparator is Comparator.EQ:
        return replace(quantity, comparator=comparator)
    if comparator is Comparator.APPROX:
        return replace(
            quantity,
            comparator=comparator,
            tolerance=_approx_tolerance(value),
        )
    if comparator is Comparator.LT:
        return replace(
            quantity,
            low=None,
            low_inclusive=True,
            high=value,
            high_inclusive=False,
            comparator=comparator,
        )
    if comparator is Comparator.LE:
        return replace(
            quantity,
            low=None,
            low_inclusive=True,
            high=value,
            high_inclusive=True,
            comparator=comparator,
        )
    if comparator is Comparator.GT:
        return replace(
            quantity,
            low=value,
            low_inclusive=False,
            high=None,
            high_inclusive=True,
            comparator=comparator,
        )
    if comparator is Comparator.GE:
        return replace(
            quantity,
            low=value,
            low_inclusive=True,
            high=None,
            high_inclusive=True,
            comparator=comparator,
        )
    return quantity


def _build_groups(
    norm: str, tokens: list[re.Match[str]]
) -> list[tuple[int, int, Quantity]]:
    """Merge adjacent numeric tokens into range quantities (with units)."""

    groups: list[tuple[int, int, Quantity]] = []
    brackets = {m.start("a"): m for m in _BRACKET_SPAN.finditer(norm)}
    index = 0
    while index < len(tokens):
        token = tokens[index]
        bracket = brackets.get(token.start())
        if bracket:
            unit, end = _match_unit_prefix(norm, bracket.end())
            interval = _parse_bracket_quantity(bracket.group())
            if interval is not None:
                groups.append((bracket.start(), end, replace(interval, unit=unit)))
                while index < len(tokens) and tokens[index].start() < end:
                    index += 1
                continue
        first_value, first_end, first_valid = _numeric_token_value(norm, token)
        if index + 1 < len(tokens):
            following = tokens[index + 1]
            mode = _range_mode(norm, token, following, previous_end=first_end)
            if mode is not None:
                second_value, second_end, second_valid = _numeric_token_value(norm, following)
                if mode in {"attached", "unit_sign"}:
                    second_value = abs(second_value)
                unit1, _ = _match_unit_prefix(norm, first_end)
                unit2, unit2_end = _match_unit_prefix(norm, second_end)
                end = max(second_end, unit2_end)
                low, high = first_value, second_value
                well_formed = first_valid and second_valid
                unit = unit1
                if unit1 is None and unit2 is not None:
                    unit = unit2
                elif unit1 is not None and unit2 is not None:
                    if not unit1.known or not unit2.known:
                        if unit1.symbol != unit2.symbol:
                            unit = Unit(
                                f"{unit1.symbol}/{unit2.symbol}", None
                            )
                            well_formed = False
                    elif unit1.dimension != unit2.dimension:
                        well_formed = False
                    else:
                        with localcontext() as context:
                            context.prec = 60
                            high = (
                                second_value * unit2.factor
                                + unit2.offset
                                - unit1.offset
                            ) / unit1.factor
                if low > high:
                    well_formed = False
                quantity = Quantity(
                    low=low,
                    high=high,
                    low_inclusive=True,
                    high_inclusive=True,
                    comparator=Comparator.RANGE,
                    unit=unit,
                    well_formed=well_formed,
                )
                groups.append((token.start(), end, quantity))
                index += 2
                continue
        value = first_value
        unit, unit_end = _match_unit_prefix(norm, first_end)
        end = max(first_end, unit_end)
        quantity = Quantity(
            low=value,
            high=value,
            low_inclusive=True,
            high_inclusive=True,
            comparator=Comparator.EQ,
            unit=unit,
            well_formed=first_valid,
        )
        groups.append((token.start(), end, quantity))
        index += 1
    return groups


# ---------------------------------------------------------------------------
# Subject / attribute binding
# ---------------------------------------------------------------------------

def _strip_trailing_cues(text: str) -> str:
    value = text.strip()
    changed = True
    while changed and value:
        changed = False
        value = value.rstrip()
        for cue in _TRAILING_CUES:
            if value.endswith(cue):
                value = value[: -len(cue)].rstrip()
                changed = True
                break
    return value


def _strip_leading_connectors(text: str) -> str:
    value = text.lstrip()
    changed = True
    while changed and value:
        changed = False
        for connector in _LEADING_CONNECTORS:
            if value.startswith(connector):
                value = value[len(connector):].lstrip()
                changed = True
                break
    return value


def _subject_pattern(subject: str) -> re.Pattern[str]:
    return re.compile(
        r"(?<![A-Za-z0-9_])" + re.escape(subject) + r"(?![A-Za-z0-9_])"
    )


def _subject_hits(text: str, subjects: Sequence[str]) -> list[tuple[int, int, str]]:
    hits: list[tuple[int, int, str]] = []
    for subject in subjects:
        if not subject:
            continue
        for match in _subject_pattern(subject).finditer(text):
            hits.append((match.start(), match.end(), subject))
    hits.sort(key=lambda item: (item[0], -(item[1] - item[0])))
    return hits


def _looks_like_attribute(text: str) -> bool:
    candidate = text.strip()
    if not candidate or len(candidate) > 24:
        return False
    return any(candidate.endswith(suffix) for suffix in _ATTRIBUTE_SUFFIXES)


def _clean_attribute(text: str) -> tuple[str | None, bool]:
    candidate = text.strip(" ，,、；;：:。")
    candidate = _strip_trailing_cues(candidate).strip(" ，,、；;：:。")
    if not candidate or not any(ch.isalnum() for ch in candidate) or re.search(r"\d", candidate):
        return None, False
    if len(candidate) > 24:
        return None, False
    ambiguous = any(connector in candidate for connector in ("以及", "和", "与", "及", "、"))
    return candidate, ambiguous


def _generic_subject(text: str) -> str:
    value = text.strip(" ，,、；;：:。/-−–—~～〜=<>≤≥≈")
    value = _strip_trailing_cues(value).strip(" ，,、；;：:。/-−–—~～〜=<>≤≥≈")
    value = _strip_leading_connectors(value).strip(" ，,、；;：:。/-−–—~～〜=<>≤≥≈")
    for prefix in ("对于", "关于", "在", "当"):
        if value.startswith(prefix):
            value = value[len(prefix):].lstrip()
    for marker in ("状态下", "情况下", "的时候", "时", "后", "前", "内"):
        if marker in value:
            tail = value.rsplit(marker, 1)[1].strip()
            if tail:
                value = tail
                break
    return value.strip(" /\\|-−–—~～〜=<>≤≥≈")


def _extract_binding(
    context: str, subjects: Sequence[str]
) -> tuple[str | None, bool, str | None, bool]:
    """Extract subject / attribute from text before one numeric mention."""

    text = context.strip()
    if not text:
        return None, False, None, False
    text = _strip_leading_connectors(text).strip(" ，,、；;：:。")
    if text in {"但有", "但是有", "却有"}:
        # An omitted subject can inherit within this sentence only.
        return None, False, None, False
    text = _strip_trailing_cues(text).strip(" ，,、；;：:。")
    if not text:
        return None, False, None, False

    if "的" in text:
        left, right = text.rsplit("的", 1)
        attribute, attr_ambiguous = _clean_attribute(right)
        subject_raw = left.strip(" ，,、；;：:。")
        hits = _subject_hits(subject_raw, subjects)
        distinct = {hit[2] for hit in hits}
        if hits:
            if len(distinct) > 1:
                return None, True, attribute, attr_ambiguous
            last = max(hits, key=lambda hit: hit[0])
            return last[2], False, attribute, attr_ambiguous
        if any(connector in subject_raw for connector in _SUBJECT_CONNECTORS):
            return None, True, attribute, attr_ambiguous
        cleaned = _generic_subject(subject_raw)
        if not any(ch.isalnum() for ch in cleaned):
            cleaned = ""
        if cleaned in _GENERIC_NON_SUBJECTS:
            cleaned = ""
        return (cleaned or None), False, attribute, attr_ambiguous

    hits = _subject_hits(text, subjects)
    distinct = {hit[2] for hit in hits}
    if len(distinct) > 1:
        return None, True, None, False
    if hits:
        last = max(hits, key=lambda hit: hit[0])
        remainder = text[last[1]:].strip(" ，,、；;：:。")
        attribute, attr_ambiguous = _clean_attribute(remainder)
        return last[2], False, attribute, attr_ambiguous
    if any(connector in text for connector in _SUBJECT_CONNECTORS):
        return None, True, None, False
    if _looks_like_attribute(text):
        attribute, attr_ambiguous = _clean_attribute(text)
        return None, False, attribute, attr_ambiguous
    cleaned = _generic_subject(text)
    cleaned = _strip_trailing_cues(cleaned).strip(" ，,、；;：:。/-−–—~～〜=<>≤≥≈")
    if not any(ch.isalnum() for ch in cleaned):
        return None, False, None, False
    if cleaned in _GENERIC_NON_SUBJECTS:
        return None, False, None, False
    return cleaned, False, None, False


# ---------------------------------------------------------------------------
# Mention parsing
# ---------------------------------------------------------------------------

def _sentence_ranges(norm: str) -> list[tuple[int, int]]:
    pieces: list[tuple[int, int]] = []
    start = 0
    for match in re.finditer(r"[。；;！!？?\n]+", norm):
        if start < match.start():
            pieces.append((start, match.start()))
        start = match.end()
    if start < len(norm):
        pieces.append((start, len(norm)))
    return pieces


def _clause_ranges(
    norm: str, start: int, end: int, protected: Sequence[tuple[int, int]]
) -> list[tuple[int, int]]:
    clauses: list[tuple[int, int]] = []
    cursor = start
    for index in range(start, end):
        if norm[index] not in "，,":
            continue
        if any(left <= index < right for left, right in protected):
            continue
        if cursor < index:
            clauses.append((cursor, index))
        cursor = index + 1
    if cursor < end:
        clauses.append((cursor, end))
    return clauses


def _detect_prefix_comparator(
    norm: str, limit_start: int, number_start: int
) -> tuple[Comparator, int] | None:
    prefix = norm[limit_start:number_start].rstrip()
    if not prefix:
        return None
    for cue, comparator in _PREFIX_COMPARATORS:
        if prefix.endswith(cue):
            cue_start = limit_start + len(prefix) - len(cue)
            if cue and cue[0].isascii() and cue[0].isalnum():
                before = norm[cue_start - 1] if cue_start > 0 else ""
                if before.isascii() and (before.isalnum() or before == "_"):
                    continue
            return comparator, cue_start
    return None


def _detect_suffix_comparator(
    norm: str, end: int, limit_end: int
) -> tuple[Comparator, int] | None:
    tail = norm[end:limit_end]
    stripped = tail.lstrip()
    if not stripped:
        return None
    skipped = len(tail) - len(stripped)
    for cue, comparator in _SUFFIX_COMPARATORS:
        if stripped.startswith(cue):
            return comparator, end + skipped + len(cue)
    return None


def _norm_binding(value: str | None) -> str | None:
    if value is None:
        return None
    return re.sub(r"\s+", "", unicodedata.normalize("NFKC", value)).casefold()


def _is_identifier_token(
    norm: str, token: re.Match[str], previous: re.Match[str] | None
) -> bool:
    """Whether a numeric token is part of an alphanumeric identifier.

    CD4+, IL-6, SpO2, HbA1c, p53, 25-OH-VD and friends are names, not numeric
    expressions.  A token preceded by an ASCII letter is part of the name,
    except for a signed range bound after a unit (5mg-7mg).  A hyphen followed
    by ASCII letters after the token (25-OH-VD) is an identifier as well.
    """

    start, end = token.start(), token.end()
    if start > 0:
        before = norm[start - 1]
        if before.isascii() and (before.isalpha() or before == "_"):
            if (
                previous is not None
                and token.group("sign")
                and _range_mode(norm, previous, token) is not None
            ):
                return False
            return True
    if (
        end + 1 < len(norm)
        and norm[end] == "-"
        and norm[end + 1].isascii()
        and norm[end + 1].isalpha()
    ):
        return True
    return False


def _filter_identifier_tokens(
    norm: str, tokens: list[re.Match[str]]
) -> list[re.Match[str]]:
    kept: list[re.Match[str]] = []
    for token in tokens:
        if _is_identifier_token(norm, token, kept[-1] if kept else None):
            continue
        kept.append(token)
    return kept


def _negated_phrase(context: str, known: Sequence[str]) -> str:
    """Keep explicit 没有 local to one numeric assertion, excluding subject names."""
    if "没有" not in context:
        return ""
    for start, end, _ in _subject_hits(context, known):
        context = context[:start] + " " * (end - start) + context[end:]
    local = re.split(r"但是|但|然而|并且|而是|却", context)[-1]
    index = local.find("没有")
    return local[index:].strip() if index >= 0 else ""


def parse_mentions(
    text: Any, *, subjects: Iterable[str] = ()
) -> tuple[QuantityMention, ...]:
    """Parse every numeric mention in text with local binding metadata.

    subjects is an optional vocabulary of surface subject names (e.g. the
    subquestion target entities). Known names win over generic X的...
    extraction; when a clause names several subjects, the mention is marked
    subject_ambiguous instead of guessing a binding.
    """

    raw = str(text or "")
    norm = normalize_numeric_text(raw)
    tokens = _filter_identifier_tokens(norm, list(NUMBER_TOKEN.finditer(norm)))
    if not tokens:
        return ()
    known = tuple(dict.fromkeys(str(item) for item in subjects if str(item).strip()))
    groups = _build_groups(norm, tokens)
    # An unrecognised unit can swallow digits (7mg/100mL). Those inner numeric
    # tokens are part of the unit, not separate mentions.
    filtered_groups: list[tuple[int, int, Quantity]] = []
    for group in groups:
        if filtered_groups and group[0] < filtered_groups[-1][1]:
            continue
        filtered_groups.append(group)
    groups = filtered_groups
    token_spans = [(start, end) for start, end, _ in groups]
    mentions: list[QuantityMention] = []
    sentence_state: QuantityMention | None = None

    for sentence_start, sentence_end in _sentence_ranges(norm):
        sentence_state = None
        sentence_groups = [
            group for group in groups if sentence_start <= group[0] < sentence_end
        ]
        if not sentence_groups:
            continue
        clauses = _clause_ranges(norm, sentence_start, sentence_end, token_spans)
        previous_in_clause: QuantityMention | None = None
        for clause_start, clause_end in clauses:
            clause_groups = [
                group for group in sentence_groups if clause_start <= group[0] < clause_end
            ]
            previous_in_clause = None
            for number_start, number_end, quantity in clause_groups:
                context_start = previous_in_clause.end if previous_in_clause else clause_start
                context = norm[context_start:number_start]
                subject, subject_ambiguous, attribute, attribute_ambiguous = (
                    _extract_binding(context, known)
                )
                # Inheritance is limited to the current mention chain; it never
                # crosses a sentence boundary.
                if subject is None and not subject_ambiguous:
                    source = previous_in_clause or sentence_state
                    if source is not None:
                        if source.subject is not None:
                            subject = source.subject
                        if source.subject_ambiguous:
                            subject_ambiguous = True
                if attribute is None and not attribute_ambiguous:
                    source = previous_in_clause or sentence_state
                    if source is not None and (
                        subject is None
                        or source.subject is None
                        or _norm_binding(subject) == _norm_binding(source.subject)
                    ):
                        if source.attribute is not None:
                            attribute = source.attribute
                        if source.attribute_ambiguous:
                            attribute_ambiguous = source.attribute_ambiguous
                start = number_start
                end = number_end
                prefix = None
                if quantity.comparator is not Comparator.RANGE:
                    prefix = _detect_prefix_comparator(norm, context_start, number_start)
                    if prefix is not None:
                        comparator, cue_start = prefix
                        quantity = _apply_comparator(quantity, comparator)
                        start = cue_start
                    suffix = _detect_suffix_comparator(norm, number_end, clause_end)
                    if suffix is not None:
                        comparator, cue_end = suffix
                        if prefix is None:
                            quantity = _apply_comparator(quantity, comparator)
                        end = cue_end
                quantity = replace(quantity, raw=norm[start:end])
                mention = QuantityMention(
                    quantity=quantity,
                    start=start,
                    end=end,
                    text=norm[start:end],
                    subject=subject,
                    attribute=attribute,
                    subject_ambiguous=subject_ambiguous,
                    attribute_ambiguous=attribute_ambiguous,
                    negated_phrase=_negated_phrase(context, known),
                )
                mentions.append(mention)
                previous_in_clause = mention
                sentence_state = mention
    mentions.sort(key=lambda item: (item.start, item.end))
    return tuple(mentions)


# ---------------------------------------------------------------------------
# Deterministic comparison
# ---------------------------------------------------------------------------

def _canonical_decimal(value: Decimal) -> str:
    if value == 0:
        return "0"
    return format(value.normalize(), "f")


def _quantity_label(quantity: Quantity) -> str:
    low, high = quantity.low, quantity.high
    if low is not None and high is not None and low == high:
        if quantity.comparator in (Comparator.EQ, Comparator.APPROX):
            prefix = "≈" if quantity.comparator is Comparator.APPROX else ""
            return f"{prefix}{_canonical_decimal(low)}"
    comparator = quantity.comparator
    if comparator is Comparator.RANGE:
        left = _canonical_decimal(low) if low is not None else ""
        right = _canonical_decimal(high) if high is not None else ""
        return f"{left}-{right}"
    if comparator in (Comparator.LT, Comparator.LE):
        op = "<" if comparator is Comparator.LT else "<="
        return f"{op}{_canonical_decimal(high)}" if high is not None else op
    if comparator in (Comparator.GT, Comparator.GE):
        op = ">" if comparator is Comparator.GT else ">="
        return f"{op}{_canonical_decimal(low)}" if low is not None else op
    return _canonical_decimal(low) if low is not None else ""


def _unit_exact_factor(unit: Unit | None) -> Fraction:
    if unit is None:
        return Fraction(1)
    if unit.exact_factor is not None:
        return unit.exact_factor
    if unit.factor is not None:
        return Fraction(unit.factor)
    return Fraction(1)


def _unit_exact_offset(unit: Unit | None) -> Fraction:
    if unit is None:
        return Fraction(0)
    if unit.exact_offset:
        return unit.exact_offset
    if unit.offset:
        return Fraction(unit.offset)
    return Fraction(0)


def _exact_convert(value: Decimal | None, unit: Unit | None) -> Fraction | None:
    if value is None:
        return None
    return Fraction(value) * _unit_exact_factor(unit) + _unit_exact_offset(unit)


def _exact_tolerance(value: Decimal | None, unit: Unit | None) -> Fraction:
    if value is None:
        return Fraction(0)
    return Fraction(value) * _unit_exact_factor(unit)


def _converted_bounds(
    quantity: Quantity,
) -> tuple[Fraction | None, bool, Fraction | None, bool]:
    low = _exact_convert(quantity.low, quantity.unit)
    high = _exact_convert(quantity.high, quantity.unit)
    if quantity.tolerance is not None:
        tolerance = _exact_tolerance(quantity.tolerance, quantity.unit)
        if low is not None:
            low -= tolerance
        if high is not None:
            high += tolerance
    return low, quantity.low_inclusive, high, quantity.high_inclusive


def _point_like(quantity: Quantity) -> bool:
    return (
        quantity.well_formed
        and quantity.low is not None
        and quantity.high is not None
        and quantity.low == quantity.high
        and quantity.comparator in (Comparator.EQ, Comparator.APPROX)
    )


def _check_units(evidence: Quantity, claim: Quantity) -> tuple[str | None, str]:
    evidence_unit, claim_unit = evidence.unit, claim.unit
    evidence_unknown = evidence_unit is not None and not evidence_unit.known
    claim_unknown = claim_unit is not None and not claim_unit.known
    if evidence_unknown or claim_unknown:
        symbols = [
            unit.symbol
            for unit in (evidence_unit, claim_unit)
            if unit is not None and not unit.known
        ]
        return "unknown_unit", f"未识别单位：{'/'.join(symbols)}"
    if evidence_unit is None and claim_unit is None:
        return None, ""
    if evidence_unit is None:
        assert claim_unit is not None
        if claim_unit.dimension in _DIMENSIONLESS_DIMENSIONS:
            return None, ""
        return "missing_unit", (
            f"证据为无单位数值，但声称带有物理量纲 {claim_unit.dimension}"
        )
    if claim_unit is None:
        if evidence_unit.dimension in _DIMENSIONLESS_DIMENSIONS:
            return None, ""
        return "missing_unit", (
            f"证据带有物理量纲 {evidence_unit.dimension}，但声称缺失单位"
        )
    if evidence_unit.dimension != claim_unit.dimension:
        if (
            evidence_unit.dimension in _DIMENSIONLESS_DIMENSIONS
            and claim_unit.dimension in _DIMENSIONLESS_DIMENSIONS
        ):
            # Counts and percentages are both face-value dimensionless families
            # (e.g. 50% vs 50个 in the legacy count template): never a physical
            # unit conflict. Physical dimensions still conflict with each other.
            return None, ""
        return "dimension_conflict", (
            f"量纲冲突：{evidence_unit.dimension} vs {claim_unit.dimension}"
        )
    return None, ""


def _subset(
    claim_low: Decimal | None,
    claim_low_inclusive: bool,
    claim_high: Decimal | None,
    claim_high_inclusive: bool,
    ev_low: Decimal | None,
    ev_low_inclusive: bool,
    ev_high: Decimal | None,
    ev_high_inclusive: bool,
) -> bool:
    if claim_low is None:
        if ev_low is not None:
            return False
    elif ev_low is not None:
        if claim_low < ev_low:
            return False
        if claim_low == ev_low and claim_low_inclusive and not ev_low_inclusive:
            return False
    if claim_high is None:
        if ev_high is not None:
            return False
    elif ev_high is not None:
        if claim_high > ev_high:
            return False
        if claim_high == ev_high and claim_high_inclusive and not ev_high_inclusive:
            return False
    return True


def _disjoint(
    ev_low: Decimal | None,
    ev_low_inclusive: bool,
    ev_high: Decimal | None,
    ev_high_inclusive: bool,
    claim_low: Decimal | None,
    claim_low_inclusive: bool,
    claim_high: Decimal | None,
    claim_high_inclusive: bool,
) -> bool:
    if claim_high is not None and ev_low is not None:
        if claim_high < ev_low:
            return True
        if claim_high == ev_low and not (claim_high_inclusive and ev_low_inclusive):
            return True
    if ev_high is not None and claim_low is not None:
        if ev_high < claim_low:
            return True
        if ev_high == claim_low and not (ev_high_inclusive and claim_low_inclusive):
            return True
    return False


def _approx_point_comparison(
    evidence: Quantity, claim: Quantity
) -> Comparison | None:
    evidence_approx = evidence.comparator is Comparator.APPROX and _point_like(evidence)
    claim_approx = claim.comparator is Comparator.APPROX and _point_like(claim)
    if not (evidence_approx or claim_approx):
        return None
    if not (_point_like(evidence) and _point_like(claim)):
        return None
    evidence_point = _exact_convert(evidence.low, evidence.unit)
    claim_point = _exact_convert(claim.low, claim.unit)
    assert evidence_point is not None and claim_point is not None
    difference = abs(evidence_point - claim_point)
    allowed = max(
        _exact_tolerance(evidence.tolerance, evidence.unit)
        if evidence_approx
        else Fraction(0),
        _exact_tolerance(claim.tolerance, claim.unit) if claim_approx else Fraction(0),
    )
    if difference <= allowed:
        return Comparison(
            Outcome.EQUIVALENT,
            "approximate_equivalent",
            f"近似等价（容差 {allowed}）",
            evidence,
            claim,
        )
    return Comparison(
        Outcome.CONFLICT,
        "value_conflict",
        f"近似值超出容差：差 {difference} > {allowed}",
        evidence,
        claim,
    )


def compare_quantities(evidence: Quantity, claim: Quantity) -> Comparison:
    """Compare a claimed quantity against an evidence quantity.

    The relation is directional: EQUIVALENT means the claim's value set is
    contained in the evidence's set (so 5-7mg supports 6mg and <=7mg supports
    7mg). Disjoint sets are CONFLICT. Overlapping but non-contained sets,
    missing/unknown units and invalid ranges are INSUFFICIENT -- they must
    never be upgraded by a semantic model.
    """

    if not evidence.well_formed or not claim.well_formed:
        return Comparison(
            Outcome.INSUFFICIENT,
            "invalid_range",
            "区间或单位表达式无效",
            evidence,
            claim,
        )
    code, detail = _check_units(evidence, claim)
    if code is not None:
        outcome = Outcome.CONFLICT if code == "dimension_conflict" else Outcome.INSUFFICIENT
        return Comparison(outcome, code, detail, evidence, claim)
    approximate = _approx_point_comparison(evidence, claim)
    if approximate is not None:
        return approximate
    with localcontext() as context:
        context.prec = 60
        ev_low, ev_low_inc, ev_high, ev_high_inc = _converted_bounds(evidence)
        cl_low, cl_low_inc, cl_high, cl_high_inc = _converted_bounds(claim)
        if _subset(
            cl_low, cl_low_inc, cl_high, cl_high_inc,
            ev_low, ev_low_inc, ev_high, ev_high_inc,
        ):
            return Comparison(
                Outcome.EQUIVALENT,
                "equivalent",
                f"证据支持声称：{_quantity_label(claim)} ∈ {_quantity_label(evidence)}",
                evidence,
                claim,
            )
        if _disjoint(
            ev_low, ev_low_inc, ev_high, ev_high_inc,
            cl_low, cl_low_inc, cl_high, cl_high_inc,
        ):
            both_points = _point_like(evidence) and _point_like(claim)
            return Comparison(
                Outcome.CONFLICT,
                "value_conflict" if both_points else "range_conflict",
                f"证据与声称无交集：{_quantity_label(evidence)} vs {_quantity_label(claim)}",
                evidence,
                claim,
            )
        return Comparison(
            Outcome.INSUFFICIENT,
            "range_relation_uncertain",
            f"区间仅部分重叠，无法确定等价或冲突：{_quantity_label(evidence)} vs {_quantity_label(claim)}",
            evidence,
            claim,
        )


# ---------------------------------------------------------------------------
# Higher-level value / claim helpers
# ---------------------------------------------------------------------------

def _pick_comparison(comparisons: Sequence[Comparison]) -> Comparison:
    for comparison in comparisons:
        if comparison.outcome is Outcome.CONFLICT and comparison.code == "dimension_conflict":
            return comparison
    for comparison in comparisons:
        if comparison.outcome is Outcome.CONFLICT:
            return comparison
    priority = {
        "unknown_unit": 0,
        "missing_unit": 1,
        "invalid_range": 2,
        "range_relation_uncertain": 3,
    }
    return min(comparisons, key=lambda item: priority.get(item.code, 9))


def assess_value_text(value: Any, text: Any) -> ValueAssessment | None:
    """Assess a requested value expression against numeric mentions in text.

    Returns None when value contains no numeric expression at all, so the
    caller can keep its existing non-numeric phrase matching.
    """

    assessment_value = str(value or "")
    evidence_text = str(text or "")
    quantity = parse_quantity(assessment_value)
    evidence_mentions = parse_mentions(evidence_text)
    if quantity is not None:
        if not evidence_mentions:
            return ValueAssessment(
                Outcome.INSUFFICIENT, "no_numeric_mention", "文本中没有可比较的数值"
            )
        comparisons = tuple(
            compare_quantities(mention.quantity, quantity)
            for mention in evidence_mentions
        )
        for comparison in comparisons:
            if comparison.outcome is Outcome.EQUIVALENT:
                return ValueAssessment(
                    Outcome.EQUIVALENT,
                    comparison.code,
                    comparison.detail,
                    comparisons,
                )
        if any(comparison.outcome is Outcome.CONFLICT for comparison in comparisons):
            selected = _pick_comparison(
                [item for item in comparisons if item.outcome is Outcome.CONFLICT]
            )
            return ValueAssessment(
                Outcome.CONFLICT, selected.code, selected.detail, comparisons
            )
        selected = _pick_comparison(comparisons)
        return ValueAssessment(
            Outcome.INSUFFICIENT, selected.code, selected.detail, comparisons
        )

    value_mentions = parse_mentions(assessment_value)
    if not value_mentions:
        return None
    # A value that merely embeds a digit inside a name (CD4+, IL-6, 2型糖尿病)
    # is not a numeric expression: keep the caller's lexical phrase matcher.
    leftover = list(normalize_numeric_text(assessment_value))
    for mention in value_mentions:
        for position in range(mention.start, min(mention.end, len(leftover))):
            leftover[position] = ""
    rest = "".join(leftover)
    allowed_fillers = set(" \t\r\n,，、;；:：/\\|~～〜-−–—至到和与及或()（）[]【】")
    if any(char not in allowed_fillers for char in rest):
        return None
    if not evidence_mentions:
        return ValueAssessment(
            Outcome.INSUFFICIENT, "no_numeric_mention", "文本中没有可比较的数值"
        )
    per_value: list[ValueAssessment] = []
    all_comparisons: list[Comparison] = []
    for value_mention in value_mentions:
        comparisons = tuple(
            compare_quantities(mention.quantity, value_mention.quantity)
            for mention in evidence_mentions
        )
        all_comparisons.extend(comparisons)
        if any(item.outcome is Outcome.EQUIVALENT for item in comparisons):
            per_value.append(ValueAssessment(Outcome.EQUIVALENT, "equivalent"))
        elif any(item.outcome is Outcome.CONFLICT for item in comparisons):
            selected = _pick_comparison(
                [item for item in comparisons if item.outcome is Outcome.CONFLICT]
            )
            per_value.append(
                ValueAssessment(Outcome.CONFLICT, selected.code, selected.detail)
            )
        else:
            selected = _pick_comparison(comparisons)
            per_value.append(
                ValueAssessment(Outcome.INSUFFICIENT, selected.code, selected.detail)
            )
    if all(item.outcome is Outcome.EQUIVALENT for item in per_value):
        return ValueAssessment(
            Outcome.EQUIVALENT, "equivalent", "", tuple(all_comparisons)
        )
    if any(item.outcome is Outcome.CONFLICT for item in per_value):
        selected = next(item for item in per_value if item.outcome is Outcome.CONFLICT)
        return ValueAssessment(
            Outcome.CONFLICT, selected.code, selected.detail, tuple(all_comparisons)
        )
    selected = next(item for item in per_value if item.outcome is Outcome.INSUFFICIENT)
    return ValueAssessment(
        Outcome.INSUFFICIENT, selected.code, selected.detail, tuple(all_comparisons)
    )


def _attribute_compatible(claim: QuantityMention, evidence: QuantityMention) -> bool:
    if claim.attribute is None or evidence.attribute is None:
        return True
    return _norm_binding(claim.attribute) == _norm_binding(evidence.attribute)


def _compare_claim_mention(
    claim: QuantityMention, evidence: Sequence[QuantityMention]
) -> Comparison:
    if claim.subject_ambiguous or claim.attribute_ambiguous:
        return Comparison(
            Outcome.INSUFFICIENT,
            "binding_ambiguous",
            "声称中存在多个主体或属性，无法唯一定位数值归属",
            claim=claim.quantity,
        )
    usable = [
        item
        for item in evidence
        if not item.subject_ambiguous and not item.attribute_ambiguous
    ]
    if not usable:
        return Comparison(
            Outcome.INSUFFICIENT,
            "no_evidence_numeric",
            "证据中没有可唯一定位的数值",
            claim=claim.quantity,
        )

    if claim.subject is not None:
        claim_subject = _norm_binding(claim.subject)
        same_subject = [
            item
            for item in usable
            if item.subject is not None and _norm_binding(item.subject) == claim_subject
        ]
        if same_subject:
            pool = same_subject
        else:
            pool = [item for item in usable if item.subject is None]
        if not pool:
            return Comparison(
                Outcome.INSUFFICIENT,
                "subject_binding_mismatch",
                f"证据中没有主体 {claim.subject} 的数值",
                claim=claim.quantity,
            )
    else:
        relevant = [item for item in usable if _attribute_compatible(claim, item)]
        distinct_subjects = {
            _norm_binding(item.subject) for item in relevant if item.subject is not None
        }
        if len(distinct_subjects) > 1:
            return Comparison(
                Outcome.INSUFFICIENT,
                "binding_ambiguous",
                "声称未指明主体，而证据中存在多个主体",
                claim=claim.quantity,
            )
        pool = relevant

    if claim.attribute is not None:
        claim_attribute = _norm_binding(claim.attribute)
        same_attribute = [
            item
            for item in pool
            if item.attribute is not None
            and _norm_binding(item.attribute) == claim_attribute
        ]
        if same_attribute:
            pool = same_attribute
        else:
            without_attribute = [item for item in pool if item.attribute is None]
            if without_attribute:
                pool = without_attribute
            else:
                return Comparison(
                    Outcome.INSUFFICIENT,
                    "attribute_binding_mismatch",
                    f"证据中没有属性 {claim.attribute} 的数值",
                    claim=claim.quantity,
                )
    # Attribute fallback must not erase polarity. For explicit negation
    # require the same phrase and literal before normal quantity checks:
    # positive interval containment cannot establish a negated assertion.
    pool = [
        item for item in pool
        if item.negated_phrase == claim.negated_phrase
        and (not claim.negated_phrase or item.text == claim.text)
    ]
    if not pool:
        return Comparison(
            Outcome.INSUFFICIENT,
            "binding_unresolved",
            "无法把声称绑定到任何证据数值",
            claim=claim.quantity,
        )
    comparisons = [compare_quantities(item.quantity, claim.quantity) for item in pool]
    for comparison in comparisons:
        if comparison.outcome is Outcome.EQUIVALENT:
            return comparison
    conflicts = [item for item in comparisons if item.outcome is Outcome.CONFLICT]
    if conflicts:
        return _pick_comparison(conflicts)
    return _pick_comparison(comparisons)


def check_claim_text(
    claim_text: Any,
    evidence_texts: Iterable[Any],
    *,
    subjects: Iterable[str] = (),
) -> NumericClaimCheck:
    """Check every numeric claim mention against all evidence summaries.

    Subject and attribute binding are resolved deterministically. A mention
    that cannot be uniquely bound is INSUFFICIENT (never guessed), and any
    non-equivalent claim mention is returned as a mismatch for the caller to
    turn into a hard limit.
    """

    claims = parse_mentions(claim_text, subjects=subjects)
    if not claims:
        return NumericClaimCheck()
    evidence: list[QuantityMention] = []
    for evidence_text in evidence_texts:
        evidence.extend(parse_mentions(evidence_text, subjects=subjects))
    mismatches: list[ClaimMismatch] = []
    for claim in claims:
        comparison = _compare_claim_mention(claim, evidence)
        if comparison.outcome is not Outcome.EQUIVALENT:
            mismatches.append(
                ClaimMismatch(
                    mention=claim,
                    outcome=comparison.outcome,
                    code=comparison.code,
                    detail=comparison.detail,
                )
            )
    return NumericClaimCheck(tuple(claims), tuple(mismatches))


_BRACKET_NUMBER = r"[+-]?(?:\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?|\.\d+)"
_BRACKET_SPAN = re.compile(
    r"(?P<low>[\[(])\s*(?P<a>"
    + _BRACKET_NUMBER
    + r")\s*[,，]\s*(?P<b>"
    + _BRACKET_NUMBER
    + r")\s*(?P<high>[\])])"
)


_BRACKET_RE = re.compile(r"^\s*" + _BRACKET_SPAN.pattern + r"\s*(?P<unit>.*?)\s*$")


def _decimal_text(text: str) -> Decimal:
    return Decimal(normalize_numeric_text(text).replace(",", ""))


def _parse_bracket_quantity(raw: str) -> Quantity | None:
    match = _BRACKET_RE.match(raw)
    if match is None:
        return None
    low = _decimal_text(match.group("a"))
    high = _decimal_text(match.group("b"))
    unit_text = match.group("unit").strip()
    unit: Unit | None = None
    if unit_text:
        unit = lookup_unit(unit_text)
        if unit is None:
            if re.fullmatch(r"[A-Za-zµμ%‰℃°]+", unit_text):
                unit = Unit(unit_text, None)
            else:
                return None
    well_formed = low <= high
    return Quantity(
        low=low,
        high=high,
        low_inclusive=match.group("low") == "[",
        high_inclusive=match.group("high") == "]",
        comparator=Comparator.RANGE,
        unit=unit,
        raw=raw,
        well_formed=well_formed,
    )


def bracket_range_spans(text: Any) -> tuple[tuple[int, int], ...]:
    """Return spans of explicit [a,b] / (a,b) intervals in normalized text.

    Qualification uses this to keep interval commas out of its clause splitter
    and filler removal; normalizing numeric glyphs is length preserving.
    """

    norm = normalize_numeric_text(str(text or ""))
    return tuple((match.start(), match.end()) for match in _BRACKET_SPAN.finditer(norm))


def numeric_expression_spans(text: Any) -> tuple[tuple[int, int], ...]:
    """Return non-overlapping spans of whole numeric expressions in text.

    Each span includes the number, any unit expression and bracket interval,
    matching parse_mentions.  It is used only for lexical protection (commas
    inside [5,7], product symbols inside a unit expression), not for matching.
    """

    norm = normalize_numeric_text(str(text or ""))
    tokens = _filter_identifier_tokens(norm, list(NUMBER_TOKEN.finditer(norm)))
    if not tokens:
        return ()
    spans: list[tuple[int, int]] = []
    for start, end, _ in _build_groups(norm, tokens):
        if spans and start < spans[-1][1]:
            continue
        spans.append((start, end))
    return tuple(spans)


def parse_quantity(value: Any) -> Quantity | None:
    """Parse an entire value expression (7mg, 5-7mg, >=5mg ...).

    Returns None when the string is not one numeric expression, so callers can
    fall back to phrase matching. A string with several separate numeric
    mentions (4/14, 5 7) is handled by assess_value_text.
    """

    text = normalize_numeric_text(str(value or "")).strip()
    if not text:
        return None
    text = text.strip("。；;，,").strip()
    bracket = _parse_bracket_quantity(text)
    if bracket is not None:
        return bracket

    comparator: Comparator | None = None
    core = text
    for cue, candidate in _SUFFIX_COMPARATORS:
        if core.endswith(cue):
            comparator = candidate
            core = core[: -len(cue)].strip()
            break
    for cue, candidate in _PREFIX_COMPARATORS:
        if core.startswith(cue):
            if comparator is None:
                comparator = candidate
            core = core[len(cue):].strip()
            break
    if core.startswith(("为", "是")):
        core = core[1:].strip()
    mentions = parse_mentions(core)
    if len(mentions) != 1:
        return None
    mention = mentions[0]
    before = core[: mention.start].strip(" ，,。；;：:")
    after = core[mention.end:].strip(" ，,。；;：:")
    if before or re.search(r"\d", after):
        return None
    quantity = mention.quantity
    if comparator is not None and quantity.comparator is Comparator.EQ:
        quantity = _apply_comparator(quantity, comparator)
    quantity = replace(quantity, raw=text)
    return quantity
