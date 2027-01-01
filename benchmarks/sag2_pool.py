"""Paired, no-network SAG2 initial pool experiment on existing development suites."""

import argparse
import hashlib
import json
import os
import shutil
import sys
import tempfile
from collections import Counter
from math import ceil
from pathlib import Path
from time import perf_counter
from unittest.mock import patch

from app import gateway, sag2, store, workflow
from app.models import Question
from app.recall import Recall
from benchmarks import retrieval, sag2_paired


def sha(path):
    with path.open("rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()


def predict(case, cards, mode, k, lookup, wide, public=False):
    q = Question(question=case["question"], mode=mode, decision="local", semantic=False,
                 rerank=False, generator="extract", candidate_limit=k, limit=4,
                 relation_lookup=lookup, endpoint_lookup=lookup, save_history=False)
    token = sag2.wide_initial.set(wide)
    try:
        start = perf_counter()
        result = workflow.answer(q, Recall(None))
        ms = round(1000 * (perf_counter() - start), 3)
    finally:
        sag2.wide_initial.reset(token)
    traces = [r["trace"] for r in result.get("subanswers") or [result]]
    final = [t.get("final_candidates", []) for t in traces]
    if any(len(row) > k or len(row) != len(set(row)) for row in final):
        raise ValueError("candidate budget or duplicate")
    direct = {p for c in result["claims"] for p in c["citations"]}
    if len(direct) > q.limit or not direct <= set().union(*final):
        raise ValueError("citation outside candidate pool")
    citations = {c["id"]: c for c in result["citations"]}
    valid = all(pid in citations and pid in cards
                and cards[pid]["revision"] == citations[pid]["revision"]
                and cards[pid]["summary"] == claim["text"]
                for claim in result["claims"] for pid in claim["citations"])
    expected = set(case["gold"] if public else case["expected"])

    def name(pid):
        c = cards[pid]
        return retrieval.key(c) if public else c["source"] + ":" + pid.split(".")[-1]

    actual = set(map(name, direct))
    lexical = [t.get("retrieved_by", {}).get("bm25", []) for t in traces]
    expansion = [t.get("expansion", {}) for t in traces]
    def keys(rows):
        return [list(map(name, row)) for row in rows]
    return dict(case=case["id"] if public else case["case"], status=result["status"],
                ok=valid and actual == expected and result["status"] == case.get("status", "answered"),
                wrong=not valid or not actual <= expected, direct=sorted(actual), ms=ms,
                citation_count=len(result["citations"]),
                lexical=keys(lexical), final=keys(final),
                lexical_full=bool(expected) and expected <= set(map(name, set().union(*lexical))),
                final_full=bool(expected) and expected <= set(map(name, set().union(*final))),
                stages=[e.get("prescreen") for e in expansion],
                plans=[(t.get("entities", []), t.get("intent"), t.get("steps")) for t in traces])


def summarize(rows):
    times = sorted(r["ms"] for r in rows)
    return dict(n=len(rows), **{key: sum(row[key] for row in rows)
                               for key in ("lexical_full", "final_full", "ok", "wrong")},
                triggered=sum(any(r["stages"]) for r in rows),
                protected=sum(any(s and s.get("protected") for s in r["stages"]) for r in rows),
                p50_ms=times[ceil(.50*len(rows))-1], p95_ms=times[ceil(.95*len(rows))-1])


def compare(left, right):
    if not left or len({row["case"] for row in left}) != len(left):
        raise ValueError("empty or repeated cases")
    delta = Counter(gained=0, lost=0, new_wrong=0, changed=0)
    for a, b in zip(left, right, strict=True):
        if a["case"] != b["case"] or a["plans"] != b["plans"]:
            raise ValueError("case or plan drift")
        if any(x != y[:len(x)] for x, y in zip(a["lexical"], b["lexical"], strict=True)):
            raise ValueError("lexical prefix drift")
        delta["gained"] += int(b["ok"] and not a["ok"])
        delta["lost"] += int(a["ok"] and not b["ok"])
        delta["new_wrong"] += int(b["wrong"] and not a["wrong"])
        delta["changed"] += int(a["direct"] != b["direct"] or a["status"] != b["status"])
    return dict(control=summarize(left), wide=summarize(right), delta=delta)


def run(source, folder):
    folder.mkdir(exist_ok=False)
    cases = list(sag2_paired.cases())
    public = retrieval.frozen()
    variants = Path(__file__).with_name("sag2_paraphrases.json").read_text("utf8")
    if hashlib.sha256(variants.encode()).hexdigest() != (
        "f9266833b4ffecabd6e971cf3de30c08454aeda180e9e4e427268877affd08ba"
    ):
        raise ValueError("paraphrase drift")
    variants = json.loads(variants)
    paraphrases = [dict(c, question=variants[c["case"]]) for c in cases if c["case"] in variants]
    if len(paraphrases) != 12 or set(variants.values()) & {c["question"] for c in cases}:
        raise ValueError("invalid paraphrase controls")
    if (len(cases), len(public)) != (63, 100):
        raise ValueError("unexpected frozen cohort")
    output = {"scope": "development only", "hashes": {}, "arms": {}, "blocking": []}
    for path in ("benchmarks/bridge-hard.json", "benchmarks/textbook-hard.json",
                 "benchmarks/sag2_paraphrases.json", "benchmarks/retrieval100.jsonl", "benchmarks/sag2_pool.py",
                 "app/recall.py", "app/sag2.py", "app/chain.py", "app/retrieval.py"):
        output["hashes"][path] = sha(store.ROOT / path)
    output["hashes"]["snapshot"] = sha(source)
    with tempfile.TemporaryDirectory() as tmp:
        copy = Path(tmp) / "data.sqlite3"
        shutil.copyfile(source, copy)
        if sha(copy) != output["hashes"]["snapshot"]:
            raise ValueError("copy drift")
        with patch.dict(os.environ, ECG_DB=str(copy)):
            with store.database() as db:
                revisions, catalogue, cards, _ = store.snapshot(db)
                fts = db.execute("SELECT count(*) FROM lex").fetchone()[0]
            output["counts"] = dict(revisions=len(revisions), entities=len(catalogue),
                                    cards=len(cards), fts=fts)
            published = {c["source"] + ":" + pid.split(".")[-1] for pid, c in cards.items()}
            if any(set(case["expected"]) - published for case in cases):
                raise ValueError("gold outside snapshot")
            for k in (4, 16):
                label = f"rag{k}"
                rows = [predict(c, cards, "rag", k, False, False) for c in cases]
                output["arms"][label] = summarize(rows)
                save(folder, label, rows)
                for lookup in (False, True):
                    label = f"sag2-{k}-lookup-{int(lookup)}"
                    paired(folder, output, label, cases, cards, k, lookup)
                    paired(folder, output, f"phrases-{k}-lookup-{int(lookup)}",
                           paraphrases, cards, k, lookup)
    with retrieval.frozen_database() as (_, cards):
        paired(folder, output, "retrieval100", public, cards, 4, False, public=True)
    if sha(source) != output["hashes"]["snapshot"]:
        raise ValueError("source changed during replay")
    if any(p.get("attempts") for p in gateway.transport.report()["providers"].values()):
        raise RuntimeError("unexpected gateway use")
    output["calls"] = 0
    return output


def save(folder, name, rows):
    with (folder / (name + ".jsonl")).open("x", encoding="utf8") as out:
        for row in rows:
            out.write(json.dumps(row, ensure_ascii=False) + "\n")


def paired(folder, output, name, cases, cards, k, lookup, public=False):
    arms = {False: [], True: []}
    for i, case in enumerate(cases):
        for wide in ((False, True) if i % 2 else (True, False)):
            arms[wide].append(predict(case, cards, "sag2", k, lookup, wide, public))
    for flag in arms:
        save(folder, name + ("-wide" if flag else "-control"), arms[flag])
    report = compare(arms[False], arms[True])
    output["arms"][name] = report
    if report["delta"]["lost"] or report["delta"]["new_wrong"]:
        output["blocking"].append(name)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--snapshot", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True, help="New local directory for traces")
    args = parser.parse_args()
    for key in list(os.environ):
        if key.startswith("HEARTQA_") or key.endswith("_API_KEY") or key == "NEO4J_URI":
            os.environ.pop(key)

    def offline(event, args):
        if event == "socket.connect":
            raise PermissionError("no network in pool ablation")

    sys.addaudithook(offline)
    output = run(args.snapshot, args.output)
    report = json.dumps(output, indent=2, ensure_ascii=False)
    (args.output / "summary.json").write_text(report, encoding="utf8")
    print(report)
    if output["blocking"]:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
