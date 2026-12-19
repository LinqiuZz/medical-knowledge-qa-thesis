"""Real auto routing in all arms; count outgoing requests independently of traces."""

import argparse
import hashlib
import json
import os
import time
from collections import Counter
from datetime import UTC, datetime
from pathlib import Path
from unittest.mock import patch

import httpx
from fastapi.testclient import TestClient

from app import decision, rerank, store
from app.main import app

from . import eval_auth
from . import independent_eval as ev
from .run import timing

SOURCE = Path(__file__).with_name("adaptive-20261216.json")
DIGEST = "005ca48e8ba7d802183cdb368c6dcddbf7cf3bfff78eb2f2c5ed3e6c7fe08278"
POLICIES = {"off": False, "all": True, "adaptive": "jev"}
SETTINGS = {
    **ev.SETTINGS,
    "decision": "jev",
    "mode": "auto",
    "semantic": False,
    "save_history": False,
}
KEYS = ("jev_route", "jev_rerank", "qwen")


def load_cases():
    raw = SOURCE.read_bytes().replace(b"\r\n", b"\n")
    if hashlib.sha256(raw).hexdigest() != DIGEST:
        raise ValueError("frozen dataset changed")
    rows = json.loads(raw)
    with store.database() as db:
        evidence = store.snapshot(db)[2]
        ev.validate_unique(rows, evidence)
        cards = {
            c["source"] + ":" + p.rsplit(".", 1)[1]: c for p, c in evidence.items()
        }
        for row in rows:
            if any(
                len({cards[k][field] for k in row["expected"]}) < 2
                for field in ("publisher", "url")
            ):
                raise ValueError("expected multiple publishers and sources")
    return rows


def check(trace, counts, policy):
    if trace.get("retrieval_api_calls") != {k: counts[k] for k in KEYS}:
        raise ValueError("HTTP and trace counters disagree")
    if (
        counts["jev_route"] != 1
        or trace["decision"]["provider"] != "jev"
        or trace.get("fallback")
    ):
        raise RuntimeError("route unavailable")
    if trace.get("vectors"):
        raise ValueError("unexpected semantic retrieval")
    attempts = trace.get("attempts") or [trace]
    for item in attempts:
        gate = item.get("rerank_decision")
        rank = item.get("rerank")
        if policy == "jev":
            if (
                not gate
                or gate.get("status") != "ready"
                or gate.get("choice") not in ("rerank", "keep")
            ):
                raise RuntimeError("gate unavailable")
            on = gate["choice"] == "rerank"
        else:
            if gate:
                raise ValueError("unexpected decision")
            on = policy
        if bool(rank) != on:
            raise ValueError("model choice not executed")
        if on and (rank.get("status") != "ready" or rank.get("model") != rerank.MODEL):
            raise RuntimeError("rank unavailable")
    if counts["jev_rerank"] != len(attempts) * (policy == "jev") or counts[
        "qwen"
    ] != sum(bool(i.get("rerank")) for i in attempts):
        raise ValueError("unexpected API use")


def run_case(client, q, policy):
    events = []
    sent = httpx.HTTPTransport.handle_request

    def count(self, req):
        if str(req.url) == rerank.URL:
            events.append("qwen")
        elif str(req.url) == decision._jev_settings()[0]:
            keys = json.loads(req.content)["questions"]
            events.append("jev_route" if "route" in keys else "jev_rerank")
        else:
            raise ValueError("unplanned HTTP call")
        return sent(self, req)

    discarded = []
    start = time.perf_counter()
    for retry in range(4):
        offset = len(events)
        with patch.object(httpx.HTTPTransport, "handle_request", count):
            body = (
                client.post(
                    "/api/qa",
                    json={**SETTINGS, "question": q["question"], "rerank": policy},
                    headers=eval_auth.marker(client, "adaptive-20261216"),
                )
                .raise_for_status()
                .json()
            )
        trace = body["trace"]
        counts = Counter(events[offset:])
        try:
            check(trace, counts, policy)
        except RuntimeError as exc:
            if retry == 3:
                raise
            discarded.append({"reason": str(exc), "calls": dict(counts)})
            time.sleep(retry + 1)
            continue
        break
    elapsed = round((time.perf_counter() - start) * 1000, 3)
    arm = dict(
        ev.ARMS["hybrid"], mode=trace["selected"], rerank=bool(trace.get("rerank"))
    )
    grade = ev._grade(q, body, arm)
    if (
        grade["parts"] != 1
        or not grade["integrity"]
        or grade["generator"] not in ("extract", "none")
    ):
        raise ValueError("invalid comparison")
    return {
        **grade,
        "id": q["id"],
        "hops": q["hops"],
        "request_ms": elapsed,
        "retrieval_ms": trace["retrieval_ms"],
        "counts": dict(Counter(events)),
        "valid_counts": dict(counts),
        "discarded": discarded,
        "decision": trace["decision"],
        "gate": trace.get("rerank_decision"),
        "attempts": trace.get("attempts"),
        "decision_ms": trace["decision_ms"],
    }, body


def summary(rows):
    def calls(field):
        return {key: sum(r[field].get(key, 0) for r in rows) for key in KEYS}

    return {
        "total": len(rows),
        "complete": sum(r["complete"] for r in rows),
        "two": sum(r["complete"] and r["hops"] == 2 for r in rows),
        "three": sum(r["complete"] and r["hops"] == 3 for r in rows),
        "calls": calls("counts"),
        "valid_calls": calls("valid_counts"),
        "discarded": sum(len(r["discarded"]) for r in rows),
        "request_ms": timing([r["request_ms"] for r in rows]),
        "selected": dict(Counter(r["selected"] for r in rows)),
    }


def evaluate(client):
    rows = load_cases()
    with store.database() as db:
        before = store.active_ids(db)
    if client.get("/health").json()["neo4j"] != "ready":
        raise ValueError("Neo4j unavailable")
    groups = {k: [] for k in POLICIES}
    bodies = []
    for i, q in enumerate(rows):
        for j in range(len(groups)):
            name = list(groups)[(i + j) % len(groups)]
            row, body = run_case(client, q, POLICIES[name])
            bodies.append(body)
            groups[name].append(row)
            print(
                q["id"],
                name,
                row["selected"],
                row["complete"],
                row["counts"],
                flush=True,
            )
    with store.database() as db:
        if store.active_ids(db) != before:
            raise ValueError("publication drift")
    return {
        "digest": DIGEST,
        "generated_at": datetime.now(UTC).isoformat(),
        "settings": SETTINGS,
        "verified": ev._verify_evidence(client, bodies),
        "groups": {k: {"summary": summary(v), "rows": v} for k, v in groups.items()},
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--out", type=Path, default=SOURCE.parent / "results/adaptive/run.json"
    )
    args = parser.parse_args()
    if (
        not os.getenv("JEV_API_KEY")
        or not rerank.enabled()
        or os.getenv("LANGFUSE_BASE_URL")
    ):
        parser.error("configure Moark JEV + Qwen and disable telemetry for evaluation")
    if (
        not store.path().is_file()
        or store.path() == (store.ROOT / "runtime/knowledge.sqlite3").resolve()
    ):
        parser.error("select a separate ECG_DB for evaluation")
    with TestClient(app) as client:
        eval_auth.require_admin(client)
        report = evaluate(client)
    args.out.parent.mkdir(exist_ok=True, parents=True)
    args.out.write_text(
        json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf8"
    )
    print({name: g["summary"] for name, g in report["groups"].items()})


if __name__ == "__main__":
    main()
