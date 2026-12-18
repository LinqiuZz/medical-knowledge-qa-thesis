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
from collections import Counter

from app.recall_ledger import (
    LEDGER_LABELS,
    LEDGER_STAGES,
    audit_multihop,
    build_hop_ledger,
    build_recall_ledger,
)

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

V3_CHAIN_REPORT = "benchmarks/results/v3-p0-20261217/report.md"
HISTORICAL_REFERENCE = {
    "v3_chain": V3_CHAIN_REPORT,
    "text": "既有 v3 报告：SAG2 链题 25/25、BM25 0/25；本轮未重跑，不当作新结果。",
}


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


def _upstream_target_error(record):
    if record.get("target_ok") is False:
        return True
    return record.get("failure_stage") in {
        "upstream_target",
        "target",
        "target_understanding",
    } or record.get("attribution") in {"upstream_target", "target"}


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
    if ledger_hops and len(ledger_hops) == n and all(
        isinstance(item.get("hop_coverage"), list) for item in ledger_hops
    ):
        widths = {len(item["hop_coverage"]) for item in ledger_hops}
        if len(widths) == 1:
            width = next(iter(widths))
            hop_coverage = [
                _ratio(
                    sum(bool(item["hop_coverage"][index]) for item in ledger_hops), n
                )
                for index in range(width)
            ]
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
        "missing": missing,
    }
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
        summary["description"] = ARMS[name]["description"]
        if ARMS[name].get("caveat"):
            summary["caveat"] = ARMS[name]["caveat"]
        summary["budget"] = resolved_budget
        summaries[name] = summary

    present = [name for name in ARM_ORDER if normalized[name]]
    missing_arms = [name for name in ARM_ORDER if not normalized[name]]
    missing_budget = any(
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
        "same_budget": (
            resolved_budget is not None and (budget is not None or not missing_budget)
        ),
        "arms": summaries,
        "missing_arms": missing_arms,
        "historical_reference": dict(HISTORICAL_REFERENCE),
        "note": "仅汇总调用方给出的离线记录；非新实跑，status=unverified 时不得引用为实测。",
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
    lines.append("")
    lines.append(HISTORICAL_REFERENCE["text"])
    if report.get("missing_arms"):
        lines.append("未验证的臂：" + "、".join(report["missing_arms"]) + "。")
    return "\n".join(lines) + "\n"
