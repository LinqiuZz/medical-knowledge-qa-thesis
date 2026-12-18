"""Verify an existing registration. This command never regenerates the lock."""

import argparse
import hashlib
import json
import os
import sqlite3
from contextlib import closing
from pathlib import Path

from .contracts import GoldCase, PlanningProposal, PublicCase

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]


def sha(path):
    data = path.read_bytes()
    if path.suffix != ".zip":
        data = data.replace(b"\r\n", b"\n")
    return hashlib.sha256(data).hexdigest()


def check_files(lock, root=ROOT):
    for section in ("registration", "baseline", "history", "e1"):
        for name, expected in lock[section].items():
            path = root / name
            if not path.is_file() or sha(path) != expected:
                raise ValueError(f"Changed {section} file: {name}")
    source = {p.relative_to(root).as_posix() for p in (root / "app").rglob("*.py")}
    if source != {p for p in lock["baseline"] if p.startswith("app/")}:
        raise ValueError("Baseline Python module set changed")


def check_design(design):
    if (
        sum(design["groups"].values()) != design["n"]
        or sum(design["safety"].values()) != design["groups"]["safety"]
    ):
        raise ValueError("Mismatched quotas")
    if design["primary"]["denominator"] != design["n"]:
        raise ValueError("Selective denominator")
    for arm, config in design["arms"].items():
        if config != {"planning": arm in ("B", "D"), "evidence": arm in ("C", "D")}:
            raise ValueError(f"Confounded arm {arm}")
    if set(design["arms"]) != set("ABCD"):
        raise ValueError("Missing or additional arm")
    cap = (
        design["planner"]["max_calls_per_item"]
        + 2 * design["evidence"]["max_calls_per_branch"]
    )
    if cap * design["n"] != design["max_network_attempts"]:
        raise ValueError("Call budget mismatch")
    for model in (GoldCase, PublicCase, PlanningProposal):
        if (
            json.loads((HERE / (model.__name__ + ".schema.json")).read_text("utf8"))
            != model.model_json_schema()
        ):
            raise ValueError(f"Schema changed: {model.__name__}")


def check_corpus(db_path, expected):
    from app import store
    from benchmarks.independent_retrieval import cards_snapshot_digest

    path = db_path.resolve(strict=True)
    previous = os.environ.get("ECG_DB")
    os.environ["ECG_DB"] = str(path)
    try:
        with closing(sqlite3.connect(path.as_uri() + "?mode=ro", uri=True)) as db:
            db.row_factory = sqlite3.Row
            db.execute("BEGIN")
            _, cat, cards, vocab = store.snapshot(db)

            def digest(items):
                return hashlib.sha256(
                    json.dumps(dict(items), ensure_ascii=False, sort_keys=True).encode()
                ).hexdigest()

            actual = {
                "passages": len(cards),
                "entities": len(cat),
                "passage_sha256": cards_snapshot_digest(cards),
                "catalogue_sha256": digest(cat),
                "vocabulary_sha256": digest(vocab),
            }
            if actual != expected:
                raise ValueError("Published passages, vocabulary or catalogue changed")
    finally:
        if previous is None:
            os.environ.pop("ECG_DB", None)
        else:
            os.environ["ECG_DB"] = previous


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--db", type=Path, help="Additionally verify the read-only published snapshot"
    )
    args = parser.parse_args()
    lock = json.loads((HERE / "lock.json").read_text("utf8"))
    check_files(lock)
    config = json.loads((HERE / "design.json").read_text("utf8"))
    check_design(config)
    if args.db:
        check_corpus(args.db, config["corpus"])
    print(
        config["version"],
        "design verified",
        config["n"],
        "planned cases",
        "corpus verified" if args.db else "corpus unchecked",
    )
    print("lock sha256", sha(HERE / "lock.json"))


if __name__ == "__main__":
    main()
