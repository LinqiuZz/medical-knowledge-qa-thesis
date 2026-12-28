"""Default-off chained subquestion review and shadow answer assembly (#20).

The switch is the exact server-side value `HEARTQA_SUBQUESTION_REVIEW=shadow`.
It is read per request.  With any other value the answer path is unchanged:
no store read, no review receipt, no ledger write and no new trace key.

The shadow consumes the already-built #18 QuestionPlan record and one #19
qualification record per subquestion.  It maps qualification verdicts into the
#11 review contract, runs deterministic local receipts (keep/select/abstain)
where a reviewable soft conflict exists, aggregates in dependency order and
returns only a sanitized comparison with the real answer.  It never supplies
the shadow answer to the caller, never calls JEV or another model, never writes
history and never adds a ledger event.

#18 and #19 are independent opt-ins: the useful chain is run with
HEARTQA_PLAN_CONTRACT=shadow, HEARTQA_EVIDENCE_QUALIFY=shadow and this switch.
Without the plan record the pipeline is skipped with an explicit reason.  A
subquestion without qualification is never guessed: it is closed as
qualification_missing.  A qualification `skipped` record is different (the
validator could not represent the plan, not that the answer is bad); for that
case the legacy ordered candidate pool is bound with conservative roles so the
#11 coverage rules can still examine it.  That fallback is reported explicitly.
"""

from __future__ import annotations

import hashlib
import json
import os
from collections import Counter
from collections.abc import Callable, Mapping, Sequence
from typing import Any

from . import model_budget, subquestion_result
from . import subquestion_review as review

ENV = "HEARTQA_SUBQUESTION_REVIEW"
MODE = "shadow"
SCHEMA = "subquestion-review-assembly-shadow.v1"
SOURCE = "app.review_assembly"
NODE_ORDER = ("plan", "qualification", "review", "assemble", "citation_check")
ACCOUNTS = ("logical", "attempts", "success", "failure", "retry", "reused")

_ROLES = frozenset({"direct", "support", "background"})
_HARD_LIMIT_BY_REASON = {
    "withdrawn": "unpublished",
    "unpublished": "unpublished",
    "revision_mismatch": "unpublished",
    "subject_conflict": "subject_conflict",
    "ambiguous_subject": "subject_conflict",
    "explicit_exclusion": "excluded",
    "quantity_conflict": "numeric_conflict",
    "value_conflict": "numeric_conflict",
    "value_insufficient": "numeric_insufficient",
    "direction_conflict": "direction_conflict",
    "negation_conflict": "negation_conflict",
    "qualifier_conflict": "qualifier_conflict",
    "ambiguous_relation": "ambiguous_relation",
    "cross_sentence": "cross_sentence",
}
_ANTECEDENT_REFERENCE_FAILURES = frozenset(
    {"antecedent_ambiguous", "antecedent_not_published", "antecedent_excluded"}
)


def shadow_enabled(environ: Mapping[str, str] | None = None) -> bool:
    """True only for the exact, lower-case opt-in value read server-side."""

    env = os.environ if environ is None else environ
    return env.get(ENV) == MODE


def _sha_text(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8", "surrogatepass")).hexdigest()


def _sha_json(value: Any) -> str:
    payload = json.dumps(value, ensure_ascii=False, sort_keys=True)
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()


def _empty_node_counts() -> dict[str, int]:
    return {name: 0 for name in NODE_ORDER}


def _base(question: str | None) -> dict[str, Any]:
    return {
        "schema": SCHEMA,
        "mode": MODE,
        "source": SOURCE,
        "applied": False,
        "calls": 0,
        "question_sha256": _sha_text(question) if isinstance(question, str) else "",
        "node_counts": _empty_node_counts(),
        "simulated_receipts": 0,
        "extra_requests": 0,
    }


def _error_code(exc: BaseException) -> str:
    if isinstance(exc, (KeyError, TypeError, ValueError, AttributeError)):
        return "invalid_input"
    return "unexpected_error"


def _skipped(
    question: str | None, stage: str, reason: str, **extra: Any
) -> dict[str, Any]:
    record = _base(question)
    record.update(status="skipped", stage=stage, reason=reason)
    record.update(extra)
    return record


def failure_record(
    stage: str, exc: BaseException, *, question: str | None = None, **extra: Any
) -> dict[str, Any]:
    """Return a sanitized pipeline failure (exception text is never copied)."""

    record = _base(question)
    record.update(
        status="error",
        stage=stage,
        reason=type(exc).__name__,
        reason_code=_error_code(exc),
    )
    record.update(extra)
    return record


def simulate_decision(request: Mapping[str, Any]) -> dict[str, Any]:
    """Deterministic local stand-in for one closed-choice JEV receipt.

    The default receipt keeps the baseline.  Tests may replace this function
    (or pass explicit decisions to :func:`run_shadow`) to exercise select,
    abstain, timeout and malformed responses.  No network or model is used.
    """

    return {"action": "keep"}


def safety_record(question: str | None, safety: str) -> dict[str, Any]:
    """#23 safety termination: explicit skip without any evidence read.

    The screen node ended the graph before planning or retrieval.  This record
    keeps that terminal boundary visible and deliberately carries no
    projected answer status or evidence-derived fields.
    """

    before = _ledger_counts()
    record = _skipped(question, "safety", "safety_screen", safety=safety)
    record["ledger"] = _ledger_view(before, _ledger_counts())
    return record


# ---------------------------------------------------------------------------
# Qualification -> #11 review input
# ---------------------------------------------------------------------------


def _verdict_reasons(verdict: Mapping[str, Any]) -> set[str]:
    reasons = {str(item) for item in verdict.get("seen_reasons") or ()}
    reason = verdict.get("reason")
    if reason is not None:
        reasons.add(str(reason))
    return reasons


def _candidate_and_meta(
    verdict: Mapping[str, Any], evidence: Mapping[str, Any]
) -> tuple[dict[str, Any], dict[str, Any]]:
    candidate_id = str(verdict.get("candidate_id"))
    info = evidence.get(candidate_id)
    info = info if isinstance(info, Mapping) else {}
    reasons = _verdict_reasons(verdict)
    flags = {
        _HARD_LIMIT_BY_REASON[reason]
        for reason in reasons
        if reason in _HARD_LIMIT_BY_REASON
    }
    hard = bool(verdict.get("hard"))
    qualification_role = str(
        verdict.get("role")
        or ("direct" if verdict.get("conclusion") == "eligible" else "background")
    )
    if qualification_role not in _ROLES:
        qualification_role = "background"
    # Only a soft semantic_uncertain verdict is reviewable.  #11 can present
    # such a candidate in the closed choice only by giving it a provisional
    # direct role; the role is restored below unless a select really chose it.
    reviewable = bool(verdict.get("reviewable")) and not hard
    candidate = {
        "id": candidate_id,
        "revision": verdict.get("revision") or info.get("revision"),
        "summary": str(info.get("summary") or ""),
        "entities": [str(entity) for entity in (info.get("entities") or ())],
        "role": "direct" if reviewable else qualification_role,
        "reviewable": bool(reviewable),
        "published": "unpublished" not in flags,
        "hard_limits": sorted(flags),
    }
    meta = {
        "candidate_id": candidate_id,
        "qualification_role": qualification_role,
        "reviewable": bool(reviewable),
        "hard": hard,
        "reason": verdict.get("reason"),
        "provisional": bool(reviewable),
    }
    return candidate, meta


def _legacy_candidates(
    view: Mapping[str, Any],
    trace: Mapping[str, Any],
    claims: list[dict[str, Any]],
    evidence: Mapping[str, Any],
) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    """Conservative #11 candidates for a qualification `skipped` record.

    The order comes from the contract candidate_ids (the legacy view derives
    the same order for old rows), then claim citations.  Only the ids already
    cited by the real answer become direct; contract support_paths stay support
    and the rest is background.  No soft reviewable verdict is invented because
    #19 did not evaluate this plan.
    """

    filter_rows = (trace.get("filter") or {}).get("candidates") or ()
    order: list[str] = []
    seen: set[str] = set()
    filter_by_id: dict[str, Mapping[str, Any]] = {}

    def remember(value: Any) -> None:
        if value is None:
            return
        candidate_id = str(value)
        if candidate_id not in seen:
            seen.add(candidate_id)
            order.append(candidate_id)

    for row in filter_rows:
        if isinstance(row, Mapping) and row.get("id") is not None:
            filter_by_id[str(row["id"])] = row
    for candidate_id in view.get("candidate_ids") or ():
        remember(candidate_id)
    for claim in claims:
        for candidate_id in claim.get("citations") or ():
            remember(candidate_id)

    cited = {
        str(candidate_id)
        for claim in claims
        for candidate_id in (claim.get("citations") or ())
    }
    supports = {
        str(edge.get("support"))
        for edge in view.get("support_paths") or ()
        if isinstance(edge, Mapping) and edge.get("support") is not None
    }

    candidates: list[dict[str, Any]] = []
    meta: list[dict[str, Any]] = []
    for candidate_id in order:
        info = evidence.get(candidate_id)
        info = info if isinstance(info, Mapping) else {}
        row = filter_by_id.get(candidate_id) or {}
        role = (
            "direct"
            if candidate_id in cited
            else "support"
            if candidate_id in supports
            else "background"
        )
        candidates.append(
            {
                "id": candidate_id,
                "revision": info.get("revision") or row.get("revision"),
                "summary": str(info.get("summary") or ""),
                "entities": [
                    str(entity)
                    for entity in (info.get("entities") or row.get("entities") or ())
                ],
                "role": role,
            }
        )
        meta.append(
            {
                "candidate_id": candidate_id,
                "qualification_role": None,
                "reviewable": False,
                "hard": False,
                "reason": None,
                "provisional": False,
            }
        )
    return candidates, meta


def _support_paths(view: Mapping[str, Any]) -> list[dict[str, str]]:
    paths: list[dict[str, str]] = []
    for edge in view.get("support_paths") or ():
        if not isinstance(edge, Mapping):
            continue
        if edge.get("from") is None or edge.get("to") is None:
            continue
        row = {"from": str(edge["from"]), "to": str(edge["to"])}
        if edge.get("support") is not None:
            row["support"] = str(edge["support"])
        paths.append(row)
    return paths


def _path_requirements(
    view: Mapping[str, Any], paths: list[dict[str, str]]
) -> tuple[list[list[str]], bool]:
    if view.get("chain_complete") is False:
        return [], True
    if view.get("chain") and paths:
        return [[edge["from"], edge["to"]] for edge in paths], False
    return [], False


def _depends_on(
    index: int,
    sid: str,
    structure: Mapping[str, Any],
    view: Mapping[str, Any],
    all_ids: list[str],
) -> list[str]:
    dependencies: list[str] = []
    antecedent = structure.get("antecedent")
    if (
        isinstance(antecedent, int)
        and not isinstance(antecedent, bool)
        and 0 <= antecedent < index
    ):
        dependencies.append(str(antecedent + 1))
    raw = view.get("depends_on")
    values = (
        list(raw)
        if isinstance(raw, (list, tuple, set))
        else [raw]
        if raw is not None
        else []
    )
    for value in values:
        candidate = str(value)
        if candidate in all_ids and candidate != sid:
            dependencies.append(candidate)
    return list(dict.fromkeys(dependencies))


def _excluded_entities(
    view: Mapping[str, Any], structure: Mapping[str, Any]
) -> list[str]:
    excluded: list[str] = [
        str(value) for value in view.get("excluded_entities") or () if value is not None
    ]
    excluded.extend(
        str(mention["entity_id"])
        for mention in structure.get("mentions") or ()
        if isinstance(mention, Mapping)
        and mention.get("role") == "excluded"
        and mention.get("entity_id") is not None
    )
    for qualifier in structure.get("qualifiers") or ():
        if not isinstance(qualifier, Mapping):
            continue
        if qualifier.get("kind") not in {"exclusion", "excluded", "negation"}:
            continue
        # Mixed qualifiers include attribute-only IDs. Mentions above
        # distinguish the whole entities from their excluded attributes.
        if qualifier.get("exclusion_scope") in {"attribute", "mixed"}:
            continue
        for value in qualifier.get("entity_ids") or ():
            excluded.append(str(value))
    return list(dict.fromkeys(excluded))


def _targets(
    structure: Mapping[str, Any], diff: Mapping[str, Any]
) -> list[str]:
    targets = diff.get("validated")
    if not targets:
        targets = structure.get("targets")
    return [str(target) for target in (targets or ())]


def _plan_reference_failed(diff: Mapping[str, Any]) -> bool:
    for override in diff.get("overrides") or ():
        if not isinstance(override, Mapping):
            continue
        if str(override.get("reason")) in _ANTECEDENT_REFERENCE_FAILURES:
            return True
    return False


def _non_answer_reason(view: Mapping[str, Any], status: str) -> str | None:
    if status == "answered":
        return None
    for key in ("gap", "reason"):
        value = view.get(key)
        if isinstance(value, str) and value:
            return value
    if status == "insufficient":
        return "insufficient"
    return None


def _qualification_view(qual: Mapping[str, Any] | None) -> dict[str, Any]:
    if not isinstance(qual, Mapping):
        return {"status": "missing"}
    keys = (
        "status",
        "stage",
        "reason",
        "reason_code",
        "mapping",
        "target",
        "denominator",
        "candidate_count",
        "candidate_budget",
        "constraint_count",
        "summary",
        "binding",
    )
    view = {key: qual[key] for key in keys if key in qual}
    view.setdefault("status", "unknown")
    return view


def _error_part(sid: str, reason: str, *, reason_code: str | None = None) -> dict[str, Any]:
    issue: dict[str, Any] = {"subquestion_id": sid, "reason": reason}
    if reason_code is not None:
        issue["reason_code"] = reason_code
    return {
        "id": sid,
        "question": "",
        "required": True,
        "status": "insufficient",
        "reason": reason,
        "target_entities": [],
        "excluded_entities": [],
        "required_entities": [],
        "required_paths": [],
        "paths": [],
        "candidates": [],
        "claims": [],
        "depends_on": [],
        "reference_failed": False,
        "issues": [issue],
    }


def _review_input(
    index: int,
    sid: str,
    row: Mapping[str, Any],
    structure: Mapping[str, Any],
    diff: Mapping[str, Any],
    qual: Mapping[str, Any] | None,
    evidence: Mapping[str, Any],
    all_ids: list[str],
) -> tuple[dict[str, Any], list[dict[str, Any]], dict[str, Any]]:
    """Project one real answer row plus #18/#19 inputs to one #11 part."""

    trace = row.get("trace")
    trace = trace if isinstance(trace, Mapping) else {}
    view = subquestion_result.view(row)
    has_contract = subquestion_result.get(row) is not None
    if has_contract:
        targets = [
            str(entity)
            for entity in (view.get("target_entities") or view.get("entities") or ())
        ]
    else:
        # Legacy responses may predate the shadow plan. Keep their recorded targets.
        targets = _targets(structure, diff) or list(view.get("target_entities") or ())
    paths = _support_paths(view)
    required_paths, chain_broken = _path_requirements(view, paths)
    claims = [
        {
            "text": str(claim.get("text") or ""),
            "citations": [str(value) for value in (claim.get("citations") or ())],
        }
        for claim in row.get("claims") or ()
        if isinstance(claim, Mapping)
    ]
    status = str(row.get("status") or ("answered" if claims else "insufficient"))
    reason = _non_answer_reason(view, status)
    issues: list[dict[str, Any]] = []
    if status != "answered" and reason:
        issues.append({"subquestion_id": sid, "reason": reason})
    if chain_broken:
        # The chain failed to prove a hop.  No hop pair is invented because the
        # legacy trace does not expose the missing pair.
        status = "insufficient"
        reason = "missing_hop"
        claims = []
        issues = [{"subquestion_id": sid, "reason": "missing_hop"}]

    qualification_status = (
        str(qual.get("status")) if isinstance(qual, Mapping) else "missing"
    )
    candidates: list[dict[str, Any]] = []
    meta: list[dict[str, Any]] = []
    fallback: str | None = None
    qualification_closes = False

    if qualification_status == "ok":
        if isinstance(qual, Mapping):
            for verdict in qual.get("verdicts") or ():
                if not isinstance(verdict, Mapping):
                    continue
                if verdict.get("candidate_id") is None:
                    continue
                candidate, candidate_meta = _candidate_and_meta(verdict, evidence)
                candidates.append(candidate)
                meta.append(candidate_meta)
    elif qualification_status == "skipped":
        if isinstance(qual, Mapping):
            candidates, meta = _legacy_candidates(view, trace, claims, evidence)
        fallback = "legacy_filter"
    else:
        # Missing or errored qualification means the candidate roles are not
        # known.  Never promote the legacy answer in that situation.
        qualification_closes = True
        status = "insufficient"
        reason = (
            "qualification_missing"
            if qual is None
            else "qualification_error"
            if qualification_status == "error"
            else "qualification_unavailable"
        )
        claims = []
        candidates = []
        meta = []
        issues = [{"subquestion_id": sid, "reason": reason}]

    comparison = (
        view.get("intent") == "comparison"
        if has_contract
        else structure.get("intent") == "comparison"
    )
    required_entities = targets if len(targets) > 1 or comparison else []
    part = {
        "id": sid,
        "question": str(row.get("question") or ""),
        "required": True,
        "status": status,
        "reason": reason,
        "target_entities": targets,
        "excluded_entities": _excluded_entities(view, structure),
        "required_entities": required_entities,
        "required_paths": required_paths,
        "paths": paths,
        "candidates": candidates,
        "claims": claims,
        "depends_on": _depends_on(index, sid, structure, view, all_ids),
        "reference_failed": bool(view.get("reference_failed"))
        or _plan_reference_failed(diff),
        "issues": issues,
    }
    info = {
        "qualification_status": qualification_status,
        "qualification_reason": qual.get("reason") if isinstance(qual, Mapping) else None,
        "fallback": fallback,
        "qualification_closes": qualification_closes,
        "chain_broken": chain_broken,
        "reviewable_candidates": sum(
            1 for candidate_meta in meta if candidate_meta.get("reviewable")
        ),
        "hard_candidates": sum(1 for candidate_meta in meta if candidate_meta.get("hard")),
        "candidate_count": len(candidates),
    }
    return part, meta, info


# ---------------------------------------------------------------------------
# Pipeline
# ---------------------------------------------------------------------------


def _ledger_counts() -> dict[str, int] | None:
    ledger = model_budget.current()
    if ledger is None:
        return None
    counts = ledger.counts
    return {name: int(counts.get(name, 0)) for name in ACCOUNTS}


def _ledger_view(before: dict[str, int] | None, after: dict[str, int] | None) -> dict[str, Any]:
    if before is None or after is None:
        return {"present": False, "counts_before": None, "counts_after": None, "delta": {}}
    return {
        "present": True,
        "counts_before": before,
        "counts_after": after,
        "delta": {name: after[name] - before[name] for name in ACCOUNTS},
    }


def _load_evidence() -> tuple[dict[str, Any], set[str]]:
    from . import store

    payload, active_ids = store.request_snapshot_and_active()
    return payload[2], active_ids


def _reason_counts(values: list[dict[str, Any]]) -> dict[str, int]:
    counts = Counter(str(item.get("reason") or "unknown") for item in values)
    return dict(sorted(counts.items()))


def _subquestion_view(
    index: int,
    entry: dict[str, Any],
    part: Mapping[str, Any],
    qual: Mapping[str, Any] | None,
) -> dict[str, Any]:
    review_record = part.get("review")
    review_record = review_record if isinstance(review_record, Mapping) else {}
    issues = [item for item in part.get("issues") or () if isinstance(item, Mapping)]
    candidates = part.get("candidates") or ()
    meta_by_id = {
        str(candidate_meta.get("candidate_id")): candidate_meta
        for candidate_meta in entry.get("meta") or ()
    }
    candidate_rows = []
    for candidate in candidates:
        candidate_id = str(candidate.get("id"))
        candidate_meta = meta_by_id.get(candidate_id, {})
        candidate_rows.append(
            {
                "candidate_id": candidate_id,
                "qualification_role": candidate_meta.get("qualification_role"),
                "role": candidate.get("role"),
                "reviewable": bool(candidate_meta.get("reviewable")),
                "hard": bool(candidate_meta.get("hard")),
                "reason": candidate_meta.get("reason"),
                "selected": bool(
                    review_record.get("action") == "select"
                    and str(review_record.get("selected")) == candidate_id
                ),
            }
        )
    return {
        "subquestion_id": str(part.get("id")),
        "order": index,
        "status": part.get("status"),
        "reason": part.get("reason"),
        "actual_status": entry.get("actual_status"),
        "depends_on": list(part.get("depends_on") or ()),
        "reference_failed": bool(part.get("reference_failed")),
        "target_entities": list(part.get("target_entities") or ()),
        "required_entities": list(part.get("required_entities") or ()),
        "required_path_count": len(part.get("required_paths") or ()),
        "support_paths": list(part.get("support_paths") or ()),
        "support_citations": list(part.get("support_citations") or ()),
        "direct_citations": list(part.get("direct_citations") or ()),
        "candidate_count": len(candidates),
        "candidates": candidate_rows,
        "reason_counts": _reason_counts(issues),
        "review": {
            "status": review_record.get("status"),
            "action": review_record.get("action"),
            "reason": review_record.get("reason"),
            "option_count": review_record.get("option_count"),
            "sent_to_review_count": (
                review_record["option_count"] if review_record.get("calls") else 0
            ),
            "selected": review_record.get("selected"),
            "hard_limits": list(review_record.get("hard_limits") or ()),
            "simulated": bool(entry.get("simulated")),
        },
        "qualification": {
            "status": entry["info"].get("qualification_status"),
            "reason": entry["info"].get("qualification_reason"),
            "fallback": entry["info"].get("fallback"),
            "reviewable_candidates": entry["info"].get("reviewable_candidates"),
            "hard_candidates": entry["info"].get("hard_candidates"),
            "candidate_count": entry["info"].get("candidate_count"),
            "mapping": qual.get("mapping") if isinstance(qual, Mapping) else None,
            "denominator": qual.get("denominator") if isinstance(qual, Mapping) else None,
            "summary": qual.get("summary") if isinstance(qual, Mapping) else None,
            "binding_sha256": (
                _sha_json(qual.get("binding"))
                if isinstance(qual, Mapping) and qual.get("binding") is not None
                else None
            ),
        },
        "error": entry.get("error"),
    }


def _differences(
    q: Any,
    result: Mapping[str, Any],
    agg: Mapping[str, Any],
    entries: list[dict[str, Any]],
) -> dict[str, Any]:
    parts = list(agg.get("subanswers") or ())
    actual_statuses = [str(entry.get("actual_status") or "unknown") for entry in entries]
    projected_statuses = [str(part.get("status") or "unknown") for part in parts]
    changed_ids = [
        str(part.get("id"))
        for part, actual, projected in zip(parts, actual_statuses, projected_statuses)
        if actual != projected
    ]
    actual_claims = [
        claim
        for part in (result.get("subanswers") or [result])
        if isinstance(part, Mapping)
        for claim in (part.get("claims") or ())
        if isinstance(claim, Mapping)
    ]
    actual_direct = {
        str(citation)
        for claim in actual_claims
        for citation in (claim.get("citations") or ())
    }
    issues = [item for item in agg.get("issues") or () if isinstance(item, Mapping)]
    mis_citations = [
        item for item in agg.get("mis_citations") or () if isinstance(item, Mapping)
    ]
    return {
        "actual_status": result.get("status"),
        "projected_status": agg.get("status"),
        "strict_pass": bool(agg.get("strict_pass")),
        "partial": bool(agg.get("partial")),
        "status_changed": bool(changed_ids),
        "status_changed_ids": changed_ids,
        "actual_status_counts": dict(sorted(Counter(actual_statuses).items())),
        "projected_status_counts": dict(sorted(Counter(projected_statuses).items())),
        "actual_claim_count": len(actual_claims),
        "projected_claim_count": len(agg.get("claims") or ()),
        "actual_direct_citation_count": len(actual_direct),
        "projected_direct_citation_count": int(agg.get("citation_count") or 0),
        "citation_budget": getattr(q, "limit", None),
        "mis_citation_count": int(agg.get("mis_citation_count") or 0),
        "reason_counts": _reason_counts(issues),
        "mis_citation_reason_counts": _reason_counts(mis_citations),
        "reviewable_candidates": sum(
            entry["info"].get("reviewable_candidates", 0) for entry in entries
        ),
        "hard_candidates": sum(
            entry["info"].get("hard_candidates", 0) for entry in entries
        ),
        "qualification_fallbacks": sum(
            1 for entry in entries if entry["info"].get("fallback")
        ),
        "error_count": sum(1 for entry in entries if entry.get("error")),
    }


def _safe_signature(agg: Mapping[str, Any]) -> dict[str, Any]:
    return {
        "status": agg.get("status"),
        "strict_pass": bool(agg.get("strict_pass")),
        "partial": bool(agg.get("partial")),
        "citation_count": agg.get("citation_count"),
        "citation_budget": agg.get("citation_budget"),
        "claim_count": len(agg.get("claims") or ()),
        "subanswers": [
            {
                "id": part.get("id"),
                "status": part.get("status"),
                "reason": part.get("reason"),
                "direct_citations": list(part.get("direct_citations") or ()),
            }
            for part in agg.get("subanswers") or ()
        ],
        "mis_citations": [
            str(issue.get("reason"))
            for issue in agg.get("mis_citations") or ()
            if isinstance(issue, Mapping)
        ],
    }


def _explicit_qualification(
    shadows: Sequence[Any], index: int
) -> Mapping[str, Any] | None:
    """Read one qualification record from the explicit state side channel.

    ``qualification_shadows`` is the ordered list of per-subquestion shadow
    inputs (``_shadow_inputs`` dicts from ``workflow.collect``).  A plain
    qualification record is accepted as well so callers do not need to wrap
    it.  An empty/missing entry means no qualification was produced: it is
    never replaced by a public trace projection.
    """

    if index >= len(shadows):
        return None
    entry = shadows[index]
    if not isinstance(entry, Mapping):
        return None
    nested = entry.get("qualification")
    qual = nested if isinstance(nested, Mapping) else entry
    if not isinstance(qual, Mapping) or not qual:
        return None
    if nested is None and "status" not in qual:
        return None
    return qual


def run_shadow(
    q: Any,
    result: dict[str, Any],
    *,
    plan_contract: Mapping[str, Any] | None = None,
    evidence: Mapping[str, Any] | None = None,
    active_ids: Any = None,
    decisions: Mapping[str, Any] | None = None,
    receipt: Callable[[Mapping[str, Any]], Any] | None = None,
    qualification_shadows: Sequence[Any] | None = None,
) -> dict[str, Any]:
    """Run the opt-in review/assembly shadow and return only its trace record.

    The real ``result`` is read but never mutated.  Decisions are local
    deterministic receipts: ``decisions`` maps subquestion id to a receipt
    (tests); otherwise ``receipt(request)`` is called for every reviewable
    request.  The default receipt is keep.

    ``qualification_shadows`` is the explicit per-subquestion qualification
    side channel produced by the workflow.  Only when it is omitted (direct
    legacy callers/tests) do we fall back to the old public trace key; the
    workflow always passes the list, so a trace projection can never change
    the reviewable decision.
    """

    question = getattr(q, "question", None)
    before = _ledger_counts()
    counts = _empty_node_counts()
    plan_contract = plan_contract if isinstance(plan_contract, Mapping) else {}
    if plan_contract.get("status") != "ok":
        reason = (
            "plan_shadow_missing"
            if not plan_contract
            else "plan_shadow_"
            + str(plan_contract.get("status") or "unusable")
        )
        return _skipped(
            question,
            "plan",
            reason,
            ledger=_ledger_view(before, _ledger_counts()),
        )

    subquestion_ids = [str(item) for item in plan_contract.get("subquestion_ids") or ()]
    structure_rows = list(plan_contract.get("structure") or ())
    diff_rows = list((plan_contract.get("report") or {}).get("diffs") or ())
    rows = result.get("subanswers")
    if not isinstance(rows, list) or not rows:
        rows = [result]
    if not subquestion_ids or len(subquestion_ids) != len(rows):
        return _skipped(
            question,
            "plan",
            "subquestion_count_mismatch",
            subquestion_count=len(subquestion_ids),
            result_count=len(rows),
        )

    if evidence is None or active_ids is None:
        try:
            loaded_evidence, loaded_active = _load_evidence()
        except Exception as exc:  # noqa: BLE001 - the shadow must not break an answer
            return failure_record("evidence", exc, question=question)
        evidence = loaded_evidence if evidence is None else evidence
        active_ids = loaded_active if active_ids is None else active_ids
    if not isinstance(evidence, Mapping):
        evidence = {}
    counts["plan"] = 1

    entries: list[dict[str, Any]] = []
    seen: set[str] = set()
    for index, sid in enumerate(subquestion_ids):
        counts["qualification"] += 1
        row = rows[index] if isinstance(rows[index], Mapping) else {}
        actual_status = str(row.get("status") or "insufficient")
        structure = structure_rows[index] if index < len(structure_rows) else {}
        structure = structure if isinstance(structure, Mapping) else {}
        diff = diff_rows[index] if index < len(diff_rows) else {}
        diff = diff if isinstance(diff, Mapping) else {}
        if qualification_shadows is None:
            trace = row.get("trace")
            trace = trace if isinstance(trace, Mapping) else {}
            qual = trace.get("qualification_shadow")
            qual = qual if isinstance(qual, Mapping) else None
        else:
            qual = _explicit_qualification(qualification_shadows, index)
        entry: dict[str, Any] = {
            "sid": sid,
            "index": index,
            "actual_status": actual_status,
            "qual": qual,
            "meta": [],
            "info": {
                "qualification_status": (
                    str(qual.get("status")) if isinstance(qual, Mapping) else "missing"
                ),
                "qualification_reason": (
                    qual.get("reason") if isinstance(qual, Mapping) else None
                ),
                "fallback": None,
                "reviewable_candidates": 0,
                "hard_candidates": 0,
                "candidate_count": 0,
            },
            "error": None,
            "simulated": False,
        }
        try:
            part, meta, info = _review_input(
                index, sid, row, structure, diff, qual, evidence, subquestion_ids
            )
            entry["part"] = part
            entry["meta"] = meta
            entry["info"] = info
        except Exception as exc:  # noqa: BLE001 - isolate one subquestion
            entry["error"] = {
                "stage": "qualification",
                "reason": type(exc).__name__,
                "reason_code": _error_code(exc),
            }
            entry["part"] = _error_part(sid, "shadow_subquestion_error")
        if sid in seen:
            return _skipped(question, "plan", "duplicate_subquestion_id")
        seen.add(sid)
        entries.append(entry)

    universe: set[str] = set()
    for entry in entries:
        universe.update(str(candidate.get("id")) for candidate in entry["part"].get("candidates") or ())
    receipt = receipt or simulate_decision
    simulated_receipts = 0

    for entry in entries:
        counts["review"] += 1
        if entry["error"]:
            continue
        part = entry["part"]
        sid = entry["sid"]
        own = {
            str(candidate.get("id")) for candidate in part.get("candidates") or ()
        }
        try:
            request = review.build_request(part, active_ids=active_ids)
            decision = None
            if request is not None and not entry["info"].get("chain_broken"):
                if decisions is not None and sid in decisions:
                    decision = decisions[sid]
                else:
                    decision = receipt(request)
                if decision is not None:
                    simulated_receipts += 1
                    entry["simulated"] = True
            reviewed = review.review_subquestion(
                part,
                decision,
                enabled=True,
                active_ids=active_ids,
                foreign_candidate_ids=universe - own,
            )
            review_record = reviewed.get("review") or {}
            selected = (
                str(review_record.get("selected"))
                if review_record.get("action") == "select"
                and review_record.get("selected") is not None
                else None
            )
            for candidate in reviewed.get("candidates") or ():
                candidate_id = str(candidate.get("id"))
                candidate_meta = next(
                    (
                        item
                        for item in entry["meta"]
                        if str(item.get("candidate_id")) == candidate_id
                    ),
                    None,
                )
                if (
                    candidate_meta
                    and candidate_meta.get("provisional")
                    and candidate_id != selected
                ):
                    candidate["role"] = candidate_meta.get("qualification_role") or "background"
            entry["part"] = reviewed
        except Exception as exc:  # noqa: BLE001 - isolate one subquestion
            entry["error"] = {
                "stage": "review",
                "reason": type(exc).__name__,
                "reason_code": _error_code(exc),
            }
            entry["part"] = _error_part(sid, "shadow_subquestion_error")
            entry["simulated"] = False

    try:
        agg = review.aggregate(
            [entry["part"] for entry in entries],
            citation_budget=getattr(q, "limit", None),
            enabled=True,
            active_ids=active_ids,
        )
    except Exception as exc:  # noqa: BLE001
        return failure_record(
            "assemble", exc, question=question, node_counts=counts
        )
    counts["assemble"] = 1

    subquestions: list[dict[str, Any]] = []
    for entry, part in zip(entries, agg.get("subanswers") or ()):
        counts["citation_check"] += 1
        subquestions.append(
            _subquestion_view(entry["index"], entry, part, entry.get("qual"))
        )

    after = _ledger_counts()
    ledger_view = _ledger_view(before, after)
    record = _base(question)
    record["node_counts"] = counts
    record["simulated_receipts"] = simulated_receipts
    record.update(
        status="ok",
        denominator=len(subquestion_ids),
        subquestion_ids=subquestion_ids,
        actual_status=result.get("status"),
        projected_status=agg.get("status"),
        strict_pass=bool(agg.get("strict_pass")),
        partial=bool(agg.get("partial")),
        citation_budget=getattr(q, "limit", None),
        coverage=agg.get("coverage"),
        subquestions=subquestions,
        summary={
            "sent_to_review_count": sum(
                item["review"]["sent_to_review_count"] for item in subquestions
            ),
        },
        differences=_differences(q, result, agg, entries),
        reviewable_requests=sum(
            1 for item in subquestions if (item.get("review") or {}).get("option_count")
        ),
        terminal_signature=_safe_signature(agg),
        terminal_signature_sha256=_sha_json(review.terminal_signature(agg)),
        ledger=ledger_view,
    )
    return record


__all__ = [
    "ENV",
    "MODE",
    "SCHEMA",
    "SOURCE",
    "NODE_ORDER",
    "shadow_enabled",
    "simulate_decision",
    "failure_record",
    "safety_record",
    "run_shadow",
]
