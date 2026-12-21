"""Explicit business contract v1 for one subquestion result (issue #28).

Business decisions must not depend on the diagnostic ``trace`` dictionary:
trace entries may be trimmed, redacted or disabled without changing formal
status, claims, citations, subquestion inheritance or history snapshots.

Contract v1 fields
------------------
==================  =========================================================
field               meaning
==================  =========================================================
``version``         always ``1`` for this contract revision
``status``          formal subquestion status (answered/insufficient/...)
``selected``        retrieval route label used for history display
``context_sources`` direct citation IDs this subquestion depends on
``chain_endpoint``  terminal entity of a proven ordered chain, else ``None``
``source_revisions`` cited passage ID -> published revision ID projection
``entities``        resolved entity IDs for inheritance/history
``intent``          retrieval intent used by dependency inheritance
``chain_complete``  whether an ordered source chain was fully proven
``paths``           support path records confirmed by retrieval
``target_entities`` explicit/planned target entities for the subquestion
``depends_on``      earlier subquestion identifiers used for dependency
==================  =========================================================

Producers
---------
``app.qa._answer_one`` / ``app.qa._gap`` create the initial contract, including
``status``, ``selected``, ``chain_endpoint``, ``source_revisions``,
``entities``, ``intent``, ``chain_complete`` and ``paths``.
``app.workflow`` (serial ``collect`` and parallel ``batch``) merges the plan
targets, dependencies and ``context_sources`` into it. ``app.qa.assemble``
updates ``status``/``paths``/``context_sources`` after settlement.

Consumers
---------
``app.qa.assemble`` checks citation dependencies and source revisions through
``view``/``revision_map``; ``app.workflow`` inherits previous entities and
path endpoints through ``view``; ``app.entity_roles.follow`` reads prior
entities; ``app.personal.save`` reads history entities/route from ``view``;
``app.plan_adapter`` reads shadow actual/target entities; ``app.lingshu`` reads
``chain_complete``; ``app.retrieval`` reads plan context sources.

Missing policy
--------------
* A part with a mapping ``contract`` whose ``version`` is ``1`` is
  authoritative: missing keys take the empty defaults from :func:`blank` and
  ``trace`` is never consulted for business fields.
* A part without a contract (or with any other version) falls back to
  :func:`legacy`, which projects the old ``trace`` fields.  This keeps old
  stored/exported fixtures readable.
* ``revision_map`` falls back to citation cards when a legacy part has no
  contract; a v1 contract's ``source_revisions`` mapping is authoritative.
"""

from __future__ import annotations

from collections.abc import Mapping

VERSION = 1

FIELDS = (
    "version",
    "status",
    "selected",
    "context_sources",
    "chain_endpoint",
    "source_revisions",
    "entities",
    "intent",
    "chain_complete",
    "paths",
    "target_entities",
    "depends_on",
)


def _strings(value):
    if value is None:
        return []
    if isinstance(value, (str, bytes)):
        if isinstance(value, str) and value:
            return [value]
        return []
    try:
        values = list(value)
    except TypeError:
        # A scalar such as an integer predecessor ID becomes one item.
        return [str(value)]
    return [str(item) for item in values if item is not None]


def _optional_str(value):
    if value is None:
        return None
    text = str(value)
    return text if text else None


def _revisions(value):
    if not isinstance(value, Mapping):
        return {}
    return {
        str(key): str(revision)
        for key, revision in value.items()
        if key is not None and revision is not None
    }


def _paths(value):
    if not isinstance(value, (list, tuple)):
        return []
    result = []
    for row in value:
        if isinstance(row, Mapping):
            result.append(dict(row))
    return result


def blank(**fields):
    """Return a complete, normalised contract v1 mapping."""

    return {
        "version": VERSION,
        "status": str(fields.get("status") or "insufficient"),
        "selected": _optional_str(fields.get("selected")),
        "context_sources": _strings(fields.get("context_sources")),
        "chain_endpoint": _optional_str(fields.get("chain_endpoint")),
        "source_revisions": _revisions(fields.get("source_revisions")),
        "entities": _strings(fields.get("entities")),
        "intent": _optional_str(fields.get("intent")),
        "chain_complete": bool(fields.get("chain_complete", False)),
        "paths": _paths(fields.get("paths")),
        "target_entities": _strings(fields.get("target_entities")),
        "depends_on": _strings(fields.get("depends_on")),
    }


def _as_contract(value):
    """Return a v1 contract mapping when *value* is one (or contains one)."""

    if not isinstance(value, Mapping):
        return None
    contract = value.get("contract")
    if isinstance(contract, Mapping) and contract.get("version") == VERSION:
        return contract
    if value.get("version") == VERSION:
        return value
    return None


def get(part):
    """Return the explicit v1 contract of *part*, or ``None`` if absent."""

    return _as_contract(part)


def revisions_from_cards(cards):
    """Project public citation cards to a ``source_revisions`` mapping."""

    result = {}
    if not isinstance(cards, (list, tuple)):
        return result
    for card in cards:
        if not isinstance(card, Mapping):
            continue
        piece_id = card.get("id")
        revision = card.get("revision")
        if piece_id is not None and revision is not None:
            result[str(piece_id)] = str(revision)
    return result


def legacy(part):
    """Build a contract view for an old result that only has diagnostic trace."""

    if not isinstance(part, Mapping):
        return blank()
    trace = part.get("trace")
    if not isinstance(trace, Mapping):
        trace = {}
    chain = trace.get("chain")
    chain_complete = bool(
        isinstance(chain, Mapping) and chain.get("complete")
    )
    revisions = revisions_from_cards(part.get("citations"))
    return blank(
        status=part.get("status"),
        selected=trace.get("selected"),
        context_sources=trace.get("context_sources"),
        chain_endpoint=trace.get("chain_endpoint"),
        source_revisions=revisions,
        entities=trace.get("entities"),
        intent=trace.get("intent"),
        chain_complete=chain_complete,
        paths=trace.get("paths"),
        target_entities=trace.get("target_entities"),
        depends_on=trace.get("depends_on"),
    )


def view(part):
    """Return the authoritative business view of a result or subanswer.

    A valid v1 ``contract`` is normalised and used exclusively; any other input
    is projected from the legacy trace fields through :func:`legacy`.
    """

    contract = get(part)
    if contract is not None:
        return blank(**contract)
    return legacy(part)


def ensure(part, **fields):
    """Ensure *part* carries a v1 contract, merge *fields* and return it."""

    if not isinstance(part, dict):
        raise TypeError("subquestion result must be a dict")
    contract = get(part)
    base = blank(**contract) if contract is not None else legacy(part)
    for key, value in fields.items():
        if key == "version":
            continue
        base[key] = value
    part["contract"] = blank(**base)
    return part["contract"]


def revision_map(part, *, cards=None):
    """Return passage ID -> source revision for a result or subanswer.

    For a v1 contract the explicit ``source_revisions`` mapping is
    authoritative.  Legacy inputs (or a missing mapping) fall back to the
    part's citation cards / supplied ``cards`` mapping.
    """

    contract = get(part)
    if contract is not None and isinstance(
        contract.get("source_revisions"), Mapping
    ):
        return _revisions(contract.get("source_revisions"))
    source = cards
    if source is None and isinstance(part, Mapping):
        source = part.get("citations")
    if isinstance(source, Mapping):
        return {
            str(key): str(card.get("revision"))
            for key, card in source.items()
            if key is not None
            and isinstance(card, Mapping)
            and card.get("revision") is not None
        }
    return revisions_from_cards(source)


def plan_context_sources(plan):
    """Read context sources from an internal plan mapping safely."""

    if not isinstance(plan, Mapping):
        return []
    return _strings(plan.get("context_sources"))