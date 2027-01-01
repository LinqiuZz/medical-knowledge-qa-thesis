"""Independent evidence qualification for one subquestion (issue #8).

This module is a pure, local seam: it does not retrieve, rank, rewrite or
drop candidates and it never calls a model. Given one fixed subquestion
(target + constraints), a published snapshot and an ordered candidate
sequence, it returns one verdict per candidate in the original order.

Public contract
---------------

qualify(subquestion, snapshot, candidates, budget=None) -> QualificationResult

A candidate is a published passage mapping with at least id, revision,
entities and summary. entities[0] is the primary (grammatical) subject.
Optional relations entries have subject, predicate and object. Candidate
mappings are only read; their contents, ordering and the caller's budget
are never changed.

Reason codes
------------
supported            eligible; a sentence in the candidate binds every
                     constraint of the subquestion. For an eligible
                     verdict, span is an exact slice of summary.
unpublished          HARD: candidate id is absent from snapshot.revisions.
withdrawn            HARD: candidate id is in snapshot.withdrawn.
revision_mismatch    HARD: candidate revision is not the published one.
explicit_exclusion   HARD: target or candidate entity is excluded by the
                     subquestion.
ambiguous_subject    HARD: the target name is shared with another entity.
ambiguous_relation   HARD: a unique relation has several published targets.
subject_conflict     HARD: the candidate or sentence is about another
                     subject, not the requested target.
direction_conflict   HARD: the relation is asserted in the opposite
                     direction (e.g. 乙抑制甲 for 甲→乙).
negation_conflict    HARD: the requested polarity is not the asserted one.
quantity_conflict    HARD: the requested count differs from the explicit
                     enumeration (数字矛盾).
value_conflict       HARD: an explicit requested value/number contradicts
                     the sentence.
value_insufficient   HARD: the value is numeric but its unit, dimension or
                      bound subject cannot prove equivalence (conservative).
qualifier_conflict   HARD: requested modifier/qualifier is not bound in
                     the same clause as the predicate.
cross_sentence       HARD: matching pieces only occur across a sentence or
                     clause boundary, never in one clause.
semantic_uncertain   SOFT: no hard contradiction, but wording cannot be
                     proved by this local validator; a bounded semantic
                     reviewer may recheck it. It must never override a
                     HARD code.

HARD_REASONS and REVIEWABLE_REASONS are the authoritative sets. In
particular unpublished, subject conflict, explicit exclusion and numeric
contradiction are hard and carry Verdict.hard is True and
Verdict.reviewable is False. may_override_with_semantic_review is False
for them: a model or a caller cannot turn such a rejection into an
eligible hit.

The validator is conservative. It requires the subject, predicate, value,
quantity, polarity, modifier/qualifier and direction to be bound in the
same clause (sentences are split at 。；;！!？? newlines and clauses at
，,；;：:). This trades some recall for precise attribution; it does not
add recall budget and does not pretend that absence of a literal match is
a contradiction.
"""

from __future__ import annotations

import re
import unicodedata
from collections import Counter
from contextvars import ContextVar
from dataclasses import dataclass, field
from typing import Any, Iterable, Mapping, Sequence

from .numeric import (
    normalize_numeric_text as _normalize_numeric_text,
    numeric_phrase_present as _numeric_phrase_present,
)
from .properties import _EQUIVALENTS, _FILLERS, _NEGATIVE
from .numeric_semantics import (
    Outcome as _NumericOutcome,
    assess_value_text as _assess_value_text,
    bracket_range_spans as _bracket_range_spans,
    numeric_expression_spans as _numeric_expression_spans,
)
from .terms import norm

__all__ = [
    "Constraint",
    "Subquestion",
    "PublishedSnapshot",
    "EvidenceSpan",
    "Verdict",
    "QualificationResult",
    "REASON_DESCRIPTIONS",
    "HARD_REASONS",
    "REVIEWABLE_REASONS",
    "qualify",
    "is_hard_reason",
    "may_override_with_semantic_review",
]


SUPPORTED = "supported"

HARD_REASONS = frozenset(
    {
        "unpublished",
        "withdrawn",
        "revision_mismatch",
        "explicit_exclusion",
        "ambiguous_subject",
        "ambiguous_relation",
        "subject_conflict",
        "direction_conflict",
        "negation_conflict",
        "quantity_conflict",
        "value_conflict",
        "value_insufficient",
        "qualifier_conflict",
        "cross_sentence",
    }
)
REVIEWABLE_REASONS = frozenset({"semantic_uncertain"})

REASON_DESCRIPTIONS: Mapping[str, str] = {
    SUPPORTED: "eligible: one clause binds every constraint",
    "unpublished": "candidate is not in the published revision snapshot",
    "withdrawn": "candidate was withdrawn from the published snapshot",
    "revision_mismatch": "candidate revision is not the active published revision",
    "explicit_exclusion": "target or candidate entity is explicitly excluded",
    "ambiguous_subject": "the target name is shared by several entities",
    "ambiguous_relation": "a unique relation has several published targets",
    "subject_conflict": "the sentence is about another subject",
    "direction_conflict": "the relation direction is reversed",
    "negation_conflict": "the sentence polarity differs from the constraint",
    "quantity_conflict": "the explicit count differs from the requested quantity",
    "value_conflict": "the explicit requested value is not supported",
    "value_insufficient": "a numeric value lacks a compatible unit, dimension or bound subject",
    "qualifier_conflict": "modifier or qualifier is not bound in the same clause",
    "cross_sentence": "pieces match only across a sentence or clause boundary",
    "semantic_uncertain": "no hard contradiction; local validator cannot prove it",
}

# Higher rank wins when one candidate produces several failures. Hard reasons
# always outrank the reviewable semantic-uncertainty bucket.
_REASON_RANK: Mapping[str, int] = {
    "withdrawn": 140,
    "unpublished": 135,
    "revision_mismatch": 130,
    "explicit_exclusion": 125,
    "ambiguous_subject": 120,
    "ambiguous_relation": 115,
    "subject_conflict": 110,
    "direction_conflict": 105,
    "negation_conflict": 100,
    "quantity_conflict": 95,
    "value_conflict": 90,
    "value_insufficient": 88,
    "qualifier_conflict": 85,
    "cross_sentence": 80,
    "semantic_uncertain": 10,
    SUPPORTED: 0,
}


def is_hard_reason(reason: str) -> bool:
    """Return True for a reason that must never be overridden by a model."""

    return reason in HARD_REASONS


def may_override_with_semantic_review(reason: str) -> bool:
    """Only the soft semantic_uncertain bucket may be sent to review."""

    return reason in REVIEWABLE_REASONS


_INTER_DIGIT_COMMA = re.compile(r"(?<=\d)\s*[,，]\s*(?=\d)")
_INTER_NUMERIC_SPACE = re.compile(r"(?<=[\d.+\-])\s+(?=[\d.+\-])")
_SPACE_BEFORE_SIGNED_NUMBER = re.compile(r"\s+(?=[+-]\d)")
_NUMERIC_EDGE_CHAR = frozenset("0123456789.+-")


def _protect_numeric_boundaries(raw: str) -> str:
    """Keep non-thousands commas and spaces between numeric chars from merging."""
    normalized = _normalize_numeric_text(raw)
    spans = _numeric_expression_spans(normalized)

    def _replace_comma(match: re.Match[str]) -> str:
        pos = match.start()
        if any(start <= pos < end for start, end in spans):
            return match.group(0)
        return ";"

    protected = _INTER_DIGIT_COMMA.sub(_replace_comma, normalized)
    return _INTER_NUMERIC_SPACE.sub(";", protected)


def _norm_cased(text: str) -> str:
    """NFKC + whitespace removal *without* casefold (keeps unit case: mV != mv)."""
    return re.sub(r"\s+", "", unicodedata.normalize("NFKC", text))


def _norm_preserving_other_numbers(text: str, normalizer=norm) -> str:
    """Run ``norm()`` without letting NFKC expand superscripts/fractions into ASCII digits/signs."""
    if not any(unicodedata.category(ch) == "No" or ch in "⁺⁻" for ch in text):
        return normalizer(text)
    parts: list[str] = []
    buf: list[str] = []
    for ch in text:
        if unicodedata.category(ch) == "No" or ch in "⁺⁻":
            if buf:
                parts.append(normalizer("".join(buf)))
                buf.clear()
            parts.append(ch)
        else:
            buf.append(ch)
    if buf:
        parts.append(normalizer("".join(buf)))
    return "".join(parts)


def _normalize_preserving_numeric_boundaries(text: str) -> str:
    """Apply lexical normalization without gluing numbers separated by fillers."""
    # × is both a prose equivalence (乘以/乘) and a unit product operator
    # (5 mg×s).  Convert it to * only inside a numeric unit expression so
    # structured comparison still sees the product dimension.
    if "×" in text:
        chars = list(text)
        for span_start, span_end in _numeric_expression_spans(text):
            for index in range(span_start, min(span_end, len(chars))):
                if chars[index] == "×":
                    chars[index] = "*"
        text = "".join(chars)
    for before, after in _EQUIVALENTS:
        text = text.replace(before, after)
    spans = _numeric_expression_spans(text)
    bracket_spans = _bracket_range_spans(text)

    def _replace_filler(match: re.Match[str]) -> str:
        start, end = match.start(), match.end()
        if match.group(0) == "," and any(s < start < e for s, e in spans):
            # Keep the comma of an explicit interval [5,7]; thousands
            # separators are still removed for the lexical comparison.
            if any(s < start < e for s, e in bracket_spans):
                return ","
            return ""
        prev_ch = text[start - 1] if start > 0 else ""
        next_ch = text[end] if end < len(text) else ""
        if prev_ch in _NUMERIC_EDGE_CHAR and next_ch in _NUMERIC_EDGE_CHAR:
            return ";"
        return ""

    return _FILLERS.sub(_replace_filler, text)


def _text(value: object) -> str:
    """Same lexical normalization as the existing property checks."""
    protected = _protect_numeric_boundaries(str(value))
    return _normalize_preserving_numeric_boundaries(
        " ".join(
            _norm_preserving_other_numbers(part)
            for part in _SPACE_BEFORE_SIGNED_NUMBER.split(protected)
        )
    )


def _text_cased(value: object) -> str:
    """Mirror of _text that preserves letter case for case-sensitive units."""

    protected = _protect_numeric_boundaries(str(value))
    return _normalize_preserving_numeric_boundaries(
        " ".join(
            _norm_preserving_other_numbers(part, normalizer=_norm_cased)
            for part in _SPACE_BEFORE_SIGNED_NUMBER.split(protected)
        )
    )


def _has_negation(masked_scope: str) -> bool:
    # Include the predicate itself: 有 can be the second character of 没有.
    # Restrict this extension to qualification's alias-masked scope.
    return "没有" in masked_scope or bool(_NEGATIVE.search(masked_scope))


def _value_present(
    value: str,
    text: str,
    *,
    numeric_value: str | None = None,
    numeric_text: str | None = None,
) -> bool:
    """Whether a constraint value is proven equivalent by the text.

    Numeric values go through the shared structured comparator (same module as
    subquestion review): only EQUIVALENT counts as present. Missing/unknown
    units, dimension conflicts and uncertain interval relations therefore do
    not match. Non-numeric values keep the existing phrase matcher.
    """

    assessment = _assess_value_text(
        value if numeric_value is None else numeric_value,
        text if numeric_text is None else numeric_text,
    )
    if assessment is not None:
        return assessment.outcome is _NumericOutcome.EQUIVALENT
    return _numeric_phrase_present(value, text)


@dataclass(frozen=True, slots=True)
class Constraint:
    """One requested predicate/value binding for a subquestion.

    predicate  expected predicate surface phrase (normalized on use).
    value      optional expected answer/object phrase. Empty means an open
               value (what/who/which) is acceptable.
    quantity   optional exact count of enumerated values.
    negated    False (default) requires a positive assertion; True requires
               an explicit negated assertion.
    modifier   optional modifier that must precede the target mention in the
               same clause (e.g. 便携型).
    qualifier  optional condition phrase required in the same clause.
    unique     when True, a relation with several published targets is
               ambiguous_relation instead of an arbitrary pick.
    enumerate_objects requires a complete, explicitly named list of the
               published forward objects on this very passage.
    """

    predicate: str = ""
    value: str = ""
    quantity: int | None = None
    negated: bool = False
    modifier: str = ""
    qualifier: str = ""
    unique: bool = False
    enumerate_objects: bool = False


@dataclass(frozen=True, slots=True)
class Subquestion:
    """Stable unit handed over by the planner (issue #7).

    text is the original subquestion for traceability only; qualification
    uses the structured target + constraints. excluded contains entity ids
    the user explicitly excluded. aliases is the optional override for
    snapshot.aliases[target].
    """

    text: str
    target: str
    constraints: tuple[Constraint, ...] = ()
    excluded: tuple[str, ...] = ()
    aliases: tuple[str, ...] = ()
    id: str = ""


@dataclass(frozen=True, slots=True)
class PublishedSnapshot:
    """The read-only published view consumed by the validator.

    revisions maps candidate id -> currently published revision id.
    withdrawn lists ids withdrawn from publication. aliases maps entity id
    -> surface names (used for subject binding and homonym checks).
    relations is an optional tuple of (subject, predicate, object) triples
    from the same published snapshot; it is consulted for unique checks.
    """

    revisions: Mapping[str, str]
    withdrawn: frozenset[str] = frozenset()
    aliases: Mapping[str, Sequence[str]] = field(default_factory=dict)
    relations: tuple[tuple[str, str, str], ...] = ()


@dataclass(frozen=True, slots=True)
class EvidenceSpan:
    """Exact, reproducible location of an eligible sentence."""

    candidate_id: str
    revision: str
    sentence_index: int
    start: int
    end: int
    quote: str


@dataclass(frozen=True, slots=True)
class Verdict:
    """Per-candidate result. reason is the primary (highest-ranked) cause."""

    candidate_id: str
    revision: str
    eligible: bool
    reason: str
    hard: bool
    reviewable: bool = False
    span: EvidenceSpan | None = None
    detail: str = ""
    seen_reasons: tuple[str, ...] = ()

    def as_dict(self) -> dict[str, Any]:
        value: dict[str, Any] = {
            "candidate_id": self.candidate_id,
            "revision": self.revision,
            "eligible": self.eligible,
            "reason": self.reason,
            "hard": self.hard,
            "reviewable": self.reviewable,
            "detail": self.detail,
        }
        if self.span is not None:
            value.update(
                {
                    "sentence_index": self.span.sentence_index,
                    "start": self.span.start,
                    "end": self.span.end,
                    "quote": self.span.quote,
                }
            )
        return value


@dataclass(frozen=True, slots=True)
class QualificationResult:
    """Ordered verdicts plus the aggregate main reason."""

    verdicts: tuple[Verdict, ...]
    main_reason: str
    eligible_ids: tuple[str, ...]
    reviewable_ids: tuple[str, ...]
    reason_counts: Mapping[str, int] = field(default_factory=dict)
    candidate_count: int = 0
    candidate_budget: int | None = None

    @property
    def any_eligible(self) -> bool:
        return bool(self.eligible_ids)

    def as_dict(self) -> dict[str, Any]:
        return {
            "main_reason": self.main_reason,
            "eligible_ids": list(self.eligible_ids),
            "reviewable_ids": list(self.reviewable_ids),
            "reason_counts": dict(self.reason_counts),
            "candidate_count": self.candidate_count,
            "candidate_budget": self.candidate_budget,
            "verdicts": [verdict.as_dict() for verdict in self.verdicts],
        }


_SENTENCE_STOP = re.compile(r"[。；;！!？?\n]+")
_CLAUSE_STOP = re.compile(r"[，,；;：:]")
_ENUMERATION_STOP = re.compile(r"、|以及|还有|和|及|与|或")
_NEGATION_SCOPE_STOP = re.compile(
    r"但是|但|可是|然而|却|而且|并且|同时|另外|此外|反而|而是|(?<![合兼一])并(?!非)|而|且"
    # Match normalized capability cues (可→能 in _EQUIVALENTS), excluding
    # negation of the cue itself so 仍可/并非仍可 still bind to the predicate.
    r"|(?<![不未])(?<!并非)(?<!无法)(?<!无需)(?<!禁止)(?:即能|仍能|才能)"
)


def _trimmed(text: str, start: int, end: int) -> tuple[str, int, int] | None:
    while start < end and text[start].isspace():
        start += 1
    while end > start and text[end - 1].isspace():
        end -= 1
    if start >= end:
        return None
    return text[start:end], start, end


def _iter_sentences(text: str) -> Iterable[tuple[str, int, int]]:
    start = 0
    for match in _SENTENCE_STOP.finditer(text):
        piece = _trimmed(text, start, match.start())
        if piece is not None:
            yield piece
        start = match.end()
    piece = _trimmed(text, start, len(text))
    if piece is not None:
        yield piece


def _iter_clauses(
    sentence: str, base: int, *, list_heading: bool = False
) -> Iterable[tuple[str, int, int]]:
    # Preserve valid ASCII thousands separators inside numeric tokens (e.g.
    # 1,000 or 1,234,567.5) and numeric ratios (e.g. 3:2) while still splitting
    # on ordinary clause commas and colons.
    normalized = _normalize_numeric_text(sentence)
    # Whole expressions include [5,7] intervals and unit products: their
    # internal commas must not split the clause before numeric comparison.
    protected = _numeric_expression_spans(sentence)
    start = 0
    for match in _CLAUSE_STOP.finditer(sentence):
        # A registered HPO identifier is part of the subject. Its owner is
        # checked again when validating the complete list, never inferred.
        if (list_heading and match.group() == ":"
                and sentence[:match.start()].endswith(("（HP", "(HP"))
                and re.match(r"[0-9]{7}[）)]", sentence[match.end():])):
            continue
        if match.group() in {",", "，"} and any(
            span_start < match.start() < span_end for span_start, span_end in protected
        ):
            continue
        if (
            match.group() in {":", "："}
            and match.start() > 0
            and match.end() < len(normalized)
            and normalized[match.start() - 1].isdigit()
            and normalized[match.end()].isdigit()
        ):
            continue
        piece = _trimmed(sentence, start, match.start())
        if piece is not None:
            yield piece[0], base + piece[1], base + piece[2]
        start = match.end()
    piece = _trimmed(sentence, start, len(sentence))
    if piece is not None:
        yield piece[0], base + piece[1], base + piece[2]


def _find_all(haystack: str, needle: str) -> list[int]:
    if not needle:
        return []
    found: list[int] = []
    start = 0
    while True:
        position = haystack.find(needle, start)
        if position < 0:
            return found
        found.append(position)
        start = position + max(1, len(needle))


def _mentions(haystack: str, aliases: Iterable[str]) -> list[tuple[int, int, str]]:
    """Non-overlapping alias mentions, preferring the longest name at a spot."""

    raw: list[tuple[int, int, str]] = []
    for alias in set(a for a in aliases if a):
        for position in _find_all(haystack, alias):
            raw.append((position, position + len(alias), alias))
    raw.sort(key=lambda item: (item[0], -(item[1] - item[0])))
    result: list[tuple[int, int, str]] = []
    last_end = -1
    for start, end, alias in raw:
        if start < last_end:
            continue
        result.append((start, end, alias))
        last_end = end
    return result


def _mask_aliases(text: str, names: Iterable[str]) -> str:
    """Blank out entity-name spans so their characters are not negation."""

    hits = _mentions(text, names)
    if not hits:
        return text
    chars = list(text)
    for start, end, _ in hits:
        for index in range(start, end):
            chars[index] = " "
    return "".join(chars)


def _passive_orientation(
    left: str,
    value: str,
    before_hits: Sequence[tuple[int, int, str]],
    *,
    numeric_left: str | None = None,
    numeric_value: str | None = None,
) -> str | None:
    """Classify a 被/由 construction placed before the predicate.

    value 被/由 target predicate asserts target -> value (forward), while
    target 被/由 value predicate asserts value -> target (reverse).
    """

    if not value:
        return None
    cased_left = left if numeric_left is None else numeric_left
    cased_value = value if numeric_value is None else numeric_value
    forward = False
    for marker in ("被", "由"):
        start = 0
        while True:
            index = left.find(marker, start)
            if index < 0:
                break
            start = index + 1
            if _value_present(
                value,
                left[:index],
                numeric_value=cased_value,
                numeric_text=cased_left[:index],
            ) and any(entry[0] > index for entry in before_hits):
                forward = True
            if _value_present(
                value,
                left[index + 1 :],
                numeric_value=cased_value,
                numeric_text=cased_left[index + 1 :],
            ) and any(entry[1] <= index for entry in before_hits):
                return "reverse"
    return "forward" if forward else None


def _owners(snapshot: PublishedSnapshot) -> dict[str, frozenset[str]]:
    owners: dict[str, set[str]] = {}
    for entity_id, names in snapshot.aliases.items():
        for name in names:
            normalized = _text(name)
            if normalized:
                owners.setdefault(normalized, set()).add(str(entity_id))
    return {name: frozenset(ids) for name, ids in owners.items()}


def _entity_aliases(subquestion: Subquestion, snapshot: PublishedSnapshot) -> list[str]:
    if subquestion.aliases:
        names = subquestion.aliases
    else:
        names = snapshot.aliases.get(subquestion.target, ())
    normalized = [_text(name) for name in names if str(name).strip()]
    if not normalized:
        # Keeping the id as a last-resort surface is explicit and harmless:
        # without a known alias there is no ambiguity information to reason on.
        normalized = [_text(subquestion.target)]
    return list(dict.fromkeys(normalized))


def _resolve_value_owner_ids(
    value: str, snapshot: PublishedSnapshot, owners: Mapping[str, frozenset[str]]
) -> tuple[frozenset[str], bool]:
    """Resolve a constraint value to registered entity IDs without guessing.

    1. Prefer an exact raw ID match against registered snapshot entities,
       returning only that ID so normalized aliases on other entities cannot
       bleed into the match.
    2. Otherwise fall back to normalized alias owners and case/width-folded
       registered IDs. When folded IDs exist and more than one distinct
       entity matches (e.g. ``ABC`` and ``abc``, or a folded ID colliding
       with another entity's alias), mark the match ambiguous.
    """
    if not value:
        return frozenset(), False
    raw = str(value).strip()
    registered = set(snapshot.aliases) | set(snapshot.revisions)
    if raw in registered:
        return frozenset({raw}), False
    normalized = _text(value)
    ids = set(owners.get(normalized, ()))
    if normalized:
        folded = {
            entity_id for entity_id in registered if _text(entity_id) == normalized
        }
        if folded:
            ids.update(folded)
            return frozenset(ids), len(ids) > 1
    return frozenset(ids), False


def _value_owner_ids(
    value: str, snapshot: PublishedSnapshot, owners: Mapping[str, frozenset[str]]
) -> frozenset[str]:
    ids, _ = _resolve_value_owner_ids(value, snapshot, owners)
    return ids


def _relation_tuple(edge: object) -> tuple[str, str, str] | None:
    if isinstance(edge, Mapping):
        if not all(key in edge for key in ("subject", "predicate", "object")):
            return None
        return str(edge["subject"]), str(edge["predicate"]), str(edge["object"])
    if isinstance(edge, (tuple, list)) and len(edge) == 3:
        return str(edge[0]), str(edge[1]), str(edge[2])
    return None


def _snapshot_relation_objects(
    snapshot: PublishedSnapshot, candidate: Mapping[str, Any], target: str, predicate: str
) -> set[str]:
    """Distinct published objects for target + predicate (uniqueness check)."""

    objects: set[str] = set()
    sources: list[object] = list(snapshot.relations)
    if isinstance(candidate.get("relations"), (list, tuple)):
        sources.extend(candidate.get("relations") or ())
    for edge in sources:
        parsed = _relation_tuple(edge)
        if parsed is None:
            continue
        subject, edge_predicate, obj = parsed
        if subject == target and _text(edge_predicate) == predicate:
            objects.add(obj)
    return objects


def _candidate_relations(candidate: Mapping[str, Any]) -> list[tuple[str, str, str]]:
    value = candidate.get("relations")
    if not isinstance(value, (list, tuple)):
        return []
    parsed = (_relation_tuple(edge) for edge in value)
    return [edge for edge in parsed if edge is not None]


def _relation_direction_reason(
    candidate: Mapping[str, Any],
    target: str,
    predicate: str,
    value_ids: frozenset[str],
) -> str | None:
    """Use structured edges for an explicit direction/value contradiction."""

    if not predicate:
        return None
    relations = _candidate_relations(candidate)
    if not relations:
        return None
    forward = [
        edge
        for edge in relations
        if edge[0] == target and _text(edge[1]) == predicate
    ]
    reverse = [
        edge
        for edge in relations
        if edge[2] == target and _text(edge[1]) == predicate
    ]
    if forward:
        if value_ids and not any(edge[2] in value_ids for edge in forward):
            return "value_conflict"
        return None
    if reverse:
        return "direction_conflict"
    return None


def _enumerated_items(after: str) -> tuple[str, ...]:
    body = after.strip()
    body = body.removeprefix("是").removeprefix("为").removeprefix("有")
    body = body.strip(" ，,。；;：:")
    if not body:
        return ()
    return tuple(piece.strip() for piece in _ENUMERATION_STOP.split(body) if piece.strip())


def _count_enumerated(after: str) -> int:
    return len(_enumerated_items(after))


def _clause_predicate_objects(
    clause: str,
    constraint: Constraint,
    *,
    aliases: Sequence[str],
) -> set[str]:
    """Return enumerated object strings bound after predicate for target in one clause."""

    predicate = _text(constraint.predicate)
    if not predicate:
        return set()
    hits = _mentions(clause, aliases)
    if not hits:
        return set()
    objects: set[str] = set()
    for position in _find_all(clause, predicate):
        if not any(hit[1] <= position for hit in hits):
            continue
        after = clause[position + len(predicate) :]
        objects.update(_enumerated_items(after))
    return objects


def _clause_reasons(
    clause: str,
    constraint: Constraint,
    *,
    target: str,
    aliases: Sequence[str],
    ambiguous_aliases: Sequence[str],
    owners: Mapping[str, frozenset[str]],
    numeric_clause: str | None = None,
) -> set[str]:
    """Return every failure reason this one clause gives for one constraint."""

    reasons: set[str] = set()
    hard: set[str] = set()
    predicate = _text(constraint.predicate)
    value = _text(constraint.value)
    if numeric_clause is None or len(numeric_clause) != len(clause):
        numeric_clause = clause
    numeric_value = str(constraint.value or "")
    hit_target_alias = _mentions(clause, aliases)
    hit_ambiguous = _mentions(clause, ambiguous_aliases)

    mask_names = set(owners) | set(aliases) | set(ambiguous_aliases)
    if value:
        mask_names.add(value)
    masked_clause = _mask_aliases(clause, mask_names)

    def other_subject_before(
        position: int, allowed: Sequence[tuple[int, int]] = ()
    ) -> bool:
        # Any published entity mention (except the target) before the
        # predicate would make the predicate belong to that other subject.
        target_spans = [(hit[0], hit[1]) for hit in hit_target_alias if hit[1] <= position]
        for alias, entity_ids in owners.items():
            if alias in aliases or entity_ids == frozenset({target}):
                continue
            for start, end, _ in _mentions(clause[:position], [alias]):
                # A shorter homonym inside the target longer alias is not
                # another subject mention (e.g. 甲 inside 甲酶).
                if any(start < target_end and target_start < end for target_start, target_end in target_spans):
                    continue
                # The patient of a forward passive (乙酶被甲酶抑制) is the
                # requested value, not another subject.
                if any(start < allowed_end and allowed_start < end for allowed_start, allowed_end in allowed):
                    continue
                return True
        return False

    if not predicate:
        has_extra = (
            bool(value)
            or constraint.quantity is not None
            or bool(constraint.negated)
            or bool(constraint.modifier)
            or bool(constraint.qualifier)
            or bool(constraint.unique)
        )
        if not hit_target_alias:
            return {"ambiguous_subject" if hit_ambiguous else "semantic_uncertain"}
        if not has_extra:
            return set()
        # A target-only fast path must not drop the remaining constraints.
        # Without a predicate anchor only locally decidable fields can fail;
        # everything else stays in the reviewable bucket.
        local: set[str] = set()
        if constraint.modifier:
            modifier = _text(constraint.modifier)
            if not modifier or not any(
                modifier in clause[:hit[0]] for hit in hit_target_alias
            ):
                local.add("qualifier_conflict")
        if constraint.qualifier:
            qualifier = _text(constraint.qualifier)
            if not qualifier or qualifier not in clause:
                local.add("qualifier_conflict")
        if _has_negation(masked_clause) != bool(constraint.negated):
            local.add("negation_conflict")
        if local:
            return local
        return {"semantic_uncertain"}

    positions = _find_all(clause, predicate)
    if not positions:
        if hit_ambiguous and not hit_target_alias:
            reasons.add("ambiguous_subject")
        reasons.add("semantic_uncertain")
        return reasons

    for position in positions:
        left = clause[:position]
        after = clause[position + len(predicate) :]
        numeric_left = numeric_clause[:position]
        before_hits = [hit for hit in hit_target_alias if hit[1] <= position]
        after_hits = [hit for hit in hit_target_alias if hit[0] >= position + len(predicate)]

        if not before_hits:
            if after_hits and value and _value_present(
                value, left, numeric_value=numeric_value, numeric_text=numeric_left
            ):
                hard.add("direction_conflict")
            elif after_hits:
                hard.add("subject_conflict")
            elif hit_ambiguous and not hit_target_alias:
                hard.add("ambiguous_subject")
            else:
                reasons.add("semantic_uncertain")
            continue

        subject_hit = max(before_hits, key=lambda hit: hit[0])
        passive = _passive_orientation(
            left,
            value,
            before_hits,
            numeric_left=numeric_left,
            numeric_value=numeric_value,
        )
        if passive == "reverse":
            # 甲酶被乙酶抑制: the value is the passive agent, so the
            # asserted direction is 乙酶 -> 甲酶.
            hard.add("direction_conflict")
            continue
        allowed: tuple[tuple[int, int], ...] = ()
        if passive == "forward":
            allowed = tuple((hit[0], hit[1]) for hit in _mentions(clause, [value]))
        if other_subject_before(position, allowed):
            hard.add("subject_conflict")
            continue

        local: set[str] = set()
        if constraint.modifier:
            modifier = _text(constraint.modifier)
            if not modifier or modifier not in left or left.find(modifier) > subject_hit[0]:
                local.add("qualifier_conflict")
        if constraint.qualifier:
            qualifier = _text(constraint.qualifier)
            if not qualifier or qualifier not in clause:
                local.add("qualifier_conflict")

        # Polarity belongs to the predicate's own clause segment: stop after
        # contrast/coordination words so a negated earlier predicate does not
        # leak, but do not truncate a long direct negation with a fixed window.
        # Entity aliases are already masked (心律不齐, 不良反应).
        scope_start = 0
        for boundary in _NEGATION_SCOPE_STOP.finditer(masked_clause, 0, position):
            scope_start = boundary.end()
        negated = _has_negation(masked_clause[scope_start : position + len(predicate)])
        if negated != bool(constraint.negated):
            local.add("negation_conflict")

        if value and passive != "forward":
            # Bind the value to this predicate occurrence. The next assertion
            # may start with a connector, another subject or the same predicate.
            value_start = position + len(predicate)
            value_end = len(clause)
            boundary = _NEGATION_SCOPE_STOP.search(masked_clause, value_start)
            if boundary:
                value_end = boundary.start()
            next_predicate = clause.find(predicate, value_start, value_end)
            if next_predicate != -1:
                value_end = next_predicate
            for start, _, _ in _mentions(clause, sorted(mask_names - {value})):
                if value_start <= start < value_end:
                    value_end = start
            assessment = _assess_value_text(
                numeric_value, numeric_clause[value_start:value_end]
            )
            if assessment is None:
                # Purely lexical value phrase: keep the pre-existing matching.
                if not _numeric_phrase_present(value, after):
                    if _numeric_phrase_present(value, left):
                        local.add("direction_conflict")
                    else:
                        local.add("semantic_uncertain")
            elif assessment.outcome is not _NumericOutcome.EQUIVALENT:
                left_assessment = _assess_value_text(numeric_value, numeric_left[scope_start:])
                if (
                    left_assessment is not None
                    and left_assessment.outcome is _NumericOutcome.EQUIVALENT
                ):
                    local.add("direction_conflict")
                elif assessment.outcome is _NumericOutcome.CONFLICT:
                    local.add("value_conflict")
                else:
                    # Numeric structure exists but cannot prove equivalence:
                    # missing/unknown unit, dimension mismatch or open range.
                    # This is HARD and must never return to semantic review.
                    local.add("value_insufficient")
        elif not value and not after.strip(" ，,。；;：:是我方它这那"):
            local.add("semantic_uncertain")

        # A missing value is only semantic_uncertain, but an explicit count
        # contradiction is still HARD.  Gating the count check on an empty
        # `local` set let that soft failure hide the hard quantity conflict
        # and kept the candidate reviewable.
        if constraint.quantity is not None:
            if _count_enumerated(after) != constraint.quantity:
                local.add("quantity_conflict")

        if not local:
            # A hard failure from an earlier predicate occurrence in this
            # clause outranks a later locally clean occurrence.
            if hard:
                return hard
            return set()
        hard.update(reason for reason in local if reason in HARD_REASONS)
        reasons.update(reason for reason in local if reason not in HARD_REASONS)

    combined = hard | reasons
    return combined or {"semantic_uncertain"}


def _crosses_boundary(
    summary: str,
    constraints: Sequence[Constraint],
    *,
    aliases: Sequence[str],
) -> bool:
    """True when all pieces exist but never in one clause."""

    sentences = list(_iter_sentences(summary))
    if not sentences:
        return False
    sentence_texts = [_text(sentence) for sentence, _, _ in sentences]
    numeric_sentence_texts = [_text_cased(sentence) for sentence, _, _ in sentences]
    clauses = [
        _text(clause)
        for sentence, base, _ in sentences
        for clause, _, _ in _iter_clauses(sentence, base)
    ]
    numeric_clauses = [
        _text_cased(clause)
        for sentence, base, _ in sentences
        for clause, _, _ in _iter_clauses(sentence, base)
    ]
    for constraint in constraints:
        predicate = _text(constraint.predicate)
        value = _text(constraint.value)
        numeric_value = str(constraint.value or "")

        def complete(text: str, numeric_text: str) -> bool:
            if not any(alias in text for alias in aliases):
                return False
            if predicate and predicate not in text:
                return False
            if value and not _value_present(
                value,
                text,
                numeric_value=numeric_value,
                numeric_text=numeric_text,
            ):
                return False
            return True

        if any(
            complete(text, numeric_text)
            for text, numeric_text in zip(clauses, numeric_clauses)
        ):
            continue
        if any(
            complete(text, numeric_text)
            for text, numeric_text in zip(sentence_texts, numeric_sentence_texts)
        ):
            return True
        if (
            any(any(alias in text for alias in aliases) for text in sentence_texts)
            and (not predicate or any(predicate in text for text in sentence_texts))
            and (
                not value
                or any(
                    _value_present(
                        value,
                        text,
                        numeric_value=numeric_value,
                        numeric_text=numeric_text,
                    )
                    for text, numeric_text in zip(sentence_texts, numeric_sentence_texts)
                )
            )
        ):
            return True
    return False


def _coerce_constraint(value: Constraint | Mapping[str, Any]) -> Constraint:
    if isinstance(value, Constraint):
        return value
    if isinstance(value, Mapping):
        allowed = {
            "predicate",
            "value",
            "quantity",
            "negated",
            "modifier",
            "qualifier",
            "unique",
            "enumerate_objects",
        }
        return Constraint(**{key: value[key] for key in allowed if key in value})
    raise TypeError("constraint must be a Constraint or mapping")


def _coerce_subquestion(value: Subquestion | Mapping[str, Any]) -> Subquestion:
    if isinstance(value, Subquestion):
        return value
    if not isinstance(value, Mapping):
        raise TypeError("subquestion must be a Subquestion or mapping")
    raw_constraints = value.get("constraints", ())
    if isinstance(raw_constraints, (Constraint, Mapping)):
        raw_constraints = (raw_constraints,)
    constraints = tuple(_coerce_constraint(item) for item in raw_constraints)
    return Subquestion(
        text=str(value.get("text", value.get("question", ""))),
        target=str(value["target"]),
        constraints=constraints,
        excluded=tuple(str(item) for item in value.get("excluded", ()) or ()),
        aliases=tuple(str(item) for item in value.get("aliases", ()) or ()),
        id=str(value.get("id", "")),
    )


def _coerce_snapshot(value: PublishedSnapshot | Mapping[str, Any]) -> PublishedSnapshot:
    if isinstance(value, PublishedSnapshot):
        return value
    if not isinstance(value, Mapping):
        raise TypeError("snapshot must be a PublishedSnapshot or mapping")
    if any(key in value for key in ("revisions", "withdrawn", "aliases", "relations")):
        revisions = value.get("revisions", value.get("published", value.get("active", {})))
        return PublishedSnapshot(
            revisions=dict(revisions),
            withdrawn=frozenset(str(item) for item in value.get("withdrawn", ()) or ()),
            aliases=dict(value.get("aliases", {}) or {}),
            relations=tuple(value.get("relations", ()) or ()),
        )
    # Shorthand: a bare id -> revision mapping is a complete published snapshot.
    return PublishedSnapshot(revisions=dict(value))


def _make_verdict(
    candidate_id: str,
    revision: str,
    reason: str,
    *,
    span: EvidenceSpan | None = None,
    detail: str = "",
    seen: Iterable[str] = (),
) -> Verdict:
    eligible = reason == SUPPORTED
    return Verdict(
        candidate_id=candidate_id,
        revision=revision,
        eligible=eligible,
        reason=reason,
        hard=reason in HARD_REASONS,
        reviewable=reason in REVIEWABLE_REASONS,
        span=span,
        detail=detail,
        seen_reasons=tuple(sorted(set(seen) or {reason})),
    )


def _best_reason(reasons: Iterable[str]) -> str:
    values = set(reasons) or {"semantic_uncertain"}
    return max(values, key=lambda value: _REASON_RANK.get(value, 0))


# Offline verification of canonical labels backed by published source IDs.
# No request or environment variable supplies these bindings.
offline_object_labels = ContextVar("offline_object_labels", default=None)


def _complete_object_list(snapshot, card, target, predicate, clause, owners):
    """Check a list assertion against both the cited edges and the full projection."""
    objects = {obj for src, label, obj in snapshot.relations
               if src == target and label == predicate}
    edges = _candidate_relations(card)
    local = {obj for src, label, obj in edges if src == target and label == predicate}
    if (not predicate or not objects or target in objects or local != objects
            or not objects.issubset(card.get("entities", ()))
            or any(dst == target and label == predicate for _, label, dst in edges)):
        return False
    subject, sep, values = norm(clause).partition(norm(predicate))
    if not sep or not values.startswith(("为", "是")):
        return False
    # HPO headings may include the stable identifier after the display name.
    labels = {norm(name) for name in snapshot.aliases.get(target, ()) if name}
    subject = subject.removesuffix("的")
    if subject.endswith(")") and "(" in subject:
        subject, _, identifier = subject[:-1].rpartition("(")
        if identifier not in labels or owners.get(_text(identifier)) != {target}:
            return False
    if subject not in labels or owners.get(_text(subject)) != {target}:
        return False
    names = values[1:].split("、")
    if len(names) != len(objects):
        return False
    bound = set()
    bindings = offline_object_labels.get()
    verified = bindings.get(card.get("id")) if bindings else None
    for name in names:
        ids = owners.get(_text(name), ())
        if verified and verified[0] == card and len(ids) > 1:
            # Do not choose between two possible parents of this subject.
            local_ids = objects.intersection(ids)
            if local_ids == {verified[1].get(name)}:
                ids = local_ids
        if not name or len(ids) != 1:
            return False
        entity = next(iter(ids))
        if name not in {norm(x) for x in snapshot.aliases.get(entity, ())}:
            return False
        bound.add(entity)
    return bound == objects


def _evaluate_candidate(
    subquestion: Subquestion,
    snapshot: PublishedSnapshot,
    candidate: Mapping[str, Any],
    *,
    aliases: Sequence[str],
    ambiguous: Sequence[str],
    owners: Mapping[str, frozenset[str]],
) -> Verdict:
    candidate_id = str(candidate.get("id", ""))
    revision = str(candidate.get("revision", ""))

    def reject(reason: str, detail: str = "", seen: Iterable[str] = ()) -> Verdict:
        return _make_verdict(candidate_id, revision, reason, detail=detail, seen=seen)

    if candidate_id in snapshot.withdrawn:
        return reject("withdrawn", "candidate id is withdrawn from the snapshot")
    if candidate_id not in snapshot.revisions:
        return reject("unpublished", "candidate id is outside the published snapshot")
    if str(snapshot.revisions.get(candidate_id)) != revision:
        return reject("revision_mismatch", "candidate revision differs from the published revision")

    excluded = set(subquestion.excluded)
    entities = tuple(str(item) for item in (candidate.get("entities") or ()))
    if subquestion.target in excluded:
        return reject("explicit_exclusion", "the requested target is explicitly excluded")
    if excluded.intersection(entities):
        return reject("explicit_exclusion", "the candidate carries an explicitly excluded entity")
    if subquestion.target not in entities:
        return reject("subject_conflict", "candidate entities do not include the target")
    if entities and entities[0] != subquestion.target:
        return reject("subject_conflict", "candidate primary entity is another subject")

    if not aliases:
        return reject("ambiguous_subject", "all target aliases are shared by several entities")

    summary = candidate.get("summary")
    if not isinstance(summary, str) or not summary.strip():
        return reject("semantic_uncertain", "candidate has no summary text")

    constraints = subquestion.constraints or (Constraint(),)
    structured_hard: set[str] = set()
    for constraint in constraints:
        value_ids, ambiguous_value = _resolve_value_owner_ids(
            constraint.value, snapshot, owners
        )
        direction_reason = _relation_direction_reason(
            candidate,
            subquestion.target,
            _text(constraint.predicate),
            value_ids,
        )
        if direction_reason:
            structured_hard.add(direction_reason)
        elif ambiguous_value:
            structured_hard.add("ambiguous_relation")
        if constraint.unique and constraint.predicate:
            objects = _snapshot_relation_objects(
                snapshot, candidate, subquestion.target, _text(constraint.predicate)
            )
            if len(objects) > 1:
                structured_hard.add("ambiguous_relation")

    clause_reasons: set[str] = set()
    supporting_span: EvidenceSpan | None = None
    clause_records: list[tuple[str, list[set[str]]]] = []
    supported_objects: dict[int, set[str]] = {}

    sentences = list(_iter_sentences(summary))
    listing = any(c.enumerate_objects for c in constraints)
    for sentence_index, (sentence, sentence_start, sentence_end) in enumerate(sentences):
        for clause, _, _ in _iter_clauses(sentence, 0, list_heading=listing):
            normalized_clause = _text(clause)
            numeric_clause = _text_cased(clause)
            outcomes = [
                _clause_reasons(
                    normalized_clause,
                    constraint,
                    target=subquestion.target,
                    aliases=aliases,
                    ambiguous_aliases=ambiguous,
                    owners=owners,
                    numeric_clause=numeric_clause,
                )
                for constraint in constraints
            ]
            for constraint, reasons in zip(constraints, outcomes, strict=True):
                if constraint.enumerate_objects and not reasons and not _complete_object_list(
                    snapshot, candidate, subquestion.target, constraint.predicate, clause, owners
                ):
                    reasons.add("value_conflict")
            clause_records.append((normalized_clause, outcomes))
            if all(not reasons for reasons in outcomes):
                if supporting_span is None:
                    supporting_span = EvidenceSpan(
                        candidate_id=candidate_id,
                        revision=revision,
                        sentence_index=sentence_index,
                        start=sentence_start,
                        end=sentence_end,
                        quote=summary[sentence_start:sentence_end],
                    )
                for idx, constraint in enumerate(constraints):
                    if not _text(constraint.value):
                        supported_objects.setdefault(idx, set()).update(
                            _clause_predicate_objects(
                                normalized_clause, constraint, aliases=aliases
                            )
                        )
            else:
                for reasons in outcomes:
                    clause_reasons.update(reasons)

    if supporting_span is not None:
        # Structured relation hard limits are candidate-wide and always block
        # eligibility regardless of clause ordering.
        if structured_hard:
            return reject(
                _best_reason(structured_hard),
                "structured relation check failed",
                seen=structured_hard,
            )

        # Clause-local mismatches from unrelated clauses (e.g. "甲酶不抑制丙酶"
        # when checking "甲酶抑制乙酶") do NOT override a clean supporting
        # clause.  However, a direct contradiction on the SAME target and bound
        # constraint in another clause MUST still hard-reject in either order.
        direct_conflicts: set[str] = set()
        for normalized_clause, outcomes in clause_records:
            for idx, (constraint, reasons) in enumerate(zip(constraints, outcomes)):
                if not reasons:
                    continue
                if "qualifier_conflict" in reasons or "subject_conflict" in reasons:
                    continue
                if "direction_conflict" in reasons and "semantic_uncertain" not in reasons:
                    direct_conflicts.add("direction_conflict")
                if "value_conflict" in reasons and "semantic_uncertain" not in reasons:
                    direct_conflicts.add("value_conflict")
                if (
                    "quantity_conflict" in reasons
                    and "semantic_uncertain" not in reasons
                    and "negation_conflict" not in reasons
                ):
                    direct_conflicts.add("quantity_conflict")
                if "negation_conflict" in reasons and "semantic_uncertain" not in reasons:
                    if _text(constraint.value):
                        direct_conflicts.add("negation_conflict")
                    else:
                        negated_objects = _clause_predicate_objects(
                            normalized_clause, constraint, aliases=aliases
                        )
                        if negated_objects & supported_objects.get(idx, set()):
                            direct_conflicts.add("negation_conflict")

        if direct_conflicts:
            return reject(
                _best_reason(direct_conflicts),
                "direct conflict for the same target across clauses",
                seen=direct_conflicts,
            )
        return _make_verdict(
            candidate_id,
            revision,
            SUPPORTED,
            span=supporting_span,
            detail="all constraints bound in one clause",
        )

    gathered = structured_hard | clause_reasons
    if not gathered:
        gathered.add("semantic_uncertain")

    if not any(reason in HARD_REASONS for reason in gathered):
        if _crosses_boundary(summary, constraints, aliases=aliases):
            gathered.add("cross_sentence")

    return reject(_best_reason(gathered), "", seen=gathered)


def qualify(
    subquestion: Subquestion | Mapping[str, Any],
    snapshot: PublishedSnapshot | Mapping[str, Any],
    candidates: Sequence[Mapping[str, Any]],
    *,
    budget: int | None = None,
) -> QualificationResult:
    """Qualify all ordered candidates without mutating or reordering them.

    budget is an optional caller-owned candidate budget. It is recorded
    unchanged in the result; qualification never reads, trims or extends the
    candidate sequence on its basis. Repeated calls with equal inputs return
    equal immutable results.
    """

    fixed = _coerce_subquestion(subquestion)
    published = _coerce_snapshot(snapshot)
    all_candidates = list(candidates)
    owner_map = _owners(published)
    all_aliases = _entity_aliases(fixed, published)
    usable = [name for name in all_aliases if len(owner_map.get(name, frozenset())) <= 1]
    ambiguous = [name for name in all_aliases if name not in usable]

    verdicts: list[Verdict] = []
    for candidate in all_candidates:
        if not isinstance(candidate, Mapping):
            raise TypeError("each candidate must be a mapping")
        verdicts.append(
            _evaluate_candidate(
                fixed,
                published,
                candidate,
                aliases=usable,
                ambiguous=ambiguous,
                owners=owner_map,
            )
        )

    eligible_ids = tuple(v.candidate_id for v in verdicts if v.eligible)
    reviewable_ids = tuple(v.candidate_id for v in verdicts if v.reviewable)
    counts = dict(Counter(v.reason for v in verdicts))
    if eligible_ids:
        main_reason = SUPPORTED
    elif verdicts:
        main_reason = _best_reason(v.reason for v in verdicts)
    else:
        main_reason = "semantic_uncertain"
    return QualificationResult(
        verdicts=tuple(verdicts),
        main_reason=main_reason,
        eligible_ids=eligible_ids,
        reviewable_ids=reviewable_ids,
        reason_counts=counts,
        candidate_count=len(all_candidates),
        candidate_budget=budget,
    )
