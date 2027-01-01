"""Offline comparison of two named entities using an explicit published parent edge."""

import re
from contextvars import ContextVar
from dataclasses import dataclass

from . import qualification_adapter, terms
from .phenotypes import UP
from .qualification import Constraint, Subquestion, qualify

# Set only around a benchmark call. No environment or request option.
offline_comparison = ContextVar("offline_hierarchy_comparison", default=False)

# Consume the complete question around two alias spans. No free-form modifier,
# specified direction, attribute, third entity, negation or source may disappear.
_AXIS = r"(?:表型)?(?:分类(?:体系|层次|层级)?|层级|上下位关系)"
_FRAME = rf"(?:在{_AXIS}(?:中|上)|就(?:表型)?(?:分类的?)?上下位关系而言)"
_LEAD = re.compile(rf"(?:请问|请比较|比较)?(?:{_FRAME},?)?")
_JOIN = re.compile(r"(?:和|与|跟|、|相对(?:于)?|对比)")
_AXIS_WORD = re.compile(r"上下位|层级|上位|下位|父子|上层|下层")
_TAIL = re.compile(
    rf"(?:之间|两者|二者|彼此|相比|的|,|{_FRAME}|"
    r"构成|属于|处于|有|是|为|更|相互|分类|层次|表型|体系|中|上|"
    r"怎样|什么|何种|如何|哪一个|哪个|哪种|谁|哪项|"
    r"上下位|上位|下位|父子|上层|下层|层级|关系|位置|关联|对应)+"
)
_OPEN = re.compile(r"怎样|什么|何种|如何|哪|谁")


def match(question, plan, query, vocabulary):
    ids = query.ids
    if (not plan or len(ids) != 2 or len(set(ids)) != 2 or list(plan.get("targets", ())) != ids
            or any(plan.get(k) for k in ("ambiguous", "linked", "reference", "missing_context"))
            or any(m["role"] not in ("target", "comparison") for m in plan.get("mentions", ()))
            or query.direct or query.path or query.aspect or query.context or query.excluded
            or query.dimension not in (None, "definition", "comparison")):
        return False
    spans = terms.spans(question, vocabulary)
    if len(spans) != 2 or any(tuple(options) != (target,)
                              for (_, _, options), target in zip(spans, ids)):
        return False
    (a, b, _), (c, d, _) = spans
    lead, join, tail = map(terms.norm, (question[:a], question[b:c], question[d:]))
    if query.scope and terms.norm(query.scope) != lead.rstrip(","):
        return False
    tail = tail.rstrip("?。")
    return bool(_LEAD.fullmatch(lead) and _JOIN.fullmatch(join)
                and _AXIS_WORD.search(lead + tail) and len(_OPEN.findall(tail)) == 1
                and not re.search(r"(?:谁|哪一?个|哪项|哪种)的", tail)
                and _TAIL.fullmatch(tail))


@dataclass(frozen=True, slots=True)
class Decision:
    reason: str
    child: str = ""
    parent: str = ""
    passage: str = ""
    reasons: tuple[str, ...] = ()


def prove(question, ids, candidates, articles, catalogue, evidence, retired, budget):
    """Determine orientation from the snapshot, require proof inside the original K."""
    if (len(ids) != 2 or ids[0] == ids[1] or not set(ids) <= catalogue.keys()
            or len(candidates) > budget or len({c["id"] for c in candidates}) != len(candidates)):
        return Decision("invalid_binding")
    snapshot = qualification_adapter.published_snapshot(
        articles, catalogue, evidence, retired, relation_subjects=ids
    )
    edges = {(s, o) for s, p, o in snapshot.relations if p == UP and {s, o} == set(ids)}
    if len(edges) != 1:
        return Decision("conflicting_direction" if edges else "no_edge")
    child, parent = next(iter(edges))
    unit = Subquestion(question, target=child,
                       constraints=(Constraint(predicate=UP, enumerate_objects=True),))
    result = qualify(unit, snapshot, candidates, budget=budget)
    reasons = tuple(v.reason for v in result.verdicts)
    for v, card in zip(result.verdicts, candidates, strict=True):
        if not v.eligible or not v.span or v.candidate_id != card["id"]:
            continue
        active = evidence.get(v.candidate_id)
        if (active and all(card.get(k) == active.get(k) for k in
                           ("id", "revision", "summary", "entities", "relations"))
                and card["entities"][0] == child and parent in card["entities"]
                and any((r["subject"], r["predicate"], r["object"]) == (child, UP, parent)
                        for r in card["relations"])):
            return Decision("supported", child, parent, v.candidate_id, reasons)
    return Decision("no_direct_proof", child, parent, reasons=reasons)
