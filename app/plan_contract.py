"""Serializable planning contract for GitHub issue #7 (offline, opt-in).

The module is deliberately not imported by the default answer path.  It gives
the planning experiments one deterministic representation for a question:
original character intervals, mention roles, clauses, qualifiers and the
raw -> validated -> actual target stages.

Public API::

    plan = build(question, catalogue)
    report = validate(plan, catalogue, prior=prior_states)
    report.diffs[i].raw / .validated / .actual

All offsets are absolute indices into ``plan.question``.  No network, model or
database access is performed; ``catalogue`` is merely read.
"""

from __future__ import annotations

import re
from collections.abc import Mapping, Sequence
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field

from .roles import ATTRIBUTE_TAIL
from .terms import norm as normalize_text
from .terms import spans as catalogue_spans


class PlanContractError(ValueError):
    """A plan or a requested target override violates the planning contract."""


class _Model(BaseModel):
    model_config = ConfigDict(extra="forbid")


Role = Literal[
    "target", "comparison", "context", "excluded", "attribute_excluded", "unknown"
]
QualifierKind = Literal["condition", "exclusion", "background"]
Intent = Literal["comparison", "definition", "ask"]
Stage = Literal["validated", "actual"]
Pointer = Literal["first", "last"]


class Clause(_Model):
    index: int = Field(ge=0)
    start: int = Field(ge=0)
    end: int = Field(ge=0)
    text: str = Field(min_length=1)


class Mention(_Model):
    """One catalogue match.  Ambiguous aliases keep all candidates and no id."""

    entity_id: str | None
    candidates: list[str] = Field(min_length=1)
    surface: str = Field(min_length=1)
    start: int = Field(ge=0)
    end: int = Field(ge=0)
    role: Role
    clause: int = Field(ge=0)


class Qualifier(_Model):
    kind: QualifierKind
    text: str = Field(min_length=1)
    start: int = Field(ge=0)
    end: int = Field(ge=0)
    clause: int = Field(ge=0)
    entity_ids: list[str] = Field(default_factory=list)
    # An exclusion can name a whole entity or only one of its attributes.
    exclusion_scope: Literal["entity", "attribute", "mixed"] | None = None


class Subquestion(_Model):
    """One textual unit; every offset is absolute in the original question."""

    index: int = Field(ge=0)
    start: int = Field(ge=0)
    end: int = Field(ge=0)
    text: str = Field(min_length=1)
    normalized: str
    intent: Intent
    clauses: list[Clause]
    mentions: list[Mention]
    antecedent: int | None = Field(default=None, ge=0)
    pointer: Pointer | None = None
    qualifiers: list[Qualifier] = Field(default_factory=list)
    targets: list[str] = Field(default_factory=list)

    @property
    def conditions(self) -> list[Qualifier]:
        return [q for q in self.qualifiers if q.kind == "condition"]

    @property
    def exclusions(self) -> list[Qualifier]:
        return [q for q in self.qualifiers if q.kind == "exclusion"]

    @property
    def backgrounds(self) -> list[Qualifier]:
        return [q for q in self.qualifiers if q.kind == "background"]


class QuestionPlan(_Model):
    """The serialisable draft returned by :func:`build`."""

    question: str
    subquestions: list[Subquestion] = Field(min_length=1)


class PriorState(_Model):
    """What validation accepts as evidence about one earlier subquestion.

    A caller passes only ids and states; no question text, answer or gold is
    required by this contract.
    """

    index: int = Field(ge=0)
    status: Literal["answered", "clarify", "insufficient", "error", "unanswered"] = (
        "unanswered"
    )
    targets: list[str] = Field(default_factory=list)
    direct_evidence: list[str] = Field(default_factory=list)


class Override(_Model):
    index: int = Field(ge=0)
    stage: Stage
    before: list[str]
    after: list[str]
    reason: str = Field(min_length=1)


class StageDiff(_Model):
    index: int = Field(ge=0)
    raw: list[str]
    validated: list[str]
    actual: list[str]
    overrides: list[Override] = Field(default_factory=list)


class ValidationReport(_Model):
    diffs: list[StageDiff]

    @property
    def validated_targets(self) -> list[list[str]]:
        return [item.validated for item in self.diffs]

    @property
    def actual_targets(self) -> list[list[str]]:
        return [item.actual for item in self.diffs]

    def changed(self) -> list[StageDiff]:
        """Only the rows where any stage changed a target list."""
        return [
            item
            for item in self.diffs
            if item.raw != item.validated or item.validated != item.actual
        ]

    def reason_counts(self) -> dict[str, int]:
        """Aggregate override reasons for the stage-diff table."""
        counts: dict[str, int] = {}
        for item in self.diffs:
            for override in item.overrides:
                counts[override.reason] = counts.get(override.reason, 0) + 1
        return counts


# --- deterministic, text-only cues ----------------------------------------

_SUPER_SEPARATOR = re.compile(r"[？?。!！；;\n]+")
_CLAUSE_SEPARATOR = re.compile(r"[，,]")
_QUESTION_WORD = re.compile(
    r"什么|啥|为何|为什么|哪|多久|多长|多少|几(?:项|种|个|次|秒|天|小时)|"
    r"何时|吗|如何|怎么|含义|意思|请解释|请说明|是否|有无"
)
_COMPARISON = re.compile(r"比较|相比|对比|区别|异同|差别|差异")
_DIFFERENT = re.compile(r"不同")
_DIFFERENT_ATTRIBUTIVE = re.compile(r"不同(?:的)?(?:类型|种类|情况)")
_CONTRAST_STRUCTURE = re.compile(
    r"和|与|跟|比(?!如|例|较)|相比|区别|对比|比较"
)
_DEFINITION = re.compile(r"是什么|什么意思|含义|定义|指什么|代表什么")

_EXCLUSION = re.compile(
    r"排除|不计|不算|不问|不讨论|不考虑|"
    r"无需(?:解释|说明|提问|问|谈|讨论|考虑|涉及|讲)|不用问|"
    r"不要(?:问|解释|说|讲|提|考虑|谈)|别(?:问|说|讲|提)|撇开|略过|先放下|没问|不要考虑|"
    r"不谈|不解释|不想问|不必(?:解释|说明|提|问|谈|讨论|考虑)?"
)
_CONDITION = re.compile(
    r"如果|假如|假设|倘若|要是|若是|一旦|当[^，,。!！？?；;]{0,24}(?:时|情况下)"
)
_BACKGROUND = re.compile(
    r"背景|前提|语境|已知|提到|谈到|说到|学过|看过|顺便|顺带|仅供参考"
)
_BACKGROUND_SPAN = re.compile(
    r"(?:在|以|基于)[^，,。!！?？；;\n]{1,60}?(?:的)?(?:背景|前提|语境|基础)(?:下|中|上)?"
    r"|(?:已知|提到|谈到|说到|学过|看过|顺便(?:提一下|说下)?)[^，,。!！?？；;\n]{0,40}"
)
_ANAPHOR = re.compile(
    r"它们|它|前者|后者|前一个|后一个|前一种|后一种|前一项|后一项|"
    r"该(?:疾病|病|检查|术语|结构|指标|实体|波形)|"
    r"这(?:个|种)(?:疾病|病|检查|术语|结构|指标|实体|波形)"
)


_BOUNDARY_WRAPPERS = "\"'“”‘’「」『』《》〈〉（）()【】〔〕[]{}｛｝"
_BOUNDARY_PUNCTUATION = "，,、"
_BRACKET_PAIRS = {
    "（": "）",
    "(": ")",
    "【": "】",
    "[": "]",
    "《": "》",
    "〈": "〉",
    "「": "」",
    "『": "』",
    "〔": "〕",
    "{": "}",
    "｛": "｝",
}


def _trimmed(
    question: str, start: int, end: int, *, wrappers: bool = True
) -> tuple[int, int]:
    while start < end and (
        question[start].isspace()
        or question[start] in _BOUNDARY_PUNCTUATION
        or (wrappers and question[start] in _BOUNDARY_WRAPPERS)
    ):
        start += 1
    while end > start and (
        question[end - 1].isspace()
        or question[end - 1] in _BOUNDARY_PUNCTUATION
        or (wrappers and question[end - 1] in _BOUNDARY_WRAPPERS)
    ):
        end -= 1
    return start, end


def _has_text(text: str) -> bool:
    return any(char.isalnum() for char in text)


def _is_fully_bracketed(text: str) -> bool:
    """True when one bracket pair encloses the whole slice (not “(a)(b)”)."""
    if len(text) < 2:
        return False
    opener = text[0]
    closer = _BRACKET_PAIRS.get(opener)
    if closer is None or text[-1] != closer:
        return False
    depth = 0
    for position, char in enumerate(text):
        if char == opener:
            depth += 1
        elif char == closer:
            depth -= 1
            if depth == 0 and position != len(text) - 1:
                return False
    return depth == 0


def _subquestion_spans(question: str) -> list[tuple[int, int]]:
    spans: list[tuple[int, int]] = []

    def add(start: int, end: int) -> None:
        start, end = _trimmed(question, start, end, wrappers=False)
        if start >= end or not _has_text(question[start:end]):
            return
        # A parenthetical after a completed question is an instruction or
        # aside (“请简要回答”), not another subquestion.  A parenthetical
        # that itself asks something (“（房颤是什么）”) is still kept.
        if (
            spans
            and _is_fully_bracketed(question[start:end])
            and not _QUESTION_WORD.search(question[start:end])
        ):
            return
        start, end = _trimmed(question, start, end)
        if start < end and _has_text(question[start:end]):
            spans.append((start, end))

    cursor = 0
    for match in _SUPER_SEPARATOR.finditer(question):
        add(cursor, match.start())
        cursor = match.end()
    add(cursor, len(question))
    return spans


def _clause_spans(question: str, start: int, end: int) -> list[Clause]:
    clauses: list[Clause] = []
    cursor = start
    for match in _CLAUSE_SEPARATOR.finditer(question, start, end):
        a = cursor
        while a < match.start() and question[a].isspace():
            a += 1
        b = match.start()
        while b > a and question[b - 1].isspace():
            b -= 1
        if a < b:
            clauses.append(Clause(index=len(clauses), start=a, end=b, text=question[a:b]))
        cursor = match.end()
    a, b = cursor, end
    while a < b and question[a].isspace():
        a += 1
    while b > a and question[b - 1].isspace():
        b -= 1
    if a < b:
        clauses.append(Clause(index=len(clauses), start=a, end=b, text=question[a:b]))
    return clauses


def _clause_kind(text: str) -> str:
    if _CONDITION.search(text):
        return "condition"
    if _BACKGROUND.search(text):
        return "background"
    return "main"


def _exclusion_start(text: str) -> int | None:
    """Clause-local start of an exclusion cue, or None."""
    match = _EXCLUSION.search(text)
    if match is not None:
        return match.start()
    stripped = text.lstrip()
    if stripped.startswith(("不是", "并非", "没问")):
        return len(text) - len(stripped)
    return None


def _is_comparison(
    text: str, hits: Sequence[tuple[int, int, Sequence[str]]]
) -> bool:
    """Only an explicit contrast or two resolved targets make a comparison."""
    if _COMPARISON.search(text):
        return True
    non_attributive = _DIFFERENT_ATTRIBUTIVE.sub("", text)
    if not _DIFFERENT.search(non_attributive):
        return False
    resolved = {ids[0] for _, _, ids in hits if len(ids) == 1}
    if len(resolved) >= 2:
        return True
    return bool(_CONTRAST_STRUCTURE.search(non_attributive))


def _pointer(text: str) -> Pointer | None:
    if re.search(r"前者|前一个|前一种|前一项|第一个", text):
        return "first"
    if re.search(r"后者|后一个|后一种|后一项|第二个", text):
        return "last"
    return None


def _first_anaphor(text: str) -> re.Match[str] | None:
    return _ANAPHOR.search(text)


def _dedupe(values: Sequence[str]) -> list[str]:
    result: list[str] = []
    for value in values:
        if value not in result:
            result.append(value)
    return result


def _build_subquestion(
    question: str,
    index: int,
    start: int,
    end: int,
    catalogue: Mapping[str, Mapping[str, Any]],
) -> Subquestion:
    text = question[start:end]
    clauses = _clause_spans(question, start, end)
    if not clauses:
        raise PlanContractError(f"subquestion {index} has no clause: {text!r}")
    kinds = [_clause_kind(clause.text) for clause in clauses]
    hits = list(catalogue_spans(text, catalogue))
    raw_mentions: list[tuple[int, int, list[str], Clause, int, int]] = []
    for a, b, ids in hits:
        abs_start, abs_end = start + a, start + b
        clause = next(
            (
                item
                for item in clauses
                if item.start <= abs_start and abs_end <= item.end
            ),
            None,
        )
        if clause is None:
            raise PlanContractError(
                f"mention {text[a:b]!r} is outside a clause of subquestion {index}"
            )
        raw_mentions.append((a, b, list(ids), clause, abs_start, abs_end))

    # An exclusion cue only excludes a following object.  A bare cue (for
    # example “除此之外” or a treatment statement with “无需”) must not turn
    # every entity in its clause excluded.  A cue without an explicit object
    # mention is not an exclusion at all.
    exclusion_ranges: dict[int, tuple[int, int]] = {}
    for clause in clauses:
        cue = _exclusion_start(clause.text)
        if cue is None:
            continue
        q_start = clause.start + cue
        if any(
            q_start <= m_start and m_end <= clause.end
            for _, _, _, _, m_start, m_end in raw_mentions
        ):
            exclusion_ranges[clause.index] = (q_start, clause.end)
            kinds[clause.index] = "exclusion"

    comparison = _is_comparison(text, hits)
    if comparison:
        intent: Intent = "comparison"
    elif _DEFINITION.search(text):
        intent = "definition"
    else:
        intent = "ask"

    mentions: list[Mention] = []
    for a, b, candidates, clause, abs_start, abs_end in raw_mentions:
        entity_id = candidates[0] if len(candidates) == 1 else None
        kind = kinds[clause.index]
        if kind == "exclusion":
            q_start, q_end = exclusion_ranges[clause.index]
            if q_start <= abs_start and abs_end <= q_end:
                next_start = min(
                    (
                        other_start
                        for _, _, _, other_clause, other_start, _ in raw_mentions
                        if other_clause.index == clause.index
                        and other_start >= abs_end
                    ),
                    default=q_end,
                )
                tail = question[abs_end : min(q_end, next_start)]
                if ATTRIBUTE_TAIL.search(tail):
                    # “不问Holter时长” excludes the duration attribute, not
                    # the Holter entity.  Stop at the next mention so a
                    # later attribute cannot reclassify an earlier entity:
                    # “不问房颤和Holter时长” still excludes AFIB wholly.
                    role: Role = "attribute_excluded"
                else:
                    role = "excluded"
            elif entity_id is None:
                role = "unknown"
            elif comparison:
                role = "comparison"
            else:
                role = "target"
        elif kind == "condition":
            role = "context"
        elif kind == "background":
            # A sentence such as “在窦房结背景下房颤是什么意思” keeps its
            # main ask in the same clause; only the background phrase is context.
            if _QUESTION_WORD.search(clause.text):
                spans = [
                    (clause.start + m.start(), clause.start + m.end())
                    for m in _BACKGROUND_SPAN.finditer(clause.text)
                ]
                inside = any(x <= abs_start and abs_end <= y for x, y in spans)
                if inside:
                    role = "context"
                elif entity_id is None:
                    role = "unknown"
                elif comparison:
                    role = "comparison"
                else:
                    role = "target"
            else:
                role = "context"
        elif entity_id is None:
            role = "unknown"
        elif comparison:
            role = "comparison"
        else:
            role = "target"
        mentions.append(
            Mention(
                entity_id=entity_id,
                candidates=candidates,
                surface=text[a:b],
                start=abs_start,
                end=abs_end,
                role=role,
                clause=clause.index,
            )
        )

    qualifiers: list[Qualifier] = []
    for clause, kind in zip(clauses, kinds, strict=True):
        if kind == "exclusion":
            q_start, q_end = exclusion_ranges[clause.index]
            excluded_roles = {
                m.role
                for m in mentions
                if m.clause == clause.index
                and m.start >= q_start
                and m.end <= q_end
                and m.role in {"excluded", "attribute_excluded"}
            }
            qualifiers.append(
                Qualifier(
                    kind="exclusion",
                    text=question[q_start:q_end],
                    start=q_start,
                    end=q_end,
                    clause=clause.index,
                    entity_ids=_dedupe(
                        [
                            m.entity_id
                            for m in mentions
                            if m.clause == clause.index
                            and m.entity_id is not None
                            and m.start >= q_start
                            and m.end <= q_end
                        ]
                    ),
                    exclusion_scope=(
                        "mixed"
                        if excluded_roles == {"excluded", "attribute_excluded"}
                        else "attribute"
                        if excluded_roles == {"attribute_excluded"}
                        else "entity"
                    ),
                )
            )
        elif kind == "condition":
            qualifiers.append(
                Qualifier(
                    kind=kind,
                    text=clause.text,
                    start=clause.start,
                    end=clause.end,
                    clause=clause.index,
                    entity_ids=_dedupe(
                        [
                            m.entity_id
                            for m in mentions
                            if m.clause == clause.index and m.entity_id is not None
                        ]
                    ),
                )
            )
        elif kind == "background":
            if _QUESTION_WORD.search(clause.text):
                for match in _BACKGROUND_SPAN.finditer(clause.text):
                    q_start = clause.start + match.start()
                    q_end = clause.start + match.end()
                    qualifiers.append(
                        Qualifier(
                            kind="background",
                            text=question[q_start:q_end],
                            start=q_start,
                            end=q_end,
                            clause=clause.index,
                            entity_ids=_dedupe(
                                [
                                    m.entity_id
                                    for m in mentions
                                    if m.start >= q_start
                                    and m.end <= q_end
                                    and m.entity_id is not None
                                ]
                            ),
                        )
                    )
            else:
                qualifiers.append(
                    Qualifier(
                        kind="background",
                        text=clause.text,
                        start=clause.start,
                        end=clause.end,
                        clause=clause.index,
                        entity_ids=_dedupe(
                            [
                                m.entity_id
                                for m in mentions
                                if m.clause == clause.index and m.entity_id is not None
                            ]
                        ),
                    )
                )

    excluded_ids = {
        m.entity_id for m in mentions if m.role == "excluded" and m.entity_id is not None
    }
    targets = _dedupe(
        [
            m.entity_id
            for m in mentions
            if m.role in ("target", "comparison")
            and m.entity_id is not None
            and m.entity_id not in excluded_ids
        ]
    )

    anaphor = _first_anaphor(text)
    antecedent = index - 1 if anaphor is not None and index > 0 else None
    pointer = _pointer(text) if antecedent is not None else None

    return Subquestion(
        index=index,
        start=start,
        end=end,
        text=text,
        normalized=normalize_text(text),
        intent=intent,
        clauses=clauses,
        mentions=mentions,
        antecedent=antecedent,
        pointer=pointer,
        qualifiers=qualifiers,
        targets=targets,
    )


def build(
    question: str,
    catalogue: Mapping[str, Mapping[str, Any]],
) -> QuestionPlan:
    """Build the raw, deterministic planning representation for one question."""
    if not isinstance(question, str) or not question.strip():
        raise PlanContractError("question must be a non-empty string")
    spans = _subquestion_spans(question)
    if not spans:
        raise PlanContractError("question contains no text")
    subquestions = [
        _build_subquestion(question, index, start, end, catalogue)
        for index, (start, end) in enumerate(spans)
    ]
    return QuestionPlan(question=question, subquestions=subquestions)


def _check_structure(plan: QuestionPlan) -> None:
    def require(condition: bool, message: str) -> None:
        if not condition:
            raise PlanContractError(message)

    require(bool(plan.subquestions), "plan has no subquestion")
    cursor = 0
    for expected, sub in enumerate(plan.subquestions):
        tag = f"subquestion {expected}"
        require(sub.index == expected, f"{tag}: index is not contiguous")
        require(0 <= sub.start < sub.end <= len(plan.question), f"{tag}: bad span")
        require(plan.question[sub.start : sub.end] == sub.text, f"{tag}: text mismatch")
        require(sub.normalized == normalize_text(sub.text), f"{tag}: normalized mismatch")
        require(sub.start >= cursor, f"{tag}: overlaps the previous subquestion")
        cursor = sub.end
        require(bool(sub.clauses), f"{tag}: no clause")
        clause_cursor = sub.start
        for j, clause in enumerate(sub.clauses):
            require(clause.index == j, f"{tag}: clause index is not contiguous")
            require(sub.start <= clause.start < clause.end <= sub.end, f"{tag}: bad clause span")
            require(clause.start >= clause_cursor, f"{tag}: clauses overlap")
            clause_cursor = clause.end
            require(
                plan.question[clause.start : clause.end] == clause.text,
                f"{tag}: clause text mismatch",
            )
        mention_cursor = sub.start
        for mention in sub.mentions:
            require(
                sub.start <= mention.start < mention.end <= sub.end,
                f"{tag}: mention outside subquestion",
            )
            require(mention.start >= mention_cursor, f"{tag}: mentions overlap or are unsorted")
            mention_cursor = mention.end
            require(
                plan.question[mention.start : mention.end] == mention.surface,
                f"{tag}: mention surface does not match the question slice",
            )
            require(len(mention.candidates) > 0, f"{tag}: mention has no candidate")
            require(
                len(set(mention.candidates)) == len(mention.candidates),
                f"{tag}: duplicate mention candidate",
            )
            require(
                mention.entity_id is None or mention.entity_id in mention.candidates,
                f"{tag}: entity_id is not one of the candidates",
            )
            require(0 <= mention.clause < len(sub.clauses), f"{tag}: bad mention clause")
            clause = sub.clauses[mention.clause]
            require(
                clause.start <= mention.start and mention.end <= clause.end,
                f"{tag}: mention is not inside its clause",
            )
        for qualifier in sub.qualifiers:
            require(
                sub.start <= qualifier.start < qualifier.end <= sub.end,
                f"{tag}: qualifier outside subquestion",
            )
            require(
                plan.question[qualifier.start : qualifier.end] == qualifier.text,
                f"{tag}: qualifier text mismatch",
            )
            require(0 <= qualifier.clause < len(sub.clauses), f"{tag}: bad qualifier clause")
            clause = sub.clauses[qualifier.clause]
            require(
                clause.start <= qualifier.start and qualifier.end <= clause.end,
                f"{tag}: qualifier is not inside its clause",
            )
            known = {
                m.entity_id
                for m in sub.mentions
                if m.clause == qualifier.clause and m.entity_id is not None
            }
            require(
                set(qualifier.entity_ids) <= known,
                f"{tag}: qualifier refers to an unknown mention",
            )
        if sub.antecedent is not None:
            require(
                0 <= sub.antecedent < sub.index,
                f"{tag}: antecedent must be an earlier subquestion",
            )
        else:
            require(sub.pointer is None, f"{tag}: pointer without antecedent")
        excluded = {
            m.entity_id
            for m in sub.mentions
            if m.role == "excluded" and m.entity_id is not None
        }
        require(not (set(sub.targets) & excluded), f"{tag}: excluded entity in targets")
        derived = _dedupe(
            [
                m.entity_id
                for m in sub.mentions
                if m.role in ("target", "comparison")
                and m.entity_id is not None
                and m.entity_id not in excluded
            ]
        )
        require(sub.targets == derived, f"{tag}: targets are not in first-occurrence order")


def _prior_index(prior: Sequence[PriorState | Mapping[str, Any]]) -> dict[int, PriorState]:
    states: dict[int, PriorState] = {}
    for item in prior:
        state = item if isinstance(item, PriorState) else PriorState.model_validate(item)
        if state.index in states:
            raise PlanContractError(f"duplicate prior state for subquestion {state.index}")
        states[state.index] = state
    return states


def _validate_subquestion(
    sub: Subquestion,
    catalogue: Mapping[str, Mapping[str, Any]],
    states: Mapping[int, PriorState],
    actual_map: Mapping[int, Sequence[str]],
    reasons: Mapping[int, str],
) -> StageDiff:
    overrides: list[Override] = []
    raw = list(sub.targets)
    current = list(raw)

    excluded = {
        m.entity_id
        for m in sub.mentions
        if m.role == "excluded" and m.entity_id is not None
    }

    missing = [target for target in current if target not in catalogue]
    if missing:
        before = list(current)
        current = [target for target in current if target in catalogue]
        overrides.append(
            Override(
                index=sub.index,
                stage="validated",
                before=before,
                after=list(current),
                reason="entity_not_published",
            )
        )

    if sub.antecedent is not None:
        state = states.get(sub.antecedent)
        reason: str | None = None
        candidates: list[str] = []
        if state is None or state.status != "answered":
            reason = "antecedent_not_answered"
        elif not state.direct_evidence:
            reason = "antecedent_without_direct_evidence"
        else:
            candidates = list(state.targets)
            if sub.pointer == "first":
                candidates = candidates[:1]
            elif sub.pointer == "last":
                candidates = candidates[-1:]
            if len(candidates) != 1:
                reason = "antecedent_ambiguous"
            elif candidates[0] not in catalogue:
                reason = "antecedent_not_published"
            elif candidates[0] in excluded:
                reason = "antecedent_excluded"
        if reason is not None:
            overrides.append(
                Override(
                    index=sub.index,
                    stage="validated",
                    before=list(current),
                    after=list(current),
                    reason=reason,
                )
            )
        elif candidates[0] not in current:
            before = list(current)
            inherited = candidates[0]
            # Place an inherited target at its anaphor's first occurrence
            # relative to already accepted explicit targets.
            match = _first_anaphor(sub.text)
            anchor = sub.start + (match.start() if match else 0)
            anchors = {}
            for target in current:
                anchors[target] = min(
                    (
                        m.start
                        for m in sub.mentions
                        if m.role in ("target", "comparison")
                        and m.entity_id == target
                    ),
                    default=sub.end,
                )
            position = next(
                (i for i, target in enumerate(current) if anchors[target] > anchor),
                len(current),
            )
            current.insert(position, inherited)
            overrides.append(
                Override(
                    index=sub.index,
                    stage="validated",
                    before=before,
                    after=list(current),
                    reason="antecedent_inherited",
                )
            )

    if sub.index in actual_map:
        real = list(actual_map[sub.index])
    else:
        real = list(current)
    if real != current:
        reason = reasons.get(sub.index, "").strip()
        if not reason:
            raise PlanContractError(
                f"subquestion {sub.index}: actual target override requires a reason"
            )
        if len(set(real)) != len(real):
            raise PlanContractError(
                f"subquestion {sub.index}: duplicate actual targets"
            )
        if any(target not in catalogue for target in real):
            raise PlanContractError(
                f"subquestion {sub.index}: actual target is not published"
            )
        if set(real) & excluded:
            raise PlanContractError(
                f"subquestion {sub.index}: actual target is explicitly excluded"
            )
        overrides.append(
            Override(
                index=sub.index,
                stage="actual",
                before=list(current),
                after=list(real),
                reason=reason,
            )
        )
    return StageDiff(
        index=sub.index,
        raw=raw,
        validated=list(current),
        actual=real,
        overrides=overrides,
    )


def validate(
    plan: QuestionPlan | Mapping[str, Any],
    catalogue: Mapping[str, Mapping[str, Any]],
    *,
    prior: Sequence[PriorState | Mapping[str, Any]] = (),
    actual: Mapping[int, Sequence[str]] | None = None,
    actual_reasons: Mapping[int, str] | None = None,
) -> ValidationReport:
    """Check a plan and return its three-stage target diff.

    ``actual`` may supply targets the downstream resolver really used.  Any
    difference from ``validated`` requires a non-empty ``actual_reasons[i]``;
    absent or empty reasons raise ``PlanContractError`` (no silent overrides).
    An omitted index defaults to the validated targets.
    """
    if not isinstance(plan, QuestionPlan):
        plan = QuestionPlan.model_validate(plan)
    _check_structure(plan)
    states = _prior_index(prior)
    actual_map = dict(actual or {})
    reasons = dict(actual_reasons or {})
    known_indices = {item.index for item in plan.subquestions}
    unknown = set(actual_map) - known_indices
    if unknown:
        raise PlanContractError(f"actual targets for unknown subquestions: {sorted(unknown)}")

    diffs = [
        _validate_subquestion(sub, catalogue, states, actual_map, reasons)
        for sub in plan.subquestions
    ]
    return ValidationReport(diffs=diffs)


def validate_sequential(
    plan: QuestionPlan | Mapping[str, Any],
    catalogue: Mapping[str, Mapping[str, Any]],
    *,
    prior_builder: Any,
    actual: Mapping[int, Sequence[str]] | None = None,
    actual_reasons: Mapping[int, str] | None = None,
) -> tuple[ValidationReport, list[dict[str, Any]]]:
    """Validate every subquestion in one pass while feeding earlier prior states."""
    if not isinstance(plan, QuestionPlan):
        plan = QuestionPlan.model_validate(plan)
    _check_structure(plan)
    actual_map = dict(actual or {})
    reasons = dict(actual_reasons or {})
    known_indices = {item.index for item in plan.subquestions}
    unknown = set(actual_map) - known_indices
    if unknown:
        raise PlanContractError(f"actual targets for unknown subquestions: {sorted(unknown)}")

    states: dict[int, PriorState] = {}
    prior_records: list[dict[str, Any]] = []
    diffs: list[StageDiff] = []
    for sub in plan.subquestions:
        diff = _validate_subquestion(sub, catalogue, states, actual_map, reasons)
        diffs.append(diff)
        record = prior_builder(sub.index, diff)
        prior_records.append(record)
        state = PriorState.model_validate(record)
        if state.index in states:
            raise PlanContractError(f"duplicate prior state for subquestion {state.index}")
        states[state.index] = state
    return ValidationReport(diffs=diffs), prior_records


__all__ = [
    "Clause",
    "Mention",
    "Override",
    "PlanContractError",
    "PriorState",
    "QuestionPlan",
    "Qualifier",
    "StageDiff",
    "Subquestion",
    "ValidationReport",
    "build",
    "validate",
]
