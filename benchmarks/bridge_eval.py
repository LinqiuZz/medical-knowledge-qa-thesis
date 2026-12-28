"""Frozen cross-source paths. Evaluate intermediate lookups separately from reranking."""

import argparse
import json
from pathlib import Path

import httpx

from app.terms import norm

from . import eval_auth
from .hpo_eval import ARMS, run_paired
from .mixed_eval import dataset as mixed
from .mixed_eval import metrics, validate
from .passage_eval import HERE
from .passage_eval import dataset as previous
from .run import fingerprint, load
from .train_passage import examples

QUESTIONS = "ec92b67c1d3e92e60199e68f7c69a0a22aa1244dc32a2a60cc65660735ee00e0"


def dataset():
    old, docs, _ = mixed()
    old = old + previous()[0]
    cases = load(HERE / "bridge-hard.json")
    if fingerprint(cases) != QUESTIONS:
        raise ValueError("Changed independent bridge questions")
    texts = {norm(c["question"]) for c in old} | {norm(c[1]) for c in examples()}
    paths = {tuple(c["nodes"]) for c in old}
    supports = {tuple(c["expected"]) for c in old} | {
        tuple(c[2].split()) for c in examples()
    }
    if len({q["nodes"][0] for q in cases}) != len(cases) or any(
        norm(c["question"]) in texts
        or tuple(c["nodes"]) in paths
        or tuple(c["expected"]) in supports
        for c in cases
    ):
        raise ValueError("Repeated question, path or evidence sequence")
    refs = validate(cases, docs)
    return cases, docs, refs


def run(client, *, relations=True, regression=False, replay=False):
    if (regression or replay) and not relations:
        raise ValueError("Regression replays the released defaults")
    if regression:
        from .mixed_eval import QUESTIONS as digest

        cases, docs, refs = mixed()
    else:
        digest = QUESTIONS
        cases, docs, refs = dataset()
    study = run_paired(
        client,
        2,
        cases,
        docs,
        schema="bridge-reg-v1"
        if regression
        else "bridge-replay-v1"
        if replay
        else "bridge-v1",
        questions=digest,
        endpoint_lookup=True,
        relation_lookup=relations,
        count_misses=True,
        modes=("hybrid",) if regression or replay else ("hybrid", "sag2"),
        budgets=(8,) if regression or replay else (8, 4, 16),
    )
    study.update(
        references=refs,
        cross_publishers=sum(q["cross_publisher"] for q in cases),
        relation_lookup=relations,
    )
    for g in study["groups"]:
        g["diagnostics"] = metrics(g, cases)
        for arm in ARMS:
            g["diagnostics"][arm]["joined"] = [
                r["case"] for r in g["rows"] if r[arm].get("joins")
            ]
    return study


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--base", default="http://127.0.0.1:8791")
    p.add_argument("--out", required=True, type=Path)
    options = p.add_mutually_exclusive_group()
    options.add_argument("--terminal-only", action="store_true")
    options.add_argument("--regression", action="store_true")
    options.add_argument("--replay", action="store_true")
    args = p.parse_args()
    with httpx.Client(base_url=args.base, timeout=60, trust_env=False) as client:
        eval_auth.require_admin(client)
        result = run(
            client,
            relations=not args.terminal_only,
            regression=args.regression,
            replay=args.replay,
        )
    args.out.write_bytes(
        (json.dumps(result, ensure_ascii=False, separators=(",", ":")) + "\n").encode()
    )
