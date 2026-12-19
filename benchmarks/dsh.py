"""Probe the real SDK, score frozen cases, and run the offline RAG baseline."""

import argparse
import hashlib
import json
import os
import platform
import subprocess
import tempfile
from datetime import datetime, timezone
from importlib.metadata import version
from pathlib import Path
from statistics import median
from time import perf_counter

import httpx

from app import dsh, review

from .run import ROOT, fingerprint, load, snapshot

CASES = Path(__file__).with_name("dsh_cases.json")
DIGEST = "8f4e946447fba94ed69c2db405d1d5a205afd850505ccaabc614df69c4332fb4"
HOLDOUT = Path(__file__).with_name("dsh_holdout.json")
HOLDOUT_DIGEST = "6921390f0ac9244c3bfcfc555655958a406846f1c28fc188a26f80c4a0492428"


def _frozen(path, digest):
    raw = path.read_bytes().replace(b"\r\n", b"\n")
    if hashlib.sha256(raw).hexdigest() != digest:
        raise ValueError("题集内容与冻结版本不一致")
    return json.loads(raw)


def cases():
    return _frozen(CASES, DIGEST)


def holdout():
    return _frozen(HOLDOUT, HOLDOUT_DIGEST)


def probe():
    # Separate model loading from the SDK deadline. No real user data.
    start = perf_counter()
    warm = httpx.post(
        "http://127.0.0.1:11434/api/chat",
        json={"model": dsh.MODEL, "messages": [], "stream": False, "keep_alive": "15m"},
        timeout=httpx.Timeout(300, connect=3),
        trust_env=False,
    )
    warm.raise_for_status()
    print("warmup_ms", round(1000 * (perf_counter() - start), 1), flush=True)
    card = {
        "id": "probe.1",
        "summary": "Holter 是动态心电图检查的常用名称。",
        "excerpt": "24 HOURS HOLTER",
    }
    for question, expected in [
        ("Holter 是什么检查？", "accept"),
        ("Holter 电池容量是多少？", "reject"),
    ]:
        _, trace = review.for_request("dsh").select(question, None, [card])
        print(json.dumps(trace), flush=True)
        if (
            trace["decision"] != expected
            or trace.get("finish_reason") != "completed"
            or trace.get("tools") != []
        ):
            raise SystemExit("DSH probe failed")


def check(client, case, mode, reviewer):
    start = perf_counter()
    payload = {"question": case["question"], "mode": mode}
    if reviewer != "none":
        payload["reviewer"] = reviewer
    body = client.post(
        "/api/qa",
        headers={"X-HeartQA-Benchmark": "dsh"},
        json=payload,
    ).raise_for_status().json()
    elapsed = round((perf_counter() - start) * 1000, 2)
    parts = body.get("subanswers", [body])
    expected = case.get("expected", [])
    expected_count = len(expected) or 1
    shape_ok = len(parts) == expected_count
    cards = {c["id"]: c for c in body["citations"]}
    for pid, card in cards.items():
        actual = client.get("/api/evidence/" + pid).raise_for_status().json()
        if not card.items() <= actual.items():
            raise ValueError("出处或版本变化")
    rows = []
    for part in parts:
        trace = part["trace"]
        if trace["selected"] not in (None, mode) or trace["generator"] not in (
            "none",
            "extract",
        ):
            raise ValueError("检索路径或生成器不符")
        ids = {pid for claim in part["claims"] for pid in claim["citations"]}
        if ids != set(part.get("citation_ids", ids)) or any(
            claim["text"] != cards[pid]["summary"]
            for claim in part["claims"]
            for pid in claim["citations"]
        ):
            raise ValueError("引用与抽取摘要不符")
        if part["status"] == "answered" and (
            not ids or trace["selected"] != mode or trace["generator"] != "extract"
        ):
            raise ValueError("缺少可回读的抽取结果")
        sources = sorted(cards[i]["source"] + "." + i.split(".")[-1] for i in ids)
        info = trace.get("review", {})
        if reviewer == "none" and info:
            raise ValueError("默认请求意外触发复核")
        if (
            reviewer == "dsh"
            and part["status"] == "answered"
            and info.get("decision") != "accept"
        ):
            raise ValueError("未通过复核的回答")
        skipped = trace.get("review_skipped")
        visible = part["answer"]
        visible_ok = bool(visible.strip()) and (
            part["status"] != "answered"
            or visible == "\n".join(claim["text"] for claim in part["claims"])
        )
        rows.append(
            {
                "status": part["status"],
                "sources": sources,
                "visible_ok": visible_ok,
                "decision": info.get("decision")
                or ("skipped" if skipped else None),
                "review_skipped": skipped,
                "reason": info.get("reason") or skipped,
                "review_ms": info.get("elapsed_ms"),
                "provider": info.get("provider"),
                "sdk": info.get("sdk"),
                "model": info.get("model"),
                "finish_reason": info.get("finish_reason"),
                "tools": info.get("tools"),
                "http_status": info.get("http_status"),
            }
        )
    target = case.get("boundary") or (
        "answered" if all(expected) else "partial" if any(expected) else "insufficient"
    )
    # Compare the aggregate body against its parts as a whole. Substring-only
    # checks would accept appended unsupported conclusions or a cleared top-level
    # claims list even though every individual part still looks valid.
    aggregate_ok = body.get("claims") == [
        claim for part in parts for claim in part["claims"]
    ]
    if "subanswers" in body:
        expected_answer = "\n".join(
            f"{number}. {part['question']}：{part['answer']}"
            for number, part in enumerate(parts, 1)
        )
        aggregate_ok = aggregate_ok and body.get("answer") == expected_answer
    else:
        aggregate_ok = aggregate_ok and body.get("answer") == parts[0]["answer"]
    summary_ok = bool(body["answer"].strip()) and aggregate_ok
    status_ok = body["status"] == target
    visible_ok = all(row["visible_ok"] for row in rows)
    correct = shape_ok and status_ok and summary_ok and visible_ok
    if expected and shape_ok:
        for gold, row in zip(expected, rows, strict=True):
            row["gold"] = gold
            correct &= (
                (row["status"] == "answered" and row["sources"] == [gold])
                if gold
                else (row["status"] == "insufficient" and not row["sources"])
            )
    elif expected:
        # A missing or reordered subanswer is a failed row. Keep gold labels for
        # the returned prefix so metrics still show what could be scored.
        for gold, row in zip(expected, rows):
            row["gold"] = gold
    elif not expected and shape_ok:
        correct &= not cards and not body["claims"] and not rows[0]["decision"]
    if case.get("boundary"):
        category = "boundary"
    elif expected and any(g is None for g in expected):
        category = "mixed" if any(g is not None for g in expected) else "gap"
    elif expected:
        category = "complete"
    else:
        category = "gap"
    gaps = (
        [row for gold, row in zip(expected, rows) if gold is None] if shape_ok else []
    )
    return {
        "id": case["id"],
        "category": category,
        "status": body["status"],
        "ms": elapsed,
        "parts": rows,
        "expected": expected,
        "expected_parts": expected_count,
        "shape_ok": shape_ok,
        "summary_ok": summary_ok,
        "aggregate_ok": aggregate_ok,
        "visible_ok": visible_ok,
        "status_ok": status_ok,
        "ok": correct,
        "unscored_gaps": 0 if shape_ok else expected.count(None),
        "errors": sum(bool(r["sources"]) or r["status"] == "answered" for r in gaps),
    }

def summarize(rows):
    scored = [row for row in rows if row["category"] != "boundary"]
    parts = [part for row in scored for part in row["parts"]]
    answerable = [
        part for part in parts if "gold" in part and part["gold"] is not None
    ]
    gaps = [part for part in parts if "gold" in part and part["gold"] is None]
    decisions = [part["decision"] for part in parts]
    expected = []
    for row in scored:
        if "expected" in row:
            expected.extend(row["expected"])
        else:
            expected.extend(part["gold"] for part in row["parts"] if "gold" in part)
    return {
        "complete": sum(r["ok"] for r in rows if r["category"] == "complete"),
        "unsupported": sum(r["errors"] for r in rows),
        "unscored_gaps": sum(r.get("unscored_gaps", 0) for r in scored),
        "mixed": sum(r["ok"] for r in rows if r["category"] == "mixed"),
        "boundary": sum(r["ok"] for r in rows if r["category"] == "boundary"),
        "p50_ms": median(r["ms"] for r in rows),
        "max_ms": max(r["ms"] for r in rows),
        "subquestions": len(parts),
        "expected_subquestions": len(expected),
        "answerable": sum(gold is not None for gold in expected),
        "answerable_answered": sum(
            p["status"] == "answered" and p["sources"] == [p["gold"]]
            for p in answerable
        ),
        "false_rejects": sum(
            p["status"] == "insufficient" and p["decision"] == "reject"
            for p in answerable
        ),
        "gap_subquestions": sum(gold is None for gold in expected),
        "gap_misanswered": sum(
            bool(p["sources"]) or p["status"] == "answered" for p in gaps
        ),
        "review_accept": decisions.count("accept"),
        "review_reject": decisions.count("reject"),
        "review_skipped": decisions.count("skipped"),
        "review_other": len(decisions)
        - decisions.count("accept")
        - decisions.count("reject")
        - decisions.count("skipped"),
        "gap_reviewed": sum(p["decision"] in {"accept", "reject"} for p in gaps),
        "gap_unreviewed": sum(p["decision"] in {None, "skipped"} for p in gaps),
    }

def validate_reviews(items):
    reviews = [
        part
        for row in items
        if row["category"] != "boundary"
        for part in row["parts"]
    ]
    if not any(part["decision"] in {"accept", "reject"} for part in reviews):
        raise ValueError("复核覆盖不完整：没有实际完成的复核")
    for part in reviews:
        if part["decision"] == "skipped":
            if part.get("review_skipped") != "no_candidates":
                raise ValueError("复核覆盖不完整：跳过原因不明")
        elif part["decision"] not in {"accept", "reject"}:
            raise ValueError("复核覆盖不完整：缺少复核决定")
        elif (
            part["provider"] != "dsh"
            or part["sdk"] != dsh.SDK
            or part["model"] != dsh.MODEL
            or part["finish_reason"] != "completed"
            or part["http_status"] != 200
            or part["tools"] != []
        ):
            raise ValueError("复核覆盖不完整：DSH 元数据不符")


def holdout_acceptable(row):
    """Allow only answerable false rejects; every other holdout failure is fatal."""
    if row.get("contract_ok") is False or row.get("aggregate_ok") is False:
        return False
    if row.get("scoring_errors"):
        return False
    if row["ok"]:
        return True
    if row["category"] not in {"complete", "mixed"} or row["errors"]:
        return False
    if not (row.get("shape_ok") and row.get("summary_ok") and row.get("visible_ok")):
        return False
    false_reject = False
    answered = 0
    for part in row["parts"]:
        if part["gold"] is None:
            if part["status"] != "insufficient" or part["sources"]:
                return False
        elif part["status"] == "answered":
            if part["sources"] != [part["gold"]]:
                return False
            answered += 1
        elif not (
            part["status"] == "insufficient"
            and part["decision"] == "reject"
            and not part["sources"]
        ):
            return False
        if part["gold"] is not None and part["decision"] == "reject":
            false_reject = True
    derived = (
        "answered"
        if answered == len(row["parts"])
        else "partial"
        if answered
        else "insufficient"
    )
    if row["status"] != derived:
        return False
    return false_reject


def run(client, suite="frozen"):
    cases_for_suite = holdout if suite == "holdout" else cases
    corpus = [
        a
        for name in ("knowledge", "wiki-extra", "ecg-atlas", "cardio")
        for a in load(ROOT / f"data/{name}.json")
    ]
    health = client.get("/health").raise_for_status().json()
    if health["neo4j"] != "ready" or health["published_sources"] != len(corpus):
        raise ValueError("需要隔离的完整教学语料及 Neo4j")
    original = snapshot(client, corpus)
    result = {}
    for mode in ("rag", "sag"):
        for reviewer in ("none", "dsh"):
            rows = [check(client, c, mode, reviewer) for c in cases_for_suite()]
            if snapshot(client, corpus) != original:
                raise ValueError("评测期间版本发生变化")
            result[mode + "-" + reviewer] = {"scores": summarize(rows), "items": rows}
    return result


def _run_metadata(suite):
    def git(*args):
        return subprocess.check_output(
            ["git", *args], cwd=ROOT, stderr=subprocess.DEVNULL
        ).strip()

    try:
        commit = git("rev-parse", "HEAD").decode("ascii")
        clean = not git("status", "--porcelain")
    except (OSError, subprocess.CalledProcessError):
        commit = clean = None
    return {
        "commit": commit,
        "worktree_clean": clean,
        "started_utc": datetime.now(timezone.utc).isoformat(),
        "executor": os.getenv("DSH_EXECUTOR", "unspecified"),
        "command": f"python -m benchmarks.dsh offline --suite {suite}",
        "dependencies": {pkg: version(pkg) for pkg in ("fastapi", "httpx", "langgraph", "pydantic", "starlette")},
        "model": None,
        "random_seed": None,
        "index": "temporary SQLite, full seed profile",
    }


def offline(suite="holdout"):
    provenance = _run_metadata(suite)
    previous = {
        name: os.environ.get(name)
        for name in ("ECG_DB", "ECG_SEED_PROFILE", "NEO4J_URI")
    }
    cases_for_suite = holdout if suite == "holdout" else cases
    try:
        with tempfile.TemporaryDirectory() as tmp:
            os.environ["ECG_DB"] = str(Path(tmp) / "offline.sqlite3")
            os.environ["ECG_SEED_PROFILE"] = "full"
            os.environ.pop("NEO4J_URI", None)
            from fastapi.testclient import TestClient

            from app.main import app

            with TestClient(app) as client:
                rows = [
                    check(client, case, "rag", "none")
                    for case in cases_for_suite()
                ]
        corpus = [
            a
            for name in ("knowledge", "wiki-extra", "ecg-atlas", "cardio")
            for a in load(ROOT / f"data/{name}.json")
        ]
        return {
            "suite": "benchmarks/dsh_holdout.json"
            if suite == "holdout"
            else "benchmarks/dsh_cases.json",
            "suite_sha256": HOLDOUT_DIGEST if suite == "holdout" else DIGEST,
            "group": "rag-none",
            "provenance": provenance,
            "transport": "FastAPI TestClient (in-process, offline baseline; no Uvicorn/Neo4j/DSH)",
            "seed_profile": "full",
            "python": platform.python_version(),
            "corpus_sha256": fingerprint(corpus),
            "scores": summarize(rows),
            "items": rows,
        }
    finally:
        for name, value in previous.items():
            if value is None:
                os.environ.pop(name, None)
            else:
                os.environ[name] = value


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("command", choices=["probe", "compare", "timeout", "offline"])
    parser.add_argument("--port", type=int, default=8791)
    parser.add_argument("--suite", choices=["frozen", "holdout"], default="frozen")
    parser.add_argument("--output", type=Path, help="Write offline baseline JSON")
    args = parser.parse_args()
    if args.output and args.command != "offline":
        parser.error("--output 只用于 offline")
    if args.command == "probe":
        return probe()
    if args.command == "offline":
        payload = offline(args.suite)
        text = json.dumps(payload, ensure_ascii=False, indent=1) + "\n"
        if args.output:
            args.output.parent.mkdir(parents=True, exist_ok=True)
            args.output.write_text(text, encoding="utf-8", newline="\n")
        else:
            print(text, end="")
        return
    with httpx.Client(
        base_url=f"http://127.0.0.1:{args.port}", timeout=1300, trust_env=False
    ) as client:
        if args.command == "timeout":
            row = check(client, cases()[0], "rag", "dsh")
            print(json.dumps(row))
            if (
                row["status"] != "insufficient"
                or row["parts"][0]["decision"] != "timeout"
                or row["parts"][0]["sources"]
            ):
                raise SystemExit("timeout check failed")
            return
        result = run(client, args.suite)
        print(json.dumps(result, ensure_ascii=False, indent=2))
        for group in ("rag-dsh", "sag-dsh"):
            try:
                validate_reviews(result[group]["items"])
            except ValueError as error:
                raise SystemExit(f"{group}: {error}") from None
            items = result[group]["items"]
            if args.suite == "frozen" and not all(row["ok"] for row in items):
                raise SystemExit("存在未通过的复核题，详见逐题结果")
            if args.suite == "holdout":
                failed = [
                    row["id"] for row in items if not holdout_acceptable(row)
                ]
                if failed:
                    raise SystemExit(
                        "留出题存在非误拒的失败：" + ", ".join(failed)
                    )


if __name__ == "__main__":
    main()
