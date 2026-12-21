"""Offline routing. Estimate each retrieval arm's evidence coverage before recall.

Model input contains structural features only. No user text, entity names, gold
passage keys, candidate ranks, source identifiers or remote model calls.
"""

import json
import math
import re
from functools import lru_cache
from pathlib import Path

ARMS = ("rag", "sag", "sag2", "hybrid")
MODEL = Path(__file__).resolve().parent.parent / "data" / "route-model.json"
# Deterministic tie-break penalty reflecting extra retrieval work. These are
# policy parameters, not measured latency or clinical confidence.
PENALTY = {"rag": 0.0, "sag": 0.035, "sag2": 0.03, "hybrid": 0.055}
FEATURES = (
    "bias",
    "two_entities",
    "comparison",
    "related",
    "procedure",
    "process",
    "one_hop",
    "multi_hop",
    "location",
    "function",
    "context",
    "small_pool",
    "small_one_hop",
    "small_multi_hop",
    "long_query",
)


def vector(q, anchors, intent, steps):
    small = q.candidate_limit == 8
    return [
        int(v)
        for v in (
            1,
            len(anchors) > 1,
            intent == "comparison",
            intent == "related",
            intent == "procedure",
            intent == "process",
            steps == 1,
            steps >= 2,
            bool(re.search("位于|位置|在哪", q.question)),
            bool(re.search("作用|负责|功能|做什么|有什么用", q.question)),
            bool(q.context_entity),
            small,
            small and steps == 1,
            small and steps >= 2,
            len(re.sub(r"\s+", "", q.question)) >= 18,
        )
    ]


def validate(model):
    if (
        not isinstance(model, dict)
        or model["schema"] != 1
        or not isinstance(model["weights"], dict)
        or model["features"] != list(FEATURES)
        or set(model["weights"]) != set(ARMS)
    ):
        raise ValueError("incompatible routing model")
    for row in model["weights"].values():
        if (
            not isinstance(row, list)
            or len(row) != len(FEATURES)
            or not all(
                type(x) in (int, float) and math.isfinite(x) and abs(x) < 100
                for x in row
            )
        ):
            raise ValueError("invalid route weights")
    return model


@lru_cache(maxsize=1)
def load():
    return validate(json.loads(MODEL.read_text(encoding="utf-8")))


def predict(q, anchors, intent, steps):
    if not anchors or q.candidate_limit not in {8, 16}:
        return None, "outside_training_scope"
    try:
        model = load()
    except (OSError, ValueError, KeyError, TypeError, OverflowError):
        return None, "model_unavailable"
    inputs = vector(q, anchors, intent, steps)
    scores = {}
    for mode in ARMS:
        z = sum(x * w for x, w in zip(inputs, model["weights"][mode], strict=True))
        prob = 1 / (1 + math.exp(-max(-40, min(z, 40))))
        scores[mode] = round(prob - PENALTY[mode], 6)
    return {
        "provider": "trained",
        "mode": max(scores, key=scores.get),
        "reason": "predicted_coverage",
        "scores": scores,
        "model": "local-logit-v1",
    }, None
