"""Disjoint follow-up. Fixed 8-slot hybrid, four counterbalanced conditions."""

import argparse
import json
import random
from pathlib import Path

import httpx

from app import phenotypes as hp

from . import eval_auth
from .hpo_eval import ARMS, audit, dataset
from .passage_eval import model, paired, trial
from .run import fingerprint

PIN = "396340c59bd30c88ef990e8fd08e3f442984e98c17c3ad6cf617933163997524"


def questions(primary):
    terms = hp.read()["terms"]
    used = set(hp.BRIDGE) | {node for case in primary for node in case["path"]}
    paths = []
    for key in sorted(terms):
        path = [key]
        while len(path) < 4:
            parents = terms[path[-1]]["parents"]
            if len(parents) != 1 or parents[0] not in terms:
                break
            path.extend(parents)
        if len(path) >= 3:
            paths.append(path)
    random.Random(20261215).shuffle(paths)
    items = []
    for length in (4, 3):
        for path in paths:
            path = path[:length]
            if len(path) < length or used.intersection(path):
                continue
            used.update(path)
            i = len(items)
            level = "三" if length == 4 else "二"
            term = terms[path[0]]
            text, lang = [
                (f"按 HPO，{term['zh']}向上找{level}级得到的表型如何定义？", "zh"),
                (
                    f"沿分类树从 {term['name']} 回溯{level}层，最终那一项是什么意思？",
                    "en",
                ),
                (f"从 {term['id']} 上溯{level}级会归入哪类表型？请给出定义。", "id"),
                (f"查一下{term['zh']}往上数{level}层的术语指什么。", "zh"),
            ][i % 4]
            nodes = list(map(hp.entity_id, path))
            expected = [hp.source_id(k) + ":1" for k in path]
            links = [
                [nodes[j], hp.UP, nodes[j + 1], expected[j]] for j in range(length - 1)
            ]
            items.append(
                {
                    "case": f"Y{i + 1:02}",
                    "question": text,
                    "input": lang,
                    "path": path,
                    "nodes": nodes,
                    "expected": expected,
                    "links": links,
                }
            )
    return items


def run(client):
    primary, corpus = dataset()
    cases = questions(primary)
    if fingerprint(cases) != PIN:
        raise ValueError("Changed confirmation set")
    ids, passages, inventory = audit(corpus)
    rows = [{"case": q["case"], "hops": len(q["links"])} for q in cases]
    conditions = [(arm, flag) for flag in (False, True) for arm in ARMS]
    for turn in range(4):
        for i, (q, row) in enumerate(zip(cases, rows, strict=True)):
            offset = (i + turn) % 4
            for arm, flag in conditions[offset:] + conditions[:offset]:
                key = arm + ("_lookup" if flag else "")
                item = trial(
                    client,
                    ids,
                    passages,
                    q,
                    "hybrid",
                    8,
                    arm,
                    endpoint_lookup=flag,
                    count_misses=True,
                )
                if not turn:
                    row[key] = item
                else:
                    first = row[key]
                    for field in ("ms", "retrieval_ms"):
                        first[field].extend(item.pop(field))
                    if any(first[k] != v for k, v in item.items()):
                        raise ValueError(("Unstable trace", q["case"], key))
            for arm in ARMS:
                for field in ("initial", "rounds"):
                    if row[arm][field] != row[arm + "_lookup"][field]:
                        raise ValueError(
                            "Lookup affected retrieval before the endpoint"
                        )
            if row[ARMS[0]]["initial"] != row[ARMS[1]]["initial"]:
                raise ValueError("Different first-pass pools")
    if ids != audit(corpus)[0]:
        raise ValueError("Changed database")
    results = []
    for flag in (False, True):
        suffix = "_lookup" if flag else ""
        selected = [
            {
                "case": row["case"],
                "hops": row["hops"],
                **{a: row[a + suffix] for a in ARMS},
            }
            for row in rows
        ]
        metrics = {a: paired(selected, a, ARMS[0]) for a in ARMS}
        results.append(
            {
                "mode": "hybrid",
                "budget": 8,
                "endpoint_lookup": flag,
                "rows": selected,
                "metrics": metrics,
            }
        )
        print(flag, metrics)
    effects = {arm: paired(rows, arm + "_lookup", arm) for arm in ARMS}
    print(effects)
    return {
        "schema": "hpo-confirm-v1",
        "stage": "repaired",
        "cases": cases,
        "cases_digest": PIN,
        "model": model.VERSION,
        "digest": model.DIGEST,
        "corpus_digest": fingerprint(
            [a.model_dump(mode="json") for a in corpus.values()]
        ),
        "repeats": 4,
        "inventory": inventory,
        "groups": results,
        "lookup_effects": effects,
        "summaries": {k: passages[k]["summary"] for c in cases for k in c["expected"]},
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--base", default="http://127.0.0.1:8791")
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    with httpx.Client(base_url=args.base, timeout=60, trust_env=False) as client:
        eval_auth.require_admin(client)
        report = run(client)
    args.out.write_bytes(
        (json.dumps(report, ensure_ascii=False, separators=(",", ":")) + "\n").encode()
    )
