"""Shared numeric token parsing and canonicalization for #8 and #11.

Both evidence qualification (``app.qualification``) and subquestion review
(``app.subquestion_review``) must agree on numeric boundaries, thousands
separators, fullwidth/Unicode signs & digits, unit-bearing ranges and decimals:

* ``5-7``, ``5−7``, ``5mg-7mg``, ``5mg−7mg``, ``5次-7次`` and ``0.12s-0.20s``
  are positive ranges containing their unsigned bounds (never ``-7`` or ``-0.2``).
* ``-7``, ``−7`` (U+2212), ``－７`` (U+FF0D + fullwidth digit), ``-7mg`` and
  ``-0.5mV`` parse as negative values; ``+7`` and ``＋７`` parse as ``7``.
* Negative ranges such as ``-10℃至-5℃``, ``-10--5``, ``-10~-5`` and
  ``-10℃--5℃`` keep both bounds negative (``-10`` and ``-5``).
* ``5 7`` stays two separate tokens ``5`` and ``7`` (never ``57``).
* ``1,000`` and ``1,234,567.50`` keep valid ASCII thousands separators intact
  and canonicalize to ``1000`` and ``1234567.5``; malformed groupings such as
  ``1,20`` or ``1, 000`` are treated as separate numbers.
* Whole-token boundaries prevent ``4`` from matching ``14``, ``40`` or ``4.5``.
"""

from __future__ import annotations

import re
from collections.abc import Iterator
from decimal import Decimal, DecimalException, localcontext
from typing import Any

# 1-to-1 translation preserves character offsets for span slicing while making
# fullwidth digits/signs/decimal point and Unicode minus behave identically
# across qualification (#8) and subquestion review (#11) without stripping spaces.
_FULLWIDTH_LATIN = "".join(
    chr(code) for code in range(0xFF21, 0xFF3B)
) + "".join(chr(code) for code in range(0xFF41, 0xFF5B))
_ASCII_LATIN = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"
_NUMERIC_TRANSLATE = str.maketrans(
    "０１２３４５６７８９＋－\u2212\ufe62\ufe63．＜＞＝（）［］％" + _FULLWIDTH_LATIN,
    "0123456789+--+-.<>=()[]%" + _ASCII_LATIN,
)

# Qualification normalizes × to 乘. Only fold multiplication when the right side is an explicit power of ten.
_TIMES_TEN = r"[ \t]*[×xX*乘][ \t]*10[ \t]*\^[ \t]*"
NUMBER_TOKEN = re.compile(
    r"(?<![\d.])"
    r"(?P<sign>[+\-])?"
    r"(?:\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?|\.\d+)"
    rf"(?:(?:[eE]|\^|{_TIMES_TEN})[+\-]?\d+)?"
    r"(?!\d)(?!\.\d)"
)

# Unit grammar for detecting binary range connectors after a unit-bearing
# lower bound (e.g. ``5mg-7mg``, ``5次-7次``, ``0.12s-0.20s``, ``5mm²-7mm²``,
# ``10^9/L-20^9/L``) without misclassifying prose or negative ranges
# (``第1次测得-0.5mV``, ``-10℃至-5℃``, ``-10--5``, ``1e-3``, ``10^-9``).
_ASCII_UNIT_SEG = (
    r"(?:[A-Za-z%‰℃℉°′″μµΩωαβγ]|[\u207a\u207b]?[\u00b2\u00b3\u00b9\u2070\u2074-\u2079]+)+"
)
_CN_UNIT_SEG = (
    r"(?:国际单位|毫米汞柱|摄氏度|毫摩尔|微摩尔|分钟|小时|毫秒|千克|公斤|毫克|微克|纳克|"
    r"毫升|微升|厘米|毫米|微米|纳米|分米|千米|公里|个月|大格|小格|单位|摩尔|毫伏|毫安|"
    r"千帕|赫兹|导联|亚基|"
    r"次|个|天|日|周|月|年|岁|时|分|秒|克|升|米|度|倍|级|期|型|例|片|粒|支|袋|滴|瓶|盒|"
    r"丸|贴|剂|回|遍|步|层|项|条|种|类|格|拍|搏|跳|帧|万|千|百|亿|元|伏|安|瓦|焦|帕)"
)
_UNIT_SEG = rf"(?:{_ASCII_UNIT_SEG}|{_CN_UNIT_SEG})"
_UNIT_GAP = re.compile(rf"^[ \t]*/?{_UNIT_SEG}(?:[/·•]{_UNIT_SEG})*$")
_SYMMETRIC_UNIT = re.compile(
    r"^[^\s\d.,，;；:：。！!？?()（）\[\]【】{}<>《》\"'“”‘’^=+*/\\|\-–—―~～至到]+$"
)
_NON_UNIT_PROSE = frozenset(
    {
        "为",
        "是",
        "有",
        "约",
        "达",
        "占",
        "较",
        "比",
        "和",
        "与",
        "或",
        "及",
        "由",
        "被",
        "从",
        "在",
        "于",
        "的",
        "了",
    }
)


def normalize_numeric_text(text: Any) -> str:
    """Normalize fullwidth numeric glyphs & Unicode minus while keeping spaces."""
    return str(text or "").translate(_NUMERIC_TRANSLATE)


def decimal_number(token: str) -> Decimal | None:
    """Parse a numeric token without discarding its written decimal precision."""
    text = normalize_numeric_text(token).replace(",", "")
    text = re.sub(_TIMES_TEN, "e", text) if "^" in text else text
    scientific = "e" in text.lower() or "^" in text
    try:
        if "^" in text:
            sign = -1 if text.startswith("-") else 1
            base_text, _, exponent_text = text.lstrip("+-").partition("^")
            exponent = int(exponent_text)
            if abs(exponent) > 1000:
                return None
            with localcontext() as context:
                context.prec = max(len(base_text.replace(".", "")), 28)
                value = Decimal(base_text) ** exponent
            if sign < 0:
                value = -value
        else:
            value = Decimal(text)
    except (ValueError, DecimalException):
        return None
    if not value.is_finite():
        return None
    if scientific and value and abs(value.adjusted()) > 1000:
        return None
    return value


def canonical_number(token: str) -> str | None:
    """Return canonical plain-decimal text (e.g. 5.0 -> '5', 1,000 -> '1000').

    Scientific forms such as ``1e-3`` and ``10^-9`` are one numeric token and
    are expanded to the same plain-decimal representation as their equivalents.
    """
    value = decimal_number(token)
    if value is None:
        return None
    with localcontext() as context:
        context.prec = max(len(value.as_tuple().digits), 28)
        normalised = value.normalize()
    if normalised == 0:
        return "0"
    return format(normalised, "f")


def _is_unit_range_gap(gap: str, after: str) -> bool:
    """Whether ``gap`` between a previous number and ``-``/``+`` is a unit, making the sign a binary separator."""
    if not gap:
        return True
    # Trailing whitespace before '-' (e.g. '5 -7', '5mg -7mg', '-10℃- -5℃')
    # marks a standalone signed token rather than a tight unit-range hyphen.
    if gap[-1].isspace():
        return False
    core = gap.lstrip(" \t")
    if not core or len(core) > 16:
        return False
    # Never treat scientific-notation exponent markers (1e-3, 1.5E-5) as units.
    if core in {"e", "E"}:
        return False
    if _UNIT_GAP.fullmatch(gap) is not None:
        return True
    # Repeated short domain unit on both sides (e.g. '5个亚基-7个亚基', '5波-7波').
    if (
        len(core) <= 8
        and core not in _NON_UNIT_PROSE
        and _SYMMETRIC_UNIT.fullmatch(core) is not None
        and after.startswith(core)
    ):
        return True
    return False


def _iter_numeric_tokens(raw: str) -> Iterator[tuple[int, int, str]]:
    """Yield ``(start, end, canonical)`` for each numeric token in normalized ``raw``."""
    prev_end: int | None = None
    for match in NUMBER_TOKEN.finditer(raw):
        start, end = match.start(), match.end()
        sign = match.group("sign")
        if sign is not None and prev_end is not None:
            gap = raw[prev_end:start]
            if _is_unit_range_gap(gap, raw[end:]):
                start += 1
        number = canonical_number(raw[start:end])
        if number is not None:
            yield start, end, number
        prev_end = end


def _canonicalize_with_spans(raw: str) -> tuple[str, tuple[tuple[int, int], ...]]:
    """Canonicalize numeric tokens in place and return their output spans."""
    parts: list[str] = []
    spans: list[tuple[int, int]] = []
    cursor = 0
    out_len = 0
    for start, end, number in _iter_numeric_tokens(raw):
        if start > cursor:
            prefix = raw[cursor:start]
            parts.append(prefix)
            out_len += len(prefix)
        parts.append(number)
        spans.append((out_len, out_len + len(number)))
        out_len += len(number)
        cursor = end
    if cursor < len(raw):
        parts.append(raw[cursor:])
    return "".join(parts), tuple(spans)


def numeric_spans(text: Any) -> tuple[tuple[int, int], ...]:
    """Return non-overlapping ``(start, end)`` spans for valid numeric tokens."""
    raw = normalize_numeric_text(text)
    return tuple((start, end) for start, end, _ in _iter_numeric_tokens(raw))


def numeric_tokens(text: Any) -> set[str]:
    """Return canonical decimal strings for every numeric token in ``text``."""
    raw = normalize_numeric_text(text)
    return {number for _, _, number in _iter_numeric_tokens(raw)}


def numeric_value(value: Any) -> str | None:
    """Return canonical decimal text when ``value`` is a single numeric token."""
    raw = normalize_numeric_text(value)
    if NUMBER_TOKEN.fullmatch(raw) is None:
        return None
    return canonical_number(raw)


def canonicalize_numeric_text(text: Any) -> str:
    """Replace each numeric token with its canonical decimal form in place."""
    raw = normalize_numeric_text(text)
    canonical, _ = _canonicalize_with_spans(raw)
    return canonical


def numeric_phrase_present(value: Any, text: Any) -> bool:
    """Check a mixed numeric+unit/text value against ``text`` with token boundaries.

    Unlike naive substring matching, ``7mg`` will not match ``-7mg``, ``4mg``
    will not match ``14mg``, ``-7mg`` will not match ``5-7mg`` or ``5mg-7mg``,
    ``7mg`` matches ``5mg-7mg`` / ``5mg−7mg``, and ``1000mg`` matches ``1,000mg``.
    """
    value_nums = numeric_tokens(value)
    if not value_nums:
        return str(value) in str(text)
    text_nums = numeric_tokens(text)
    if not (value_nums <= text_nums):
        return False
    needle, needle_spans = _canonicalize_with_spans(normalize_numeric_text(value))
    haystack, haystack_spans = _canonicalize_with_spans(normalize_numeric_text(text))
    if not needle:
        return True
    haystack_span_set = set(haystack_spans)
    ends_ascii_alpha = needle[-1].isascii() and needle[-1].isalpha()
    pos = 0
    while True:
        idx = haystack.find(needle, pos)
        if idx < 0:
            return False
        end = idx + len(needle)
        if all((idx + ns, idx + ne) in haystack_span_set for ns, ne in needle_spans):
            if not (
                ends_ascii_alpha
                and end < len(haystack)
                and haystack[end].isascii()
                and haystack[end].isalpha()
            ):
                return True
        pos = idx + 1


def numeric_sign_conflict(value: Any, text: Any) -> bool:
    """Whether value names a number that occurs in text only with the opposite sign.

    Positive range bounds are stored without a sign, so 5-7mg and
    5mg-7mg contain the positive numbers 5 and 7 while 5mg -7mg
    contains 5 and -7.  Asking for -7mg against the first two, or
    7mg against the last one, is an explicit numeric contradiction and must
    be a hard value_conflict rather than a reviewable uncertainty.

    A magnitude that never occurs (for example 4mg against 14mg) is not
    a sign conflict and keeps the softer missing-value bucket.
    """

    value_tokens = numeric_tokens(value)
    if not value_tokens:
        return False
    text_tokens = numeric_tokens(text)
    if not text_tokens or value_tokens <= text_tokens:
        return False
    text_abs = {token.lstrip("+-") for token in text_tokens}
    return any(
        token not in text_tokens and token.lstrip("+-") in text_abs
        for token in value_tokens
    )
