"""Audit planning and retrieval deltas on the same published snapshot (#39).

The script uses only local seed data or an explicitly provided offline snapshot.
It never calls a model provider: API-key variables are removed and every
question runs with ``decision=local``, ``semantic=False``, ``rerank=False`` and
``generator=extract``.  Planning is compared with the legacy implementation
(``ECG_CHAIN_PLAN=legacy``) against the unified candidate resolver, while
retrieval is compared on the same snapshot and fixed configuration.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import sqlite3
import tempfile
from contextlib import closing
from pathlib import Path
from time import perf_counter

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_OUTPUT = (
    ROOT / "benchmarks" / "results" / "multihop-plan-39-20261218" / "audit.json"
)

ANSWER_CONFIG = {
    "mode": "rag",
    "decision": "local",
    "semantic": False,
    "rerank": False,
    "generator": "extract",
    "reviewer": "none",
    "candidate_limit": 16,
    "limit": 4,
    "endpoint_lookup": True,
    "relation_lookup": True,
    "save_history": False,
}


def _sha256_file(path):
    digest = hashlib.sha256()
    with Path(path).open("rb") as handle:
        for block in iter(lambda: handle.read(1 << 20), b""):
            digest.update(block)
    return digest.hexdigest()


def _without_keys():
    removed = {}
    for name in list(os.environ):
        if name.endswith("_API_KEY") or name == "ECG_CHAIN_PLAN":
            removed[name] = os.environ.pop(name)
    return removed


def _restore_keys(removed):
    os.environ.update(removed)


def _plan_record(question, legacy):
    from app import chain

    parsed = chain.inspect_plan(question, legacy=legacy)
    if parsed.reason:
        return {
            "reason": parsed.reason,
            "steps": None,
            "detail": None,
            "spans": None,
            "anchor": parsed.anchor,
        }
    return {
        "reason": None,
        "steps": [
            (step.predicate, step.reverse) for step in parsed.steps
        ],
        "detail": parsed.detail,
        "spans": [list(span) for span in parsed.spans],
        "anchor": parsed.anchor,
    }


def _retrieval_signature(result):
    trace = result.get("trace") or {}
    claims = result.get("claims") or []
    return {
        "status": result.get("status"),
        "answer": result.get("answer"),
        "citations": [card.get("id") for card in result.get("citations", [])],
        "claims": [
            (claim.get("text"), list(claim.get("citations", [])))
            for claim in claims
        ],
        "selected": trace.get("selected"),
        "fallback": trace.get("fallback"),
        "entities": trace.get("entities"),
        "steps": trace.get("steps"),
        "chain": trace.get("chain"),
        "evidence_filter": trace.get("evidence_filter"),
        "candidates": trace.get("candidates"),
    }


def _run_question(question_text, legacy, recall_cls, question_model, workflow):
    from app import chain

    if legacy:
        os.environ[chain.PLAN_MODE_ENV] = "legacy"
    else:
        os.environ.pop(chain.PLAN_MODE_ENV, None)
    try:
        question = question_model(question=question_text, **ANSWER_CONFIG)
        started = perf_counter()
        result = workflow.answer(question, recall_cls(None))
        elapsed_ms = round((perf_counter() - started) * 1000, 3)
    finally:
        os.environ.pop("ECG_CHAIN_PLAN", None)
    return result, elapsed_ms


def _audit_suite(
    name,
    cases,
    expected_steps,
    recall_cls,
    question_model,
    workflow,
    *,
    include_questions=True,
):
    from app import chain

    rows = []
    semantic_changes = 0
    span_changes = 0
    retrieval_changes = 0
    expected_matches = 0
    for case in cases:
        question = case["question"]
        old_plan = _plan_record(question, legacy=True)
        new_plan = _plan_record(question, legacy=False)
        if old_plan["reason"] is None and new_plan["reason"] is None:
            same_semantics = (
                old_plan["steps"] == new_plan["steps"]
                and old_plan["detail"] == new_plan["detail"]
            )
            same_spans = old_plan["spans"] == new_plan["spans"]
        elif old_plan["reason"] is None or new_plan["reason"] is None:
            same_semantics = False
            same_spans = False
        else:
            same_semantics = old_plan["reason"] == new_plan["reason"]
            same_spans = same_semantics
        if not same_semantics:
            semantic_changes += 1
        if not same_spans:
            span_changes += 1
        expected = expected_steps(case)
        actual = (
            [tuple(item) for item in new_plan["steps"]]
            if new_plan["steps"] is not None
            else None
        )
        if actual == expected:
            expected_matches += 1

        old_result, _ = _run_question(
            question, True, recall_cls, question_model, workflow
        )
        new_result, _ = _run_question(
            question, False, recall_cls, question_model, workflow
        )
        old_signature = _retrieval_signature(old_result)
        new_signature = _retrieval_signature(new_result)
        retrieval_same = old_signature == new_signature
        if not retrieval_same:
            retrieval_changes += 1
        row = {
            "id": case.get("id"),
            "expected_steps": [list(item) for item in expected],
            "legacy_plan": old_plan,
            "new_plan": new_plan,
            "plan_semantics_changed": not same_semantics,
            "plan_spans_changed": not same_spans,
            "expected_matches_new": actual == expected,
            "retrieval_changed": not retrieval_same,
            "old_status": old_result.get("status"),
            "new_status": new_result.get("status"),
            "old_chain": (old_result.get("trace") or {}).get("chain"),
            "new_chain": (new_result.get("trace") or {}).get("chain"),
            "old_citations": [
                card.get("id") for card in old_result.get("citations", [])
            ],
            "new_citations": [
                card.get("id") for card in new_result.get("citations", [])
            ],
        }
        if include_questions:
            row = {"id": row["id"], "question": question, **row}
        rows.append(row)
    return {
        "suite": name,
        "total": len(cases),
        "questions_included": include_questions,
        "expected_steps_match_new": expected_matches,
        "plan_semantic_changes": semantic_changes,
        "plan_span_changes": span_changes,
        "retrieval_changes": retrieval_changes,
        "rows": rows,
    }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT)
    parser.add_argument("--v3-suite", type=Path, default=None)
    parser.add_argument("--v3-manifest", type=Path, default=None)
    parser.add_argument("--v3-db", type=Path, default=None)
    args = parser.parse_args()

    removed = _without_keys()
    manifest = {
        "tool": "benchmarks/multihop_plan_audit.py",
        "answer_config": ANSWER_CONFIG,
        "network": "no provider keys; decision=local; generator=extract",
    }
    try:
        with tempfile.TemporaryDirectory(prefix="plan-audit-") as temp:
            old_db = os.environ.get("ECG_DB")
            old_profile = os.environ.get("ECG_SEED_PROFILE")
            db_path = Path(temp) / "knowledge.sqlite3"
            os.environ["ECG_DB"] = str(db_path)
            os.environ["ECG_SEED_PROFILE"] = "textbooks"
            try:
                from app import chain, store, workflow
                from app.models import Question
                from app.recall import Recall
                from benchmarks import independent_eval as ev
                from benchmarks.independent_retrieval import (
                    cards_snapshot_digest,
                )

                store.init()
                with store.database() as db:
                    articles, catalogue, evidence, vocabulary = store.snapshot(db)
                manifest["snapshot"] = {
                    "profile": "textbooks",
                    "published_sources": len(articles),
                    "published_passages": len(evidence),
                    "published_entities": len(catalogue),
                    "snapshot_sha256": cards_snapshot_digest(evidence),
                }

                v1 = ev.load_cases("v1")["questions"]
                v2 = ev.load_cases("v2")["questions"]
                suites = [
                    _audit_suite(
                        "independent-20261216 (v1)",
                        v1,
                        lambda case: [
                            (step["predicate"], bool(step.get("reverse")))
                            for step in case["steps"]
                        ],
                        Recall,
                        Question,
                        workflow,
                    ),
                    _audit_suite(
                        "independent-v2-20261216",
                        v2,
                        lambda case: [
                            (step["predicate"], bool(step.get("reverse")))
                            for step in case["steps"]
                        ],
                        Recall,
                        Question,
                        workflow,
                    ),
                ]
                manifest["public_frozen_suites"] = suites

                if args.v3_suite and args.v3_manifest and args.v3_db:
                    from benchmarks import multihop_runner as runner

                    cases, v3_manifest = runner.load_chain_cases(
                        args.v3_suite, args.v3_manifest
                    )
                    snapshot_db = Path(temp) / "snapshot.sqlite3"
                    with closing(sqlite3.connect(args.v3_db)) as source_db, closing(
                        sqlite3.connect(snapshot_db)
                    ) as destination_db:
                        source_db.backup(destination_db)
                    os.environ["ECG_DB"] = str(snapshot_db)
                    with store.database() as db:
                        _articles, _catalogue, snapshot_evidence, _vocab = (
                            store.snapshot(db)
                        )
                    digest = cards_snapshot_digest(snapshot_evidence)
                    if digest != v3_manifest["snapshot_sha256"]:
                        raise ValueError(
                            "v3 snapshot changed after freeze (sha256 mismatch)"
                        )
                    manifest["local_v3_snapshot"] = {
                        "suite_sha256": _sha256_file(args.v3_suite),
                        "manifest_sha256": _sha256_file(args.v3_manifest),
                        "snapshot_sha256": digest,
                        "source": "local frozen input, not committed to public checkout",
                    }
                    manifest["local_v3_chain"] = _audit_suite(
                        "independent_v3 chain subset",
                        cases,
                        lambda case: [
                            (hop["predicate"], bool(hop.get("reverse")))
                            for hop in case["hops"]
                        ],
                        Recall,
                        Question,
                        workflow,
                        include_questions=False,
                    )
                else:
                    manifest["local_v3_chain"] = {
                        "skipped": "no --v3-suite/--v3-manifest/--v3-db arguments",
                    }
            finally:
                if old_db is None:
                    os.environ.pop("ECG_DB", None)
                else:
                    os.environ["ECG_DB"] = old_db
                if old_profile is None:
                    os.environ.pop("ECG_SEED_PROFILE", None)
                else:
                    os.environ["ECG_SEED_PROFILE"] = old_profile
    finally:
        _restore_keys(removed)

    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    summary = {
        "snapshot": manifest.get("snapshot"),
        "public_frozen_suites": [
            {
                field: value
                for field, value in suite.items()
                if field != "rows"
            }
            for suite in manifest.get("public_frozen_suites", [])
        ],
        "local_v3_chain": {
            field: value
            for field, value in manifest.get("local_v3_chain", {}).items()
            if field != "rows"
        },
    }
    print(json.dumps(summary, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
