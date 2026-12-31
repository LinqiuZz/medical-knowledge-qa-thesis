"""Pure helpers for building an ordered recall ledger from an app trace.

This module has no application or benchmark imports.  It is used by the
production app path and re-exported by the offline multihop ablation module.
Keeping it here avoids ``app.recall`` depending on ``benchmarks``.
"""

from __future__ import annotations

import re


# Ordered review vocabulary for a recall ledger.  A trace may skip any stage,
# so this is the explanatory order, not a requirement that all stages exist.
LEDGER_STAGES = (
    "lexical",
    "vector",
    "chain_context",
    "definition_focus",
    "graph",
    "fusion",
    "sag2_initial",
    "sag2_expansion",
    "relation_repair",
    "endpoint_repair",
    "final",
)

LEDGER_LABELS = {
    "lexical": "词项召回",
    "vector": "向量召回",
    "chain_context": "上下文关系召回",
    "definition_focus": "定义补位",
    "graph": "图谱扩展",
    "fusion": "融合",
    "sag2_initial": "SAG2 初始池",
    "sag2_expansion": "SAG2 词项扩展",
    "relation_repair": "关系补查",
    "endpoint_repair": "终点补查",
    "final": "最终候选",
}


def _clean_ids(values):
    """Return unique string ids in first-seen order, without mutating input."""
    if values is None:
        return []
    if isinstance(values, str):
        values = [values]
    return list(dict.fromkeys(str(value) for value in values if value is not None))


def fusion_provenance(inputs, ordered):
    """Describe which input channels put each fused id into the bounded pool.

    ``inputs`` maps a channel name to its ordered ids and ``ordered`` is the
    bounded RRF output.  Only ids and channel names are copied, never text.
    """
    clean = {name: _clean_ids(values) for name, values in (inputs or {}).items()}
    fused = _clean_ids(ordered)
    members = {name: set(values) for name, values in clean.items()}
    contributors = {
        pid: [name for name, values in members.items() if pid in values]
        for pid in fused
    }
    contributor_ids = {
        name: [pid for pid in fused if pid in values]
        for name, values in members.items()
    }
    contributor_ids["overlap"] = [
        pid for pid in fused if len(contributors[pid]) > 1
    ]
    return {
        "ids": fused,
        "inputs": clean,
        "contributors": contributors,
        "contributor_ids": contributor_ids,
    }


def build_recall_ledger(trace, *, requested=None, budget=None, settings=None):
    """Build an ordered, JSON-safe ledger from one retrieval trace.

    Each entry records the stage, the action that changed candidates, its
    upstream sources and the affected passage ids (plus ids-free diagnostics).
    The trace is the one already assembled by ``app.recall.collect``; no
    question text, summary, excerpt or answer is copied into the ledger.

    ``requested`` is the strategy asked for (for example ``sag2``), while
    ``executed`` is the path the trace actually took.  A fallback or a
    non-auto mismatch marks the ledger as degraded so a caller cannot mistake
    the fallback result for a success of the originally requested arm.
    ``settings`` (for example :func:`arm_settings`) is copied when supplied so
    switches such as ``relation_lookup`` are recorded next to the mode.
    """
    trace = trace or {}
    entries = []

    def add(stage, action, ids=(), *, sources=(), detail=None):
        entry = {
            "seq": len(entries) + 1,
            "stage": stage,
            "label": LEDGER_LABELS.get(stage, stage),
            "action": action,
            "ids": _clean_ids(ids),
            "sources": list(sources),
        }
        if detail is not None:
            entry["detail"] = detail
        entries.append(entry)

    retrieved = trace.get("retrieved_by") or {}
    reused = trace.get("reused") or []
    if "bm25" in retrieved:
        add(
            "lexical",
            "bm25",
            retrieved.get("bm25") or [],
            sources=("query",),
            detail={"reused": "bm25" in reused},
        )
    vectors = trace.get("vectors")
    info = vectors if isinstance(vectors, dict) else {}
    # ``retrieved_by`` always carries an empty ``vector`` key after this
    # change, even when semantic retrieval was never requested.  A vector
    # stage is emitted only when ids or real metadata show that it ran.
    if retrieved.get("vector") or info.get("status") is not None:
        add(
            "vector",
            "vector",
            retrieved.get("vector") or [],
            sources=("query",),
            detail={
                "status": info.get("status"),
                "indexed": info.get("indexed"),
                "total": info.get("total"),
            },
        )
    context_chain = trace.get("context_chain")
    if isinstance(context_chain, dict) and context_chain:
        add(
            "chain_context",
            "follow",
            [
                *(context_chain.get("target_hits") or []),
                *(context_chain.get("support") or []),
            ],
            sources=("lexical",),
            detail={
                "target": context_chain.get("target"),
                "missing": context_chain.get("missing"),
                "expanded": bool(context_chain.get("expanded")),
            },
        )
    focus = trace.get("focus_definition")
    if focus:
        add("definition_focus", "focus", focus, sources=("lexical",))

    selected = trace.get("selected")
    graph_ids = retrieved.get("graph")
    if (
        graph_ids
        or selected in {"sag", "fusion", "hybrid"}
        or trace.get("fallback") == "graph_unavailable"
    ):
        add(
            "graph",
            "graph",
            graph_ids or [],
            sources=("entities",),
            detail={"selected": selected, "fallback": trace.get("fallback")},
        )
    fusion = trace.get("fusion")
    if isinstance(fusion, dict):
        fusion_inputs = fusion.get("inputs") or {}
        fusion_sources = ("lexical", "graph")
        if fusion_inputs.get("vector"):
            fusion_sources = ("lexical", "vector", "graph")
        fusion_detail = {
            "bm25": fusion.get("bm25"),
            "graph": fusion.get("graph"),
            "shared": fusion.get("shared"),
        }
        for key in (
            "vector",
            "strategy",
            "contributors",
            "contributor_ids",
            "inputs",
            "raw_hits",
            "round1_survived",
            "round1_truncated",
            "post_round1_dropped",
        ):
            if key in fusion:
                fusion_detail[key] = fusion[key]
        add(
            "fusion",
            "rrf",
            fusion.get("ids") or retrieved.get("fusion") or [],
            sources=fusion_sources,
            detail=fusion_detail,
        )

    expansion = trace.get("expansion")
    if isinstance(expansion, dict) and expansion:
        add("sag2_initial", "initial", expansion.get("initial") or [], sources=("fusion",))
        for index, round_ in enumerate(expansion.get("rounds") or [], 1):
            added = round_.get("added") or []
            add(
                "sag2_expansion",
                f"round_{index}",
                [row.get("passage") for row in added if row.get("passage")],
                sources=("sag2_initial",),
                detail={
                    "seeds": round_.get("seeds") or {},
                    "terms": round_.get("terms") or [],
                    "offered": round_.get("offered") or [],
                },
            )
        for index, join in enumerate(expansion.get("joins") or [], 1):
            add(
                "relation_repair",
                f"join_{index}",
                [join.get("added")],
                sources=("sag2_initial",),
                detail=join,
            )
        endpoint = expansion.get("endpoint")
        if isinstance(endpoint, dict):
            add(
                "endpoint_repair",
                "endpoint",
                [endpoint.get("added")] if endpoint.get("added") else [],
                sources=("relation_repair", "sag2_initial"),
                detail=endpoint,
            )
        add(
            "final",
            "sag2_final",
            trace.get("final_candidates")
            if trace.get("final_candidates") is not None
            else expansion.get("final") or [],
            sources=("sag2_expansion",),
        )
    else:
        add(
            "final",
            "candidates",
            trace.get("final_candidates")
            if trace.get("final_candidates") is not None
            else retrieved.get("fusion") or retrieved.get("bm25") or [],
            sources=("lexical",),
        )

    requested_mode = requested if requested is not None else trace.get("requested")
    executed = selected
    fallback = trace.get("fallback")
    degraded = bool(fallback)
    if requested_mode not in (None, "auto") and executed and requested_mode != executed:
        degraded = True
    result = {
        "requested": requested_mode,
        "executed": executed,
        "degraded": degraded,
        "degradation": fallback,
        "budget": budget,
        "stage_order": [entry["stage"] for entry in entries],
        "entries": entries,
    }
    if settings is not None:
        result["settings"] = dict(settings)
    return result


def _is_published(pid, card, published):
    """Publication is explicit when supplied; otherwise use card metadata."""
    if published is not None:
        if callable(published):
            return bool(published(pid))
        return pid in published
    if "published" in card:
        return bool(card["published"])
    state = card.get("state")
    if state is not None:
        return state == "published"
    return True


def _targets(evidence, entity, step, published, withheld=None):
    """Published targets for one directed step, keeping the support passages."""
    raw = evidence.targets(entity, step) or {}
    kept = {}
    for dst, pids in raw.items():
        allowed = []
        for pid in pids:
            if pid in evidence and _is_published(pid, evidence[pid], published):
                allowed.append(pid)
            elif withheld is not None:
                withheld.append(pid)
        if allowed:
            kept[dst] = sorted(allowed)
    return kept


def _terminal_passages(entity, evidence, plan, published, withheld=None):
    from app.chain import UP

    detail = getattr(plan, "detail", None)
    steps = tuple(getattr(plan, "steps", ()) or ())
    taxonomy_end = bool(steps) and steps[-1].predicate == UP
    found = []
    for pid in sorted(evidence):
        card = evidence[pid]
        entities = card.get("entities") or []
        if not entities or entities[0] != entity:
            continue
        kind = card.get("kind")
        if kind not in ("definition", "context"):
            continue
        if detail and not re.search(detail, card.get("summary") or ""):
            continue
        # Mirror chain.follow's terminal rules so a surface keyword match is
        # not mistaken for a structurally acceptable endpoint.
        if taxonomy_end and kind == "context":
            if not any(
                relation.get("predicate") == UP and relation.get("subject") == entity
                for relation in card.get("relations") or ()
            ):
                continue
        if (
            not taxonomy_end
            and kind != "definition"
            and detail
            and detail not in {"位于|上方|下方|交界", "除极", "复极"}
        ):
            continue
        if not _is_published(pid, card, published):
            if withheld is not None:
                withheld.append(pid)
            continue
        found.append(pid)
    return sorted(found, key=lambda pid: (evidence[pid].get("kind") != "definition", pid))


def audit_multihop(
    plan, anchor, evidence, candidate_ids=None, *, published=None, max_paths=256
):
    """Audit one multi-hop plan against Evidence and a fixed candidate budget.

    The frontier keeps every branch that can still reach a terminal passage in
    the remaining hops.  Dead ends are reported separately (``pruned``); real
    alternatives and multiple valid endpoints are not collapsed to one path.
    A definition terminal never needs an outgoing relation; context terminals
    follow ``chain.follow``'s taxonomy/detail rule (a taxonomy context must
    still carry a matching UP relation).

    ``candidate_ids`` is the final candidate pool for this question (the same
    budget for every ablation arm).  ``path_complete`` is True only when at
    least one structurally valid path has all of its hop supports and its
    terminal in that pool.  It is None when no candidate pool is supplied.
    """
    if not hasattr(evidence, "targets"):
        from app.store import Evidence

        evidence = Evidence(evidence)
    steps = tuple(getattr(plan, "steps", ()) or ())
    candidate_set = None
    if candidate_ids is not None:
        candidate_set = {str(pid) for pid in candidate_ids}

    terminal_cache = {}
    withheld_terminals = {}
    withheld_supports = set()

    def terminal_pids(entity):
        if entity not in terminal_cache:
            withheld = []
            terminal_cache[entity] = _terminal_passages(
                entity, evidence, plan, published, withheld
            )
            if withheld:
                withheld_terminals[entity] = sorted(set(withheld))
        return terminal_cache[entity]

    reachable_memo = {}

    def reachable(entity, index):
        key = (entity, index)
        if key in reachable_memo:
            return reachable_memo[key]
        if index == len(steps):
            answer = bool(terminal_pids(entity))
        else:
            blocked = []
            choices = _targets(evidence, entity, steps[index], published, blocked)
            withheld_supports.update(blocked)
            answer = any(reachable(dst, index + 1) for dst in choices)
        reachable_memo[key] = answer
        return answer

    hops = []
    frontier = [anchor]
    for index, step in enumerate(steps):
        choices = {}
        viable = {}
        pruned = {}
        withheld = {}
        next_frontier = []
        for entity in frontier:
            blocked = []
            found = _targets(evidence, entity, step, published, blocked)
            withheld_supports.update(blocked)
            choices[entity] = {dst: list(pids) for dst, pids in found.items()}
            good, dead = [], []
            for dst in found:
                if reachable(dst, index + 1):
                    good.append(dst)
                    next_frontier.append(dst)
                else:
                    dead.append(dst)
            viable[entity] = good
            if dead:
                pruned[entity] = dead
            if blocked:
                withheld[entity] = sorted(set(blocked))
        hop = {
            "hop": index + 1,
            "predicate": step.predicate,
            "reverse": bool(step.reverse),
            "frontier": list(frontier),
            "choices": choices,
            "viable": viable,
        }
        if pruned:
            hop["pruned"] = pruned
        if withheld:
            hop["withheld"] = withheld
        hops.append(hop)
        frontier = list(dict.fromkeys(next_frontier))

    raw_proofs = []
    truncated = False

    def walk(entity, index, edges, entities):
        nonlocal truncated
        if len(raw_proofs) >= max_paths:
            truncated = True
            return
        if index == len(steps):
            for terminal in terminal_pids(entity):
                raw_proofs.append((list(edges), list(entities), terminal))
                if len(raw_proofs) >= max_paths:
                    truncated = True
                    return
            return
        step = steps[index]
        for dst, pids in _targets(evidence, entity, step, published).items():
            if not reachable(dst, index + 1):
                continue
            for pid in pids:
                edge = {
                    "from": dst if step.reverse else entity,
                    "to": entity if step.reverse else dst,
                    "predicate": step.predicate,
                    "reverse": bool(step.reverse),
                    "support": pid,
                }
                walk(dst, index + 1, [*edges, edge], [*entities, dst])
                if truncated:
                    return

    walk(anchor, 0, [], [anchor])

    proofs = []
    for edges, entities, terminal in raw_proofs:
        supports = [edge["support"] for edge in edges]
        covered = None
        if candidate_set is not None:
            covered = all(pid in candidate_set for pid in supports) and (
                terminal in candidate_set
            )
        proofs.append(
            {
                "entities": entities,
                "edges": edges,
                "supports": supports,
                "terminal": terminal,
                "covered": covered,
            }
        )

    structural_complete = bool(proofs)
    if candidate_set is None:
        path_complete = None
        hop_coverage = None
        first_gap = None if structural_complete else "no_structural_path"
    else:
        path_complete = any(proof["covered"] for proof in proofs)
        hop_coverage = [
            any(
                all(pid in candidate_set for pid in proof["supports"][: index + 1])
                for proof in proofs
            )
            for index in range(len(steps))
        ]
        if path_complete:
            first_gap = None
        elif not structural_complete:
            first_gap = "no_structural_path"
        else:
            gaps = []
            for proof in proofs:
                for index, pid in enumerate(proof["supports"]):
                    if pid not in candidate_set:
                        gaps.append(index + 1)
                        break
                else:
                    gaps.append("terminal")
            numeric = [gap for gap in gaps if isinstance(gap, int)]
            first_gap = f"hop_{min(numeric)}" if numeric else "terminal"

    endpoints = sorted({proof["entities"][-1] for proof in proofs})
    result = {
        "anchor": anchor,
        "step_count": len(steps),
        "structural_complete": structural_complete,
        "path_complete": path_complete,
        "first_gap": first_gap,
        "endpoints": endpoints,
        "terminals": {endpoint: terminal_pids(endpoint) for endpoint in endpoints},
        "hops": hops,
        "proofs": proofs,
        "candidate_budget": None if candidate_set is None else len(candidate_set),
        "hop_coverage": hop_coverage,
        "truncated": truncated,
    }
    if withheld_terminals:
        result["withheld_terminals"] = withheld_terminals
    if withheld_supports:
        result["withheld_supports"] = sorted(withheld_supports)
    if truncated:
        result["max_paths"] = max_paths
    return result


def build_hop_ledger(
    plan,
    anchor,
    evidence,
    candidate_ids=None,
    *,
    trace=None,
    requested=None,
    budget=None,
    published=None,
    max_paths=256,
    settings=None,
):
    """Per-hop ledger plus, optionally, the ordered retrieval-stage ledger.

    ``hops`` records the frontier, viable choices, pruned dead ends and the
    support id for every directed step.  When ``trace`` is supplied its stage
    ledger is embedded: matching a proof support (or terminal) to an
    entry's ``ids`` yields that passage's recall source and its position in
    the lexical -> graph -> fusion -> relation/endpoint repair sequence.
    """
    result = audit_multihop(
        plan,
        anchor,
        evidence,
        candidate_ids,
        published=published,
        max_paths=max_paths,
    )
    if trace is not None:
        result["recall_ledger"] = build_recall_ledger(
            trace, requested=requested, budget=budget, settings=settings
        )
    return result
