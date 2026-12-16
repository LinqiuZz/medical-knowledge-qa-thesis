"""Reproduce offline tests in a fresh database, with separate unit-level scoring."""

import argparse
import csv
import hashlib
import json
import os
import uuid
from contextlib import contextmanager
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from app import store

from .retrieval import ROOT, evaluate, frozen
from .strategies import Trial

BASE = ROOT / "benchmarks"


def read(path):
    return json.loads(path.read_text("utf8"))


def save(path, obj):
    path.write_text(
        json.dumps(obj, ensure_ascii=False, indent=2) + "\n", encoding="utf8"
    )


def table(path, header, rows):
    with path.open("w", encoding="utf-8-sig", newline="") as f:
        writer = csv.writer(f, lineterminator="\n")
        writer.writerow(header.split())
        writer.writerows(rows)


def inputs():
    original = frozen()
    for line in (BASE / "optimization.sha256").read_text().splitlines():
        digest, name = line.split()
        if (
            hashlib.sha256((BASE / name).read_text("utf8").encode()).hexdigest()
            != digest
        ):
            raise ValueError(f"Frozen input changed: {name}")
    independent = [
        json.loads(s) for s in (BASE / "roles100.jsonl").read_text("utf8").splitlines()
    ]
    return original, independent


@contextmanager
def seed():
    with (
        TemporaryDirectory() as tmp,
        patch.dict(
            os.environ, ECG_DB=str(Path(tmp) / "frozen.db"), ECG_SEED_PROFILE="full"
        ),
    ):
        with patch.object(store, "uuid") as ids:
            ids.uuid4.side_effect = (uuid.UUID(int=i) for i in range(1, 10))
            store.init()
        with store.database() as db:
            articles, _, cards, _ = store.snapshot(db)
        yield articles, cards


def ratio(num, den):
    return {"count": num, "total": den, "rate": round(num / den, 4) if den else None}


def units(rows, labels):
    targets = hits = correct = claims = wrong = complete = total = expected = 0
    paths = linked = answered = false_clarify = 0
    for r in rows:
        gold = labels[r["id"]]
        if not gold:
            continue
        answered += 1
        actual = r["units"]
        false_clarify += any(u["status"] == "clarify" for u in actual)
        chain = True
        unit_ok = []
        for i in range(max(len(gold), len(actual))):
            g = gold[i] if i < len(gold) else {}
            u = actual[i] if i < len(actual) else {}
            want = set(g.get("gold", []))
            got = set(u.get("direct", []))
            total += 1
            expected += len(want)
            hits += len(want & set(u.get("eligible", [])))
            targets += bool(g) and set(g["targets"]) == set(u.get("targets", []))
            correct += len(want & got)
            claims += len(got)
            wrong += bool(got - want)
            ok = bool(want) and got == want and u.get("status") == "answered"
            unit_ok.append(ok)
            complete += ok
            parent = g.get("depends_on")
            if parent:
                chain &= u.get("depends_on") == parent and bool(
                    set(u.get("context", [])) & set(gold[parent - 1]["gold"])
                )
        r["units_ok"] = all(unit_ok)
        if any(x["depends_on"] for x in gold):
            paths += 1
            linked += chain and all(unit_ok)
            r["path_ok"] = chain and all(unit_ok)
    return {
        "target_exact": ratio(targets, total),
        "evidence_recall": ratio(hits, expected),
        "complete": ratio(complete, total),
        "citation_precision": ratio(correct, claims),
        "wrong_citation": ratio(wrong, total),
        "path_complete": ratio(linked, paths),
        "false_clarify": ratio(false_clarify, answered),
        "strict_whole": ratio(
            sum(r["ok"] and r.get("units_ok", True) for r in rows), len(rows)
        ),
    }


def index(rows):
    return {r["id"]: r for r in rows}


def compare(out, diagnosis, baseline, report):
    def load_csv(name):
        with (diagnosis / name).open(encoding="utf-8-sig", newline="") as f:
            return list(csv.DictReader(f))

    a = index(baseline["rows"])
    c = index(report["rows"])
    b = {r["题号"]: r for r in load_csv("paired.csv")}
    if set(a) != set(b) or set(a) != set(c):
        raise ValueError("Paired IDs differ")
    rows = []
    for k, r in a.items():
        if (b[k]["原版通过"] == "True") != r["ok"] or b[k]["原版引用"].split() != r[
            "direct"
        ]:
            raise ValueError(k)
        rows.append(
            [
                k,
                r["ok"],
                b[k]["本地通过"] == "True",
                c[k]["ok"],
                r["status"],
                b[k]["本地状态"],
                c[k]["status"],
                " ".join(r["direct"]),
                b[k]["本地引用"],
                " ".join(c[k]["direct"]),
                " ".join(r["gold"]),
            ]
        )
    header = "id main_ok attachment_ok fixed_ok main_status attachment_status fixed_status main_direct attachment_direct fixed_direct gold"
    table(out / "paired.csv", header, rows)
    table(out / "regression-11.csv", header, [r for r in rows if r[1] and not r[2]])
    losses = []
    for row in load_csv("evidence-loss.csv"):
        k, pid = row["题号"], row["证据"]
        if pid not in set(a[k]["candidate"]) - set(a[k]["eligible"]):
            raise ValueError(k)
        stage = next(
            (s for s in ("direct", "eligible", "candidate") if pid in c[k][s]), "absent"
        )
        losses.append(
            [
                k,
                pid,
                row["最远阶段淘汰原因"],
                row["本地最新阶段"],
                stage,
                " ".join(
                    str(i) for i, u in enumerate(c[k]["units"], 1) if pid in u["direct"]
                ),
            ]
        )
    if len(losses) != 37:
        raise ValueError("Loss count mismatch")
    table(
        out / "evidence-loss-before-after.csv",
        "id evidence main_reason attachment_stage fixed_stage cited_by_unit",
        losses,
    )


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--diagnosis", type=Path)
    parser.add_argument(
        "--baseline", type=Path, default=BASE / "results/retrieval100/bm25.json"
    )
    parser.add_argument("--out", type=Path, default=ROOT / "runtime/optimization")
    args = parser.parse_args()
    out = args.out
    out.mkdir(parents=True, exist_ok=True)
    original, independent = inputs()
    baseline = read(args.baseline)
    recorded = read(BASE / "results/retrieval100/bm25.json")
    for a, b in zip(baseline["rows"], recorded["rows"], strict=True):
        if any(a[k] != b[k] for k in b if k != "ms"):
            raise ValueError(a["id"])
    save(out / "baseline.json", baseline)
    failures = []
    with seed() as (_, cards):
        for name, suite, cases in [
            ("optimized", "retrieval100", original),
            ("independent", "roles100", independent),
        ]:
            report = evaluate(cases, cards, Trial("bm25"), None)
            report["subquestions"] = units(
                report["rows"], read(BASE / (suite + ".units.json"))
            )
            save(out / (name + ".json"), report)
            print(name, report["overall"], report["subquestions"])
            if name == "optimized" and args.diagnosis:
                compare(out, args.diagnosis, baseline, report)
            for r in report["rows"]:
                if r["ok"] and r.get("units_ok", True) and r.get("path_ok", True):
                    continue
                reasons = [
                    k
                    for k in ("candidate", "eligible", "direct")
                    if set(r["gold"]) - set(r[k])
                ]
                failures.append(
                    [
                        suite,
                        r["id"],
                        r["status"],
                        " ".join(r["gold"]),
                        " ".join(r["direct"]),
                        reasons[0] if reasons else "extra_or_alignment",
                        r["wrong"],
                    ]
                )
    table(
        out / "failure-analysis.csv",
        "suite id status expected cited first_loss wrong_citation",
        failures,
    )


if __name__ == "__main__":
    main()
