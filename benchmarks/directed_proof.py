"""Opt-in direct relation certificates. Never infer a missing endpoint from rank."""
import re

from app import chain, qualification_adapter, retrieval, store, terms
from app.phenotypes import UP
from benchmarks import parent_qualification as parents

_REVERSE = re.compile(r"(?:是|为)(?:哪个|哪一个|哪种|哪一种)表型的直接上位表型")
_CAPABILITY = re.compile(r"(?:是否|能否)(?:也)?(?:具备|具有|包含)(?:其他|另一类|另一种)(?:医疗)?设备的?功能")
FEATURE = "包含设备功能"


def intent(question, plan, target, vocabulary):
    if (plan.get("_parent_original") != question or plan.get("query") != question
            or plan.get("targets") != [target] or any(plan.get(k) for k in (
                "ambiguous", "excluded", "candidates", "reference", "depends_on",
                "missing_context", "linked", "context_sources", "_context_proof"))):
        return None
    spans = terms.spans(question, vocabulary)
    if len(spans) != 1:
        return None
    a, b, ids = spans[0]
    if tuple(ids) != (target,) or terms.norm(question[:a]) not in ("", "请问"):
        return None
    if [(m["start"], m["end"], m["entity_id"], m["role"]) for m in plan["mentions"]] != [
            (a, b, target, "target")]:
        return None
    tail = terms.norm(question[b:]).rstrip("?。")
    if _REVERSE.fullmatch(tail):
        return "reverse"
    if _CAPABILITY.fullmatch(tail):
        return "capability"
    return None


def _device(card, subject, obj, catalogue):
    if (card["kind"] != "definition" or card["entities"] != [subject, obj]
            or any(catalogue[i]["kind"] != "设备" for i in (subject, obj))):
        return False
    def names(i):
        return {terms.norm(a) for a in catalogue[i]["aliases"] + [catalogue[i]["name"]] if a}
    def owners(value, suffix=False):
        return {i for i in catalogue if any((n.endswith(value) if suffix else n == value)
                                             for n in names(i))}
    prefix = terms.norm(catalogue[subject]["name"])
    if owners(prefix) != {subject}:
        return False
    summary = terms.norm(card["summary"]).removesuffix("。")
    assertion = re.fullmatch(re.escape(prefix) + r"(?:可以|可|也)?(?:具有|具备|包含)([^,。]+?)的?功能"
                             r"(?:,两个名称描述的设备并不完全相同)?", summary)
    excerpt = re.fullmatch(re.escape(prefix) + r"(?:\(([a-z0-9]+)\))?也?(?:包含|具有|具备)"
                           r"([\u4e00-\u9fff]{3,}?)的?功能。?", terms.norm(card["excerpt"]))
    if not assertion or not excerpt or owners(assertion[1]) != {obj}:
        return False
    if excerpt[1] and owners(excerpt[1]) != {subject}:
        return False
    # A short function label only corroborates the full directed edge and summary.
    return assertion[1].endswith(excerpt[2]) and owners(excerpt[2], suffix=True) == {obj}


def resolve(kind, question, subject, pool, articles, catalogue, evidence, retired, budget):
    if (kind not in {"reverse", "capability"} or subject not in catalogue or not pool
            or len(pool) > budget or len({c["id"] for c in pool}) != len(pool)):
        return None
    reverse = kind == "reverse"
    label = UP if reverse else FEATURE
    adjacent = evidence.targets(subject, chain.Step(label, reverse=reverse))
    if len(adjacent) != 1:
        return None
    other, = adjacent
    if (other == subject or other not in catalogue or len(set(adjacent[other])) != 1
            or subject in evidence.targets(other, chain.Step(label, reverse=reverse))):
        return None
    pid, = set(adjacent[other])
    card = evidence.get(pid)
    if (not card or card not in pool or pid in retired or card["revision"] not in articles
            or not pid.startswith(card["revision"] + ".")):
        return None
    if reverse:
        # Enforce the original forward list qualification for the inferred child,
        # and require independent is_a provenance in this very source excerpt.
        codes = re.findall(r"(?m)^is_a: (HP:\d{7})(?: ! [^\n]+)?$", card["excerpt"])
        if codes.count(subject.replace("_", ":")) != 1:
            return None
        return parents.resolve(question, other, "list", pool, articles, catalogue,
                               evidence, retired, budget)
    if (card["relations"] != [dict(subject=subject, predicate=FEATURE, object=other)]
            or not _device(card, subject, other, catalogue)):
        return None
    return card


def recover(native, q, query, pool, articles, catalogue, evidence, trace, *, trial):
    original = native(q, query, pool, articles, catalogue, evidence, trace, trial=trial)
    if (trial is not None or not isinstance(original, retrieval.Retrieval) or original.ranked
            or original.intent != "context" or len(query.ids) != 1 or query.path or query.excluded
            or query.context or query.scope or query.required or query.aspect or query.direct
            or q.context_entity or q.attachments or q.reply_to or q.decision != "local"
            or q.generator != "extract" or q.reviewer != "none" or q.mode != "sag2"
            or q.semantic or q.rerank):
        return original
    subject, = query.ids
    kind = intent(q.question, q._plan, subject, store.request_snapshot()[3])
    if not kind:
        return original
    retired = store.request_withdrawn_ids(qualification_adapter.retired_candidate_ids)
    card = resolve(kind, q.question, subject, pool.cards, articles, catalogue, evidence,
                   retired, q.candidate_limit)
    if not card or card["revision"] not in store.request_active_ids():
        return original
    pid = card["id"]
    trace["context_proof"] = dict(reason=kind, target=subject, support=pid)
    trace["filter"] = retrieval._filter_trace(
        pool.cards, [card], wanted={subject}, required=None, aspect=None, excluded=set(), paths={})
    trace["candidates"]["eligible"] = 1
    trace["evidence_filter"][pid] = "eligible"
    return retrieval.Retrieval("definition", [subject], catalogue, evidence, {}, [card],
                               {pid: (1,)}, proof=(pid,))
