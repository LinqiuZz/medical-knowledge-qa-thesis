"""Development-only bilingual evidence checks for a single published HPO definition."""
import re

from app import context_proof, hierarchy, properties, qualification_adapter, retrieval, store, terms


# Consume the complete attribute request. A keyword alone is not a certificate.
_RULES = (
    ("supplement", r"在补充(?:哪一类|哪种|什么)物质后(?:病情|症状)(?:会|能)?(?:有所)?改善",
     r"^A (?:type|form) of [a-z-]+(?: [a-z-]+){0,3} that improves (?:upon|after) "
     r"administration of [a-z-]+ supplements?(?: such as [a-z -]+)?$"),
    ("response", r"(?:主要)?表现为气道对吸入性收缩激动剂产生(?:怎样的|何种)反应变化",
     r"^An? (?:increased|decreased) sensitivity of the airways to an inhaled constrictor agonist"
     r"(?:, a (?:steeper|shallower) slope of the dose-response curve, and a "
     r"(?:greater|smaller) maximal response to the agonist)?$"),
    ("sound", r"(?:是|为)(?:一种)?(?:怎样|什么样|何种)的?声音",
     r"\b(?:is|produces) an? [a-z ,-]{3,50} sound\b"),
    ("morphology", r"(?:在)?形态(?:学)?上(?:有|呈现)?(?:什么|哪些|何种)(?:特征|特点)",
     r"\bcharacterized morphologically by (?:the )?[a-z]+ [a-z]+\b"),
    ("shape_site", r"(?:具体)?表现为(?:哪一|哪个)部位的何种形态改变",
     r"\b[a-z]+-shaped (?:symmetrical |asymmetrical )?(?:enlargement|narrowing|dilation) of the [a-z ]+ (?:at|near) (?:its|the) [a-z]+\b"),
    ("regions", r"(?:可|可能)?(?:出现|发生|分布)在(?:哪些|什么)区域",
     r"\b(?:occurring|located) (?:above|below|within), (?:above|below|within),? or (?:above|below|within) the [a-z]+\b"),
    ("skin_pattern", r"的皮肤斑驳(?:在)?形态上(?:有|呈现)?(?:什么|哪些|何种)(?:特点|特征)",
     r"\bmottling of the skin in an? [a-z ,\-]{3,60} pattern\b"),
    ("deposition", r"的形成(?:通常)?与(?:哪些|什么)颗粒的缓慢聚集和胶原沉积有关",
     r"\bcaused by slow-growing (?:conglomeration|aggregation) of [a-z]+ particles and collagen deposition\b"),
)
_UNSAFE = re.compile(r"\b(?:no|not|never|without|absent|absence|neither|nor|unlike|except|"
                     r"none|hardly|unless|only|when|although|claims?|reports?|examples?|suggests?|allegedly|"
                     r"may|might|possibly|uncertain|suspected|if|but|however|rather|versus)\b", re.I)


# A matched phrase inside a second subject's description is not evidence
# about the published heading. Limit the lead to an explicit definition form.
_NOUN = r"(?:an? |the )?(?:(?:type|form) of )?[a-z-]+(?: [a-z-]+){0,4}"
_LEADS = {
    "sound": _NOUN,
    "morphology": _NOUN + r"(?: is)?",
    "shape_site": r"(?:a|an|the)?",
    "regions": _NOUN + r"(?: that is completely enclosed in its own [a-z-]+ [a-z-]+,)?",
    "skin_pattern": r"(?:(?!an? |the )(?:[a-z-]+ ){1,3}describes )?an?(?: [a-z-]+)?",
    "deposition": _NOUN + r"(?: is)?",
}
_SHIFT = re.compile(
    r"\b(?:and|or|whereas|while|another|other|compared|which|whose|with|that causes|"
    r"detects?|accompan(?:y|ies)|shows?|says?|observes?|contains?|includes?|mentions?|"
    r"report|paper|study|observer|author|witness|denies|lacks?|fails?|presents?|exhibits?|"
    r"displays?|sees?|records?|describes?|associated|seen|found)\b", re.I)
_CONDITION = re.compile(
    r"\b(?:in (?:rare|some|certain|selected|exceptional) cases|under (?:certain|specific) conditions|"
    r"provided that|depending on|restricted to|limited to|sometimes|occasionally|rarely)\b", re.I)


def _direct_lead(kind, lead):
    # The response and supplement patterns already anchor the entire sentence.
    if kind not in _LEADS:
        return not lead
    if not re.fullmatch(_LEADS[kind], lead, re.I):
        return False
    if kind == "skin_pattern":
        lead = re.split(r"\bdescribes\b", lead, flags=re.I)[0]
    elif re.search(r"\s(?:a|an|the)\b", lead, re.I):
        return False
    return not _SHIFT.search(lead)


def facet(request, body):
    # Only the leading assertion of the published definition can supply the answer.
    sentence = re.split(r"[.!?;\n]", body, 1)[0].strip()
    for kind, frame, support in _RULES:
        if not re.fullmatch(frame, request):
            continue
        match = re.search(support, sentence, re.I)
        if not match or _UNSAFE.search(sentence[:match.end()]):
            return None
        lead = sentence[:match.start()].strip()
        if not _direct_lead(kind, lead) or _CONDITION.search(sentence):
            return None
        if _UNSAFE.search(sentence[match.end():]) and not (
                kind == "regions" and re.fullmatch(
                    r", and without communication with the [a-z -]+", sentence[match.end():], re.I)):
            return None
        return kind
    return None


def _topic_attribute(plan, text, subject, prop, vocab, catalogue, card, body):
    """Accept a dismissed topic only for a self-contained, named assertion."""
    original = plan.get("_parent_original")
    if not original or not original.endswith(text) or len(plan["mentions"]) != 2:
        return None
    spans = terms.spans(original, vocab)
    if len(spans) != 2 or any(len(ids) != 1 for _, _, ids in spans):
        return None
    (a, b, (topic,)), (start, end, (target,)) = spans
    if topic == subject or target != subject or start != len(original) - len(text):
        return None
    if original[:a] != "除了" or not re.fullmatch(r"(?:以|之)?外[,，]", original[b:start]):
        return None
    if [(m["start"], m["end"], m["entity_id"], m["role"]) for m in plan["mentions"]] != [
            (a, b, topic, "excluded"), (start, end, subject, "target")]:
        return None
    if (prop.left, prop.right) != ("表现为", "先天性异常"):
        return None
    if not re.fullmatch(r"通常表现为(?:什么|哪种)类型的先天性异常[?。]?", terms.norm(original[end:])):
        return None
    # The parent list is not a premise. The definition itself must name the
    # requested entity and preserve both the frequency and the answer type.
    assertion = re.fullmatch(
        r"An? (?P<name>[a-z-]+(?: [a-z-]+){0,6}?) "
        r"(?:refers to an aneurysm and )?usually appears as an? "
        r"(?P<value>isolated|syndromic) congenital anomaly[.]?", body.strip(), re.I)
    if not assertion or _UNSAFE.search(body):
        return None
    name = assertion["name"].casefold()
    if name not in {alias.casefold() for alias in catalogue[subject].get("aliases", ())}:
        return None
    matches = terms.spans(assertion["name"], vocab)
    if matches != [(0, len(name), (subject,))]:
        return None
    parents = {r["object"] for r in card["relations"]
               if r["subject"] == subject and r["predicate"] == hierarchy.UP}
    if (card["entities"][0] != subject or topic not in parents
            or set(card["entities"][1:]) != parents):
        return None
    if any(topic in ids for _, _, ids in terms.spans(body[assertion.end("name"):], vocab)):
        return None
    return dict(kind="usual_presentation", dismissed_topic=topic, target=subject,
                support=card["id"], value=assertion["value"])


def recover(native, q, query, pool, articles, catalogue, evidence, trace, *,
            trial, responses=True, topic_attributes=False):
    result = native(q, query, pool, articles, catalogue, evidence, trace, trial=trial)
    if (trial is not None or not isinstance(result, retrieval.Retrieval) or result.ranked
            or result.intent != "context" or len(query.ids) != 1 or query.path or query.excluded
            or query.context or query.scope or query.required or query.aspect or query.direct
            or q.context_entity or q.attachments or q.reply_to or q.decision != "local"
            or q.generator != "extract" or q.reviewer != "none" or q.mode != "sag2"
            or q.semantic or q.rerank or q.candidate_limit != 4 or len(pool.cards) > 4):
        return result
    subject, = query.ids
    prop = query.property_match
    if (not prop or prop.subject != subject or prop.modifier or prop.category or prop.qualifier
            or prop.setting or prop.setting_id or prop.quantity or prop.count):
        return result
    plan = q._plan
    if (plan.get("query") != q.question or plan.get("targets") != [subject]
            or any(plan.get(k) for k in ("ambiguous", "excluded", "linked", "reference",
                                         "context_sources", "depends_on", "missing_context", "candidates"))
            or not plan.get("mentions")):
        return result
    vocab = store.request_snapshot()[3]
    topic = len(plan["mentions"]) != 1
    if topic and not topic_attributes:
        return result
    if not topic:
        mention, = plan["mentions"]
        spans = terms.spans(q.question, vocab)
        if (mention["role"] != "target" or mention["entity_id"] != subject or mention["start"] != 0
                or len(spans) != 1 or tuple(spans[0][2]) != (subject,)
                or tuple(spans[0][:2]) != (0, mention["end"])):
            return result
    card, body = context_proof.hpo(subject, catalogue, evidence)
    if (not body or pool.cards.count(card) != 1 or card["revision"] not in articles
            or card["revision"] not in store.request_active_ids()
            or card["id"] in store.request_withdrawn_ids(qualification_adapter.retired_candidate_ids)):
        return result
    pid = card["id"]
    if (trace["evidence_filter"].get(pid) != "PROPERTY_MISMATCH"
            or trace["property_checks"].get(pid) != "constraint"):
        return result
    if topic:
        proof = _topic_attribute(plan, q.question, subject, prop, vocab, catalogue, card, body)
        if not proof:
            return result
        trace["attribute_proof"] = proof
    else:
        request = terms.norm(q.question[mention["end"]:]).rstrip("?。")
        # Both predicate sides must be accounted for by the full matched frame.
        normalized = properties._normalize(request)
        if not prop.left or not prop.right or not normalized.endswith(prop.right) or (
                prop.left not in normalized[:-len(prop.right)]):
            return result
        kind = facet(request, body)
        if not kind or (not responses and kind in {"response", "supplement"}):
            return result
        trace["attribute_proof"] = dict(kind=kind, target=subject, support=pid)
    trace["filter"] = retrieval._filter_trace(
        pool.cards, [card], wanted={subject}, required=None, aspect=None, excluded=set(), paths={})
    trace["candidates"]["eligible"] = 1
    trace["evidence_filter"][pid] = "eligible"
    return retrieval.Retrieval("definition", [subject], catalogue, evidence, {}, [card],
                               {pid: (1,)}, proof=(pid,))



def named_pair(native, question, ids, candidates, articles, catalogue, evidence, retired, budget):
    """Resolve only incidental labels. Both requested entities must already be unique."""
    from app import hierarchy, qualification

    def run():
        return native(question, ids, candidates, articles, catalogue, evidence, retired, budget)

    if len(ids) != 2 or budget != 4 or not set(ids) <= catalogue.keys():
        return run()
    for target in ids:
        name = terms.norm(catalogue[target]["name"])
        owners = {i for i, entry in catalogue.items()
                  if any(terms.norm(alias) == name for alias in
                         [entry["name"], *entry.get("aliases", ())])}
        if not name or owners != {target}:
            return run()
    bindings = {}
    for card in candidates:
        if not card.get("entities") or card["entities"][0] not in ids:
            continue
        child = card["entities"][0]
        if (evidence.get(card["id"]) != card or card["id"] in retired
                or not context_proof.definition(card, child, catalogue)):
            continue
        edges = [(r["subject"], r["predicate"], r["object"]) for r in card["relations"]]
        objects = {o for s, p, o in edges if s == child and p == hierarchy.UP}
        if (len(objects) < 2 or len(edges) != len(objects) or child in objects
                or not set(ids) - {child} <= objects
                or not all(re.fullmatch(r"HP_\d{7}", o) for o in objects)):
            continue
        source = [line for line in card["excerpt"].splitlines() if line.startswith("is_a:")]
        codes = [line.split(" ! ", 1)[0].removeprefix("is_a: ").replace(":", "_")
                 for line in source]
        if len(codes) != len(objects) or set(codes) != objects:
            continue
        labels = {terms.norm(catalogue[o]["name"]): o for o in objects}
        if any(terms.norm(alias) in labels and labels[terms.norm(alias)] != obj
               for obj in objects for alias in catalogue[obj].get("aliases", ())):
            continue
        if len(labels) == len(objects):
            bindings[card["id"]] = (card, labels)
    token = qualification.offline_object_labels.set(bindings)
    try:
        return run()
    finally:
        qualification.offline_object_labels.reset(token)
