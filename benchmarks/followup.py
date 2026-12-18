"""Targeted, paired dialogue checks. Run via python -m benchmarks.followup."""

import argparse
import json
import os
import tempfile
import uuid
from pathlib import Path
from time import perf_counter
from unittest.mock import patch

from fastapi.testclient import TestClient

from app import store
from app.main import app

# Fixed probes of context resolution. These are not a blind test of medical accuracy.
PAIR = "P波和QRS波群分别是什么？"
CASES = [
    ("P波是什么？", "它反映什么？", "PW"),
    ("T波是什么？", "它代表什么？", "TW"),
    ("QRS波群是什么？", "反映什么？", "QRS"),
    ("QT间期是什么？", "它的起点和终点分别是什么？", "QT"),
    ("QTc是什么？", "它怎么校正？", "QTC"),
    ("Holter是什么？", "这种检查有什么用途？", "AMB"),
    ("常规心电图是什么？", "该检查是什么？", "REST"),
    ("房颤是什么？", "它是什么意思？", "AFIB"),
    (PAIR, "前者反映什么？", "PW"),
    (PAIR, "后者反映什么？", "QRS"),
]


# Added after fixing the initial probes. Use separate subjects for the second set.
EXTRA = [
    ("窦房结是什么？", "它位于哪里？", "SA_NODE"),
    ("左心室是什么？", "它有什么作用？", "LV"),
    ("房室结是什么？", "它负责什么？", "AV_NODE"),
    ("心电图是什么？", "这种检查记录什么？", "ECG"),
    ("PR间期是什么？", "它的起点与终点是什么？", "PR"),
    ("ST段是什么？", "它代表什么？", "ST"),
    ("二尖瓣是什么？三尖瓣是什么？", "后者位于哪里？", "TV"),
    ("心输出量和每搏输出量分别是什么？", "前者是什么意思？", "TCO"),
    ("主动脉是什么？肺动脉是什么？", "后者的作用是什么？", "PULM"),
    ("心脏磁共振是什么？脉搏血氧测定是什么？", "前者是什么？", "CMR"),
]


def evaluate(client, questions):
    user = client.post(
        "/api/auth/register",
        json={"username": "testfollow", "password": uuid.uuid4().hex},
    )
    user.raise_for_status()
    headers = {"Authorization": "Bearer " + user.json()["access_token"]}

    def ask(text, parent=None, save=False):
        start = perf_counter()
        response = client.post(
            "/api/qa",
            headers={**headers, "X-HeartQA-Benchmark": "followup"},
            json={
                "question": text,
                "mode": "rag",
                "save_history": save,
                "reply_to": parent,
            },
        )
        elapsed = round((perf_counter() - start) * 1000, 2)
        if response.status_code == 409 and parent:
            return {
                "trace": {"entities": []},
                "claims": [],
                "status": "unavailable",
            }, elapsed
        response.raise_for_status()
        return response.json(), elapsed

    with store.database() as db:
        cards = store.snapshot(db)[2]

    def run(text, expected, parent):
        answer, ms = ask(text, parent)
        entities = answer["trace"]["entities"]
        cited = {pid for claim in answer["claims"] for pid in claim["citations"]}
        supporting = sorted(
            pid for pid in cited if pid in cards and expected in cards[pid]["entities"]
        )
        return {
            "status": answer["status"],
            "entities": entities,
            "citations": supporting,
            "ms": ms,
            "passed": bool(
                answer["status"] == "answered" and expected in entities and supporting
            ),
        }

    cases = []
    for index, (text, follow, expected) in enumerate(questions):
        initial, _ = ask(text, save=True)
        turn = initial["conversation"]
        row = {
            "question": text,
            "follow": follow,
            "expected": expected,
            "topics": [item["id"] for item in turn["topics"]],
        }
        for key in ("linked", "standalone") if index % 2 else ("standalone", "linked"):
            row[key] = run(follow, expected, turn["id"] if key == "linked" else None)
        cases.append(row)
    control, _ = ask(PAIR, save=True)
    checks = {}
    for text, status in [
        ("它反映什么？", "clarify"),
        ("我应该吃什么药？", "clinical"),
        ("我现在胸痛呼吸困难", "urgent"),
        ("QT间期是什么？", "answered"),
    ]:
        result, _ = ask(text, control["conversation"]["id"])
        checks[text] = {
            "status": result["status"],
            "expected": status,
            "passed": result["status"] == status
            and (status != "answered" or result["trace"]["entities"] == ["QT"]),
        }
    return {
        "profile": "textbooks",
        "mode": "rag",
        "passages": len(cards),
        "passed": {
            k: sum(row[k]["passed"] for row in cases) for k in ("standalone", "linked")
        },
        "count": len(cases),
        "controls": checks,
        "cases": cases,
    }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--extra", action="store_true", help="Use the second subject set"
    )
    args = parser.parse_args()
    with (
        tempfile.TemporaryDirectory() as temp,
        patch.dict(
            os.environ,
            {
                "ECG_SEED_PROFILE": "textbooks",
                "ECG_DB": str(Path(temp) / "trial.sqlite3"),
                "ECG_ATTACHMENT_DIR": str(Path(temp) / "files"),
            },
        ),
    ):
        for key in (
            "NEO4J_URI",
            "TYPESAFE_API_KEY",
            "JEV_API_KEY",
            "WEMM_API_KEY",
            "LINGSHU_API_KEY",
            "LANGFUSE_BASE_URL",
        ):
            os.environ.pop(key, None)
        with TestClient(app) as client:
            print(
                json.dumps(
                    evaluate(client, EXTRA if args.extra else CASES),
                    ensure_ascii=False,
                    indent=2,
                )
            )


if __name__ == "__main__":
    main()
