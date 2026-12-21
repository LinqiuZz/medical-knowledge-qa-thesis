"""Default-off shadow adapter for the issue #7 planning contract.

``HEARTQA_PLAN_CONTRACT=shadow`` (or the combined
``HEARTQA_EVIDENCE_PIPELINE=shadow`` switch) is the only activating mode.  The
adapter builds a plan on the original question and reports raw/validated/actual
targets in the answer trace, but never supplies targets to the answer path.
Alignment is checked text-by-text against the workflow units; a mismatch or
any exception leaves the legacy path untouched and is recorded in the trace.
"""

from __future__ import annotations

import os
from collections.abc import Mapping, Sequence
from typing import Any

from . import entity_roles, subquestion_result
from .plan_contract import QuestionPlan, build, validate

ENV = "HEARTQA_PLAN_CONTRACT"
MODE = "shadow"
_EDGE_PUNCTUATION = " \t\r\n\u3000，,。.?？!！；;、"
_PRIOR_STATUSES = {"answered", "clarify", "insufficient", "error", "unanswered"}
_ACTUAL_REASON = "shadow:legacy_retrieval_entities"


def shadow_enabled() -> bool:
    return os.getenv(ENV) == MODE


def _alignment_text(text: str, catalogue: Mapping[str, Any]) -> str:
    """Compare the same normalisation the workflow used for its units."""
    return entity_roles.normalize(text, catalogue).strip().strip(_EDGE_PUNCTUATION)


def align(
    plan: QuestionPlan,
    units: Sequence[str],
    catalogue: Mapping[str, Any],
) -> tuple[bool, str]:
    """Require an exact 1:1 normalised subquestion/unit match before use."""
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


def build_shadow(
    question: str,
    catalogue: Mapping[str, Any],
    units: Sequence[str],
    proposals: Sequence[Sequence[str]] = (),
) -> dict[str, Any]:
    """Build a trace-ready shadow record; never raise for a contract failure."""
    base: dict[str, Any] = {"mode": MODE, "source": "app.plan_contract"}
    try:
        plan = build(question, catalogue)
    except Exception as exc:  # a shadow must not break the legacy answer
        return {
            **base,
            "status": "error",
            "stage": "build",
            "reason": type(exc).__name__,
            "detail": str(exc)[:240],
        }
    try:
        aligned, reason = align(plan, units, catalogue)
    except Exception as exc:
        return {
            **base,
            "status": "error",
            "stage": "alignment",
            "reason": type(exc).__name__,
            "detail": str(exc)[:240],
        }
    if not aligned:
        detail = ""
        if reason == "subquestion_count":
            detail = f"{len(plan.subquestions)}!={len(units)}"
        return {
            **base,
            "status": "skipped",
            "stage": "alignment",
            "reason": reason,
            "detail": detail,
            "subquestions": len(plan.subquestions),
            "units": len(units),
        }
    return {
        **base,
        "status": "ok",
        "alignment": "normalized_text_equal",
        "plan": plan.model_dump(mode="json"),
        "proposals": _proposal_snapshot(proposals),
    }


def _direct_evidence(row: Mapping[str, Any], status: str) -> list[str]:
    """Only an answered subquestion can lend direct evidence to a follow-up."""
    if status != "answered":
        return []
    evidence: list[str] = []
    for claim in row.get("claims") or []:
        for citation in claim.get("citations") or []:
            if isinstance(citation, str) and citation not in evidence:
                evidence.append(citation)
    return evidence


def trace_shadow(
    shadow: Mapping[str, Any],
    response: Mapping[str, Any],
    catalogue: Mapping[str, Any],
) -> dict[str, Any]:
    """Add the three-stage target report for one completed workflow answer.

    The shadow runs after the normal graph has finished.  Its prior states are
    derived only from the assembled answers and their direct claim citations.
    """
    if shadow.get("status") != "ok":
        return dict(shadow)
    try:
        plan = QuestionPlan.model_validate(shadow.get("plan"))
        rows = response.get("subanswers")
        if not isinstance(rows, list) or not rows:
            rows = [response]
        if len(rows) != len(plan.subquestions):
            return {
                **dict(shadow),
                "status": "skipped",
                "stage": "report",
                "reason": "result_count",
                "detail": f"{len(rows)}!={len(plan.subquestions)}",
            }
        actual: dict[int, list[str]] = {}
        for index, row in enumerate(rows):
            contract = subquestion_result.get(row)
            if contract is not None:
                entities = contract.get("entities")
                actual[index] = list(entities) if isinstance(entities, list) else []
                continue
            trace = row.get("trace") if isinstance(row, Mapping) else None
            entities = trace.get("entities") if isinstance(trace, Mapping) else None
            if not isinstance(entities, list):
                return {
                    **dict(shadow),
                    "status": "skipped",
                    "stage": "report",
                    "reason": f"missing_trace:{index}",
                }
            actual[index] = list(entities)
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
            prior.append(
                {
                    "index": index,
                    "status": status,
                    "targets": list(report.diffs[index].validated),
                    "direct_evidence": _direct_evidence(row, status),
                }
            )
        assert report is not None
        legacy = []
        proposals = shadow.get("proposals") or []
        for index, row in enumerate(rows):
            contract = subquestion_result.get(row)
            if contract is not None:
                targets = list(contract.get("target_entities") or [])
            else:
                trace = row.get("trace") or {}
                targets = list(trace.get("target_entities") or [])
            legacy.append(
                {
                    "index": index,
                    "status": row.get("status"),
                    "proposal": proposals[index] if index < len(proposals) else [],
                    "target_entities": targets,
                    "entities": actual[index],
                    "direct_evidence": prior[index]["direct_evidence"],
                }
            )
        return {
            **dict(shadow),
            "status": "ok",
            "report": report.model_dump(mode="json"),
            "reason_counts": report.reason_counts(),
            "changed": [item.index for item in report.changed()],
            "legacy": legacy,
            "prior": prior,
        }
    except Exception as exc:
        return {
            **dict(shadow),
            "status": "error",
            "stage": "report",
            "reason": type(exc).__name__,
            "detail": str(exc)[:240],
        }
