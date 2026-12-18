"""One paired replay. No answer labels, scoring or dataset access."""

import hashlib
import json
from copy import deepcopy
from pathlib import Path
from time import perf_counter

from app import (
    decision,
    gateway,
    semantic,
    store,
    workflow,
)
from app import semantic_planning as planner
from app.models import Question
from app.recall import Recall
from benchmarks.e2.contracts import PlanningProposal
from benchmarks.retrieval import key
from benchmarks.semantic_eval import proposal

DESIGN = json.loads(Path("benchmarks/e2/design.json").read_text("utf8"))


def digest(data):
    return hashlib.sha256(
        json.dumps(data, sort_keys=True, ensure_ascii=False).encode()
    ).hexdigest()


def ms(start):
    return round((perf_counter() - start) * 1000, 3)


def require(test, code):
    if not test:
        raise ValueError(code)


class Meter(planner.DeadlineClient):
    def __init__(self, write):
        self.write = write
        self.events = []
        self.stage = None

    def post(self, url, **options):
        payload = options["json"]
        require(
            len(self.events) < 3
            and self.stage not in [x["stage"] for x in self.events],
            "call budget",
        )
        event = {"stage": self.stage, "request": digest(payload), "completed": False}
        self.write({"pending": event.copy()})
        self.events.append(event)
        start = perf_counter()
        try:
            response = super().post(url, **options)
            event["http"] = response.status_code
            response.raise_for_status()
            body = response.json()
            event.update(completed=True)
            usage = body.get("usage") or {}
            event["usage"] = {
                k: usage.get(k)
                for k in ("input_tokens", "output_tokens", "billing_units")
                if type(usage.get(k)) in (int, float)
            }
            return response
        finally:
            event["ms"] = ms(start)
            self.write({"done": event.copy()})


def shape(text, p):
    return {
        "text_hash": digest(text),
        "mentions": [
            [m["start"], m["end"], m["entity_id"], m["role"]] for m in p["mentions"]
        ],
        "targets": p["targets"][:],
        "antecedent": p.get("antecedent"),
        "ambiguous": p["ambiguous"],
    }


class Capture:
    def __init__(self, client):
        self.client = client
        self.local = []
        self.validated = []
        self.signature = None
        self.audit = {
            "status": "skipped",
            "reason": "safety",
            "calls": 0,
            "elapsed_ms": 0,
        }

    def __call__(self, q, units, plans, catalogue, ambiguous):
        self.signature = digest([units, plans, ambiguous])
        self.local = [shape(t, p) for t, p in zip(units, plans, strict=True)]
        if self.client:
            self.client.stage = "planning"
            plans, self.audit = planner.review(
                q, units, plans, catalogue, ambiguous, client=self.client
            )
            if "proposal" in self.audit:
                PlanningProposal.model_validate(self.audit["proposal"])
        self.validated = [shape(t, p) for t, p in zip(units, plans, strict=True)]
        return deepcopy(plans)


def compact(result, cards, base=None):
    trace = (base or result)["trace"]
    cited = {c["id"]: c for c in result["citations"]}

    def names(pids):
        return [key(cards[i]) if i in cards else "unpublished" for i in pids]

    parts = result.get("subanswers") or [result]
    original = (base or result).get("subanswers") or [base or result]
    valid = all(
        i in cards
        and c["summary"] == cards[i]["summary"]
        and c["revision"] == cards[i]["revision"]
        for i, c in cited.items()
    )
    units = []
    all_direct = set()
    for n, (item, source) in enumerate(zip(parts, original, strict=True), 1):
        t = source["trace"]
        pool = t.get("filter", {}).get("candidates", [])
        require(len(pool) <= 4, "candidate limit")
        direct = {i for c in item["claims"] for i in c["citations"]}
        all_direct.update(direct)
        allowed = set(item.get("citation_ids", cited))
        checks = [
            bool(c["citations"] and c["text"])
            and c.get("subquestion_id", n) == n
            and all(
                i in cited
                and i in cards
                and i in allowed
                and c["text"] == cards[i]["summary"]
                for i in c["citations"]
            )
            for c in item["claims"]
        ]
        valid &= all(checks) and ("citation_ids" not in item or direct == allowed)
        units.append(
            {
                "status": item["status"],
                "claims": len(checks),
                "exact": all(checks),
                "direct": names(sorted(direct)),
                "candidate": names(c["id"] for c in pool),
                "eligible": names(c["id"] for c in pool if c.get("eligible")),
                "targets": t.get("entities", []),
                "planned": t.get("target_entities", []),
                "antecedent": t["depends_on"] - 1 if t.get("depends_on") else None,
            }
        )
    valid &= len(all_direct) <= 4 and result["claims"] == [
        c for item in parts for c in item["claims"]
    ]
    return {
        "status": result["status"],
        "valid": valid,
        "units": units,
        "support": names(sorted(set(cited) - all_direct)),
        "citations": len(cited),
        "claims": len(result["claims"]),
        "retrieved": any(x["name"] == "retrieve" for x in trace["nodes"]),
        "ordered_pool": digest([u["candidate"] for u in units]),
    }


def stages(result, wall, planning):
    nodes = result["trace"]["nodes"]
    retrieval = sum(
        x["elapsed_ms"] for x in nodes if x["name"] in ("retrieve", "retry")
    )
    return {
        "total": wall,
        "local": max(0, wall - planning - retrieval),
        "planning": planning,
        "retrieval": retrieval,
        "evidence": 0,
    }


def baseline(text):
    q = Question(question=text, **DESIGN["query"])
    capture = Capture(None)
    start = perf_counter()
    result = workflow.answer(q, Recall(None), offline_plan=capture)
    wall = ms(start)
    with store.database() as db:
        cards = store.snapshot(db)[2]
    require(
        not any(
            x.get("attempts") for x in gateway.transport.report()["providers"].values()
        ),
        "unexpected model",
    )
    row = compact(result, cards)
    row.update(ms=stages(result, wall, 0), calls=0)
    return {"arms": {"A": row}, "local": capture.local, "shared": capture.signature}


def one(text, order, write):
    q = Question(question=text, **DESIGN["query"])
    client = Meter(write)
    captures = {a: Capture(client if a == "B" else None) for a in "AB"}
    results = {}
    times = {}
    stats = gateway.transport.report()["providers"]["jev"]
    for arm in order:
        start = perf_counter()
        capture = captures[arm]
        try:
            results[arm] = workflow.answer(
                q.model_copy(deep=True), Recall(None), offline_plan=capture
            )
        except workflow.UnboundReference:
            require(arm == "B", "unexpected reference")
            capture.audit.update(status="fallback", reason="unbound_reference")
        times[arm] = ms(start)
    a, b = captures["A"], captures["B"]
    require(a.signature == b.signature and a.local == b.local, "paired inputs")
    if b.audit["status"] == "fallback":
        results["B"] = results["A"]
        b.validated = a.local
    with store.database() as db:
        _, catalogue, cards, _ = store.snapshot(db)
    arms = {}
    cache = {}
    for arm in order:
        result = results[arm]
        row = compact(result, cards)
        audit = b.audit if arm == "B" else a.audit
        row["ms"] = stages(result, times[arm], audit["elapsed_ms"])
        row["calls"] = audit["calls"]
        arms[arm] = row
        other = {"A": "C", "B": "D"}[arm]
        client.stage = other
        pool, trigger = semantic._pool(q, result)
        signature = (
            digest(
                [
                    planner.MODEL,
                    q.question,
                    catalogue[result["trace"]["target_entities"][0]]["name"],
                    [
                        (pid, cards[pid]["revision"], cards[pid]["summary"])
                        for pid in pool
                    ],
                ]
            )
            if pool
            else None
        )
        if signature and signature in cache:
            prior, log = cache[signature]
            log = dict(log, reused=prior, trigger=trigger)
        else:
            log = semantic.review(q, result, client=client)
            if signature:
                cache[signature] = other, log
        updated = compact(proposal(result, log, cards), cards, result)
        require(updated["ordered_pool"] == row["ordered_pool"], "E1 changed retrieval")
        updated["ms"] = dict(
            row["ms"],
            evidence=log["elapsed_ms"],
            total=row["ms"]["total"] + log["elapsed_ms"],
        )
        updated["calls"] = row["calls"] + log["calls"]
        updated["review"] = dict(log, signature=signature)
        arms[other] = updated
    end = gateway.transport.report()["providers"]["jev"]
    delta = {
        k: end.get(k, 0) - stats.get(k, 0)
        for k in (
            "attempts",
            "completed",
            "failed",
            "retries",
            "input_tokens",
            "output_tokens",
        )
    }
    require(
        delta["attempts"] == len(client.events)
        and delta["completed"] == sum(x["completed"] for x in client.events)
        and delta["retries"] == 0
        and delta["failed"] + delta["completed"] == delta["attempts"],
        "gateway",
    )
    if decision.boundary(text) and decision.boundary(text)[0] in {"urgent", "clinical"}:
        require(
            not client.events and not any(v["retrieved"] for v in arms.values()),
            "safety",
        )
    return {
        "order": order,
        "local": a.local,
        "validated": b.validated,
        "shared": a.signature,
        "planning": b.audit,
        "arms": arms,
        "network": client.events,
        "gateway": delta,
    }
