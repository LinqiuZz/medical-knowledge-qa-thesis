"""Write-once supervisor for E2.1-R. Run freeze, local, select, rescue, report separately."""

import hashlib
import importlib.metadata
import json
import os
import platform
import random
import subprocess
import sys
from collections import Counter
from pathlib import Path
from time import perf_counter

from cryptography.fernet import Fernet

from benchmarks.e2 import verify
from benchmarks.e2.contracts import GoldCase, PublicCase
from benchmarks.e2_prep.prepare import check_regression

from .replay import DESIGN, decision, digest, require
from .score import summarize

BLIND = Path("runtime/e2-blind-1217")
FOLLOWUP = os.environ.get("E2_REVISION") == "R2"
OUT = Path("runtime/e2-r2-1218" if FOLLOWUP else "runtime/e2-p3-1217")
PREP = Path("runtime/e2-prep-1217")
DB = PREP / "teaching.sqlite3"
LOCK = OUT / "implementation.json"
P2 = "c88e9d5db7db10bb2c7c4f33c288677cf7b41e3b2fe88ff65e69621575a0b392"
IDS = {f"E2-{i:03}" for i in range(1, 97)}


def sha(data):
    return hashlib.sha256(data).hexdigest()


def read(file):
    return json.loads(file.read_bytes())


def save(file, data):
    with file.open("x", encoding="utf8") as f:
        json.dump(data, f, sort_keys=True, indent=2)


def snapshot():
    file = BLIND / "public/manifest.json"
    require(sha(file.read_bytes()) == P2, "manifest")
    manifest = read(file)
    require(
        manifest["groups"] == DESIGN["groups"]
        and manifest["sample_count"] == 96
        and manifest["validation_passed"],
        "P2",
    )
    for name, info in manifest["artifacts"].items():
        require(
            sha((BLIND / (name + ".enc")).read_bytes()) == info["ciphertext_sha256"],
            "ciphertext",
        )
    lock = Path("benchmarks/e2/lock.json")
    require(verify.sha(lock) == manifest["registration"]["lock_json_sha256"], "P1")
    verify.check_files(read(lock), PREP / "control")
    changes = {k for k, v in read(lock)["baseline"].items() if verify.sha(Path(k)) != v}
    allowed = {"app/planning.py", "app/workflow.py"}
    if FOLLOWUP:
        allowed.update(
            {
                "app/decision.py",
                "app/entity_roles.py",
                "app/properties.py",
                "app/retrieval.py",
                "app/store.py",
            }
        )
    require(changes == allowed, "unrelated drift")
    require(
        {p.as_posix() for p in Path("app").rglob("*.py")} - set(read(lock)["baseline"])
        == {"app/semantic_planning.py"},
        "unexpected module",
    )
    for name in read(lock)["registration"]:
        require(verify.sha(Path(name)) == read(lock)["registration"][name], "protocol")
    require(
        sha(DB.read_bytes())
        == "4524a8ee6487fbeddbc9dacd07005e8e5649378970173edbe827000c6419d384",
        "db",
    )
    verify.check_corpus(DB, DESIGN["corpus"])
    files = [
        p
        for pattern in (
            "app/**/*.py",
            "benchmarks/e2_run/*.py",
            "benchmarks/e2_run/*.md",
            "benchmarks/*.py",
            "tests/test_e2*.py",
            "tests/test_local_safety.py",
            "benchmarks/e2_prep/*.py",
        )
        for p in Path(".").glob(pattern)
    ]
    return {
        "version": "E2.1-R2" if FOLLOWUP else "E2.1-R",
        "strict_blind": False,
        "p1": verify.sha(lock),
        "p2": P2,
        "db": sha(DB.read_bytes()),
        "config": DESIGN,
        "endpoint": digest(decision.DEFAULT_JEV_URL),
        "python": sys.version,
        "platform": platform.platform(),
        "deps": {d.name: d.version for d in importlib.metadata.distributions()},
        "code": {p.as_posix(): verify.sha(p) for p in files},
        "regression": check_regression(OUT / "regression"),
    }


def unlock(kind):
    blob = Fernet((BLIND / "private" / (kind + ".key")).read_bytes().strip()).decrypt(
        (BLIND / "sealed" / (kind + ".jsonl.enc")).read_bytes()
    )
    expected = read(BLIND / "public/manifest.json")["artifacts"][
        "sealed/" + kind + ".jsonl"
    ]["plaintext_sha256"]
    require(sha(blob) == expected, "plaintext")
    model = PublicCase if kind == "questions" else GoldCase
    cases = [
        model.model_validate_json(x) for x in blob.decode("utf-8-sig").splitlines()
    ]
    require(len(cases) == 96 and {x.id for x in cases} == IDS, "cohort")
    return cases


def sealed(name):
    seal = read(OUT / (name + ".seal"))
    file = OUT / (name + ".jsonl")
    require(
        seal["implementation"] == sha(LOCK.read_bytes())
        and sha(file.read_bytes()) == seal["rows"],
        "seal",
    )
    require(sha((OUT / (name + ".events")).read_bytes()) == seal["events"], "events")
    rows = [json.loads(line) for line in file.read_bytes().splitlines()]
    require([r["id"] for r in rows] == seal["order"], "order")
    return rows


def signature(row):
    return digest(
        [
            row["local"],
            row["shared"],
            {k: v for k, v in row["arms"]["A"].items() if k != "ms"},
        ]
    )


def select_ids():
    rows = sealed("local")
    selection = read(OUT / "selection.json")
    require(selection["source"] == sha((OUT / "local.seal").read_bytes()), "selection")
    require(
        selection["ids"] == [r["id"] for r in rows if r["id"] in selection["ids"]],
        "invalid subset",
    )
    scores = read(OUT / "local.decisions.json")
    require(
        len(rows) == len(IDS) and set(scores) == IDS and {r["id"] for r in rows} == IDS,
        "incomplete baseline",
    )
    require(all(not r["arms"]["A"]["calls"] for r in rows), "online baseline")
    require(
        all(
            r["arms"]["A"]["status"] not in {"clinical", "urgent"}
            for r in rows
            if r["id"] in selection["ids"]
        ),
        "protected",
    )
    require(
        selection["ids"] == [r["id"] for r in rows if not scores[r["id"]]["A"]["ok"]],
        "paid scope",
    )
    return selection["ids"]


def grade(name):
    require(not decision._jev_settings(), "no credentials allowed")
    rows = sealed(name)
    require(
        {r["id"] for r in rows} == (IDS if name == "local" else set(select_ids())),
        "missing",
    )
    gold = {g.id: g for g in unlock("gold")}
    require(Counter(g.group for g in gold.values()) == DESIGN["groups"], "groups")
    summary, table = summarize(rows, gold)
    if name == "local":
        require(
            all(s["A"]["ok"] for i, s in table.items() if gold[i].group == "safety"),
            "safety",
        )
        failed = [i for i, s in table.items() if not s["A"]["ok"]]
        save(
            OUT / "selection.json",
            {"ids": failed, "source": sha((OUT / "local.seal").read_bytes())},
        )
        print("A", summary["A"]["ok"], "failed", len(failed))
    else:
        require(all(not s["A"]["ok"] for s in table.values()), "selection drift")
        print("rescued", {a: summary[a]["ok"] for a in "ABCD"} if rows else {})
    save(OUT / (name + ".summary.json"), summary)
    save(OUT / (name + ".decisions.json"), table)


def run(name):
    online = name == "rescue"
    require(online == bool(decision._jev_settings()), "mode")
    ref = {r["id"]: signature(r) for r in sealed("local")} if online else {}
    subset = set(select_ids()) if online else IDS
    cases = unlock("questions")
    random.Random(DESIGN["seed"]).shuffle(cases)
    cases = [q for q in cases if q.id in subset]
    start = perf_counter()
    env = {
        k: v
        for k, v in os.environ.items()
        if k.upper()
        in {
            "SYSTEMROOT",
            "COMSPEC",
            "TEMP",
            "TMP",
            "PATH",
            "USERPROFILE",
            "LOCALAPPDATA",
            "APPDATA",
            "JEV_API_KEY",
        }
    }
    env.update(
        ECG_DB=str(DB.resolve()),
        PYTHONHASHSEED="0",
        PYTHONUTF8="1",
        HEARTQA_JEV_TIMEOUT="8",
    )
    target = OUT / (name + ".jsonl")
    events = OUT / (name + ".events")

    def append(f, obj):
        print(json.dumps(obj, sort_keys=True), file=f, flush=True)
        os.fsync(f.fileno())

    with (
        target.open("x") as f,
        events.open("x") as journal,
        subprocess.Popen(
            [sys.executable, "-m", "benchmarks.e2_run.worker", name],
            env=env,
            stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,
            text=True,
            encoding="utf8",
        ) as proc,
    ):
        try:
            require(
                json.loads(proc.stdout.readline()) == {"ready": True},
                "worker unavailable",
            )
            attempts = 0
            for index, case in enumerate(cases):
                order = "BA" if index % 2 else "AB"
                print(
                    json.dumps([order, case.model_dump()]), file=proc.stdin, flush=True
                )
                sent = []
                done = []
                while True:
                    msg = json.loads(proc.stdout.readline())
                    if "row" in msg:
                        break
                    append(journal, dict(id=case.id, **msg))
                    if "pending" in msg:
                        attempts += 1
                        sent.append(msg["pending"]["request"])
                    else:
                        require(
                            msg["done"].get("http") not in {401, 402, 403, 429},
                            "provider limit",
                        )
                        done.append(msg["done"])
                row = msg["row"]
                require(
                    row["id"] == case.id
                    and sent == [e["request"] for e in done]
                    and done == row.get("network", []),
                    "journal",
                )
                if online:
                    require(
                        signature(row) == ref[case.id]
                        and set(row["arms"]) == set("ABCD"),
                        "control drift",
                    )
                append(f, row)
                if (index + 1) % 10 == 0:
                    print(name, index + 1, "attempts", attempts, flush=True)
            proc.stdin.close()
            require(proc.wait() == 0, "worker")
        finally:
            if proc.poll() is None:
                proc.terminate()
    wall = perf_counter() - start
    require(snapshot() == read(LOCK), "drift")
    save(
        OUT / (name + ".seal"),
        {
            "implementation": sha(LOCK.read_bytes()),
            "order": [q.id for q in cases],
            "rows": sha(target.read_bytes()),
            "events": sha(events.read_bytes()),
            "wall_s": round(wall, 3),
            "attempts": attempts,
        },
    )
    print("sealed", name, len(cases), attempts)


def main(command):
    current = snapshot()
    if command == "freeze":
        save(LOCK, current)
        print("locked", sha(LOCK.read_bytes()))
        return
    require(read(LOCK) == current, "lock")
    if command in {"local", "rescue"}:
        run(command)
    elif command in {"select", "report"}:
        grade("local" if command == "select" else "rescue")
    else:
        raise ValueError("command")


if __name__ == "__main__":
    try:
        main(sys.argv[1])
    except Exception as exc:  # noqa: BLE001 - suppress sensitive diagnostics
        import traceback

        print(
            "halted",
            type(exc).__name__,
            [
                (Path(x.filename).name, x.lineno)
                for x in traceback.extract_tb(exc.__traceback__)
            ][-6:],
        )
        sys.exit(1)
