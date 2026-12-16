"""Compare sequential and staged-parallel subquestion orchestration in process."""

import argparse
import json
import os
import platform
import random
import tempfile
from datetime import UTC, datetime
from pathlib import Path
from statistics import median
from time import perf_counter

from fastapi.testclient import TestClient

from app.main import app

if __package__:
    from .run import ROOT, fingerprint, load
else:
    from run import ROOT, fingerprint, load

CASE_FILES = ("benchmarks/compound-v2.json", "benchmarks/workflow-v3.json")
ENV = "ECG_PARALLEL_SUBQUESTIONS"
SEED = 30703


def load_cases():
    seen, cases = set(), []
    for name in CASE_FILES:
        data = load(ROOT / name)
        for case in data["cases"]:
            if case["question"] not in seen:
                seen.add(case["question"])
                cases.append(case)
    return cases


def comparable(payload):
    """Drop wall-clock fields, revisions and ids; keep answers and citations."""
    body = json.loads(json.dumps(payload, ensure_ascii=False))

    def clean(node):
        node.pop("trace", None)
        node.pop("citation_ids", None)
        for card in node.get("citations", []):
            card.pop("revision", None)
        for claim in node.get("claims", []):
            claim.pop("subquestion_id", None)
        for child in node.get("subanswers", []):
            clean(child)
        return node

    return clean(body)


def request(client, case, parallel):
    previous = os.environ.get(ENV)
    if parallel:
        os.environ[ENV] = "1"
    else:
        os.environ.pop(ENV, None)
    try:
        payload = {
            "question": case["question"],
            "mode": "rag",
            "generator": "extract",
            "limit": 4,
        }
        if case.get("context_entity"):
            payload["context_entity"] = case["context_entity"]
        start = perf_counter()
        body = client.post("/api/qa", json=payload).raise_for_status().json()
        elapsed = round((perf_counter() - start) * 1000, 2)
        parts = body.get("subanswers", [body])
        segments = [p["status"] for p in body.get("subanswers", [body])]
        return {
            "ms": elapsed,
            "subquestions": len(parts),
            "status": body["status"],
            "citations": len([c for c in body["citations"]]),
            "sub_statuses": segments,
            "parallel_stages": body["trace"].get("parallel_stages"),
            "body": comparable(body),
        }
    finally:
        if previous is None:
            os.environ.pop(ENV, None)
        else:
            os.environ[ENV] = previous


def measure(rows, key):
    values = sorted(r[key]["ms"] for r in rows)
    return {
        "n": len(values),
        "p50_ms": round(median(values), 2),
        "max_ms": max(values),
        "total_ms": round(sum(values), 2),
    }


def strip_body(result):
    return {key: value for key, value in result.items() if key != "body"}


def run(rounds=3):
    if rounds < 1:
        raise ValueError("rounds must be positive")
    cases = load_cases()
    corpus = load(ROOT / "data" / "knowledge.json") + load(
        ROOT / "data" / "wiki-extra.json"
    )
    db = tempfile.NamedTemporaryFile(suffix=".sqlite3", delete=False)
    db.close()
    previous = {
        name: os.environ.get(name)
        for name in ("ECG_DB", "ECG_SEED_PROFILE", "NEO4J_URI")
    }
    os.environ["ECG_DB"] = db.name
    os.environ["ECG_SEED_PROFILE"] = "full"
    os.environ.pop("NEO4J_URI", None)
    records = {}
    samples = []
    try:
        with TestClient(app) as client:
            warm = {"id": "warmup", "question": "Holter 是什么检查？"}
            request(client, warm, False)
            request(client, warm, True)
            for cycle in range(rounds):
                order = list(enumerate(cases))
                random.Random(SEED + cycle).shuffle(order)
                for idx, case in order:
                    pair = (
                        ("sequential", "parallel")
                        if (idx + cycle) % 2 == 0
                        else ("parallel", "sequential")
                    )
                    results = {
                        name: request(client, case, name == "parallel")
                        for name in pair
                    }
                    sequential, parallel = results["sequential"], results["parallel"]
                    same = sequential["body"] == parallel["body"]
                    record = records.get(case["question"])
                    if record is None:
                        record = records[case["question"]] = {
                            "case": case,
                            "sequential_body": sequential["body"],
                            "parallel_body": parallel["body"],
                            "samples": [],
                        }
                    elif (
                        record["sequential_body"] != sequential["body"]
                        or record["parallel_body"] != parallel["body"]
                    ):
                        raise ValueError(
                            "Outcome changed during repeated measurement: "
                            + str(case["id"])
                        )
                    sample = {
                        "case_id": case["id"],
                        "question": case["question"],
                        "round": cycle + 1,
                        "order": list(pair),
                        "sequential": strip_body(sequential),
                        "parallel": strip_body(parallel),
                        "same": same,
                    }
                    record["samples"].append(sample)
                    samples.append(sample)
    finally:
        try:
            os.unlink(db.name)
        except OSError:
            pass
        for name, value in previous.items():
            if value is None:
                os.environ.pop(name, None)
            else:
                os.environ[name] = value
    items = []
    for case in cases:
        record = records[case["question"]]
        measurements = record["samples"]
        sequential = measurements[0]["sequential"]
        parallel = measurements[0]["parallel"]
        items.append(
            {
                "id": case.get("id"),
                "question": case["question"],
                "subquestions": sequential["subquestions"],
                "same": all(sample["same"] for sample in measurements),
                "sequential": {
                    **sequential,
                    "ms": round(median(s["sequential"]["ms"] for s in measurements), 2),
                },
                "parallel": {
                    **parallel,
                    "ms": round(median(s["parallel"]["ms"] for s in measurements), 2),
                },
                "samples": [
                    {
                        "round": sample["round"],
                        "order": sample["order"],
                        "sequential_ms": sample["sequential"]["ms"],
                        "parallel_ms": sample["parallel"]["ms"],
                        "same": sample["same"],
                    }
                    for sample in measurements
                ],
            }
        )
    multi = [item for item in items if item["subquestions"] > 1]
    multi_questions = {item["question"] for item in multi}
    multi_samples = [
        sample for sample in samples if sample["question"] in multi_questions
    ]
    case_medians = [
        {
            "sequential": {"ms": item["sequential"]["ms"]},
            "parallel": {"ms": item["parallel"]["ms"]},
        }
        for item in multi
    ]
    summary = {
        "cases": len(items),
        "rounds": rounds,
        "multi_unit_cases": len(multi),
        "multi_timing_samples": len(multi_samples),
        "identical": sum(item["same"] for item in items),
        "identical_multi": sum(item["same"] for item in multi),
        "sequential_multi": measure(multi_samples, "sequential"),
        "parallel_multi": measure(multi_samples, "parallel"),
        "sequential_case_medians": measure(case_medians, "sequential"),
        "parallel_case_medians": measure(case_medians, "parallel"),
        "staged_cases": sum(
            bool(item["parallel"]["parallel_stages"])
            and len(item["parallel"]["parallel_stages"]) < item["subquestions"]
            for item in items
        ),
    }
    manifest = {
        "finished_utc": datetime.now(UTC).isoformat(),
        "rounds": rounds,
        "seed": SEED,
        "warmup_requests": 2,
        "order_policy": (
            "case order shuffled per round by the fixed seed; sequential/parallel "
            "order alternates by case and round"
        ),
        "python": platform.python_version(),
        "case_files": list(CASE_FILES),
        "cases_sha256": fingerprint(cases),
        "corpus_sha256": fingerprint(corpus),
        "seed_profile": "full",
        "mode": "rag",
        "generator": "extract",
        "limit": 4,
        "parallel_env": ENV,
        "transport": "FastAPI TestClient (in-process, no Neo4j/DSH/Ollama)",
    }
    return {"manifest": manifest, "summary": summary, "items": items}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", type=Path)
    parser.add_argument("--rounds", type=int, default=3)
    args = parser.parse_args()
    if args.rounds < 1:
        parser.error("rounds must be positive")
    result = run(rounds=args.rounds)
    text = json.dumps(result, ensure_ascii=False, indent=1)
    if args.output:
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_text(text + "\n", encoding="utf-8", newline="\n")
    print(json.dumps(result["summary"], ensure_ascii=False, indent=2))
    if result["summary"]["identical"] != result["summary"]["cases"]:
        raise SystemExit("sequential and parallel responses differ")


if __name__ == "__main__":
    main()
