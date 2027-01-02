"""Fetch first-pass candidates once per request and revision set.

Keep route-specific filtering, scores, retries, and evidence review independent.
No database transaction spans the graph read or a remote call.
"""

import os
import re
from collections import Counter
from dataclasses import dataclass, field
from time import perf_counter

from fastapi import HTTPException

from . import chain, entity_roles, rerank, sag2, store, vector_index
from .decision import decide_rerank, route
from .graph import GraphUnavailable, KnowledgeGraph
from .planning import Gap
from .terms import norm
from .recall_ledger import build_recall_ledger, fusion_provenance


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


def _lexical_input(question, query, catalogue):
    """Expand aliases in source order and keep definition phrases intact."""
    ids, intent = query.ids, query.intent
    search_text = question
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
                and norm(question).rstrip("?。!") == norm(alias) + "是什么"
                for alias in aliases
            )
        ):
            phrases = tuple(a for a in aliases if a.isascii() and " " in a)
        search_text += " " + " ".join(a for a in aliases if a not in phrases)
    for ident in query.context:
        search_text += " " + " ".join(catalogue[ident]["aliases"])
    return search_text, phrases


def _plain_definition(question, aliases, *, resumed=False):
    """A predicted definition intent alone cannot rule out extra constraints."""
    text = norm(question).rstrip("?。!")
    # After excluding a different topic the planner keeps the resumption
    # marker in the positive clause. The remainder must still match in full.
    if resumed:
        text = re.sub(r"^(?:(?:只|仅|单)(?:想|需要|要)?问|而是(?:问)?)", "", text, count=1)
    for alias in aliases:
        term = norm(alias)
        if not term:
            continue
        if text in ("请解释" + term, "请说明" + term, "请介绍" + term, "什么是" + term):
            return True
        if re.fullmatch(
            rf"(?:我?想(?:了解|问|知道)|请问)?{re.escape(term)}"
            r"(?:是什么(?:意思)?|指什么|的?(?:含义|定义)(?:是什么)?)呢?",
            text,
        ):
            return True
    return False


def _first_round(lexical, vector, budget):
    pool = sag2.combine(lexical, [{"id": pid} for pid in vector])[:budget]
    kept = set(pool)
    return pool, [pid for pid in vector if pid in kept]


def _three_way_rrf(lexical, vector, graphrows, budget):
    """Each channel votes once per ID. Ties retain channel and first-hit order."""
    raw = {"lexical": lexical, "vector": vector, "graph": [r["id"] for r in graphrows]}
    inputs = {name: list(dict.fromkeys(ids)) for name, ids in raw.items()}
    scores = Counter()
    for ids in inputs.values():
        for rank, pid in enumerate(ids, 1):
            scores[pid] += 1 / (60 + rank)
    selected = sorted(scores, key=scores.get, reverse=True)[:budget]
    return selected, {
        "strategy": "three_way_rrf",
        "bm25": len(lexical),
        "vector": len(vector),
        "graph": len(graphrows),
        "shared": len(set(lexical) & set(raw["graph"])),
        "raw_hits": {key: list(ids) for key, ids in raw.items()},
        **fusion_provenance(inputs, selected),
    }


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
    search_text, phrases = _lexical_input(q.question, query, catalogue)
    retrieval_start = perf_counter()
    reused = trace["reused"] = []
    revisions = frozenset(articles)
    comparison = tuple(ids) if intent == "comparison" and len(ids) > 1 else ()
    # Replay-only: widen exactly the first BM25 read on an explicit local
    # SAG2 chain. Do not change trial, follow-up, hybrid or vector inputs.
    prescreen = (sag2.wide_initial.get() and trial is None and mode == q.mode == "sag2"
                 and q.decision == "local" and q.scorer == "rules" and not q.semantic
                 and not q.context_entity and len(ids) == 1 and bool(steps))
    first_limit = sag2.INITIAL_LIMIT if prescreen else budget
    key = revisions, search_text, phrases, first_limit, comparison
    with store.database() as db:
        if set(articles) != store.request_active_ids(db):
            return Gap("insufficient", "检索期间资料发生变化，请重新查询。")
        if trial and trial.vector_only:
            lexical = []
        elif key in recall.lexical:
            reused.append("bm25")
            lexical = recall.lexical[key]
        else:
            recall.lexical[key] = store.lexical(db, search_text, first_limit, phrases, comparison)
            lexical = recall.lexical[key]
    original_lexical = lexical
    round1_lexical = list(lexical)
    defer_fusion = False
    vector_hits = []
    round1_vector_survived = []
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
            vector_hits = list(hits)
            with store.database() as db:
                if set(articles) != store.request_active_ids(db):
                    return Gap("insufficient", "向量检索期间资料发生变化，请重新查询。")
            # Keep the original first round wherever a later rewrite depends on it.
            defer_fusion = (
                os.getenv("HEARTQA_THREE_WAY_RRF") == "1"
                and mode in {"fusion", "hybrid"}
                and trial is None and not plan and bool(lexical)
                and intent != "chain"
                and not comparison
                and not (len(ids) == 1 and intent == "definition")
            )
            if not defer_fusion:
                lexical, round1_vector_survived = _first_round(lexical, vector_hits, budget)
                round1_lexical = list(lexical)
    # A follow-up chain starts from the entity just discussed.  Resolve the
    # next entity from the already-published relations, then do a second
    # bounded lexical lookup restricted to that endpoint's own passages.  The
    # relation paragraph and the endpoint definition are promoted inside the
    # unchanged final candidate budget; this is a two-hop lookup, not a larger
    # final candidate pool.
    if (
        query.path
        and ids
        and q.context_entity == ids[0]
        and not (trial and trial.vector_only)
    ):
        all_cards = list(evidence.values())
        _, edges, missing = chain.follow(query.path, ids[0], all_cards)
        support = [
            edge["support"]
            for edge in edges
            if edge.get("support") in evidence
        ]
        target = None
        if edges:
            last = edges[-1]
            target = (
                last["from"] if query.path.steps[-1].reverse else last["to"]
            )
        target_hits = []
        if target in catalogue:
            expanded = search_text + " " + " ".join(catalogue[target]["aliases"])
            if expanded != search_text:
                with store.database() as db:
                    if set(articles) != store.request_active_ids(db):
                        return Gap("insufficient", "检索期间资料发生变化，请重新查询。")
                    ekey = (
                        revisions,
                        "chain",
                        target,
                        expanded,
                        phrases,
                        budget,
                        comparison,
                    )
                    if ekey in recall.lexical:
                        reused.append("bm25_chain")
                        target_hits = recall.lexical[ekey]
                    else:
                        target_hits = store.lexical(
                            db,
                            expanded,
                            budget,
                            phrases,
                            comparison,
                            (target,),
                        )
                        recall.lexical[ekey] = target_hits
        target_cards = [
            pid
            for pid in target_hits
            if pid in evidence
            and evidence[pid]["entities"][0] == target
            and evidence[pid]["kind"] in ("definition", "context")
        ]
        # Definitions first, then contexts; BM25 order is preserved inside
        # each kind.  Reserve one slot for the relation proof paragraph.
        target_cards = [
            pid
            for pid in dict.fromkeys(
                [*target_cards, *target_hits]
            )
            if pid in evidence
            and evidence[pid]["entities"][0] == target
            and evidence[pid]["kind"] in ("definition", "context")
        ]
        target_cards.sort(
            key=lambda pid: (evidence[pid]["kind"] != "definition", target_hits.index(pid))
        )
        room = max(0, budget - len(support))
        focus = [*target_cards[:room], *support]
        focus = list(dict.fromkeys(focus))
        if focus:
            lexical = [
                *focus,
                *(pid for pid in lexical if pid not in focus),
            ][:budget]
        trace["context_chain"] = {
            "target": target,
            "support": support,
            "expanded": bool(target_hits),
            "target_hits": target_cards,
            "missing": missing,
        }
    # A direct definition lookup should not lose the term's own definition to
    # four incidental HPO neighbours in the lexical top-k.  Only reserve a slot
    # when the primary definition is absent; ordering inside the budget and all
    # later filtering are unchanged.
    if (
        len(ids) == 1
        and intent == "definition"
        and not query.path
        and not (trial and trial.vector_only)
    ):
        present = {
            evidence[pid]["entities"][0]
            for pid in lexical
            if pid in evidence
        }
        if ids[0] not in present:
            focus = [
                card["id"]
                for card in evidence.values()
                if card["entities"][0] == ids[0]
                and card["kind"] == "definition"
            ]
            focus = [pid for pid in focus if pid not in lexical]
            if focus:
                lexical = [*focus, *lexical][:budget]
                trace["focus_definition"] = focus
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
    if defer_fusion and not graphrows:
        # A missing graph must reproduce the original two-channel order and trace.
        lexical, round1_vector_survived = _first_round(original_lexical, vector_hits, budget)
        ranking = {pid: i for i, pid in enumerate(lexical)}
        round1_lexical = list(lexical)
        defer_fusion = False
    if trial:
        candidates, paths = trial.search(
            q, ids, intent, evidence, lexical, graphrows, recall.graph
        )
        # Trial.search sets ``channels``.  Copy its channel ids before building
        # the ledger.  The fusion record is the bounded RRF output; the
        # retrieved_by fusion channel is the actual returned candidate order,
        # which rerank or expansion may have changed.
        if hasattr(trial, "channels"):
            channels = trial.channels
            inputs = {
                name: values
                for name, values in channels.items()
                if name != "fusion"
            }
            if "bm25" in inputs:
                inputs["lexical"] = inputs.pop("bm25")
            trace["fusion"] = {
                "bm25": len(inputs.get("lexical") or []),
                "vector": len(inputs.get("vector") or []),
                "graph": len(inputs.get("graph") or []),
                "shared": len(
                    set(inputs.get("lexical") or [])
                    & set(inputs.get("graph") or [])
                ),
            }
            trace["fusion"].update(
                fusion_provenance(inputs, channels.get("fusion") or [])
            )
            if candidates is not None:
                final_ids = [pid for pid in candidates if pid in evidence]
                channels["fusion"] = list(final_ids)
                trace["final_candidates"] = list(final_ids)
            trace["retrieved_by"] = channels
            trace["reranked"] = getattr(trial, "reranked", False)
        trace["retrieval_ms"] = round((perf_counter() - retrieval_start) * 1000, 3)
        trace["recall_ledger"] = build_recall_ledger(
            trace, requested=q.mode, budget=budget
        )
        if candidates is None:
            return Gap("clarify", "请补充具体的检查或术语名称。")
        return Candidates(
            [evidence[pid] for pid in candidates if pid in evidence],
            {pid: i for i, pid in enumerate(candidates)},
            paths,
        )
    candidates = [r["id"] for r in graphrows] if mode == "sag" else lexical
    if defer_fusion:
        candidates, trace["fusion"] = _three_way_rrf(original_lexical, vector_hits, graphrows, budget)
    elif mode in {"fusion", "hybrid"}:
        candidates = sag2.combine(lexical, graphrows)[:budget]
        graph_ids = [r["id"] for r in graphrows]
        # Round-1 survival is frozen before context_chain / focus_definition
        # rewrite the lexical pool.  Later rewrites are reported separately so
        # a focus-dropped vector hit is not misreported as round-1 truncated.
        surviving_lexical_set = set(round1_lexical)
        surviving_vector = [
            pid for pid in round1_vector_survived if pid in surviving_lexical_set
        ]
        surviving_bm25 = [
            pid for pid in original_lexical if pid in surviving_lexical_set
        ]
        trace["fusion"] = {
            "bm25": len(original_lexical),
            "graph": len(graphrows),
            "shared": len(set(original_lexical) & set(graph_ids)),
            "raw_hits": {
                "lexical": list(original_lexical),
                "vector": list(vector_hits),
                "graph": list(graph_ids),
            },
            "round1_survived": {
                "pool": list(round1_lexical),
                "lexical": surviving_bm25,
                "vector": surviving_vector,
            },
            "round1_truncated": {
                "lexical": [
                    pid for pid in original_lexical if pid not in surviving_lexical_set
                ],
                "vector": [
                    pid for pid in vector_hits if pid not in set(surviving_vector)
                ],
            },
            "post_round1_dropped": {
                "lexical": [
                    pid for pid in round1_lexical if pid not in set(lexical)
                ],
                "vector": [
                    pid for pid in surviving_vector if pid not in set(lexical)
                ],
            },
        }
        fusion_inputs = {"lexical": list(lexical), "graph": list(graph_ids)}
        if vector_hits:
            chain_trace = trace.get("context_chain") or {}
            non_vector = {
                *original_lexical,
                *(chain_trace.get("target_hits") or []),
                *(chain_trace.get("support") or []),
                *(trace.get("focus_definition") or []),
            }
            # Only vector hits that actually survived round-1 truncation into
            # ``lexical`` contributed to round-2 fusion; a vector hit dropped in
            # round 1 and later re-introduced by graph must be attributed only
            # to graph in round 2 (while ``raw_hits['vector']`` preserves the
            # original vector output).
            final_vector = [
                pid for pid in surviving_vector if pid in set(lexical)
            ]
            vector_only = set(final_vector) - non_vector
            fusion_inputs = {
                "lexical": [pid for pid in lexical if pid not in vector_only],
                "vector": final_vector,
                "graph": list(graph_ids),
            }
        trace["fusion"].update(
            fusion_provenance(fusion_inputs, candidates)
        )
    policy = q.rerank
    if policy is None:
        policy = "jev" if semantic and q.decision == "jev" and rerank.enabled() else False
    if policy and mode in {"rag", "hybrid", "sag"} and not trace.get("fallback"):
        with store.database() as db:
            if set(articles) != store.request_active_ids(db):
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
                    if set(articles) != store.request_active_ids(db):
                        return Gap("insufficient", "决策期间资料已更新，请重新查询。")
            candidates, trace["rerank"] = rerank.rank(q.question, candidates, evidence)
            calls["qwen"] = int(trace["rerank"]["status"] not in {"too_few", "missing_key"})
            ranking = {pid: i for i, pid in enumerate(candidates)}
    if mode in {"hybrid", "sag2"}:
        with store.database() as db:
            if set(articles) != store.request_active_ids(db):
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
                plain_definition=(
                    mode == "sag2" and intent == "definition" and len(ids) == 1
                    and not (plan or query.required or query.aspect or query.scope
                             or query.direct or query.property_match or query.excluded
                             or query.context)
                    and _plain_definition(
                        q.question, catalogue[ids[0]]["aliases"],
                        resumed=bool(entity_roles.excluded_entities(q._plan) - set(ids)),
                    )
                ),
                **({"prescreen": True} if prescreen else {}),
                endpoint_lookup=q.endpoint_lookup,
                relation_lookup=q.endpoint_lookup
                if q.relation_lookup is None
                else q.relation_lookup,
            )
    if mode in {"sag", "fusion", "hybrid", "sag2"}:
        ranking = {pid: i for i, pid in enumerate(candidates)}
    paths = {r["id"]: r["paths"] for r in graphrows}
    if not trial:
        followup = trace.get("context_chain") or {}
        trace["reranked"] = bool(trace.get("rerank"))
        trace["retrieved_by"] = {
            "bm25": list(original_lexical),
            "vector": list(vector_hits),
            "graph": [r["id"] for r in graphrows],
            "chain": list(
                dict.fromkeys(
                    [
                        *followup.get("target_hits", []),
                        *followup.get("support", []),
                    ]
                )
            ),
            "focus": list(trace.get("focus_definition", [])),
            "fusion": list(candidates),
        }
    candidates = [evidence[pid] for pid in candidates if pid in evidence]
    trace["final_candidates"] = [card["id"] for card in candidates]
    trace["retrieval_ms"] = round((perf_counter() - retrieval_start) * 1000, 3)
    trace["recall_ledger"] = build_recall_ledger(
        trace, requested=q.mode, budget=budget
    )
    return Candidates(candidates, ranking, paths)
