"""Offline multi-hop recall ledger and same-budget four-arm ablation report.

This module only reads in-memory, already sanitized records and Evidence.  It
never calls a model, a network service, or the live vector index, and it does
not read question or gold files.  Missing record data is reported as
``unverified`` rather than being filled with zeros or invented numbers.

The frozen v3 report (SAG2 chain questions 25/25, BM25 0/25) is kept only as a
historical citation below.  This module does not rerun it and never claims a
new end-to-end result from synthetic tests.
"""

from __future__ import annotations

import math
import re
from collections import Counter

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

# The four arms use the same candidate budget.  ``sag2`` mirrors the default
# Question flags (both lookups off); ``sag2_lookup`` turns on relation and
# endpoint lookup while keeping every other input and the budget unchanged.
ARMS = {
    "bm25": {
        "label": "纯 BM25",
        "mode": "rag",
        "lookup": False,
        "relation_lookup": False,
        "endpoint_lookup": False,
        "description": "同 candidate_limit 的词法候选池；调用方须关闭路径补位、语义向量与重排。",
    },
    "graph": {
        "label": "图谱",
        "mode": "sag",
        "lookup": False,
        "relation_lookup": False,
        "endpoint_lookup": False,
        "description": "app 的 SAG 图谱候选，同分仍按词法排名。",
        "caveat": "不能称为纯图算法消融（docs/ARCHITECTURE.md 的说明）。",
    },
    "sag2": {
        "label": "SAG2（补查关）",
        "mode": "sag2",
        "lookup": False,
        "relation_lookup": False,
        "endpoint_lookup": False,
        "description": "SAG2 搜索，relation_lookup 与 endpoint_lookup 均为 False。",
    },
    "sag2_lookup": {
        "label": "SAG2（补查开）",
        "mode": "sag2",
        "lookup": True,
        "relation_lookup": True,
        "endpoint_lookup": True,
        "description": "相同 SAG2 与预算，只打开 relation/endpoint 两个补查开关。",
    },
}
ARM_ORDER = ("bm25", "graph", "sag2", "sag2_lookup")

# Every arm fixes these fields so the four-arm comparison cannot be confounded
# by routing, vectors, reranking or generation.  They are explicit here (not
# only in a runner) so a caller can build the matching ``Question``.
_ARM_DEFAULTS = {
    "semantic": False,
    "rerank": False,
    "decision": "local",
    "generator": "extract",
    "scorer": "rules",
}
for _arm in ARMS.values():
    for _field, _value in _ARM_DEFAULTS.items():
        _arm.setdefault(_field, _value)
del _arm, _field, _value


def arm_settings(name):
    """Return the fixed Question fields for one ablation arm (JSON-safe)."""
    if name not in ARMS:
        raise KeyError(name)
    arm = ARMS[name]
    return {
        key: arm[key]
        for key in (
            "mode",
            "semantic",
            "rerank",
            "decision",
            "generator",
            "scorer",
            "endpoint_lookup",
            "relation_lookup",
        )
    }

V3_CHAIN_REPORT = "benchmarks/results/v3-p0-20261217/report.md"
HISTORICAL_REFERENCE = {
    "v3_chain": V3_CHAIN_REPORT,
    "text": "既有 v3 报告：SAG2 链题 25/25、BM25 0/25；仅作历史参照，不替代本轮冻结四臂实测。",
}


def _clean_ids(values):
    """Return unique string ids in first-seen order, without mutating input."""
    if values is None:
        return []
    if isinstance(values, str):
        values = [values]
    return list(dict.fromkeys(str(value) for value in values if value is not None))


def passage_key(card):
    """Return the frozen-suite key (``source.<last id segment>``) for a card.

    Mirrors :func:`benchmarks.retrieval.key` without importing that module:
    ``app.recall`` imports this module on the production path, so a top-level
    benchmark import would create a circular import.
    """
    return f"{card['source']}.{str(card['id']).split('.')[-1]}"


def key_to_pid(cards):
    """Map frozen-suite keys to evidence passage ids without guessing.

    ``cards`` is the evidence ``pid -> card`` mapping from ``store.snapshot``.
    A duplicate key is an error; silently overwriting one would corrupt recall.
    """
    mapping = {}
    for pid, card in cards.items():
        key = passage_key(card)
        if key in mapping and mapping[key] != str(pid):
            raise ValueError(f"duplicate frozen-suite key: {key}")
        mapping[key] = str(pid)
    return mapping


def passage_ids(values, cards):
    """Canonicalize frozen-suite keys or raw passage ids to evidence ids.

    Unknown values raise rather than being dropped: a missing gold key must
    fail loudly, not disappear and inflate the reported recall denominator.
    """
    mapping = key_to_pid(cards)
    result = []
    for value in values or ():
        text = str(value)
        if text in cards:
            pid = text
        elif text in mapping:
            pid = mapping[text]
        else:
            raise KeyError(f"unknown passage or suite key: {text}")
        if pid not in result:
            result.append(pid)
    return result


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
        add(
            "fusion",
            "rrf",
            sources=("lexical", "graph"),
            detail={
                "bm25": fusion.get("bm25"),
                "graph": fusion.get("graph"),
                "shared": fusion.get("shared"),
            },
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
            expansion.get("final") or [],
            sources=("sag2_expansion",),
        )
    else:
        add(
            "final",
            "candidates",
            retrieved.get("fusion") or retrieved.get("bm25") or [],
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


def _trace(record):
    trace = record.get("trace")
    if isinstance(trace, dict):
        return trace
    units = record.get("units") or []
    if units and isinstance(units[0], dict):
        part = units[0].get("trace")
        if isinstance(part, dict):
            return part
    return {}


def _recall_ledgers(record):
    """Return every embedded recall-stage ledger, whatever the row layout."""
    found = []
    trace = _trace(record)
    if isinstance(trace.get("recall_ledger"), dict):
        found.append(trace["recall_ledger"])
    for unit in record.get("units") or []:
        if isinstance(unit, dict):
            unit_trace = unit.get("trace")
            if isinstance(unit_trace, dict) and isinstance(unit_trace.get("recall_ledger"), dict):
                found.append(unit_trace["recall_ledger"])
    if isinstance(record.get("recall_ledger"), dict):
        found.append(record["recall_ledger"])
    for key in ("ledger", "path_ledger", "audit"):
        value = record.get(key)
        if isinstance(value, dict) and isinstance(value.get("recall_ledger"), dict):
            found.append(value["recall_ledger"])
    return found


def degradation_reasons(record):
    """Return explicit evidence that the requested path was not executed.

    A fallback row can still have ``ok=True`` because another route answered.
    That must not be counted as a success of the original arm.  The embedded
    recall ledger records whether the requested route actually ran
    (``degraded`` / requested != executed), so it is checked as its own
    reason too.  Vector metadata in the trace is inspected as well: only a
    ready, complete index is accepted; unavailable/partial/disabled indexes
    are degradations.
    """
    reasons = []
    if record.get("degraded") is True:
        reasons.append("record_degraded")
    declared = record.get("degradations")
    if isinstance(declared, (list, tuple)):
        reasons.extend(str(item) for item in declared)
    elif isinstance(declared, bool):
        if declared:
            reasons.append("degradations")
    elif isinstance(declared, int) and declared > 0:
        reasons.append(f"degradations={declared}")

    trace = _trace(record)
    if trace.get("fallback"):
        reasons.append(str(trace["fallback"]))
    requested = record.get("requested") or trace.get("requested")
    selected = trace.get("selected")
    if requested not in (None, "auto") and selected and requested != selected:
        reasons.append("route_mismatch")

    for recall in _recall_ledgers(record):
        ledger_degraded = recall.get("degraded") is True
        ledger_requested = recall.get("requested")
        ledger_executed = recall.get("executed")
        ledger_mismatch = (
            ledger_requested not in (None, "auto")
            and bool(ledger_executed)
            and ledger_requested != ledger_executed
        )
        if ledger_degraded or ledger_mismatch:
            reasons.append("recall_ledger_degraded")

    vectors = trace.get("vectors") or record.get("vectors")
    if isinstance(vectors, dict):
        status = vectors.get("status")
        if status is not None and status != "ready":
            reasons.append(f"vector_{status}")
        if status == "ready":
            indexed = vectors.get("indexed")
            total = vectors.get("total")
            if isinstance(indexed, int) and isinstance(total, int) and indexed < total:
                reasons.append("vector_partial")
    return list(dict.fromkeys(reasons))


def effective_success(record):
    """A strict pass only when it is not a degraded proxy for another path."""
    return record.get("ok") is True and not degradation_reasons(record)


def _first_gap(record):
    if isinstance(record.get("first_gap"), str):
        return record["first_gap"]
    for key in ("ledger", "path_ledger", "audit"):
        value = record.get(key)
        if isinstance(value, dict) and isinstance(value.get("first_gap"), str):
            return value["first_gap"]
    return None


def _path_complete(record):
    if isinstance(record.get("path_complete"), bool):
        return record["path_complete"]
    for key in ("ledger", "path_ledger", "audit"):
        value = record.get(key)
        if isinstance(value, dict) and isinstance(value.get("path_complete"), bool):
            return value["path_complete"]
    return None


def _has_gap(record):
    """Whether this row actually carries a gap verdict (even a clean None)."""
    if "first_gap" in record:
        return True
    for key in ("ledger", "path_ledger", "audit"):
        value = record.get(key)
        if isinstance(value, dict) and "first_gap" in value:
            return True
    return False


UPSTREAM_TARGET_STAGES = frozenset(
    {
        "upstream_target",
        "target",
        "target_understanding",
        # benchmarks/independent_v3_eval.py calls a planning-level failure
        # ``planning_clarify`` and stores it in ``primary_failure_stage`` /
        # ``failure_stages``.  Both spellings must be isolated here.
        "planning_clarify",
        "planning_target",
    }
)


def _upstream_target_error(record):
    """Whether a row failed before recall because the target was resolved badly.

    An explicit ``target_ok`` wins.  Otherwise accept the single-stage and the
    independent_v3_eval multi-stage spellings so callers need no side table.
    """
    if record.get("target_ok") is False:
        return True
    if record.get("target_ok") is True:
        return False
    if record.get("failure_stage") in UPSTREAM_TARGET_STAGES:
        return True
    if record.get("primary_failure_stage") in UPSTREAM_TARGET_STAGES:
        return True
    stages = record.get("failure_stages")
    if isinstance(stages, (list, tuple, set)) and any(
        stage in UPSTREAM_TARGET_STAGES for stage in stages
    ):
        return True
    return record.get("attribution") in {"upstream_target", "target"}


def _ms(record):
    for key in ("ms", "retrieval_ms"):
        value = record.get(key)
        if isinstance(value, (int, float)) and math.isfinite(value):
            return float(value)
    return None


def _quantile(values, q):
    if not values:
        return None
    ordered = sorted(values)
    return round(ordered[max(0, math.ceil(q * len(ordered)) - 1)], 3)


def _ratio(part, total):
    return round(part / total, 4) if total else None


def _record_budget(record):
    for key in ("budget", "candidate_limit"):
        value = record.get(key)
        if isinstance(value, int) and value > 0:
            return value
    return None


def summarize_arm(rows):
    """Aggregate sanitized offline rows; unavailable metrics stay None.

    A metric is reported only when every row supplies its field (candidate and
    gold, ``ok``, latency, a gap verdict via ``first_gap``/ledger).  If any
    row lacks it, that metric is None and named in ``missing`` instead of
    being silently computed on a smaller denominator.
    """
    rows = list(rows)
    n = len(rows)
    missing = []
    candidate_hits = candidate_total = 0
    candidate_rows = 0
    path_values = []
    ok_values = []
    ms_values = []
    degradations = 0
    degraded_rows = 0
    ignored_successes = 0
    upstream_target_errors = 0
    gap_counts = Counter()
    gap_rows = 0
    ledger_hops = []

    for row in rows:
        gold = row.get("gold", row.get("expected"))
        candidates = row.get("candidate", row.get("candidates"))
        if isinstance(gold, (list, tuple)) and isinstance(candidates, (list, tuple, set)):
            candidate_rows += 1
            candidate_total += len(gold)
            candidate_hits += len(set(gold) & set(candidates))
        path_value = _path_complete(row)
        if path_value is not None:
            path_values.append(path_value)
        if "ok" in row:
            ok_values.append(bool(row["ok"]))
        value = _ms(row)
        if value is not None:
            ms_values.append(value)
        reasons = degradation_reasons(row)
        if reasons:
            degraded_rows += 1
            degradations += len(reasons)
        if row.get("ok") is True and reasons:
            ignored_successes += 1
        if _upstream_target_error(row):
            upstream_target_errors += 1
        if _has_gap(row):
            gap_rows += 1
        gap = _first_gap(row)
        if gap:
            gap_counts[gap] += 1
        ledger = next(
            (row.get(key) for key in ("ledger", "path_ledger", "audit") if isinstance(row.get(key), dict)),
            None,
        )
        if ledger is not None:
            ledger_hops.append(ledger)

    candidate_complete = n > 0 and candidate_rows == n
    path_metric_complete = n > 0 and len(path_values) == n
    ok_complete = n > 0 and len(ok_values) == n
    ms_complete = n > 0 and len(ms_values) == n
    gaps_complete = n > 0 and gap_rows == n
    if not candidate_complete:
        missing.append("candidate_recall")
    if not path_metric_complete:
        missing.append("path_complete")
    if not ok_complete:
        missing.append("strict_pass")
    if not ms_complete:
        missing.append("latency")
    if not gaps_complete:
        missing.append("gaps")
    hop_coverage = None
    hop_coverage_n = None
    if ledger_hops and len(ledger_hops) == n and all(
        isinstance(item.get("hop_coverage"), list) for item in ledger_hops
    ):
        # The frozen chain subset mixes two- and three-hop questions.  Each
        # depth has its own applicable denominator, so a two-hop row is not
        # counted as a missed third hop.
        width = max(len(item["hop_coverage"]) for item in ledger_hops)
        hop_coverage = []
        hop_coverage_n = []
        for index in range(width):
            applicable = [
                item["hop_coverage"][index]
                for item in ledger_hops
                if len(item["hop_coverage"]) > index
            ]
            hop_coverage.append(_ratio(sum(bool(value) for value in applicable), len(applicable)))
            hop_coverage_n.append(len(applicable))
    if hop_coverage is None:
        missing.append("hop_coverage")

    passed = sum(1 for row in rows if effective_success(row))
    path_rows = sum(1 for value in path_values if value)
    raw_ok = sum(bool(value) for value in ok_values)
    summary = {
        "label": None,
        "status": "complete" if n and not missing else "partial" if n else "unverified",
        "n": n,
        "candidate_recall": _ratio(candidate_hits, candidate_total) if candidate_complete else None,
        "candidate_hits": candidate_hits if candidate_complete else None,
        "candidate_total": candidate_total if candidate_complete else None,
        "path_complete": _ratio(path_rows, n) if path_metric_complete else None,
        "path_complete_rows": path_rows if path_metric_complete else None,
        "strict_pass": _ratio(passed, n) if ok_complete else None,
        "strict_pass_rows": passed if ok_complete else None,
        "raw_ok_rows": raw_ok if ok_complete else None,
        "ignored_degraded_successes": ignored_successes,
        "p50_ms": _quantile(ms_values, 0.50) if ms_complete else None,
        "p95_ms": _quantile(ms_values, 0.95) if ms_complete else None,
        "degradations": degradations,
        "degraded_rows": degraded_rows,
        "upstream_target_errors": upstream_target_errors,
        "gaps": dict(gap_counts) if gaps_complete else None,
        "hop_coverage": hop_coverage,
        "hop_coverage_n": hop_coverage_n,
        "missing": missing,
    }

    # Isolation view: the same metrics with upstream target errors removed
    # from the denominator.  The all-row score above stays untouched so the
    # upstream error count remains visible next to it.
    clean_rows = [row for row in rows if not _upstream_target_error(row)]
    clean_n = len(clean_rows)
    clean_missing = [] if clean_n else ["no_non_upstream_rows"]
    clean_hits = clean_total = clean_candidate_rows = 0
    clean_paths = []
    clean_ok = []
    clean_ms = []
    for row in clean_rows:
        gold = row.get("gold", row.get("expected"))
        candidates = row.get("candidate", row.get("candidates"))
        if isinstance(gold, (list, tuple)) and isinstance(candidates, (list, tuple, set)):
            clean_candidate_rows += 1
            clean_total += len(gold)
            clean_hits += len(set(gold) & set(candidates))
        path_value = _path_complete(row)
        if path_value is not None:
            clean_paths.append(path_value)
        if "ok" in row:
            clean_ok.append(bool(row["ok"]))
        value = _ms(row)
        if value is not None:
            clean_ms.append(value)
    if clean_n and clean_candidate_rows != clean_n:
        clean_missing.append("candidate_recall")
    if clean_n and len(clean_paths) != clean_n:
        clean_missing.append("path_complete")
    if clean_n and len(clean_ok) != clean_n:
        clean_missing.append("strict_pass")
    if clean_n and len(clean_ms) != clean_n:
        clean_missing.append("latency")
    clean_passed = sum(1 for row in clean_rows if effective_success(row))
    summary.update(
        {
            "clean_n": clean_n,
            "clean_candidate_recall": (
                _ratio(clean_hits, clean_total)
                if clean_n and clean_candidate_rows == clean_n
                else None
            ),
            "clean_path_complete": (
                _ratio(sum(clean_paths), clean_n)
                if clean_n and len(clean_paths) == clean_n
                else None
            ),
            "clean_strict_pass": (
                _ratio(clean_passed, clean_n)
                if clean_n and len(clean_ok) == clean_n
                else None
            ),
            "clean_p50_ms": (
                _quantile(clean_ms, 0.50) if clean_n and len(clean_ms) == clean_n else None
            ),
            "clean_p95_ms": (
                _quantile(clean_ms, 0.95) if clean_n and len(clean_ms) == clean_n else None
            ),
            "clean_missing": clean_missing,
        }
    )
    return summary


def build_four_arm_report(records, *, budget=None):
    """Summarize four arms on the same frozen rows and the same candidate budget.

    ``records`` maps an arm name to a list of already sanitized scoring rows.
    A row may be an existing evaluation record (``id``, ``gold``, ``candidate``,
    ``ok``, ``ms``, ``degradations``) optionally with ``trace``, ``ledger`` or
    ``path_complete``.  No record means an explicit ``unverified`` report,
    never a zero score.  Callers must not pass question text or model output.
    """
    arms = records or {}
    if not isinstance(arms, dict):
        raise TypeError("records must map arm name to a list of rows")
    unknown = sorted(set(arms) - set(ARMS))
    if unknown:
        raise ValueError(f"unknown arm(s): {unknown}")
    normalized = {name: list(arms.get(name) or []) for name in ARM_ORDER}
    if not any(normalized.values()):
        return {
            "status": "unverified",
            "reason": "没有提供离线记录：未验证，不声明收益。",
            "budget": budget,
            "same_budget": None,
            "arms": {},
            "missing_arms": list(ARM_ORDER),
            "historical_reference": dict(HISTORICAL_REFERENCE),
        }

    declared = set()
    for rows in normalized.values():
        for row in rows:
            value = _record_budget(row)
            if value is not None:
                declared.add(value)
    if len(declared) > 1:
        raise ValueError(f"同预算对比要求所有记录使用相同预算，收到 {sorted(declared)}")
    if budget is not None and declared and declared != {budget}:
        raise ValueError(f"同预算对比参数 budget={budget} 与记录预算 {sorted(declared)} 不一致")
    resolved_budget = budget if budget is not None else (next(iter(declared)) if declared else None)
    if resolved_budget is not None:
        for rows in normalized.values():
            for row in rows:
                candidates = row.get("candidate", row.get("candidates"))
                if isinstance(candidates, (list, tuple, set)) and len(candidates) > resolved_budget:
                    raise ValueError("候选数超过统一候选预算")

    ids_by_arm = {}
    for name, rows in normalized.items():
        ids = {row.get("id") for row in rows if row.get("id") is not None}
        if ids or rows:
            ids_by_arm[name] = ids
    nonempty = {name: ids for name, ids in ids_by_arm.items() if normalized.get(name)}
    if len(nonempty) > 1 and len({frozenset(ids) for ids in nonempty.values()}) > 1:
        raise ValueError("四个消融臂必须使用同一组题目；题目 id 不一致")
    if len({len(normalized[name]) for name in nonempty}) > 1:
        raise ValueError("四个消融臂必须使用相同数量的题目；行数不一致")

    summaries = {}
    for name in ARM_ORDER:
        rows = normalized[name]
        if not rows:
            summaries[name] = {
                "label": ARMS[name]["label"],
                "status": "unverified",
                "n": 0,
            }
            continue
        summary = summarize_arm(rows)
        summary["label"] = ARMS[name]["label"]
        summary["mode"] = ARMS[name]["mode"]
        summary["lookup"] = ARMS[name]["lookup"]
        summary["relation_lookup"] = ARMS[name]["relation_lookup"]
        summary["endpoint_lookup"] = ARMS[name]["endpoint_lookup"]
        summary.update(arm_settings(name))
        summary["description"] = ARMS[name]["description"]
        if ARMS[name].get("caveat"):
            summary["caveat"] = ARMS[name]["caveat"]
        summary["budget"] = resolved_budget
        summaries[name] = summary

    present = [name for name in ARM_ORDER if normalized[name]]
    missing_arms = [name for name in ARM_ORDER if not normalized[name]]
    missing_budget_rows = sum(
        _record_budget(row) is None
        for rows in normalized.values()
        for row in rows
    )
    status = "offline_only" if not missing_arms else "partial"
    if not present:
        status = "unverified"
    return {
        "status": status,
        "budget": resolved_budget,
        # An explicit ``budget`` argument cannot paper over rows that do not
        # declare their own candidate budget; same_budget means verified.
        "same_budget": resolved_budget is not None and not missing_budget_rows,
        "missing_budget_rows": missing_budget_rows,
        "arms": summaries,
        "missing_arms": missing_arms,
        "historical_reference": dict(HISTORICAL_REFERENCE),
        "note": "汇总所给记录；未验证的臂不得引用为实测，历史参照不当作新结果。",
    }


def render_report(report):
    """Render the small markdown table; unverified data is never a number."""
    lines = ["## 多跳召回四臂离线报告", ""]
    if report.get("status") == "unverified":
        lines.append("未验证：没有提供离线记录，不声明任何收益。")
        lines.append("")
        lines.append(HISTORICAL_REFERENCE["text"])
        return "\n".join(lines) + "\n"
    lines.append(
        f"统一候选预算：{report.get('budget')}；题目一致：{report.get('same_budget')}。"
    )
    lines.append("")
    lines.append("| 臂 | n | 候选召回 | 完整路径 | 严格通过 | P50 ms | P95 ms | 降级 | 上游目标错误 |")
    lines.append("|---|---:|---:|---:|---:|---:|---:|---:|---:|")
    for name in ARM_ORDER:
        item = report["arms"].get(name)
        if not item or item.get("status") == "unverified":
            lines.append(f"| {ARMS[name]['label']} | 未验证 | | | | | | | |")
            continue
        def pct(value):
            return "未验证" if value is None else f"{value:.1%}"
        lines.append(
            "| {label} | {n} | {recall} | {path} | {passed} | {p50} | {p95} | {deg} | {up} |".format(
                label=item.get("label", name),
                n=item.get("n"),
                recall=pct(item.get("candidate_recall")),
                path=pct(item.get("path_complete")),
                passed=pct(item.get("strict_pass")),
                p50="未验证" if item.get("p50_ms") is None else item["p50_ms"],
                p95="未验证" if item.get("p95_ms") is None else item["p95_ms"],
                deg=item.get("degradations"),
                up=item.get("upstream_target_errors"),
            )
        )
        if item.get("upstream_target_errors"):
            lines.append(
                "- {label} 剔除上游目标错误后：n={n}，严格通过={passed}，完整路径={path}。".format(
                    label=item.get("label", name),
                    n=item.get("clean_n"),
                    passed=pct(item.get("clean_strict_pass")),
                    path=pct(item.get("clean_path_complete")),
                )
            )
    lines.append("")
    lines.append(HISTORICAL_REFERENCE["text"])
    if report.get("missing_arms"):
        lines.append("未验证的臂：" + "、".join(report["missing_arms"]) + "。")
    return "\n".join(lines) + "\n"
