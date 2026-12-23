"""Fit four regularized logistic coverage estimators using only the old ECG corpus."""

import argparse
import json
from collections import Counter
from pathlib import Path

import httpx
import numpy as np

from app import router
from app.models import Question

from . import eval_auth
from .architecture import probes
from .atlas import HERE, cases, evaluate, graph_check
from .run import fingerprint, load, snapshot


def development():
    return [
        row for row in cases() + cases(True) + probes() if not row[0].startswith("B")
    ]


def training_corpus():
    return [
        a
        for name in ("knowledge", "wiki-extra", "ecg-atlas")
        for a in load(HERE.parent / f"data/{name}.json")
    ]


def observations(client):
    corpus = training_corpus()
    ids = snapshot(client, corpus)
    graph_check(client, ids, corpus)
    result = []
    for budget in (8, 16):
        for code, text, *targets in development():
            parts = {}
            for arm in router.ARMS:
                body = (
                    client.post(
                        "/api/qa",
                        headers=eval_auth.marker(client, "train-router"),
                        json={"mode": arm, "question": text, "candidate_limit": budget},
                    )
                    .raise_for_status()
                    .json()
                )
                answers = body.get("subanswers") or [body]
                if len(answers) != len(targets):
                    raise ValueError(f"training split changed for {code}")
                for i, (answer, key) in enumerate(zip(answers, targets, strict=True)):
                    trace = answer["trace"]
                    if trace["selected"] != arm or trace.get("fallback"):
                        raise ValueError("training requires real standalone arms")
                    q = Question(
                        question=answer.get("question", text), candidate_limit=budget
                    )
                    vector = router.vector(
                        q, trace["entities"], trace["intent"], trace["steps"]
                    )
                    record = parts.setdefault(
                        i,
                        {
                            "id": code,
                            "part": i,
                            "budget": budget,
                            "x": vector,
                            "outcomes": {},
                        },
                    )
                    if vector != record["x"]:
                        raise ValueError("arm-dependent training inputs")
                    sample = {**answer, "citations": body["citations"]}
                    record["outcomes"][arm] = int(
                        evaluate([code, text, key], sample, ids)["passed"]
                    )
            result.extend(parts.values())
    if snapshot(client, corpus) != ids:
        raise ValueError("training data changed")
    return result


def fit(rows):
    """L2-regularized maximum likelihood, Newton updates, no random seed."""
    x = np.array([r["x"] for r in rows], float)
    penalty = np.eye(x.shape[1])
    penalty[0, 0] = 0.1
    weights = {}
    for arm in router.ARMS:
        y = np.array([r["outcomes"][arm] for r in rows], float)
        w = np.zeros(x.shape[1])
        for _ in range(40):
            p = 1 / (1 + np.exp(-np.clip(x @ w, -40, 40)))
            grad = x.T @ (p - y) + penalty @ w
            hessian = x.T @ ((p * (1 - p))[:, None] * x) + penalty
            delta = np.linalg.solve(hessian, grad)
            w -= delta
            if np.max(np.abs(delta)) < 1e-10:
                break
        weights[arm] = np.round(w, 9).tolist()
    return router.validate(
        {
            "schema": 1,
            "features": list(router.FEATURES),
            "weights": weights,
            "training": {
                "questions": len({r["id"] for r in rows}),
                "samples": len(rows),
                "budgets": [8, 16],
                "data_digest": fingerprint(training_corpus()),
                "cases_digest": fingerprint(development()),
                "outcomes_digest": fingerprint(rows),
                "positives": dict(
                    sum((Counter(r["outcomes"]) for r in rows), Counter())
                ),
            },
        }
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, required=True)
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    with httpx.Client(
        base_url=f"http://127.0.0.1:{args.port}", trust_env=False, timeout=30
    ) as client:
        eval_auth.require_admin(client)
        rows = observations(client)
    model = fit(rows)
    args.out.parent.mkdir(exist_ok=True, parents=True)
    args.out.write_text(json.dumps(model, indent=2) + "\n", encoding="utf-8")
    args.out.with_suffix(".observations.json").write_text(
        json.dumps(rows, indent=2) + "\n", encoding="utf-8"
    )
    print(model["training"])
