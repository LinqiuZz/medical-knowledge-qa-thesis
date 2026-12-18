"""Aggregate-only, offline comparison. Run with E2_REVISION=R2 after report."""

from collections import Counter
from pathlib import Path

from benchmarks.e2_run import control as run
from benchmarks.e2_run.replay import require
from benchmarks.e2_run.score import summarize


def audit():
    require(run.FOLLOWUP and not run.decision._jev_settings(), "R2 offline only")
    require(run.snapshot() == run.read(run.LOCK), "locked inputs")
    old = Path("runtime/e2-p3-1217")
    first = old / "local.jsonl"
    require(
        run.sha(first.read_bytes())
        == run.read(old / "stop-audit.json")["sealed_rows_sha256"],
        "previous seal",
    )
    import json

    before = [json.loads(line) for line in first.read_bytes().splitlines()]
    after = run.sealed("local")
    rescue = run.sealed("rescue")
    require([r["id"] for r in before] == [r["id"] for r in after], "order")
    gold = {c.id: c for c in run.unlock("gold")}
    initial, prev = summarize(before, gold)
    current, post = summarize(after, gold)
    model, results = summarize(rescue, gold)
    require(
        current == run.read(run.OUT / "local.summary.json")
        and model == run.read(run.OUT / "rescue.summary.json"),
        "score",
    )
    failures = {i for i, s in post.items() if not s["A"]["ok"]}
    require(failures == set(results) == set(run.select_ids()), "scope")
    ref = {r["id"]: run.signature(r) for r in after}
    events = [
        json.loads(line)
        for line in (run.OUT / "rescue.events").read_bytes().splitlines()
    ]
    require(all(e["id"] in failures for e in events), "paid correct case")
    sent = [(e["id"], e["pending"]["request"]) for e in events if "pending" in e]
    done = [(e["id"], e["done"]["request"]) for e in events if "done" in e]
    calls = [(r["id"], e["request"]) for r in rescue for e in r["network"]]
    require(
        sent == done == calls and len(calls) == model["gateway"]["attempts"], "gateway"
    )
    for row in rescue:
        require(run.signature(row) == ref[row["id"]], "baseline drift")
        require(len(row["network"]) <= 3 and not row["gateway"]["retries"], "budget")
        for a, b in ("AC", "BD"):
            require(
                row["arms"][a]["ordered_pool"] == row["arms"][b]["ordered_pool"],
                "candidate drift",
            )
    changes = {}
    for metric in (
        "ok",
        "wrong",
        "actual_targets",
        "actual_roles",
        "eligible",
        "direct",
    ):
        pairs = Counter(
            (prev[i]["A"][metric], post[i]["A"][metric])
            for i in post
            if metric in post[i]["A"]
        )
        changes[metric] = {"gained": pairs[False, True], "lost": pairs[True, False]}
    return {
        "initial": initial["A"],
        "local": current["A"],
        "changes": changes,
        "rescue": model,
        "http": dict(
            Counter(str(e["done"].get("http", "error")) for e in events if "done" in e)
        ),
        "billed_units_reported": sum(
            e["done"].get("usage", {}).get("billing_units", 0)
            for e in events
            if "done" in e
        ),
        "usage_missing": sum(not e["done"].get("usage") for e in events if "done" in e),
        "cases_with_calls": len({i for i, _ in sent}),
        "calls_on_passed": 0,
        "seals": {
            k: {
                n: v
                for n, v in run.read(run.OUT / (k + ".seal")).items()
                if n != "order"
            }
            for k in ("local", "rescue")
        },
        "rescued_union": sum(any(s[a]["ok"] for a in "BCD") for s in results.values()),
        "model_new_wrong": {
            a: sum(s[a]["wrong"] and not s["A"]["wrong"] for s in results.values())
            for a in "BCD"
        },
        "accepted_target_changes": sum(
            r["planning"]["status"] in ("accepted", "clarify")
            and [u["targets"] for u in r["arms"]["A"]["units"]]
            != [u["targets"] for u in r["arms"]["B"]["units"]]
            for r in rescue
        ),
    }


if __name__ == "__main__":
    report = audit()
    path = Path("benchmarks/results/e2-r2-20261218")
    path.mkdir(exist_ok=True)
    dest = path / "audit.json"
    if dest.exists():
        require(run.read(dest) == report, "aggregate drift")
    else:
        run.save(dest, report)
    print("Scope, pairs, calls and seal checks passed")
