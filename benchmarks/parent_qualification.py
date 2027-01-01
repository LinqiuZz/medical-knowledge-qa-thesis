"""Offline-only, exact forward class queries with complete published object lists."""
import re
from app import chain, context_proof, hierarchy, qualification_adapter, retrieval, store, terms
from app.phenotypes import UP
from app.qualification import Constraint, Subquestion, qualify

# Consume the full frame on either side of one unambiguous entity span.
_FRAME = rf"(?:在{hierarchy._AXIS}(?:中|上)|按照{hierarchy._AXIS})"
_LEAD = re.compile(rf"(?:请问)?(?:{_FRAME},?)?")
_RELATION = re.compile(
    rf"(?:{_FRAME},?)?(?:(?:的)?直接上位(?:表型|类别|分类)(?P<verb>包括|有|是|为)"
    r"|直接(?:归属|属)于)(?P<slot>哪些|什么|哪一类|哪一项|哪种|哪一个|哪个)(?:表型|类别)?")


def match(question, plan, target, vocabulary):
    if (plan.get("targets") != [target] or plan.get("query") != question
            or any(plan.get(k) for k in ("excluded", "ambiguous", "reference", "linked",
                                         "missing_context", "candidates", "depends_on"))):
        return None
    spans = terms.spans(question, vocabulary)
    if len(spans) != 1 or tuple(spans[0][2]) != (target,):
        return None
    a, b, _ = spans[0]
    if [(m["start"], m["end"], m["entity_id"], m["role"]) for m in plan["mentions"]] != [
            (a, b, target, "target")]:
        return None
    lead = terms.norm(question[:a])
    tail = terms.norm(question[b:]).rstrip("?。")
    m = _RELATION.fullmatch(tail)
    if not m or not _LEAD.fullmatch(lead):
        return None
    # A general membership question needs an explicit classification axis.
    if m["verb"] is None and not re.search("分类|层级", lead + tail):
        return None
    return "list" if m["slot"] == "哪些" or (
        m["verb"] in ("包括", "有") and m["slot"] == "什么") else "single"


def resolve(question, target, mode, candidates, articles, catalogue, evidence, retired, budget):
    if (mode not in ("single", "list") or target not in catalogue or not candidates
            or len(candidates) > budget or len({c["id"] for c in candidates}) != len(candidates)):
        return None
    parents = evidence.targets(target, chain.Step(UP))
    if not parents or (mode == "single" and len(parents) != 1):
        return None
    card, body = context_proof.hpo(target, catalogue, evidence)
    if not body or card not in candidates or card["id"] in retired:
        return None
    if any(target in evidence.targets(p, chain.Step(UP)) for p in parents):
        return None
    snapshot = qualification_adapter.published_snapshot(
        articles, catalogue, evidence, retired, relation_subjects=[target])
    unit = Subquestion(question, target=target, constraints=(
        Constraint(predicate=UP, enumerate_objects=True),))
    result = qualify(unit, snapshot, candidates, budget=budget)
    eligible = [v.candidate_id for v in result.verdicts if v.eligible and v.span]
    if eligible == [card["id"]]:
        return card
    return None


def recover(native, q, query, pool, articles, catalogue, evidence, trace, *, trial):
    original = native(q, query, pool, articles, catalogue, evidence, trace, trial=trial)
    if (q._plan.get("_parent_original") != q.question or trial is not None
            or not isinstance(original, retrieval.Retrieval) or original.ranked
            or len(query.ids) != 1 or query.path or query.excluded or query.context
            or query.aspect or query.direct or q.context_entity or q.attachments
            or q.reply_to or q.decision != "local" or q.generator != "extract" or q.reviewer != "none"
            or q.mode != "sag2" or q.semantic or q.rerank):
        return original
    target, = query.ids
    prop = query.property_match
    if (not prop or prop.subject != target or prop.setting or prop.category or prop.setting_id
            or prop.qualifier or prop.count or prop.quantity or prop.right
            or not _LEAD.fullmatch(terms.norm(prop.modifier or ""))
            or not _LEAD.fullmatch(terms.norm(query.scope or ""))
            or not prop.left or prop.left not in terms.norm(q.question)):
        return original
    vocabulary = store.request_snapshot()[3]
    mode = match(q.question, q._plan, target, vocabulary)
    if not mode:
        return original
    retired = store.request_withdrawn_ids(qualification_adapter.retired_candidate_ids)
    card = resolve(q.question, target, mode, pool.cards, articles, catalogue, evidence,
                   retired, q.candidate_limit)
    if not card or card["revision"] not in store.request_active_ids():
        return original
    pid = card["id"]
    trace["context_proof"] = dict(reason="complete_direct_parent_list")
    trace["filter"] = retrieval._filter_trace(
        pool.cards, [card], wanted={target}, required=None, aspect=None, excluded=set(), paths={})
    trace["candidates"]["eligible"] = 1
    return retrieval.Retrieval("definition", [target], catalogue, evidence, {}, [card],
                               {pid: (1,)}, proof=(pid,))


def bind_original(native, receipt, units, plans, *args):
    """Never grant a proof to a shortened query that lost a condition."""
    bound = native(receipt, units, plans, *args)
    return [dict(plan, _parent_original=text) for text, plan in zip(units, bound, strict=True)]
