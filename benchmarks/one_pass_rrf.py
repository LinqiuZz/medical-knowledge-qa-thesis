"""Deterministic offline paired benchmark for #148 one-pass three-channel RRF.

The benchmark uses the frozen retrieval100 fixture database and cases.  It supplies
the same deterministic pseudo-vector and graph channels to both arms; only the
``HEARTQA_THREE_WAY_RRF`` switch differs.  No network, model, or paid API is used.
The report is a mechanism/regression check on public fixtures; the separate
evaluation report records the real Neo4j/WeMM measurement.
"""

from __future__ import annotations

import argparse
from contextlib import nullcontext
import hashlib
import json
import math
import os
import re
from pathlib import Path
from time import perf_counter

from app import recall, vector_index, workflow
from app.models import Question
from benchmarks.retrieval import FILES, ROOT, frozen, frozen_database, key

DEFAULT_MODES = ("fusion", "hybrid")
DEFAULT_BUDGETS = (16, 8)
DIM = 64


def _stable_vector(text: str) -> list[float]:
    """Hash character unigrams/bigrams into a small deterministic vector."""
    clean = re.sub(r"\s+", "", text.lower())
    vector = [0.0] * DIM
    for size in (1, 2):
        for start in range(max(0, len(clean) - size + 1)):
            gram = clean[start : start + size]
            digest = hashlib.blake2b(gram.encode("utf8"), digest_size=8).digest()
            value = int.from_bytes(digest, "big")
            vector[value % DIM] += 1.0 if (value >> 8) & 1 else -1.0
    norm = math.sqrt(sum(value * value for value in vector))
    return [value / norm for value in vector] if norm else vector


def _cosine(left: list[float], right: list[float]) -> float:
    return sum(a * b for a, b in zip(left, right))


def deterministic_vector_search(text, cards, limit, reading=False):
    """Return a deterministic pseudo-vector ranking without an embedding service."""
    query = _stable_vector(text)
    ranked = []
    for pid, card in cards.items():
        body = " ".join(
            str(part)
            for part in (card.get("summary", ""), *(card.get("entities") or []))
        )
        ranked.append((-_cosine(query, _stable_vector(body)), key(card), pid))
    ranked.sort()
    hits = [pid for _, _, pid in ranked[:limit]]
    return hits, {
        "status": "ready",
        "model": "deterministic-template",
        "total": len(cards),
        "indexed": len(cards),
        "candidates": len(hits),
    }


class DeterministicGraph:
    """Deterministic graph adapter used only by this offline benchmark."""

    def __init__(self, cards):
        self.cards = cards

    def retrieve(self, anchors, revisions, limit):
        ranked = []
        for pid, card in self.cards.items():
            entities = set(card.get("entities") or [])
            score = sum(1 for anchor in anchors if anchor in entities)
            if score:
                ranked.append((-score, key(card), pid))
        ranked.sort()
        return [{"id": pid, "paths": []} for _, _, pid in ranked[:limit]]


def _keys(cards, ids):
    return sorted(key(cards[pid]) for pid in ids if pid in cards)


def _identity(cards, pid):
    # Missing citations must not disappear from paired comparisons. Never
    # publish an unrecognized raw value in an aggregate report.
    if pid in cards:
        return key(cards[pid])
    return "unpublished:" + hashlib.sha256(repr(pid).encode()).hexdigest()


def _parts(result):
    """Return retrieval parts: subanswers for compound questions, else the result."""
    subanswers = result.get("subanswers")
    if isinstance(subanswers, list) and subanswers:
        return subanswers
    return [result]


def _unit_stats(part, cards, index):
    trace = part.get("trace") or {}
    channels = trace.get("retrieved_by") or {}
    fusion = trace.get("fusion") or {}
    raw_union = set()
    for name in ("bm25", "vector", "graph"):
        raw_union.update(channels.get(name) or [])
    final_ids = trace.get("final_candidates") or []
    eligible = {
        pid
        for pid, reason in (trace.get("evidence_filter") or {}).items()
        if reason == "eligible"
    }
    return {
        "index": index,
        "status": part.get("status"),
        "raw_union": _keys(cards, raw_union),
        "final": _keys(cards, final_ids),
        "eligible": _keys(cards, eligible),
        "triggered": fusion.get("strategy") == "three_way_rrf",
        "raw_hits": {
            name: [_identity(cards, pid) for pid in channels.get(name) or []]
            for name in ("bm25", "vector", "graph")
        },
        "fused": _keys(cards, fusion.get("ids") or []),
        "api_calls": sum((trace.get("retrieval_api_calls") or {}).values()),
    }


def _score(case, result, cards, elapsed_ms):
    gold = set(case.get("gold") or [])
    units = [
        _unit_stats(part, cards, index)
        for index, part in enumerate(_parts(result), 1)
    ]
    if len(units) == 1:
        primary = units[0]
        raw_union = primary["raw_union"]
        final = primary["final"]
        eligible = primary["eligible"]
        triggered = primary["triggered"]
        raw_hits = primary["raw_hits"]
        fused = primary["fused"]
        api_calls = primary["api_calls"]
    else:
        raw_union = sorted(set().union(*(set(unit["raw_union"]) for unit in units)))
        final = sorted(set().union(*(set(unit["final"]) for unit in units)))
        eligible = sorted(set().union(*(set(unit["eligible"]) for unit in units)))
        triggered = sum(unit["triggered"] for unit in units)
        raw_hits = {
            name: sorted(
                set().union(*(set(unit["raw_hits"][name]) for unit in units))
            )
            for name in ("bm25", "vector", "graph")
        }
        fused = sorted(set().union(*(set(unit["fused"]) for unit in units)))
        api_calls = sum(unit["api_calls"] for unit in units)
    citations = result.get("citations") or []
    cited = {citation.get("id") for citation in citations}
    direct = {
        pid
        for claim in result.get("claims") or []
        for pid in claim.get("citations") or []
    }
    valid = {
        pid
        for pid in direct & cited
        if pid in cards
        and key(cards[pid]) in gold
        and all(
            claim.get("text") == cards[pid]["summary"]
            for claim in result.get("claims") or []
            if pid in (claim.get("citations") or [])
        )
    }
    correct = {key(cards[pid]) for pid in valid}
    wrong = bool(direct - valid)
    ok = result.get("status") == case.get("status") and correct == gold and not wrong
    return {
        "id": case["id"],
        "status": result.get("status"),
        "gold": sorted(gold),
        "raw_union": raw_union,
        "final": final,
        "eligible": eligible,
        "direct": _keys(cards, direct),
        "invalid_direct": sorted(_identity(cards, pid) for pid in direct - valid),
        "triggered": triggered,
        "raw_hits": raw_hits,
        "fused": fused,
        "ok": bool(ok),
        "wrong": wrong,
        "api_calls": api_calls,
        "ms": round(elapsed_ms, 3),
        "subquestions": units,
    }


def _citation_delta(old, new):
    """Count per-case evidence keys, even when both answers already failed."""
    if old["id"] != new["id"] or old["gold"] != new["gold"]:
        raise ValueError("citation comparison requires an identical question and gold")
    before, after = set(old["invalid_direct"]), set(new["invalid_direct"])
    return {"added": sorted(after - before), "removed": sorted(before - after)}


def _regressions(pairs):
    return {
        "lost_pass": sum(p["old"]["ok"] and not p["new"]["ok"] for p in pairs),
        "new_wrong_cases": sum(not p["old"]["wrong"] and p["new"]["wrong"] for p in pairs),
        "added_invalid_direct": sum(len(p["citation_delta"]["added"]) for p in pairs),
        "removed_invalid_direct": sum(len(p["citation_delta"]["removed"]) for p in pairs),
        "added_invalid_direct_ids": [
            p["id"] for p in pairs if p["citation_delta"]["added"]
        ],
    }


def _same_input_units(old, new):
    old_units = old.get("subquestions") or []
    new_units = new.get("subquestions") or []
    if len(old_units) != len(new_units):
        return [False] * max(len(old_units), len(new_units))
    return [
        old_unit["raw_hits"] == new_unit["raw_hits"]
        for old_unit, new_unit in zip(old_units, new_units)
    ]


def _changed_subquestions(old, new, case_id):
    old_units = old.get("subquestions") or []
    new_units = new.get("subquestions") or []
    if len(old_units) != len(new_units):
        return [{"case": case_id, "subquestion": None, "old": None, "new": None}]
    return [
        {
            "case": case_id,
            "subquestion": old_unit.get("index", index),
            "old": old_unit["final"],
            "new": new_unit["final"],
        }
        for index, (old_unit, new_unit) in enumerate(zip(old_units, new_units), 1)
        if old_unit["final"] != new_unit["final"]
    ]

def _ratio(numerator, denominator):
    return round(numerator / denominator, 4) if denominator else None


def _summarize(rows):
    positive = [row for row in rows if row["gold"]]
    times = sorted(row["ms"] for row in rows)
    p95 = times[math.ceil(0.95 * len(times)) - 1] if times else None
    p50 = times[math.ceil(0.50 * len(times)) - 1] if times else None
    return {
        "n": len(rows),
        "positive": len(positive),
        "subquestions": sum(len(row.get("subquestions") or []) for row in rows),
        "triggered": sum(row["triggered"] for row in rows),
        "passed": sum(row["ok"] for row in rows),
        "positive_passed": sum(row["ok"] for row in positive),
        "candidate_union_recall": _ratio(
            sum(len(set(row["gold"]) & set(row["raw_union"])) for row in rows),
            sum(len(row["gold"]) for row in rows),
        ),
        "final_candidate_recall": _ratio(
            sum(len(set(row["gold"]) & set(row["final"])) for row in rows),
            sum(len(row["gold"]) for row in rows),
        ),
        "eligible_recall": _ratio(
            sum(len(set(row["gold"]) & set(row["eligible"])) for row in rows),
            sum(len(row["gold"]) for row in rows),
        ),
        "direct_recall": _ratio(
            sum(len(set(row["gold"]) & set(row["direct"])) for row in rows),
            sum(len(row["gold"]) for row in rows),
        ),
        "complete_union": sum(set(row["gold"]) <= set(row["raw_union"]) for row in positive),
        "complete_final": sum(set(row["gold"]) <= set(row["final"]) for row in positive),
        "wrong_answer": sum(row["wrong"] for row in rows),
        "api_calls": sum(row["api_calls"] for row in rows),
        "p50_ms": p50,
        "p95_ms": p95,
    }


def _run_arm(case, cards, mode, budget, enabled):
    previous = os.environ.get("HEARTQA_THREE_WAY_RRF")
    os.environ["HEARTQA_THREE_WAY_RRF"] = "1" if enabled else "0"
    try:
        question = Question(
            question=case["question"],
            mode=mode,
            decision="local",
            semantic=True,
            rerank=False,
            generator="extract",
            candidate_limit=budget,
            save_history=False,
        )
        start = perf_counter()
        result = workflow.answer(question, recall.Recall(DeterministicGraph(cards)))
        elapsed_ms = (perf_counter() - start) * 1000
    finally:
        if previous is None:
            os.environ.pop("HEARTQA_THREE_WAY_RRF", None)
        else:
            os.environ["HEARTQA_THREE_WAY_RRF"] = previous
    return _score(case, result, cards, elapsed_ms)


def evaluate(cases, cards, modes, budgets):
    previous_search = vector_index.search
    vector_index.search = deterministic_vector_search
    try:
        out = {}
        for mode in modes:
            for budget in budgets:
                label = f"{mode}{budget}"
                pairs = []
                for index, case in enumerate(cases):
                    enabled_first = bool(index % 2)
                    first = _run_arm(case, cards, mode, budget, enabled_first)
                    second = _run_arm(case, cards, mode, budget, not enabled_first)
                    old, new = (second, first) if enabled_first else (first, second)
                    same_units = _same_input_units(old, new)
                    changed_units = _changed_subquestions(old, new, case["id"])
                    pairs.append(
                        {
                            "id": case["id"],
                            "active": new["triggered"],
                            "same_input": all(same_units),
                            "same_input_units": same_units,
                            "final_changed_subquestions": changed_units,
                            "citation_delta": _citation_delta(old, new),
                            "old": old,
                            "new": new,
                        }
                    )
                old_rows = [pair["old"] for pair in pairs]
                new_rows = [pair["new"] for pair in pairs]
                changed_units = [
                    change
                    for pair in pairs
                    for change in pair["final_changed_subquestions"]
                ]
                changes = list(dict.fromkeys(change["case"] for change in changed_units))
                out[label] = {
                    "mode": mode,
                    "candidate_limit": budget,
                    "old": _summarize(old_rows),
                    "new": _summarize(new_rows),
                    "paired": {
                        **_regressions(pairs),
                        "active": sum(pair["active"] for pair in pairs),
                        "same_input": all(pair["same_input"] for pair in pairs),
                        "same_input_units": sum(pair["same_input_units"].count(True) for pair in pairs),
                        "subquestion_units": sum(len(pair["same_input_units"]) for pair in pairs),
                        "final_changed": len(changed_units),
                        "final_changed_ids": changes,
                        "final_changed_subquestions": changed_units,
                        "added": sorted(
                            {
                                item
                                for pair in pairs
                                for item in set(pair["new"]["final"]) - set(pair["old"]["final"])
                            }
                        ),
                        "lost": sorted(
                            {
                                item
                                for pair in pairs
                                for item in set(pair["old"]["final"]) - set(pair["new"]["final"])
                            }
                        ),
                    },
                    "rows": pairs,
                }
        return out
    finally:
        vector_index.search = previous_search


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--modes", nargs="+", choices=DEFAULT_MODES, default=list(DEFAULT_MODES))
    parser.add_argument("--budgets", nargs="+", type=int, default=list(DEFAULT_BUDGETS))
    parser.add_argument("--limit", type=int, default=None, help="run only the first N cases")
    parser.add_argument("--order-proof", action="store_true",
                        help="apply the offline order evidence check identically to both arms")
    parser.add_argument("--fail-on-regression", action="store_true",
                        help="exit nonzero on input drift, lost passes or new invalid direct citations")
    parser.add_argument("--output", type=Path, default=ROOT / "runtime" / "one-pass-rrf")
    args = parser.parse_args(argv)
    cases = frozen()
    if args.limit is not None:
        cases = cases[: args.limit]
    args.output.mkdir(parents=True, exist_ok=True)
    from benchmarks import order_evidence

    with frozen_database() as (_, cards), (
        order_evidence.experiment() if args.order_proof else nullcontext()
    ):
        report = evaluate(cases, cards, args.modes, args.budgets)
    payload = {
        "issue": 148,
        "kind": "deterministic-offline-paired",
        "order_proof": args.order_proof,
        "cases": len(cases),
        "inputs": dict(FILES),
        "channels": {
            "bm25": "frozen SQLite FTS5 via store.lexical",
            "vector": "deterministic hashed character-vector mock",
            "graph": "deterministic entity-overlap mock",
        },
        "results": report,
    }
    path = args.output / "one-pass-rrf.json"
    path.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf8")
    for label, item in report.items():
        old, new, paired = item["old"], item["new"], item["paired"]
        print(
            f"{label}: n={old['n']} active={paired['active']} "
            f"passed {old['passed']}->{new['passed']} "
            f"changed={paired['final_changed']} same_input={paired['same_input']} "
            f"lost_pass={paired['lost_pass']} added_invalid={paired['added_invalid_direct']} "
            f"api_calls={old['api_calls']}->{new['api_calls']}"
        )
    print(f"wrote {path}")
    if args.fail_on_regression and (not cases or any(
        not p["same_input"] or p["lost_pass"] or p["new_wrong_cases"] or p["added_invalid_direct"]
        for p in (item["paired"] for item in report.values())
    )):
        raise SystemExit(1)


if __name__ == "__main__":
    main()
