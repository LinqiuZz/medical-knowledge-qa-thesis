"""Fetch first-pass candidates once per request and revision set.

Keep route-specific filtering, scores, retries, and evidence review independent.
No database transaction spans the graph read or a remote call.
"""

import re
from dataclasses import dataclass, field
from time import perf_counter

from fastapi import HTTPException

from . import rerank, sag2, store, vector_index
from .decision import decide_rerank, route
from .graph import GraphUnavailable, KnowledgeGraph
from .planning import Gap
from .terms import norm


@dataclass
class Recall:
    graph: KnowledgeGraph
    lexical: dict = field(default_factory=dict)
    rows: dict = field(default_factory=dict)
    vectors: dict = field(default_factory=dict)


@dataclass
class Candidates:
    cards: list[dict]
    ranking: dict
    paths: dict


def collect(q, recall, query, articles, catalogue, evidence, trace, *, trial=None):
    ids, intent, plan = query.ids, query.intent, query.path
    steps = len(plan.steps) if plan else 0
    before_decision = perf_counter()
    decision = route(q, ids, intent, steps=steps)
    trace["decision_ms"] = round((perf_counter() - before_decision) * 1000, 2)
    calls = trace["retrieval_api_calls"] = {
        "jev_route": decision.get("calls", 0), "jev_rerank": 0, "qwen": 0,
    }
    mode = decision["mode"]
    trace.update(
        selected=mode, decision=decision, entities=ids, intent=intent, steps=steps
    )
    budget = q.candidate_limit
    search_text = q.question
    phrases = ()
    for ident in ids:
        aliases = catalogue[ident]["aliases"]
        # In Chinese lookups the English expansion is a term, not a bag
        # of independent words (e.g. "mitral valve" vs all kinds of valves).
        if (
            len(ids) == 1
            and intent == "definition"
            and any(
                re.fullmatch(r"[\u3400-\u9fff]{3,}", alias)
                and norm(q.question).rstrip("?。!") == norm(alias) + "是什么"
                for alias in aliases
            )
        ):
            phrases = tuple(a for a in aliases if a.isascii() and " " in a)
        search_text += " " + " ".join(a for a in aliases if a not in phrases)
    retrieval_start = perf_counter()
    reused = trace["reused"] = []
    revisions = frozenset(articles)
    comparison = (
        tuple(ids) if intent == "comparison" and len(ids) > 1
        and all(catalogue[i]["kind"] == "波形" for i in ids) else ()
    )
    key = revisions, search_text, phrases, budget, comparison
    with store.database() as db:
        if set(articles) != store.active_ids(db):
            return Gap("insufficient", "检索期间资料发生变化，请重新查询。")
        if trial and trial.vector_only:
            lexical = []
        elif key in recall.lexical:
            reused.append("bm25")
            lexical = recall.lexical[key]
        else:
            recall.lexical[key] = store.lexical(db, search_text, budget, phrases, comparison)
            lexical = recall.lexical[key]
    original_lexical = lexical
    semantic = (
        q.semantic
        if q.semantic is not None
        else q.mode in {"auto", "hybrid"} and q.decision == "jev"
    )
    if semantic and mode != "sag":
        text = q.question + (
            " " + catalogue[q.context_entity]["name"] if q.context_entity else ""
        )
        vkey = (revisions, text, budget)
        if vkey not in recall.vectors:
            recall.vectors[vkey] = vector_index.search(text, evidence, budget)
        else:
            reused.append("vector")
        hits, metadata = recall.vectors[vkey]
        trace["vectors"] = metadata
        if hits:
            with store.database() as db:
                if set(articles) != store.active_ids(db):
                    return Gap("insufficient", "向量检索期间资料发生变化，请重新查询。")
            lexical = sag2.combine(lexical, [{"id": pid} for pid in hits])[:budget]
    ranking = {pid: i for i, pid in enumerate(lexical)}
    graphrows = []
    if trial and mode == "sag" and not trial.use_graph(q, ids, intent):
        mode = "rag"
        trace.update(selected=mode)
    if mode in {"sag", "fusion", "hybrid"}:
        try:
            graph_key = revisions, tuple(ids), budget
            if graph_key in recall.rows:
                reused.append("graph")
            else:
                recall.rows[graph_key] = recall.graph.retrieve(
                    ids, list(articles), budget
                )
            graphrows = recall.rows[graph_key]
        except GraphUnavailable as error:
            if q.mode != "auto":
                raise HTTPException(503, str(error)) from error
            mode = "sag2" if mode == "hybrid" else "rag"
            trace.update(selected=mode, fallback="graph_unavailable")
    if trial:
        candidates, paths = trial.search(
            q, ids, intent, evidence, lexical, graphrows, recall.graph
        )
        trace["retrieval_ms"] = round((perf_counter() - retrieval_start) * 1000, 3)
        if candidates is None:
            return Gap("clarify", "请补充具体的检查或术语名称。")
        return Candidates(
            [evidence[pid] for pid in candidates if pid in evidence],
            {pid: i for i, pid in enumerate(candidates)},
            paths,
        )
    candidates = [r["id"] for r in graphrows] if mode == "sag" else lexical
    if mode in {"fusion", "hybrid"}:
        candidates = sag2.combine(lexical, graphrows)[:budget]
        trace["fusion"] = {
            "bm25": len(original_lexical),
            "graph": len(graphrows),
            "shared": len(set(original_lexical) & {r["id"] for r in graphrows}),
        }
    policy = q.rerank
    if policy is None:
        policy = "jev" if semantic and q.decision == "jev" and rerank.enabled() else False
    if policy and mode in {"rag", "hybrid", "sag"} and not trace.get("fallback"):
        with store.database() as db:
            if set(articles) != store.active_ids(db):
                return Gap("insufficient", "重排前资料已更新，请重新查询。")
        run = policy is True
        if policy == "jev":
            gate = trace["rerank_decision"] = (
                decide_rerank(q, query, mode, candidates, evidence)
                if rerank.enabled() else {"status": "missing_reranker", "calls": 0}
            )
            calls["jev_rerank"] = gate["calls"]
            run = gate.get("choice") == "rerank" and gate["status"] == "ready"
        if run:
            if policy == "jev":
                with store.database() as db:
                    if set(articles) != store.active_ids(db):
                        return Gap("insufficient", "决策期间资料已更新，请重新查询。")
            candidates, trace["rerank"] = rerank.rank(q.question, candidates, evidence)
            calls["qwen"] = int(trace["rerank"]["status"] not in {"too_few", "missing_key"})
            ranking = {pid: i for i, pid in enumerate(candidates)}
    if mode in {"hybrid", "sag2"}:
        with store.database() as db:
            if set(articles) != store.active_ids(db):
                return Gap("insufficient", "扩展前资料已更新，请重新查询。")
            candidates = sag2.search(
                db,
                q.question,
                candidates,
                ids,
                intent,
                evidence,
                catalogue,
                budget,
                plan,
                trace,
                scorer=q.scorer,
                endpoint_lookup=q.endpoint_lookup,
                relation_lookup=q.endpoint_lookup
                if q.relation_lookup is None
                else q.relation_lookup,
            )
    if mode in {"fusion", "hybrid", "sag2"}:
        ranking = {pid: i for i, pid in enumerate(candidates)}
    paths = {r["id"]: r["paths"] for r in graphrows}
    candidates = [evidence[pid] for pid in candidates if pid in evidence]
    trace["retrieval_ms"] = round((perf_counter() - retrieval_start) * 1000, 3)
    return Candidates(candidates, ranking, paths)
