"""Run the fixed main commit in a temporary archive without touching the checkout."""

import argparse
import io
import json
import os
import subprocess
import sys
import tempfile
import zipfile
from pathlib import Path

from .optimization import inputs, read, save, table
from .retrieval import ROOT

REVISION = "3b1486b4a5d545af3e187b604abf8d401fbcf550"
RUN = """
import json, sys, uuid
from unittest.mock import patch
from app import store
from benchmarks.retrieval import frozen, evaluate
from benchmarks.strategies import Trial
with patch.object(store,"uuid") as ids:
    ids.uuid4.side_effect=(uuid.UUID(int=i) for i in range(1,10))
    store.init()
with store.database() as db:
    cards=store.snapshot(db)[2]
print(json.dumps([evaluate(cases,cards,Trial("bm25"),None)
    for cases in (frozen(),json.load(sys.stdin))]))
"""


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", type=Path, default=ROOT / "runtime/optimization")
    out = parser.parse_args().out
    out.mkdir(parents=True, exist_ok=True)
    _, cases = inputs()
    archive = subprocess.check_output(
        ["git", "archive", "--format=zip", REVISION, "app", "benchmarks", "data"],
        cwd=ROOT,
    )
    with tempfile.TemporaryDirectory() as tmp:
        with zipfile.ZipFile(io.BytesIO(archive)) as z:
            z.extractall(tmp)
        result = subprocess.run(
            [sys.executable, "-c", RUN],
            cwd=tmp,
            check=True,
            env={
                **os.environ,
                "ECG_DB": str(Path(tmp) / "seed.db"),
                "ECG_SEED_PROFILE": "full",
                "ECG_ONLINE": "0",
                "PYTHONIOENCODING": "utf8",
                "PYTHONPATH": "",
            },
            input=json.dumps(cases),
            capture_output=True,
            text=True,
            encoding="utf8",
        )
    before, independent = json.loads(result.stdout)
    save(out / "main-replay.json", before)
    save(out / "independent-before.json", independent)
    for name, report in [("optimized", before), ("independent", independent)]:
        print(name, report["overall"])
        if not (out / (name + ".json")).exists():
            continue
        fixed = read(out / (name + ".json"))
        rows = []
        for a, b in zip(report["rows"], fixed["rows"], strict=True):
            if a["id"] != b["id"] or a["gold"] != b["gold"]:
                raise ValueError("Suite mismatch")
            rows.append(
                [
                    a["id"],
                    a["ok"],
                    b["ok"],
                    a["status"],
                    b["status"],
                    " ".join(a["direct"]),
                    " ".join(b["direct"]),
                    " ".join(a["gold"]),
                ]
            )
        table(
            out / (name + "-paired.csv"),
            "id main_ok fixed_ok main_status fixed_status main_direct fixed_direct gold",
            rows,
        )


if __name__ == "__main__":
    main()
