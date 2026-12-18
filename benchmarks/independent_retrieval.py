"""Evaluate the frozen independent 100-question blind suite.

The suite is locked by its own SHA-256 and by a digest of the published card
snapshot.  A changed suite or corpus aborts rather than silently re-scoring.
The runner copies the live database to a temporary file and never writes to it.
"""

import argparse
import hashlib
import json
import os
import sqlite3
from pathlib import Path
from tempfile import TemporaryDirectory
from time import perf_counter

from .retrieval import ROOT, key, score, summary

SUITE = ROOT / "benchmarks" / "independent100-20261216.jsonl"
MANIFEST = ROOT / "benchmarks" / "independent100-20261216.manifest.json"
CASE_LIMIT = 4


def load_suite():
    manifest = json.loads(MANIFEST.read_text("utf8"))
    content = SUITE.read_text("utf8")
    digest = hashlib.sha256(content.encode("utf8")).hexdigest()
    if digest != manifest["sha256"]:
        raise ValueError("Independent suite changed after freeze")
    cases = [json.loads(line) for line in content.splitlines() if line]
    if len(cases) != manifest["questions"]:
        raise ValueError("Independent suite question count changed")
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
    with sqlite3.connect(source) as source_db, sqlite3.connect(destination) as dest_db:
        source_db.backup(dest_db)


def evaluate(cases, cards, trial, graph, workflow, Recall, experiment, Question):
    rows = []
    for case in cases:
        trial.reset()
        trial.case = case["id"]
        question = Question(
            question=case["question"],
            mode="rag" if graph is None else "sag",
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
            result = workflow.answer(question, Recall(graph))
            elapsed = (perf_counter() - start) * 1000
        finally:
            experiment.reset(token)
        row = score(case, result, cards, trial, elapsed)
        row["group"] = case["group"]
        row["question"] = case["question"]
        rows.append(row)
    return rows


def run(args):
    from app import store, workflow
    from app.models import Question
    from app.recall import Recall
    from app.retrieval import experiment
    from benchmarks.strategies import Trial

    cases, manifest = load_suite()
    source_db = Path(args.source_db).resolve() if args.source_db else (
        ROOT / "runtime" / "knowledge.sqlite3"
    )
    previous_db = os.environ.get("ECG_DB")

    with TemporaryDirectory() as tmp:
        if args.db:
            database = Path(args.db).resolve()
        else:
            database = Path(tmp) / "independent100.sqlite3"
            copy_database(source_db, database)
        os.environ["ECG_DB"] = str(database)
        try:
            with store.database() as db:
                revisions, catalogue, evidence, vocabulary = store.snapshot(db)
            if {
                "published_sources": len(revisions),
                "published_passages": len(evidence),
                "published_entities": len(catalogue),
            } != manifest["corpus"]:
                raise ValueError("Published corpus counts changed since freeze")
            actual_snapshot = cards_snapshot_digest(evidence)
            if actual_snapshot != manifest["snapshot_sha256"]:
                raise ValueError("Published corpus content changed since freeze")
            trial = Trial(args.method)
            graph = None
            if trial.method != "bm25":
                raise ValueError("This runner currently evaluates BM25 only")
            trial.case = None
            rows = evaluate(
                cases,
                evidence,
                trial,
                graph,
                workflow,
                Recall,
                experiment,
                Question,
            )
        finally:
            if previous_db is None:
                os.environ.pop("ECG_DB", None)
            else:
                os.environ["ECG_DB"] = previous_db

    groups = {
        group: summary([row for row in rows if row["group"] == group])
        for group in sorted({row["group"] for row in rows})
    }
    report = {
        "suite": manifest["suite"],
        "suite_sha256": manifest["sha256"],
        "snapshot_sha256": manifest["snapshot_sha256"],
        "frozen_at": manifest["frozen_at"],
        "method": args.method,
        "candidate_limit": CASE_LIMIT,
        "generator": "extract",
        "corpus": manifest["corpus"],
        "overall": summary(rows),
        "groups": groups,
        "rows": rows,
    }
    args.output.mkdir(parents=True, exist_ok=True)
    target = args.output / (args.method + ".json")
    target.write_text(
        json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf8"
    )
    print(json.dumps({"method": args.method, "overall": report["overall"]}, ensure_ascii=False))
    for group, result in groups.items():
        print(group, json.dumps(result, ensure_ascii=False))
    failed = [row["id"] for row in rows if not row["ok"]]
    if failed:
        print("failed:", " ".join(failed))
    return report


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--method", default="bm25")
    parser.add_argument("--db", type=Path, default=None)
    parser.add_argument("--source-db", type=Path, default=None)
    parser.add_argument(
        "--output",
        type=Path,
        default=ROOT / "benchmarks" / "results" / "retrieval-optimization" / "independent",
    )
    run(parser.parse_args())


if __name__ == "__main__":
    main()
