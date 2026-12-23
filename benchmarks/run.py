"""Run frozen passage and routing cases against one locally deployed API."""

import argparse
import hashlib
import itertools
import json
import math
import random
import statistics
from collections import Counter
from datetime import UTC, datetime
from pathlib import Path
from time import perf_counter

import httpx

if __package__:
    from . import eval_auth
    from .report import build_report
else:
    import eval_auth
    from report import build_report
HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
ARMS = ("rag", "sag", "local")
ORDERS = list(itertools.permutations(ARMS))


def load(path):
    return json.loads(path.read_text(encoding="utf-8"))


def fingerprint(obj):
    b = json.dumps(
        obj, ensure_ascii=False, sort_keys=True, separators=(",", ":")
    ).encode()
    return hashlib.sha256(b).hexdigest()


def get(client, endpoint):
    response = client.get(endpoint)
    response.raise_for_status()
    return response.json()


def snapshot(client, corpus):
    """Map actual revision-bound citations to stable source:paragraph keys."""
    expected = {
        f"{a['source']}:{i}": (a["url"], p["section"], p["summary"], p["excerpt"])
        for a in corpus
        for i, p in enumerate(a["passages"], 1)
    }
    ids = {}
    visible = {}
    for entity in get(client, "/api/wiki"):
        for c in get(client, "/api/wiki/" + entity["id"])["citations"]:
            key = c["source"] + ":" + c["id"].rsplit(".", 1)[1]
            ids[c["id"]] = key
            visible[key] = (c["url"], c["section"], c["summary"], c["excerpt"])
    if visible != expected or len(ids) != len(expected):
        raise ValueError("Live sources do not match the frozen benchmark corpus")
    return ids


def run_one(client, case, arm, ids, cycle):
    q = {
        "question": case["question"],
        "mode": arm if arm in ("rag", "sag") else "auto",
        "decision": "jev" if arm == "jev" else "local",
        "generator": "extract",
        "limit": 4,
    }
    if "context_entity" in case:
        q["context_entity"] = case["context_entity"]
    start = perf_counter()
    r = client.post(
        "/api/qa",
        headers=eval_auth.marker(client, "run"),
        json=q,
    )
    r.raise_for_status()
    body = r.json()
    ms = (perf_counter() - start) * 1000
    trace = body["trace"]
    routing_units = []
    for part in body.get("subanswers") or [body]:
        step = part["trace"]
        routing_units.append(
            {
                "subquestion_id": part.get("id"),
                "question": part.get("question", case["question"]),
                "decision": step["decision"],
                "selected": step["selected"],
                "fallback": step.get("fallback"),
                "attempts": step.get("attempts", []),
            }
        )
    if arm in ("rag", "sag") and any(
        unit["selected"] not in (arm, None) for unit in routing_units
    ):
        raise ValueError("Manual route changed during benchmark")
    direct = {ids[pid] for claim in body["claims"] for pid in claim["citations"]}
    all_citations = {ids[c["id"]] for c in body["citations"]}
    if not direct <= all_citations:
        raise ValueError("Orphan citation")
    paths = [{**p, "support": ids[p["support"]]} for p in trace["paths"]]
    gold = set(case["passages"])
    status_ok = body["status"] == case["status"]
    support_ok = gold <= direct if gold else not all_citations
    return {
        "case": case["id"],
        "arm": arm,
        "cycle": cycle,
        "status": body["status"],
        "selected": trace["selected"],
        "decision": trace["decision"],
        "routing_units": routing_units,
        "generator": trace["generator"],
        "fallback": trace.get("fallback"),
        "claim_evidence": sorted(direct),
        "all_evidence": sorted(all_citations),
        "paths": paths,
        "claims": [
            {"text": c["text"], "citations": [ids[k] for k in c["citations"]]}
            for c in body["claims"]
        ],
        "answer": body["answer"],
        "complete": status_ok and support_ok,
        "retrieval_ms": trace.get("retrieval_ms"),
        "server_ms": trace["elapsed_ms"],
        "http_ms": round(ms, 3),
    }


def timing(values):
    if not values:
        return None
    values = sorted(values)
    return {
        "n": len(values),
        "p50": round(statistics.median(values), 3),
        "p95": round(values[math.ceil(0.95 * len(values)) - 1], 3),
    }


def summarize(cases, records):
    by_id = {c["id"]: c for c in cases}
    result = {}
    for arm in dict.fromkeys(r["arm"] for r in records):
        rows = [r for r in records if r["arm"] == arm]
        sample = {r["case"]: r for r in rows if r["cycle"] == 1}
        if len(sample) != len(cases):
            raise ValueError("Missing primary observations")
        if arm != "jev":
            for r in rows:
                for k in (
                    "status",
                    "selected",
                    "claim_evidence",
                    "all_evidence",
                    "complete",
                    "decision",
                    "routing_units",
                    "answer",
                ):
                    if r[k] != sample[r["case"]][k]:
                        raise ValueError(
                            f"Non-repeatable output for {r['case']} / {arm}"
                        )
        pos = [r for k, r in sample.items() if by_id[k]["passages"]]
        neg = [r for k, r in sample.items() if not by_id[k]["passages"]]
        pairs = [
            (set(r["claim_evidence"]), set(by_id[r["case"]]["passages"])) for r in pos
        ]
        covered = sum(len(a & b) for a, b in pairs)
        labelled = [r for k, r in sample.items() if by_id[k]["route"] in ("rag", "sag")]

        def model_choice(decision):
            choice = decision.get("model_choice") or (
                decision.get("mode") if decision["provider"] == "jev" else None
            )
            return choice if choice in ("rag", "sag") else None

        decisions = [
            unit["decision"] for r in sample.values() for unit in r["routing_units"]
        ]
        # The frozen suite labels whole questions. Split units have no individual gold.
        actual = []
        for r in labelled:
            units = r["routing_units"]
            if len(units) == 1 and units[0]["subquestion_id"] is None:
                choice = model_choice(units[0]["decision"])
                if choice is not None:
                    actual.append((choice, by_id[r["case"]]["route"]))
        elapsed = [r for r in rows if by_id[r["case"]]["passages"]]
        result[arm] = {
            "complete": sum(r["complete"] for r in pos),
            "answerable": len(pos),
            "covered": covered,
            "required": sum(len(b) for _, b in pairs),
            "direct_returned": sum(len(a) for a, _ in pairs),
            "extra_direct": sum(len(a - b) for a, b in pairs),
            "boundary_correct": sum(r["complete"] for r in neg),
            "boundary_total": len(neg),
            "preferred_route_matches": sum(
                r["selected"] == by_id[r["case"]]["route"] for r in labelled
            ),
            "preferred_route_total": len(labelled),
            "model_choices_scored": len(actual),
            "model_choice_correct": sum(choice == gold for choice, gold in actual),
            "unit_routing": {
                "routed": sum(d["provider"] != "none" for d in decisions),
                "before_routing": sum(d["provider"] == "none" for d in decisions),
                "model_choices_returned": sum(
                    model_choice(d) is not None for d in decisions
                ),
                "model_choices_adopted": sum(
                    d["provider"] == "jev" and model_choice(d) is not None
                    for d in decisions
                ),
                "provider_counts": dict(Counter(d["provider"] for d in decisions)),
                "reasons": dict(
                    Counter(
                        "before_routing"
                        if d["provider"] == "none"
                        else d.get("reason", "unspecified")
                        for d in decisions
                    )
                ),
            },
            "provider_counts": dict(
                Counter(r["decision"]["provider"] for r in sample.values())
            ),
            "decision_reasons": dict(
                Counter(
                    r["decision"].get("reason", "before_routing")
                    for r in sample.values()
                )
            ),
            "on_answerable": {
                field: timing([r[field] for r in elapsed if r[field] is not None])
                for field in ("retrieval_ms", "server_ms", "http_ms")
            },
        }
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--url", default="http://127.0.0.1:8791")
    parser.add_argument("--rounds", type=int, default=6)
    parser.add_argument(
        "--corpus",
        choices=["core", "full"],
        default="full",
        help="Choose the matching published seed profile",
    )
    parser.add_argument(
        "--jev",
        action="store_true",
        help="Also submit the 30 public questions once with decision=jev; may call the configured JEV provider",
    )
    parser.add_argument("--output", type=Path, required=True)
    opts = parser.parse_args()
    if opts.rounds < 1:
        parser.error("rounds must be positive")
    cases = load(HERE / "questions-v1.json")
    corpus = load(ROOT / "data" / "knowledge.json")
    if opts.corpus == "full":
        corpus += (
            load(ROOT / "data" / "wiki-extra.json")
            + load(ROOT / "data" / "ecg-atlas.json")
            + load(ROOT / "data" / "cardio.json")
        )
    with httpx.Client(base_url=opts.url, timeout=40, trust_env=False) as client:
        eval_auth.require_admin(client)
        health = get(client, "/health")
        if health.get("neo4j") != "ready":
            raise RuntimeError("A ready real Neo4j backend is required")
        ids = snapshot(client, corpus)
        # Warm connections and indexes with existing regression questions, excluded from observations.
        for arm in ARMS:
            run_one(
                client,
                {
                    "id": "warmup",
                    "question": "Holter 是什么检查？",
                    "status": "answered",
                    "passages": ["xmu:1"],
                },
                arm,
                ids,
                0,
            )
        observations = []
        for cycle in range(opts.rounds):
            order = list(enumerate(cases))
            random.Random(30703 + cycle).shuffle(order)
            for idx, case in order:
                for arm in ORDERS[(idx + cycle) % len(ORDERS)]:
                    observations.append(run_one(client, case, arm, ids, cycle + 1))
        if opts.jev:
            for case in cases:
                observations.append(run_one(client, case, "jev", ids, 1))
        if snapshot(client, corpus) != ids:
            raise RuntimeError("Published revisions changed during the run")
    summary = summarize(cases, observations)
    opts.output.mkdir(parents=True, exist_ok=True)
    # Deduplicate identical payloads; keep every timing sample and the observed request order.
    results = {}
    timings = []
    for r in observations:
        content = {
            k: v
            for k, v in r.items()
            if k not in ("cycle", "retrieval_ms", "server_ms", "http_ms")
        }
        record_id = f"{r['arm']}/{r['case']}"
        if record_id in results and results[record_id] != content:
            raise ValueError(
                "Outcome changed during repeated measurements: " + record_id
            )
        results[record_id] = content
        timings.append(
            [record_id, r["cycle"], r["retrieval_ms"], r["server_ms"], r["http_ms"]]
        )
    dump = lambda obj: (
        json.dumps(obj, ensure_ascii=False, indent=2, sort_keys=True) + "\n"
    )
    manifest = {
        "finished_utc": datetime.now(UTC).isoformat(),
        "rounds": opts.rounds,
        "seed": 30703,
        "generator": "extract",
        "limit": 4,
        "candidate_budget": 16,
        "gold_sha256": fingerprint(cases),
        "corpus_sha256": fingerprint(corpus),
        "revision_passages": ids,
        "health": health,
        "metrics": summary,
        "timing_columns": ["result", "cycle", "retrieval_ms", "server_ms", "http_ms"],
    }
    (opts.output / "summary.json").write_text(dump(manifest), encoding="utf-8")
    (opts.output / "outcomes.jsonl").write_text(
        "".join(json.dumps(r, ensure_ascii=False) + "\n" for r in results.values()),
        encoding="utf-8",
    )
    (opts.output / "timings.jsonl").write_text(
        "".join(json.dumps(t) + "\n" for t in timings), encoding="utf-8"
    )
    (opts.output / "report.md").write_text(
        build_report(cases, manifest, results.values(), timings, corpus),
        encoding="utf-8",
    )
    print(dump(summary))


if __name__ == "__main__":
    main()
