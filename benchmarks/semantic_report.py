"""Recheck the sealed pair and regenerate aggregate metrics without any API calls."""

import csv
import hashlib
import json
from collections import Counter
from math import ceil, comb
from pathlib import Path

from benchmarks.author_semantic import OUT, SIZES


def sha(path):
    return hashlib.sha256(path.read_text("utf8").encode()).hexdigest()


def read_rows(path):
    return [json.loads(line) for line in path.read_text("utf8").splitlines()]


def percentile(numbers, p):
    return sorted(numbers)[ceil(len(numbers) * p) - 1]


def exact(wins, losses):
    n = wins + losses
    return min(1, 2 * sum(comb(n, k) for k in range(min(wins, losses) + 1)) / 2**n)


def metrics(rows):
    wins = [r["id"] for r in rows if r["shadow"]["ok"] and not r["local"]["ok"]]
    losses = [r["id"] for r in rows if r["local"]["ok"] and not r["shadow"]["ok"]]
    totals = {
        "n": len(rows),
        "wins": wins,
        "losses": losses,
        "paired_exact_p": exact(len(wins), len(losses)),
        "calls": sum(r["audit"]["calls"] for r in rows),
    }
    for arm in ("local", "shadow"):
        latency = [r[arm + "_ms"] for r in rows]
        totals[arm] = {
            "pass": sum(r[arm]["ok"] for r in rows),
            "wrong_direct": sum(r[arm]["wrong"] for r in rows),
            "false_insufficient": sum(
                r["group"] != "absent" and r[arm]["status"] == "insufficient"
                for r in rows
            ),
            "status": Counter(r[arm]["status"] for r in rows),
            "p50_ms": percentile(latency, 0.50),
            "p95_ms": percentile(latency, 0.95),
        }
    return totals


def verify(out):
    meta = json.loads((out / "manifest.json").read_text("utf8"))
    if (
        sha(out / "blind.jsonl") != meta["sha256"]
        or sha(out / "protocol.md") != meta["protocol_sha256"]
    ):
        raise ValueError("Frozen inputs changed")
    cases = read_rows(out / "blind.jsonl")
    if (
        len({c["id"] for c in cases}) != len(cases)
        or Counter(c["group"] for c in cases) != SIZES
    ):
        raise ValueError("Case schedule mismatch")
    before, paired = [out / name for name in ("before", "paired")]
    locks = [
        json.loads((folder / "lock.json").read_text("utf8"))
        for folder in (before, paired)
    ]
    if any(lock["inputs"] != meta for lock in locks):
        raise ValueError("Different experiment inputs")
    left, right = [lock["code"] for lock in locks]
    changed = sorted(k for k in set(left) | set(right) if left.get(k) != right.get(k))
    rows = read_rows(paired / "first.jsonl")
    old = read_rows(before / "first.jsonl")
    details = []
    for c, a, b in zip(cases, old, rows, strict=True):
        if (
            c["id"] != a["id"]
            or c["group"] != a["group"]
            or any(a[k] != b[k] for k in ("id", "local", "group", "pools"))
        ):
            raise ValueError("Baseline drift")
        pool = {p for part in b["pools"] for p in part}
        audit = b["audit"]
        if not set(audit["pool"]) <= pool or audit["calls"] not in (0, 1):
            raise ValueError("Invalid review scope")
        for arm in ("local", "shadow"):
            outcome = b[arm]
            ok = (
                outcome["status"] == c["status"]
                and outcome["direct"] == c["gold"]
                and (bool(c["gold"]) or not outcome["support"])
            )
            if outcome["ok"] != ok or outcome["wrong"] != bool(
                set(outcome["direct"]) - set(c["gold"])
            ):
                raise ValueError("Score mismatch")
        if audit["action"] == "keep":
            if b["shadow"] != b["local"]:
                raise ValueError("Fallback drift")
        elif (
            audit["status"] != "reviewed"
            or audit["confidence"] < 0.8
            or audit["calls"] != 1
        ):
            raise ValueError("Invalid uptake")
        elif audit["action"] == "select":
            if audit["direct"] not in audit["pool"] or b["shadow"]["direct"] != [
                audit["direct"]
            ]:
                raise ValueError("Unexpected selection")
        elif (
            audit["action"] != "abstain"
            or b["shadow"]["status"] != "insufficient"
            or b["shadow"]["direct"]
        ):
            raise ValueError("Invalid abstention")
        details.append(
            {
                "id": c["id"],
                "group": c["group"],
                "gold": "|".join(c["gold"]),
                "in_pool": int(set(c["gold"]) <= pool) if c["gold"] else "",
                "local": b["local"]["status"],
                "local_direct": "|".join(b["local"]["direct"]),
                "local_ok": int(b["local"]["ok"]),
                "trigger": audit["trigger"],
                "pool": "|".join(audit["pool"]),
                "aspect": audit.get("aspect", ""),
                "confidence": audit.get("confidence", ""),
                "decision": audit["status"],
                "action": audit["action"],
                "shadow": b["shadow"]["status"],
                "shadow_direct": "|".join(b["shadow"]["direct"]),
                "shadow_ok": int(b["shadow"]["ok"]),
                "local_ms": b["local_ms"],
                "shadow_ms": b["shadow_ms"],
            }
        )
    stats = json.loads((paired / "gateway.json").read_text("utf8"))
    if stats.get("jev", {}).get("attempts", 0) != sum(
        r["audit"]["calls"] for r in rows
    ):
        raise ValueError("Gateway mismatch")
    return details, {
        "before_sha256": sha(before / "first.jsonl"),
        "paired_sha256": sha(paired / "first.jsonl"),
        "changed": changed,
        "gateway": stats,
        "gold_in_pool": sum(r["in_pool"] or 0 for r in details),
        "review": Counter(r["audit"]["status"] for r in rows),
        "all": metrics(rows),
        "positive": metrics([r for r in rows if r["group"] != "absent"]),
        **{g: metrics([r for r in rows if r["group"] == g]) for g in SIZES},
    }


def main(out: Path = OUT):
    details, stats = verify(out)
    with (out / "comparison.csv").open("w", newline="", encoding="utf-8-sig") as file:
        writer = csv.DictWriter(file, fieldnames=list(details[0]))
        writer.writeheader()
        writer.writerows(details)
    (out / "summary.json").write_text(
        json.dumps(stats, ensure_ascii=False, indent=2) + "\n", "utf8"
    )
    print(stats["all"])


if __name__ == "__main__":
    main()
