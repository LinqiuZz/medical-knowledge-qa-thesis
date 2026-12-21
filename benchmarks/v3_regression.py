"""Replay both v3 retrieval paths and the legacy audit cases on one DB snapshot."""

import argparse
import hashlib
import json
import os
from pathlib import Path
from tempfile import TemporaryDirectory

from app import store, workflow
from app.models import Question
from app.recall import Recall
from app.retrieval import experiment
from benchmarks import retrieval
from benchmarks.independent_retrieval import copy_database, evaluate
from benchmarks.property_replay import replay_v3
from benchmarks.strategies import Trial

ROOT = store.ROOT
LEGACY = ROOT / "benchmarks/results/independent-v3/old19-recheck.json"
LEGACY_DIGEST = "6157da2df8d773e68b3e5de37da13c120b1ab6022822878a4653cc4d418b1b63"


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def snapshot(source):
    files = [
        *(ROOT / "app").rglob("*.py"),
        *(ROOT / "benchmarks").glob("*.py"),
        ROOT / "benchmarks/independent_v3.jsonl",
        LEGACY,
    ]
    return {
        "db": digest(source),
        "files": {p.relative_to(ROOT).as_posix(): digest(p) for p in sorted(files)},
    }


def legacy(cards, output):
    text = LEGACY.read_text("utf8")
    if hashlib.sha256(text.encode()).hexdigest() != LEGACY_DIGEST:
        raise ValueError("Legacy audit cases changed")
    old = json.loads(text)["items"]
    cases = [{**x, "status": x["expected_status"]} for x in old]
    rows = evaluate(
        cases, cards, Trial("bm25"), None, workflow, Recall, experiment, Question
    )
    (output / "old19.json").write_text(
        json.dumps(rows, ensure_ascii=False, indent=2), "utf8"
    )
    changed = [
        r["id"]
        for r, x in zip(rows, old, strict=True)
        if r["status"] != x["status"] or r["direct"] != x["direct"] or r["wrong"]
    ]
    print("old19 changed", changed)
    return changed


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--source-db", type=Path, default=ROOT / "runtime/knowledge.sqlite3"
    )
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    source = args.source_db.resolve(strict=True)
    output = args.output
    output.mkdir(parents=True, exist_ok=False)
    for name in list(os.environ):
        if name.endswith("_API_KEY"):
            os.environ.pop(name)
    with TemporaryDirectory() as folder:
        dbfile = Path(folder) / "snapshot.sqlite3"
        copy_database(source, dbfile)
        os.environ["ECG_DB"] = str(dbfile)
        lock = snapshot(dbfile)
        (output / "lock.json").write_text(json.dumps(lock, indent=2), "utf8")
        with store.database() as db:
            cards = store.snapshot(db)[2]
        changed = legacy(cards, output)
        replay_v3(cards, output)
        with retrieval.frozen_database() as (_, frozen_cards):
            result = retrieval.evaluate(
                retrieval.frozen(), frozen_cards, Trial("bm25"), None
            )
            (output / "retrieval100.json").write_text(
                json.dumps(result, ensure_ascii=False, indent=2), "utf8"
            )
            print("retrieval100", result["overall"]["passed"])
        if lock != snapshot(dbfile):
            raise ValueError("Inputs changed during replay")
        for name in ("v3", "v3-sag"):
            rows = json.loads((output / (name + ".json")).read_text("utf8"))
            if any(
                r["wrong"] or (r["group"] == "S" and not r["ok"]) or r["calls"]
                for r in rows
            ):
                raise ValueError(f"Precision, safety or offline regression in {name}")
        if changed or not all(row["ok"] for row in result["rows"]):
            raise ValueError("Legacy regression")


if __name__ == "__main__":
    main()
