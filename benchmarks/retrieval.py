"""Offline by default. Run with python -m benchmarks.retrieval."""

import argparse
import hashlib
import json
import math
import os
import uuid
from collections import Counter
from contextlib import contextmanager
from pathlib import Path
from tempfile import TemporaryDirectory
from time import perf_counter
from unittest.mock import patch

from app import store, workflow
from app.models import Question
from app.recall import Recall
from app.retrieval import experiment

ROOT = store.ROOT
CANDIDATE_LIMIT = 4
FILES = {
    "benchmarks/retrieval100.jsonl": "9e631078410e71045b38d094f0102847986e8dd1f76cd74798b6ba18cee34ede",
    "data/knowledge.json": "b1a5420c51e9b8b70d18fa9578e70289741234b9d869896e323dbdbc0fb8feab",
    "data/wiki-extra.json": "c4a0a16ab6ea111fd72ed3b8780a20c68bd8a6f5aed1f3c8462c65e219a28a23",
}


def frozen_file(path):
    if path.startswith("data/"):
        return ROOT / "benchmarks/fixtures/retrieval100" / Path(path).name
    return ROOT / path


def frozen():
    for path, digest in FILES.items():
        content = frozen_file(path).read_text("utf8")
        if hashlib.sha256(content.encode()).hexdigest() != digest:
            raise ValueError(f"Frozen input changed: {path}")
    return [
        json.loads(line)
        for line in (ROOT / next(iter(FILES))).read_text("utf8").splitlines()
    ]


@contextmanager
def frozen_database():
    """Use the two historical seeds only. Never touch the live DB or updated seeds."""
    frozen()
    with (
        TemporaryDirectory() as tmp,
        patch.dict(
            os.environ, ECG_DB=str(Path(tmp) / "seed.db"), ECG_SEED_PROFILE="core"
        ),
    ):
        data = Path(tmp) / "data"
        data.mkdir()
        articles = [
            article
            for path in FILES
            if path.startswith("data/")
            for article in json.loads(frozen_file(path).read_text("utf8"))
        ]
        (data / "knowledge.json").write_text(json.dumps(articles), encoding="utf8")
        # Stable IDs preserve tie breaking across runs, including graph projection.
        with (
            patch.object(store, "ROOT", Path(tmp)),
            patch.object(store, "uuid") as seed_ids,
        ):
            seed_ids.uuid4.side_effect = (
                uuid.UUID(int=i) for i in range(1, len(articles) + 1)
            )
            store.init()
        with store.database() as db:
            revisions, _, cards, _ = store.snapshot(db)
        yield revisions, cards


def key(card):
    return card["source"] + "." + card["id"].split(".")[-1]


def score(case, result, cards, trial, elapsed_ms):
    """Score one case; ``elapsed_ms`` is an end-to-end duration in milliseconds."""
    gold = set(case["gold"])

    def keys(ids):
        return sorted(key(cards[i]) for i in ids)

    cited = {c["id"] for c in result["citations"]}
    direct = {i for claim in result["claims"] for i in claim["citations"]}
    valid = {
        i
        for i in direct & cited
        if i in cards
        and key(cards[i]) in gold
        and all(
            claim["text"] == cards[i]["summary"]
            for claim in result["claims"]
            if i in claim["citations"]
        )
    }
    correct = set(keys(valid))
    # Graph traversal support is not an additional answer claim.
    wrong = bool(direct - valid)
    ok = result["status"] == case["status"] and correct == gold and not wrong
    units = []
    for part in result.get("subanswers", [result]):
        trace = part["trace"]
        citations = {p for c in part["claims"] for p in c["citations"]}
        channels = trace.get("retrieved_by", {})
        records = {}
        for pid, reason in trace.get("evidence_filter", {}).items():
            origins = [
                name
                for name, ids in channels.items()
                if name != "fusion" and pid in ids
            ]
            selected = pid in trace.get("selected_ids", [])
            records[key(cards[pid])] = {
                "via": origins or ["expansion"],
                "eligible": reason == "eligible",
                "selected": selected,
                "cited": pid in citations,
                "reason": (
                    "cited"
                    if pid in citations
                    else reason
                    if reason != "eligible"
                    else trace.get("gap") or ("omitted" if selected else "not_selected")
                ),
            }
        units.append(
            {
                "status": part["status"],
                "intent": trace.get("intent"),
                "targets": trace.get("target_entities", []),
                "roles": trace.get("roles", []),
                "depends_on": trace.get("depends_on"),
                "context": keys(trace.get("context_sources", [])),
                "direct": keys(citations),
                "eligible": sorted(k for k, v in records.items() if v["eligible"]),
                "reranked": trace.get("reranked", False),
                "candidates": records,
                "planner": trace.get("planner"),
            }
        )
    return {
        "units": units,
        "tokens": dict(trial.usage),
        "failures": trial.failures,
        "id": case["id"],
        "status": result["status"],
        "gold": sorted(gold),
        "candidate": keys(trial.pool),
        "eligible": keys(trial.eligible),
        "direct": keys(direct),
        "hits": len(valid),
        "citations": len(direct),
        "support": keys(cited - direct),
        "ok": ok,
        "wrong": wrong,
        "ms": round(elapsed_ms, 2),
        "calls": dict(trial.calls),
        "actions": trial.actions,
        "retries": trial.retries,
        "degradations": trial.degradations,
    }


def summary(rows):
    def ratio(a, b):
        return round(a / b, 4) if b else None

    positive = [r for r in rows if r["gold"]]
    total = sum(len(r["gold"]) for r in rows)
    times = sorted(r["ms"] for r in rows)
    calls = Counter()
    for r in rows:
        calls.update(r["calls"])
    return dict(
        n=len(rows),
        **{
            stage + "_recall": ratio(
                sum(len(set(r["gold"]) & set(r[stage])) for r in rows), total
            )
            for stage in ("candidate", "eligible", "direct")
        },
        complete=ratio(sum(r["ok"] for r in positive), len(positive)),
        citation_precision=ratio(
            sum(r["hits"] for r in rows), sum(r["citations"] for r in rows)
        ),
        wrong_answer=ratio(sum(r["wrong"] for r in rows), len(rows)),
        passed=sum(r["ok"] for r in rows),
        p95_ms=times[math.ceil(0.95 * len(times)) - 1],
        p50_ms=times[math.ceil(0.50 * len(times)) - 1],
        failed_calls=sum(r["failures"] for r in rows),
        tokens=sum(sum(r["tokens"].values()) for r in rows)
        if any(r["tokens"] for r in rows)
        else (None if calls else 0),
        api_calls=sum(calls.values()),
        providers=dict(calls),
        retries=sum(r["retries"] for r in rows),
        degradations=sum(len(r["degradations"]) for r in rows),
    )


def evaluate(cases, cards, trial, graph):
    rows = []
    for case in cases:
        trial.reset()
        trial.case = case["id"]
        question = Question(
            question=case["question"],
            decision="jev" if getattr(trial, "semantic", False) else "local",
            mode="sag" if trial.graph else "rag",
            generator="extract",
            semantic=False,
            rerank=False,
            save_history=False,
            candidate_limit=CANDIDATE_LIMIT,
        )
        token = experiment.set(trial)
        try:
            start = perf_counter()
            result = workflow.answer(question, Recall(graph))
            elapsed = (perf_counter() - start) * 1000
        finally:
            experiment.reset(token)
        rows.append(score(case, result, cards, trial, elapsed))
    return {
        "overall": summary(rows),
        "groups": {
            g: summary([r for r in rows if r["id"][0] == g])
            for g in sorted({r["id"][0] for r in rows})
        },
        "rows": rows,
    }


def main():
    from .strategies import METHODS, Trial, model_name

    parser = argparse.ArgumentParser()
    parser.add_argument("--methods", nargs="+", choices=METHODS, default=["bm25"])
    parser.add_argument(
        "--output", type=Path, default=ROOT / "runtime" / "retrieval100"
    )
    args = parser.parse_args()
    cases = frozen()
    args.output.mkdir(parents=True, exist_ok=True)
    with frozen_database() as (articles, cards):
        for method in args.methods:
            trial = Trial(method)
            try:
                with trial.services(articles) as graph:
                    report = evaluate(cases, cards, trial, graph)
            except Exception as exc:
                failure = {
                    "method": method,
                    "error": type(exc).__name__,
                    "case": getattr(trial, "case", None),
                    "calls": dict(trial.calls),
                    "actions": trial.actions,
                    "retries": trial.retries,
                    "degradations": trial.degradations,
                }
                (args.output / (method + ".failure.json")).write_text(
                    json.dumps(failure, indent=2), encoding="utf8"
                )
                raise
            print(method, report["overall"])
            (args.output / (method + ".json")).write_text(
                json.dumps(
                    {
                        "method": method,
                        "inputs": FILES,
                        "candidate_limit": CANDIDATE_LIMIT,
                        "generator": "extract",
                        "models": {
                            provider: model_name(provider)
                            for provider in report["overall"]["providers"]
                        },
                        **report,
                    },
                    ensure_ascii=False,
                    indent=2,
                )
                + "\n",
                encoding="utf8",
            )


if __name__ == "__main__":
    main()
