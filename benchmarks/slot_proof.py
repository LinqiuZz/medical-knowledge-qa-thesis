"""Offline local certificates for direct factual slots. No question or source IDs."""
from functools import partial
import re
from unittest.mock import patch

from app import retrieval, store, terms
from benchmarks.semantic_choice import proposal, pick, confirmation, confirmed

_COUNTS = {"一": 1, "两": 2, "二": 2, "三": 3, "四": 4, "五": 5}
_DENY = re.compile(r"不(?!同)|未|否|并非|无|可能|假如|若|除外|排除|尚无|仅限|[;!?。]")
_SLOT = r"[\u4e00-\u9fff]{1,10}"


def _aliases(entry):
    return {terms.norm(s) for s in [entry["name"], *entry["aliases"]] if s}


def _targets(card, predicate):
    return {e["object"] for e in card["relations"]
            if e["subject"] == card["entities"][0] and e["predicate"] == predicate}


def _factors(question, sentence, card, catalogue, subject):
    # The answer list and every directed edge must agree, including cardinality.
    match = re.fullmatch(r"的?([一二两三四五1-5])(?:个|项|种)(主要)?影响因素"
                         r"(?:有哪些|是什么|分别是什么|能(?:一次)?说全吗|能列全吗)", question)
    values = _targets(card, "受以下因素影响")
    if not match or len(values) != int(_COUNTS.get(match[1], match[1])):
        return False
    if not values <= catalogue.keys() or not values <= set(card["entities"]):
        return False
    head = "影响" + subject + "的" + (match[2] or "") + "因素包括"
    if not sentence.startswith(head):
        return False
    items = re.split("、|和|与|及", sentence[len(head):])
    return (len(items) == len(set(items)) == len(values)
            and set(items) == {terms.norm(catalogue[v]["name"]) for v in values})


def _observation(question, body, card, catalogue):
    match = re.fullmatch(r"(?:检查)?(?:主要)?(?:想看|观察|用于观察)(" + _SLOT +
                         r")(?:哪方面|什么方面)(?:的情况)?", question)
    targets = _targets(card, "用于观察")
    if not match or len(targets) != 1:
        return False
    value, = targets
    if value not in catalogue or value not in card["entities"]:
        return False
    name = terms.norm(catalogue[value]["name"])
    return (name.startswith(match[1]) and len(name) > len(match[1])
            and re.fullmatch(r"(?:检查)?(?:可帮助|用于|可)?观察" + re.escape(name)
                             + r"(?:,即[^,]+)?", body) is not None)


def _component(question, body):
    # Bind both the component and its carrier to the same locative phrase.
    match = re.fullmatch(r"(?:把|的)?(" + _SLOT + r")(?:装在|位于|安装在)(" + _SLOT +
                         r"?)的?(?:哪一头|哪一端|哪端)", question)
    if not match:
        return False
    part, carrier = map(re.escape, match.groups())
    return re.match(r"(?:通过|使用|采用)位于" + carrier + r"(?:尖端|前端|末端|近端|远端)的"
                    + part + r"(?:在|来|进行|,|$)", body) is not None


def _transport(question, body, card, catalogue, target):
    match = re.fullmatch(r"(?:靠|借助)什么(?:东西)?(?:跟着|随)(" + _SLOT + r")(?:跑到|到达|流向)"
                         + re.escape(target), question)
    if not match:
        return False
    objects = _targets(card, "观察组织")
    if len(objects) != 1 or not objects <= catalogue.keys() or not objects <= set(card["entities"]):
        return False
    return (target in _aliases(catalogue[next(iter(objects))])
            and re.match(r"(?:借助|使用)随" + re.escape(match[1]) + r"(?:到达|流向)"
                         + re.escape(target) + r"的" + _SLOT + r"(?:,|$)", body) is not None)


def _dependency(question, sentence, ids, card, catalogue, spans):
    # A named population must constrain the same directed dependency in the
    # question, the published edge and the explanation.
    if len(spans) != 3 or [item[2] for item in spans[1:]] != [(i,) for i in ids]:
        return False
    if len(spans[0][2]) != 1 or spans[0][0] != 0:
        return False
    population, subject, driver = [question[a:b] for a, b, _ in spans]
    if len({population, subject, driver}) != 3 or not population or not subject or not driver:
        return False
    if _targets(card, "在" + population + "期依赖") != {ids[1]} or ids[1] not in card["entities"]:
        return False
    prefix = re.escape(population) + "的?" + re.escape(subject)
    target = "对" + re.escape(driver)
    return bool(re.fullmatch(prefix + "(?:怎么|为什么|为何)" + target
                             + "(?:变动|变化)(?:这么|如此|特别)?敏感", question)
                and re.fullmatch(prefix + target + "变化(?:较为|特别)?敏感,与[^,]+有关", sentence))


def certificate(text, ids, card, catalogue, vocabulary, context=()):
    question = terms.norm(text).rstrip("?。").removesuffix("呀")
    sentence = terms.norm(card["summary"]).removesuffix("。")
    if (_DENY.search(question) or _DENY.search(sentence) or not ids or len(ids) > 2
            or card["entities"][:1] != ids[:1] or card["kind"] not in {"definition", "context"}):
        return None
    spans = terms.spans(question, vocabulary)
    if context:
        if (len(ids) == 2 and len(spans) == 3 and spans[0][2] == tuple(context)
                and _dependency(question, sentence, ids, card, catalogue, spans)):
            return "conditional_dependency"
        return None
    if [s[2] for s in spans] != [(i,) for i in ids] or spans[0][0] != 0:
        return None
    subject = question[:spans[0][1]]
    if subject not in _aliases(catalogue[ids[0]]):
        return None
    tail = question[len(subject):]
    if len(ids) == 1 and _factors(tail, sentence, card, catalogue, subject):
        return "factor_set"
    if not sentence.startswith(subject):
        return None
    body = sentence[len(subject):]
    if len(ids) == 1:
        if _observation(tail, body, card, catalogue):
            return "observation"
        if _component(tail, body):
            return "component_location"
    elif _transport(tail, body, card, catalogue, question[spans[1][0]:spans[1][1]]):
        return "transport"
    return None


def rank(native, q, query, pool, articles, catalogue, evidence, trace, *, trial, policy, lookup, text, wide=False):
    result = native(q, query, pool, articles, catalogue, evidence, trace, trial=trial)
    if (trial is not None or not isinstance(result, retrieval.Retrieval) or result.ranked
            or result.intent not in {"definition", "context"} or query.excluded
            or query.path or query.scope or query.aspect or query.required or q.context_entity
            or q.reply_to or q.attachments or q.generator != "extract" or q.reviewer != "none"
            or q.decision != "local" or len(pool.cards) > min(q.candidate_limit, 16 if wide and policy == 'local' else 4)
            or [*query.context, *result.ids] != q._plan.get("targets") or q._plan.get("query") != q.question
            or any(q._plan.get(k) for k in ("ambiguous", "candidates", "reference", "linked",
                                             "missing_context", "depends_on", "context_sources"))
            or any(m["role"] != "target" for m in q._plan["mentions"])
            or terms.norm(text).rstrip("?。") != terms.norm(q.question).rstrip("?。")):
        return result
    vocabulary = store.request_snapshot()[3]
    active = store.request_active_ids()
    hits = []
    for card in pool.cards:
        pid = card["id"]
        if (card != evidence.get(pid) or card["revision"] not in active
                or trace["evidence_filter"].get(pid) not in {"PROPERTY_MISMATCH", "NON_ALIAS_TERM"}
                or trace.get("property_checks", {}).get(pid) not in {None, "constraint", "sentence"}):
            continue
        reason = certificate(text, result.ids, card, catalogue, vocabulary, query.context)
        if reason:
            hits.append((card, reason))
    if len(hits) != 1:
        return result
    card, reason = hits[0]
    if policy != "local":
        request = proposal(text, pool.cards)
        try:
            pos = pick(request, lookup(request))
            if pos is None or pool.cards[pos] != card:
                return result
            if policy == "confirmed":
                check = confirmation(text, card)
                if not confirmed(check, lookup(check)):
                    return result
        except (KeyError, TypeError, ValueError, AttributeError, IndexError):
            return result
    pid = card["id"]
    trace["slot_proof"] = {"kind": reason, "policy": policy}
    trace["evidence_filter"][pid] = "eligible"
    trace["filter"] = retrieval._filter_trace(pool.cards, [card], wanted=set(result.ids),
                                             required=None, aspect=None, excluded=set(), paths={})
    trace["candidates"]["eligible"] = 1
    return retrieval.Retrieval(result.intent, result.ids, catalogue, evidence, {}, [card],
                               {pid: (1,)}, proof=(pid,))


def experiment(text, policy, lookup, *, wide=False):
    if policy not in {"local", "proposal", "confirmed"}:
        raise ValueError("unknown policy")
    return patch.object(retrieval, "_rank_evidence", partial(rank, retrieval._rank_evidence,
                                                            text=text, policy=policy, lookup=lookup, wide=wide))
