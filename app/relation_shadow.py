"""One-hop shadow proposals, restricted to the existing ordered candidate pool."""
import re

from . import chain
from .terms import norm


# A direction, a destination and an answer type must all be present. Unparsed
# modifiers (sources, exclusions, units, times, multiple subjects) fail closed.
_DESTINATIONS = {"全身": "体循环", "周身": "体循环", "体循环": "体循环", "肺循环": "肺循环"}
_FLOW = re.compile(r"供血|泵血|送血|输血|(?:把|将)?血液?(?:泵|输送|送)(?:往|向|到|入|至)")
_FUNCTION = re.compile(r"请问|负责|承担|主要|工作|心腔|腔室|哪个|哪一个|哪一|什么|叫|是|的|向|往|为|[?。]")
_NEGATION = re.compile(r"否|不|无|非|没有|未|无法|排除|除外|还是|或者|以及|来源|根据")


def propose(text, trace, catalogue, evidence, active, limit):
    def fallback(reason):
        return {"status": "fallback", "reason": reason}

    text = norm(text)
    destinations = [word for word in _DESTINATIONS if word in text]
    if len(destinations) != 1 or not re.search("心腔|腔室", text) or not re.search("哪|什么", text):
        return fallback("unsupported_intent")
    destination = destinations[0]
    flow = list(_FLOW.finditer(text))
    if len(flow) != 1:
        return fallback("direction")
    verb = flow[0]
    pos = text.index(destination)
    if verb.end() != pos and not (
        pos + len(destination) == verb.start() and pos and text[pos - 1] in "向为往"
    ):
        return fallback("direction")
    if _NEGATION.search(text):
        return fallback("constraint")
    residual = _FUNCTION.sub("", _FLOW.sub("", text).replace(destination, ""))
    ids = trace.get("final_candidates") or []
    if not ids or len(set(ids)) != len(ids):
        return fallback("empty_or_duplicate_pool")
    cards = [evidence.get(pid) for pid in ids]
    if any(not c or c["revision"] not in active for c in cards):
        return fallback("stale_pool")
    options = set()
    for card in cards:
        for edge in card.get("relations", []):
            subject, predicate, target = (edge[k] for k in ("subject", "predicate", "object"))
            if subject not in catalogue or target not in catalogue:
                continue
            aliases = {norm(a) for a in catalogue[subject]["aliases"]}
            if residual and residual not in aliases and residual.removesuffix("中") not in aliases:
                continue
            if predicate.removeprefix("主要") != _DESTINATIONS[destination] + "泵":
                continue
            options.add((subject, predicate, target))
    if len(options) != 1:
        return fallback("missing_or_ambiguous_edge")
    subject, predicate, target = options.pop()
    # A missing alternative in the top-k must not turn a multi-target
    # relation into a unique answer. No out-of-pool passage may be cited.
    published_targets = {
        edge["object"] for card in evidence.values() if card["revision"] in active
        for edge in card.get("relations", ())
        if edge["subject"] == subject and edge["predicate"] == predicate
    }
    if published_targets != {target}:
        return fallback("ambiguous_relation")
    plan = chain.Plan((chain.Step(predicate),), None)
    proof, edges, missing = chain.follow(plan, subject, cards)
    if missing or len(edges) != 1 or edges[0]["to"] != target:
        return fallback("missing_endpoint")
    direct = [c["id"] for c in proof]
    if len(direct) > limit or not any(
        c["kind"] == "definition" and c.get("entities") and c["entities"][0] == target
        and catalogue[target]["name"] in c["summary"]
        and re.search("心腔|腔室", c["summary"])
        and _DESTINATIONS[destination] in c["summary"] for c in proof
    ):
        return fallback("insufficient_definition")
    return {"status": "supported", "subject": subject, "target": target,
            "predicate": predicate, "direct": direct, "edges": edges,
            "answer": catalogue[target]["name"], "applied": False}
