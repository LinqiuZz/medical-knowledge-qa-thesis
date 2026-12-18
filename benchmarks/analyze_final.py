"""Build reproducible summaries for the final retrieval/hybrid evaluation report.

This script is read-only for the source results.  It writes the derived
CSV/JSON artifacts under ``benchmarks/results/retrieval-optimization/
final-20261217`` and never loads credentials or contacts a model provider.
"""

import csv
import json
import shutil
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FINAL = ROOT / "benchmarks" / "results" / "retrieval-optimization" / "final-20261217"
INDEPENDENT = FINAL / "independent100"
MODEL_ARMS = ROOT / "benchmarks" / "results" / "retrieval-optimization" / "model-arms"
AF = MODEL_ARMS / "af.json"


def read(path):
    return json.loads(Path(path).read_text("utf8"))


def save(path, value):
    Path(path).parent.mkdir(parents=True, exist_ok=True)
    Path(path).write_text(
        json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf8"
    )


def write_csv(path, rows, fieldnames=None):
    Path(path).parent.mkdir(parents=True, exist_ok=True)
    rows = list(rows)
    if fieldnames is None:
        fieldnames = list(rows[0]) if rows else []
    with Path(path).open("w", encoding="utf-8-sig", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=fieldnames, extrasaction="ignore")
        writer.writeheader()
        writer.writerows(rows)


def ratio(count, total):
    return {
        "count": count,
        "total": total,
        "rate": round(count / total, 4) if total else None,
    }


def copy_evidence(source, target):
    Path(target).parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(source, target)


def unit_metrics(rows, labels):
    """Same positional, annotated-subquestion scoring as benchmarks.optimization.

    The final summary is kept separate from whole-question scoring because
    allocation to a subquestion can be wrong while the whole citation set is
    correct.
    """

    targets = hits = correct = claims = wrong = complete = total = expected = 0
    paths = linked = answered = false_clarify = 0
    for row in rows:
        gold = labels.get(row["id"])
        if not gold:
            continue
        answered += 1
        actual = row["units"]
        false_clarify += any(unit["status"] == "clarify" for unit in actual)
        chain = True
        unit_ok = []
        for index in range(max(len(gold), len(actual))):
            expected_unit = gold[index] if index < len(gold) else {}
            unit = actual[index] if index < len(actual) else {}
            want = set(expected_unit.get("gold", []))
            got = set(unit.get("direct", []))
            total += 1
            expected += len(want)
            hits += len(want & set(unit.get("eligible", [])))
            targets += bool(expected_unit) and set(expected_unit["targets"]) == set(
                unit.get("targets", [])
            )
            correct += len(want & got)
            claims += len(got)
            wrong += bool(got - want)
            ok = bool(want) and got == want and unit.get("status") == "answered"
            unit_ok.append(ok)
            complete += ok
            parent = expected_unit.get("depends_on")
            if parent:
                chain &= unit.get("depends_on") == parent and bool(
                    set(unit.get("context", [])) & set(gold[parent - 1]["gold"])
                )
        if any(item.get("depends_on") for item in gold):
            paths += 1
            linked += chain and all(unit_ok)
    return {
        "answered_questions": answered,
        "units": total,
        "target_exact": ratio(targets, total),
        "evidence_recall": ratio(hits, expected),
        "complete": ratio(complete, total),
        "citation_precision": ratio(correct, claims),
        "wrong_citation": ratio(wrong, total),
        "path_complete": ratio(linked, paths),
        "false_clarify": ratio(false_clarify, answered),
    }


def target_mismatches(rows, labels):
    result = []
    for row in rows:
        gold = labels.get(row["id"])
        if not gold:
            continue
        actual = row["units"]
        for index in range(max(len(gold), len(actual))):
            expected = gold[index] if index < len(gold) else {}
            unit = actual[index] if index < len(actual) else {}
            if expected and set(expected["targets"]) != set(unit.get("targets", [])):
                result.append(
                    {
                        "id": row["id"],
                        "part": index + 1,
                        "expected_targets": expected["targets"],
                        "actual_targets": unit.get("targets", []),
                        "intent": unit.get("intent"),
                        "status": unit.get("status"),
                    }
                )
    return result


def history():
    first = read(INDEPENDENT / "first-blind-53.json")
    stage = read(INDEPENDENT / "stage-79.json")
    final = read(INDEPENDENT / "final-85.json")
    maps = {
        name: {row["id"]: row for row in document["rows"]}
        for name, document in (
            ("first", first),
            ("stage", stage),
            ("final", final),
        )
    }
    rows = []
    for identifier in [row["id"] for row in final["rows"]]:
        a = maps["first"][identifier]
        b = maps["stage"][identifier]
        c = maps["final"][identifier]
        rows.append(
            {
                "id": identifier,
                "group": c["group"],
                "question": c["question"],
                "first_ok": a["ok"],
                "stage_79_ok": b["ok"],
                "final_ok": c["ok"],
                "first_status": a["status"],
                "stage_79_status": b["status"],
                "final_status": c["status"],
                "first_candidate": " ".join(a["candidate"]),
                "first_eligible": " ".join(a["eligible"]),
                "first_direct": " ".join(a["direct"]),
                "stage_79_direct": " ".join(b["direct"]),
                "final_direct": " ".join(c["direct"]),
                "gold": " ".join(c["gold"]),
                "first_citations": a["citations"],
                "final_citations": c["citations"],
                "improved": (not a["ok"]) and c["ok"],
                "regressed": a["ok"] and (not c["ok"]),
            }
        )
    write_csv(INDEPENDENT / "history.csv", rows)
    transitions = Counter(
        f"{row['first_ok']}->{row['final_ok']}" for row in rows
    )
    stage_transitions = Counter(
        f"{row['first_ok']}->{row['stage_79_ok']}" for row in rows
    )
    final_transitions = Counter(
        f"{row['stage_79_ok']}->{row['final_ok']}" for row in rows
    )
    units = [
        unit
        for row in final["rows"]
        for unit in row.get("units", [])
    ]
    gold_coverage = sum(
        set(row["gold"]) <= set(row["direct"]) for row in final["rows"]
    )
    unit_gold = sum(
        len(set(unit["direct"]) & set(row["gold"]))
        for row in final["rows"]
        for unit in row.get("units", [])
    )
    unit_extra = sum(
        len(set(unit["direct"]) - set(row["gold"]))
        for row in final["rows"]
        for unit in row.get("units", [])
    )
    summary = {
        "suite": final["suite"],
        "suite_sha256": final["suite_sha256"],
        "snapshot_sha256": final["snapshot_sha256"],
        "stages": {
            "first_blind_53": first["overall"],
            "stage_79": stage["overall"],
            "final_posthoc_85": final["overall"],
        },
        "groups": {
            "first_blind_53": first["groups"],
            "stage_79": stage["groups"],
            "final_posthoc_85": final["groups"],
        },
        "transitions_first_to_final": dict(transitions),
        "transitions_first_to_stage79": dict(stage_transitions),
        "transitions_stage79_to_final": dict(final_transitions),
        "improved_ids": [row["id"] for row in rows if row["improved"]],
        "regressed_ids": [row["id"] for row in rows if row["regressed"]],
        "still_failing_ids": [
            row["id"] for row in rows if not row["final_ok"]
        ],
        "final_units": {
            "questions": len(final["rows"]),
            "units": len(units),
            "status": dict(Counter(unit["status"] for unit in units)),
            "with_direct": sum(bool(unit["direct"]) for unit in units),
            "with_eligible": sum(bool(unit["eligible"]) for unit in units),
            "with_selected": sum(
                any(candidate["selected"] for candidate in unit["candidates"].values())
                for unit in units
            ),
            "with_context": sum(bool(unit["context"]) for unit in units),
            "with_rerank": sum(bool(unit["reranked"]) for unit in units),
            "channels": dict(
                Counter(
                    channel
                    for unit in units
                    for candidate in unit["candidates"].values()
                    for channel in candidate["via"]
                )
            ),
            "whole_question_gold_covered": gold_coverage,
            "unit_direct_gold_items": unit_gold,
            "unit_direct_extra_items": unit_extra,
        },
        "note": (
            "The independent suite has no separately annotated per-subquestion "
            "gold. Unit status and evidence coverage are diagnostic; only the "
            "whole-question gold is used for the unit-level gold attribution."
        ),
    }
    save(INDEPENDENT / "history-summary.json", summary)
    return summary


def frozen():
    source = ROOT / "runtime" / "retrieval-optimization" / "after-chain-fixes-trace" / "bm25.json"
    labels_path = ROOT / "benchmarks" / "retrieval100.units.json"
    document = read(source)
    labels = read(labels_path)
    target = FINAL / "frozen100"
    copy_evidence(source, target / "bm25.json")
    copy_evidence(labels_path, target / "units.json")
    metrics = unit_metrics(document["rows"], labels)
    mismatches = target_mismatches(document["rows"], labels)
    save(
        target / "subquestion-metrics.json",
        {
            "suite": "retrieval100",
            "inputs": document.get("inputs"),
            "overall": document["overall"],
            "groups": document["groups"],
            "subquestions": metrics,
            "target_mismatches": mismatches,
        },
    )
    return {"metrics": metrics, "mismatches": mismatches}


def diagnostics():
    evidence = list(
        csv.DictReader(
            (ROOT / "benchmarks" / "results" / "retrieval-optimization" / "evidence-loss-before-after.csv")
            .open(encoding="utf-8-sig", newline="")
        )
    )
    regressions = list(
        csv.DictReader(
            (ROOT / "benchmarks" / "results" / "retrieval-optimization" / "regression-11.csv")
            .open(encoding="utf-8-sig", newline="")
        )
    )
    reasons = Counter(row["main_reason"] for row in evidence)
    summary = {
        "evidence_losses": {
            "before": len(evidence),
            "fixed_direct": sum(row["fixed_stage"] == "direct" for row in evidence),
            "fixed_cited_by_unit": sum(bool(row["cited_by_unit"]) for row in evidence),
            "by_reason": dict(reasons),
            "hard_filter_missing_non_alias_terms": reasons.get("缺少别名之外的词项", 0),
        },
        "regressions_11": {
            "before": len(regressions),
            "fixed_ok": sum(row["fixed_ok"] == "True" for row in regressions),
            "fixed_statuses": dict(Counter(row["fixed_status"] for row in regressions)),
        },
        "additional_eligible_but_unreferenced": [
            "D01",
            "D04",
            "D08",
            "D11",
            "M05",
        ],
    }
    target = FINAL / "retrieval100-diagnostics"
    copy_evidence(
        ROOT / "benchmarks" / "results" / "retrieval-optimization" / "evidence-loss-before-after.csv",
        target / "evidence-loss-before-after.csv",
    )
    copy_evidence(
        ROOT / "benchmarks" / "results" / "retrieval-optimization" / "regression-11.csv",
        target / "regression-11.csv",
    )
    save(target / "summary.json", summary)
    return summary


def arm_rows(document):
    return {
        arm: record["rows"]
        for arm, record in document["arms"].items()
        if record.get("rows")
    }


def af_summary(document, rows):
    result = []
    for arm, record in document["arms"].items():
        metrics = record.get("metrics") or {}
        degradations = [
            label
            for row in rows.get(arm, [])
            for label in row.get("degradations", [])
        ]
        route_none = sum(
            label == "route_provider:none:None" for label in degradations
        )
        result.append(
            {
                "arm": arm,
                "label": record.get("label"),
                "status": record.get("status"),
                "n": metrics.get("n"),
                "passed": metrics.get("passed"),
                "candidate_recall": metrics.get("candidate_recall"),
                "eligible_recall": metrics.get("eligible_recall"),
                "direct_recall": metrics.get("direct_recall"),
                "complete": metrics.get("complete"),
                "citation_precision": metrics.get("citation_precision"),
                "wrong_answer": metrics.get("wrong_answer"),
                "p50_ms": metrics.get("p50_ms"),
                "p95_ms": metrics.get("p95_ms"),
                "api_calls": metrics.get("api_calls"),
                "tokens": metrics.get("tokens"),
                "retries": metrics.get("retries"),
                "degradations": metrics.get("degradations"),
                "failed_calls": metrics.get("failed_calls"),
                "degradation_labels": len(degradations),
                "route_none_labels": route_none,
                "other_degradation_labels": len(degradations) - route_none,
            }
        )
    write_csv(FINAL / "model-arms" / "summary.csv", result)
    groups = []
    for arm, record in document["arms"].items():
        for group, metrics in (record.get("groups") or {}).items():
            groups.append(
                {
                    "arm": arm,
                    "group": group,
                    "n": metrics.get("n"),
                    "passed": metrics.get("passed"),
                    "complete": metrics.get("complete"),
                    "candidate_recall": metrics.get("candidate_recall"),
                    "eligible_recall": metrics.get("eligible_recall"),
                    "direct_recall": metrics.get("direct_recall"),
                    "citation_precision": metrics.get("citation_precision"),
                    "wrong_answer": metrics.get("wrong_answer"),
                }
            )
    write_csv(FINAL / "model-arms" / "groups.csv", groups)
    return result


def af_usage(rows):
    providers = sorted(
        {
            provider
            for arm_rows_ in rows.values()
            for row in arm_rows_
            for provider in row.get("provider_calls", {})
        }
    )
    result = []
    for arm, arm_rows_ in rows.items():
        for provider in providers:
            result.append(
                {
                    "arm": arm,
                    "provider": provider,
                    "calls": sum(
                        row.get("provider_calls", {}).get(provider, 0)
                        for row in arm_rows_
                    ),
                    "retries": sum(
                        row.get("provider_retries", {}).get(provider, 0)
                        for row in arm_rows_
                    ),
                    "failures": sum(
                        row.get("provider_failures", {}).get(provider, 0)
                        for row in arm_rows_
                    ),
                    "tokens": sum(
                        row.get("provider_tokens", {}).get(provider, 0)
                        for row in arm_rows_
                    ),
                    "elapsed_ms": round(
                        sum(
                            row.get("provider_elapsed_ms", {}).get(provider, 0)
                            for row in arm_rows_
                        ),
                        2,
                    ),
                }
            )
    trace = [
        {
            "arm": arm,
            "jev_route": sum(
                row.get("trace_api_calls", {}).get("jev_route", 0)
                for row in arm_rows_
            ),
            "jev_rerank": sum(
                row.get("trace_api_calls", {}).get("jev_rerank", 0)
                for row in arm_rows_
            ),
            "qwen": sum(
                row.get("trace_api_calls", {}).get("qwen", 0)
                for row in arm_rows_
            ),
        }
        for arm, arm_rows_ in rows.items()
    ]
    write_csv(FINAL / "model-arms" / "provider-usage.csv", result)
    write_csv(FINAL / "model-arms" / "trace-api-calls.csv", trace)
    return result, trace


def af_routes(document, rows):
    result = []
    for arm, arm_rows_ in rows.items():
        selected = Counter()
        planned = Counter()
        mapping = Counter()
        degradations = Counter()
        planners = Counter()
        vectors = Counter()
        gates = Counter()
        fallback = Counter()
        for row in arm_rows_:
            selected.update(row.get("selected_modes", []))
            planned.update(row.get("planned_modes", []))
            for item in row.get("route_mapping", []):
                mapping[f"{item['from']}->{item['to']}"] += 1
            for item in row.get("degradations", []):
                degradations[item] += 1
            for item in row.get("planner_providers", []):
                planners[str(item)] += 1
            for part in row.get("parts", []):
                if part.get("vectors"):
                    vectors[str(part["vectors"].get("status"))] += 1
                gate = part.get("rerank_decision") or {}
                if gate:
                    gates[f"{gate.get('status')}:{gate.get('choice')}"] += 1
                if part.get("fallback"):
                    fallback[str(part["fallback"])] += 1
        result.append(
            {
                "arm": arm,
                "selected_modes": dict(selected),
                "planned_modes": dict(planned),
                "route_mapping": dict(mapping),
                "degradations": dict(degradations),
                "planner_providers": dict(planners),
                "vector_statuses": dict(vectors),
                "rerank_gates": dict(gates),
                "fallbacks": dict(fallback),
            }
        )
    write_csv(
        FINAL / "model-arms" / "routes.csv",
        [
            {
                "arm": row["arm"],
                "selected_modes": json.dumps(row["selected_modes"], ensure_ascii=False),
                "planned_modes": json.dumps(row["planned_modes"], ensure_ascii=False),
                "route_mapping": json.dumps(row["route_mapping"], ensure_ascii=False),
                "degradations": json.dumps(row["degradations"], ensure_ascii=False),
                "planner_providers": json.dumps(row["planner_providers"], ensure_ascii=False),
                "vector_statuses": json.dumps(row["vector_statuses"], ensure_ascii=False),
                "rerank_gates": json.dumps(row["rerank_gates"], ensure_ascii=False),
                "fallbacks": json.dumps(row["fallbacks"], ensure_ascii=False),
            }
            for row in result
        ],
    )
    return result


def af_failures(rows):
    result = []
    for arm, arm_rows_ in rows.items():
        for row in arm_rows_:
            if row["ok"]:
                continue
            result.append(
                {
                    "arm": arm,
                    "id": row["id"],
                    "group": row["group"],
                    "status": row["status"],
                    "gold": " ".join(row["gold"]),
                    "direct": " ".join(row["direct"]),
                    "candidate": " ".join(row["candidate"]),
                    "eligible": " ".join(row["eligible"]),
                    "selected_modes": " ".join(row.get("selected_modes", [])),
                    "degradations": " | ".join(row.get("degradations", [])),
                    "question": row["question"],
                }
            )
    write_csv(FINAL / "model-arms" / "failures.csv", result)
    return result


def af_paired(rows):
    arms = list(rows)
    identifiers = [row["id"] for row in rows[arms[0]]]
    base = {row["id"]: row for row in rows[arms[0]]}
    result = []
    for identifier in identifiers:
        item = {
            "id": identifier,
            "group": base[identifier]["group"],
            "question": base[identifier]["question"],
        }
        for arm in arms:
            row = next(row for row in rows[arm] if row["id"] == identifier)
            item[f"{arm}_ok"] = row["ok"]
            item[f"{arm}_status"] = row["status"]
            item[f"{arm}_direct"] = " ".join(row["direct"])
            item[f"{arm}_calls"] = json.dumps(
                row.get("provider_calls", {}), ensure_ascii=False, sort_keys=True
            )
        result.append(item)
    write_csv(FINAL / "model-arms" / "paired.csv", result)
    return result


def af_deltas(rows):
    arms = list(rows)
    result = []
    for left, right in zip(arms, arms[1:], strict=False):
        left_map = {row["id"]: row for row in rows[left]}
        right_map = {row["id"]: row for row in rows[right]}
        gained = sorted(
            identifier
            for identifier in left_map
            if not left_map[identifier]["ok"] and right_map[identifier]["ok"]
        )
        lost = sorted(
            identifier
            for identifier in left_map
            if left_map[identifier]["ok"] and not right_map[identifier]["ok"]
        )
        result.append(
            {
                "from": left,
                "to": right,
                "gained": len(gained),
                "lost": len(lost),
                "gained_ids": " ".join(gained),
                "lost_ids": " ".join(lost),
                "same_pass": sum(
                    left_map[identifier]["ok"] and right_map[identifier]["ok"]
                    for identifier in left_map
                ),
                "same_fail": sum(
                    (not left_map[identifier]["ok"])
                    and (not right_map[identifier]["ok"])
                    for identifier in left_map
                ),
            }
        )
    write_csv(FINAL / "model-arms" / "deltas.csv", result)
    return result


def af_subquestions(rows):
    details = []
    for arm, arm_rows_ in rows.items():
        for row in arm_rows_:
            whole_gold = set(row["gold"])
            parts = row.get("parts", [])
            units = row.get("units", [])
            for index in range(max(len(parts), len(units))):
                part = parts[index] if index < len(parts) else {}
                unit = units[index] if index < len(units) else {}
                direct = set(unit.get("direct", []))
                eligible = set(unit.get("eligible", []))
                filter_row = part.get("filter") or {}
                filter_candidates = filter_row.get("candidates") or []
                channels = sorted(
                    {
                        channel
                        for candidate in unit.get("candidates", {}).values()
                        for channel in candidate.get("via", [])
                    }
                )
                gates = part.get("rerank_decision") or {}
                context_chain = part.get("context_chain") or {}
                details.append(
                    {
                        "arm": arm,
                        "id": row["id"],
                        "group": row["group"],
                        "part": index + 1,
                        "question": part.get("question") or row.get("question"),
                        "status": unit.get("status") or part.get("status"),
                        "intent": unit.get("intent") or part.get("intent"),
                        "targets": json.dumps(
                            unit.get("targets") or part.get("target_entities") or [],
                            ensure_ascii=False,
                        ),
                        "direct": json.dumps(sorted(direct), ensure_ascii=False),
                        "eligible": json.dumps(sorted(eligible), ensure_ascii=False),
                        "has_direct": bool(direct),
                        "has_eligible": bool(eligible),
                        "direct_gold": json.dumps(
                            sorted(direct & whole_gold), ensure_ascii=False
                        ),
                        "direct_extra": json.dumps(
                            sorted(direct - whole_gold), ensure_ascii=False
                        ),
                        "eligible_gold": json.dumps(
                            sorted(eligible & whole_gold), ensure_ascii=False
                        ),
                        "selected_count": sum(
                            bool(candidate.get("selected"))
                            for candidate in unit.get("candidates", {}).values()
                        ),
                        "cited_count": sum(
                            bool(candidate.get("cited"))
                            for candidate in unit.get("candidates", {}).values()
                        ),
                        "context": json.dumps(
                            unit.get("context") or [], ensure_ascii=False
                        ),
                        "has_context": bool(unit.get("context")),
                        "depends_on": unit.get("depends_on"),
                        "reranked": unit.get("reranked", False),
                        "channels": " ".join(channels),
                        "selected_mode": part.get("selected"),
                        "decision_provider": (part.get("decision") or {}).get("provider"),
                        "planned_mode": (part.get("decision") or {}).get("planned_mode"),
                        "mapped_from": (part.get("decision") or {}).get("mapped_from"),
                        "context_sources": json.dumps(
                            part.get("context_sources") or [], ensure_ascii=False
                        ),
                        "has_chain": bool(context_chain),
                        "chain_target": context_chain.get("target"),
                        "chain_support": json.dumps(
                            context_chain.get("support") or [], ensure_ascii=False
                        ),
                        "chain_expanded": context_chain.get("expanded"),
                        "chain_missing": context_chain.get("missing"),
                        "focus_definition": json.dumps(
                            part.get("focus_definition") or [], ensure_ascii=False
                        ),
                        "has_focus_definition": bool(part.get("focus_definition")),
                        "chain": json.dumps(part.get("chain"), ensure_ascii=False),
                        "expansion": json.dumps(
                            part.get("expansion"), ensure_ascii=False
                        ),
                        "has_expansion": bool(part.get("expansion")),
                        "fusion": json.dumps(part.get("fusion"), ensure_ascii=False),
                        "has_fusion": bool(part.get("fusion")),
                        "fallback": part.get("fallback"),
                        "has_fallback": bool(part.get("fallback")),
                        "gap": part.get("gap"),
                        "has_gap": bool(part.get("gap")),
                        "filter_retrieved": filter_row.get("retrieved"),
                        "filter_eligible": filter_row.get("eligible"),
                        "filter_excluded_count": sum(
                            bool(candidate.get("excluded"))
                            for candidate in filter_candidates
                        ),
                        "candidate_count": len(filter_candidates),
                        "rerank_gate_status": gates.get("status"),
                        "rerank_gate_choice": gates.get("choice"),
                        "has_rerank_gate": bool(gates),
                        "vector_status": (part.get("vectors") or {}).get("status"),
                        "claims": part.get("claims"),
                    }
                )
    write_csv(FINAL / "model-arms" / "subquestions.csv", details)

    summary = []
    arm_names = sorted({row["arm"] for row in details})
    for arm in arm_names:
        items = [row for row in details if row["arm"] == arm]
        summary.append(
            {
                "arm": arm,
                "questions": len({row["id"] for row in items}),
                "units": len(items),
                "answered": sum(row["status"] == "answered" for row in items),
                "with_direct": sum(row["has_direct"] for row in items),
                "with_eligible": sum(row["has_eligible"] for row in items),
                "with_selected": sum(row["selected_count"] > 0 for row in items),
                "with_cited": sum(row["cited_count"] > 0 for row in items),
                "with_context": sum(row["has_context"] for row in items),
                "with_chain": sum(row["has_chain"] for row in items),
                "with_focus_definition": sum(
                    row["has_focus_definition"] for row in items
                ),
                "with_expansion": sum(row["has_expansion"] for row in items),
                "with_fusion": sum(row["has_fusion"] for row in items),
                "with_rerank_gate": sum(row["has_rerank_gate"] for row in items),
                "with_rerank_executed": sum(row["reranked"] for row in items),
                "with_excluded_filter": sum(
                    row["filter_excluded_count"] > 0 for row in items
                ),
                "with_fallback": sum(row["has_fallback"] for row in items),
                "with_gap": sum(row["has_gap"] for row in items),
                "gold_items_in_units": sum(
                    len(json.loads(row["direct_gold"])) for row in items
                ),
                "extra_items_in_units": sum(
                    len(json.loads(row["direct_extra"])) for row in items
                ),
            }
        )
    write_csv(FINAL / "model-arms" / "subquestion-summary.csv", summary)
    save(FINAL / "model-arms" / "subquestions.json", details)
    return details, summary


def af_channels(rows):
    result = []
    for arm, arm_rows_ in rows.items():
        units = Counter()
        candidates = Counter()
        for row in arm_rows_:
            for unit in row.get("units", []):
                present = set()
                for candidate in unit.get("candidates", {}).values():
                    for channel in candidate.get("via", []):
                        candidates[channel] += 1
                        present.add(channel)
                units.update(present)
        for channel in sorted(set(units) | set(candidates)):
            result.append(
                {
                    "arm": arm,
                    "channel": channel,
                    "units": units[channel],
                    "candidates": candidates[channel],
                }
            )
    write_csv(FINAL / "model-arms" / "channels.csv", result)
    return result


def af_report(
    document,
    summary,
    usage,
    routes,
    failures,
    deltas,
    sub_summary,
    channels,
):
    lines = [
        "# A–F 组件消融（真实模型）",
        "",
        f"题集：`{document['suite']}`，SHA-256 `{document['suite_sha256']}`。"
        f"候选预算 {document['candidate_limit']}，抽取式生成，"
        "无 Lingshu 生成。",
        "",
        "模型："
        + "；".join(
            f"{name}={value}"
            for name, value in document["models"].items()
            if value is not None
        )
        + "。",
        "",
        "| 组 | 配置 | 通过 | 完整 | 证据召回 | 引用准确 | 错误引用 |",
        "|---|---|---:|---:|---:|---:|---:|",
    ]
    for row in summary:
        lines.append(
            f"| {row['arm']} | {row['label']} | {row['passed']}/{row['n']} | "
            f"{row['complete']} | {row['eligible_recall']} | "
            f"{row['citation_precision']} | {row['wrong_answer']} |"
        )
    lines += [
        "",
        "## 相对上一组的逐题变化",
        "",
        "| 从 | 到 | 新增通过 | 失去通过 | 失去题号 |",
        "|---|---|---:|---:|---|",
    ]
    for row in deltas:
        lines.append(
            f"| {row['from']} | {row['to']} | {row['gained']} | "
            f"{row['lost']} | {row['lost_ids']} |"
        )
    lines += [
        "",
        "## Qwen 重排门",
        "",
        "| 组 | gate 状态与选择 |",
        "|---|---|",
    ]
    for route in routes:
        if route["rerank_gates"]:
            lines.append(
                f"| {route['arm']} | "
                + "；".join(
                    f"{key}: {value}"
                    for key, value in sorted(route["rerank_gates"].items())
                )
                + " |"
            )
    lines += [
        "",
        "## 调用与路由",
        "",
        "| 组 | provider | 调用 | 重试 | 失败 | token |",
        "|---|---|---:|---:|---:|---:|",
    ]
    for row in usage:
        lines.append(
            f"| {row['arm']} | {row['provider']} | {row['calls']} | "
            f"{row['retries']} | {row['failures']} | {row['tokens']} |"
        )
    lines += [
        "",
        "路由映射与 planner 的原始计数见 `routes.csv`；逐题配对见 `paired.csv`，"
        "失败行见 `failures.csv`。",
    ]
    lines += [
        "",
        "## 证据通道",
        "",
        "| 组 | 通道 | 覆盖子问数 | 候选次数 |",
        "|---|---|---:|---:|",
    ]
    for row in channels:
        lines.append(
            f"| {row['arm']} | {row['channel']} | {row['units']} | "
            f"{row['candidates']} |"
        )
    lines += [
        "",
        "## 子问题追踪",
        "",
        "| 组 | 子问数 | answered | 有直接引用 | 有合格证据 | 有上下文 | 有链 | 有焦点定义 |",
        "|---|---:|---:|---:|---:|---:|---:|---:|",
    ]
    for row in sub_summary:
        lines.append(
            f"| {row['arm']} | {row['units']} | {row['answered']} | "
            f"{row['with_direct']} | {row['with_eligible']} | "
            f"{row['with_context']} | {row['with_chain']} | "
            f"{row['with_focus_definition']} |"
        )
    lines += [
        "",
        "## 限制",
        "",
        "- 独立 100 题没有单独的子问 gold；上表是子问状态与证据覆盖诊断，"
        "整题 gold 对子问的归因仅用于定位，不是独立子问准确率。",
        "- JEV 选路使用真实 Moark JEV；TYPESAFE 多实体 planner 未配置，"
        "多实体角色规划仍为本地 planner，详见 `routes.csv` 与运行文件 `notes`。",
        "- Qwen 只在 JEV 重排门选择 rerank 时调用；本批 F 的 130 个 gate 中 "
        "123 个 keep、7 个 rerank，Qwen 实际 7 次，7 题在 A 中已通过，"
        "严格通过没有增量；Qwen token 未上报（记 0）。",
        "- B–F 的 `status=degraded` 来自 11 条 clarify/clinical 的 "
        "`route_provider:none:None`；`provider_failures=0`、`retries=0`、"
        "`failed_calls=0`，其余 degradation 标签为 0，不是 provider 服务失败。",
        "- Neo4j 使用独立 scope，结束后按前缀删除；正式图空间未被写入。",
        "- 结果只覆盖本批自编教学题，不构成临床验证。",
    ]
    (FINAL / "model-arms" / "report.md").write_text(
        "\n".join(lines) + "\n", encoding="utf8"
    )


def main():
    FINAL.mkdir(parents=True, exist_ok=True)
    history_summary = history()
    frozen_result = frozen()
    diagnostics_summary = diagnostics()
    if not AF.exists():
        print("No A-F file yet:", AF)
        return
    document = read(AF)
    rows = arm_rows(document)
    missing = [
        arm
        for arm in "ABCDEF"
        if arm not in rows or len(rows[arm]) != document["expected_total"]
    ]
    if missing:
        print("A-F is incomplete; skipping A-F summaries:", " ".join(missing))
        return
    summary = af_summary(document, rows)
    usage, trace = af_usage(rows)
    routes = af_routes(document, rows)
    failures = af_failures(rows)
    paired = af_paired(rows)
    deltas = af_deltas(rows)
    sub_details, sub_summary = af_subquestions(rows)
    channels = af_channels(rows)
    af_report(
        document, summary, usage, routes, failures, deltas, sub_summary, channels
    )
    save(
        FINAL / "model-arms" / "summary.json",
        {
            "source": str(AF),
            "models": document["models"],
            "code_sha256": document["code_sha256"],
            "suite": document["suite"],
            "suite_sha256": document["suite_sha256"],
            "snapshot_sha256": document["snapshot_sha256"],
            "summary": summary,
            "usage": usage,
            "trace_api_calls": trace,
            "routes": routes,
            "failures": failures,
            "deltas": deltas,
            "subquestion_summary": sub_summary,
            "channels": channels,
            "subquestion_count": len(sub_details),
            "paired_count": len(paired),
        },
    )
    print("history", history_summary["stages"])
    print("frozen units", frozen_result["metrics"])
    print("diagnostics", diagnostics_summary)
    print("A-F", [(row["arm"], row["passed"], row["n"]) for row in summary])


if __name__ == "__main__":
    main()
