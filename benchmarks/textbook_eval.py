"""Audit the installed textbook shelf and replay both pre-existing frozen suites."""

import argparse
import json
from pathlib import Path

import httpx

from app import store, textbooks

from . import eval_auth
from . import bridge_eval, mixed_eval
from .atlas import evaluate
from .cardio import cases, frozen, probes
from .hpo_eval import audit, run_paired
from .zh_corpus import corpus as original


def corpus():
    items = original()
    items.update((a.source, a) for a in textbooks.articles(store.catalogue(items)))
    return items


def verify():
    with store.database() as db:
        stored = [
            list(row) for row in db.execute("SELECT * FROM textbook_fts ORDER BY rowid")
        ]
        if stored != list(textbooks.paragraphs()) or textbooks.shelf(db)[
            "count"
        ] != len(stored):
            raise ValueError("教材数据或发布状态不匹配")
        print("Verified textbook blocks", len(stored), flush=True)


def replay(client, suite):
    cases = suite.dataset()[0]
    return run_paired(
        client,
        2,
        cases,
        corpus(),
        schema="textbooks-v1",
        questions=suite.QUESTIONS,
        endpoint_lookup=True,
        relation_lookup=True,
        count_misses=True,
        modes=("hybrid",),
        budgets=(8,),
    )


def legacy(client):
    """Score the original citation IDs without accepting newly available substitutes."""
    ids, _, _ = audit(corpus())
    rows = []
    for case in cases() + cases(True) + probes() + frozen()[0]:
        result = (
            client.post(
                "/api/qa",
                headers=eval_auth.marker(client, "textbook-eval"),
                json={
                    "question": case[1],
                    "endpoint_lookup": True,
                    "candidate_limit": 8,
                    "mode": "hybrid",
                },
            )
            .raise_for_status()
            .json()
        )
        rows.append(
            {"id": case[0], "status": result["status"], **evaluate(case, result, ids)}
        )
    print(
        "Original references",
        sum(row["passed"] for row in rows),
        "/",
        len(rows),
        flush=True,
    )
    return rows


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--base", default="http://127.0.0.1:8791")
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)
    verify()
    with httpx.Client(base_url=args.base, timeout=60, trust_env=False) as client:
        eval_auth.require_admin(client)
        for group, suite in (("mixed", mixed_eval), ("bridge", bridge_eval)):
            result = replay(client, suite)
            (args.out / (group + ".json")).write_bytes(
                (
                    json.dumps(result, ensure_ascii=False, separators=(",", ":")) + "\n"
                ).encode()
            )
        (args.out / "old138.json").write_text(
            json.dumps(legacy(client), ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )
