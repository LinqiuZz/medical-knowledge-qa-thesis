"""Probe the real SDK, score frozen cases, and run the offline RAG baseline."""

import argparse
import hashlib
import json
import os
import platform
import secrets
import subprocess
import tempfile
from collections.abc import Mapping
from datetime import datetime, timezone
from importlib.metadata import version
from pathlib import Path
from statistics import median
from time import perf_counter

import httpx

from app import dsh, review

from . import eval_auth
from .aggregate_contract import validate as validate_aggregate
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
        "aggregate_ok": contract["ok"],
        "visible_ok": visible_ok,
        "status_ok": status_ok,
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
    if not isinstance(row, Mapping) or type(row.get("ok")) is not bool:
        return False
    if row.get("contract_ok") is not True or row.get("aggregate_ok") is not True:
        return False
    if type(row.get("scoring_errors")) is not list or row["scoring_errors"] != []:
        return False
    for field in ("shape_ok", "summary_ok", "visible_ok"):
        if row.get(field) is not True:
            return False
    errors = row.get("errors")
    unscored = row.get("unscored_gaps")
    expected_parts = row.get("expected_parts")
    parts = row.get("parts")
    expected = row.get("expected")
    if type(errors) is not int or errors != 0:
        return False
    if type(unscored) is not int or unscored != 0:
        return False
    if type(expected_parts) is not int or expected_parts < 1:
        return False
    if not isinstance(parts, list) or len(parts) != expected_parts:
        return False
    if not isinstance(expected, list):
        return False
    if row.get("category") == "boundary":
        return row["ok"] is True and all(
            isinstance(part, Mapping)
            and part.get("visible_ok") is True
            and isinstance(part.get("sources"), list)
            and part["sources"] == []
            for part in parts
        )
    if len(expected) != expected_parts:
        return False
    if row["ok"] is not True and row.get("category") not in {"complete", "mixed"}:
        return False
    false_reject = False
    answered = 0
    for gold, part in zip(expected, parts, strict=True):
        if not isinstance(part, Mapping):
            return False
        if part.get("visible_ok") is not True:
            return False
        sources = part.get("sources")
        if not isinstance(sources, list) or any(not isinstance(item, str) for item in sources):
            return False
        if part.get("gold") != gold:
            return False
        if gold is None:
            if part.get("status") != "insufficient" or sources:
                return False
        elif part.get("status") == "answered":
            if sources != [gold] or part.get("decision") != "accept":
                return False
            answered += 1
        elif not (
            part.get("status") == "insufficient"
            and part.get("decision") == "reject"
            and not sources
        ):
            return False
        if gold is not None and part.get("decision") == "reject":
            false_reject = True
    derived = (
        "answered"
        if answered == len(row["parts"])
        else "partial"
        if answered
        else "insufficient"
    )
    if row.get("status") != derived:
        return False
    return True if row["ok"] is True else false_reject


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
        for name in (
            "ECG_DB",
            "ECG_SEED_PROFILE",
            "NEO4J_URI",
            eval_auth.USER_ENV,
            eval_auth.PASSWORD_ENV,
        )
    }
    cases_for_suite = holdout if suite == "holdout" else cases
    try:
        with tempfile.TemporaryDirectory() as tmp:
            os.environ["ECG_DB"] = str(Path(tmp) / "offline.sqlite3")
            os.environ["ECG_SEED_PROFILE"] = "full"
            os.environ.pop("NEO4J_URI", None)
            os.environ[eval_auth.USER_ENV] = "dsh-offline-eval"
            os.environ[eval_auth.PASSWORD_ENV] = secrets.token_urlsafe(24)
            from fastapi.testclient import TestClient

            from app.main import app

            with TestClient(app) as client:
                eval_auth.provision_disposable_admin()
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
