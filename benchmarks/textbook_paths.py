"""Frozen multi-source textbook paths. Do not credit a partial chain."""

import argparse
import json
from pathlib import Path

import httpx

from app.terms import norm

from . import eval_auth
from . import bridge_eval, mixed_eval
from .hpo_eval import run_paired
from .passage_eval import HERE
from .run import fingerprint, load
from .textbook_eval import corpus
from .train_passage import examples

QUESTIONS = "6f4f9f93ac346ca57eeb684553b5f2739be81ec7c0e741e74283050d0ac60ebe"


def dataset():
    cases = load(HERE / "textbook-hard.json")
    if fingerprint(cases) != QUESTIONS:
        raise ValueError("Textbook question snapshot changed")
    articles = corpus()
    cards = {
        f"{s}:{n}": p for s, a in articles.items() for n, p in enumerate(a.passages, 1)
    }
    previous = bridge_eval.dataset()[0] + mixed_eval.dataset()[0]
    questions = {norm(q["question"]) for q in previous} | {
        norm(q[1]) for q in examples()
    }
    paths = {tuple(q["nodes"]) for q in previous}
    sequences = {tuple(q["expected"]) for q in previous} | {
        tuple(q[2].split()) for q in examples()
    }
    for case in cases:
        text = norm(case["question"])
        nodes = tuple(case["nodes"])
        links = case["links"]
        keys = tuple(case["expected"])
        sources = {k.split(":")[0] for k in keys}
        if (
            text in questions
            or nodes in paths
            or keys in sequences
            or len(links) not in (2, 3)
            or len(nodes) != len(links) + 1
            or len(set(nodes)) != len(nodes)
            or len(sources) < 2
            or not keys[0].startswith("book_")
            or tuple(dict.fromkeys(link[3] for link in links)) != keys[:-1]
            or cards[keys[-1]].kind != "definition"
            or cards[keys[-1]].entities[0] != nodes[-1]
        ):
            raise ValueError(case["case"])
        for i, (src, predicate, dst, ref) in enumerate(links):
            if nodes[i : i + 2] != (src, dst) or not any(
                (r.subject, r.predicate, r.object) == (src, predicate, dst)
                for r in cards[ref].relations
            ):
                raise ValueError((case["case"], ref))
        questions.add(text)
        paths.add(nodes)
        sequences.add(keys)
    return cases, articles


def run(client):
    cases, articles = dataset()
    return run_paired(
        client,
        2,
        cases,
        articles,
        schema="textbook-paths-v1",
        questions=QUESTIONS,
        endpoint_lookup=True,
        relation_lookup=True,
        count_misses=True,
        modes=("hybrid",),
        budgets=(8,),
    )


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--base", default="http://127.0.0.1:8791")
    p.add_argument("--out", type=Path, required=True)
    args = p.parse_args()
    with httpx.Client(base_url=args.base, timeout=60, trust_env=False) as client:
        eval_auth.require_admin(client)
        report = run(client)
    args.out.write_bytes(
        (json.dumps(report, ensure_ascii=False, separators=(",", ":")) + "\n").encode()
    )
