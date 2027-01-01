"""Check strict citation identity on the private V3 chain subset, aggregate only."""
import argparse
import json
import tempfile
from pathlib import Path

from app import store
from benchmarks import multihop_runner as runner
from benchmarks.independent_v3_eval import cards_snapshot_digest
from benchmarks.sag2_pool import compare, predict


def run(suite, snapshot):
    cases, manifest = runner.load_chain_cases(suite_path=suite)
    with tempfile.TemporaryDirectory() as tmp:
        copy = Path(tmp) / "data.db"
        runner._backup_sqlite(snapshot, copy)
        with runner._offline_environment(copy):
            with store.database() as db:
                cards = store.snapshot(db)[2]
            if cards_snapshot_digest(cards) != manifest["snapshot_sha256"]:
                raise ValueError("published projection drift")
            start = runner._gateway_attempts()
            arms = [[predict(c, cards, "sag2", 4, True, wide, public=True)
                     for c in cases] for wide in (False, True)]
            if runner._gateway_attempts() != start:
                raise ValueError("unexpected gateway call")
    data = compare(*arms)
    data["identical_direct"] = all(a["direct"] == b["direct"] for a, b in zip(*arms, strict=True))
    return data


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--suite", required=True, type=Path)
    parser.add_argument("--snapshot", required=True, type=Path)
    args = parser.parse_args()
    report = run(args.suite, args.snapshot)
    print(json.dumps(report, indent=2))
    if not report["identical_direct"] or any(report[k]["ok"] != 25 for k in ("control", "wide")):
        raise SystemExit(1)
