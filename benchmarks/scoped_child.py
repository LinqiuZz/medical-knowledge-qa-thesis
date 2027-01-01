"""Offline-only role resolution from two co-parents of one published child."""
import re

from app import chain, terms
from app import qualification_adapter, retrieval, store
from app.phenotypes import UP
from benchmarks import parent_qualification as parents


# The locative must bind exactly one mention. Consume the entire request, including
# its endpoint, so that a qualifier can never be removed by splitting at a comma.
_FRAME = r"在(?P<context>@)(?:相关)?表型(?:分类)?中,?"
_TARGET = r"(?P<target>@)"
_SUFFIX = r"的?直接下位表型(?:是|为)(?:什么|哪一种|哪一项|哪个)(?:表型)?"
_PATTERNS = tuple(re.compile(r"(?:请问)?" + order + _SUFFIX)
                  for order in (_FRAME + _TARGET, _TARGET + _FRAME))


def roles(text, plan, vocab):
    if (plan.get("_parent_original") != text or plan.get("query") != text or "@" in text
            or any(plan.get(k) for k in ("ambiguous", "candidates", "reference", "linked",
                                         "depends_on", "missing_context", "_context_proof"))):
        return None
    spans = terms.spans(text, vocab)
    if len(spans) != 2 or any(len(ids) != 1 for _, _, ids in spans):
        return None
    ids = [options[0] for _, _, options in spans]
    if ids[0] == ids[1] or plan["targets"] != ids:
        return None
    if [(m["start"], m["end"], (m["entity_id"],), m["role"]) for m in plan["mentions"]] != [
            (a, b, choices, "target") for a, b, choices in spans]:
        return None
    frame = text
    for a, b, _ in reversed(spans):
        frame = frame[:a] + "@" + frame[b:]
    frame = terms.norm(frame).rstrip("?。")
    for pattern in _PATTERNS:
        match = pattern.fullmatch(frame)
        if match:
            return tuple(ids if match.start("target") < match.start("context") else ids[::-1])
    return None


def resolve(text, target, context, pool, articles, catalogue, evidence, retired, budget):
    if target == context or target not in catalogue or context not in catalogue:
        return None
    children = evidence.targets(target, chain.Step(UP, reverse=True))
    if len(children) != 1:
        return None
    child, = children
    if child in (target, context):
        return None
    related = evidence.targets(context, chain.Step(UP, reverse=True))
    common = set(children[child]).intersection(related.get(child, ()))
    if len(common) != 1:
        return None
    card = parents.resolve(text, child, "list", pool, articles, catalogue, evidence,
                           retired, budget)
    if card and card["id"] in common and {context, target} <= set(card["entities"]):
        return card
    return None


def recover(native, q, query, pool, articles, catalogue, evidence, trace, *, trial):
    original = native(q, query, pool, articles, catalogue, evidence, trace, trial=trial)
    # QA always clarifies a multi-target definition. Do not intercept other types.
    if (trial is not None or not isinstance(original, retrieval.Retrieval)
            or original.intent != "definition" or len(original.ids) != 2
            or query.excluded or query.path or query.aspect or query.direct
            or q.context_entity or q.attachments or q.reply_to or q.decision != "local"
            or q.generator != "extract" or q.reviewer != "none" or q.mode != "sag2"
            or q.semantic or q.rerank or original.ids != q._plan.get("targets")):
        return original
    binding = roles(q.question, q._plan, store.request_snapshot()[3])
    if not binding:
        return original
    target, context = binding
    retired = store.request_withdrawn_ids(qualification_adapter.retired_candidate_ids)
    card = resolve(q.question, target, context, pool.cards, articles, catalogue,
                   evidence, retired, q.candidate_limit)
    if not card or card["revision"] not in store.request_active_ids():
        return original
    pid = card["id"]
    trace["context_proof"] = dict(reason="unique_child_shared_parents",
                                  previous=list(original.ids), target=target, context=context)
    trace["entities"] = [target]
    trace["filter"] = retrieval._filter_trace(
        pool.cards, [card], wanted={target}, required=None, aspect=None, excluded=set(), paths={})
    trace["candidates"]["eligible"] = 1
    return retrieval.Retrieval("definition", [target], catalogue, evidence, {}, [card],
                               {pid: (1,)}, proof=(pid,))
