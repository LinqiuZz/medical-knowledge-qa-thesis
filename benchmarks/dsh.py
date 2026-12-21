"""Probe the real SDK and score frozen cases against a loopback FastAPI server."""

import argparse
import hashlib
import json
from pathlib import Path
from statistics import median
from time import perf_counter

import httpx

from app import dsh, review

from .aggregate_contract import CONTRACT_VERSION, validate
from .run import ROOT, load, snapshot

CASES = Path(__file__).with_name("dsh_cases.json")
DIGEST = "8f4e946447fba94ed69c2db405d1d5a205afd850505ccaabc614df69c4332fb4"


def cases():
    raw = CASES.read_bytes().replace(b"\r\n", b"\n")
    if hashlib.sha256(raw).hexdigest() != DIGEST:
        raise ValueError("题集内容与冻结版本不一致")
    return json.loads(raw)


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


def _failure_row(
    case,
    status,
    elapsed,
    expected,
    *,
    contract_ok,
    contract_result=None,
    scoring_errors=None,
):
    expected_count = len(expected) or 1
    contract_result = contract_result or {}
    return {
        "id": case["id"],
        "status": status,
        "ms": elapsed,
        "parts": [],
        "expected_parts": expected_count,
        "summary_ok": False,
        "visible_ok": False,
        "ok": False,
        "unscored_gaps": expected.count(None),
        "errors": 0,
        "contract_ok": contract_ok,
        "contract_version": CONTRACT_VERSION,
        "contract_failures": list(contract_result.get("failures", [])),
        "contract_failed_fields": list(contract_result.get("failed_fields", [])),
        "scoring_errors": list(scoring_errors or []),
    }


def _precheck_scoring_fields(body, parts):
    """Check fields needed by scoring without reading malformed structures."""
    errors = []
    compound = "subanswers" in body

    def missing(field, code, message):
        errors.append({"field": field, "code": code, "message": message})

    if not isinstance(body.get("trace"), dict):
        missing("trace", "trace_missing", "响应缺少 trace 对象")
    for index, part in enumerate(parts):
        prefix = f"subanswers[{index}]" if compound else ""
        trace_field = f"{prefix}.trace" if prefix else "trace"
        trace = part.get("trace")
        if not isinstance(trace, dict):
            missing(trace_field, "trace_missing", "子问缺少 trace 对象")
            continue
        for key in ("selected", "generator"):
            if key not in trace:
                missing(
                    f"{trace_field}.{key}",
                    "trace_field_missing",
                    f"trace 缺少 {key}",
                )
        if "review" in trace and not isinstance(trace["review"], dict):
            missing(
                f"{trace_field}.review",
                "trace_field_invalid",
                "trace.review 必须是对象",
            )
    for index, card in enumerate(body.get("citations", [])):
        for key in ("summary", "source"):
            if not isinstance(card.get(key), str):
                missing(
                    f"citations[{index}].{key}",
                    "citation_field_missing",
                    f"出处缺少字符串字段 {key}",
                )
    return errors


def holdout_acceptable(row):
    """Hard gate for #2 holdout false-reject waivers.

    Contract or scoring failures are never waivable.  #2's richer waiver
    conditions must keep these checks and may only tighten them.
    """
    if not isinstance(row, dict):
        return False
    if row.get("contract_ok") is False:
        return False
    if row.get("aggregate_ok") is False:
        return False
    if row.get("scoring_errors"):
        return False
    if not row.get("summary_ok"):
        return False
    if row.get("visible_ok") is False:
        return False
    return True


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
    expected = case.get("expected", [])
    contract = validate(body)
    if not contract["ok"]:
        return _failure_row(
            case,
            body.get("status") if isinstance(body, dict) else None,
            elapsed,
            expected,
            contract_ok=False,
            contract_result=contract,
        )
    parts = body.get("subanswers", [body])
    scoring_errors = _precheck_scoring_fields(body, parts)
    if scoring_errors:
        return _failure_row(
            case,
            body.get("status"),
            elapsed,
            expected,
            contract_ok=True,
            scoring_errors=scoring_errors,
        )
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
    summary_ok = bool(body["answer"].strip())
    if "subanswers" in body:
        cursor = 0
        for part in parts:
            start = body["answer"].find(part["answer"], cursor)
            if start < 0:
                summary_ok = False
                break
            cursor = start + len(part["answer"])
    correct = (
        shape_ok
        and body["status"] == target
        and summary_ok
        and all(row["visible_ok"] for row in rows)
    )
    if expected and shape_ok:
        for gold, row in zip(expected, rows, strict=True):
            correct &= (
                (row["status"] == "answered" and row["sources"] == [gold])
                if gold
                else (row["status"] == "insufficient" and not row["sources"])
            )
    elif not expected and shape_ok:
        correct &= not cards and not body["claims"] and not rows[0]["decision"]
    gaps = (
        [row for gold, row in zip(expected, rows) if gold is None] if shape_ok else []
    )
    return {
        "id": case["id"],
        "status": body["status"],
        "ms": elapsed,
        "parts": rows,
        "expected_parts": expected_count,
        "summary_ok": summary_ok,
        "visible_ok": all(row["visible_ok"] for row in rows),
        "ok": correct,
        "unscored_gaps": 0 if shape_ok else expected.count(None),
        "errors": sum(bool(r["sources"]) or r["status"] == "answered" for r in gaps),
        "contract_ok": True,
        "contract_version": CONTRACT_VERSION,
        "contract_failures": [],
        "contract_failed_fields": [],
        "scoring_errors": [],
    }


def summarize(rows):
    return {
        "complete": sum(r["ok"] for r in rows if r["id"].startswith("S")),
        "unsupported": sum(r["errors"] for r in rows),
        "unscored_gaps": sum(r["unscored_gaps"] for r in rows),
        "mixed": sum(r["ok"] for r in rows if r["id"].startswith("M")),
        "boundary": sum(r["ok"] for r in rows if r["id"].startswith("B")),
        "p50_ms": median(r["ms"] for r in rows),
        "max_ms": max(r["ms"] for r in rows),
    }


def run(client):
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
            rows = [check(client, c, mode, reviewer) for c in cases()]
            if snapshot(client, corpus) != original:
                raise ValueError("评测期间版本发生变化")
            result[mode + "-" + reviewer] = {"scores": summarize(rows), "items": rows}
    return result


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("command", choices=["probe", "compare", "timeout"])
    parser.add_argument("--port", type=int, default=8791)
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
        result = run(client)
        print(json.dumps(result, ensure_ascii=False, indent=2))
        for group in ("rag-dsh", "sag-dsh"):
            reviews = [
                p
                for r in result[group]["items"]
                if not r["id"].startswith("B")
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
            if not all(row["ok"] for row in result[group]["items"]):
                raise SystemExit("存在未通过的复核题，详见逐题结果")


if __name__ == "__main__":
    main()
