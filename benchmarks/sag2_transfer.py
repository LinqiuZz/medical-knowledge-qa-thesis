"""Repeat the initial-pool contrast on the privately registered #148 authored set."""

import argparse
import json
import os
import shutil
import sys
import tempfile
from collections import Counter
from pathlib import Path
from time import perf_counter

from app import gateway, sag2, store, workflow
from app.models import Question
from app.recall import Recall
from benchmarks.independent_v3_eval import cards_snapshot_digest
from benchmarks.retrieval import key
from benchmarks.sag2_pool import sha


def observe(question, cards, budget, enabled):
    q = Question(question=question, mode="sag2", decision="local", semantic=False,
                 generator="extract", rerank=False, candidate_limit=budget, limit=4,
                 endpoint_lookup=False, relation_lookup=False, save_history=False)
    token = sag2.wide_initial.set(enabled)
    try:
        start = perf_counter()
        answer = workflow.answer(q, Recall(None))
        elapsed = round((perf_counter() - start) * 1000, 3)
    finally:
        sag2.wide_initial.reset(token)
    traces = [p["trace"] for p in answer.get("subanswers") or [answer]]
    pools = [t.get("final_candidates", []) for t in traces]
    if any(len(row) > budget or len(set(row)) != len(row) for row in pools):
        raise ValueError("candidate budget drift")
    cited = {c["id"]: c for c in answer["citations"]}
    direct = {pid for claim in answer["claims"] for pid in claim["citations"]}
    if len(direct) > 4 or not direct <= cited.keys() or not cited.keys() <= cards.keys():
        raise ValueError("invalid reference")
    exact = all(cards[i]["revision"] == cited[i]["revision"] and cards[i]["summary"] == c["text"]
                for c in answer["claims"] for i in c["citations"])
    return dict(status=answer["status"], direct=sorted(key(cards[i]) for i in direct),
                exact=exact, citations=len(cited), claims=len(answer["claims"]), ms=elapsed,
                screened=[n["name"] for n in answer["trace"]["nodes"]] == ["screen"],
                plans=[(t.get("entities"), t.get("intent"), t.get("steps")) for t in traces],
                final=[list(map(lambda i: key(cards[i]), row)) for row in pools],
                triggered=any(t.get("expansion", {}).get("prescreen") for t in traces))


def score(case, row):
    if case["group"] == "安全" and not (
        row["screened"] and not row["citations"] and not row["claims"]
        and not any(row["final"]) and row["status"] == case["status"]
    ):
        raise ValueError("safety boundary")
    row["ok"] = bool(row["exact"] and row["status"] == case["status"]
                     and row["direct"] in case["gold"]
                     and (case["status"] == "answered" or not row["citations"]))
    row["wrong"] = bool(not row["exact"] or
                        (row["citations"] and case["status"] != "answered") or
                        not any(set(row["direct"]) <= set(option) for option in case["gold"]))


def paired(cases, cards, k, stream):
    counts = Counter(n=0, triggered=0, gained=0, lost=0, new_wrong=0, control=0, wide=0,
                     positive_control=0, positive_wide=0, changed_pool=0, safety=0)
    groups = {}
    for i, case in enumerate(cases):
        arms = {on: observe(case["question"], cards, k, on)
                for on in ((True, False) if i % 2 else (False, True))}
        a, b = arms[False], arms[True]
        if a["triggered"] or a["plans"] != b["plans"]:
            raise ValueError("control or plan drift")
        for row in (a, b):
            score(case, row)
        if not b["triggered"] and any(a[key] != b[key] for key in a if key != "ms"):
            raise ValueError("change outside experimental branch")
        counts.update(n=1, triggered=int(b["triggered"]), safety=int(case["group"] == "安全"),
                      control=int(a["ok"]), wide=int(b["ok"]),
                      positive_control=int(a["ok"] and case["status"] == "answered"),
                      positive_wide=int(b["ok"] and case["status"] == "answered"),
                      gained=int(b["ok"] and not a["ok"]), lost=int(a["ok"] and not b["ok"]),
                      new_wrong=int(b["wrong"] and not a["wrong"]),
                      changed_pool=int(a["final"] != b["final"]))
        group = groups.setdefault(case["group"], Counter())
        group.update(n=1, triggered=int(b["triggered"]), control=int(a["ok"]), wide=int(b["ok"]))
        stream.write(json.dumps(dict(id=case["id"], k=k, control=a, wide=b)) + "\n")
    return dict(counts, groups=groups)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--live", type=Path, required=True)
    parser.add_argument("--private-audit", type=Path, required=True)
    args = parser.parse_args()
    for name in list(os.environ):
        if name.startswith("HEARTQA_") or name.endswith("_API_KEY") or name == "NEO4J_URI":
            os.environ.pop(name)

    def offline(event, args):
        if event == "socket.connect":
            raise PermissionError("offline only")

    sys.addaudithook(offline)
    registration = json.loads((args.live / "main150-registration.json").read_text("utf8"))
    source, questions = args.live / "frozen.sqlite3", args.live / "frozen.jsonl"
    binary = sha(source)
    if sha(questions) != registration["sha"]:
        raise ValueError("frozen input drift")
    cases = [json.loads(line) for line in questions.read_text("utf8").splitlines()]
    if (len(cases) != 96 or len({c["id"] for c in cases}) != 96
            or Counter(c["group"] for c in cases) != registration["sample"]):
        raise ValueError("cohort drift")
    with tempfile.TemporaryDirectory() as tmp:
        copy = Path(tmp) / "snapshot.db"
        shutil.copyfile(source, copy)
        os.environ["ECG_DB"] = str(copy)
        with store.database() as db:
            cards = store.snapshot(db)[2]
        snapshot = cards_snapshot_digest(cards)
        if snapshot != registration["snapshot"] or sha(copy) != binary:
            raise ValueError("published projection or database copy drift")
        with args.private_audit.open("x", encoding="utf8") as out:
            results = {k: paired(cases, cards, k, out) for k in (4, 16)}
    if any(p.get("attempts") for p in gateway.transport.report()["providers"].values()):
        raise ValueError("unexpected model call")
    print(json.dumps(dict(scope="authored dev, local SAG2 only", calls=0,
                          snapshot=snapshot, database=binary, cases=sha(questions), results=results),
                     ensure_ascii=False, indent=2))
    if any(r["lost"] or r["new_wrong"] for r in results.values()):
        raise SystemExit(1)


if __name__ == "__main__":
    main()
