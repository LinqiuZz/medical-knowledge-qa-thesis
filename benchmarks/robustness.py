"""Offline robustness checks for unseen attributes, ambiguous candidates and missing relations."""

import argparse
import json
import os
import tempfile
from pathlib import Path

from fastapi.testclient import TestClient

from app.main import app

ROOT = Path(__file__).resolve().parent.parent
CASES = ROOT / "benchmarks" / "robustness.json"


def load_cases():
    return json.loads(CASES.read_text(encoding="utf-8"))


def evaluate(client, case):
    body = client.post(
        "/api/qa", json={"question": case["question"], "mode": "rag"}
    ).raise_for_status().json()
    cards = {c["id"]: c for c in body["citations"]}
    sources = sorted(
        {
            cards[cid]["source"] + "." + cid.split(".")[-1]
            for claim in body["claims"]
            for cid in claim["citations"]
        }
    )
    expected = case["expect"]
    passed = body["status"] == expected["status"] and sources == sorted(
        expected["sources"]
    )
    return {
        "id": case["id"],
        "category": case["category"],
        "question": case["question"],
        "status": body["status"],
        "sources": sources,
        "expected": expected,
        "gap": body["trace"].get("gap"),
        "passed": passed,
    }


def run():
    db = tempfile.NamedTemporaryFile(suffix=".sqlite3", delete=False)
    db.close()
    os.environ["ECG_DB"] = db.name
    os.environ.pop("NEO4J_URI", None)
    cases = load_cases()
    try:
        with TestClient(app) as client:
            items = [evaluate(client, case) for case in cases]
    finally:
        try:
            os.unlink(db.name)
        except OSError:
            pass
    categories = sorted({item["category"] for item in items})
    return {
        "summary": {
            "total": len(items),
            "passed": sum(item["passed"] for item in items),
            "by_category": {
                name: {
                    "total": sum(item["category"] == name for item in items),
                    "passed": sum(
                        item["passed"] and item["category"] == name for item in items
                    ),
                }
                for name in categories
            },
        },
        "items": items,
    }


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
    if result["summary"]["passed"] != result["summary"]["total"]:
        raise SystemExit("robustness checks failed")


if __name__ == "__main__":
    main()
