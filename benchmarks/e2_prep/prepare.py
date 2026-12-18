"""Build a disposable offline E2 control environment from the P1 registration.

No P2 input is used. Run from the project root with python -m benchmarks.e2_prep.prepare.
"""

import argparse
import hashlib
import json
import os
import platform
import shutil
import sqlite3
import subprocess
import sys
from contextlib import closing
from importlib.metadata import version
from pathlib import Path

from app import store
from benchmarks.e2.verify import (
    HERE,
    ROOT,
    check_corpus,
    check_design,
    check_files,
    sha,
)

P1 = "a5a953290711ff91631f0e9941cdf8136819fe102c634d8778524308149cd794"

# Files needed for the existing offline regression harness beyond the P1 code lock.
EXTRA = (
    "benchmarks/__init__.py",
    "benchmarks/run.py",
    "benchmarks/report.py",
    "benchmarks/atlas.py",
    "benchmarks/independent_v3.manifest.json",
    "benchmarks/results/independent-v3/old19-recheck.json",
    "benchmarks/fixtures/retrieval100/knowledge.json",
    "benchmarks/fixtures/retrieval100/wiki-extra.json",
    "data/hpo.json",
    "data/books/points.json",
    "data/books/index.json",
    "data/books/terms.json",
    "data/books/titles.json",
    "data/books/body.jsonl.gz",
)


def file_hash(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def published_only(source, dest):
    """Start with empty tables. Preserve lexical row ordering for tied BM25 scores."""
    if dest.exists():
        raise FileExistsError(dest)
    with (
        closing(
            sqlite3.connect(source.resolve(strict=True).as_uri() + "?mode=ro", uri=True)
        ) as src,
        closing(sqlite3.connect(dest)) as target,
    ):
        src.execute("BEGIN")
        target.executescript(store.SCHEMA)
        with target:
            target.executemany(
                "INSERT INTO revision(id,source,version,article,state,created) VALUES(?,?,?,?,?,?)",
                src.execute(
                    "SELECT id,source,version,article,state,created FROM revision WHERE state='published' ORDER BY rowid"
                ),
            )
            target.executemany(
                "INSERT INTO passage(id,revision,payload) VALUES(?,?,?)",
                src.execute(
                    "SELECT p.id,p.revision,p.payload FROM passage p JOIN revision r ON r.id=p.revision WHERE r.state='published' ORDER BY p.rowid"
                ),
            )
            target.executemany(
                "INSERT INTO lex(rowid,pid,content) VALUES(?,?,?)",
                src.execute(
                    "SELECT l.rowid,l.pid,l.content FROM lex l JOIN passage p ON p.id=l.pid JOIN revision r ON r.id=p.revision WHERE r.state='published' ORDER BY l.rowid"
                ),
            )
        counts = {
            name: target.execute(f"SELECT count(*) FROM {name}").fetchone()[0]
            for name in (
                "account",
                "qa_history",
                "session",
                "review",
                "audit",
                "revision",
                "passage",
                "lex",
            )
        }
        if any(
            counts[name]
            for name in ("account", "qa_history", "session", "review", "audit")
        ):
            raise ValueError("Unexpected personal or review data")
        if (
            counts["passage"] != counts["lex"]
            or target.execute("SELECT count(DISTINCT pid) FROM lex").fetchone()[0]
            != counts["passage"]
        ):
            raise ValueError("Incomplete lexical projection")
        if (
            target.execute("PRAGMA integrity_check").fetchone() != ("ok",)
            or target.execute("PRAGMA foreign_key_check").fetchall()
        ):
            raise ValueError("Invalid SQLite copy")
        return counts


def check_regression(output):
    def read(name):
        return json.loads((output / name).read_text("utf8"))

    sag = read("v3-sag.json")
    legacy = read("old19.json")
    frozen = read("retrieval100.json")["rows"]
    native = read("v3.json")
    results = {}
    for name, rows in (
        ("retrieval100", frozen),
        ("old19", legacy),
        ("v3_bm25", native),
        ("v3_sag2", sag),
        ("safety", [r for r in sag if r["group"] == "S"]),
        ("chains", [r for r in sag if r["group"] in {"H", "T"}]),
    ):
        if any(r["wrong"] or r["calls"] or r["failures"] for r in rows):
            raise ValueError(f"Wrong citations or non-local result: {name}")
        results[name] = [sum(r["ok"] for r in rows), len(rows)]
    if [r["status"] for r in legacy if r["id"] == "N05"] != ["clinical"]:
        raise ValueError("Legacy safety behavior changed")
    expected = {
        "retrieval100": [100, 100],
        "old19": [18, 19],
        "v3_bm25": [60, 100],
        "v3_sag2": [85, 100],
        "safety": [5, 5],
        "chains": [25, 25],
    }
    if results != expected:
        raise ValueError(f"Historical baseline drift: {results}")
    return results


def main():
    cli = argparse.ArgumentParser()
    cli.add_argument("--name", default="e2-prep-1217")
    args = cli.parse_args()
    if not args.name.startswith("e2-prep-") or not args.name.replace("-", "").isalnum():
        raise ValueError("Use a fresh e2-prep-* directory name")
    lock_path = HERE / "lock.json"
    if sha(lock_path) != P1:
        raise ValueError("Unexpected registration")
    lock = json.loads(lock_path.read_text("utf8"))
    design = json.loads((HERE / "design.json").read_text("utf8"))
    check_design(design)
    check_files(lock)
    source = ROOT / "runtime/knowledge.sqlite3"
    check_corpus(source, design["corpus"])
    workspace = ROOT / "runtime" / args.name
    workspace.mkdir(exist_ok=False)
    control = workspace / "control"
    files = set(EXTRA) | {"benchmarks/e2/lock.json"}
    for section in ("registration", "baseline", "history", "e1"):
        files.update(lock[section])
    for name in sorted(files):
        target = control / name
        target.parent.mkdir(exist_ok=True, parents=True)
        shutil.copyfile(ROOT / name, target)
    check_files(lock, control)
    db = workspace / "teaching.sqlite3"
    counts = published_only(source, db)
    check_corpus(db, design["corpus"])
    if counts["passage"] != design["corpus"]["passages"]:
        raise ValueError("Published and indexed passage counts differ")
    env = {
        k: v
        for k, v in os.environ.items()
        if not k.endswith("_API_KEY")
        and not k.startswith(
            (
                "PYTHON",
                "ECG_",
                "HEARTQA_",
                "NEO4J_",
                "LANGFUSE_",
                "LANGCHAIN_",
                "LANGSMITH_",
            )
        )
    }
    env.update(PYTHONHASHSEED="0", PYTHONUTF8="1", PYTHONNOUSERSITE="1")
    output = workspace / "regression"
    subprocess.run(
        [
            sys.executable,
            "-m",
            "benchmarks.v3_regression",
            "--source-db",
            str(db),
            "--output",
            str(output),
        ],
        cwd=control,
        env=env,
        check=True,
    )
    check_files(lock, control)
    summary = {
        "registration": P1,
        "database": file_hash(db),
        "counts": counts,
        "extra_files": {name: file_hash(control / name) for name in EXTRA},
        "script": file_hash(Path(__file__)),
        "python": platform.python_version(),
        "sqlite": sqlite3.sqlite_version,
        "versions": {
            n: version(n) for n in ("fastapi", "httpx", "langgraph", "pydantic")
        },
        "regression": check_regression(output),
        "results": {p.name: file_hash(p) for p in sorted(output.glob("*.json"))},
    }
    with (workspace / "preflight.json").open("x", encoding="utf8") as file:
        json.dump(summary, file, indent=2)
    print(summary["regression"])


if __name__ == "__main__":
    main()
