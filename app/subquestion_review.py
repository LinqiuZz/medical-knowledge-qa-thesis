"""Opt-in, isolated subquestion-level evidence review (GitHub issue #11).

Nothing in this module is imported by the default answer path.  It operates on
plain, JSON-like records, optionally applies one closed-choice JEV decision to
one subquestion, and aggregates independently verified subquestion states.

Record contract (keys are optional unless stated):

* subquestion: ``id`` (required), ``question``, ``required`` (default True),
  ``depends_on``, ``target_entities``, ``excluded_entities``,
  ``required_entities``, ``required_paths``, ordered ``candidates`` and
  ``claims``, ``paths``, ``status``, ``reason``.
* candidate: ``id``, ``summary``, ``entities``, ``revision``,
  ``published``, ``role`` (``direct`` | ``support`` | ``background``),
  ``semantic_conflict`` (or ``needs_review`` / ``reviewable``), and
  ``hard_limits`` or the explicit ``published=False`` /
  ``subject_conflict=True`` / ``excluded=True`` / ``numeric_conflict=True``
  / ``numeric_insufficient=True`` flags.  A candidate whose primary entity is outside ``target_entities`` is
  also a subject conflict.
* claim: ``text`` and ``citations`` (candidate ids).  Only candidates with
  role ``direct`` may be cited as an assertion's direct evidence.

The hard limits are measured here and can never be overridden by a JEV
``select``: unpublished, subject_conflict, excluded, numeric_conflict and
numeric_insufficient. Numeric comparison goes through the shared structured
semantics module (app.numeric_semantics): a bare/physical unit mismatch or an
unrecognised unit is a hard insufficient result, never a semantic-review item.
``paths`` are edges shaped like ``{"from", "to", "support"}`` where
``support`` is a candidate id; ``required_paths`` lists node sequences that
must have a complete, published support chain.  Support and background
evidence are recorded separately from direct citations.

A valid ``select`` never authors a medical conclusion: the selected
candidate's own ``claim_text`` (or ``summary``) becomes the sole claim and
is then verified like a baseline claim.  ``keep`` and every rejected
decision leave the baseline state untouched; ``abstain`` sets it to
insufficient with reason ``review_abstain``.  Audit fields are under
``review``; verified direct evidence is ``claims`` + ``direct_citations``.
"""

from __future__ import annotations

import copy
from collections.abc import Mapping
from typing import Any

from .numeric_semantics import (
    Outcome as _NumericOutcome,
    check_claim_text as _check_numeric_claim,
)

ACTIONS = frozenset({"keep", "select", "abstain"})
HARD_LIMITS = (
    "unpublished",
    "subject_conflict",
    "excluded",
    "numeric_conflict",
    "direction_conflict",
    "negation_conflict",
    "qualifier_conflict",
    "ambiguous_relation",
    "cross_sentence",


    "numeric_insufficient",
)
DEFAULT_MAX_OPTIONS = 4
DEFAULT_CITATION_BUDGET = 4

_MIS_CITATION_REASONS = frozenset(
    {
        "cross_subquestion_citation",
        "unknown_citation",
        "support_only",
        "background_only",
        "non_direct_citation",
        "missing_citation",
        "numeric_conflict",
        "numeric_insufficient",
        "unpublished",
        "subject_conflict",
        "excluded",
        "direction_conflict",
        "negation_conflict",
        "qualifier_conflict",
        "ambiguous_relation",
        "cross_sentence",
    }
)


def _ids(value: Any) -> tuple[str, ...]:
    if value is None:
        return ()
    if isinstance(value, str):
        return (value,)
    return tuple(str(item) for item in value)


def _entities(value: Any) -> tuple[str, ...]:
    return _ids(value)


def _numeric_subjects(
    part: Mapping[str, Any] | None,
    candidates: Any = (),
) -> tuple[str, ...]:
    """Surface names that may anchor subject binding for numeric mentions."""

    values: list[str] = []
    if part is not None:
        for key in ("target_entities", "required_entities"):
            values.extend(_entities(part.get(key) or ()))
    for candidate in candidates or ():
        values.extend(_entities(candidate.get("entities")))
        if candidate.get("subject") is not None:
            values.append(str(candidate.get("subject")))
    return tuple(dict.fromkeys(value for value in values if value))


def _role(candidate: Mapping[str, Any]) -> str:
    return str(candidate.get("role") or "direct")


def _candidate_index(candidates: Any) -> dict[str, Mapping[str, Any]]:
    """Map candidate ids after rejecting missing or duplicate ownership.

    Different select/verify paths used to pick opposite twins (first vs last)
    for the same id, or coerce missing ids to ``"None"``/``""``.  Every
    candidate must carry a unique, non-empty id for a pool, a summary or a
    verified citation to be meaningful.
    """

    by_id: dict[str, Mapping[str, Any]] = {}
    for candidate in candidates or []:
        raw = candidate.get("id") if isinstance(candidate, Mapping) else None
        if raw is None or not str(raw).strip():
            raise ValueError("candidate id is required")
        cid = str(raw)
        if cid in by_id:
            raise ValueError(f"duplicate candidate id: {cid}")
        by_id[cid] = candidate
    return by_id


def _normalise(subquestion: Mapping[str, Any]) -> dict[str, Any]:
    part = copy.deepcopy(dict(subquestion))
    raw_sid = part.get("id")
    if raw_sid is None or not str(raw_sid).strip():
        raise ValueError("subquestion id is required")
    part["id"] = str(raw_sid)
    part.setdefault("question", "")
    part.setdefault("required", True)
    part["depends_on"] = list(_ids(part.get("depends_on")))
    part.setdefault("candidates", [])
    _candidate_index(part.get("candidates") or [])
    part.setdefault("claims", [])
    part.setdefault("paths", [])
    part.setdefault("required_entities", [])
    part.setdefault("required_paths", [])
    if "required_paths" not in subquestion and part.get("required_path"):
        part["required_paths"] = [list(_ids(part["required_path"]))]
    if "status" not in part:
        part["status"] = "answered" if part.get("claims") else "insufficient"
    part.setdefault("reason", None)
    return part


def _own_candidate_ids(part: Mapping[str, Any]) -> set[str]:
    return {
        str(candidate["id"])
        for candidate in part.get("candidates") or []
        if candidate.get("id") is not None
    }


def _candidate_universe(parts: Any) -> set[str]:
    universe: set[str] = set()
    for part in parts:
        universe |= _own_candidate_ids(part)
    return universe


def hard_limit_reasons(
    candidate: Mapping[str, Any],
    *,
    subquestion: Mapping[str, Any] | None = None,
    active_ids: Any = None,
    claim_text: str | None = None,
) -> tuple[str, ...]:
    """Return the hard limits of one candidate in a stable order.

    ``active_ids`` is the set of currently published revision ids (the same
    value as ``store.active_ids``).  When provided, a candidate with no
    explicit revision (it cannot be matched to a published revision) or a
    revision not in the set is unpublished.  ``claim_text`` adds the numeric
    check for the claim that would cite this candidate.
    """

    found: set[str] = set()
    declared = candidate.get("hard_limits") or ()
    if isinstance(declared, str):
        declared = (declared,)
    found.update(name for name in declared if name in HARD_LIMITS)

    if candidate.get("published") is False:
        found.add("unpublished")
    if active_ids is not None:
        revision = candidate.get("revision")
        if (
            revision is None
            or not str(revision).strip()
            or str(revision) not in {str(v) for v in active_ids}
        ):
            found.add("unpublished")

    entities = _entities(candidate.get("entities"))
    if candidate.get("subject_conflict") is True:
        found.add("subject_conflict")
    elif subquestion is not None:
        targets = set(_entities(subquestion.get("target_entities") or ()))
        subject = candidate.get("subject")
        if targets and subject is not None and str(subject) not in targets:
            found.add("subject_conflict")
        elif targets and entities and entities[0] not in targets:
            found.add("subject_conflict")

    if candidate.get("excluded") is True:
        found.add("excluded")
    elif subquestion is not None:
        excluded = set(_entities(subquestion.get("excluded_entities") or ()))
        if excluded and excluded.intersection(entities):
            found.add("excluded")

    if candidate.get("numeric_conflict") is True:
        found.add("numeric_conflict")
    if candidate.get("numeric_insufficient") is True:
        found.add("numeric_insufficient")
    if claim_text is not None:
        subjects = _numeric_subjects(subquestion, (candidate,))
        check = _check_numeric_claim(
            claim_text,
            [candidate.get("summary") or ""],
            subjects=subjects,
        )
        if check.mismatches:
            if check.outcome is _NumericOutcome.CONFLICT:
                found.add("numeric_conflict")
            else:
                found.add("numeric_insufficient")

    return tuple(name for name in HARD_LIMITS if name in found)


def _wants_review(candidate: Mapping[str, Any]) -> bool:
    return bool(
        candidate.get("semantic_conflict")
        or candidate.get("needs_review")
        or candidate.get("reviewable")
    )


def explain_review_pool(
    subquestion: Mapping[str, Any],
    *,
    active_ids: Any = None,
    max_options: int | None = DEFAULT_MAX_OPTIONS,
) -> list[dict[str, Any]]:
    """Explain per-candidate eligibility for the closed-choice review pool.

    Preserves exact original candidate order and never mutates ``subquestion``.
    The candidates with ``in_review_pool=True`` are identical in order to
    :func:`reviewable_candidate_ids`.
    """

    if max_options is not None and (type(max_options) is not int or max_options < 0):
        raise ValueError("max_options must be a non-negative integer or None")
    indexed = _candidate_index(subquestion.get("candidates") or [])
    accepted = 0
    rows: list[dict[str, Any]] = []
    for cid, candidate in indexed.items():
        role = _role(candidate)
        wants = _wants_review(candidate)
        limits = hard_limit_reasons(
            candidate, subquestion=subquestion, active_ids=active_ids
        )
        drop_reason: str | None = None
        in_pool = False
        if limits:
            drop_reason = limits[0]
        elif role == "background":
            drop_reason = "background_only"
        elif role == "support":
            drop_reason = "support_only"
        elif role != "direct":
            drop_reason = "non_direct_role"
        elif not wants:
            drop_reason = "not_reviewable"
        elif max_options is not None and accepted >= max_options:
            drop_reason = "pool_capped"
        else:
            in_pool = True
            accepted += 1
        rows.append(
            {
                "candidate_id": cid,
                "role": role,
                "wants_review": wants,
                "hard_limits": list(limits),
                "in_review_pool": in_pool,
                "drop_reason": drop_reason,
            }
        )
    return rows


def reviewable_candidate_ids(
    subquestion: Mapping[str, Any],
    *,
    active_ids: Any = None,
    max_options: int | None = DEFAULT_MAX_OPTIONS,
) -> tuple[str, ...]:
    """Return the frozen closed-choice pool in original candidate order.

    Only direct, hard-limit-free candidates with a semantic conflict may be
    reviewed.  Candidate order is never changed and the pool is capped.
    """

    return tuple(
        row["candidate_id"]
        for row in explain_review_pool(
            subquestion, active_ids=active_ids, max_options=max_options
        )
        if row["in_review_pool"]
    )


def build_request(
    subquestion: Mapping[str, Any],
    *,
    active_ids: Any = None,
    max_options: int | None = DEFAULT_MAX_OPTIONS,
) -> dict[str, Any] | None:
    """Build the closed-choice request, or None when nothing is reviewable."""

    part = _normalise(subquestion)
    candidate_ids = reviewable_candidate_ids(
        part, active_ids=active_ids, max_options=max_options
    )
    if not candidate_ids:
        return None
    labels = {f"p{i}": cid for i, cid in enumerate(candidate_ids, 1)}
    by_id = _candidate_index(part.get("candidates") or [])
    return {
        "subquestion_id": part["id"],
        "kind": "closed_choice",
        "question": part.get("question", ""),
        "options": labels,
        "candidate_ids": list(candidate_ids),
        "candidate_summaries": {
            label: by_id[cid].get("summary", "") for label, cid in labels.items()
        },
        "allow_keep": True,
        "allow_abstain": True,
    }


def _issue(
    part: Mapping[str, Any],
    claim_index: int | None,
    citation: str | None,
    reason: str,
    **extra: Any,
) -> dict[str, Any]:
    issue: dict[str, Any] = {"subquestion_id": part.get("id"), "reason": reason}
    if claim_index is not None:
        issue["claim_index"] = claim_index
    if citation is not None:
        issue["citation"] = citation
    issue.update(extra)
    return issue


def _required_paths(part: Mapping[str, Any]) -> list[tuple[str, ...]]:
    raw = part.get("required_paths")
    if raw is None:
        raw = []
        if part.get("required_path"):
            raw = [part["required_path"]]
    paths: list[tuple[str, ...]] = []
    for item in raw or ():
        nodes = _ids(item)
        if len(nodes) >= 2:
            paths.append(nodes)
    return paths


def _path_hard_limit_reasons(
    part: Mapping[str, Any],
    candidate: Mapping[str, Any],
    active_ids: Any,
) -> tuple[str, ...]:
    """Hard limits for path support that may legitimately name intermediate entities.

    A path edge's support often describes an intermediate node rather than the
    final target, so target_entity inference would reject normal chains.  Other
    hard limits (including the subquestion's explicit exclusions) still apply.
    """

    return hard_limit_reasons(
        candidate,
        subquestion={"excluded_entities": part.get("excluded_entities") or ()},
        active_ids=active_ids,
    )


def _check_paths(
    part: dict[str, Any],
    by_id: Mapping[str, Mapping[str, Any]],
    active_ids: Any,
) -> list[dict[str, Any]]:
    """Check required support chains and record valid support evidence."""

    edges = list(part.get("paths") or [])
    required_paths = _required_paths(part)
    if not required_paths:
        supports: set[str] = set()
        valid_edges: list[Mapping[str, Any]] = []
        for edge in edges:
            support = edge.get("support")
            if support is None:
                continue
            candidate = by_id.get(str(support))
            if candidate is None or _role(candidate) == "background":
                continue
            if _path_hard_limit_reasons(part, candidate, active_ids):
                continue
            valid_edges.append(edge)
            supports.add(str(support))
        part["support_paths"] = valid_edges
        part["support_citations"] = sorted(supports)
        return []

    adjacency: dict[tuple[str, str], list[Mapping[str, Any]]] = {}
    for edge in edges:
        key = (str(edge.get("from")), str(edge.get("to")))
        adjacency.setdefault(key, []).append(edge)

    failures: list[dict[str, Any]] = []
    picked_all: list[Mapping[str, Any]] = []
    for nodes in required_paths:
        picked: list[Mapping[str, Any]] = []
        failure: dict[str, Any] | None = None
        for start, end in zip(nodes, nodes[1:]):
            options = adjacency.get((start, end), [])
            if not options:
                if adjacency.get((end, start)):
                    failure = _issue(
                        part,
                        None,
                        None,
                        "direction_conflict",
                        hop=[start, end],
                        reversed_hop=[end, start],
                    )
                else:
                    failure = _issue(part, None, None, "missing_hop", hop=[start, end])
                break
            chosen: Mapping[str, Any] | None = None
            invalid: dict[str, Any] | None = None
            for edge in options:
                support = edge.get("support")
                support_id = str(support) if support is not None else ""
                candidate = by_id.get(support_id)
                if candidate is None:
                    invalid = _issue(
                        part, None, support_id or None, "unknown_citation",
                        hop=[start, end],
                    )
                    continue
                if _role(candidate) == "background":
                    invalid = _issue(
                        part, None, support_id, "background_only", hop=[start, end]
                    )
                    continue
                limits = _path_hard_limit_reasons(part, candidate, active_ids)
                if limits:
                    invalid = _issue(
                        part, None, support_id, limits[0], hop=[start, end],
                        hard_limit=True,
                    )
                    continue
                chosen = edge
                break
            if chosen is None:
                failure = invalid or _issue(
                    part, None, None, "missing_hop", hop=[start, end]
                )
                break
            picked.append(chosen)
        if failure is not None:
            failures.append(failure)
            continue
        picked_all.extend(picked)
    if failures:
        return failures[:1]

    support_paths: list[Mapping[str, Any]] = []
    for edge in picked_all:
        if edge not in support_paths:
            support_paths.append(edge)
    part["support_paths"] = support_paths
    part["support_citations"] = sorted(
        {str(edge.get("support")) for edge in support_paths}
    )
    return []


def _verify_subquestion(
    part: dict[str, Any],
    *,
    active_ids: Any = None,
    foreign_ids: set[str] | frozenset[str] = frozenset(),
) -> list[dict[str, Any]]:
    """Verify direct claims and obligations on an already-reviewed state.

    The function mutates only the caller-owned copy and returns its issues.
    Any issue demotes the subquestion to ``insufficient`` with the first
    reason; verified claims and direct citations are cleared so they cannot
    leak into an aggregate.  A non-answered state keeps its existing issue.
    """

    by_id = _candidate_index(part.get("candidates") or [])

    part["background"] = [
        cid for cid, candidate in by_id.items() if _role(candidate) == "background"
    ]
    part["direct_citations"] = []
    part["support_citations"] = []
    part["support_paths"] = []

    if part.get("status") != "answered":
        return list(part.get("issues") or [])

    issues: list[dict[str, Any]] = []
    claims = list(part.get("claims") or [])
    if not claims:
        issues.append(_issue(part, None, None, "no_claims"))

    for index, claim in enumerate(claims):
        text = str(claim.get("text") or "")
        citations = tuple(dict.fromkeys(_ids(claim.get("citations"))))
        if not text.strip():
            issues.append(_issue(part, index, None, "empty_claim"))
        if not citations:
            issues.append(_issue(part, index, None, "missing_citation"))
            continue
        usable: list[tuple[str, Mapping[str, Any]]] = []
        for cid in citations:
            candidate = by_id.get(cid)
            if candidate is None:
                reason = (
                    "cross_subquestion_citation" if cid in foreign_ids else "unknown_citation"
                )
                issues.append(_issue(part, index, cid, reason))
                continue
            # Explicit qualification hard limits are candidate-wide and outrank
            # role labels.  Report them before support/background handling so a
            # hard-rejected candidate that the legacy answer still cites fails
            # with its real reason instead of a generic role reason.
            declared = candidate.get("hard_limits") or ()
            if isinstance(declared, str):
                declared = (declared,)
            if any(name in HARD_LIMITS for name in declared):
                for name in hard_limit_reasons(
                    candidate, subquestion=part, active_ids=active_ids
                ):
                    issues.append(_issue(part, index, cid, name, hard_limit=True))
                continue
            role = _role(candidate)
            if role == "support":
                issues.append(_issue(part, index, cid, "support_only"))
                continue
            if role == "background":
                issues.append(_issue(part, index, cid, "background_only"))
                continue
            if role != "direct":
                issues.append(_issue(part, index, cid, "non_direct_citation"))
                continue
            usable.append((cid, candidate))
            for name in hard_limit_reasons(
                candidate, subquestion=part, active_ids=active_ids
            ):
                issues.append(_issue(part, index, cid, name, hard_limit=True))
        if usable:
            numeric_check = _check_numeric_claim(
                text,
                [candidate.get("summary") or "" for _, candidate in usable],
                subjects=_numeric_subjects(
                    part, [candidate for _, candidate in usable]
                ),
            )
            if numeric_check.mismatches:
                if numeric_check.outcome is _NumericOutcome.CONFLICT:
                    numeric_reason = "numeric_conflict"
                else:
                    numeric_reason = "numeric_insufficient"
                issues.append(
                    _issue(
                        part,
                        index,
                        None,
                        numeric_reason,
                        numbers=list(numeric_check.numbers),
                        outcome=numeric_check.outcome.value,
                        codes=list(numeric_check.codes),
                    )
                )

    if issues:
        return _fail(part, issues)

    direct = sorted(
        {cid for claim in claims for cid in _ids(claim.get("citations"))}
    )
    required = _ids(part.get("required_entities"))
    if required:
        covered: set[str] = set()
        for cid in direct:
            covered.update(_entities(by_id[cid].get("entities")))
        missing_entities = [entity for entity in required if entity not in covered]
        if missing_entities:
            reason = (
                "comparison_missing_side" if len(required) > 1 else "missing_required_entity"
            )
            issues.append(
                _issue(part, None, None, reason, missing_entities=missing_entities)
            )

    if not issues:
        issues.extend(_check_paths(part, by_id, active_ids))

    if issues:
        return _fail(part, issues)

    part["reason"] = None
    part["issues"] = []
    part["direct_citations"] = direct
    return []


def _fail(
    part: dict[str, Any], issues: list[dict[str, Any]]
) -> list[dict[str, Any]]:
    part["status"] = "insufficient"
    part["reason"] = issues[0]["reason"] if issues else "insufficient"
    part["issues"] = issues
    part["claims"] = []
    part["direct_citations"] = []
    return issues


def review_subquestion(
    subquestion: Mapping[str, Any],
    decision: Mapping[str, Any] | str | None = None,
    *,
    enabled: bool = True,
    active_ids: Any = None,
    max_options: int | None = DEFAULT_MAX_OPTIONS,
    foreign_candidate_ids: Any = (),
) -> dict[str, Any]:
    """Apply one JEV keep / select / abstain decision to one subquestion.

    ``decision`` is the closed-choice response (or None when no call was made).
    A mapping with ``status=timeout`` / ``timed_out=True`` /
    ``action="timeout"`` is a timeout.  Selecting a candidate outside the
    frozen review pool is rejected and falls back to ``keep``; the attempted
    choice is preserved only in the audit record.  All state changes happen
    on a deep copy, so a fallback cannot pollute another subquestion.
    """

    part = _normalise(subquestion)
    foreign = {str(item) for item in foreign_candidate_ids or ()}
    if not enabled:
        part["review"] = {
            "enabled": False,
            "status": "disabled",
            "action": "keep",
            "calls": 0,
        }
        part["extra_requests"] = 0
        return part

    review: dict[str, Any] = {
        "enabled": True,
        "status": "skipped",
        "action": "keep",
        "calls": 0,
        "reason": None,
        "selected": None,
        "option_count": 0,
    }
    part["review"] = review
    part["extra_requests"] = 0

    def finish() -> dict[str, Any]:
        _verify_subquestion(part, active_ids=active_ids, foreign_ids=foreign)
        return part

    request = build_request(part, active_ids=active_ids, max_options=max_options)
    review["option_count"] = len(request["candidate_ids"]) if request else 0
    if request is None:
        review["reason"] = "no_reviewable_conflict"
        return finish()
    if decision is None:
        review["status"] = "not_called"
        review["reason"] = "no_decision"
        return finish()

    review["calls"] = 1
    part["extra_requests"] = 1

    timed_out = False
    if isinstance(decision, str):
        timed_out = decision.strip().lower() in {"timeout", "timed_out"}
    elif isinstance(decision, Mapping):
        timed_out = (
            decision.get("timed_out") is True
            or str(decision.get("status") or "").lower() in {"timeout", "timed_out"}
            or str(decision.get("action") or "").lower() == "timeout"
        )
    if timed_out:
        review.update(status="timeout", action="keep", reason="timeout")
        return finish()
    if not isinstance(decision, Mapping):
        review.update(status="invalid", action="keep", reason="invalid_decision")
        return finish()

    action = str(decision.get("action") or "").strip().lower()
    if action == "keep":
        review.update(status="reviewed", action="keep")
        return finish()
    if action == "abstain":
        review.update(status="reviewed", action="abstain")
        part["status"] = "insufficient"
        part["reason"] = "review_abstain"
        part["claims"] = []
        part["issues"] = [_issue(part, None, None, "review_abstain")]
        return finish()
    if action != "select":
        review.update(status="invalid", action="keep", reason="unknown_action")
        return finish()

    raw = decision.get("candidate_id")
    if raw is None:
        raw = decision.get("choice")
    if raw is None:
        raw = decision.get("label")
    if raw is None:
        review.update(status="invalid", action="keep", reason="missing_choice")
        return finish()
    raw = str(raw)
    review["requested"] = raw
    selected = request["options"].get(raw, raw)
    pool = set(request["candidate_ids"])
    by_id = _candidate_index(part.get("candidates") or [])
    if selected not in pool:
        candidate = by_id.get(selected)
        limits = (
            hard_limit_reasons(candidate, subquestion=part, active_ids=active_ids)
            if candidate is not None
            else ()
        )
        if limits:
            review.update(
                status="invalid",
                action="keep",
                reason="hard_limit",
                hard_limits=list(limits),
            )
        else:
            review.update(status="invalid", action="keep", reason="out_of_bounds")
        return finish()

    candidate = by_id[selected]
    claim_text = str(candidate.get("claim_text") or candidate.get("summary") or "")
    part["status"] = "answered"
    part["reason"] = None
    part["issues"] = []
    part["claims"] = [{"text": claim_text, "citations": [selected]}]
    review.update(status="reviewed", action="select", selected=selected)
    return finish()


def _topological_order(
    parts: list[dict[str, Any]],
) -> tuple[list[str], set[str]]:
    ids = [part["id"] for part in parts]
    known = set(ids)
    by_id = {part["id"]: part for part in parts}
    indegree = {sid: 0 for sid in ids}
    children: dict[str, list[str]] = {}
    for sid in ids:
        for dependency in _ids(by_id[sid].get("depends_on")):
            if dependency in known:
                indegree[sid] += 1
                children.setdefault(dependency, []).append(sid)
    queue = [sid for sid in ids if indegree[sid] == 0]
    order: list[str] = []
    while queue:
        sid = queue.pop(0)
        order.append(sid)
        for child in children.get(sid, []):
            indegree[child] -= 1
            if indegree[child] == 0:
                queue.append(child)
    leftovers = [sid for sid in ids if sid not in set(order)]
    return order, set(leftovers)


def _block(part: dict[str, Any], reason: str, **extra: Any) -> None:
    part["status"] = "insufficient"
    part["reason"] = reason
    part["claims"] = []
    part["direct_citations"] = []
    part["support_paths"] = []
    part["support_citations"] = []
    part["issues"] = [{"subquestion_id": part["id"], "reason": reason, **extra}]


def _coverage(parts: list[dict[str, Any]]) -> dict[str, Any]:
    required_parts = [part for part in parts if part.get("required", True)]
    gate = required_parts or parts
    return {
        "total": len(parts),
        "required_total": len(required_parts),
        "answered": sum(1 for part in parts if part.get("status") == "answered"),
        "required_answered": sum(
            1 for part in required_parts if part.get("status") == "answered"
        ),
        "complete": bool(parts) and all(part.get("status") == "answered" for part in gate),
        "items": [
            {
                "id": part["id"],
                "required": bool(part.get("required", True)),
                "status": part.get("status"),
                "reason": part.get("reason"),
                "claims": len(part.get("claims") or []),
                "direct_citations": list(part.get("direct_citations") or []),
            }
            for part in parts
        ],
    }


def _baseline_status(parts: list[dict[str, Any]]) -> str:
    answered = sum(1 for part in parts if part.get("status") == "answered")
    if parts and answered == len(parts):
        return "answered"
    if answered:
        return "partial"
    if any(part.get("status") == "clarify" for part in parts):
        return "clarify"
    return "insufficient"


def _aggregate_baseline(
    parts: list[dict[str, Any]], citation_budget: int | None
) -> dict[str, Any]:
    """Legacy pass-through: no review, dependency or verification changes."""

    claims = [claim for part in parts for claim in part.get("claims") or []]
    direct = sorted(
        {cid for claim in claims for cid in _ids(claim.get("citations"))}
    )
    status = _baseline_status(parts)
    return {
        "status": status,
        "strict_pass": status == "answered",
        "partial": status == "partial",
        "coverage": _coverage(parts),
        "mis_citations": [],
        "mis_citation_count": 0,
        "issues": [],
        "claims": copy.deepcopy(claims),
        "citations": direct,
        "subanswers": parts,
        "extra_requests": sum(int(part.get("extra_requests") or 0) for part in parts),
        "citation_budget": citation_budget,
        "citation_count": len(direct),
    }


def aggregate(
    subquestions: list[Mapping[str, Any]] | tuple[Mapping[str, Any], ...],
    *,
    citation_budget: int | None = DEFAULT_CITATION_BUDGET,
    enabled: bool = True,
    active_ids: Any = None,
) -> dict[str, Any]:
    """Strictly aggregate reviewed subquestion states.

    With ``enabled=False`` this is a pure pass-through of the legacy status
    and claims (the fixed baseline).  With the review enabled, every assertion
    is checked against its own subquestion's candidates, dependencies are
    processed in order, and distinct direct citations share one budget.  An
    over-budget or unresolved subquestion is demoted to insufficient with its
    reason, never silently marked answered.
    """

    if citation_budget is not None and (
        type(citation_budget) is not int or citation_budget < 0
    ):
        raise ValueError("citation_budget must be non-negative")
    parts = [_normalise(item) for item in subquestions]
    ids = [part["id"] for part in parts]
    if len(set(ids)) != len(ids):
        raise ValueError("duplicate subquestion id")
    if not enabled:
        return _aggregate_baseline(parts, citation_budget)

    by_id = {part["id"]: part for part in parts}
    order, leftovers = _topological_order(parts)
    universe = _candidate_universe(parts)

    all_issues: list[dict[str, Any]] = []
    used: set[str] = set()
    for sid in order:
        part = by_id[sid]
        if part.get("reference_failed"):
            _block(part, "unresolved_reference")
            all_issues.extend(part["issues"])
            continue
        dependencies = _ids(part.get("depends_on"))
        missing = [dep for dep in dependencies if dep not in by_id]
        unmet = [
            dep
            for dep in dependencies
            if dep in by_id and by_id[dep].get("status") != "answered"
        ]
        if missing or unmet:
            _block(
                part,
                "dependency_unanswered",
                missing=list(missing),
                unmet=list(unmet),
            )
            all_issues.extend(part["issues"])
            continue

        own = _own_candidate_ids(part)
        issues = _verify_subquestion(
            part, active_ids=active_ids, foreign_ids=universe - own
        )
        all_issues.extend(issues)
        if part.get("status") != "answered":
            continue
        direct = set(part.get("direct_citations") or ())
        if citation_budget is not None and len(used | direct) > citation_budget:
            budget_issue = _issue(part, None, None, "citation_budget")
            part["status"] = "insufficient"
            part["reason"] = "citation_budget"
            part["claims"] = []
            part["direct_citations"] = []
            part["issues"] = [budget_issue]
            all_issues.append(budget_issue)
            continue
        used |= direct

    for sid in leftovers:
        part = by_id[sid]
        _block(part, "dependency_cycle")
        all_issues.extend(part["issues"])

    required_parts = [part for part in parts if part.get("required", True)]
    gate = required_parts or parts
    if parts and all(part.get("status") == "answered" for part in gate):
        status = "answered"
    elif any(part.get("status") == "answered" for part in parts):
        status = "partial"
    elif any(part.get("status") == "clarify" for part in parts):
        status = "clarify"
    else:
        status = "insufficient"

    claims = [
        copy.deepcopy(claim)
        for part in parts
        if part.get("status") == "answered"
        for claim in part.get("claims") or []
    ]
    mis_citations = [
        issue for issue in all_issues if issue.get("reason") in _MIS_CITATION_REASONS
    ]
    return {
        "status": status,
        "strict_pass": status == "answered",
        "partial": status == "partial",
        "coverage": _coverage(parts),
        "mis_citations": mis_citations,
        "mis_citation_count": len(mis_citations),
        "issues": all_issues,
        "claims": claims,
        "citations": sorted(used),
        "subanswers": parts,
        "extra_requests": sum(int(part.get("extra_requests") or 0) for part in parts),
        "citation_budget": citation_budget,
        "citation_count": len(used),
    }


def review_subquestions(
    subquestions: list[Mapping[str, Any]] | tuple[Mapping[str, Any], ...],
    decisions: Mapping[str, Any] | None = None,
    *,
    enabled: bool = True,
    active_ids: Any = None,
    citation_budget: int | None = DEFAULT_CITATION_BUDGET,
    max_options: int | None = DEFAULT_MAX_OPTIONS,
) -> dict[str, Any]:
    """Convenience: apply per-id decisions, then strictly aggregate."""

    decisions = decisions or {}
    universe = _candidate_universe(subquestions)
    reviewed = []
    for subquestion in subquestions:
        reviewed.append(
            review_subquestion(
                subquestion,
                decisions.get(str(subquestion.get("id"))),
                enabled=enabled,
                active_ids=active_ids,
                max_options=max_options,
                foreign_candidate_ids=universe - _own_candidate_ids(subquestion),
            )
        )
    return aggregate(
        reviewed,
        citation_budget=citation_budget,
        enabled=enabled,
        active_ids=active_ids,
    )


def terminal_signature(result: Mapping[str, Any]) -> dict[str, Any]:
    """Stable terminal view used to compare ordinary and streaming outputs."""

    return {
        "status": result.get("status"),
        "strict_pass": bool(result.get("strict_pass")),
        "partial": bool(result.get("partial")),
        "claims": tuple(
            (claim.get("text"), tuple(claim.get("citations") or ()))
            for claim in result.get("claims") or ()
        ),
        "subanswers": tuple(
            (
                part.get("id"),
                part.get("status"),
                part.get("reason"),
                tuple(part.get("direct_citations") or ()),
            )
            for part in result.get("subanswers") or ()
        ),
        "citation_count": result.get("citation_count"),
        "citation_budget": result.get("citation_budget"),
        "extra_requests": result.get("extra_requests"),
        "mis_citations": tuple(
            issue.get("reason") for issue in result.get("mis_citations") or ()
        ),
    }
