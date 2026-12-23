"""Probe the real SDK and score frozen cases against a loopback FastAPI server."""

import argparse
import hashlib
import json
from collections.abc import Mapping
from pathlib import Path
from statistics import median
from time import perf_counter

import httpx

from app import dsh, review

from . import eval_auth
from .aggregate_contract import validate as validate_aggregate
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


def _category(case):
    expected = case.get("expected", [])
    if case.get("boundary"):
        return "boundary"
    if expected and any(gold is None for gold in expected):
        return "mixed" if any(gold is not None for gold in expected) else "gap"
    return "complete" if expected else "gap"


def _target(case):
    expected = case.get("expected", [])
    return case.get("boundary") or (
        "answered" if all(expected) else "partial" if any(expected) else "insufficient"
    )


def _has_part_citations(part, compound):
    part_claims = part.get("claims")
    if isinstance(part_claims, list):
        for claim in part_claims:
            if isinstance(claim, Mapping):
                cids = claim.get("citations")
                if isinstance(cids, list) and any(
                    isinstance(cid, str) and cid for cid in cids
                ):
                    return True
    if compound:
        cids = part.get("citation_ids")
        if isinstance(cids, list) and any(
            isinstance(cid, str) and cid for cid in cids
        ):
            return True
    else:
        cards = part.get("citations")
        if isinstance(cards, list) and cards:
            return True
    return False


def _failed_gap_counts(case, body, shape_ok):
    """Preserve identifiable unsupported answers and unscoreable gaps on failure."""
    expected = case.get("expected", [])
    if not shape_ok or not isinstance(body, Mapping):
        return expected.count(None), 0
    compound = isinstance(body.get("subanswers"), list)
    parts = body["subanswers"] if compound else [body]
    unscored_gaps = 0
    errors = 0
    for gold, part in zip(expected, parts):
        if gold is not None:
            continue
        if not isinstance(part, Mapping):
            unscored_gaps += 1
            continue
        part_status = part.get("status")
        if part_status == "answered" or _has_part_citations(part, compound):
            errors += 1
        elif not (
            isinstance(part_status, str)
            and part_status in ("insufficient", "clarify", "urgent", "clinical")
        ):
            unscored_gaps += 1
    return unscored_gaps, errors


def _failed_row(case, body, elapsed, contract, shape_ok, scoring_errors=()):
    """Return a row compatible with #2's holdout_acceptable for invalid input.

    The #2 branch reads category/shape_ok/visible_ok/status_ok from every row;
    all are present so a caller cannot hit KeyError.  summary_ok is always
    False, so its false-reject allowance must reject this row.
    """
    expected = case.get("expected", [])
    status = body.get("status") if isinstance(body, dict) else None
    scoring_errors = list(scoring_errors)
    unscored_gaps, errors = _failed_gap_counts(case, body, shape_ok)
    return {
        "id": case["id"],
        "status": status,
        "ms": elapsed,
        "parts": [],
        "expected": expected,
        "expected_parts": len(expected) or 1,
        "category": _category(case),
        "shape_ok": shape_ok,
        "visible_ok": False,
        "status_ok": status == _target(case),
        "aggregate_ok": contract["ok"],
        "summary_ok": False,
        "ok": False,
        "unscored_gaps": unscored_gaps,
        "errors": errors,
        "contract_ok": contract["ok"],
        "contract_version": contract["version"],
        "contract_failures": contract["failures"],
        "contract_failed_fields": contract["failed_fields"],
        "scoring_errors": scoring_errors,
        "scoring_failed_fields": sorted({item["field"] for item in scoring_errors}),
    }


def _scoring_precondition_errors(parts, body):
    """Fields the scoring code would index that the aggregate contract ignores."""
    errors = []
    compound = "subanswers" in body
    for index, part in enumerate(parts):
        base = f"subanswers[{index}]" if compound else ""
        prefix = base + "." if base else ""
        trace = part.get("trace")
        if not isinstance(trace, Mapping):
            errors.append(
                {
                    "field": prefix + "trace",
                    "code": "missing_trace",
                    "detail": "评分需要 trace 对象。",
                }
            )
            continue
        for key in ("selected", "generator"):
            if key not in trace:
                errors.append(
                    {
                        "field": f"{prefix}trace.{key}",
                        "code": "missing_trace_field",
                        "detail": f"评分需要 trace.{key}。",
                    }
                )
        review = trace.get("review")
        if "review" in trace and not isinstance(review, Mapping):
            errors.append(
                {
                    "field": prefix + "trace.review",
                    "code": "invalid_review_trace",
                    "detail": "trace.review 必须是对象。",
                }
            )
    for index, card in enumerate(body.get("citations") or []):
        if not isinstance(card, Mapping):
            continue
        for key in ("summary", "source"):
            if not isinstance(card.get(key), str):
                errors.append(
                    {
                        "field": f"citations[{index}].{key}",
                        "code": f"missing_citation_{key}",
                        "detail": f"引用卡片缺少字符串 {key}。",
                    }
                )
    return errors


def check(client, case, mode, reviewer):
    start = perf_counter()
    payload = {"question": case["question"], "mode": mode}
    if reviewer != "none":
        payload["reviewer"] = reviewer
    body = client.post(
        "/api/qa",
        headers=eval_auth.marker(client, "dsh"),
        json=payload,
    ).raise_for_status().json()
    elapsed = round((perf_counter() - start) * 1000, 2)
    expected = case.get("expected", [])
    expected_count = len(expected) or 1
    target = _target(case)
    # Independent aggregate contract (issue #26).  This replaces the old
    # substring scan of each subanswer text, which accepted appended
    # conclusions and a cleared top-level claims list.  Scoring policy below
    # is unchanged for structurally valid responses.
    contract = validate_aggregate(body)
    raw_parts = body.get("subanswers") if isinstance(body, dict) else None
    actual_parts = (
        len(raw_parts)
        if isinstance(raw_parts, list)
        else (1 if isinstance(body, dict) else 0)
    )
    shape_ok = actual_parts == expected_count
    if not contract["ok"]:
        return _failed_row(case, body, elapsed, contract, shape_ok)
    parts = body.get("subanswers", [body])
    shape_ok = len(parts) == expected_count
    cards = {c["id"]: c for c in body["citations"]}
    scoring_errors = _scoring_precondition_errors(parts, body)
    if scoring_errors:
        return _failed_row(case, body, elapsed, contract, shape_ok, scoring_errors)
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
    summary_ok = contract["ok"] and bool(body["answer"].strip())
    visible_ok = all(row["visible_ok"] for row in rows)
    status_ok = body["status"] == target
    correct = (
        shape_ok
        and contract["ok"]
        and status_ok
        and summary_ok
        and visible_ok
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
        "expected": expected,
        "expected_parts": expected_count,
        "category": _category(case),
        "shape_ok": shape_ok,
        "visible_ok": visible_ok,
        "status_ok": status_ok,
        "aggregate_ok": contract["ok"],
        "summary_ok": summary_ok,
        "ok": correct,
        "unscored_gaps": 0 if shape_ok else expected.count(None),
        "errors": sum(bool(r["sources"]) or r["status"] == "answered" for r in gaps),
        "contract_ok": contract["ok"],
        "contract_version": contract["version"],
        "contract_failures": contract["failures"],
        "contract_failed_fields": contract["failed_fields"],
        "scoring_errors": [],
        "scoring_failed_fields": [],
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
        eval_auth.require_admin(client)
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
