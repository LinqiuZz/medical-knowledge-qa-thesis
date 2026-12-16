"""Short-lived SQLite snapshots, route selection and ranked, versioned evidence."""

import re
import unicodedata
from collections import Counter
from contextvars import ContextVar
from dataclasses import dataclass
from time import perf_counter

from fastapi import HTTPException

from . import store
from .compound import REFERENCE
from .decision import detect_intent, route
from .focus import focus
from .graph import GraphUnavailable

# Only the offline experiment runner sets this. Never selected by request JSON.
experiment = ContextVar("retrieval_experiment", default=None)


def norm(text):
    return re.sub(r"\s+", "", unicodedata.normalize("NFKC", text).casefold())


def resolve(text, entities):
    question = unicodedata.normalize("NFKC", re.sub(r"[①-⑳]", " ", text)).casefold()
    names = {}
    for ident, entry in entities.items():
        for alias in entry["aliases"]:
            names.setdefault(norm(alias), set()).add(ident)
    occupied = set()
    found = []
    for name, ids in sorted(names.items(), key=lambda pair: -len(pair[0])):
        pattern = r"\s*".join(re.escape(c) for c in name)
        for match in re.finditer(pattern, question):
            if name.isascii() and (
                (
                    match.start()
                    and question[match.start() - 1].isascii()
                    and question[match.start() - 1].isalnum()
                )
                or (
                    match.end() < len(question)
                    and question[match.end()].isascii()
                    and question[match.end()].isalnum()
                )
            ):
                continue
            positions = set(range(*match.span()))
            if positions & occupied:
                continue
            if len(ids) > 1:
                return [], True
            found.extend(sorted(ids))
            occupied.update(positions)
    return list(dict.fromkeys(found)), False


@dataclass
class Gap:
    status: str
    reason: str


@dataclass
class Retrieval:
    intent: str
    ids: list[str]
    catalogue: dict
    evidence: dict
    paths: dict
    ranked: list[dict]
    scores: dict


def retrieve(q, graph, trace):
    with store.database() as db:
        articles, catalogue, evidence, vocabulary = store.snapshot(db)
    ids, ambiguous = resolve(q.question, vocabulary)
    if ambiguous:
        return Gap("clarify", "这个名称对应多个实体，请补充具体的检查或术语名称。")
    if any(i not in catalogue for i in ids):
        return Gap("insufficient", "当前缺少这个具体术语的已发布资料。")
    if q.context_entity:
        if q.context_entity not in catalogue:
            raise HTTPException(422, "上下文实体不存在或已下架")
        if q.context_entity not in ids:
            ids.append(q.context_entity)
    intent = detect_intent(q.question)
    dimension, required = focus(q.question)
    if intent not in {"related", "comparison"} and dimension:
        intent = dimension
    if intent == "context" and re.search(
        r"叫|名称|中文名|含意|指哪|指的|怎么理解|代表|表示|描述什么", q.question
    ):
        intent = "definition"
    # Link a reverse lookup via a distinctive published term, e.g. 心室.
    if not ids and dimension:
        lookup_text = norm(q.question)
        if (
            dimension == "procedure"
            and "心电" in lookup_text
            and re.search("不适|症状|心慌", lookup_text)
        ):
            lookup_text += "症状记录"
        terms_in_question = [
            (
                c["entities"][0],
                {
                    norm(t)
                    for t in c["terms"]
                    if len(norm(t)) >= 2 and norm(t) in lookup_text
                },
            )
            for c in evidence.values()
            if c["kind"] == dimension and re.search(required, c["summary"])
        ]
        frequency = Counter(t for _, terms in terms_in_question for t in terms)
        anchors = {
            i for i, terms in terms_in_question if any(frequency[t] == 1 for t in terms)
        }
        if len(anchors) == 1:
            ids = list(anchors)
    if not ids and (REFERENCE.search(q.question) or "那个标签" in q.question):
        return Gap("clarify", "你指的是哪一项检查或哪个术语？")
    decision = route(q, ids, intent)
    mode = decision["mode"]
    trace.update(selected=mode, decision=decision, entities=ids)
    budget = q.candidate_limit
    search_text = q.question
    for ident in ids:
        search_text += " " + " ".join(catalogue[ident]["aliases"])
    retrieval_start = perf_counter()
    trial = experiment.get()
    with store.database() as db:
        if set(articles) != store.active_ids(db):
            return Gap("insufficient", "检索期间资料发生变化，请重新查询。")
        lexical = (
            []
            if trial and trial.vector_only
            else store.lexical(db, search_text, budget)
        )
    ranking = {pid: i for i, pid in enumerate(lexical)}
    graphrows = []
    if trial and mode == "sag" and not trial.use_graph(q, ids, intent):
        mode = "rag"
        trace.update(selected=mode)
    if mode == "sag":
        try:
            graphrows = graph.retrieve(ids, list(articles), budget)
        except GraphUnavailable as error:
            if q.mode == "sag":
                raise HTTPException(503, str(error)) from error
            mode = "rag"
            trace.update(selected="rag", fallback="graph_unavailable")
    candidates = [r["id"] for r in graphrows] if mode == "sag" else lexical
    paths = {r["id"]: r["paths"] for r in graphrows}
    if trial:
        candidates, paths = trial.search(
            q, ids, intent, evidence, lexical, graphrows, graph
        )
        if candidates is None:
            return Gap("clarify", "请补充具体的检查或术语名称。")
        ranking = {pid: i for i, pid in enumerate(candidates)}
    candidates = [evidence[pid] for pid in candidates if pid in evidence]
    trace["retrieval_ms"] = round((perf_counter() - retrieval_start) * 1000, 3)
    wanted = set(ids)
    question = norm(q.question)

    def matches_terms(c):
        return any(norm(t) in question for t in c["terms"] if norm(t))

    def affinity(c):
        anchors = wanted.intersection(c["entities"])
        primary = c["entities"][0] in wanted
        return (
            len(anchors),
            int(c["kind"] == intent),
            int(primary),
            int(matches_terms(c)),
            -ranking.get(c["id"], 999),
        )

    def relevant(c):
        if not wanted:
            return matches_terms(c)
        return wanted.intersection(c["entities"]) or (
            intent == "related" and paths.get(c["id"])
        )

    ranked = sorted(filter(relevant, candidates), key=affinity, reverse=True)
    if trial and trial.reranked:
        ranked.sort(key=lambda c: ranking[c["id"]])
    if required and dimension == intent:
        ranked = [c for c in ranked if re.search(required, c["summary"])]
    if intent == "related":
        # Use outgoing, cited relationships; for a waveform question constrain the neighbor type.
        ranked = [
            c
            for c in ranked
            if any(
                r["subject"] in wanted
                and ("波形" not in question or catalogue[r["object"]]["kind"] == "波形")
                for r in c["relations"]
            )
            or any(
                p["from"] in wanted
                and ("波形" not in question or catalogue[p["to"]]["kind"] == "波形")
                and p["to"] == c["entities"][0]
                and c["kind"] == "definition"
                for p in paths.get(c["id"], [])
            )
        ]
    elif intent == "comparison":
        if len(ids) < 2 and dimension != "comparison":
            return Gap("clarify", "想比较哪两个概念？请给出两个名称。")
        shared = [
            c
            for c in ranked
            if c["kind"] == "comparison" and wanted and wanted <= set(c["entities"])
        ]
        if shared:
            ranked = shared
        elif dimension == "comparison":
            ranked = []
        else:
            # Only compare independently supported definitions; never infer a missing difference.
            definitions = {
                c["entities"][0]: c
                for c in reversed(ranked)
                if c["kind"] == "definition"
            }
            ranked = [definitions[i] for i in ids if i in definitions]
            if len(ranked) != len(ids):
                ranked = []
    elif intent == "definition":
        ranked = [
            c
            for c in ranked
            if c["kind"] == "definition" and (not ids or c["entities"][0] in wanted)
        ]
    elif intent == "procedure":
        ranked = [
            c
            for c in ranked
            if c["kind"] == "procedure"
            and (matches_terms(c) or (wanted and dimension == "procedure"))
        ]
    else:
        # Entity-only overlap is insufficient evidence for an arbitrary question about it.
        alias_terms = {norm(a) for i in ids for a in catalogue[i]["aliases"]}
        ranked = [
            c
            for c in ranked
            if any(
                norm(term) in question and norm(term) not in alias_terms
                for term in c["terms"]
            )
        ]

    if trial:
        trial.eligible.update(c["id"] for c in ranked)
    trace["candidates"] = {
        "budget": budget,
        "retrieved": len(candidates),
        "eligible": len(ranked),
    }
    return Retrieval(
        intent,
        ids,
        catalogue,
        evidence,
        paths,
        ranked,
        {c["id"]: affinity(c) for c in ranked},
    )
