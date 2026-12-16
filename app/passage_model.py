"""Pointwise relevance for a directed query and a bounded pool of passages."""

import hashlib
import json
import math
import re
from pathlib import Path

from . import store

FILE = Path(__file__).resolve().parents[1] / "data/sag2-scorer.json"
VERSION = "sag2-lr-v1"
FEATURES = (
    "bias",
    "query_coverage",
    "summary_coverage",
    "primary_anchor",
    "mentions_anchor",
    "definition",
    "context",
    "requested_predicate",
    "anchor_edge",
    "reachable_edge",
    "intermediate_primary",
    "terminal_primary",
    "matches_attribute",
    "terminal_attribute",
    "definition_at_terminal",
    "mentions_frontier",
)
# Pin the shipped parameters. Explicitly update after retraining and validation.
DIGEST = "6dfa1ba5fe0500cde55d174e24d6132bf30a639fac1fb5a22e574f80e46bf2f1"


def load():
    try:
        raw = FILE.read_bytes().replace(b"\r\n", b"\n")
        if hashlib.sha256(raw).hexdigest() != DIGEST:
            return None
        data = json.loads(raw)
        weights = data["weights"]
        if (
            data["version"] == VERSION
            and data["features"] == list(FEATURES)
            and len(weights) == len(FEATURES)
            and all(
                type(w) in (int, float) and math.isfinite(w) and abs(w) <= 100
                for w in weights
            )
        ):
            return tuple(weights)
    except (OSError, ValueError, KeyError, TypeError, OverflowError):
        pass
    return None


def features(question, anchor, plan, cards):
    """Compute reachability from supplied candidates only, never the full graph or gold IDs."""
    query = {t for t in store.tokens(question) if len(t) > 1 or t.isascii()}
    frontier = {anchor}
    visited, links, starts = set(), set(), set()
    predicates = {step.predicate for step in plan.steps}
    for index, step in enumerate(plan.steps):
        following = set()
        for c in cards:
            for r in c["relations"]:
                src, dst = r["subject"], r["object"]
                if step.reverse:
                    src, dst = dst, src
                if r["predicate"] == step.predicate and src in frontier:
                    links.add(c["id"])
                    if not index:
                        starts.add(c["id"])
                    following.add(dst)
        visited.update(frontier)
        frontier = following
        if not frontier:
            break
    result = {}
    for c in cards:
        pid = c["id"]
        primary = c["entities"][0]
        summary = set(store.tokens(c["summary"]))
        body = summary | set(store.tokens(c["excerpt"]))
        detail = not plan.detail or bool(re.search(plan.detail, c["summary"]))
        terminal = primary in frontier
        definition = c["kind"] == "definition"
        result[pid] = (
            1,
            len(query & body) / max(1, len(query)),
            len(query & summary) / max(1, len(query)),
            primary == anchor,
            anchor in c["entities"],
            definition,
            c["kind"] == "context",
            any(r["predicate"] in predicates for r in c["relations"]),
            pid in starts,
            pid in links,
            primary in visited - {anchor},
            terminal,
            detail,
            terminal and detail,
            terminal and definition,
            bool(frontier.intersection(c["entities"])),
        )
    return result


def predict(weights, question, anchor, plan, cards):
    vectors = features(question, anchor, plan, cards)

    def score(row):
        z = math.fsum(v * w for v, w in zip(row, weights, strict=True))
        return round(1 / (1 + math.exp(-max(-40, z))), 7)

    return {pid: score(row) for pid, row in vectors.items()}
