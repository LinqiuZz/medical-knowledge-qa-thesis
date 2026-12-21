"""Conservative read-only adapter for the issue #8 shadow qualification.

The adapter never filters or reorders candidates.  It builds the snapshot
input required by :func:`app.qualification.qualify` from the same published
store projection that retrieval already loaded, and it maps a local
``QueryPlan`` to a ``Subquestion`` only when the plan has no extra constraint
that the qualification contract cannot represent.  Unsupported plans are
skipped rather than approximated.

Mapped plans are the structured ``direct`` / ``property_match`` plans and
bare single-target definition lookups (one target id and no aspect, required
span, dimension, path, context or negation).  The definition mapping uses the
target mention as its only constraint; attribute/context plans whose property
or filter lives only inside retrieval remain skipped as
``unsupported_query_plan`` rather than being guessed.

Only ``HEARTQA_EVIDENCE_QUALIFY=shadow`` enables the diagnostic trace.  The
module itself does not mutate workflow state, the candidate budget, the
legacy ranked list or any retrieval result.
"""

from __future__ import annotations

import json
import os
from typing import Any, Mapping

from .properties import _NEGATIVE, _normalize
from .qualification import Constraint, PublishedSnapshot, Subquestion, qualify
from .terms import norm

MODE_ENV = "HEARTQA_EVIDENCE_QUALIFY"
SHADOW = "shadow"


def shadow_enabled(environ: Mapping[str, str] | None = None) -> bool:
    """Return True only for the explicit shadow switch.

    Missing, legacy, ``on`` and any typo all stay on the legacy path.  This
    keeps the switch fail-closed while the activation path is not implemented.
    """

    env = os.environ if environ is None else environ
    return env.get(MODE_ENV) == SHADOW


def _passage_count(article: Any) -> int:
    if isinstance(article, Mapping):
        passages = article.get("passages") or ()
    else:
        passages = getattr(article, "passages", ()) or ()
    return len(passages)


def withdrawn_candidate_ids(connection: Any) -> frozenset[str]:
    """Return candidate ids for withdrawn and superseded revisions.

    They are unavailable to the published snapshot.  A malformed retired
    article is left out here on purpose: it is still absent from
    ``revisions`` and therefore hard-rejected as unpublished.
    """

    rows = connection.execute(
        "SELECT id,article FROM revision WHERE state IN ('withdrawn','superseded')"
    )
    result: set[str] = set()
    for revision_id, payload in rows:
        try:
            article = json.loads(payload) if isinstance(payload, str) else payload
            count = _passage_count(article)
        except (TypeError, ValueError, AttributeError):
            continue
        result.update(f"{revision_id}.{index}" for index in range(1, count + 1))
    return frozenset(result)


def published_snapshot(
    connection: Any,
    articles: Mapping[str, Any],
    catalogue: Mapping[str, Mapping[str, Any]],
    evidence: Mapping[str, Mapping[str, Any]],
) -> PublishedSnapshot:
    """Build a snapshot from the current published projection only.

    ``articles`` is ``store.snapshot()[0]`` (published revisions only), so
    draft/superseded/withdrawn revisions can never enter ``revisions``.
    Retired candidate ids are exposed separately in ``withdrawn``.
    """

    revisions: dict[str, str] = {}
    for revision_id, article in articles.items():
        for index in range(1, _passage_count(article) + 1):
            revisions[f"{revision_id}.{index}"] = revision_id

    aliases: dict[str, tuple[str, ...]] = {}
    for entity_id, entry in catalogue.items():
        names = [*(entry.get("aliases") or ()), entry.get("name") or ""]
        aliases[entity_id] = tuple(dict.fromkeys(str(name) for name in names if name))

    relations: list[tuple[str, str, str]] = []
    seen: set[tuple[str, str, str]] = set()
    for candidate_id, card in evidence.items():
        if candidate_id not in revisions:
            continue
        for edge in card.get("relations") or ():
            triple = (edge["subject"], edge["predicate"], edge["object"])
            if triple not in seen:
                seen.add(triple)
                relations.append(triple)

    return PublishedSnapshot(
        revisions=revisions,
        withdrawn=withdrawn_candidate_ids(connection),
        aliases=aliases,
        relations=tuple(relations),
    )


def _common_fields_unavailable(query: Any, question: str) -> bool:
    """True when the plan carries semantics outside a Subquestion."""

    if len(query.ids) != 1:
        return True
    if query.path is not None:
        return True
    if query.aspect is not None or query.required is not None:
        return True
    if query.dimension is not None:
        return True
    if query.context:
        return True
    if _NEGATIVE.search(norm(question)):
        # The QueryPlan has no requested-polarity field.  Never guess whether
        # a negation word is a question constraint or a lexical variant.
        return True
    return False


def _direct_subquestion(query: Any, question: str) -> Subquestion | None:
    direct = query.direct
    if direct.subject != query.ids[0]:
        return None
    names = tuple(dict.fromkeys(str(name) for name in direct.names if name))
    if len(names) != 1:
        # A single surface is needed for Constraint.value; picking one of
        # several aliases would silently narrow the validator.
        return None
    constraint = Constraint(predicate=direct.predicate, value=names[0], unique=True)
    return Subquestion(
        text=question,
        target=direct.subject,
        constraints=(constraint,),
        excluded=tuple(query.excluded),
        aliases=tuple(dict.fromkeys(direct.subject_names)),
        id="query.direct",
    )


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


def _property_subquestion(query: Any, question: str) -> Subquestion | None:
    match = query.property_match
    if match.subject != query.ids[0] or not match.left or not match.aliases:
        return None
    # Components with no equivalent in Constraint are deliberately skipped:
    # - category and setting/setting_id have no field at all;
    # - quantity is a classifier ("个"), not a count;
    # - qualifier is a topic statement whose sentence scoping differs from the
    #   same-clause qualifier semantics of qualification.Constraint.
    if match.category or match.setting or match.setting_id:
        return None
    if match.quantity or match.qualifier:
        return None
    constraint = Constraint(
        predicate=match.left,
        value=_right_value(match, question),
        quantity=match.count or None,
        modifier=match.modifier,
    )
    return Subquestion(
        text=question,
        target=match.subject,
        constraints=(constraint,),
        excluded=tuple(query.excluded),
        aliases=tuple(match.aliases),
        id="query.property_match",
    )


def _definition_subquestion(query: Any, question: str) -> Subquestion | None:
    """Map a bare single-target definition lookup without inventing a predicate.

    The plan has no structured predicate or attribute to check.  Target
    precedence and target-alias binding are still losslessly representable:
    the qualification contract accepts an empty constraint tuple, which asks
    only that the candidate be about the target and mention one of its names.
    """

    if query.intent != "definition":
        return None
    return Subquestion(
        text=question,
        target=query.ids[0],
        constraints=(),
        excluded=tuple(query.excluded),
        id="query.definition",
    )


def subquestion_from_query(query: Any, question: str) -> Subquestion | None:
    """Map a local QueryPlan conservatively, returning None when not lossless."""

    if _common_fields_unavailable(query, question):
        return None
    if query.direct is not None and query.property_match is not None:
        return None
    if query.direct is not None:
        return _direct_subquestion(query, question)
    if query.property_match is not None:
        return _property_subquestion(query, question)
    if query.intent == "definition":
        return _definition_subquestion(query, question)
    return None


def shadow_record(
    connection: Any,
    query: Any,
    question: str,
    candidates: list[Mapping[str, Any]],
    *,
    articles: Mapping[str, Any],
    catalogue: Mapping[str, Mapping[str, Any]],
    evidence: Mapping[str, Mapping[str, Any]],
    budget: int | None = None,
) -> dict[str, Any]:
    """Run qualify once for diagnostics and return a JSON-safe trace record.

    The caller catches exceptions.  Candidates are read only; their order,
    contents and the caller's budget are untouched.
    """

    subquestion = subquestion_from_query(query, question)
    if subquestion is None:
        return {"status": "skipped", "reason": "unsupported_query_plan"}
    snapshot = published_snapshot(connection, articles, catalogue, evidence)
    result = qualify(subquestion, snapshot, candidates, budget=budget)
    return {
        "status": "ok",
        "mode": "shadow",
        "mapping": subquestion.id,
        "target": subquestion.target,
        **result.as_dict(),
    }
