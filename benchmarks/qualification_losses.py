"""Count complete groups and per-passage losses, preserving alternative gold groups."""
from collections import Counter, defaultdict
import argparse
import json
from pathlib import Path

from benchmarks.rrf_replay_audit import lines, require


def classify(case, row):
    require(case["id"] == row["id"], "misaligned case")
    groups = [set(group) for group in case["gold"]]
    require(groups and all(groups), "missing positive gold")
    parts = row["parts"]
    final = [set(t["final"]) for t in parts]
    eligible = [{key for key, value in t["filters"].items() if value == "eligible"} for t in parts]
    require(all(e <= f for e, f in zip(eligible, final)), "out-of-pool qualification")
    kept = set().union(*eligible)
    present = [g for g in groups if g <= set().union(*final)]
    if not present:
        return "missing", {}, False
    if any(group <= kept for group in present):
        return "eligible", {}, False

    # Pick one nearest complete group only for attribution. Never mix alternatives.
    best = min(present, key=lambda g: (len(g - kept), len(g), sorted(g)))
    lost = {}
    for key in sorted(best - kept):
        reasons = {t["filters"].get(key, "unrecorded") for t in parts if key in t["final"]}
        lost[key] = "+".join(sorted(reasons))
    distributed = not any(g <= pool for pool in final for g in present)
    return "lost", lost, distributed


def summarize(cases, rows):
    counts = defaultdict(Counter)
    reasons, combinations, seen = Counter(), Counter(), set()
    for case, row in zip(cases, rows, strict=True):
        require(case["id"] == row["id"] and case["id"] not in seen, "case identity")
        seen.add(case["id"])
        if case["status"] != "answered":
            continue
        status, lost, distributed = classify(case, row)
        group = counts[case["group"]]
        group[status] += 1
        group["passed"] += int(row["ok"])
        group["distributed_loss"] += int(distributed)
        group["multi_part_loss"] += int(bool(lost) and len(row["parts"]) > 1)
        if lost:
            reasons.update(lost.values())
            combinations[" | ".join(sorted(lost.values()))] += 1
    return {"groups": dict(counts), "total": sum(counts.values(), Counter()),
            "loss_cases": combinations, "loss_passages": reasons}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path)
    args = parser.parse_args()
    cases = list(lines(args.directory / "frozen.jsonl"))
    report = {path.stem: {arm: summarize(cases, (r[arm] for r in lines(path))) for arm in ("old", "new")}
              for path in sorted(args.directory.glob("replay-*.jsonl"))}
    require(bool(report), "missing replay")
    print(json.dumps(report, ensure_ascii=False, indent=2))
