"""Offline fixed-pool ablation. Only aggregate counts leave the process."""
import argparse
from collections import Counter
from contextlib import nullcontext
import hashlib
import json
import os
from pathlib import Path
import sys

from benchmarks import comparison_replay as base, slot_proof
from benchmarks.qualification_losses import classify, summarize
from benchmarks.rrf_replay_audit import check, compare, lines, require


def breakdown(cases, rows):
    stats = summarize(cases, rows)
    details, downstream = Counter(), Counter()
    for case, row in zip(cases, rows, strict=True):
        if case["status"] != "answered":
            continue
        state, lost, _ = classify(case, row)
        if state == "eligible" and not row["ok"]:
            downstream[row["status"]] += 1
        for key in lost:
            reasons = {p["properties"].get(key, "unknown") for p in row["parts"]
                       if p["filters"].get(key) == "PROPERTY_MISMATCH"}
            if reasons:
                details["+".join(sorted(reasons))] += 1
    return dict(**stats, property_reasons=details, eligible_failed=downstream)


def predict(case, row, cards, index, stage):
    text = case["question"]
    with (slot_proof.experiment(text, "local", None, wide=True)
          if stage == "property" and len(row["parts"]) == 1 and row["status"] == "insufficient"
          else nullcontext()):
        out = base.replay(text, row, cards, index, stage in ("comparison", "property"),
                          order=stage != "native")
    return {**row, **out, "parts": [{**p, **r} for p, r in
                                     zip(row["parts"], out["recorded_parts"], strict=True)]}


def run(directory):
    os.environ["ECG_DB"] = str((directory / "frozen.sqlite3").resolve(strict=True))
    reg = json.loads((directory / "replay-registration.json").read_text("utf8"))
    require(hashlib.sha256((directory / "frozen.jsonl").read_bytes()).hexdigest() == reg["sha"],
            "question drift")
    cases = list(lines(directory / "frozen.jsonl"))
    with base.store.database() as db:
        _, _, cards, _ = base.store.snapshot(db)
    index = {base.key(c): pid for pid, c in cards.items()}
    require(len(index) == len(cards) and base.cards_snapshot_digest(cards) == reg["snapshot"],
            "snapshot drift")
    pairs = list(lines(directory / "replay-hybrid16.jsonl"))
    rows = [p["old"] for p in pairs]
    require(len(cases) == len({c["id"] for c in cases}) == 96, "case drift")
    for c, pair, r in zip(cases, pairs, rows, strict=True):
        check(c, r, "hybrid", 16, False)
        require(c["id"] == pair["id"] == r["id"] and not r["on"] and r["k"] == 16
                and r["mode"] == "hybrid", "arm drift")
    stages = ("native", "order", "comparison", "property")
    outputs = {stage: [predict(c, r, cards, index, stage)
                       for c, r in zip(cases, rows, strict=True)] for stage in stages}
    report = {}
    previous = rows
    for stage, predictions in outputs.items():
        changes = Counter()
        for case, old, new in zip(cases, previous, predictions, strict=True):
            new["ok"] = base.score(case, new)
            if stage == "native":
                require(all(old[k] == new[k] for k in ("answer_hash", "direct", "cited", "status", "ok"))
                        and all(a["filters"] == b["filters"] for a, b in zip(old["parts"], new["parts"], strict=True)),
                        "baseline drift")
            else:
                require(old["calls"] == new["calls"], "plan or pool drift")
            changes.update(compare(case, old, new, fixed=True))
        direct = sum(c["status"] == "answered" and any(set(g) <= set(r["direct"]) for g in c["gold"])
                     for c, r in zip(cases, predictions, strict=True))
        report[stage] = dict(delta=changes, direct_complete=direct, **breakdown(cases, predictions))
        previous = predictions
    return report


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path)
    def offline(event, args):
        if event == "socket.connect":
            raise PermissionError("offline replay")
    sys.addaudithook(offline)
    result = run(parser.parse_args().directory)
    print(json.dumps(result, indent=2))
    if any(stage["delta"][k] for stage in result.values()
           for k in ("lost", "prior_changed", "added_off_gold", "new_invalid_group")):
        raise SystemExit(1)
