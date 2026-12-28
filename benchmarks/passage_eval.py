"""Paired, frozen end-to-end evaluation of SAG2 passage scoring, without user logs."""

import argparse
import json
import math
from pathlib import Path
from statistics import mean, median
from time import perf_counter

import httpx

from app import passage_model as model
from app.terms import norm

from . import eval_auth
from .atlas import HERE, evaluate, graph_check
from .cardio import frozen
from .run import fingerprint, load, snapshot
from .train_passage import examples
from .train_router import development, training_corpus

QUESTIONS = "256cd242c0566abc1d36d03e60583a945585b00304314295b7270414ff8b4c1c"
SCORERS = ("rules", "seeds", "rule_rerank", "trained")
MODES = ("sag2", "hybrid")
BUDGETS = (8, 4, 16)


def dataset():
    items = load(HERE / "passage-heldout.json")
    previous, corpus = frozen()
    training = load(model.FILE)["training"]
    if (
        not model.load()
        or fingerprint(items) != QUESTIONS
        or training["cases_digest"] != fingerprint(examples())
        or training["corpus_digest"] != fingerprint(training_corpus())
    ):
        raise ValueError("Unexpected scoring parameters or questions")
    old = development() + previous
    texts = {norm(q[1]) for q in old}
    paths = {q[2] for q in old}
    seen_codes = set()
    passages = {
        f"{a['source']}:{i}": p for a in corpus for i, p in enumerate(a["passages"], 1)
    }
    result = []
    for code, question, nodes, sources in items:
        if norm(question) in texts or sources in paths or code in seen_codes:
            raise ValueError(f"Duplicate text, path or ID: {code}")
        seen_codes.add(code)
        texts.add(norm(question))
        paths.add(sources)
        nodes, refs = nodes.split(), sources.split()
        if (
            len(refs) != len(nodes)
            or len(nodes) not in (3, 4)
            or passages[refs[-1]]["entities"][0] != nodes[-1]
        ):
            raise ValueError(code)
        links = []
        for src, dst, key in zip(nodes[:-1], nodes[1:], refs[:-1], strict=True):
            (rel,) = [
                r
                for r in passages[key]["relations"]
                if {r["subject"], r["object"]} == {src, dst}
            ]
            links.append([rel["subject"], rel["predicate"], rel["object"], key])
        result.append(
            {
                "case": code,
                "question": question,
                "nodes": nodes,
                "expected": list(dict.fromkeys(refs)),
                "links": links,
            }
        )
    return result, corpus, passages


def grade(case, body, ids, passages):
    expected = case["expected"]
    base = evaluate(
        [case["case"], case["question"], " ".join(expected)],
        body,
        ids,
        legacy_codes=False,
    )
    trace = body["trace"]
    actual = [
        [link["from"], link["predicate"], link["to"], ids[link["support"]]]
        for link in trace["paths"]
    ]
    cited = [ids[c["id"]] for c in body["citations"]]
    supported = all(
        c["summary"] == passages[ids[c["id"]]]["summary"]
        and c["excerpt"] == passages[ids[c["id"]]]["excerpt"]
        for c in body["citations"]
    )
    return (
        base["passed"]
        and base["actual"] == [expected]
        and cited == expected
        and trace["entities"] == case["nodes"][:1]
        and actual == case["links"]
        and trace["chain"]["complete"]
        and supported
    ), cited


def average_precision(ranking, expected):
    hits, total = 0, 0
    for rank, key in enumerate(ranking, 1):
        if key in expected:
            hits += 1
            total += hits / rank
    return round(total / len(expected), 6)


def trial(
    client,
    ids,
    passages,
    case,
    mode,
    budget,
    scorer,
    *,
    endpoint_lookup=False,
    count_misses=False,
    relation_lookup=None,
):
    start = perf_counter()
    response = client.post(
        "/api/qa",
        headers=eval_auth.marker(client, "passage-eval"),
        json={
            "question": case["question"],
            "mode": mode,
            "scorer": scorer,
            "endpoint_lookup": endpoint_lookup,
            "relation_lookup": relation_lookup,
            "candidate_limit": budget,
            "limit": 4,
            "generator": "extract",
            "decision": "local",
            "reviewer": "none",
        },
    ).raise_for_status()
    elapsed = round(1000 * (perf_counter() - start), 3)
    body = response.json()
    t = body["trace"]
    x = t.get("expansion", {})
    # In end-to-end confirmation keep parsing and entity-linking misses
    # in the denominator. Do not treat a different scoring engine as a miss.
    if count_misses and (
        t.get("intent") != "chain"
        or t.get("steps") != len(case["links"])
        or t.get("entities") != case["nodes"][:1]
    ):
        if t.get("fallback"):
            raise ValueError("Unexpected fallback")
        return {
            "scorer": scorer,
            "complete": False,
            "status": body["status"],
            "error": "unresolved_chain",
            "cited": [ids[c["id"]] for c in body["citations"]],
            "initial": [],
            "rounds": [],
            "proven": 0,
            "ranking": [],
            "scores": {},
            "ap": 0.0,
            "absent": case["expected"],
            "ms": [elapsed],
            "retrieval_ms": [t.get("retrieval_ms")],
        }
    if (
        ("endpoint" in x and not endpoint_lookup)
        or t["selected"] != mode
        or t.get("fallback")
        or t.get("intent") != "chain"
        or x.get("judge") != ("local_rules" if scorer == "rules" else scorer)
        or scorer in {"trained", "seeds"}
        and x.get("digest") != model.DIGEST
        or len(x["final"]) > budget
        or len(set(x["final"])) != len(x["final"])
        or t["steps"] != len(case["links"])
        or t["entities"] != case["nodes"][:1]
    ):
        raise ValueError((case["case"], mode, scorer, body["status"], t))
    passed, cited = grade(case, body, ids, passages)
    if not passed and body["status"] != "insufficient" and not count_misses:
        raise ValueError(
            ("Unexpected answer or incorrect evidence", case["case"], body)
        )

    def scores(d):
        return {ids[k]: v for k, v in d.items()}

    rounds = [
        {
            "seeds": scores(r["seeds"]),
            "terms": r["terms"],
            "offered": [ids[p] for p in r["offered"]],
            "scores": scores(r.get("offer_scores", {})),
            "added": [
                [ids[e["seed"]], e["term"], ids[e["passage"]]] for e in r["added"]
            ],
        }
        for r in x["rounds"]
    ]
    ranking = [ids[k] for k in x["final"]]
    extra = {}
    if x.get("joins"):
        if relation_lookup is False or (
            relation_lookup is None and not endpoint_lookup
        ):
            raise ValueError("Unexpected intermediate lookup")
        extra["joins"] = [
            {**j, "added": ids[j["added"]], "removed": ids.get(j["removed"])}
            for j in x["joins"]
        ]
    if "endpoint" in x:
        entry = x["endpoint"]
        extra["endpoint"] = {
            "entity": entry["entity"],
            "checked": [ids[k] for k in entry["checked"]],
            "added": ids.get(entry["added"]),
            "removed": ids.get(entry["removed"]),
        }
    return {
        **extra,
        "scorer": scorer,
        "complete": passed,
        "status": body["status"],
        "cited": cited,
        "initial": [ids[k] for k in x["initial"]],
        "rounds": rounds,
        "proven": t["chain"]["proven"],
        "ranking": ranking,
        "scores": scores(x["scores"]),
        "ap": average_precision(ranking, case["expected"]),
        "absent": [k for k in case["expected"] if k not in ranking],
        "ms": [elapsed],
        "retrieval_ms": [t["retrieval_ms"]],
    }


def paired(rows, scorer, baseline="rules"):
    values = [r[scorer] for r in rows]
    times = sorted(ms for v in values for ms in v["ms"])
    # Unresolved questions may have no retrieval timer, but still count for
    # answer quality and end-to-end timings.
    retrieval = [ms for v in values for ms in v["retrieval_ms"] if ms is not None]
    wins = [
        r["case"] for r in rows if r[scorer]["complete"] and not r[baseline]["complete"]
    ]
    losses = [
        r["case"] for r in rows if not r[scorer]["complete"] and r[baseline]["complete"]
    ]
    # Two-sided exact McNemar, applied to questions, never to timing repeats.
    n = len(wins) + len(losses)
    p = min(
        1,
        2 * sum(math.comb(n, k) for k in range(min(len(wins), len(losses)) + 1)) / 2**n,
    )
    return {
        "count": len(values),
        "complete": sum(v["complete"] for v in values),
        "wins": wins,
        "losses": losses,
        "paired_p": round(p, 6),
        "map": round(mean(v["ap"] for v in values), 4),
        "p50": round(median(times), 2),
        "p95": round(times[math.ceil(0.95 * len(times)) - 1], 2),
        "retrieval_p50": round(median(retrieval), 2) if retrieval else None,
    }


def run(client, repeats):
    cases, corpus, passages = dataset()
    ids = snapshot(client, corpus)
    inventory = graph_check(client, ids, corpus)
    result = {
        "schema": "passage-eval-v1",
        "model": model.VERSION,
        "digest": model.DIGEST,
        "cases_digest": QUESTIONS,
        "corpus_digest": fingerprint(corpus),
        "inventory": inventory,
        "repeats": repeats,
        "cases": cases,
        "groups": [],
        "summaries": {k: p["summary"] for k, p in passages.items()},
    }
    for mode in MODES:
        for budget in BUDGETS:
            rows = [{"case": c["case"], "hops": len(c["links"])} for c in cases]
            for cycle in range(repeats):
                for i, (case, row) in enumerate(zip(cases, rows, strict=True)):
                    offset = (i + cycle) % len(SCORERS)
                    for scorer in SCORERS[offset:] + SCORERS[:offset]:
                        item = trial(client, ids, passages, case, mode, budget, scorer)
                        if not cycle:
                            row[scorer] = item
                        else:
                            first = row[scorer]
                            for field in ("ms", "retrieval_ms"):
                                first[field].extend(item.pop(field))
                            if any(first[k] != v for k, v in item.items()):
                                raise ValueError(
                                    ("Non-repeatable trace", case["case"], scorer)
                                )
                    if len({tuple(row[k]["initial"]) for k in SCORERS}) != 1:
                        raise ValueError("Unequal first-pass pools")
            metrics = {s: paired(rows, s) for s in SCORERS}
            print(mode, budget, metrics, flush=True)
            result["groups"].append(
                {"mode": mode, "budget": budget, "metrics": metrics, "rows": rows}
            )
    if ids != snapshot(client, corpus) or graph_check(client, ids, corpus) != inventory:
        raise ValueError("Publication set changed during benchmark")
    return result


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--base", default="http://127.0.0.1:8791")
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--repeats", type=int, choices=range(1, 11), default=4)
    args = parser.parse_args()
    with httpx.Client(base_url=args.base, timeout=30, trust_env=False) as client:
        eval_auth.require_admin(client)
        report = run(client, args.repeats)
    args.out.write_text(
        json.dumps(report, ensure_ascii=False, separators=(",", ":")) + "\n",
        encoding="utf8",
    )
