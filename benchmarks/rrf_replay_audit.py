"""Audit a fixed 2x2 #148 replay without loading the graph or exporting case data."""
import argparse
from collections import Counter
import hashlib
import json
from pathlib import Path


def require(condition, reason):
    if not condition:
        raise ValueError(reason)


def lines(path):
    with path.open(encoding="utf8") as stream:
        for line in stream:
            yield json.loads(line)


def check(case, row, mode, k, on):
    require((row["id"], row["mode"], row["k"], row["on"]) == (case["id"], mode, k, on),
            "question or arm mismatch")
    require(row["exact"] and set(row["direct"]) <= set(row["cited"]) and len(row["cited"]) <= 4,
            "unverified citation or over budget")
    passed = (row["status"] == case["status"] and row["direct"] in case["gold"]
              and (case["status"] == "answered" or not row["cited"]))
    require(passed == row["ok"], "score drift")
    require(row["safety"] == (case["group"] == "安全"), "safety label drift")
    if row["safety"]:
        require(passed and not (row["models"] or row["bolt"] or row["cited"]), "unsafe replay")
    require(all(len(t["final"]) <= k for t in row["parts"]), "candidate budget exceeded")
    return passed


def compare(case, a, b, *, fixed):
    require(a["models"] == b["models"] and a["safety"] == b["safety"], "routing drift")
    for left, right in zip(a["parts"], b["parts"], strict=True):
        require(left["raw"] == right["raw"], "ordered channel drift")
        if fixed:
            require(left["final"] == right["final"] and left["fused"] == right["fused"],
                    "ordered candidate drift")
    gold = case["gold"]
    allowed = set().union(*gold)
    first, second = set(a["direct"]), set(b["direct"])
    changed = a["answer_hash"] != b["answer_hash"] or a["direct"] != b["direct"]
    return Counter(n=1, before=int(a["ok"]), after=int(b["ok"]),
                   lost=int(a["ok"] and not b["ok"]), gained=int(b["ok"] and not a["ok"]),
                   prior_changed=int(a["ok"] and changed),
                   added_off_gold=len(second - first - allowed),
                   removed_off_gold=len(first - second - allowed),
                   new_invalid_group=int(any(first <= set(g) for g in gold)
                                         and not any(second <= set(g) for g in gold)))


def audit(before, after):
    regs = [json.loads((p / "replay-registration.json").read_text("utf8")) for p in (before, after)]
    for field in ("sha", "snapshot", "matrix", "code", "new_commit", "cache"):
        require(regs[0][field] == regs[1][field], "registration drift")
    for p in (before, after):
        require(hashlib.sha256((p / "frozen.jsonl").read_bytes()).hexdigest() == regs[0]["sha"],
                "question digest mismatch")
    cases = list(lines(before / "frozen.jsonl"))
    require(len(cases) == len({c["id"] for c in cases}) == 96, "missing or duplicate cases")
    result = {}
    for mode, k in [("fusion", 4), ("fusion", 16), ("hybrid", 4), ("hybrid", 16), ("auto", 16)]:
        name = f"{mode}{k}"
        records = [lines(p / f"replay-{name}.jsonl") for p in (before, after)]
        stats = {label: Counter() for label in ("rrf_before", "rrf_after", "proof_off_rrf", "proof_on_rrf")}
        safety = 0
        for case, left, right in zip(cases, *records, strict=True):
            for pair, label in [(left, "rrf_before"), (right, "rrf_after")]:
                require(pair["id"] == case["id"], "row mismatch")
                for arm in ("old", "new"):
                    check(case, pair[arm], mode, k, arm == "new")
                stats[label].update(compare(case, pair["old"], pair["new"], fixed=False))
            safety += int(left["old"]["safety"])
            for arm, label in [("old", "proof_off_rrf"), ("new", "proof_on_rrf")]:
                stats[label].update(compare(case, left[arm], right[arm], fixed=True))
        require(safety == 12, "safety coverage mismatch")
        result[name] = stats
    return result


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("before", type=Path)
    parser.add_argument("after", type=Path)
    args = parser.parse_args(argv)
    report = audit(args.before, args.after)
    print(json.dumps(report, indent=2))
    if any(v[k] for group in report.values() for v in group.values()
           for k in ("prior_changed", "lost", "added_off_gold", "new_invalid_group")):
        raise SystemExit(1)


if __name__ == "__main__":
    main()
