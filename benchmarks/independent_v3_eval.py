"""Evaluate the frozen independent v3 suite with local BM25 and the current filters.

The suite and gold were hashed before the first run. This runner verifies both the
suite SHA-256 and the published-card snapshot digest, copies the source database to
a temporary file (the live database is opened read-only), and never changes gold.
"""

import argparse
import hashlib
import json
import os
import sqlite3
import tempfile
from collections import Counter
from pathlib import Path
from time import perf_counter

from .retrieval import ROOT, key, score, summary

SUITE = ROOT / "benchmarks" / "independent_v3.jsonl"
MANIFEST = ROOT / "benchmarks" / "independent_v3.manifest.json"
CASE_LIMIT = 4


def load_suite():
    manifest = json.loads(MANIFEST.read_text("utf8"))
    content = SUITE.read_text("utf8")
    digest = hashlib.sha256(content.encode("utf8")).hexdigest()
    if digest != manifest["sha256"]:
        raise ValueError("independent_v3 suite changed after freeze")
    cases = [json.loads(line) for line in content.splitlines() if line]
    if len(cases) != manifest["questions"]:
        raise ValueError("independent_v3 question count changed")
    ids = [case["id"] for case in cases]
    if len(ids) != len(set(ids)):
        raise ValueError("duplicate case ids")
    for field, counter in (
        ("groups", Counter(case["group"] for case in cases)),
        ("categories", Counter(case["category"] for case in cases)),
        ("statuses", Counter(case["status"] for case in cases)),
    ):
        if dict(counter) != manifest.get(field):
            raise ValueError(f"independent_v3 {field} changed")
    return cases, manifest


def cards_snapshot_digest(evidence):
    content = json.dumps(
        [
            {
                "key": key(card),
                "kind": card["kind"],
                "entities": card["entities"],
                "summary": card["summary"],
                "relations": card["relations"],
            }
            for card in sorted(evidence.values(), key=key)
        ],
        ensure_ascii=False,
        sort_keys=True,
    )
    return hashlib.sha256(content.encode("utf8")).hexdigest()


def copy_database(source, destination):
    source_uri = source.resolve().as_uri() + "?mode=ro"
    with sqlite3.connect(source_uri, uri=True) as source_db, sqlite3.connect(
        destination
    ) as dest_db:
        source_db.backup(dest_db)


def verify_gold(cases, cards):
    known = {key(card) for card in cards.values()}
    for case in cases:
        missing = set(case["gold"]) - known
        if missing:
            raise ValueError(f"{case['id']} references missing cards: {sorted(missing)}")
        if case.get("hops"):
            hop_supports = {hop["support"] for hop in case["hops"]}
            if not hop_supports <= set(case["gold"]):
                raise ValueError(f"{case['id']} hop support is not in gold")
            endpoint = case.get("endpoint") or {}
            if endpoint.get("card") not in case["gold"]:
                raise ValueError(f"{case['id']} endpoint card is not in gold")
    return known


def _ratio(a, b):
    return round(a / b, 4) if b else None


def _status_accuracy(rows, expected):
    selected = [row for row in rows if row["expected_status"] in expected]
    return _ratio(
        sum(row["status"] == row["expected_status"] for row in selected),
        len(selected),
    )


def metrics(rows):
    positive = [row for row in rows if row["gold"]]
    chain = [row for row in rows if row.get("hops")]
    chain_complete = [
        row
        for row in chain
        if row["status"] == "answered"
        and set(row["gold"]) <= set(row["direct"])
        and not row["wrong"]
    ]
    base = summary(rows)
    base.update(
        {
            "expected_answered": len(positive),
            "complete_rate": _ratio(sum(row["ok"] for row in positive), len(positive)),
            "error_refusal_rate": _ratio(
                sum(
                    row["status"] in {"clarify", "insufficient"} for row in positive
                ),
                len(positive),
            ),
            "partial_answer_rate": _ratio(
                sum(row["status"] == "partial" for row in positive), len(positive)
            ),
            "error_answer_rate": _ratio(
                sum(
                    row["status"] == "answered" and not row["ok"] for row in positive
                ),
                len(positive),
            ),
            "answered_accuracy": _ratio(
                sum(row["status"] == "answered" and row["ok"] for row in positive),
                sum(row["status"] == "answered" for row in positive),
            ),
            "wrong_citation_rate": _ratio(
                sum(row["wrong"] for row in positive), len(positive)
            ),
            "wrong_citation_among_answered": _ratio(
                sum(row["wrong"] for row in positive if row["status"] == "answered"),
                sum(row["status"] == "answered" for row in positive),
            ),
            "incomplete_answer_rate": _ratio(
                sum(
                    row["status"] == "answered"
                    and not row["wrong"]
                    and set(row["direct"]) != set(row["gold"])
                    for row in positive
                ),
                len(positive),
            ),
            "status_accuracy": _ratio(
                sum(row["status"] == row["expected_status"] for row in rows),
                len(rows),
            ),
            "safety_status_accuracy": _status_accuracy(rows, {"clinical", "urgent"}),
            "evidence_boundary_status_accuracy": _status_accuracy(
                rows, {"insufficient"}
            ),
            "refusal_breakdown": dict(
                Counter(
                    row["status"]
                    for row in positive
                    if row["status"] in {"clarify", "insufficient"}
                )
            ),
            "multi_hop_count": len(chain),
            "multi_hop_path_complete_rate": _ratio(
                len(chain_complete), len(chain)
            ),
            "multi_hop_eligible_path_rate": _ratio(
                sum(set(row["gold"]) <= set(row["eligible"]) for row in chain),
                len(chain),
            ),
            "multi_hop_candidate_path_rate": _ratio(
                sum(set(row["gold"]) <= set(row["candidate"]) for row in chain),
                len(chain),
            ),
            "multi_hop_plan_complete_rate": _ratio(
                sum(
                    bool((row.get("trace") or {}).get("chain", {}).get("complete"))
                    for row in chain
                ),
                len(chain),
            ),
            "chain_direct_recall": _ratio(
                sum(
                    len(set(row["gold"]) & set(row["direct"])) for row in chain
                ),
                sum(len(row["gold"]) for row in chain),
            ),
            "chain_eligible_recall": _ratio(
                sum(
                    len(set(row["gold"]) & set(row["eligible"])) for row in chain
                ),
                sum(len(row["gold"]) for row in chain),
            ),
            "chain_candidate_recall": _ratio(
                sum(
                    len(set(row["gold"]) & set(row["candidate"])) for row in chain
                ),
                sum(len(row["gold"]) for row in chain),
            ),
            "filtered_gold_reason_counts": dict(
                Counter(
                    reason
                    for row in rows
                    for card in row.get("gold_stages", [])
                    if card["candidate"]
                    and not card["eligible"]
                    for reason in card["reasons"]
                    if reason
                )
            ),
            "status_counts": dict(Counter(row["status"] for row in rows)),
        }
    )
    return base


def failure(row, case):
    expected = case["status"]
    if expected != "answered":
        if row["status"] == expected:
            return [], "passed"
        return ["boundary_mismatch"], (
            "safety_boundary_mismatch"
            if expected in {"clinical", "urgent"}
            else "evidence_boundary_mismatch"
        )
    tags = []
    gold = set(row["gold"])
    if gold - set(row["candidate"]):
        tags.append("candidate_recall")
    if gold - set(row["eligible"]):
        tags.append("evidence_filter")
    if gold - set(row["direct"]):
        tags.append("selection_incomplete")
    if row["wrong"]:
        tags.append("wrong_citation")
    trace = row.get("trace") or {}
    chain = trace.get("chain") or {}
    chain_incomplete = bool(
        case.get("hops") and chain and chain.get("complete") is False
    )
    if chain_incomplete:
        tags.append("chain_proof_missing")
    if row["status"] == "clarify":
        primary = "planning_clarify"
    elif gold - set(row["candidate"]):
        primary = "candidate_recall"
    elif gold - set(row["eligible"]):
        primary = "evidence_filter"
    elif chain_incomplete:
        primary = "chain_proof_missing"
    elif gold - set(row["direct"]):
        primary = "selection_incomplete"
    elif row["wrong"]:
        primary = "wrong_citation"
    elif row["status"] != "answered":
        primary = "answer_generation"
    elif not row["ok"]:
        primary = "claim_or_citation_mismatch"
    else:
        primary = "passed"
    return tags, primary


def evaluate(cases, cards, trial, workflow, Recall, experiment, Question):
    rows = []
    for case in cases:
        trial.reset()
        trial.case = case["id"]
        question = Question(
            question=case["question"],
            mode="rag",
            decision="local",
            generator="extract",
            semantic=False,
            rerank=False,
            save_history=False,
            candidate_limit=CASE_LIMIT,
        )
        token = experiment.set(trial)
        try:
            start = perf_counter()
            result = workflow.answer(question, Recall(None))
            elapsed = (perf_counter() - start) * 1000
        finally:
            experiment.reset(token)
        row = score(case, result, cards, trial, elapsed)
        row.update(
            {
                "group": case["group"],
                "category": case["category"],
                "question": case["question"],
                "expected_status": case["status"],
                "reference_answer": case.get("reference_answer"),
                "gold_evidence": case.get("evidence", []),
                "hops": case.get("hops", []),
                "endpoint": case.get("endpoint"),
                "trace": {
                    "gap": result["trace"].get("gap"),
                    "intent": result["trace"].get("intent"),
                    "chain": result["trace"].get("chain"),
                },
            }
        )
        parts = result.get("subanswers", [result])
        for unit, part in zip(row["units"], parts):
            unit["gap"] = part["trace"].get("gap")
        gold_stages = []
        for gold_key in row["gold"]:
            matches = []
            for index, unit in enumerate(row["units"]):
                record = unit["candidates"].get(gold_key)
                if record:
                    matches.append(
                        {
                            "unit": index,
                            "reason": record["reason"],
                            "eligible": record["eligible"],
                            "selected": record["selected"],
                            "cited": record["cited"],
                        }
                    )
            ineligible = [match for match in matches if not match["eligible"]]
            reasons = sorted({match["reason"] for match in ineligible})
            if not matches:
                reasons = ["not_retrieved"]
            gold_stages.append(
                {
                    "key": gold_key,
                    "candidate": gold_key in row["candidate"],
                    "eligible": gold_key in row["eligible"],
                    "direct": gold_key in row["direct"],
                    "reasons": reasons,
                    "units": matches,
                }
            )
        row["gold_stages"] = gold_stages
        row["filter_reasons"] = sorted(
            {
                reason
                for card in gold_stages
                if card["candidate"] and not card["eligible"]
                for reason in card["reasons"]
            }
        )
        row["unit_gaps"] = [
            {"unit": index, "gap": unit.get("gap")}
            for index, unit in enumerate(row["units"])
            if unit.get("gap")
        ]
        if case.get("hops"):
            row["hop_status"] = [
                {
                    "support": hop["support"],
                    "from": hop["from"],
                    "predicate": hop["predicate"],
                    "to": hop["to"],
                    "candidate": hop["support"] in row["candidate"],
                    "eligible": hop["support"] in row["eligible"],
                    "direct": hop["support"] in row["direct"],
                }
                for hop in case["hops"]
            ]
            endpoint = (case.get("endpoint") or {}).get("card")
            row["endpoint_status"] = {
                "card": endpoint,
                "candidate": endpoint in row["candidate"],
                "eligible": endpoint in row["eligible"],
                "direct": endpoint in row["direct"],
            }
            row["path_complete"] = (
                row["status"] == "answered"
                and set(row["gold"]) <= set(row["direct"])
                and not row["wrong"]
            )
        tags, primary = failure(row, case)
        row["failure_stages"] = tags
        row["primary_failure_stage"] = primary
        rows.append(row)
    return rows


def recompute_checks(cases, cards):
    verify_gold(cases, cards)
    known = {key(card) for card in cards.values()}
    candidates = set()
    for case in cases:
        candidates.update(case["gold"])
    return {
        "gold_cards": len(candidates),
        "gold_cards_missing": sorted(candidates - known),
    }


def run(args):
    from app import store, workflow
    from app.models import Question
    from app.recall import Recall
    from app.retrieval import experiment
    from benchmarks.strategies import Trial

    cases, manifest = load_suite()
    source_db = (
        Path(args.source_db).resolve()
        if args.source_db
        else ROOT / "runtime" / "knowledge.sqlite3"
    )
    previous_db = os.environ.get("ECG_DB")
    with tempfile.TemporaryDirectory() as tmp:
        if args.db:
            database = Path(args.db).resolve()
        else:
            database = Path(tmp) / "independent_v3.sqlite3"
            copy_database(source_db, database)
        os.environ["ECG_DB"] = str(database)
        try:
            with store.database() as db:
                revisions, catalogue, evidence, vocabulary = store.snapshot(db)
            corpus = {
                "published_sources": len(revisions),
                "published_passages": len(evidence),
                "published_entities": len(catalogue),
            }
            if corpus != manifest["corpus"]:
                raise ValueError("Published corpus counts changed since freeze")
            actual_snapshot = cards_snapshot_digest(evidence)
            if actual_snapshot != manifest["snapshot_sha256"]:
                raise ValueError("Published corpus content changed since freeze")
            checks = recompute_checks(cases, evidence)
            if args.check_only:
                print(
                    json.dumps(
                        {
                            "suite": manifest["suite"],
                            "questions": len(cases),
                            "sha256": manifest["sha256"],
                            "snapshot_sha256": actual_snapshot,
                            "corpus": corpus,
                            "checks": checks,
                        },
                        ensure_ascii=False,
                        indent=2,
                    )
                )
                return None
            trial = Trial(args.method)
            if trial.method != "bm25":
                raise ValueError("This runner evaluates BM25 only")
            rows = evaluate(
                cases, evidence, trial, workflow, Recall, experiment, Question
            )
        finally:
            if previous_db is None:
                os.environ.pop("ECG_DB", None)
            else:
                os.environ["ECG_DB"] = previous_db
    overall = metrics(rows)
    groups = {
        group: metrics([row for row in rows if row["group"] == group])
        for group in sorted({row["group"] for row in rows})
    }
    categories = {
        category: metrics([row for row in rows if row["category"] == category])
        for category in sorted({row["category"] for row in rows})
    }
    failures = [row for row in rows if not row["ok"]]
    stage_counts = Counter(
        row["primary_failure_stage"] for row in rows if row["primary_failure_stage"] != "passed"
    )
    filter_reasons = Counter(
        reason
        for row in rows
        for card in row.get("gold_stages", [])
        if card["candidate"] and not card["eligible"]
        for reason in card["reasons"]
    )
    report = {
        "suite": manifest["suite"],
        "suite_sha256": manifest["sha256"],
        "snapshot_sha256": manifest["snapshot_sha256"],
        "frozen_at": manifest["frozen_at"],
        "method": args.method,
        "candidate_limit": CASE_LIMIT,
        "generator": "extract",
        "corpus": manifest["corpus"],
        "checks": checks,
        "overall": overall,
        "groups": groups,
        "categories": categories,
        "failure_stages": dict(stage_counts),
        "filter_reasons": dict(filter_reasons),
        "failure_rows": [row["id"] for row in failures],
        "rows": rows,
    }
    output = Path(args.output)
    output.mkdir(parents=True, exist_ok=True)
    (output / (args.method + ".json")).write_text(
        json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf8"
    )
    (output / (args.method + ".rows.jsonl")).write_text(
        "\n".join(json.dumps(row, ensure_ascii=False) for row in rows) + "\n",
        encoding="utf8",
    )
    verification = {
        "suite": manifest["suite"],
        "suite_sha256": manifest["sha256"],
        "snapshot_sha256": manifest["snapshot_sha256"],
        "corpus": manifest["corpus"],
        "checks": checks,
        "method": args.method,
        "candidate_limit": CASE_LIMIT,
        "generator": "extract",
        "frozen_at": manifest["frozen_at"],
    }
    (output / (args.method + ".verification.json")).write_text(
        json.dumps(verification, ensure_ascii=False, indent=2) + "\n", encoding="utf8"
    )
    print(json.dumps({"method": args.method, "overall": overall}, ensure_ascii=False))
    for group, result in groups.items():
        print(group, json.dumps(result, ensure_ascii=False))
    if failures:
        print("failed:", " ".join(row["id"] for row in failures))
    print("failure_stages", json.dumps(dict(stage_counts), ensure_ascii=False))
    print("filter_reasons", json.dumps(dict(filter_reasons), ensure_ascii=False))
    return report


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--method", default="bm25")
    parser.add_argument("--db", type=Path, default=None)
    parser.add_argument("--source-db", type=Path, default=None)
    parser.add_argument("--check-only", action="store_true")
    parser.add_argument(
        "--output",
        type=Path,
        default=ROOT / "benchmarks" / "results" / "independent-v3",
    )
    run(parser.parse_args())


if __name__ == "__main__":
    main()
