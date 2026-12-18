"""Shared numeric token parsing and canonicalization for #8 and #11.

Both evidence qualification (``app.qualification``) and subquestion review
(``app.subquestion_review``) must agree on numeric boundaries, thousands
separators, fullwidth/Unicode signs & digits, ranges and decimals:

* ``5-7`` and ``5−7`` are ranges containing ``5`` and ``7`` (never ``-7``).
* ``-7``, ``−7`` (U+2212) and ``－７`` (U+FF0D + fullwidth digit) parse as
  negative ``-7``; ``+7`` and ``＋７`` parse as ``7``.
* ``5 7`` stays two separate tokens ``5`` and ``7`` (never ``57``).
* ``1,000`` and ``1,234,567.50`` keep valid ASCII thousands separators intact
  and canonicalize to ``1000`` and ``1234567.5``; malformed groupings such as
  ``1,20`` or ``1, 000`` are treated as separate numbers.
* Whole-token boundaries prevent ``4`` from matching ``14``, ``40`` or ``4.5``.
"""

from __future__ import annotations

import re
from decimal import Decimal, InvalidOperation, localcontext
from typing import Any

# 1-to-1 translation preserves character offsets for span slicing while making
# fullwidth digits/signs/decimal point and Unicode minus behave identically
# across qualification (#8) and subquestion review (#11) without stripping spaces.
_NUMERIC_TRANSLATE = str.maketrans(
    "０１２３４５６７８９＋－\u2212\ufe62\ufe63．",
    "0123456789+--+-.",
)

NUMBER_TOKEN = re.compile(
    r"(?<![\d.])"
    r"(?P<sign>[+\-])?"
    r"(?:\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?|\.\d+)"
    r"(?!\d)(?!\.\d)"
)


def normalize_numeric_text(text: Any) -> str:
    """Normalize fullwidth numeric glyphs & Unicode minus while keeping spaces."""
    return str(text or "").translate(_NUMERIC_TRANSLATE)


def canonical_number(token: str) -> str | None:
    """Return canonical plain-decimal text (e.g. 5.0 -> '5', 1,000 -> '1000')."""
    try:
        value = Decimal(normalize_numeric_text(token).replace(",", ""))
    except InvalidOperation:
        return None
    if not value.is_finite():
        return None
    with localcontext() as context:
        context.prec = max(len(value.as_tuple().digits), 28)
        normalised = value.normalize()
    if normalised == 0:
        return "0"
    return format(normalised, "f")


def numeric_spans(text: Any) -> tuple[tuple[int, int], ...]:
    """Return non-overlapping ``(start, end)`` spans for valid numeric tokens."""
    raw = normalize_numeric_text(text)
    return tuple((match.start(), match.end()) for match in NUMBER_TOKEN.finditer(raw))


def numeric_tokens(text: Any) -> set[str]:
    """Return canonical decimal strings for every numeric token in ``text``."""
    raw = normalize_numeric_text(text)
    return {
        number
        for match in NUMBER_TOKEN.finditer(raw)
        if (number := canonical_number(match.group(0))) is not None
    }


def numeric_value(value: Any) -> str | None:
    """Return canonical decimal text when ``value`` is a single numeric token."""
    raw = normalize_numeric_text(value)
    if NUMBER_TOKEN.fullmatch(raw) is None:
        return None
    return canonical_number(raw)


def canonicalize_numeric_text(text: Any) -> str:
    """Replace each numeric token with its canonical decimal form in place."""
    raw = normalize_numeric_text(text)

    def _replace(match: re.Match[str]) -> str:
        number = canonical_number(match.group(0))
        return match.group(0) if number is None else number

    return NUMBER_TOKEN.sub(_replace, raw)


def numeric_phrase_present(value: Any, text: Any) -> bool:
    """Check a mixed numeric+unit/text value against ``text`` with token boundaries.

    Unlike naive substring matching, ``7mg`` will not match ``-7mg``, ``4mg``
    will not match ``14mg``, ``-7mg`` will not match ``5-7mg``, and ``1000mg``
    matches ``1,000mg``.
    """
    value_nums = numeric_tokens(value)
    if not value_nums:
        return str(value) in str(text)
    text_nums = numeric_tokens(text)
    if not (value_nums <= text_nums):
        return False
    needle = canonicalize_numeric_text(value)
    haystack = canonicalize_numeric_text(text)
    if not needle:
        return True
    starts_num = NUMBER_TOKEN.match(needle) is not None
    ends_num = bool(needle) and needle[-1].isdigit()
    pos = 0
    while True:
        idx = haystack.find(needle, pos)
        if idx < 0:
            return False
        left_ok = True
        if starts_num and idx > 0:
            prev = haystack[idx - 1]
            if prev.isdigit() or prev == ".":
                left_ok = False
            elif prev in "+-" and not needle[0] in "+-":
                # Do not match positive ``7mg`` inside negative ``-7mg`` unless
                # the preceding ``-`` is itself a range separator (e.g. ``5-7mg``).
                left_ok = idx >= 2 and haystack[idx - 2].isdigit()
        right_ok = True
        end = idx + len(needle)
        if ends_num and end < len(haystack):
            nxt = haystack[end]
            if nxt.isdigit() or (nxt == "." and end + 1 < len(haystack) and haystack[end + 1].isdigit()):
                right_ok = False
        if left_ok and right_ok:
            return True
        pos = idx + 1
