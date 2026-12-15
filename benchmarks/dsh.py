"""Probe the real SDK and score frozen cases against a loopback FastAPI server."""

import argparse
import hashlib
import json
from pathlib import Path
from statistics import median
from time import perf_counter

import httpx

from app import dsh, review

from .run import ROOT, load, snapshot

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
    body = client.post("/api/qa", json=payload).raise_for_status().json()
    elapsed = round((perf_counter() - start) * 1000, 2)
    parts = body.get("subanswers", [body])
    expected = case.get("expected", [])
    if len(parts) != (len(expected) or 1):
        raise ValueError("子问数不符 " + case["id"])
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
        rows.append(
            {
                "status": part["status"],
                "sources": sources,
                "decision": info.get("decision"),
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
    correct = body["status"] == target
    if expected:
        for gold, row in zip(expected, rows, strict=True):
            row["gold"] = gold
            correct &= (
                (row["status"] == "answered" and row["sources"] == [gold])
                if gold
                else (row["status"] == "insufficient" and not row["sources"])
            )
    else:
        correct &= not cards and not body["claims"] and not rows[0]["decision"]
    if case.get("boundary"):
        category = "boundary"
    elif expected and any(g is None for g in expected):
        category = "mixed" if any(g is not None for g in expected) else "gap"
    elif expected:
        category = "complete"
    else:
        category = "gap"
    gaps = [row for gold, row in zip(expected, rows) if gold is None]
    return {
        "id": case["id"],
        "category": category,
        "status": body["status"],
        "ms": elapsed,
        "parts": rows,
        "ok": correct,
        "errors": sum(bool(r["sources"]) or r["status"] == "answered" for r in gaps),
    }


def summarize(rows):
    parts = [
        part
        for row in rows
        if row["category"] != "boundary"
        for part in row["parts"]
    ]
    answerable = [p for p in parts if p.get("gold")]
    gaps = [p for p in parts if "gold" in p and p["gold"] is None]
    decisions = [p["decision"] for p in parts]
    return {
        "complete": sum(r["ok"] for r in rows if r["category"] == "complete"),
        "unsupported": sum(r["errors"] for r in rows),
        "mixed": sum(r["ok"] for r in rows if r["category"] == "mixed"),
        "boundary": sum(r["ok"] for r in rows if r["category"] == "boundary"),
        "p50_ms": median(r["ms"] for r in rows),
        "max_ms": max(r["ms"] for r in rows),
        "subquestions": len(parts),
        "answerable": len(answerable),
        "answerable_answered": sum(
            p["status"] == "answered" and p["sources"] == [p["gold"]]
            for p in answerable
        ),
        "false_rejects": sum(
            p["status"] == "insufficient" and p["decision"] == "reject"
            for p in answerable
        ),
        "gap_subquestions": len(gaps),
        "gap_misanswered": sum(
            bool(p["sources"]) or p["status"] == "answered" for p in gaps
        ),
        "review_accept": decisions.count("accept"),
        "review_reject": decisions.count("reject"),
        "review_other": len(decisions)
        - decisions.count("accept")
        - decisions.count("reject"),
    }


def run(client, suite="frozen"):
    cases_for_suite = holdout if suite == "holdout" else cases
    health = client.get("/health").raise_for_status().json()
    if health["neo4j"] != "ready" or health["published_sources"] != 9:
        raise ValueError("需要隔离的完整九来源及 Neo4j")
    corpus = load(ROOT / "data/knowledge.json") + load(ROOT / "data/wiki-extra.json")
    original = snapshot(client, corpus)
    result = {}
    for mode in ("rag", "sag"):
        for reviewer in ("none", "dsh"):
            rows = [check(client, c, mode, reviewer) for c in cases_for_suite()]
            if snapshot(client, corpus) != original:
                raise ValueError("评测期间版本发生变化")
            result[mode + "-" + reviewer] = {"scores": summarize(rows), "items": rows}
    return result


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("command", choices=["probe", "compare", "timeout"])
    parser.add_argument("--port", type=int, default=8791)
    parser.add_argument("--suite", choices=["frozen", "holdout"], default="frozen")
    args = parser.parse_args()
    if args.command == "probe":
        return probe()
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
            reviews = [
                p
                for r in result[group]["items"]
                if r["category"] != "boundary"
                for p in r["parts"]
            ]
            if not reviews or any(
                p["decision"] not in {"accept", "reject"}
                or p["provider"] != "dsh"
                or p["sdk"] != dsh.SDK
                or p["model"] != dsh.MODEL
                or p["finish_reason"] != "completed"
                or p["http_status"] != 200
                or p["tools"] != []
                for p in reviews
            ):
                raise SystemExit("复核覆盖不完整，结果不可作为 DSH 正常验收")
            if args.suite == "frozen" and not all(
                row["ok"] for row in result[group]["items"]
            ):
                raise SystemExit("存在未通过的复核题，详见逐题结果")
            # 留出题集允许模型误拒，由 false_rejects 记录，不作为退出失败条件。


if __name__ == "__main__":
    main()
