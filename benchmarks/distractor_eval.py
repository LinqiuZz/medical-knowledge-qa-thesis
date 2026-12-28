"""Paired, offline stress test. Only the initial candidate pool is perturbed."""

import argparse
import hashlib
import json
import time
from contextlib import ExitStack
from datetime import UTC, datetime
from pathlib import Path
from unittest.mock import patch

import numpy as np
from fastapi.testclient import TestClient

from app import rerank, sag2, store, vector_index
from app.main import app

from . import eval_auth
from . import independent_eval as ev

HERE = Path(__file__).resolve().parent
DIGEST = "eb959192e72a78b2a8e3fc63f784d95c0121eadd6f7d40521f4b05fe611a51d7"
SOURCE = HERE / "distractors-20261216.json"
OUTPUT = HERE / "results" / "distractors"
FUSE = sag2.combine
RANK = rerank.rank


def load():
    raw = SOURCE.read_bytes().replace(b"\r\n", b"\n")
    if hashlib.sha256(raw).hexdigest() != DIGEST:
        raise ValueError("题集与冻结版本不一致")
    return json.loads(raw)


def validate(rows, evidence):
    ev.validate_unique(rows, evidence)
    ids = {c["source"] + ":" + p.rsplit(".", 1)[1]: p for p, c in evidence.items()}
    if len(ids) != len(evidence):
        raise ValueError("duplicate passage key")
    path = vector_index.path()
    keys, vectors = vector_index._matrix(
        path,
        path.stat().st_mtime_ns,
        tuple(
            (k, vector_index.key(vector_index.text(evidence[p])))
            for k, p in sorted(ids.items())
        ),
    )
    if len(keys) != len(ids):
        raise ValueError("WeMM index incomplete")
    index = {k: i for i, k in enumerate(keys)}
    for row in rows:
        gold = row["expected"]
        for field in ("publisher", "url"):
            if len({evidence[ids[k]][field] for k in gold}) < 2:
                raise ValueError("not cross-source")
        # Recompute the four nearest non-gold summaries on the actual snapshot.
        sim = vectors @ vectors[[index[k] for k in gold]].T
        best = sim.max(axis=1)
        summaries = {evidence[ids[g]]["summary"] for g in gold}
        nearest = [
            keys[i]
            for i in np.argsort(-best, kind="stable")
            if evidence[ids[keys[i]]]["summary"] not in summaries
        ][:4]
        if nearest != [d["id"] for d in row["distractors"]]:
            raise ValueError("distractors drifted")
        for d in row["distractors"]:
            n = index[d["id"]]
            if (
                d["nearest"] != gold[int(sim[n].argmax())]
                or best[n] < 0.75
                or abs(float(best[n]) - d["cosine"]) > 1e-5
            ):
                raise ValueError("cosine mismatch")
    return ids


def interleave(natural, extra):
    if len(extra) != 4 or len(set(extra)) != 4:
        raise ValueError("expected four distinct distractors")
    pool = list(dict.fromkeys(p for p in natural if p not in extra))[:12]
    for i, p in enumerate(extra):
        pool.insert(2 * i, p)
    if len(pool) != 16:
        raise ValueError("short candidate pool")
    return pool


def run_one(client, case, ids, pair, model, lookup, natural):
    extra = [ids[d["id"]] for d in case["distractors"]]
    trace = {}

    def fusion(lexical, rows):
        raw = FUSE(lexical, rows)
        pool = raw[:16] if natural else interleave(raw, extra)
        if pair.setdefault("pool", pool) != pool:
            raise ValueError("paired inputs differ")
        trace["natural"] = raw[:16]
        return pool

    def rank(question, pool, evidence):
        if pool != pair["pool"] or question != case["question"]:
            raise ValueError("unexpected rerank input")
        if not lookup:
            return pair["order"], dict(pair["provider"], elapsed_ms=0)
        retries = []
        for attempt in range(3):
            order, info = RANK(question, pool, evidence)
            if (
                info["status"]
                not in {"unavailable", "http_429", "http_502", "http_503", "http_504"}
                or attempt == 2
            ):
                break
            retries.append({"status": info["status"], "elapsed_ms": info["elapsed_ms"]})
            time.sleep(attempt + 1)
        if retries:
            info = {**info, "discarded": retries}
        if info["status"] != "ready" or sorted(order) != sorted(pool):
            raise RuntimeError(f"{case['id']} provider: {info['status']}")
        pair.update(order=order, provider=info)
        return order, info

    arm = ev.QWEN_ARM if model else ev.ARMS["hybrid"]
    with ExitStack() as stack:
        stack.enter_context(patch.object(sag2, "combine", fusion))
        stack.enter_context(patch.object(rerank, "rank", rank))
        start = time.perf_counter()
        body = (
            client.post(
                "/api/qa",
                json={
                    **ev.SETTINGS,
                    "mode": "hybrid",
                    "semantic": False,
                    "rerank": model,
                    "question": case["question"],
                    "save_history": False,
                    "endpoint_lookup": lookup,
                    "relation_lookup": lookup,
                },
                headers=eval_auth.marker(client, "distractor-stress"),
            )
            .raise_for_status()
            .json()
        )
        ms = round((time.perf_counter() - start) * 1000, 3)
    grade = ev._grade(case, body, arm)
    t = body["trace"]
    expansion = t["expansion"]
    if (
        t.get("vectors")
        or not grade["integrity"]
        or t["generator"] not in ("none", "extract")
    ):
        raise ValueError("unexpected retrieval or generator")
    if expansion["initial"] != (pair["order"] if model else pair["pool"])[:8]:
        raise ValueError("unexpected SAG2 seeds")
    logical = {p: k for k, p in ids.items()}

    def names(values):
        return [logical[p] for p in values]

    seeds = names(expansion["initial"])
    return {
        **grade,
        "id": case["id"],
        "hops": case["hops"],
        "ms": [ms],
        "retrieval_ms": [t["retrieval_ms"]],
        "natural": names(trace["natural"]),
        "pool": names(pair["pool"]),
        "order": names(pair["order"] if model else pair["pool"]),
        "seeds": seeds,
        "final": names(expansion["final"]),
        "seed_hits": len(set(seeds) & set(case["expected"])),
        "seed_noise": len(set(expansion["initial"]) & set(extra)),
        "ranking": "qwen-live"
        if model and lookup
        else "qwen-replay"
        if model
        else "fusion",
        "provider": t.get("rerank") if lookup else None,
    }, body


def evaluate(client, rounds, *, natural=False):
    cases = load()
    with store.database() as db:
        articles, _, evidence, _ = store.snapshot(db)
    ids = validate(cases, evidence)
    groups = {k: [] for k in ("rules", "qwen", "rules_no_lookup", "qwen_no_lookup")}
    seen = {}
    bodies = []
    for r in range(rounds):
        for i, case in enumerate(cases):
            pair = {}
            for lookup in (True, False):
                for model in [False, True] if (r + i) % 2 == 0 else [True, False]:
                    name = ("qwen" if model else "rules") + (
                        "" if lookup else "_no_lookup"
                    )
                    row, body = run_one(client, case, ids, pair, model, lookup, natural)
                    if seen.setdefault(case["id"], row["pool"]) != row["pool"]:
                        raise ValueError("candidate drift between rounds")
                    groups[name].append(dict(row, round=r + 1))
                    bodies.append(body)
            print(r + 1, case["id"], flush=True)
    with store.database() as db:
        if set(articles) != store.active_ids(db):
            raise ValueError("publication drift")
    return {
        "digest": DIGEST,
        "pool_policy": "natural" if natural else "four_distractors",
        "generated_at": datetime.now(UTC).isoformat(),
        "rounds": rounds,
        "verified": ev._verify_evidence(client, bodies),
        "settings": dict(ev.SETTINGS, semantic=False, mode="hybrid"),
        "groups": {
            k: {"summary": ev._summary(v), "rows": v} for k, v in groups.items()
        },
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--rounds", choices=[1, 2], default=2, type=int)
    parser.add_argument(
        "--natural", action="store_true", help="Keep the original fused order and pool."
    )
    parser.add_argument("--out", type=Path)
    args = parser.parse_args()
    if args.out is None:
        args.out = OUTPUT / ("natural.json" if args.natural else "run.json")
    if (
        store.path() == (HERE.parent / "runtime/knowledge.sqlite3").resolve()
        or not store.path().is_file()
    ):
        parser.error("use a separate evaluation database via ECG_DB")
    if not rerank.enabled():
        parser.error("missing reranker configuration")
    with TestClient(app) as client:
        eval_auth.require_admin(client)
        result = evaluate(client, args.rounds, natural=args.natural)
    args.out.parent.mkdir(exist_ok=True, parents=True)
    args.out.write_text(
        json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf8"
    )
    print({k: v["summary"]["complete"] for k, v in result["groups"].items()})


if __name__ == "__main__":
    main()
