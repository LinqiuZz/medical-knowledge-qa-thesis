"""Synthetic channel rankings, no network or external index."""
from contextlib import nullcontext
from types import SimpleNamespace

import pytest

from app import recall
from app.models import Question


def run(monkeypatch, mode="fusion", *, graph=("z", "v"), intent="property", vector=("x", "c", "d", "v")):
    monkeypatch.setattr(recall.store, "database", nullcontext)
    monkeypatch.setattr(recall.store, "request_active_ids", lambda db: {"r"})
    monkeypatch.setattr(recall.store, "lexical", lambda *a: ["a", "b", "e", "f"])
    monkeypatch.setattr(recall.vector_index, "search", lambda *a: (list(vector), {"status": "ready"}))
    monkeypatch.setattr(recall, "route", lambda *a, **kw: {"mode": "fusion" if mode == "auto" else mode})
    monkeypatch.setattr(recall.sag2, "search", lambda db, text, pool, *a, **kw: pool)

    def retrieve(*args):
        if graph is None:
            raise recall.GraphUnavailable("offline")
        return [{"id": pid, "paths": []} for pid in graph]

    q = Question(question="probe", mode=mode, candidate_limit=4, semantic=True, rerank=False)
    query = SimpleNamespace(ids=["term"], path=None, intent=intent, context=[])
    cards = {p: {"id": p, "entities": ["term"]} for p in "abcdefxvz"}
    trace = {}
    recall.collect(q, recall.Recall(SimpleNamespace(retrieve=retrieve)), query, {"r": {}},
                   {"term": {"aliases": []}}, cards, trace)
    return trace


@pytest.mark.parametrize("mode", ["fusion", "hybrid"])
def test_one_pass_uses_original_ranks_and_ledger(monkeypatch, mode):
    monkeypatch.delenv("HEARTQA_THREE_WAY_RRF", raising=False)
    before = run(monkeypatch, mode)
    assert "v" in before["fusion"]["round1_truncated"]["vector"]
    assert before["fusion"]["contributors"]["v"] == ["graph"]
    monkeypatch.setenv("HEARTQA_THREE_WAY_RRF", "1")
    after = run(monkeypatch, mode)
    assert after["final_candidates"] == ["v", "a", "x", "z"]
    assert after["fusion"]["contributors"]["v"] == ["vector", "graph"]
    assert after["fusion"]["vector"] == len(after["fusion"]["raw_hits"]["vector"])
    assert "round1_survived" not in after["fusion"]
    entry = next(e for e in after["recall_ledger"]["entries"] if e["stage"] == "fusion")
    assert entry["detail"]["strategy"] == "three_way_rrf"
    assert entry["detail"]["inputs"] == after["fusion"]["raw_hits"]


@pytest.mark.parametrize("options", [
    {"graph": ()}, {"mode": "auto", "graph": None}, {"intent": "definition"},
    {"intent": "chain"}, {"vector": ()},
])
def test_other_paths_preserve_order_and_provenance(monkeypatch, options):
    monkeypatch.delenv("HEARTQA_THREE_WAY_RRF", raising=False)
    before = run(monkeypatch, **options)
    monkeypatch.setenv("HEARTQA_THREE_WAY_RRF", "1")
    after = run(monkeypatch, **options)
    for key in ("fusion", "final_candidates", "retrieved_by", "fallback"):
        assert before.get(key) == after.get(key)


def test_duplicate_votes_do_not_change_rank_or_budget():
    ids, trace = recall._three_way_rrf(["a", "a", "b"], ["x", "b"], [{"id": "y"}], 2)
    assert ids == ["b", "a"]
    assert trace["inputs"]["lexical"] == ["a", "b"]
    assert trace["raw_hits"]["lexical"] == ["a", "a", "b"]
