"""Internal business contract for one subquestion result.

The public ``trace`` on an answer is a diagnostic projection.  Business
decisions that used to read trace fields -- assembly eligibility, follow-up
planning, history projection and the opt-in shadow review -- read this
contract instead.  A contract is a JSON-safe dictionary attached to each
subanswer under ``contract`` (single-subquestion results carry the same key).

Only the metadata needed for those decisions lives here.  ``status``,
``answer``, ``claims`` and ``citations`` remain the canonical content fields
on the subanswer itself for wire compatibility.
"""

from __future__ import annotations

from typing import Any, Mapping

CONTRACT_KEY = "contract"
VERSION = 1


def blank(status: str | None = None) -> dict[str, Any]:
    """Return a complete v1 contract with normalized empty collections."""

    return {
        "version": VERSION,
        "id": None,
        "question": None,
        "status": status,
        "intent": None,
        "entities": [],
        "target_entities": [],
        "excluded_entities": [],
        "depends_on": [],
        "reference": None,
        "reference_failed": False,
        "context_sources": [],
        "chain_endpoint": None,
        "source_revisions": {},
        "citation_ids": [],
        "support_paths": [],
        "candidate_ids": [],
        "chain": False,
        "chain_complete": None,
        "route_provider": None,
        "route_backup": None,
        "review_decision": None,
        "fallback": False,
        "gap": None,
        "selected": None,
    }


def get(part: Mapping[str, Any]) -> dict[str, Any] | None:
    """Return the attached v1 contract, or None for legacy inputs."""

    if not isinstance(part, Mapping):
        return None
    contract = part.get(CONTRACT_KEY)
    if isinstance(contract, dict) and contract.get("version") == VERSION:
        return contract
    return None


def _ids(value: Any) -> list[str]:
    if value is None:
        return []
    if isinstance(value, (list, tuple, set)):
        return [str(item) for item in value if item is not None]
    return [str(value)]


def _depends(value: Any) -> list[int]:
    result: list[int] = []
    for item in _ids(value):
        try:
            result.append(int(item))
        except (TypeError, ValueError):
            continue
    return result


def _candidate_ids_from_trace(trace: Mapping[str, Any]) -> list[str]:
    order: list[str] = []
    seen: set[str] = set()

    def remember(value: Any) -> None:
        if value is None:
            return
        key = str(value)
        if key not in seen:
            seen.add(key)
            order.append(key)

    for row in (trace.get("filter") or {}).get("candidates") or ():
        if isinstance(row, Mapping):
            remember(row.get("id"))
    for candidate_id in trace.get("selected_ids") or ():
        remember(candidate_id)
    for edge in trace.get("paths") or ():
        if isinstance(edge, Mapping):
            remember(edge.get("support"))
    return order


def candidate_ids(trace: Mapping[str, Any]) -> list[str]:
    """Public compatibility projection of the old candidate ordering."""

    return _candidate_ids_from_trace(trace)


def route_fields(trace: Mapping[str, Any]) -> dict[str, Any]:
    """Freeze the route and proof decisions before diagnostic redaction."""
    decision = trace.get("decision") or {}
    chain = trace.get("chain")
    review = trace.get("review") or {}
    return {
        "chain": bool(chain),
        "chain_complete": (
            chain.get("complete")
            if isinstance(chain, Mapping)
            else None
        ),
        "route_provider": decision.get("provider") if isinstance(decision, Mapping) else None,
        "route_backup": decision.get("backup") if isinstance(decision, Mapping) else None,
        "review_decision": review.get("decision") if isinstance(review, Mapping) else None,
        "fallback": bool(trace.get("fallback")),
    }


def legacy(part: Mapping[str, Any]) -> dict[str, Any]:
    """Build the compatibility view from the old public trace fields.

    New workflow code always writes an explicit contract.  This adapter exists
    only for saved responses, hand-built test fixtures and older callers.
    """

    trace = part.get("trace") if isinstance(part, Mapping) else None
    trace = trace if isinstance(trace, Mapping) else {}
    claims = part.get("claims") if isinstance(part, Mapping) else None
    claims = claims if isinstance(claims, list) else []
    citations = part.get("citations") if isinstance(part, Mapping) else None
    citations = citations if isinstance(citations, list) else []
    contract = blank(part.get("status") if isinstance(part, Mapping) else None)
    contract.update(
        id=part.get("id") if isinstance(part, Mapping) else None,
        question=part.get("question") if isinstance(part, Mapping) else None,
        intent=trace.get("intent"),
        entities=_ids(trace.get("entities")),
        target_entities=_ids(trace.get("target_entities") or trace.get("entities")),
        depends_on=_depends(trace.get("depends_on")),
        reference=trace.get("reference"),
        reference_failed=bool(trace.get("reference_failed")),
        context_sources=_ids(trace.get("context_sources")),
        chain_endpoint=trace.get("chain_endpoint"),
        source_revisions={
            str(card["id"]): card.get("revision")
            for card in citations
            if isinstance(card, Mapping) and card.get("id") is not None
        },
        citation_ids=sorted(
            {str(pid) for claim in claims if isinstance(claim, Mapping)
             for pid in claim.get("citations") or ()}
        ),
        support_paths=[dict(edge) for edge in trace.get("paths") or () if isinstance(edge, Mapping)],
        candidate_ids=_candidate_ids_from_trace(trace),
        **route_fields(trace),
        excluded_entities=_ids(
            [
                mention.get("entity_id")
                for mention in (trace.get("roles") or ())
                if isinstance(mention, Mapping)
                and mention.get("role") == "excluded"
                and mention.get("entity_id") is not None
            ]
        ),
        gap=trace.get("gap"),
        selected=trace.get("selected"),
    )
    return contract


def view(part: Mapping[str, Any]) -> dict[str, Any]:
    """Contract first; legacy trace derivation only when no contract exists."""

    contract = get(part)
    if contract is not None:
        return contract
    return legacy(part)


def ensure(part: Mapping[str, Any]) -> dict[str, Any]:
    """Return the contract attached to a mutable subanswer, attaching one if needed."""

    contract = get(part)
    if contract is not None:
        return contract
    contract = legacy(part)
    try:
        part[CONTRACT_KEY] = contract  # type: ignore[index]
    except TypeError:
        pass
    return contract


def revision_map(cards: Any) -> dict[str, str | None]:
    """Map passage id to the revision it was cited from."""

    result: dict[str, str | None] = {}
    for card in cards or ():
        if isinstance(card, Mapping) and card.get("id") is not None:
            result[str(card["id"])] = card.get("revision")
    return result