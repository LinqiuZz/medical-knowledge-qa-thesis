"""Offline fixed-plan paired replay for issue #8.

The replay is deliberately *read-only*: it consumes a frozen Subquestion, a
published snapshot and one ordered candidate pool, calls app.qualification.qualify
once per question, and compares the resulting eligible ids against frozen
baseline ids and per-candidate gold labels.  It adds no retrieval path, model,
network call or default switch.  All fixture data is invented and development
only; this is not the independent holdout required by #14.  The offline gate
checks absolute gold consistency as well as baseline-relative deltas: any
qualified false positive or false negative blocks even if the authored baseline
made the same mistake.
"""

from __future__ import annotations

import argparse
import hashlib
import json
from collections import Counter
from pathlib import Path
from typing import Any, Mapping

from app.qualification import Constraint, PublishedSnapshot, Subquestion, qualify

HERE = Path(__file__).resolve().parent
PUBLIC_FIXTURE = HERE / "fixtures" / "qualification_replay" / "public_fixture.json"
SCHEMA = "qualification-replay-v1"
REPORT_SCHEMA = "qualification-replay-report-v1"
METRIC_KEYS = (
    "candidate_count",
    "gold_eligible",
    "baseline_eligible",
    "qualified_eligible",
    "baseline_true_positive",
    "qualified_true_positive",
    "baseline_false_positive",
    "qualified_false_positive",
    "baseline_false_negative",
    "qualified_false_negative",
    "new_coverage",
    "lost_coverage",
    "new_wrong",
    "removed_wrong",
)


class ReplayError(ValueError):
    """A fixture/protocol violation with a stable reason code."""

    def __init__(self, code: str, detail: Any = "") -> None:
        self.code = code
        self.detail = str(detail)
        super().__init__(code if not detail else f"{code}: {detail}")


def _check(condition: bool, code: str, detail: Any = "") -> None:
    if not condition:
        raise ReplayError(code, detail)


def digest(value: Any) -> str:
    """Stable sha256 of canonical JSON; list order is significant."""
    encoded = json.dumps(
        value, ensure_ascii=False, sort_keys=True, separators=(",", ":"), default=str
    ).encode("utf-8")
    return hashlib.sha256(encoded).hexdigest()


def _candidate_ids(record: Mapping[str, Any]) -> list[str]:
    ids = []
    for item in record["candidates"]:
        _check(isinstance(item, Mapping), "candidate_type", record.get("id", ""))
        cid = item.get("id")
        _check(isinstance(cid, str) and cid.strip(), "candidate_id_missing", record.get("id", ""))
        ids.append(cid)
    _check(len(ids) == len(set(ids)), "duplicate_candidate_id", record.get("id", ""))
    return ids


def validate_fixture(fixture: Mapping[str, Any]) -> None:
    _check(isinstance(fixture, Mapping), "fixture_type")
    _check(fixture.get("schema") == SCHEMA, "fixture_schema")
    _check(fixture.get("fictional") is True, "fixture_must_be_fictional")
    records = fixture.get("records")
    _check(isinstance(records, list) and bool(records), "records_missing")
    seen: set[str] = set()
    for record in records:
        _check(isinstance(record, Mapping), "record_type")
        rid = record.get("id")
        _check(isinstance(rid, str) and rid.strip(), "record_id_missing")
        _check(rid not in seen, "duplicate_record_id", rid)
        seen.add(rid)
        _check(bool(record.get("group")), "group_missing", rid)
        candidates = record.get("candidates")
        _check(isinstance(candidates, list) and bool(candidates), "candidates_missing", rid)
        ids = _candidate_ids(record)
        budget = record.get("candidate_budget")
        _check(type(budget) is int and budget >= len(ids), "candidate_budget", rid)
        for candidate in candidates:
            _check(isinstance(candidate.get("summary"), str) and bool(candidate["summary"].strip()), "summary_missing", rid)
            _check(isinstance(candidate.get("entities"), list), "entities_missing", rid)
            _check(isinstance(candidate.get("relations", []), list), "relations_type", rid)
        baseline = record.get("baseline_eligible_ids")
        gold = record.get("gold_eligible_ids")
        _check(isinstance(baseline, list) and isinstance(gold, list), "label_type", rid)
        _check(len(baseline) == len(set(baseline)), "duplicate_baseline_id", rid)
        _check(len(gold) == len(set(gold)), "duplicate_gold_id", rid)
        _check(set(baseline) <= set(ids), "baseline_unknown_candidate", rid)
        _check(set(gold) <= set(ids), "gold_unknown_candidate", rid)
        # Construction validates the JSON-shaped subquestion and snapshot.
        _subquestion(record)
        _snapshot(record)
    _check(bool(fixture.get("protocol", {}).get("primary_metric")), "protocol_missing")
    _check(fixture.get("evidence_class") == "synthetic_development", "evidence_class")
    _check("not independent holdout" in str(fixture.get("limitation", "")), "limitation_missing")


def load_fixture(path: str | Path = PUBLIC_FIXTURE) -> dict:
    data = json.loads(Path(path).read_text(encoding="utf-8"))
    validate_fixture(data)
    return data


def _subquestion(record: Mapping[str, Any]) -> Subquestion:
    spec = record["subquestion"]
    constraints = tuple(Constraint(**dict(item)) for item in spec.get("constraints", []))
    return Subquestion(
        text=str(record["question"]),
        target=str(spec["target"]),
        constraints=constraints,
        excluded=tuple(spec.get("excluded", [])),
        aliases=tuple(spec.get("aliases", [])),
        id=str(record["id"]),
    )


def _snapshot(record: Mapping[str, Any]) -> PublishedSnapshot:
    spec = record["snapshot"]
    return PublishedSnapshot(
        revisions=dict(spec.get("revisions", {})),
        withdrawn=frozenset(spec.get("withdrawn", [])),
        aliases={str(key): tuple(value) for key, value in spec.get("aliases", {}).items()},
        relations=tuple(tuple(item) for item in spec.get("relations", [])),
    )


def _ordered(ids: set[str], candidate_ids: list[str]) -> list[str]:
    return [item for item in candidate_ids if item in ids]


def replay_record(record: Mapping[str, Any]) -> dict[str, Any]:
    """Qualify one frozen record and return question- and candidate-level rows."""
    candidate_ids = _candidate_ids(record)
    baseline = set(record["baseline_eligible_ids"])
    gold = set(record["gold_eligible_ids"])
    result = qualify(
        _subquestion(record),
        _snapshot(record),
        record["candidates"],
        budget=record["candidate_budget"],
    )
    _check(
        [v.candidate_id for v in result.verdicts] == candidate_ids,
        "verdict_order_changed",
        record["id"],
    )
    _check(
        result.candidate_count == len(candidate_ids),
        "candidate_count_changed",
        record["id"],
    )
    _check(
        result.candidate_budget == record["candidate_budget"],
        "candidate_budget_changed",
        record["id"],
    )
    _check(
        result.eligible_ids == tuple(v.candidate_id for v in result.verdicts if v.eligible),
        "eligible_ids_changed",
        record["id"],
    )
    qualified = set(result.eligible_ids)
    rows: list[dict[str, Any]] = []
    all_eligible_traceable = True
    for verdict, candidate in zip(result.verdicts, record["candidates"]):
        row = verdict.as_dict()
        cid = verdict.candidate_id
        row["baseline_eligible"] = cid in baseline
        row["gold_eligible"] = cid in gold
        row["new_coverage"] = cid in qualified and cid in gold and cid not in baseline
        row["new_wrong"] = cid in qualified and cid not in gold and cid not in baseline
        span = verdict.span
        summary = candidate["summary"]
        # Python slices silently clamp out-of-range offsets and accept negative indices.
        exact = (
            span is not None
            and span.candidate_id == cid
            and span.revision == verdict.revision == candidate.get("revision")
            and type(span.start) is int
            and type(span.end) is int
            and 0 <= span.start < span.end <= len(summary)
            and summary[span.start:span.end] == span.quote
        )
        row["span_matches_summary"] = exact
        if verdict.eligible:
            all_eligible_traceable = all_eligible_traceable and exact
        rows.append(row)

    tp_b = baseline & gold
    tp_q = qualified & gold
    fp_b = baseline - gold
    fp_q = qualified - gold
    fn_b = gold - baseline
    fn_q = gold - qualified
    metrics = {
        "candidate_count": len(candidate_ids),
        "gold_eligible": len(gold),
        "baseline_eligible": len(baseline),
        "qualified_eligible": len(qualified),
        "baseline_true_positive": len(tp_b),
        "qualified_true_positive": len(tp_q),
        "baseline_false_positive": len(fp_b),
        "qualified_false_positive": len(fp_q),
        "baseline_false_negative": len(fn_b),
        "qualified_false_negative": len(fn_q),
        "new_coverage": len(tp_q - baseline),
        "lost_coverage": len(tp_b - qualified),
        "new_wrong": len(fp_q - baseline),
        "removed_wrong": len(fp_b - qualified),
    }
    return {
        "id": record["id"],
        "group": record["group"],
        "question": record["question"],
        "candidate_budget": record["candidate_budget"],
        "baseline_eligible_ids": _ordered(baseline, candidate_ids),
        "qualified_eligible_ids": _ordered(qualified, candidate_ids),
        "gold_eligible_ids": _ordered(gold, candidate_ids),
        "new_coverage_ids": _ordered(tp_q - baseline, candidate_ids),
        "lost_coverage_ids": _ordered(tp_b - qualified, candidate_ids),
        "new_wrong_ids": _ordered(fp_q - baseline, candidate_ids),
        "removed_wrong_ids": _ordered(fp_b - qualified, candidate_ids),
        "baseline_strict_ok": baseline == gold,
        "qualified_strict_ok": qualified == gold,
        "all_eligible_traceable": all_eligible_traceable,
        "metrics": metrics,
        "verdicts": rows,
    }


def evaluate_fixture(fixture: Mapping[str, Any]) -> dict[str, Any]:
    """Run the fixed-plan replay and seal a deterministic report."""
    validate_fixture(fixture)
    rows = [replay_record(record) for record in fixture["records"]]
    baseline_ok = [row["id"] for row in rows if row["baseline_strict_ok"]]
    qualified_ok = [row["id"] for row in rows if row["qualified_strict_ok"]]
    new_wins = [row["id"] for row in rows if row["qualified_strict_ok"] and not row["baseline_strict_ok"]]
    regressions = [row["id"] for row in rows if row["baseline_strict_ok"] and not row["qualified_strict_ok"]]
    totals = {key: sum(row["metrics"][key] for row in rows) for key in METRIC_KEYS}
    new_win_ids = set(new_wins)
    regression_ids = set(regressions)
    groups: dict[str, dict[str, int]] = {}
    for row in rows:
        g = groups.setdefault(
            row["group"],
            {
                "questions": 0,
                "baseline_strict_ok": 0,
                "qualified_strict_ok": 0,
                "new_wins": 0,
                "regressions": 0,
                "new_coverage": 0,
                "new_wrong": 0,
            },
        )
        g["questions"] += 1
        g["baseline_strict_ok"] += int(row["baseline_strict_ok"])
        g["qualified_strict_ok"] += int(row["qualified_strict_ok"])
        g["new_wins"] += int(row["id"] in new_win_ids)
        g["regressions"] += int(row["id"] in regression_ids)
        g["new_coverage"] += row["metrics"]["new_coverage"]
        g["new_wrong"] += row["metrics"]["new_wrong"]
    blocked: list[str] = []
    if totals["new_wrong"]:
        blocked.append("new_wrong")
    if totals["qualified_false_positive"]:
        blocked.append("qualified_false_positive")
    if totals["lost_coverage"]:
        blocked.append("lost_coverage")
    if totals["qualified_false_negative"] > totals["baseline_false_negative"]:
        blocked.append("more_false_negatives")
    if totals["qualified_false_negative"]:
        blocked.append("qualified_false_negative")
    if any(not row["all_eligible_traceable"] for row in rows):
        blocked.append("untraceable_eligible_span")
    if totals["new_coverage"] == 0:
        blocked.append("no_new_coverage")
    if not new_wins:
        blocked.append("no_new_wins")
    summary = {
        "n_questions": len(rows),
        "baseline_strict_ok": len(baseline_ok),
        "qualified_strict_ok": len(qualified_ok),
        "paired": {
            "both_ok": len(set(baseline_ok) & set(qualified_ok)),
            "baseline_only": len(regressions),
            "qualified_only": len(new_wins),
            "neither": len(rows) - len(set(baseline_ok) | set(qualified_ok)),
            "new_wins": new_wins,
            "regressions": regressions,
        },
        "metrics": totals,
        "reason_counts": dict(sorted(Counter(r["reason"] for row in rows for r in row["verdicts"]).items())),
        "by_group": groups,
        "offline_gate": {
            "passed": not blocked,
            "blocked_by": blocked,
            "scope": "synthetic development replay only; never a production switch",
        },
        "production_switch_allowed": False,
    }
    report = {
        "schema": REPORT_SCHEMA,
        "fixture_id": fixture["fixture_id"],
        "fixture_digest": digest(fixture),
        "evidence_class": fixture["evidence_class"],
        "limitation": fixture["limitation"],
        "protocol": fixture["protocol"],
        "records": rows,
        "summary": summary,
    }
    report["report_digest"] = digest(report)
    return report


def verify_report(report: Mapping[str, Any], fixture: Mapping[str, Any]) -> bool:
    expected = evaluate_fixture(fixture)
    if report != expected:
        return False
    payload = dict(report)
    stored = payload.pop("report_digest", None)
    return stored == digest(payload)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--fixture", default=str(PUBLIC_FIXTURE))
    parser.add_argument("--out", help="write sealed report JSON to this local path")
    args = parser.parse_args(argv)
    fixture = load_fixture(args.fixture)
    report = evaluate_fixture(fixture)
    text = json.dumps(report, ensure_ascii=False, indent=2, sort_keys=True) + "\n"
    if args.out:
        out = Path(args.out)
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(text, encoding="utf-8")
        print(f"{out} {report['report_digest']}")
    else:
        print(text, end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
