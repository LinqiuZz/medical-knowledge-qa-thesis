"""Offline verification of UIE span proposals. No live planning or answer access."""

import argparse
import json
import os
from collections import Counter
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from app import entity_roles, store
from benchmarks import path_shortlist, sag2_paired
from benchmarks.uie_probe import EXPANDED, MODELS, PIN, fixture, identity, oral


def anchor_spans(text, row):
    if row["text_sha256"] != identity(text):
        raise ValueError("wrong question")
    for field in ("anchor", *EXPANDED):
        for item in row[field]:
            a, b, p = item["start"], item["end"], item["probability"]
            if (
                type(a) is not int
                or type(b) is not int
                or not 0 <= a < b <= len(text)
                or text[a:b] != item["value"]
                or type(p) not in (float, int)
                or not 0 <= p <= 1
            ):
                raise ValueError("invalid model span")
            yield a, b, p


def bind(text, plan, row):
    excluded = entity_roles.excluded_entities(plan)
    matches = {
        (m["start"], m["end"]): m["entity_id"]
        for m in plan["mentions"]
        if m["entity_id"] not in excluded
        and m["role"] == "target"
        and m["entity_id"] in plan["targets"]
    }
    candidates = set(matches.values())
    hits = {matches[a, b] for a, b, p in anchor_spans(text, row) if p >= .80 and (a, b) in matches}
    if plan["ambiguous"] or candidates != set(plan["targets"]):
        return None, None
    baseline = next(iter(candidates)) if len(candidates) == 1 else None
    suggestion = next(iter(hits)) if len(hits) == 1 else None
    return baseline, suggestion


def evaluate(pairs, labels):
    result = Counter()
    for (baseline, suggestion), target in zip(pairs, labels, strict=True):
        selected = baseline or suggestion
        result.update(
            n=1,
            local_single=int(baseline is not None),
            local_exact=int(baseline == target),
            agreement=int(baseline is not None and suggestion == baseline),
            resolved=int(selected is not None),
            exact=int(selected == target),
            wrong=int(selected is not None and selected != target),
            new_wrong=int(baseline is None and selected is not None and selected != target),
        )
    return result


def guard(pairs, texts, graph, vocab):
    # Only for a known multi-hop suite. Never use a question's gold hop count.
    reviewed = []
    first = []
    for (baseline, proposal), q in zip(pairs, texts, strict=True):
        anchor, menu = path_shortlist.shortlist(q, vocab, graph)
        first.append((anchor if menu else None, None))
        permitted = proposal == anchor and any(len(path) >= 2 for path in menu)
        reviewed.append((baseline, proposal if permitted else None))
    return reviewed, first


def audit(report, catalogue, graph, vocab):
    if report["fixture"] != PIN or report["model"] not in MODELS:
        raise ValueError("unexpected fixture or model")

    def predict(texts, rows):
        return [bind(q, entity_roles.scope(q, catalogue), r) for q, r in zip(texts, rows, strict=True)]

    basic = predict([row[0] for row in fixture()], report["rows"])
    paths = predict(oral().values(), report["oral"])
    guarded, first = guard(paths, oral().values(), graph, vocab)
    labels = []
    for _, target, *_ in fixture():
        ids = entity_roles.scope(target, catalogue)["targets"]
        if len(ids) != 1:
            raise ValueError("unresolved public anchor: " + target)
        labels.append(ids[0])
    expected = {c["case"]: c["nodes"][0] for c in sag2_paired.cases()}
    path_gold = [expected[k] for k in oral()]
    return dict(
        model=report["model"],
        basic=evaluate(basic, labels),
        oral=evaluate(paths, path_gold),
        oral_guarded=evaluate(guarded, path_gold),
        oral_first=evaluate(first, path_gold),
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("reports", type=Path, nargs="+")
    args = parser.parse_args()
    with (
        TemporaryDirectory() as d,
        patch.dict(
            os.environ, ECG_DB=d + "/db", ECG_SEED_PROFILE="textbooks", ECG_ATTACHMENT_DIR=d + "/files"
        ),
    ):
        store.init()
        with store.database() as db:
            _, catalogue, graph, vocab = store.snapshot(db)
        print(
            json.dumps(
                [audit(json.loads(p.read_text("utf8")), catalogue, graph, vocab) for p in args.reports]
            )
        )
