"""Run a paired, write-once semantic evidence experiment on a private DB copy."""

import argparse
import hashlib
import json
import os
from pathlib import Path
from tempfile import TemporaryDirectory
from time import perf_counter

from app import decision, gateway, store, workflow
from app.models import Question
from app.recall import Recall
from benchmarks.author_semantic import OUT, SIZES
from benchmarks.independent_retrieval import cards_snapshot_digest, copy_database
from benchmarks.retrieval import key


def digest(path):
    return hashlib.sha256(path.read_text("utf8").encode()).hexdigest()


def freeze(out, cards, baseline):
    meta = json.loads((OUT / "manifest.json").read_text("utf8"))
    if (
        digest(OUT / "blind.jsonl") != meta["sha256"]
        or digest(OUT / "protocol.md") != meta["protocol_sha256"]
        or cards_snapshot_digest(cards) != meta["snapshot_sha256"]
    ):
        raise ValueError("Source mismatch")
    root = Path(store.__file__).resolve().parents[1]
    files = {
        p.relative_to(root).as_posix(): digest(p)
        for p in sorted((root / "app").rglob("*.py"))
    }
    for name in (
        "semantic_eval",
        "author_semantic",
        "independent_retrieval",
        "retrieval",
    ):
        files[f"benchmarks/{name}.py"] = digest(OUT.parents[1] / f"{name}.py")
    manifest = {
        "inputs": meta,
        "code": files,
        "mode": "baseline" if baseline else "paired",
        "model": decision.DEFAULT_JEV_MODEL if not baseline else None,
    }
    out.mkdir(exist_ok=True, parents=True)
    with (out / "lock.json").open("x", encoding="utf8") as fp:
        json.dump(manifest, fp, indent=2)
    rows = [
        json.loads(line)
        for line in (OUT / "blind.jsonl").read_text("utf8").splitlines()
    ]
    if len({r["id"] for r in rows}) != len(rows) or len(rows) != sum(SIZES.values()):
        raise ValueError("Unexpected sample size")
    return rows


def score(row, result, cards):
    direct = {i for claim in result["claims"] for i in claim["citations"]}
    cited = {c["id"] for c in result["citations"]}
    if not direct <= cited or any(
        claim["text"] != cards[i]["summary"]
        for claim in result["claims"]
        for i in claim["citations"]
    ):
        raise ValueError("Unverified extract")
    chosen = sorted(key(cards[i]) for i in direct)
    ok = (
        result["status"] == row["status"]
        and chosen == row["gold"]
        and (bool(row["gold"]) or not (cited or result["claims"]))
    )
    return {
        "status": result["status"],
        "direct": chosen,
        "support": sorted(key(cards[i]) for i in cited - direct),
        "ok": ok,
        "wrong": bool(set(chosen) - set(row["gold"])),
    }


def proposal(result, log, cards):
    if log["action"] == "keep":
        return result
    if log["action"] == "abstain":
        return {"status": "insufficient", "claims": [], "citations": []}
    pid = log["direct"]
    if pid not in log["pool"] or log["status"] != "reviewed":
        raise ValueError("Invalid proposal")
    return {
        "status": "answered",
        "claims": [{"text": cards[pid]["summary"], "citations": [pid]}],
        "citations": [cards[pid]],
    }


def run(row, cards, baseline):
    q = Question(
        question=row["question"],
        mode="sag2",
        decision="local",
        semantic=False,
        rerank=False,
        generator="extract",
        candidate_limit=4,
        limit=4,
        endpoint_lookup=True,
        relation_lookup=True,
        save_history=False,
    )
    start = perf_counter()
    result = workflow.answer(q, Recall(None))
    ms = round((perf_counter() - start) * 1000, 2)
    parts = result.get("subanswers") or [result]
    pools = [
        [
            key(cards[c["id"]])
            for c in part["trace"].get("filter", {}).get("candidates", ())
        ]
        for part in parts
    ]
    if any(len(pool) > q.candidate_limit for pool in pools):
        raise ValueError("Candidate budget exceeded")
    record = {"id": row["id"], "group": row["group"], "local_ms": ms, "pools": pools}
    if not baseline:
        from app.semantic import review

        log = review(q, result)
        predicted = proposal(result, log, cards)
        audit = {**log, "pool": [key(cards[i]) for i in log.get("pool", ())]}
        if "direct" in log:
            audit["direct"] = key(cards[log["direct"]])
        record.update(
            audit=audit,
            shadow=score(row, predicted, cards),
            shadow_ms=round(ms + log["elapsed_ms"], 2),
        )
    record["local"] = score(row, result, cards)
    return record


def main():
    cli = argparse.ArgumentParser()
    cli.add_argument("--output", type=Path, required=True)
    cli.add_argument("--baseline", action="store_true")
    args = cli.parse_args()
    if not args.baseline:
        settings = decision._jev_settings()
        if (
            not settings
            or not decision.adaptive_enabled()
            or settings[2] != decision.DEFAULT_JEV_MODEL
        ):
            raise ValueError("Expected configured JEV")
    for name in tuple(os.environ):
        if name.endswith("_API_KEY") and (args.baseline or name != "JEV_API_KEY"):
            os.environ.pop(name)
    with TemporaryDirectory() as tmp:
        dbpath = Path(tmp) / "eval.db"
        copy_database(store.path().resolve(strict=True), dbpath)
        os.environ["ECG_DB"] = str(dbpath)
        with store.database() as db:
            cards = store.snapshot(db)[2]
        rows = freeze(args.output, cards, args.baseline)
        calls = 0
        with (args.output / "first.jsonl").open(
            "x", encoding="utf8", newline="\n"
        ) as file:
            for n, row in enumerate(rows, 1):
                rec = run(row, cards, args.baseline)
                calls += rec.get("audit", {}).get("calls", 0)
                print(json.dumps(rec, ensure_ascii=False), file=file, flush=True)
                if n % 10 == 0:
                    print("complete", n, "attempts", calls, flush=True)
        stats = {
            p: {k: v.get(k, 0) for k in ("attempts", "completed", "failed", "retries")}
            for p, v in gateway.transport.report()["providers"].items()
            if v.get("attempts")
        }
        with (args.output / "gateway.json").open("x", encoding="utf8") as file:
            json.dump(stats, file, indent=2)
        if sum(v["attempts"] for v in stats.values()) != calls or set(stats) - {"jev"}:
            raise ValueError("Unexpected gateway calls")
        print("sealed", digest(args.output / "first.jsonl"))


if __name__ == "__main__":
    main()
