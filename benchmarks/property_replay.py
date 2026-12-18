"""Offline development probes and recorded candidate replay for attribute questions.

Usage: python -m benchmarks.property_replay --output runtime/property-replay
"""

import argparse
import hashlib
import json
import os
from pathlib import Path
from tempfile import TemporaryDirectory
from time import perf_counter

from app import store, workflow
from app.models import Question
from app.recall import Recall
from app.retrieval import experiment
from benchmarks import atlas
from benchmarks import independent_retrieval as runner
from benchmarks.retrieval import ROOT, key, score, summary
from benchmarks.strategies import Trial

RESULTS = ROOT / "benchmarks/results/retrieval-optimization"
PROBES = RESULTS / "generalization-20261217/probes.jsonl"
DIGEST = "3b35d8cf6dbb8c4bb7b13b19e9d42b0e4d650714b9a506b95b1ed045bb916bb5"


class Replay(Trial):
    """Only replace the candidate list. No historical response or gold is fed to retrieval."""

    def __init__(self, pools, ids):
        super().__init__("bm25")
        self.pools = pools
        self.ids = ids

    def search(self, q, ids, intent, evidence, lexical, rows, graph):
        pool = [self.ids[pid] for pid in self.pools[self.case]]
        if not pool or len(pool) > q.candidate_limit:
            raise ValueError(f"Invalid recorded pool for {self.case}")
        self.pool.update(pool)
        self.channels = {"recorded": pool, "fusion": pool}
        return pool, {}


def replay(cards, output):
    cases, manifest = runner.load_suite()
    if runner.cards_snapshot_digest(cards) != manifest["snapshot_sha256"]:
        raise ValueError("Published snapshot changed")
    archived = json.loads((RESULTS / "model-arms/af.json").read_text("utf8"))
    if (
        archived["suite_sha256"] != manifest["sha256"]
        or archived["snapshot_sha256"] != manifest["snapshot_sha256"]
        or archived["candidate_limit"] != runner.CASE_LIMIT
    ):
        raise ValueError("Incompatible model experiment")
    content = PROBES.read_text("utf8")
    if hashlib.sha256(content.encode()).hexdigest() != DIGEST:
        raise ValueError("Development probes changed")
    probes = [dict(json.loads(line), group="G") for line in content.splitlines()]
    attributes = [row for row in cases if row["group"] == "D"]
    ids = {key(card): pid for pid, card in cards.items()}

    def run(name, questions, trial):
        rows = runner.evaluate(
            questions, cards, trial, None, workflow, Recall, experiment, Question
        )
        if any(r["calls"] or r["failures"] or len(r["units"]) != 1 for r in rows):
            raise ValueError(f"Invalid offline or multi-unit run: {name}")
        print(
            name,
            summary(rows)["passed"],
            "/",
            len(rows),
            "failed",
            [r["id"] for r in rows if not r["ok"]],
        )
        (output / f"{name}.json").write_text(
            json.dumps(rows, ensure_ascii=False, indent=2), "utf8"
        )

    run("probe", probes, Trial("bm25"))
    for arm in "ABCDEF":
        rows = archived["arms"][arm]["rows"]
        pools = {
            r["id"]: list(r["units"][0]["candidates"])
            for r in rows
            if r["group"] == "D" and len(r["units"]) == 1
        }
        if set(pools) != {q["id"] for q in attributes}:
            raise ValueError(f"Incomplete recorded arm: {arm}")
        run(f"pool-{arm}", attributes, Replay(pools, ids))


def replay_atlas(cards, output):
    """Additional frozen regression on the same snapshot, without model APIs."""
    ids = {pid: key(card).replace(".", ":") for pid, card in cards.items()}
    for mode, filename in (("rag", "atlas"), ("sag2", "atlas-sag")):
        rows = []
        for case in atlas.cases(holdout=True):
            question = Question(
                question=case[1],
                mode=mode,
                candidate_limit=4,
                limit=4,
                endpoint_lookup=mode == "sag2",
                relation_lookup=mode == "sag2",
                semantic=False,
                decision="local",
                rerank=False,
                generator="extract",
                save_history=False,
            )
            result = workflow.answer(question, Recall(None))
            rows.append({"id": case[0], **atlas.evaluate(case, result, ids)})
        print(filename, sum(r["passed"] for r in rows), "/", len(rows))
        (output / f"{filename}.json").write_text(
            json.dumps(rows, ensure_ascii=False, indent=2), "utf8"
        )


def replay_v3(cards, output):
    """Score the same frozen questions and exact citations across local routes."""
    path = ROOT / "benchmarks/independent_v3.jsonl"
    manifest = json.loads(path.with_suffix(".manifest.json").read_text("utf8"))
    text = path.read_text("utf8")
    if (
        hashlib.sha256(text.encode()).hexdigest() != manifest["sha256"]
        or runner.cards_snapshot_digest(cards) != manifest["snapshot_sha256"]
    ):
        raise ValueError("V3 suite or knowledge snapshot changed")
    cases = [json.loads(line) for line in text.splitlines()]
    if len(cases) != manifest["questions"] or len({r["id"] for r in cases}) != len(
        cases
    ):
        raise ValueError("Invalid V3 case IDs or count")
    lexical = runner.evaluate(
        cases, cards, Trial("bm25"), None, workflow, Recall, experiment, Question
    )
    expanded = []
    for case in cases:
        query = Question(
            question=case["question"],
            mode="sag2",
            endpoint_lookup=True,
            relation_lookup=True,
            candidate_limit=runner.CASE_LIMIT,
            semantic=False,
            decision="local",
            rerank=False,
            generator="extract",
            save_history=False,
        )
        start = perf_counter()
        result = workflow.answer(query, Recall(None))
        elapsed = (perf_counter() - start) * 1000
        # Do not install a Trial in the workflow: it would bypass SAG2.
        audit = Trial("bm25")
        for part in result.get("subanswers") or [result]:
            trace = part["trace"]
            audit.pool.update(trace.get("retrieved_by", {}).get("fusion", []))
            audit.eligible.update(
                pid
                for pid, reason in trace.get("evidence_filter", {}).items()
                if reason == "eligible"
            )
        expanded.append(
            dict(score(case, result, cards, audit, elapsed), group=case["group"])
        )
    for name, rows in (("v3", lexical), ("v3-sag", expanded)):
        print(name, summary(rows))
        (output / f"{name}.json").write_text(
            json.dumps(rows, ensure_ascii=False, indent=2), "utf8"
        )


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument(
        "--v3",
        action="store_true",
        help="Also run independent_v3 on BM25 and local SAG2",
    )
    parser.add_argument(
        "--source-db", type=Path, default=ROOT / "runtime/knowledge.sqlite3"
    )
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory() as tmp:
        database = Path(tmp) / "copy.sqlite3"
        runner.copy_database(args.source_db.resolve(strict=True), database)
        old = os.environ.get("ECG_DB")
        os.environ["ECG_DB"] = str(database)
        try:
            with store.database() as db:
                cards = store.snapshot(db)[2]
            replay(cards, args.output)
            replay_atlas(cards, args.output)
            if args.v3:
                replay_v3(cards, args.output)
        finally:
            if old is None:
                os.environ.pop("ECG_DB", None)
            else:
                os.environ["ECG_DB"] = old


if __name__ == "__main__":
    main()
