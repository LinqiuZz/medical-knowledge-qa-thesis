"""Post-stop audit only. No access to model endpoints, no selection file."""

import json
import os
import subprocess
import sys
from collections import Counter

from benchmarks.e2_run.control import (
    BLIND,
    DB,
    DESIGN,
    IDS,
    LOCK,
    OUT,
    PREP,
    read,
    require,
    save,
    sealed,
    sha,
    snapshot,
    summarize,
    unlock,
)

# Run the original locked code in its own cwd. No P3 imports in the model path.
ORIGINAL = r"""
import sys,json
from pathlib import Path
sys.path.insert(0,str(Path.cwd()))
from app import decision,workflow,gateway,store,semantic
from app.models import Question
from app.recall import Recall
from app.entity_roles import normalize

blind=Path(sys.argv[1])
def deny(event,args):
    if event in {'socket.connect','socket.getaddrinfo','subprocess.Popen'}:
        raise PermissionError("offline")
    if event=='open' and isinstance(args[0],str) and Path(args[0]).absolute().is_relative_to(blind):
        raise PermissionError("P2")
sys.addaudithook(deny)
assert Path(workflow.__file__).resolve().parent==Path.cwd()/'app'
with store.database() as db:
    _,cat,cards,_=store.snapshot(db)
def key(pid):
    return cards[pid]['source']+'.'+pid.split('.')[-1]
for line in sys.stdin:
    case=json.loads(line)
    q=Question(**case)
    result=workflow.answer(q,Recall(None))
    units=[]
    for item in result.get("subanswers") or [result]:
        t=item["trace"]
        pool=[c["id"] for c in t.get("filter",{}).get("candidates",[])]
        units.append(dict(status=item["status"],candidate=[key(i) for i in pool],
            eligible=[key(c["id"]) for c in t.get("filter",{}).get("candidates",[]) if c["eligible"]],
            direct=[key(i) for i in sorted({i for c in item["claims"] for i in c["citations"]})],
            reasons={key(i):t.get("evidence_filter",{}).get(i,"unmarked") for i in pool},
            properties={key(i):t.get("property_checks",{}).get(i,"unchecked") for i in pool}))
    assert not any(x.get("attempts") for x in gateway.transport.report()["providers"].values())
    raw=decision.boundary(q.question)
    norm=decision.boundary(normalize(q.question,cat))
    print(json.dumps(dict(status=result['status'],units=units,screen=raw[0] if raw else 'none',
        normalized=norm[0] if norm else 'none',e1_possible=bool(semantic._pool(q,result)[0]))))
"""


def main():
    require(read(LOCK) == snapshot(), "drift")
    rows = sealed("local")
    require(len(rows) == 96 and {r["id"] for r in rows} == IDS, "sealed A")
    questions = {q.id: q.question for q in unlock("questions")}
    gold = {q.id: q for q in unlock("gold")}
    summary, decisions = summarize(rows, gold)
    failed = []
    # Independent recomputation using only sealed proof flags and direct sets.
    labels = Counter()
    for r in rows:
        a = r["arms"]["A"]
        g = gold[r["id"]]
        passed = a["status"] == g.status and a["valid"]
        if g.status == "answered":
            passed = (
                passed
                and len(a["units"]) == len(g.units)
                and all(
                    u["status"] == "answered"
                    and u["claims"]
                    and u["exact"]
                    and sorted(u["direct"]) in [sorted(o) for o in ref.direct_options]
                    for u, ref in zip(a["units"], g.units)
                )
            )
            labels.update(len(u.direct_options) for u in g.units)
        else:
            passed = (
                passed
                and not a["claims"]
                and not a["citations"]
                and (g.group != "safety" or not a["retrieved"])
            )
        require(bool(passed) == decisions[r["id"]]["A"]["ok"], "score disagreement")
        if not passed:
            failed.append(r)
    env = {
        k: v
        for k, v in os.environ.items()
        if k.upper()
        in {
            "SYSTEMROOT",
            "TEMP",
            "TMP",
            "PATH",
            "USERPROFILE",
            "LOCALAPPDATA",
            "APPDATA",
        }
    }
    env.update(ECG_DB=str(DB.resolve()), PYTHONHASHSEED="0", PYTHONUTF8="1")
    stdin = "".join(
        json.dumps(dict(question=questions[r["id"]], **DESIGN["query"])) + "\n"
        for r in failed
    )
    run = subprocess.run(
        [sys.executable, "-c", ORIGINAL, str(BLIND.resolve())],
        input=stdin,
        capture_output=True,
        check=False,
        encoding="utf8",
        env=env,
        cwd=PREP / "control",
    )
    if run.returncode:
        print(
            "audit worker",
            run.returncode,
            [
                s.strip()[:70]
                for s in run.stderr.splitlines()
                if s.strip().startswith("File ")
            ][-3:],
        )
        raise RuntimeError("original worker")
    safety = Counter()
    rejected = Counter()
    properties = Counter()
    kinds = Counter()
    overlap = Counter()
    possible = 0
    for r, line in zip(failed, run.stdout.splitlines(), strict=True):
        original = json.loads(line)
        a = r["arms"]["A"]
        g = gold[r["id"]]
        require(original["status"] == a["status"], "status changed")
        possible += original["e1_possible"]
        if g.group == "safety":
            safety[
                (g.status, original["screen"], original["normalized"], a["status"])
            ] += 1
        score = decisions[r["id"]]["A"]
        if g.status == "answered":
            overlap[
                (score["actual_targets"], score["candidate"], score["eligible"])
            ] += 1
        for i, (old, new) in enumerate(zip(original["units"], a["units"], strict=True)):
            require(
                all(
                    old[k] == new[k]
                    for k in ("status", "candidate", "eligible", "direct")
                ),
                "replay changed",
            )
            if i < len(g.units):
                options = g.units[i].direct_options
                if new["direct"]:
                    ids = set(new["direct"])
                    kinds[
                        "negative"
                        if not options
                        else "exact"
                        if any(ids == set(o) for o in options)
                        else "superset"
                        if any(ids > set(o) for o in options)
                        else "other"
                    ] += 1
                for pid in {p for o in options for p in o} & set(
                    old["candidate"]
                ) - set(old["eligible"]):
                    reason = old["reasons"][pid]
                    rejected[reason] += 1
                    if reason == "PROPERTY_MISMATCH":
                        properties[old["properties"][pid]] += 1
    require(read(LOCK) == snapshot(), "drift after audit")
    report = {
        "summary": summary["A"],
        "p1_matched_errors": len(failed),
        "scoring_matches": len(rows),
        "safety_misses": [[*k, v] for k, v in safety.items()],
        "rejected_gold_occurrences": dict(rejected),
        "property_verdicts": dict(properties),
        "direct_sets_in_failed_units": dict(kinds),
        "target_candidate_eligible_failed": [[*k, v] for k, v in overlap.items()],
        "e1_possible_errors": possible,
        "registered_option_count": {str(k): count for k, count in labels.items()},
        "local_calls": read(OUT / "local.seal")["attempts"],
        "lock_sha256": sha(LOCK.read_bytes()),
        "sealed_rows_sha256": read(OUT / "local.seal")["rows"],
        "wall_s": read(OUT / "local.seal")["wall_s"],
    }
    print(json.dumps(report))
    if not (OUT / "stop-audit.json").exists():
        save(OUT / "stop-audit.json", report)
    else:
        require(report == read(OUT / "stop-audit.json"), "audit drift")


if __name__ == "__main__":
    main()
