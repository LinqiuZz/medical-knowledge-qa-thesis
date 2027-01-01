"""Opt-in comparison of two subjects under one shared, explicitly bound facet."""
from dataclasses import dataclass
from functools import partial
import re
from unittest.mock import patch

from app import retrieval, store, terms

# Each slot consumes its own span. A source, qualifier or second request left
# over in the frame prevents a rewrite. Never infer missing comparison subjects.
_PAIR = re.compile(r"(?:请问)?@(?:与|和|跟|、)@")
_END = re.compile(r",?(?:有何|有什么|有什么样的|有啥|的)?(?:区别|不同|差异|差别)$")
_FACETS = {
    "origin": re.compile(r"(?:这两个简称,?)?(?:从)?@(?:的)?起源(?:部位|位置)?(?:上|看)?"),
    "plane": re.compile(r"(?:各自|分别)?从(?:什么|哪个|哪种)平面观察@"),
    "imaging_site": re.compile(r"(?:的)?(?:获取图像|成像)(?:的)?位置"),
    "invasiveness": re.compile(r"(?:在)?是否有创(?:这点上|方面|上)?"),
}
_UNSAFE = re.compile(r"否认|并非|未|不|非|可能|假设|如果|除外|疑似|或者|并无|没有|[;!?]")


@dataclass(frozen=True)
class Request:
    subjects: tuple[str, str]
    facet: str
    qualifier: str | None


def parse(text, plan, vocabulary):
    if (not plan or text != plan.get("query") or "@" in terms.norm(text)
            or any(plan.get(k) for k in ("ambiguous", "candidates", "reference", "linked",
                                         "missing_context", "depends_on", "context_sources"))):
        return None
    spans = terms.spans(text, vocabulary)
    if len(spans) not in (2, 3) or any(len(ids) != 1 for _, _, ids in spans):
        return None
    targets = [ids[0] for _, _, ids in spans]
    if len(set(targets)) != len(targets) or targets != plan.get("targets"):
        return None
    mentions = plan.get("mentions") or []
    if [(m.get("start"), m.get("end"), (m.get("entity_id"),)) for m in mentions] != spans:
        return None
    if any(m.get("role") != "comparison" for m in mentions):
        return None
    frame = text
    for start, end, _ in reversed(spans):
        frame = frame[:start] + "@" + frame[end:]
    frame = terms.norm(frame).rstrip("?。")
    start, end = _PAIR.match(frame), _END.search(frame)
    if not start or not end:
        return None
    for facet, pattern in _FACETS.items():
        if pattern.fullmatch(frame[start.end():end.start()]):
            return Request(tuple(targets[:2]), facet, targets[2] if len(targets) == 3 else None)
    return None


def _aliases(entry):
    return {terms.norm(a) for a in [entry["name"], *entry["aliases"]] if a}


def _edge(card, subject, predicate):
    targets = {r["object"] for r in card["relations"]
               if r["subject"] == subject and r["predicate"] == predicate}
    return next(iter(targets)) if len(targets) == 1 else None


def _value(request, subject, card, catalogue):
    text = terms.norm(card["summary"]).removesuffix("。")
    other = next(s for s in request.subjects if s != subject)
    if ("。" in text or _UNSAFE.search(text) or other in card["entities"]
            or any(name in text for name in _aliases(catalogue[other]))):
        return None
    aliases = _aliases(catalogue[subject])
    if request.facet == "plane":
        # The observation object is neither a comparison subject nor a third claim.
        head, sep, tail = text.partition(",")
        anchor = any(re.fullmatch(r"(?:[^,]+中的)?(?:[一二三四五六七八九十0-9]+个)?"
                                  + re.escape(a) + r"(?:(?:为|是)[a-z0-9、至和]+)?", head)
                     for a in aliases)
        if not sep or not anchor or "观察平面" not in card["terms"]:
            return None
        match = re.fullmatch(r"从([\u4e00-\u9fff]{1,5}面)观察(.+)", tail)
        if (match and match[1] in card["terms"] and
                any(match[2] in (a, a + "电活动") for a in _aliases(catalogue[request.qualifier]))):
            return match[1]
        return None
    prefix = max((a for a in aliases if text.startswith(a)), default="", key=len)
    if not prefix:
        return None
    body = text[len(prefix):]
    if request.facet == "origin":
        target = _edge(card, subject, "起源于")
        if (not target or target not in catalogue or target not in card["entities"]
                or _edge(card, subject, "属于") != request.qualifier
                or request.qualifier not in card["entities"]):
            return None
        if body.count("起源于") != 1 or not re.match(r"^(?:\([^(),]+\))?是?起源于", body):
            return None
        for value in _aliases(catalogue[target]):
            if any(text.endswith("起源于" + value + "的" + kind)
                   for kind in _aliases(catalogue[request.qualifier])):
                return target
    if request.facet == "invasiveness":
        # A second clause may inherit the subject only when the predicate
        # opens that clause and the preceding action is attributed to this subject.
        match = re.match(r"^(?:使用[^,]+,)?(?:是(?:一种)?|属于)(有创|无创)(?:影像)?检查(?:,|$)", body)
        if match and text.count("创") == 1:
            return match[1]
    if request.facet == "imaging_site":
        values = re.findall(r"^(?:是一种|使用[^,]+,)?从([\u4e00-\u9fff]{1,5}?)等?位置(?:获取|观察|成像)", body)
        if len(values) == 1 and text.count("从") == 1 and _edge(card, subject, "属于"):
            return values[0]
    return None


def prove(request, pool, catalogue, evidence, active):
    if (not request or len(set(request.subjects)) != 2
            or any(k not in catalogue for k in request.subjects)
            or bool(request.qualifier) != (request.facet in ("origin", "plane"))):
        return []
    if request.qualifier and request.qualifier not in catalogue:
        return []
    if len({c["id"] for c in pool}) != len(pool):
        return []
    pair, values = [], []
    for subject in request.subjects:
        hits = []
        for c in pool:
            if (c["entities"][:1] != [subject] or c["kind"] not in ("definition", "context")
                    or c["revision"] not in active or c != evidence.get(c["id"])):
                continue
            value = _value(request, subject, c, catalogue)
            if value:
                hits.append((c, value))
        if len(hits) != 1:
            return []
        card, value = hits[0]
        pair.append(card)
        values.append(value)
    if len(set(values)) != 2 or len({(c["source"], c["revision"]) for c in pair}) != 1:
        return []
    if request.facet == "imaging_site":
        parents = {_edge(c, s, "属于") for c, s in zip(pair, request.subjects)}
        if len(parents) != 1 or not parents <= catalogue.keys():
            return []
    return pair


def rank(native, q, query, pool, articles, catalogue, evidence, trace, *, trial):
    result = native(q, query, pool, articles, catalogue, evidence, trace, trial=trial)
    if (trial is not None or not isinstance(result, retrieval.Retrieval)
            or result.intent != "comparison" or query.excluded or query.context or query.path
            or query.required or query.aspect or q.context_entity or q.attachments or q.reply_to
            or q.generator != "extract" or q.reviewer != "none" or q.limit < 2
            or len(pool.cards) > q.candidate_limit or q.decision != "local"):
        return result
    request = parse(q.question, q._plan, store.request_snapshot()[3])
    if not request or result.ids != q._plan["targets"]:
        return result
    picked = prove(request, pool.cards, catalogue, evidence, store.request_active_ids())
    allowed = {"eligible", "INTENT_OR_COVERAGE"}
    if any(trace["evidence_filter"].get(c["id"]) not in allowed for c in picked):
        picked = []
    ids = list(request.subjects)
    trace["entities"] = ids
    trace["comparison_proof"] = dict(facet=request.facet, original=list(result.ids),
                                      subjects=ids, qualifier=request.qualifier, supported=bool(picked))
    trace["evidence_filter"] = {c["id"]: "eligible" if c in picked else "NO_PAIRED_PROOF"
                                for c in pool.cards}
    trace["filter"] = retrieval._filter_trace(pool.cards, picked, wanted=set(ids),
                                             required=None, aspect=None, excluded=set(), paths={})
    trace["candidates"]["eligible"] = len(picked)
    return retrieval.Retrieval("comparison", ids, catalogue, evidence, {}, picked,
                               {c["id"]: (1,) for c in picked}, proof=tuple(c["id"] for c in picked))


def experiment():
    return patch.object(retrieval, "_rank_evidence", partial(rank, retrieval._rank_evidence))
