"""Default-off shadow adapter for the issue #18 QuestionPlan integration.

``HEARTQA_PLAN_CONTRACT=shadow`` is the only activating value.  The adapter
builds the deterministic contract after the screen has passed and after the
existing local planning step, then records raw -> validated -> actual targets
for the same request.  It never supplies targets to the legacy answer path,
never retrieves evidence, and never calls a model or a remote planner.

The draft plan (which necessarily contains the original text) is kept only in
the per-request workflow state.  :func:`trace_shadow` returns a public record
containing only stable IDs, hashes, counts, offsets and diffs.  It never
includes question text, mention surfaces, passage text or exception messages.
"""

from __future__ import annotations

import hashlib
import os
from collections.abc import Mapping, Sequence
from typing import Any

from . import entity_roles, subquestion_result
from .plan_contract import PlanContractError, QuestionPlan, build, validate

ENV = "HEARTQA_PLAN_CONTRACT"
MODE = "shadow"
SOURCE = "app.plan_contract"
SCHEMA = "question-plan-shadow.v1"
_EDGE_PUNCTUATION = " \t\r\n\u3000，,。.?？!！；;、"
_ACTUAL_REASON = "legacy_retrieval_entities"
_PRIOR_STATUSES = {"answered", "clarify", "insufficient", "error", "unanswered"}


def shadow_enabled() -> bool:
    """Only the exact server-side value enables the read-only shadow path."""

    return os.getenv(ENV) == MODE


def _digest(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8", "surrogatepass")).hexdigest()


def _base(question: str) -> dict[str, Any]:
    return {
        "schema": SCHEMA,
        "mode": MODE,
        "source": SOURCE,
        "applied": False,
        "calls": 0,
        "question_sha256": _digest(question) if isinstance(question, str) else "",
    }


def _error_code(exc: BaseException) -> str:
    """Classify a failure without ever recording its possibly sensitive text."""

    if isinstance(exc, PlanContractError):
        message = str(exc)
        if any(
            token in message
            for token in (
                "bad span",
                "bad clause span",
                "text mismatch",
                "surface does not match",
                "outside subquestion",
                "not inside their clause",
                "is not inside its clause",
                "not inside its clause",
                "qualifier outside",
                "mentions overlap",
                "clauses overlap",
                "overlaps the previous subquestion",
                "bad mention clause",
                "bad qualifier clause",
                "duplicate mention candidate",
                "entity_id is not one of the candidates",
            )
        ):
            return "invalid_span"
        if "earlier subquestion" in message:
            return "dependency_cycle"
        if "explicitly excluded" in message:
            return "excluded_target"
        if "actual target is not published" in message or "not published" in message:
            return "entity_not_published"
        if "duplicate actual targets" in message:
            return "duplicate_actual_target"
        if "requires a reason" in message:
            return "missing_actual_reason"
        if "unknown subquestions" in message or "duplicate prior state" in message:
            return "invalid_prior_state"
        if "no clause" in message:
            return "missing_clause"
        return "invalid_plan"
    if isinstance(exc, (KeyError, TypeError, ValueError, AttributeError)):
        return "invalid_input"
    return "unexpected_error"


def failure_record(
    stage: str, exc: BaseException, *, question: str | None = None, **extra: Any
) -> dict[str, Any]:
    """Build a safe error record.

    ``reason`` keeps the exception class (a stable, non-sensitive label) for
    compatibility, while ``reason_code`` gives the normalized reason used by
    the audit.  Neither the message nor its arguments are copied into the trace.
    """

    record = _base(question or "")
    record.update(
        status="error",
        stage=stage,
        reason=type(exc).__name__,
        reason_code=_error_code(exc),
    )
    record.update(extra)
    return record


def _alignment_text(text: str, catalogue: Mapping[str, Any]) -> str:
    """Compare the same normalization the workflow used for its units."""

    return entity_roles.normalize(text, catalogue).strip().strip(_EDGE_PUNCTUATION)


def align(
    plan: QuestionPlan,
    units: Sequence[str],
    catalogue: Mapping[str, Any],
) -> tuple[bool, str]:
    """Require an exact 1:1 normalized subquestion/unit match before use.

    A mismatch is never repaired by matching on ordinal position: the workflow
    can expand "分别" into units that were rewritten or duplicated.
    """

    if len(plan.subquestions) != len(units):
        return False, "subquestion_count"
    for index, (sub, unit) in enumerate(zip(plan.subquestions, units, strict=True)):
        if _alignment_text(sub.text, catalogue) != _alignment_text(unit, catalogue):
            return False, f"subquestion_text:{index}"
    return True, ""


def _proposal_snapshot(proposals: Sequence[Sequence[str]]) -> list[list[str]]:
    try:
        return [[str(value) for value in item] for item in proposals]
    except (TypeError, ValueError):
        return []


def _plan_structure(plan: QuestionPlan) -> list[dict[str, Any]]:
    """Describe the plan without its text-bearing fields.

    Offsets stay absolute in the original question.  Surfaces and normalized
    text are deliberately omitted: the trace is an audit view, not a copy of
    the user's question.
    """

    view = []
    for sub in plan.subquestions:
        counts = {"condition": 0, "exclusion": 0, "background": 0}
        for qualifier in sub.qualifiers:
            counts[qualifier.kind] = counts.get(qualifier.kind, 0) + 1
        view.append(
            {
                "index": sub.index,
                "span": [sub.start, sub.end],
                "intent": sub.intent,
                "clause_count": len(sub.clauses),
                "clauses": [
                    {"index": clause.index, "start": clause.start, "end": clause.end}
                    for clause in sub.clauses
                ],
                "mention_count": len(sub.mentions),
                "mentions": [
                    {
                        "entity_id": mention.entity_id,
                        "candidates": list(mention.candidates),
                        "role": mention.role,
                        "start": mention.start,
                        "end": mention.end,
                        "clause": mention.clause,
                    }
                    for mention in sub.mentions
                ],
                "qualifier_counts": counts,
                "qualifiers": [
                    {
                        "kind": qualifier.kind,
                        "start": qualifier.start,
                        "end": qualifier.end,
                        "clause": qualifier.clause,
                        "entity_ids": list(qualifier.entity_ids),
                        "exclusion_scope": qualifier.exclusion_scope,
                    }
                    for qualifier in sub.qualifiers
                ],
                "antecedent": sub.antecedent,
                "pointer": sub.pointer,
                "targets": list(sub.targets),
            }
        )
    return view


def build_shadow(
    question: str,
    catalogue: Mapping[str, Any],
    units: Sequence[str],
    proposals: Sequence[Sequence[str]] = (),
) -> dict[str, Any]:
    """Build the per-request draft and alignment record.

    The returned ``plan`` is an internal draft for workflow state only.  The
    workflow must pass it through :func:`trace_shadow` before attaching any
    record to the public trace.  Contract errors never escape to the caller.
    """

    base = _base(question)
    try:
        plan = build(question, catalogue)
    except Exception as exc:  # noqa: BLE001 - a shadow must not break an answer
        return failure_record("build", exc, question=question)

    try:
        aligned, reason = align(plan, units, catalogue)
    except Exception as exc:  # noqa: BLE001 - a shadow must not break an answer
        return failure_record("alignment", exc, question=question)

    if not aligned:
        record = {
            **base,
            "status": "skipped",
            "stage": "alignment",
            "reason": reason,
            "subquestions": len(plan.subquestions),
            "units": len(units),
        }
        if reason == "subquestion_count":
            record["detail"] = f"{len(plan.subquestions)}!={len(units)}"
        return record

    return {
        **base,
        "status": "ok",
        "alignment": "normalized_text_equal",
        "plan": plan.model_dump(mode="json"),
        "proposals": _proposal_snapshot(proposals),
        "subquestions": len(plan.subquestions),
        "subquestion_ids": [str(i + 1) for i in range(len(plan.subquestions))],
    }


def _direct_evidence(row: Mapping[str, Any], status: str) -> list[str]:
    """Only an answered subquestion lends direct evidence to a follow-up."""

    if status != "answered":
        return []
    evidence: list[str] = []
    claims = row.get("claims")
    if not isinstance(claims, list):
        return evidence
    for claim in claims:
        if not isinstance(claim, Mapping):
            continue
        citations = claim.get("citations")
        if not isinstance(citations, list):
            continue
        for citation in citations:
            if isinstance(citation, str) and citation not in evidence:
                evidence.append(citation)
    return evidence


def _stable_subquestion_id(row: Mapping[str, Any] | None, index: int) -> str:
    """Use the existing part id when present, else the deterministic 1-based id."""

    value = row.get("id") if isinstance(row, Mapping) else None
    if value is None:
        return str(index + 1)
    return str(value)


def _public(shadow: Mapping[str, Any]) -> dict[str, Any]:
    """Drop the internal draft; the public trace never carries question text."""

    return {key: value for key, value in shadow.items() if key != "plan"}


def _skipped_report(
    shadow: Mapping[str, Any], reason: str, **extra: Any
) -> dict[str, Any]:
    return {
        **_public(shadow),
        "status": "skipped",
        "stage": "report",
        "reason": reason,
        **extra,
    }


def _shadow_failure(
    shadow: Mapping[str, Any], stage: str, exc: BaseException, **extra: Any
) -> dict[str, Any]:
    record = failure_record(stage, exc)
    record["question_sha256"] = str(shadow.get("question_sha256") or "")
    if "subquestions" in shadow:
        record["subquestions"] = shadow["subquestions"]
    record.update(extra)
    return record


def trace_shadow(
    shadow: Mapping[str, Any],
    response: Mapping[str, Any],
    catalogue: Mapping[str, Any],
) -> dict[str, Any]:
    """Add the three-stage target report for one completed workflow answer.

    Prior states come only from assembled subanswers: an answered row supplies
    the direct citations of its own claims, and a blocked/empty row supplies
    no evidence.  The loop re-runs ``validate`` so each earlier validated
    target is the exact ``PriorState.targets`` seen by its successor.

    Every failure is confined to this record.  The legacy response is never
    mutated or replaced by the shadow path.
    """

    if not isinstance(shadow, Mapping) or shadow.get("status") != "ok":
        return _public(shadow) if isinstance(shadow, Mapping) else failure_record(
            "report", TypeError("invalid shadow")
        )

    try:
        plan = QuestionPlan.model_validate(shadow.get("plan"))
    except Exception as exc:  # noqa: BLE001 - a shadow must not break an answer
        return _shadow_failure(shadow, "report", exc)

    try:
        raw_rows = response.get("subanswers")
        rows: list[Mapping[str, Any]]
        if not isinstance(raw_rows, list) or not raw_rows:
            rows = [response]
        else:
            rows = [row for row in raw_rows if isinstance(row, Mapping)]
        if len(rows) != len(plan.subquestions):
            return _skipped_report(
                shadow,
                "result_count",
                detail=f"{len(rows)}!={len(plan.subquestions)}",
                denominator=len(plan.subquestions),
            )

        actual: dict[int, list[str]] = {}
        for index, row in enumerate(rows):
            entities = (
                subquestion_result.view(row).get("entities")
                if isinstance(row, Mapping)
                else None
            )
            if not isinstance(entities, list):
                return _skipped_report(
                    shadow,
                    f"missing_trace:{index}",
                    denominator=len(plan.subquestions),
                )
            actual[index] = [str(entity) for entity in entities]

        reasons = {index: _ACTUAL_REASON for index in actual}
        prior: list[dict[str, Any]] = []
        report = None
        for index in range(len(rows)):
            # Re-run until every earlier validated target is available as a
            # PriorState.  There are at most eight units, so this is cheap.
            report = validate(
                plan,
                catalogue,
                prior=prior,
                actual=actual,
                actual_reasons=reasons,
            )
            row = rows[index]
            status = row.get("status")
            if status not in _PRIOR_STATUSES:
                status = "unanswered"
            evidence = _direct_evidence(row, status)
            prior.append(
                {
                    "index": index,
                    "status": status,
                    "targets": list(report.diffs[index].validated),
                    "direct_evidence": evidence,
                }
            )
        assert report is not None

        ids = [_stable_subquestion_id(row, index) for index, row in enumerate(rows)]
        prior_audit = [
            {**item, "subquestion_id": ids[item["index"]]} for item in prior
        ]
        proposals = shadow.get("proposals") or []
        legacy: list[dict[str, Any]] = []
        for index, row in enumerate(rows):
            legacy.append(
                {
                    "index": index,
                    "subquestion_id": ids[index],
                    "status": row.get("status"),
                    "proposal": proposals[index] if index < len(proposals) else [],
                    "target_entities": list(
                        subquestion_result.view(row).get("target_entities") or []
                    ),
                    "entities": actual[index],
                    "direct_evidence": prior[index]["direct_evidence"],
                }
            )

        diffs = []
        for diff in report.diffs:
            item = diff.model_dump(mode="json")
            item["subquestion_id"] = ids[diff.index]
            diffs.append(item)

        denominator = len(report.diffs)
        raw_total = sum(len(item.raw) for item in report.diffs)
        validated_total = sum(len(item.validated) for item in report.diffs)
        actual_total = sum(len(item.actual) for item in report.diffs)
        raw_changed = sum(item.raw != item.validated for item in report.diffs)
        actual_changed = sum(item.validated != item.actual for item in report.diffs)
        any_changed = sum(
            item.raw != item.validated or item.validated != item.actual
            for item in report.diffs
        )
        with_overrides = sum(bool(item.overrides) for item in report.diffs)
        summary = {
            "denominator": denominator,
            "raw_targets": raw_total,
            "validated_targets": validated_total,
            "actual_targets": actual_total,
            "raw_to_validated_changed": raw_changed,
            "validated_to_actual_changed": actual_changed,
            "any_changed": any_changed,
            "with_overrides": with_overrides,
            "status_counts": {
                status: sum(item["status"] == status for item in prior)
                for status in sorted({item["status"] for item in prior})
            },
            "fractions": {
                "raw_to_validated": f"{raw_changed}/{denominator}",
                "validated_to_actual": f"{actual_changed}/{denominator}",
                "any_changed": f"{any_changed}/{denominator}",
            },
        }
        changed_ids = [ids[item.index] for item in report.changed()]
        return {
            **_public(shadow),
            "status": "ok",
            "alignment": shadow.get("alignment", "normalized_text_equal"),
            "denominator": denominator,
            "subquestion_ids": ids,
            "changed": [item.index for item in report.changed()],
            "changed_ids": changed_ids,
            "reason_counts": report.reason_counts(),
            "summary": summary,
            "report": {"diffs": diffs},
            "legacy": legacy,
            "prior": prior_audit,
            "structure": _plan_structure(plan),
            "proposals": _proposal_snapshot(proposals),
        }
    except Exception as exc:  # noqa: BLE001 - a shadow must not break an answer
        return _shadow_failure(
            shadow,
            "report",
            exc,
            denominator=len(plan.subquestions),
        )


__all__ = [
    "ENV",
    "MODE",
    "SCHEMA",
    "align",
    "build_shadow",
    "failure_record",
    "shadow_enabled",
    "trace_shadow",
]
