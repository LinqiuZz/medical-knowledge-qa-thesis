"""Measure one running build with the same frozen questions and direct-evidence checks."""

import argparse
import hashlib
import json
from collections import Counter
from pathlib import Path
from time import perf_counter

import httpx

from . import eval_auth
from .atlas import HERE, cases, evaluate, graph_check
from .run import load, snapshot, timing

PROBE_DIGEST = "8d42a4bffa7343070947f1c16035c47189ac8529f75468d4e72b9110f433f8f6"


def probes():
    raw = (HERE / "architecture-probes.json").read_bytes().replace(b"\r\n", b"\n")
    if hashlib.sha256(raw).hexdigest() != PROBE_DIGEST:
        raise ValueError("补充题与冻结版本不一致")
    return json.loads(raw)


def benchmark(client, rounds=5, *, extra=False):
    corpus = [
        a
        for name in ("knowledge", "wiki-extra", "ecg-atlas", "cardio")
        for a in load(HERE.parent / f"data/{name}.json")
    ]
    ids = snapshot(client, corpus)
    stats = graph_check(client, ids, corpus)
    questions = cases() + cases(True)
    groups = [("hybrid", 16), ("auto", 16), ("hybrid", 8), ("auto", 8)]

    if extra:
        questions = probes()
        groups = [(m, 8) for m in ("rag", "sag", "sag2", "hybrid", "auto")]
    if len({q[0] for q in questions}) != len(questions):
        raise ValueError("重复题号")

    def request(case, mode, budget):
        start = perf_counter()
        r = (
            client.post(
                "/api/qa",
                headers=eval_auth.marker(client, "architecture"),
                json={"question": case[1], "mode": mode, "candidate_limit": budget},
            )
            .raise_for_status()
            .json()
        )
        elapsed = round((perf_counter() - start) * 1000, 3)
        grade = evaluate(case, r, ids)
        traces = [p["trace"] for p in r.get("subanswers") or [r]]
        if mode != "auto" and any(t["selected"] not in (mode, None) for t in traces):
            raise ValueError("手动组发生换路")
        if any(t.get("fallback") for t in traces):
            raise ValueError("图服务发生降级")
        selected = [
            a["mode"]
            for t in traces
            for a in t.get("attempts", [{"mode": t["selected"]}])
            if a["mode"]
        ]
        return elapsed, {**grade, "status": r["status"], "modes": selected}

    for arm in groups:
        request(questions[0], *arm)
    results = {f"{mode}-{budget}": {} for mode, budget in groups}
    for n in range(rounds):
        for i, case in enumerate(questions):
            for j in range(len(groups)):
                mode, budget = groups[(n + i + j) % len(groups)]
                ms, grade = request(case, mode, budget)
                row = results[f"{mode}-{budget}"].setdefault(
                    case[0], {"grade": grade, "ms": []}
                )
                if grade != row["grade"]:
                    raise ValueError("重复评测结果改变：" + case[0])
                row["ms"].append(ms)
    if snapshot(client, corpus) != ids:
        raise ValueError("评测时语料发生变化")
    metrics = {}
    for name, rows in results.items():
        positives = [row for row in rows.values() if row["grade"]["required"]]
        modes = Counter(m for row in positives for m in row["grade"]["modes"])
        metrics[name] = {
            "complete": sum(row["grade"]["passed"] for row in positives),
            "covered": sum(row["grade"]["covered"] for row in positives),
            "boundaries": sum(
                r["grade"]["passed"] for key, r in rows.items() if key.startswith("B")
            ),
            "missing": [k for k, v in rows.items() if not v["grade"]["passed"]],
            "selected": dict(modes),
            "http_ms": timing([ms for row in positives for ms in row["ms"]]),
            "simple_ms": timing(
                [ms for k, row in rows.items() if k.startswith("D") for ms in row["ms"]]
            ),
        }
    return {"stats": stats, "rounds": rounds, "metrics": metrics, "results": results}


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--port", type=int, default=8791)
    p.add_argument("--rounds", type=int, default=5, choices=range(1, 21))
    p.add_argument("--probes", action="store_true")
    p.add_argument("--out", type=Path, required=True)
    args = p.parse_args()
    with httpx.Client(
        base_url=f"http://127.0.0.1:{args.port}", trust_env=False, timeout=30
    ) as client:
        eval_auth.require_admin(client)
        data = benchmark(client, args.rounds, extra=args.probes)
        args.out.parent.mkdir(exist_ok=True, parents=True)
        args.out.write_text(
            json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
        )
        print(json.dumps(data["metrics"], ensure_ascii=False))
