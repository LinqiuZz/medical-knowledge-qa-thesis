"""Source-disjoint evaluation. Never train on this file, even after regression fixes."""

import argparse
import json
from collections import Counter
from pathlib import Path
from time import perf_counter

import httpx

from app import router

from . import eval_auth
from .architecture import probes
from .atlas import HERE, cases, evaluate, graph_check
from .run import fingerprint, load, snapshot, timing
from .train_router import development, training_corpus

DATA = "4a8aed2bae2fa0d7c2157d4ea669a51c750cbe651687e3df1c048fba609895dc"
QUESTIONS = "6b5c89468274ed27f604f615827c9aca8b7aa0baf1555fcc474819a31c1fc4dd"
MODEL = "53754779470186c9b7ba9244b9906ca645b641dd04af77a36e9f21b0bd21587a"
ARMS = (*router.ARMS, "local", "trained")


def frozen():
    additions = load(HERE.parent / "data/cardio.json")
    items = load(HERE / "cardio-heldout.json")
    model = router.load()
    if (fingerprint(additions), fingerprint(items), fingerprint(model)) != (
        DATA,
        QUESTIONS,
        MODEL,
    ):
        raise ValueError("Frozen test material or router changed")
    old = training_corpus()
    if (
        fingerprint(old) != model["training"]["data_digest"]
        or fingerprint(development()) != model["training"]["cases_digest"]
    ):
        raise ValueError("Training set changed")
    for field in ("source", "url"):
        if {a[field] for a in old} & {a[field] for a in additions}:
            raise ValueError("Overlapping sources")
    for i in (0, 1):
        if len({q[i] for q in items}) != len(items) or {q[i] for q in items} & {
            q[i] for q in cases() + cases(True) + probes()
        }:
            raise ValueError("Overlapping questions")
    keys = {
        f"{a['source']}:{i}"
        for a in additions
        for i in range(1, len(a["passages"]) + 1)
    }
    for code, _, *expected in items:
        if not code.startswith("B") and not set(" ".join(expected).split()) <= keys:
            raise ValueError("Missing or overlapping target " + code)
    return items, old + additions


def one(client, case, arm, ids, budget):
    auto = arm in ("local", "trained")
    payload = {
        "mode": "auto" if auto else arm,
        "decision": arm if auto else "local",
        "question": case[1],
        "candidate_limit": budget,
        "generator": "extract",
        "reviewer": "none",
        "limit": 4,
    }
    start = perf_counter()
    body = client.post(
        "/api/qa",
        headers=eval_auth.marker(client, "cardio"),
        json=payload,
    ).raise_for_status().json()
    elapsed = round(1000 * (perf_counter() - start), 3)
    grade = evaluate(case, body, ids)
    parts = body.get("subanswers") or [body]
    units = []
    for i, p in enumerate(parts):
        t = p["trace"]
        if t.get("fallback") or (not auto and t["selected"] not in (None, arm)):
            raise ValueError("Graph fallback or route mismatch")
        d = t["decision"]
        if d.get("provider") == "trained" and (
            d["model"] != "local-logit-v1" or set(d["scores"]) != set(router.ARMS)
        ):
            raise ValueError("Unexpected model trace")
        ok = False
        if grade["required"] and len(parts) == len(case) - 2:
            single = {**p, "citations": body["citations"]}
            ok = evaluate([case[0], case[1], case[2 + i]], single, ids)["passed"]
        units.append(
            {
                "passed": ok,
                "initial": d.get("mode"),
                "chosen": t["selected"],
                "decision": d,
                "retry": bool(t.get("attempts")),
                "edges": [
                    [e["from"], e["predicate"], e["to"], ids[e["support"]]]
                    for e in t["paths"]
                ],
            }
        )
    return {
        "status": body["status"],
        "answer": body["answer"],
        "units": units,
        **grade,
    }, elapsed


def summary(rows):
    yes = [v for v in rows.values() if v["required"]]
    guards = [v for v in rows.values() if not v["required"]]
    units = [u for v in yes for u in v["units"]]
    return {
        "complete": sum(v["passed"] for v in yes),
        "answerable": len(yes),
        "covered": sum(v["covered"] for v in yes),
        "required": sum(v["required"] for v in yes),
        "boundary": sum(v["passed"] for v in guards),
        "guards": len(guards),
        "missed": [k for k, v in rows.items() if not v["passed"]],
        "http_ms": timing([m for v in yes for m in v["ms"]]),
        "initial": dict(Counter(u["initial"] or "none" for u in units)),
        "providers": dict(Counter(u["decision"]["provider"] for u in units)),
        "retries": sum(u["retry"] for u in units),
    }


def route_score(items, records, policy):
    # Compare the initial choice with independently executed arms, before any retry.
    stats = Counter()
    for code, _, *keys in items:
        if code.startswith("B"):
            continue
        for i in range(len(keys)):
            stats["targets"] += 1
            if any(
                len(records[m][code]["units"]) != len(keys)
                for m in (*router.ARMS, policy)
            ):
                stats["unmatched"] += 1
                continue

            def unit(m, code=code, i=i):
                return records[m][code]["units"][i]

            wins = [m for m in router.ARMS if unit(m)["passed"]]
            selected = unit(policy)
            if not wins:
                stats["no_arm"] += 1
            else:
                stats["solvable"] += 1
                stats["initial_hit"] += int(selected["initial"] in wins)
                if len(wins) < len(router.ARMS):
                    stats["discriminating"] += 1
                    stats["hit_when_different"] += int(selected["initial"] in wins)
            if policy == "trained" and unit("rag")["passed"] != unit("sag")["passed"]:
                scores = selected["decision"].get("scores")
                if scores:
                    pick = max(("rag", "sag"), key=scores.get)
                    stats["rag_sag_distinct"] += 1
                    stats["rag_sag_hit"] += int(pick in wins)
    return dict(stats)


def run(client, budget=8, rounds=3):
    items, corpus = frozen()
    ids = snapshot(client, corpus)
    stats = graph_check(client, ids, corpus)
    records = {a: {} for a in ARMS}
    for arm in ARMS:
        one(client, items[0], arm, ids, budget)
    for r in range(rounds):
        for i, case in enumerate(items):
            for j in range(len(ARMS)):
                arm = ARMS[(i + j + r) % len(ARMS)]
                outcome, ms = one(client, case, arm, ids, budget)
                row = records[arm].setdefault(case[0], {**outcome, "ms": []})
                if outcome != {k: v for k, v in row.items() if k != "ms"}:
                    raise ValueError("Non-reproducible outcome " + case[0])
                row["ms"].append(ms)
    if snapshot(client, corpus) != ids:
        raise ValueError("Revisions changed")
    return {
        "stats": stats,
        "budget": budget,
        "rounds": rounds,
        "digest": QUESTIONS,
        "metrics": {a: summary(rows) for a, rows in records.items()},
        "routing": {a: route_score(items, records, a) for a in ("local", "trained")},
        "records": records,
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=8791)
    parser.add_argument("--budget", type=int, choices=(8, 16), default=8)
    parser.add_argument("--rounds", type=int, choices=range(1, 11), default=3)
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    with httpx.Client(
        base_url=f"http://127.0.0.1:{args.port}", trust_env=False, timeout=30
    ) as client:
        eval_auth.require_admin(client)
        result = run(client, args.budget, args.rounds)
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(
        json.dumps(result, indent=2, ensure_ascii=False) + "\n", encoding="utf8"
    )
    print(result["metrics"], result["routing"])
