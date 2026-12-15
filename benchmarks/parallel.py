"""Compare sequential and staged-parallel subquestion orchestration in process."""

import argparse
import json
import os
import tempfile
from pathlib import Path
from statistics import median
from time import perf_counter

from fastapi.testclient import TestClient

from app.main import app

ROOT = Path(__file__).resolve().parent.parent
CASE_FILES = ("benchmarks/compound-v2.json", "benchmarks/workflow-v3.json")
ENV = "ECG_PARALLEL_SUBQUESTIONS"


def load_cases():
    seen, cases = set(), []
    for name in CASE_FILES:
        data = json.loads((ROOT / name).read_text(encoding="utf-8"))
        for case in data["cases"]:
            if case["question"] not in seen:
                seen.add(case["question"])
                cases.append(case)
    return cases


def comparable(payload):
    """Drop wall-clock fields, revisions and internal ids; keep answers and citations."""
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
        payload = {"question": case["question"], "mode": "rag", "limit": 4}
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


def run(port=None):
    cases = load_cases()
    db = tempfile.NamedTemporaryFile(suffix=".sqlite3", delete=False)
    db.close()
    os.environ["ECG_DB"] = db.name
    os.environ.pop("NEO4J_URI", None)
    rows = []
    with TestClient(app) as client:
        for case in cases:
            sequential = request(client, case, parallel=False)
            parallel = request(client, case, parallel=True)
            same = sequential["body"] == parallel["body"]
            for result in (sequential, parallel):
                result.pop("body")
            rows.append(
                {
                    "id": case.get("id"),
                    "question": case["question"],
                    "subquestions": sequential["subquestions"],
                    "same": same,
                    "sequential": sequential,
                    "parallel": parallel,
                }
            )
    try:
        os.unlink(db.name)
    except OSError:
        pass
    multi = [r for r in rows if r["subquestions"] > 1]
    summary = {
        "cases": len(rows),
        "multi_unit_cases": len(multi),
        "identical": sum(r["same"] for r in rows),
        "identical_multi": sum(r["same"] for r in multi),
        "sequential_multi": measure(multi, "sequential"),
        "parallel_multi": measure(multi, "parallel"),
        "staged_cases": sum(
            bool(r["parallel"]["parallel_stages"])
            and len(r["parallel"]["parallel_stages"]) < r["subquestions"]
            for r in rows
        ),
    }
    return {"summary": summary, "items": rows}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", type=Path)
    args = parser.parse_args()
    result = run()
    text = json.dumps(result, ensure_ascii=False, indent=1)
    if args.output:
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_text(text + "\n", encoding="utf-8")
    print(json.dumps(result["summary"], ensure_ascii=False, indent=2))
    if result["summary"]["identical"] != result["summary"]["cases"]:
        raise SystemExit("sequential and parallel responses differ")


if __name__ == "__main__":
    main()
