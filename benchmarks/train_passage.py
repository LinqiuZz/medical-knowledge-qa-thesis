"""Fit the chain passage ranker on the old development split, entirely offline."""

import argparse
import hashlib
import json
from pathlib import Path

import numpy as np

from app import passage_model as model
from app import store
from app.models import Article, Question
from app.planning import parse

from .run import fingerprint
from .train_router import development, training_corpus


def examples():
    return [case for case in development() if case[0].startswith(("H", "L"))]


def fit():
    corpus = training_corpus()
    articles = {a["source"]: Article.model_validate(a) for a in corpus}
    names = store.catalogue(articles)
    cards = store.cards(articles)
    rows, y = [], []
    questions = examples()
    for code, text, keys in questions:
        plan = parse(Question(question=text), names, cards, names)
        if not plan.path or len(plan.ids) != 1:
            raise ValueError(code)
        gold = {key.replace(":", ".") for key in keys.split()}
        if not gold <= set(cards):
            raise ValueError(code)
        vectors = model.features(text, plan.ids[0], plan.path, list(cards.values()))
        for pid, row in vectors.items():
            rows.append(row)
            y.append(int(pid in gold))
    # Newton steps for class-balanced binary cross entropy + L2, no stochastic sampling.
    x, labels = np.array(rows, dtype=float), np.array(y)
    weights = np.zeros(x.shape[1])
    balance = len(y) / (2 * np.bincount(labels)[labels])
    penalty = np.eye(len(weights))
    penalty[0, 0] = 0
    for _ in range(40):
        p = 1 / (1 + np.exp(-(x @ weights)))
        grad = x.T @ ((p - labels) * balance) + penalty @ weights
        hessian = (x.T * (balance * p * (1 - p))) @ x + penalty
        step = np.linalg.solve(hessian, grad)
        weights -= step
        if np.max(np.abs(step)) < 1e-9:
            break
    return {
        "version": model.VERSION,
        "features": list(model.FEATURES),
        "weights": weights.round(8).tolist(),
        "training": {
            "sources": len(articles),
            "passages": len(cards),
            "questions": len(questions),
            "pairs": len(y),
            "positive": sum(y),
            "cases_digest": fingerprint(questions),
            "corpus_digest": fingerprint(corpus),
        },
    }


def serialize(data):
    return (json.dumps(data, ensure_ascii=False, indent=2) + "\n").encode()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    raw = serialize(fit())
    args.out.write_bytes(raw)
    print(hashlib.sha256(raw).hexdigest())
