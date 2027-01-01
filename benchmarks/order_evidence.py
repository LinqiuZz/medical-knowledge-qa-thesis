"""Opt-in offline comparison of two ordered components under a common subject."""
import re
from dataclasses import dataclass
from functools import partial
from unittest.mock import patch

from app import chain, retrieval, store, terms

# Only map order queries whose qualifier and event are fully consumed.
_ORDER = re.compile(r"(?:谁|哪个|哪一个|哪种)(?:通常|一般)?(?:更)?(?:先|后|早|晚)")
_SCOPE = re.compile(r"(?:请问)?(?:在)?@(?:中|里|内|的),?@(?:和|与|跟|、)@")
_TAIL = re.compile(r"(?P<component>的?成分)?(?:通常|一般)?"
                   r"(?:谁|哪个|哪一个|哪种)(?:通常|一般)?更?(?:先|后|早|晚)(?P<event>关闭|出现)")


@dataclass(frozen=True)
class Order:
    subject: str
    pair: frozenset[str]
    event: str


def parse(text, plan, vocabulary):
    if (not plan or plan.get("query") != text or "@" in terms.norm(text)
            or any(plan.get(k) for k in ("ambiguous", "candidates", "reference", "linked",
                                         "missing_context", "depends_on"))):
        return None
    spans = terms.spans(text, vocabulary)
    if len(spans) != 3 or any(len(ids) != 1 for _, _, ids in spans):
        return None
    ids = [options[0] for _, _, options in spans]
    if len(set(ids)) != 3 or plan.get("targets") != ids:
        return None
    if [(m["start"], m["end"], (m["entity_id"],)) for m in plan["mentions"]] != spans:
        return None
    if any(m["role"] not in ("target", "comparison") for m in plan["mentions"]):
        return None
    frame = text
    for a, b, _ in reversed(spans):
        frame = frame[:a] + "@" + frame[b:]
    frame = terms.norm(frame).rstrip("?。")
    head = _SCOPE.match(frame)
    tail = _TAIL.fullmatch(frame[head.end():]) if head else None
    if not tail or bool(tail["component"]) != (tail["event"] == "出现"):
        return None
    return Order(ids[0], frozenset(ids[1:]), tail["event"])


def prove(order, pool, catalogue, evidence, active):
    """Both directed edges must be unique, co-cited, and supported in the same direction."""
    if not order or not ({order.subject} | order.pair) <= catalogue.keys():
        return None
    edges = [evidence.targets(order.subject, chain.Step(label))
             for label in ("通常先关闭", "通常后关闭")]
    if any(len(edge) != 1 for edge in edges):
        return None
    first, last = (next(iter(edge)) for edge in edges)
    if {first, last} != order.pair:
        return None
    common = set(edges[0][first]) & set(edges[1][last])
    if len(common) != 1:
        return None
    pid, = common
    matches = [card for card in pool if card["id"] == pid]
    if len(matches) != 1 or matches[0] != evidence.get(pid):
        return None
    card = matches[0]
    if (card["revision"] not in active or card["entities"][:1] != [order.subject]
            or not order.pair <= set(card["entities"])):
        return None
    subject, a, b = [re.escape(terms.norm(catalogue[k]["name"])) for k in (order.subject, first, last)]
    if len({subject, a, b}) != 3 or not all((subject, a, b)):
        return None
    # Verify both the published synopsis and the excerpt. No matching across clauses.
    summary = terms.norm(card["summary"])
    excerpt = terms.norm(card.get("excerpt") or "")
    if not re.fullmatch(a + r"(?:\([a-z0-9]+\))?(?:早于|先于)" + b + r"关闭。?", excerpt):
        return None
    # Require an explicit ordering clause, not mere co-occurrence of two names.
    if re.search(r"并非|否|未|不|无|反而|相反|可能|异常|假设|如果|(?:先于|早于).*?(?:先于|早于)", summary):
        return None
    topic, sep, assertion = summary.partition(",")
    if (not sep or not topic.startswith(subject) or "关闭" not in topic
            or re.search(r"[。;!?]", topic)):
        return None
    precedence = (r"(?:正常时|通常)?" + a + r"的成分(?:一般|通常)?(?:先于|早于)"
                  + b + r"的成分。?")
    if not re.fullmatch(precedence, assertion):
        return None
    return card


def rank(native, q, query, pool, articles, catalogue, evidence, trace, *, trial):
    result = native(q, query, pool, articles, catalogue, evidence, trace, trial=trial)
    if (trial is not None or not isinstance(result, retrieval.Retrieval) or result.intent != "context"
            or len(result.ids) != 3 or not _ORDER.search(terms.norm(q.question))
            or q.generator != "extract" or q.reviewer != "none"):
        return result
    order = parse(q.question, q._plan, store.request_snapshot()[3])
    if (query.excluded or query.context or query.path or query.aspect or q.context_entity
            or q.attachments or q.reply_to or len(pool.cards) > q.candidate_limit
            or result.ids != q._plan.get("targets")):
        order = None
    card = prove(order, pool.cards, catalogue, evidence, store.request_active_ids())
    picked = [card] if card else []
    trace["intent"] = "comparison"
    trace["order_proof"] = "supported" if card else "insufficient"
    trace["evidence_filter"] = {c["id"]: "eligible" if c == card else "ORDER_NOT_SUPPORTED"
                                for c in pool.cards}
    trace["filter"] = retrieval._filter_trace(pool.cards, picked, wanted=set(result.ids),
                                             required=None, aspect=None, excluded=set(), paths={})
    trace["candidates"]["eligible"] = len(picked)
    return retrieval.Retrieval("comparison", result.ids, catalogue, evidence, {}, picked,
                               {card["id"]: (1,)} if card else {},
                               proof=(card["id"],) if card else ())


def experiment():
    return patch.object(retrieval, "_rank_evidence", partial(rank, retrieval._rank_evidence))
