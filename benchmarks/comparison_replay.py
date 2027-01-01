"""Re-run extraction on registered, ordered pools. No graph or cloud requests."""
import argparse
from collections import Counter
from contextlib import nullcontext
import hashlib
import json
import os
from pathlib import Path
import sys
from unittest.mock import patch

from app import recall, retrieval, store, workflow
from app.models import Question
from benchmarks import comparison_proof, order_evidence
from benchmarks.independent_v3_eval import cards_snapshot_digest
from benchmarks.retrieval import key
from benchmarks.qualification_losses import classify
from benchmarks.rrf_replay_audit import lines, require, compare


def digest(text):
    return hashlib.sha256(text.encode()).hexdigest()


def replay(question, row, cards, index, enabled, *, order=True):
    remaining = iter(t for t in row["parts"] if t["final"])
    calls = []

    def collect(q, ctx, query, articles, catalogue, evidence, trace, **kwargs):
        part = next(remaining, None)
        require(part is not None, "unregistered pool")
        ids = [index[x] for x in part["final"]]
        require(len(ids) == len(set(ids)) <= q.candidate_limit, "candidate drift")
        calls.append((q.question, tuple(query.ids), tuple(ids)))
        trace.update(final_candidates=ids[:], entities=query.ids, intent=query.intent)
        return recall.Candidates([evidence[i] for i in ids], dict(zip(ids, range(len(ids)))), {})

    q = Question(question=question, mode="auto", decision="local", semantic=True,
                 rerank=False, limit=4, candidate_limit=row["k"], generator="extract",
                 save_history=False)
    with patch.object(retrieval, "collect", collect), (order_evidence.experiment() if order else nullcontext()), (
        comparison_proof.experiment() if enabled else nullcontext()
    ):
        answer = workflow.answer(q, recall.Recall(None))
    require(next(remaining, None) is None, "unconsumed pool")
    citations = {c["id"] for c in answer["citations"]}
    direct = {i for claim in answer["claims"] for i in claim["citations"]}
    require(direct <= citations <= cards.keys() and len(citations) <= 4, "invalid citation")
    require(all(claim["text"] == cards[i]["summary"] for claim in answer["claims"]
                for i in claim["citations"]), "unverified claim")
    if row["safety"]:
        require(not calls and not citations and not answer["claims"]
                and [v["name"] for v in answer["trace"]["nodes"]] == ["screen"], "safety drift")
    traces = [part["trace"] for part in answer.get("subanswers") or [answer]]
    actual = [[key(cards[i]) for i in t.get("final_candidates", [])] for t in traces]
    require(actual == [t["final"] for t in row["parts"]], "output pool changed")
    parts = [dict(final=ids, properties={key(cards[i]): verdict for i, verdict in t.get("property_checks", {}).items()},
                  filters={key(cards[i]): reason for i, reason in t.get("evidence_filter", {}).items()})
             for ids, t in zip(actual, traces, strict=True)]
    proofs = [t["comparison_proof"] for t in traces if "comparison_proof" in t]
    return dict(status=answer["status"], direct=sorted(key(cards[i]) for i in direct),
                cited=sorted(key(cards[i]) for i in citations), answer_hash=digest(answer["answer"]),
                proofs=proofs, calls=calls, recorded_parts=parts)


def score(case, output):
    return (output["status"] == case["status"] and output["direct"] in case["gold"]
            and (case["status"] == "answered" or not output["cited"]))


def evaluate(path, cases, cards, index, arm):
    total, facets = Counter(), Counter()
    for case, pair in zip(cases, lines(path), strict=True):
        row = pair[arm]
        require(case["id"] == row["id"] == pair["id"] and row["on"] == (arm == "new")
                and path.stem == f"replay-{row['mode']}{row['k']}", "arm drift")
        old, new = [replay(case["question"], row, cards, index, flag) for flag in (False, True)]
        require(old["calls"] == new["calls"], "changed inputs")
        require(all(old[k] == row[k] for k in ("status", "direct", "cited", "answer_hash"))
                and score(case, old) == row["ok"], "unreproduced baseline")
        # compare() uses the original model and channel metadata. The replay
        # checks actual ordered inputs above and makes no model requests.
        after = {**row, **new, "ok": score(case, new)}
        total.update(compare(case, row, after, fixed=True))
        total["remaining_off_gold"] += int(bool(set(after["direct"]) - set().union(*case["gold"])))
        total["safety"] += int(row["safety"])
        total["positive_passed"] += int(case["status"] == "answered" and after["ok"])
        if case["status"] == "answered":
            for label, data in (("before", old), ("after", new)):
                stage = classify(case, dict(id=row["id"], parts=data["recorded_parts"]))[0]
                total[f"{label}_{stage}"] += 1
        for proof in new["proofs"]:
            facets[proof["facet"] + ("_supported" if proof["supported"] else "_refused")] += 1
    return dict(total=total, facets=facets)


def main(directory):
    def offline(event, args):
        if event == "socket.connect":
            raise PermissionError("offline replay")
    sys.addaudithook(offline)
    os.environ["ECG_DB"] = str((directory / "frozen.sqlite3").resolve(strict=True))
    reg = json.loads((directory / "replay-registration.json").read_text("utf8"))
    require(hashlib.sha256((directory / "frozen.jsonl").read_bytes()).hexdigest() == reg["sha"],
            "question drift")
    cases = list(lines(directory / "frozen.jsonl"))
    require(len(cases) == len({c["id"] for c in cases}) == 96, "invalid case set")
    with store.database() as db:
        _, _, cards, _ = store.snapshot(db)
    index = {key(c): pid for pid, c in cards.items()}
    require(len(index) == len(cards) and cards_snapshot_digest(cards) == reg["snapshot"],
            "snapshot drift")
    report = {}
    for label in ("hybrid16", "hybrid4", "fusion4", "fusion16"):
        path = directory / f"replay-{label}.jsonl"
        report[label] = {arm: evaluate(path, cases, cards, index, arm) for arm in ("old", "new")}
    print(json.dumps(report, indent=2))
    if any(r["total"][k] for arms in report.values() for r in arms.values()
           for k in ("lost", "prior_changed", "added_off_gold", "new_invalid_group")):
        raise SystemExit(1)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path)
    main(parser.parse_args().directory)
