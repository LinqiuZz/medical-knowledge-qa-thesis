"""Recheck near-miss controls on their original pools. Always offline."""
from collections import Counter
from hashlib import sha256
import json
import os
from pathlib import Path
import sys

from app import store, terms
from benchmarks import semantic_choice as jev, slot_proof
from benchmarks.comparison_replay import cards_snapshot_digest, key
from benchmarks.rrf_replay_audit import lines, require


def main(root):
    def offline(event, args):
        if event == "socket.connect":
            raise PermissionError("offline")
    sys.addaudithook(offline)
    directory = root / "order-ae54796"
    os.environ["ECG_DB"] = str((directory / "frozen.sqlite3").resolve(strict=True))
    registration = json.loads((directory / "replay-registration.json").read_text("utf8"))
    require(sha256((directory / "frozen.jsonl").read_bytes()).hexdigest() == registration["sha"],
            "question drift")
    cases = list(lines(directory / "frozen.jsonl"))
    pairs = list(lines(directory / "replay-hybrid4.jsonl"))
    with store.database() as db:
        _, catalogue, evidence, vocabulary = store.snapshot(db)
    require(cards_snapshot_digest(evidence) == registration["snapshot"], "snapshot drift")
    cards = {key(c): c for c in evidence.values()}
    usage, delays, seen = Counter(), [], set()
    def lookup(req):
        require(req is not None, "blocked")
        path = root / "jev-challenge" / (jev.digest(req) + ".json")
        receipt = json.loads(path.read_text("utf8"))
        usage.update(receipt["response"]["usage"])
        delays.append(receipt["ms"])
        return receipt

    groups = {"positive": Counter(), "negative": Counter()}
    for item in lines(root / "slot-variants.jsonl"):
        idx, text, pos = item["base"], item["text"], item["positive"]
        require(text not in seen and type(pos) is bool and 0 <= idx < len(cases), "invalid control")
        seen.add(text)
        case, row = cases[idx], pairs[idx]["old"]
        require(row["id"] == case["id"] and row["k"] == 4 and not row["on"], "arm mismatch")
        part, = row["parts"]
        pool = [cards[x] for x in part["final"]]
        req = jev.proposal(text, pool)
        pick = jev.pick(req, lookup(req))
        verified = False
        if pick is not None:
            sub = jev.confirmation(text, pool[pick])
            verified = jev.confirmed(sub, lookup(sub))
        ids = part["entities"]
        spans = terms.spans(text, vocabulary)
        context = tuple(x[2][0] for x in spans[:-2]) if len(ids) == 2 else ()
        hits = [i for i, card in enumerate(pool)
                if slot_proof.certificate(text, ids, card, catalogue, vocabulary, context)]
        group = groups["positive" if pos else "negative"]
        group["n"] += 1
        group["selected"] += int(pick is not None)
        group["confirmed"] += int(verified)
        group["local"] += int(len(hits) == 1)
        group["joint"] += int(hits == [pick])
        if pos and pick is not None:
            group["exact"] += int([key(pool[pick])] in case["gold"])
    require(groups["positive"]["n"] == 5 and groups["negative"]["n"] == 15, "incomplete controls")
    delays.sort()
    print(json.dumps(dict(groups=groups, calls=len(delays), usage=usage,
                          p50_ms=delays[(len(delays)-1)//2], p95_ms=delays[(95*len(delays)-1)//100]),
                     indent=2))
    if groups["negative"]["local"] or groups["negative"]["joint"]:
        raise SystemExit(1)


if __name__ == "__main__":
    main(Path(sys.argv[1]))
