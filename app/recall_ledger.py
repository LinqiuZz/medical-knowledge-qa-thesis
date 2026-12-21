"""Pure helpers for building an ordered recall ledger from an app trace.

This module has no application or benchmark imports.  It is used by the
production app path and re-exported by the offline multihop ablation module.
Keeping it here avoids ``app.recall`` depending on ``benchmarks``.
"""

from __future__ import annotations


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
