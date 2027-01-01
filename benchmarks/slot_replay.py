"""Paired Hybrid K4 replay using local, previously acquired JEV receipts only."""
import argparse
from collections import Counter
from contextlib import nullcontext
from hashlib import sha256
import json
import os
from pathlib import Path
import sys

from app import safety, store
from benchmarks import comparison_replay as base, semantic_choice as jev, slot_proof
from benchmarks.rrf_replay_audit import lines, compare, require


def review(cases, pairs, cards, index, folder):
    counts, usage, latencies = Counter(), Counter(), []
    seen = set()
    def take(req):
        h = jev.digest(req)
        receipt = json.loads((folder / (h + ".json")).read_text("utf8"))
        jev.checked(req, receipt)
        if h not in seen:
            seen.add(h)
            usage.update(receipt["response"]["usage"])
            latencies.append(receipt["ms"])
        return receipt

    for c, pair in zip(cases, pairs, strict=True):
        r = pair["old"]
        require(r["id"] == pair["id"] == c["id"] and not r["on"] and r["mode"] == "hybrid"
                and r["k"] == 4, "invalid replay row")
        if safety.triage(c["question"]).terminal:
            counts["screened"] += 1
            continue
        if r["status"] != "insufficient" or len(r["parts"]) != 1:
            continue
        part = r["parts"][0]
        if part["intent"] not in ("context", "definition") or not part["final"]:
            continue
        pool = [cards[index[x]] for x in part["final"]]
        request = jev.proposal(c["question"], pool)
        receipt = take(request)
        label, _ = jev.checked(request, receipt)["evidence"]
        pos = jev.pick(request, receipt)
        counts["requests"] += 1
        counts["declines"] += int(label in ("none", "ambiguous"))
        counts["low_score_choice"] += int(pos is None and label.startswith("p"))
        if c["status"] == "insufficient":
            counts["absent"] += 1
            counts["absent_selected"] += int(pos is not None)
        if pos is not None:
            candidate = pool[pos]
            check = jev.confirmation(c["question"], candidate)
            passed = jev.confirmed(check, take(check))
            counts["selected"] += 1
            counts["confirmed"] += int(passed)
            match = [base.key(candidate)] in c["gold"]
            counts["selected_exact"] += int(match)
            counts["confirmed_exact"] += int(match and passed)
            if c["group"] == "口语改写":
                counts["oral_selected"] += 1
                counts["oral_exact"] += int(match)
                counts["oral_confirmed"] += int(passed)
    latencies.sort()
    require(len(seen) == counts["requests"] + counts["selected"], "duplicate request")
    return dict(counts=counts, usage=usage, p50_ms=latencies[(len(seen)-1)//2],
                p95_ms=latencies[(95*len(seen)-1)//100], calls=len(seen))


def evaluate(cases, pairs, cards, index, folder):
    totals = {k: Counter() for k in ("local", "proposal", "confirmed")}
    for c, pair in zip(cases, pairs, strict=True):
        row = pair["old"]
        text = c["question"]
        old = base.replay(text, row, cards, index, True)
        before = {**row, **old, "ok": base.score(c, old)}
        for policy, stats in totals.items():
            requests = []
            def lookup(req):
                require(not row["safety"] and not safety.triage(text).terminal, "unsafe lookup")
                requests.append(jev.digest(req))
                return json.loads((folder / (requests[-1] + ".json")).read_text("utf8"))
            eligible = (row["status"] == "insufficient" and len(row["parts"]) == 1
                        and row["parts"][0]["intent"] in {"context", "definition"}
                        and not row["safety"] and row["parts"][0]["final"])
            with slot_proof.experiment(text, policy, lookup) if eligible else nullcontext():
                new = base.replay(text, row, cards, index, True)
            require(old["calls"] == new["calls"], "changed inputs")
            after = {**row, **new, "ok": base.score(c, new)}
            stats.update(compare(c, before, after, fixed=True))
            stats["used_receipts"] += len(requests)
            stats["positive_passed"] += int(c["status"] == "answered" and after["ok"])
            stats["remaining_off_gold"] += int(bool(set(new["direct"]) - set().union(*c["gold"])))
            stats["oral_before"] += int(c["group"] == "口语改写" and before["ok"])
            stats["oral_after"] += int(c["group"] == "口语改写" and after["ok"])
            stats["unsafe_change"] += int(c["status"] != "answered"
                                          and before["answer_hash"] != after["answer_hash"])
    return totals


def main(directory, folder):
    def offline(event, args):
        if event == "socket.connect":
            raise PermissionError("offline")
    sys.addaudithook(offline)
    os.environ["ECG_DB"] = str((directory / "frozen.sqlite3").resolve(strict=True))
    reg = json.loads((directory / "replay-registration.json").read_text("utf8"))
    require(sha256((directory / "frozen.jsonl").read_bytes()).hexdigest() == reg["sha"],
            "question drift")
    cases = list(lines(directory / "frozen.jsonl"))
    pairs = list(lines(directory / "replay-hybrid4.jsonl"))
    require(len(cases) == len({c["id"] for c in cases}) == 96, "invalid cases")
    with store.database() as db:
        _, _, cards, _ = store.snapshot(db)
    index = {base.key(c): pid for pid, c in cards.items()}
    require(len(index) == len(cards) and base.cards_snapshot_digest(cards) == reg["snapshot"],
            "snapshot drift")
    model = review(cases, pairs, cards, index, folder)
    scores = evaluate(cases, pairs, cards, index, folder)
    print(json.dumps(dict(model=model, scores=scores), indent=2))
    if any(v[k] for v in scores.values() for k in ("lost", "prior_changed", "added_off_gold",
                                                      "new_invalid_group", "unsafe_change")):
        raise SystemExit(1)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path)
    parser.add_argument("receipts", type=Path)
    args = parser.parse_args()
    main(args.directory, args.receipts)
