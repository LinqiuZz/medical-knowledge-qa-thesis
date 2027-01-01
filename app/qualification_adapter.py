"""Default-off shadow evidence qualification for issue #19.

The shadow reuses the ordered candidate pool that retrieval has already
collected and the published projection that call already loaded.  It runs the
issue #8 qualification contract (Subquestion / PublishedSnapshot / qualify) once
per subquestion and attaches a sanitized diagnostic record to the trace.  It
never filters, reorders or rewrites candidates and never calls a model, the
network or another retrieval pass.

Only ``HEARTQA_EVIDENCE_QUALIFY=shadow`` (exact, lower case) enables it.
"""

from __future__ import annotations

import hashlib
import json
import os
import re
from collections import Counter
from dataclasses import dataclass
from typing import Any, Iterable, Mapping, Sequence

from .phenotypes import UP
from .properties import _NEGATIVE, _normalize
from .qualification import Constraint, PublishedSnapshot, Subquestion, qualify
from .terms import norm
from .store import retired_candidate_ids

ENV = "HEARTQA_EVIDENCE_QUALIFY"
MODE = "shadow"
SCHEMA = "evidence-qualification-shadow.v1"
SOURCE = "app.qualification"

# Candidate roles.  ``direct`` is reserved for a qualification-eligible verdict;
# a target-related candidate that did not qualify is only ever ``support`` or
# ``background`` and can never masquerade as direct evidence.
ROLES = ("direct", "support", "background")


def shadow_enabled(environ: Mapping[str, str] | None = None) -> bool:
    """Return True only for the exact server-side shadow switch value."""

    env = os.environ if environ is None else environ
    return env.get(ENV) == MODE


def _digest(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8", "surrogatepass")).hexdigest()


def _json_digest(value: Any) -> str:
    payload = json.dumps(
        value, ensure_ascii=False, separators=(",", ":"), sort_keys=True
    )
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()


def _base(question: str | None, subquestion_id: Any) -> dict[str, Any]:
    return {
        "schema": SCHEMA,
        "mode": MODE,
        "source": SOURCE,
        "applied": False,
        "calls": 0,
        "subquestion_id": "" if subquestion_id is None else str(subquestion_id),
        "question_sha256": _digest(question) if isinstance(question, str) else "",
    }


def _error_code(exc: BaseException) -> str:
    if isinstance(exc, (KeyError, TypeError, ValueError, AttributeError)):
        return "invalid_input"
    return "unexpected_error"


def failure_record(
    stage: str,
    exc: BaseException,
    *,
    subquestion_id: Any = "",
    question: str | None = None,
    reason_code: str | None = None,
    **extra: Any,
) -> dict[str, Any]:
    """Build a safe error record without copying an exception message."""

    record = _base(question, subquestion_id)
    record.update(
        status="error",
        stage=stage,
        reason=type(exc).__name__,
        reason_code=reason_code or _error_code(exc),
    )
    record.update(extra)
    return record


def skipped_record(
    reason: str,
    *,
    subquestion_id: Any,
    question: str | None = None,
    stage: str = "mapping",
    **extra: Any,
) -> dict[str, Any]:
    record = _base(question, subquestion_id)
    record.update(status="skipped", stage=stage, reason=reason)
    record.update(extra)
    return record


# ---------------------------------------------------------------------------
# Published snapshot (same read-only projection retrieval already loaded)
# ---------------------------------------------------------------------------


def _passage_count(article: Any) -> int:
    if isinstance(article, Mapping):
        return len(article.get("passages") or ())
    return len(getattr(article, "passages", ()) or ())


def published_snapshot(
    articles: Mapping[str, Any],
    catalogue: Mapping[str, Mapping[str, Any]],
    evidence: Mapping[str, Mapping[str, Any]] | None = None,
    withdrawn: Iterable[str] = (),
    *,
    relation_subjects: Iterable[str] | None = None,
) -> PublishedSnapshot:
    """Build the qualification snapshot from the already loaded projection."""

    revisions: dict[str, str] = {}
    for revision_id, article in articles.items():
        for index in range(1, _passage_count(article) + 1):
            revisions[f"{revision_id}.{index}"] = str(revision_id)

    aliases: dict[str, tuple[str, ...]] = {}
    for entity_id, entry in catalogue.items():
        names = [*(entry.get("aliases") or ()), entry.get("name") or ""]
        aliases[str(entity_id)] = tuple(
            dict.fromkeys(str(name) for name in names if name)
        )

    retired = frozenset(str(item) for item in withdrawn)
    subjects = None if relation_subjects is None else set(relation_subjects)
    relations: list[tuple[str, str, str]] = []
    seen: set[tuple[str, str, str]] = set()
    for candidate_id, card in (evidence or {}).items():
        if candidate_id not in revisions or candidate_id in retired:
            continue
        if card.get("revision", revisions[candidate_id]) != revisions[candidate_id]:
            continue
        for edge in card.get("relations") or ():
            try:
                triple = (
                    str(edge["subject"]),
                    str(edge["predicate"]),
                    str(edge["object"]),
                )
            except (KeyError, TypeError):
                continue
            if subjects is not None and triple[0] not in subjects:
                continue
            if triple not in seen:
                seen.add(triple)
                relations.append(triple)

    return PublishedSnapshot(
        revisions=revisions,
        withdrawn=retired,
        aliases=aliases,
        relations=tuple(relations),
    )


def ordered_candidate_pairs(
    candidates: Sequence[Mapping[str, Any]],
) -> tuple[tuple[str, str], ...]:
    """Return the immutable (id, revision) order captured before filtering."""

    return tuple(
        (str(candidate.get("id", "")), str(candidate.get("revision", "")))
        for candidate in candidates
    )


def _published_revision_digest(articles: Mapping[str, Any]) -> str:
    return _json_digest(sorted(str(key) for key in articles))


# ---------------------------------------------------------------------------
# QueryPlan -> validated Subquestion structure
# ---------------------------------------------------------------------------


@dataclass(frozen=True, slots=True)
class MappingResult:
    subquestion: Subquestion | None
    mapping: str
    reason: str = ""


def _has_negation(question: str) -> bool:
    return bool(_NEGATIVE.search(norm(question)))


def _right_value(match: Any, question: str) -> str:
    """Read the original object span preserved by ``property_filter``."""
    span = getattr(match, "right_span", None)
    if (
        isinstance(span, tuple)
        and len(span) == 2
        and isinstance(span[0], int)
        and isinstance(span[1], int)
        and 0 <= span[0] < span[1] <= len(question)
    ):
        raw = question[span[0] : span[1]].strip()
        if raw and _normalize(norm(raw)) == match.right:
            return raw
    return match.right


def map_query(
    query: Any,
    question: str,
    subquestion_id: Any,
    *,
    reference: str | None = None,
) -> MappingResult:
    """Map one local QueryPlan to the issue #8 structure, or give a reason.

    A plan that cannot be represented without losing semantics is skipped,
    never approximated.  The returned Subquestion carries the already existing
    subquestion id from the workflow plan.
    """

    ids = list(getattr(query, "ids", ()) or ())
    if not ids:
        return MappingResult(None, "invalid_plan", "invalid_plan")
    if len(ids) != 1:
        return MappingResult(None, "invalid_plan", "multiple_targets")
    if _has_negation(question):
        # QueryPlan carries no requested polarity.  Never guess whether a
        # negation word belongs to a constraint or is a lexical variant.
        return MappingResult(None, "invalid_plan", "negated_question_unrepresented")
    if getattr(query, "path", None) is not None:
        return MappingResult(None, "invalid_plan", "unsupported_chain_plan")
    if getattr(query, "aspect", None) is not None:
        return MappingResult(None, "invalid_plan", "unsupported_aspect")
    if getattr(query, "required", None) is not None:
        return MappingResult(None, "invalid_plan", "unsupported_requirement")
    if getattr(query, "dimension", None) is not None:
        # #23 main regression: a dimension restriction has no Subquestion
        # field, so mapping the same query would silently widen its scope.
        return MappingResult(None, "invalid_plan", "unsupported_dimension")
    if getattr(query, "scope", None):
        return MappingResult(None, "invalid_plan", "unsupported_source_scope")
    if getattr(query, "context", ()):
        return MappingResult(None, "invalid_plan", "unsupported_context")

    target = str(ids[0])
    excluded = tuple(str(item) for item in (getattr(query, "excluded", ()) or ()))
    direct = getattr(query, "direct", None)
    match = getattr(query, "property_match", None)
    if direct is not None and match is not None:
        return MappingResult(None, "invalid_plan", "conflicting_query_plan")

    if direct is not None:
        if str(direct.subject) != target:
            return MappingResult(None, "invalid_plan", "property_subject_mismatch")
        names = tuple(dict.fromkeys(str(name) for name in direct.names if name))
        if not direct.predicate or not names:
            return MappingResult(None, "invalid_plan", "invalid_plan")
        if len(names) != 1:
            return MappingResult(None, "invalid_plan", "ambiguous_value_surface")
        subquestion = Subquestion(
            text=question,
            target=target,
            constraints=(
                Constraint(
                    predicate=str(direct.predicate),
                    value=names[0],
                    unique=True,
                ),
            ),
            excluded=excluded,
            aliases=tuple(dict.fromkeys(str(name) for name in direct.subject_names)),
            id=str(subquestion_id),
        )
        return MappingResult(subquestion, "direct")

    if match is not None:
        if str(match.subject) != target:
            return MappingResult(None, "invalid_plan", "property_subject_mismatch")
        if not match.left or not match.aliases:
            return MappingResult(None, "invalid_plan", "invalid_plan")
        if match.category or match.setting or match.setting_id:
            return MappingResult(None, "invalid_plan", "unsupported_property_field")
        if match.quantity:
            return MappingResult(None, "invalid_plan", "unsupported_property_field")
        if match.qualifier:
            # The old property qualifier is a whole topic statement; the #8
            # Constraint.qualifier is a same-clause condition.  Do not conflate.
            return MappingResult(None, "invalid_plan", "unsupported_qualifier_scope")
        constraint = Constraint(
            predicate=str(match.left),
            value=_right_value(match, question),
            quantity=match.count or None,
            modifier=str(match.modifier or ""),
        )
        subquestion = Subquestion(
            text=question,
            target=target,
            constraints=(constraint,),
            excluded=excluded,
            aliases=tuple(dict.fromkeys(str(name) for name in match.aliases if name)),
            id=str(subquestion_id),
        )
        return MappingResult(subquestion, "property_match")

    intent = str(getattr(query, "intent", "") or "")
    if intent not in {"definition", "context"}:
        return MappingResult(None, "invalid_plan", "unsupported_intent")
    # The referent of a follow-up can be the object of an inverse
    # relation. Its own definition proves neither the inverse nor an
    # arbitrary requested attribute. Only map a complete forward list.
    text = norm(question).rstrip("?。")
    if reference == target and re.fullmatch(
        rf"(?:它|其|该表型|这个表型)的?{UP}(?:有|是|包括)?哪些(?:表型)?", text
    ):
        return MappingResult(Subquestion(
            text=question, target=target, excluded=excluded, id=str(subquestion_id),
            constraints=(Constraint(predicate=UP, enumerate_objects=True),),
        ), "direct_parents")
    if re.search(r"[上下]位表型|[父子]级表型|直接[父子]类", text):
        return MappingResult(None, "invalid_plan", "unbound_relation")
    if intent == "context":
        return MappingResult(None, "invalid_plan", "unbound_context")
    subquestion = Subquestion(
        text=question,
        target=target,
        constraints=(),
        excluded=excluded,
        id=str(subquestion_id),
    )
    return MappingResult(subquestion, "target_only")


# ---------------------------------------------------------------------------
# Record construction
# ---------------------------------------------------------------------------


def _is_support(candidate: Mapping[str, Any], target: str) -> bool:
    entities = candidate.get("entities") or ()
    if target in {str(item) for item in entities}:
        return True
    for edge in candidate.get("relations") or ():
        try:
            if str(edge["subject"]) == target or str(edge["object"]) == target:
                return True
        except (KeyError, TypeError):
            continue
    return False


def _verdict_row(verdict: Any, candidate: Mapping[str, Any], target: str) -> dict[str, Any]:
    if verdict.eligible:
        role = "direct"
        conclusion = "eligible"
    else:
        role = "support" if _is_support(candidate, target) else "background"
        conclusion = "reviewable" if verdict.reviewable else "rejected"
    span = None
    if verdict.span is not None:
        span = {
            "candidate_id": verdict.span.candidate_id,
            "revision": verdict.span.revision,
            "sentence_index": verdict.span.sentence_index,
            "start": verdict.span.start,
            "end": verdict.span.end,
        }
    return {
        "candidate_id": verdict.candidate_id,
        "revision": verdict.revision,
        "conclusion": conclusion,
        "eligible": verdict.eligible,
        "hard": verdict.hard,
        "reviewable": verdict.reviewable,
        "reason": verdict.reason,
        "seen_reasons": list(verdict.seen_reasons),
        "role": role,
        "span": span,
    }


def shadow_record(
    query: Any,
    question: str,
    candidates: Sequence[Mapping[str, Any]],
    *,
    articles: Mapping[str, Any],
    catalogue: Mapping[str, Mapping[str, Any]],
    evidence: Mapping[str, Mapping[str, Any]] | None = None,
    withdrawn: Iterable[str] = (),
    subquestion_id: Any = "",
    budget: int | None = None,
    reference: str | None = None,
) -> dict[str, Any]:
    """Qualify the same ordered candidate snapshot for one subquestion."""

    base = _base(question, subquestion_id)
    if subquestion_id in (None, ""):
        return {
            **base,
            "status": "skipped",
            "stage": "binding",
            "reason": "missing_subquestion_id",
        }

    try:
        mapped = map_query(query, question, subquestion_id, reference=reference)
    except Exception as exc:  # noqa: BLE001 - a shadow must not break an answer
        return failure_record(
            "mapping", exc, subquestion_id=subquestion_id, question=question
        )
    if mapped.subquestion is None:
        return {
            **base,
            "status": "skipped",
            "stage": "mapping",
            "reason": mapped.reason,
        }

    try:
        snapshot = published_snapshot(
            articles,
            catalogue,
            evidence,
            withdrawn,
            relation_subjects=(mapped.subquestion.target,),
        )
    except Exception as exc:  # noqa: BLE001
        return failure_record(
            "snapshot", exc, subquestion_id=subquestion_id, question=question
        )

    try:
        result = qualify(mapped.subquestion, snapshot, candidates, budget=budget)
    except Exception as exc:  # noqa: BLE001
        return failure_record(
            "qualify", exc, subquestion_id=subquestion_id, question=question
        )

    try:
        pairs = ordered_candidate_pairs(candidates)
        rows = [
            _verdict_row(verdict, candidate, mapped.subquestion.target)
            for verdict, candidate in zip(result.verdicts, candidates, strict=True)
        ]
        target_candidates = sum(
            mapped.subquestion.target
            in {str(item) for item in (candidate.get("entities") or ())}
            for candidate in candidates
        )
        role_counts = Counter(row["role"] for row in rows)
        record = {
            **base,
            "status": "ok",
            "mapping": mapped.mapping,
            "target": mapped.subquestion.target,
            "constraint_count": len(mapped.subquestion.constraints),
            "denominator": result.candidate_count,
            "candidate_count": result.candidate_count,
            "candidate_budget": result.candidate_budget,
            "candidate_order_sha256": _json_digest([list(pair) for pair in pairs]),
            "ordered_candidates": [
                {"id": candidate_id, "revision": revision}
                for candidate_id, revision in pairs
            ],
            "binding": {
                "subquestion_id": str(subquestion_id),
                "published_revision_count": len(articles),
                "published_revisions_sha256": _published_revision_digest(articles),
            },
            "summary": {
                "denominator": result.candidate_count,
                "eligible": len(result.eligible_ids),
                "reviewable": len(result.reviewable_ids),
                "rejected": result.candidate_count - len(result.eligible_ids),
                "hard": sum(1 for verdict in result.verdicts if verdict.hard),
                "target_candidates": target_candidates,
                "roles": {role: role_counts.get(role, 0) for role in ROLES},
                "reason_counts": dict(result.reason_counts),
                "main_reason": result.main_reason,
            },
            "verdicts": rows,
        }
    except Exception as exc:  # noqa: BLE001
        return failure_record(
            "record", exc, subquestion_id=subquestion_id, question=question
        )
    return record


# ---------------------------------------------------------------------------
# Legacy comparison and per-result aggregation (sanitized counts only)
# ---------------------------------------------------------------------------


def note_legacy(trace: Mapping[str, Any]) -> None:
    """Attach the legacy filter outcome to the shadow record, in place.

    Called once after the old filter wrote ``trace['filter']``.  Both sides
    are the same ordered snapshot: no candidate is touched or moved.
    """

    record = trace.get("qualification_shadow")
    if not isinstance(record, dict) or record.get("status") != "ok":
        return
    rows = (trace.get("filter") or {}).get("candidates") or []
    verdicts = record.get("verdicts") or []
    if len(rows) != len(verdicts):
        record["comparison"] = {
            "status": "unavailable",
            "reason": "candidate_count_mismatch",
            "denominator": len(verdicts),
        }
        return
    legacy_ids = [row.get("id") for row in rows]
    shadow_ids = [item.get("candidate_id") for item in verdicts]
    if any(not isinstance(key, str) or not key.strip() for key in legacy_ids + shadow_ids):
        record["comparison"] = {
            "status": "unavailable",
            "reason": "invalid_candidate_id",
            "denominator": len(verdicts),
        }
        return
    if len(set(legacy_ids)) != len(legacy_ids) or len(set(shadow_ids)) != len(shadow_ids):
        record["comparison"] = {
            "status": "unavailable",
            "reason": "duplicate_candidate_id",
            "denominator": len(verdicts),
        }
        return
    if set(legacy_ids) != set(shadow_ids):
        record["comparison"] = {
            "status": "unavailable",
            "reason": "candidate_id_mismatch",
            "denominator": len(verdicts),
        }
        return
    if legacy_ids != shadow_ids:
        record["comparison"] = {
            "status": "unavailable",
            "reason": "candidate_order_mismatch",
            "denominator": len(verdicts),
        }
        return
    legacy = {row["id"]: bool(row.get("eligible")) for row in rows}
    newly_eligible = [
        item["candidate_id"]
        for item in verdicts
        if item.get("eligible") and not legacy[item["candidate_id"]]
    ]
    newly_rejected = [
        item["candidate_id"]
        for item in verdicts
        if not item.get("eligible") and legacy[item["candidate_id"]]
    ]
    both = sum(
        bool(item.get("eligible")) and legacy[item["candidate_id"]]
        for item in verdicts
    )
    legacy_count = sum(1 for value in legacy.values() if value)
    shadow_count = sum(1 for item in verdicts if item.get("eligible"))
    record["comparison"] = {
        "status": "ok",
        "denominator": len(verdicts),
        "legacy_eligible": legacy_count,
        "shadow_eligible": shadow_count,
        "both_eligible": both,
        "newly_eligible": newly_eligible,
        "newly_rejected": newly_rejected,
        "changed": len(newly_eligible) + len(newly_rejected),
        "unchanged": len(verdicts) - len(newly_eligible) - len(newly_rejected),
    }


def _cited_ids(part: Mapping[str, Any]) -> set[str]:
    cited = {str(item) for item in (part.get("citation_ids") or ())}
    for claim in part.get("claims") or ():
        cited.update(str(item) for item in (claim.get("citations") or ()))
    return cited


def _record_of(part: Mapping[str, Any]) -> Mapping[str, Any] | None:
    trace = part.get("trace")
    if not isinstance(trace, Mapping):
        return None
    record = trace.get("qualification_shadow")
    return record if isinstance(record, Mapping) else None


def aggregate(result: Mapping[str, Any]) -> dict[str, Any] | None:
    """Summarize all subquestion shadow records of one final result.

    Returns None when no subquestion has a record (for example a safety-blocked
    answer that never reached retrieval).  Only ids, counts and reason codes
    are emitted, never question or evidence text.
    """

    parts = result.get("subanswers")
    if not isinstance(parts, list) or not parts:
        parts = [result]
    records = [_record_of(part) for part in parts]
    if not any(record is not None for record in records):
        return None

    status_counts: Counter[str] = Counter()
    skip_reasons: Counter[str] = Counter()
    error_reasons: Counter[str] = Counter()
    verdict_counts: Counter[str] = Counter()
    role_counts: Counter[str] = Counter()
    reason_counts: Counter[str] = Counter()
    comparison_totals: Counter[str] = Counter()
    changed_ids: list[str] = []
    target_consistent_subquestions = 0
    target_consistent_candidates = 0
    target_changed = 0
    target_newly_eligible = 0
    target_newly_rejected = 0
    target_unchanged = 0
    stage_counts: Counter[str] = Counter()
    citation_eligible = 0
    citation_cited = 0
    citation_omitted = 0
    subquestions: list[dict[str, Any]] = []

    for index, (part, record) in enumerate(zip(parts, records, strict=True), 1):
        subquestion_id = str(part.get("id") or index)
        if record is None:
            status_counts["missing"] += 1
            stage_counts["not_evaluated"] += 1
            subquestions.append(
                {"subquestion_id": subquestion_id, "status": "missing"}
            )
            continue
        status = str(record.get("status") or "error")
        status_counts[status] += 1
        if status == "skipped":
            skip_reasons[str(record.get("reason") or "unknown")] += 1
            stage_counts["not_evaluated"] += 1
            subquestions.append(
                {
                    "subquestion_id": subquestion_id,
                    "status": "skipped",
                    "reason": record.get("reason"),
                }
            )
            continue
        if status != "ok":
            error_reasons[str(record.get("reason") or "unknown")] += 1
            stage_counts["not_evaluated"] += 1
            subquestions.append(
                {
                    "subquestion_id": subquestion_id,
                    "status": "error",
                    "stage": record.get("stage"),
                    "reason": record.get("reason"),
                }
            )
            continue

        summary = record.get("summary") or {}
        verdict_counts["eligible"] += int(summary.get("eligible", 0))
        verdict_counts["reviewable"] += int(summary.get("reviewable", 0))
        verdict_counts["rejected"] += int(summary.get("rejected", 0))
        verdict_counts["hard"] += int(summary.get("hard", 0))
        for role, count in (summary.get("roles") or {}).items():
            role_counts[str(role)] += int(count)
        for reason, count in (summary.get("reason_counts") or {}).items():
            reason_counts[str(reason)] += int(count)

        comparison = record.get("comparison")
        if isinstance(comparison, Mapping) and comparison.get("status") == "ok":
            for key in (
                "denominator",
                "legacy_eligible",
                "shadow_eligible",
                "both_eligible",
                "changed",
                "unchanged",
            ):
                comparison_totals[key] += int(comparison.get(key, 0))
            changed_ids.extend(
                [str(item) for item in comparison.get("newly_eligible") or ()]
            )
            changed_ids.extend(
                [str(item) for item in comparison.get("newly_rejected") or ()]
            )

        target = record.get("target")
        actual_targets = {
            str(item) for item in (part.get("trace") or {}).get("entities") or ()
        }
        consistent = bool(target) and str(target) in actual_targets
        if not consistent:
            stage_counts["target_error"] += 1
            subquestions.append(
                {
                    "subquestion_id": subquestion_id,
                    "status": "ok",
                    "target_consistent": False,
                    "mapping": record.get("mapping"),
                }
            )
            continue

        target_consistent_subquestions += 1
        candidate_total = int(summary.get("denominator", 0))
        target_consistent_candidates += candidate_total
        target_changed += int((comparison or {}).get("changed", 0))
        target_newly_eligible += len((comparison or {}).get("newly_eligible") or ())
        target_newly_rejected += len((comparison or {}).get("newly_rejected") or ())
        target_unchanged += int((comparison or {}).get("unchanged", 0))

        eligible_ids = [
            str(item.get("candidate_id"))
            for item in record.get("verdicts") or ()
            if item.get("eligible")
        ]
        cited = _cited_ids(part)
        cited_eligible = [item for item in eligible_ids if item in cited]
        omitted = [item for item in eligible_ids if item not in cited]
        citation_eligible += len(eligible_ids)
        citation_cited += len(cited_eligible)
        citation_omitted += len(omitted)

        if int(summary.get("target_candidates", 0)) == 0:
            stage = "candidate_missing"
        elif not eligible_ids:
            stage = "qualification_rejected"
        elif not cited_eligible:
            stage = "citation_omission"
        else:
            stage = "covered"
        stage_counts[stage] += 1
        subquestions.append(
            {
                "subquestion_id": subquestion_id,
                "status": "ok",
                "target_consistent": True,
                "mapping": record.get("mapping"),
                "stage": stage,
                "candidate_count": candidate_total,
                "eligible": len(eligible_ids),
                "cited_eligible": len(cited_eligible),
                "citation_omitted": len(omitted),
                "qualification_changed": int((comparison or {}).get("changed", 0)),
            }
        )

    evaluated = status_counts.get("ok", 0)
    return {
        "schema": SCHEMA,
        "mode": MODE,
        "source": SOURCE,
        "applied": False,
        "calls": 0,
        "denominator": len(parts),
        "evaluated": evaluated,
        "status_counts": dict(status_counts),
        "skip_reason_counts": dict(skip_reasons),
        "error_reason_counts": dict(error_reasons),
        "stage_denominator": evaluated,
        "stage_counts": dict(stage_counts),
        "verdict_counts": dict(verdict_counts),
        "role_counts": dict(role_counts),
        "reason_counts": dict(reason_counts),
        "comparison": dict(comparison_totals) | {"changed_ids": changed_ids},
        "target_consistent": {
            "denominator": target_consistent_subquestions,
            "candidate_denominator": target_consistent_candidates,
            "qualification_changed": target_changed,
            "newly_eligible": target_newly_eligible,
            "newly_rejected": target_newly_rejected,
            "unchanged": target_unchanged,
        },
        "citation": {
            "eligible": citation_eligible,
            "cited": citation_cited,
            "omitted": citation_omitted,
        },
        "subquestions": subquestions,
    }


# ---------------------------------------------------------------------------
# Offline gold-based loss attribution (pure helper, no store or model access)
# ---------------------------------------------------------------------------


LOSES = (
    "target_error",
    "candidate_missing",
    "qualification_rejected",
    "citation_omission",
)


def loss_stage(row: Mapping[str, Any]) -> str:
    """Classify one gold-evidence row by its first blocking stage."""

    if not row.get("target_ok"):
        return "target_error"
    if not row.get("candidate"):
        return "candidate_missing"
    if not row.get("qualified"):
        return "qualification_rejected"
    if not row.get("cited"):
        return "citation_omission"
    return "covered"


def loss_summary(rows: Sequence[Mapping[str, Any]]) -> dict[str, Any]:
    """Count the four losses and the qualification change on the target subset.

    Each row is one frozen gold evidence item with boolean fields
    ``target_ok``, ``candidate``, ``qualified``, ``cited`` and optionally
    ``legacy_eligible``.  It is supplied by a local evaluator; the online
    trace never contains gold.
    """

    fixed = list(rows)
    counts = Counter(loss_stage(row) for row in fixed)
    consistent = [row for row in fixed if row.get("target_ok")]
    changed = [
        row
        for row in consistent
        if row.get("legacy_eligible") is not None
        and bool(row.get("legacy_eligible")) != bool(row.get("qualified"))
    ]
    newly_eligible = sum(
        1 for row in changed if row.get("qualified") and not row.get("legacy_eligible")
    )
    newly_rejected = sum(
        1 for row in changed if not row.get("qualified") and row.get("legacy_eligible")
    )
    total = len(fixed)
    return {
        "denominator": total,
        "stage_counts": {stage: counts.get(stage, 0) for stage in LOSES + ("covered",)},
        "stage_fractions": {
            stage: (round(counts.get(stage, 0) / total, 4) if total else None)
            for stage in LOSES
        },
        "target_consistent": {
            "denominator": len(consistent),
            "qualification_changed": len(changed),
            "newly_eligible": newly_eligible,
            "newly_rejected": newly_rejected,
            "unchanged": len(consistent) - len(changed),
        },
    }


__all__ = [
    "ENV",
    "MODE",
    "SCHEMA",
    "ROLES",
    "LOSES",
    "MappingResult",
    "shadow_enabled",
    "retired_candidate_ids",
    "published_snapshot",
    "ordered_candidate_pairs",
    "map_query",
    "shadow_record",
    "failure_record",
    "skipped_record",
    "note_legacy",
    "aggregate",
    "loss_stage",
    "loss_summary",
]
