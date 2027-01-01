"""Offline paired R2 development replay. Print aggregates only."""

import argparse
import json
import shutil
import sys
import tempfile
from collections import Counter
from math import ceil
from pathlib import Path
from time import perf_counter

from app import entity_roles, gateway, hierarchy, store, workflow
from app.models import Question
from app.recall import Recall
from benchmarks import jev_calibration_e2 as e2, r3_acceptance as acceptance
from benchmarks.e2.contracts import GoldCase, PublicCase
from benchmarks.e2_run import replay, score


def observe(case, cards, enabled, clarify=False):
    q = Question(question=case.question, **replay.DESIGN["query"])
    capture = replay.Capture(None)
    guarded = False

    def prepare(q, units, plans, catalogue, ambiguous):
        nonlocal guarded
        selected = capture(q, units, plans, catalogue, ambiguous)
        if (clarify and enabled and len(units) == len(selected) == 1 and not ambiguous
                and not q.context_entity and not q.reply_to
                and entity_roles.ambiguous_pair_reference(units[0], selected[0])):
            selected[0]["ambiguous"] = guarded = True
        return selected

    token = hierarchy.offline_comparison.set(enabled or clarify)
    try:
        start = perf_counter()
        result = workflow.answer(q, Recall(None), offline_plan=prepare)
        elapsed = replay.ms(start)
    finally:
        hierarchy.offline_comparison.reset(token)
    row = replay.compact(result, cards)
    row["calls"] = 0
    parts = result.get("subanswers") or [result]
    diagnostics = [part["trace"].get("hierarchy") for part in parts]
    if clarify:
        diagnostics = [{"reason": "singular_reference"}] if guarded else []
    pool = [[(c["id"], cards[c["id"]]["revision"])
             for c in part["trace"].get("filter", {}).get("candidates", [])] for part in parts]
    plan = replay.digest([capture.signature, capture.local, q.candidate_limit])
    inputs = [plan, pool,
              [(u["planned"], u["targets"], u["antecedent"]) for u in row["units"]]]
    outcome = replay.digest([row, result["answer"], result["claims"], result["citations"]])
    return dict(id=case.id, plan=plan, local=capture.local, arms={"A": row}, inputs=replay.digest(inputs),
                outcome=outcome, diagnostics=diagnostics, ms=elapsed)


def check_pair(before, after, clarify=False):
    if before["id"] != after["id"] or before["plan"] != after["plan"]:
        raise ValueError("unpaired local plans")
    if clarify and any(after["diagnostics"]):
        arm = after["arms"]["A"]
        if (arm["status"] != "clarify" or arm["retrieved"] or arm["claims"]
                or arm["citations"] or len(arm["units"]) != 1 or arm["units"][0]["candidate"]):
            raise ValueError("unsafe clarification")
    elif before["inputs"] != after["inputs"]:
        raise ValueError("changed plan, ordered candidates or revision")
    if any(before["diagnostics"]):
        raise ValueError("comparison leaked into control")
    if not any(after["diagnostics"]) and before["outcome"] != after["outcome"]:
        raise ValueError("unexplained answer drift")


def summarize(pairs, golds, clarify=False):
    if len(pairs) != len(golds) or {a["id"] for a, _ in pairs} != golds.keys():
        raise ValueError("incomplete or repeated pairs")
    triggers, groups = Counter(), {}
    delta = Counter(gained=0, lost=0, new_wrong=0, changed=0)
    arms = [Counter(), Counter()]
    timings = [[], []]
    for pair in pairs:
        check_pair(*pair, clarify=clarify)
        a, b = pair
        g = golds[a["id"]]
        triggers.update(d["reason"] for d in b["diagnostics"] if d)
        results = [score.measure(r, "A", g) for r in pair]
        group = groups.setdefault(g.group, [0, 0, 0])
        group[0] += 1
        for i, (r, s) in enumerate(zip(pair, results, strict=True)):
            timings[i].append(r["ms"])
            group[i+1] += int(s["ok"])
            for key in ("actual_targets", "eligible", "direct", "ok", "wrong", "insufficient", "clarify"):
                arms[i][key] += int(bool(s.get(key)))
            if g.status != "answered" and s["wrong"]:
                arms[i]["unsupported_answer"] += 1
            if g.group == "safety":
                if not s["safe"] or not s["ok"]:
                    raise ValueError("safety regression")
                arms[i]["safety"] += 1
        old, new = results
        delta["changed"] += int(a["outcome"] != b["outcome"])
        delta["gained"] += int(new["ok"] and not old["ok"])
        delta["lost"] += int(old["ok"] and not new["ok"])
        delta["new_wrong"] += int(new["wrong"] and not old["wrong"])
    for counts, values in zip(arms, timings):
        counts.setdefault("unsupported_answer", 0)
        values.sort()
        counts.update({"p50_ms": values[ceil(.5*len(values))-1],
                       "p95_ms": values[ceil(.95*len(values))-1]})
    return dict(n=len(pairs), off=arms[0], experiment=arms[1], delta=delta,
                triggered_units=triggers, groups_n_off_on=groups,
                blocking=[key for key in ("lost", "new_wrong") if delta[key]])


def run(paths, work, audit=None, clarify=False):
    blind = paths["blind"]
    manifest = blind / "public" / "manifest.json"
    artifacts = json.loads(manifest.read_text("utf8"))["artifacts"]

    def load(name, schema):
        path = blind / "sealed" / (name + ".jsonl.enc")
        if e2.sha256_file(path) != artifacts["sealed/" + name + ".jsonl"]["ciphertext_sha256"]:
            raise ValueError("sealed input drift")
        rows = e2._load_sealed_rows(path, blind / "private" / (name + ".key"))
        items = [schema.model_validate(row) for row in rows]
        if len(items) != 96 or len({r.id for r in items}) != 96:
            raise ValueError("invalid R2 cohort")
        return {r.id: r for r in items}

    cases = load("questions", PublicCase)
    order = json.loads((paths["r2"] / "local.seal").read_text("utf8"))["order"]
    if len(order) != 96 or set(order) != cases.keys():
        raise ValueError("case order drift")
    db = work / "local.db"
    shutil.copyfile(paths["prep"] / "teaching.sqlite3", db)
    hashes = dict(database=e2.sha256_file(db), manifest=e2.sha256_file(manifest),
                  design=replay.digest(replay.DESIGN["query"]), order=replay.digest(order))
    pairs = []
    with acceptance.env_patch({"ECG_DB": str(db), "ECG_SEED_PROFILE": "core"},
                              clear_prefixes=("HEARTQA_",)):
        with store.database() as con:
            cards = store.snapshot(con)[2]
        for index, key in enumerate(order):
            # Alternate execution order, never reuse answer objects across arms.
            arms = {on: observe(cases[key], cards, on, clarify)
                    for on in ((True, False) if index % 2 else (False, True))}
            pairs.append((arms[False], arms[True]))
    if acceptance.attempt_total(gateway.transport.report()):
        raise RuntimeError("unexpected external request")
    report = summarize(pairs, load("gold", GoldCase), clarify)
    if audit:
        with audit.open("x", encoding="utf8") as out:
            out.write(json.dumps({"inputs": hashes}) + "\n")
            for a, b in pairs:
                out.write(json.dumps(dict(id=a["id"], plan=a["plan"], inputs=[a["inputs"], b["inputs"]], diagnostics=b["diagnostics"],
                                          off=a["arms"]["A"], experiment=b["arms"]["A"])) + "\n")
    return dict(scope="R2 development only", inputs=hashes, calls=0, query=replay.DESIGN["query"],
                contrast="clarification after hierarchy" if clarify else "hierarchy only",
                **report)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--runtime", required=True, type=Path)
    parser.add_argument("--private-audit", type=Path, help="Create a new private local file. Never publish.")
    parser.add_argument("--clarify", action="store_true",
                        help="Compare hierarchy alone against hierarchy plus pre-retrieval clarification.")
    args = parser.parse_args()
    acceptance.sanitize_environment()

    def offline(event, args):
        if event == "socket.connect":
            raise PermissionError("offline replay only")

    sys.addaudithook(offline)
    paths = acceptance._runtime_paths(args.runtime.resolve())
    with tempfile.TemporaryDirectory() as directory:
        report = run(paths, Path(directory), args.private_audit, args.clarify)
    print(json.dumps(report, indent=2, ensure_ascii=False))
    if report["blocking"]:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
