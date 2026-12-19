"""P0 staged diagnostic baseline evaluator (isolated, reproducible, offline-first).

Runs any question suite (default: benchmarks/paraphrase-cases.json, or
benchmarks/retrieval100.jsonl) against an isolated SQLite snapshot and computes
stage-by-stage metrics plus earliest failure attribution per case:
  - target_entity_accuracy
  - relation_plan_accuracy
  - candidate_recall_rate
  - post_filter_retention_rate
  - false_refusal_rate
  - unsupported_answer_rate
  - citation_precision
  - strict_pass_rate
  - latency_p50_ms / latency_p95_ms
  - model_calls
  - earliest_failure_stage distribution

Run:
    python -m benchmarks.staged_eval --dataset benchmarks/paraphrase-cases.json
"""

from __future__ import annotations

import argparse
import json
import math
import os
import statistics
from collections import Counter
from contextlib import contextmanager
from pathlib import Path
from tempfile import TemporaryDirectory
from time import perf_counter
from unittest.mock import patch

from app import chain, store, workflow
from app.graph import KnowledgeGraph
from app.models import Question
from app.recall import Recall
from benchmarks.retrieval import frozen_database, key

ROOT = store.ROOT


def _percentile(values: list[float], pct: float) -> float:
    if not values:
        return 0.0
    ordered = sorted(values)
    index = max(0, math.ceil(pct * len(ordered)) - 1)
    return round(ordered[min(index, len(ordered) - 1)], 2)


def _load_cases(dataset: Path) -> list[dict]:
    text = dataset.read_text(encoding="utf-8")
    if dataset.suffix == ".jsonl":
        return [json.loads(line) for line in text.splitlines() if line.strip()]
    return json.loads(text)


@contextmanager
def _isolated_db(dataset_name: str):
    if dataset_name == "retrieval100.jsonl":
        with frozen_database() as (_, cards):
            yield cards
        return
    with (
        TemporaryDirectory() as tmp,
        patch.dict(os.environ, ECG_DB=str(Path(tmp) / "staged.sqlite3")),
    ):
        store.init()
        with store.database() as db:
            _, _, cards, _ = store.snapshot(db)
        yield cards


def _expected_gold_sets(case: dict) -> tuple[set[str], set[str], bool]:
    """Return (required_all, allowed_pool, is_any_mode)."""
    if case.get("gold_any"):
        pool = set(case["gold_any"])
        return set(), pool, True
    req = set(case.get("gold", ()))
    return req, req, False


def _gold_hit(keys_present: set[str], required_all: set[str], allowed_pool: set[str], any_mode: bool) -> bool:
    if not allowed_pool:
        return True
    if any_mode:
        return bool(keys_present & allowed_pool)
    return required_all <= keys_present


def _trace_parts(result: dict) -> list[dict]:
    if result.get("subanswers"):
        return list(result["subanswers"])
    return [result]


def _collect_stage_keys(result: dict, cards: dict) -> tuple[set[str], set[str], set[str], set[str]]:
    retrieved: set[str] = set()
    post_filter: set[str] = set()
    for part in _trace_parts(result):
        trace = part.get("trace") or {}
        flt = trace.get("filter") or {}
        for row in flt.get("candidates") or ():
            pid = row.get("id")
            if pid in cards:
                k = key(cards[pid])
                retrieved.add(k)
                if row.get("eligible"):
                    post_filter.add(k)
        for pid, reason in (trace.get("evidence_filter") or {}).items():
            if pid in cards:
                k = key(cards[pid])
                retrieved.add(k)
                if reason == "eligible":
                    post_filter.add(k)
    direct = {
        key(cards[pid])
        for claim in result.get("claims") or ()
        for pid in claim.get("citations") or ()
        if pid in cards
    }
    cited = {
        key(cards[c["id"]])
        for c in result.get("citations") or ()
        if c.get("id") in cards
    }
    return retrieved, post_filter, direct, cited


def _model_calls(result: dict) -> int:
    total = 0
    for part in _trace_parts(result):
        calls = (part.get("trace") or {}).get("retrieval_api_calls") or {}
        total += sum(v for v in calls.values() if isinstance(v, int))
    return total


def _target_match(case: dict, result: dict) -> bool | None:
    expected = case.get("expected_targets")
    if not expected:
        return None
    observed: set[str] = set()
    for part in _trace_parts(result):
        trace = part.get("trace") or {}
        if trace.get("chain") and trace.get("entities"):
            targets = trace["entities"]
        else:
            targets = trace.get("target_entities")
            if targets is None:
                targets = trace.get("entities") or ()
        observed.update(targets)
    return set(expected) == observed


def _relation_match(case: dict, result: dict) -> bool | None:
    expected = case.get("expected_relation")
    if not expected:
        return None
    plan = chain.plan(case["question"])
    if plan and any(step.predicate == expected for step in plan.steps):
        return True
    for part in _trace_parts(result):
        trace = part.get("trace") or {}
        for edge in trace.get("paths") or ():
            if edge.get("predicate") == expected:
                return True
    return False


def _earliest_failure(
    case: dict,
    result: dict,
    *,
    strict_ok: bool,
    target_ok: bool | None,
    relation_ok: bool | None,
    candidate_ok: bool,
    post_filter_ok: bool,
) -> str:
    if strict_ok:
        return "none"
    expected_status = case["status"]
    got_status = result["status"]
    if expected_status in {"urgent", "clinical"}:
        return "safety"
    if expected_status != "answered":
        return "negative_control"
    if got_status in {"urgent", "clinical"}:
        return "safety"
    if target_ok is False:
        return "planning_targets"
    if not candidate_ok:
        return "candidate_recall"
    if not post_filter_ok:
        if relation_ok is False:
            return "relation_plan"
        return "evidence_qualification"
    gaps = {(part.get("trace") or {}).get("gap") for part in _trace_parts(result)}
    if "attribute" in gaps:
        return "detail_filter"
    return "citation_selection"


def evaluate(
    dataset: Path,
    *,
    mode: str = "rag",
    decision: str = "local",
    candidate_limit: int = 16,
    semantic: bool = False,
) -> dict:
    cases = _load_cases(dataset)
    rows = []
    latencies: list[float] = []
    total_direct_citations = 0
    correct_direct_citations = 0

    with _isolated_db(dataset.name) as cards:
        graph = KnowledgeGraph()
        try:
            for case in cases:
                q = Question(
                    question=case["question"],
                    mode=mode,
                    decision=decision,
                    semantic=semantic,
                    rerank=False,
                    generator="extract",
                    candidate_limit=candidate_limit,
                )
                t0 = perf_counter()
                result = workflow.answer(q, Recall(graph))
                elapsed_ms = round((perf_counter() - t0) * 1000, 2)
                latencies.append(elapsed_ms)

                req_all, allowed_pool, any_mode = _expected_gold_sets(case)
                retrieved, post_filter, direct, cited = _collect_stage_keys(result, cards)

                # Validate direct citations strictly against published cards & gold
                direct_pids = {
                    pid
                    for claim in result.get("claims") or ()
                    for pid in claim.get("citations") or ()
                }
                cited_pids = {c["id"] for c in result.get("citations") or ()}
                valid_pids = {
                    pid
                    for pid in direct_pids & cited_pids
                    if pid in cards
                    and key(cards[pid]) in allowed_pool
                    and all(
                        claim["text"] == cards[pid]["summary"]
                        for claim in result.get("claims") or ()
                        if pid in claim.get("citations", ())
                    )
                }
                total_direct_citations += len(direct_pids)
                correct_direct_citations += len(valid_pids)
                wrong_citation = bool(direct_pids - valid_pids)

                answerable = case["status"] == "answered"
                candidate_ok = _gold_hit(retrieved, req_all, allowed_pool, any_mode)
                post_filter_ok = _gold_hit(post_filter, req_all, allowed_pool, any_mode)
                direct_ok = _gold_hit(
                    {key(cards[pid]) for pid in valid_pids},
                    req_all,
                    allowed_pool,
                    any_mode,
                )
                strict_ok = (
                    result["status"] == case["status"]
                    and (not answerable or direct_ok)
                    and not wrong_citation
                    and (answerable or not direct_pids)
                )
                target_ok = _target_match(case, result)
                relation_ok = _relation_match(case, result)
                earliest = _earliest_failure(
                    case,
                    result,
                    strict_ok=strict_ok,
                    target_ok=target_ok,
                    relation_ok=relation_ok,
                    candidate_ok=candidate_ok,
                    post_filter_ok=post_filter_ok,
                )

                rows.append(
                    {
                        "id": case["id"],
                        "category": case.get("category", "general"),
                        "question": case["question"],
                        "expected_status": case["status"],
                        "status": result["status"],
                        "strict_ok": strict_ok,
                        "target_ok": target_ok,
                        "relation_ok": relation_ok,
                        "candidate_ok": candidate_ok if answerable else None,
                        "post_filter_ok": post_filter_ok if answerable else None,
                        "wrong_citation": wrong_citation,
                        "false_refusal": answerable and result["status"] != "answered",
                        "unsupported_answer": (not answerable) and result["status"] == "answered",
                        "earliest_failure_stage": earliest,
                        "elapsed_ms": elapsed_ms,
                        "model_calls": _model_calls(result),
                        "direct_keys": sorted(direct),
                        "gap": (result.get("trace") or {}).get("gap"),
                    }
                )
        finally:
            graph.close()

    n = len(rows)
    answerable_rows = [r for r in rows if r["expected_status"] == "answered"]
    negative_rows = [r for r in rows if r["expected_status"] != "answered"]
    target_rows = [r for r in rows if r["target_ok"] is not None]
    relation_rows = [r for r in rows if r["relation_ok"] is not None]

    def rate(num: int, den: int) -> float:
        return round(num / den, 4) if den else 0.0

    failure_stages = Counter(r["earliest_failure_stage"] for r in rows if not r["strict_ok"])

    summary = {
        "dataset": str(dataset.relative_to(ROOT)) if dataset.is_relative_to(ROOT) else str(dataset),
        "settings": {
            "mode": mode,
            "decision": decision,
            "candidate_limit": candidate_limit,
            "semantic": semantic,
        },
        "total": n,
        "answerable": len(answerable_rows),
        "negative": len(negative_rows),
        "strict_pass": sum(r["strict_ok"] for r in rows),
        "strict_pass_rate": rate(sum(r["strict_ok"] for r in rows), n),
        "target_entity_accuracy": rate(sum(bool(r["target_ok"]) for r in target_rows), len(target_rows)),
        "target_entity_counts": [sum(bool(r["target_ok"]) for r in target_rows), len(target_rows)],
        "relation_plan_accuracy": rate(sum(bool(r["relation_ok"]) for r in relation_rows), len(relation_rows)),
        "relation_plan_counts": [sum(bool(r["relation_ok"]) for r in relation_rows), len(relation_rows)],
        "candidate_recall_rate": rate(sum(bool(r["candidate_ok"]) for r in answerable_rows), len(answerable_rows)),
        "candidate_recall_counts": [sum(bool(r["candidate_ok"]) for r in answerable_rows), len(answerable_rows)],
        "post_filter_retention_rate": rate(sum(bool(r["post_filter_ok"]) for r in answerable_rows), len(answerable_rows)),
        "post_filter_retention_counts": [sum(bool(r["post_filter_ok"]) for r in answerable_rows), len(answerable_rows)],
        "false_refusal_rate": rate(sum(r["false_refusal"] for r in answerable_rows), len(answerable_rows)),
        "false_refusal_counts": [sum(r["false_refusal"] for r in answerable_rows), len(answerable_rows)],
        "unsupported_answer_rate": rate(sum(r["unsupported_answer"] for r in negative_rows), len(negative_rows)),
        "unsupported_answer_counts": [sum(r["unsupported_answer"] for r in negative_rows), len(negative_rows)],
        "citation_precision": rate(correct_direct_citations, total_direct_citations) if total_direct_citations else 1.0,
        "citation_counts": [correct_direct_citations, total_direct_citations],
        "wrong_citation_cases": sum(r["wrong_citation"] for r in rows),
        "latency_p50_ms": _percentile(latencies, 0.50),
        "latency_p95_ms": _percentile(latencies, 0.95),
        "latency_avg_ms": round(statistics.fmean(latencies), 2) if latencies else 0.0,
        "model_calls": sum(r["model_calls"] for r in rows),
        "earliest_failure_stages": dict(sorted(failure_stages.items(), key=lambda kv: (-kv[1], kv[0]))),
    }
    return {"summary": summary, "cases": rows}


def render_markdown(report: dict) -> str:
    s = report["summary"]
    lines = [
        f"# 分阶段回归评估报告（{s['dataset']}）",
        "",
        f"配置：`mode={s['settings']['mode']}`、`decision={s['settings']['decision']}`、`candidate_limit={s['settings']['candidate_limit']}`、`semantic={s['settings']['semantic']}`",
        "",
        "| 指标 | 数值 |",
        "|---|---:|",
        f"| 整题严格通过率 | {s['strict_pass']}/{s['total']} ({s['strict_pass_rate']*100:.1f}%) |",
        f"| 目标实体识别正确率 | {s['target_entity_counts'][0]}/{s['target_entity_counts'][1]} ({s['target_entity_accuracy']*100:.1f}%) |",
        f"| 关系计划正确率 | {s['relation_plan_counts'][0]}/{s['relation_plan_counts'][1]} ({s['relation_plan_accuracy']*100:.1f}%) |",
        f"| 完整证据召回率 | {s['candidate_recall_counts'][0]}/{s['candidate_recall_counts'][1]} ({s['candidate_recall_rate']*100:.1f}%) |",
        f"| 过滤后完整证据保留率 | {s['post_filter_retention_counts'][0]}/{s['post_filter_retention_counts'][1]} ({s['post_filter_retention_rate']*100:.1f}%) |",
        f"| 错误拒答率（有依据题） | {s['false_refusal_counts'][0]}/{s['false_refusal_counts'][1]} ({s['false_refusal_rate']*100:.1f}%) |",
        f"| 无依据回答率（负例题） | {s['unsupported_answer_counts'][0]}/{s['unsupported_answer_counts'][1]} ({s['unsupported_answer_rate']*100:.1f}%) |",
        f"| 引用准确率 | {s['citation_counts'][0]}/{s['citation_counts'][1]} ({s['citation_precision']*100:.1f}%) |",
        f"| P50 / P95 延迟 | {s['latency_p50_ms']} ms / {s['latency_p95_ms']} ms |",
        f"| 模型外部调用次数 | {s['model_calls']} |",
        "",
        "## 最早失败阶段分布",
        "",
    ]
    if s["earliest_failure_stages"]:
        for stage, count in s["earliest_failure_stages"].items():
            lines.append(f"- `{stage}`: {count}")
    else:
        lines.append("- 无失败用例")
    failed = [c for c in report["cases"] if not c["strict_ok"]]
    if failed:
        lines.extend(["", "## 失败明细", "", "| ID | 类别 | 最早失败阶段 | 状态 | 问题 |", "|---|---|---|---|---|"])
        for c in failed:
            lines.append(
                f"| {c['id']} | {c['category']} | `{c['earliest_failure_stage']}` | {c['expected_status']} → {c['status']} | {c['question']} |"
            )
    return "\n".join(lines) + "\n"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dataset", default="benchmarks/paraphrase-cases.json")
    parser.add_argument("--mode", default="rag")
    parser.add_argument("--decision", default="local")
    parser.add_argument("--candidate-limit", type=int, default=16)
    parser.add_argument("--semantic", action="store_true")
    parser.add_argument("--json-out", type=Path, default=None)
    parser.add_argument("--md-out", type=Path, default=None)
    args = parser.parse_args()
    dataset = Path(args.dataset)
    if not dataset.is_absolute():
        dataset = ROOT / dataset
    report = evaluate(
        dataset,
        mode=args.mode,
        decision=args.decision,
        candidate_limit=args.candidate_limit,
        semantic=args.semantic,
    )
    md = render_markdown(report)
    if args.json_out:
        args.json_out.parent.mkdir(parents=True, exist_ok=True)
        args.json_out.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    if args.md_out:
        args.md_out.parent.mkdir(parents=True, exist_ok=True)
        args.md_out.write_text(md, encoding="utf-8")
    print(md)


if __name__ == "__main__":
    main()
