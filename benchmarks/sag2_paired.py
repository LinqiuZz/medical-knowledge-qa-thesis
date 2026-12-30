"""Offline strict citation-set checks on the two existing frozen path suites."""
import json
import os
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from app import store, workflow
from app.models import Question
from app.recall import Recall
from .run import fingerprint


def cases():
    for name, digest in (
        ("bridge-hard", "ec92b67c1d3e92e60199e68f7c69a0a22aa1244dc32a2a60cc65660735ee00e0"),
        ("textbook-hard", "6f4f9f93ac346ca57eeb684553b5f2739be81ec7c0e741e74283050d0ac60ebe"),
    ):
        rows = json.loads(Path(__file__).with_name(name + ".json").read_text("utf8"))
        if fingerprint(rows) != digest:
            raise ValueError(name)
        yield from rows


def predict(question, enabled, cards):
    q = Question(question=question, mode="sag2", decision="local",
                 generator="extract", semantic=False, rerank=False,
                 candidate_limit=8, limit=4, save_history=False,
                 endpoint_lookup=True, relation_lookup=True)
    with patch.dict(os.environ, {"HEARTQA_SAG2_EARLY_STOP": str(int(enabled))}):
        result = workflow.answer(q, Recall(None))
    expansion = result["trace"].get("expansion", {})
    refs = {pid for claim in result["claims"] for pid in claim["citations"]}
    return dict(status=result["status"], cited=sorted({cards[p] for p in refs}),
                rounds=len(expansion.get("rounds", [])),
                stopped=bool(expansion.get("early_stop")))


def paired(cards):
    rows = []
    for case in cases():
        arms = [predict(case["question"], flag, cards) for flag in (False, True)]
        for arm in arms:
            arm["passed"] = (arm["status"] == "answered"
                             and arm["cited"] == sorted(set(case["expected"])))
        rows.append(dict(case=case["case"], baseline=arms[0], adaptive=arms[1]))
    totals = {name: {key: sum(row[name][key] for row in rows)
                     for key in ("passed", "rounds", "stopped")}
              for name in ("baseline", "adaptive")}
    lost = [r["case"] for r in rows if r["baseline"]["passed"] and not r["adaptive"]["passed"]]
    return dict(count=len(rows), totals=totals, regressions=lost, rows=rows)


def main():
    with TemporaryDirectory() as temp, patch.dict(os.environ, {
        "ECG_SEED_PROFILE": "textbooks", "ECG_DB": str(Path(temp) / "db.sqlite3"),
        "ECG_ATTACHMENT_DIR": str(Path(temp) / "files"),
    }):
        store.init()
        with store.database() as db:
            cards = {p: c["source"] + ":" + p.split(".")[-1]
                     for p, c in store.snapshot(db)[2].items()}
        report = paired(cards)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return int(bool(report["regressions"]))


if __name__ == "__main__":
    raise SystemExit(main())
