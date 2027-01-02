"""Only synthetic aliases and published in-memory evidence are needed."""

import pytest

from app import chain, recall, sag2, store
from benchmarks.sag2_pool import compare


def graph(ambiguous=False):
    cards = {pid: dict(id=pid, kind="definition", summary=pid, excerpt=pid, entities=[pid],
                       relations=[], source=pid) for pid in ("x", "y", "z", "n", "a", "b", "c")}
    cards["a"]["relations"] = [dict(subject="a", predicate="edge", object="b")]
    if ambiguous:
        cards["c"]["relations"] = [dict(subject="a", predicate="edge", object="c")]
    return store.Evidence(cards)


def search(monkeypatch, initial, *, wide=True, ambiguous=False, k=4):
    monkeypatch.delenv("HEARTQA_SAG2_EARLY_STOP", raising=False)
    monkeypatch.setattr(sag2, "activation", lambda *args, **kwargs: [])
    monkeypatch.setattr(sag2, "expand", lambda *args, **kwargs: ([], []))
    trace = {}
    plan = chain.Plan((chain.Step("edge"),), None)
    final = sag2.search(None, "a", initial, ["a"], "chain", graph(ambiguous),
                        {"a": {"aliases": []}, "b": {"aliases": []}}, k,
                        plan, trace, prescreen=wide)
    return final, trace["expansion"]


def test_deeper_lexical_hit_enters_fixed_pool(monkeypatch):
    raw = ["x", "y", "z", "n", "a", "b", "a"]
    base, old = search(monkeypatch, raw[:4], wide=False)
    final, trace = search(monkeypatch, raw)
    assert "prescreen" not in old and "a" not in base
    assert len(set(final)) == len(final) == 4 and {"a", "b"} <= set(final)
    stage = trace["prescreen"]
    assert stage["lexical"] == raw[:6] and stage["seed_pool"] == ["a", "b"]
    assert stage["final"] == final
    assert set(stage["dropped"]) == set(raw) - set(final)
    assert raw[-1] == "a"


def test_wide_snapshot_never_resolves_a_published_fork(monkeypatch):
    raw = ["x", "y", "z", "n", "a", "b"]
    base, _ = search(monkeypatch, raw[:4], wide=False, ambiguous=True)
    actual, trace = search(monkeypatch, raw, ambiguous=True)
    assert actual == base
    assert trace["prescreen"]["fallback"] == "ambiguous_or_missing_edge"


def test_limit_applies_before_deduplication(monkeypatch):
    final, trace = search(monkeypatch, ["x"] * 100 + ["a", "b"])
    assert final == ["x"] and trace["prescreen"]["lexical"] == ["x"]


def test_control_and_wide_have_independent_lexical_cache_keys(monkeypatch):
    from contextlib import nullcontext
    from app.models import Question
    from app.planning import QueryPlan

    assert sag2.wide_initial.get() is False
    calls = []
    evidence = graph()
    catalogue = {"a": {"aliases": ["a"]}}
    request = Question(question="a", mode="sag2", decision="local", semantic=False,
                       candidate_limit=4, generator="extract")
    query = QueryPlan(["a"], "chain", None, None, None, chain.Plan((chain.Step("edge"),), None))
    shared = recall.Recall(None)
    monkeypatch.setattr(store, "database", lambda: nullcontext(None))
    monkeypatch.setattr(store, "request_active_ids", lambda db: {"r"})
    monkeypatch.setattr(store, "lexical", lambda db, text, limit, *args: calls.append(limit) or [])
    monkeypatch.setattr(recall, "route", lambda q, *args, **kwargs: {"mode": q.mode})
    for wide, mode in [(False, "sag2"), (True, "sag2"), (True, "rag"), (False, "sag2")]:
        token = sag2.wide_initial.set(wide)
        try:
            trace = {}
            recall.collect(request.model_copy(update={"mode": mode}), shared, query, {"r": {}},
                           catalogue, evidence, trace)
            assert ("prescreen" in trace.get("expansion", {})) == (wide and mode == "sag2")
        finally:
            sag2.wide_initial.reset(token)
    assert calls == [4, 100] and not sag2.wide_initial.get()


def test_paired_scorer_rejects_drift():
    row = dict(case="x", plans=[1], lexical=[["a", "b"]])
    with pytest.raises(ValueError, match="prefix"):
        compare([row], [dict(row, lexical=[["b", "a"]])])
    with pytest.raises(ValueError, match="plan drift"):
        compare([row], [dict(row, plans=[2])])
    with pytest.raises(ValueError, match="repeated"):
        compare([row, row], [row, row])


def test_full_three_hop_proof_cannot_be_displaced_by_expansion(monkeypatch):
    monkeypatch.delenv("HEARTQA_SAG2_EARLY_STOP", raising=False)
    chain_ids = ["a", "b", "c", "d"]
    cards = {
        pid: dict(id=pid, kind="definition", summary=pid, excerpt=pid, entities=[pid],
                  relations=[], source=pid)
        for pid in ["noise", *chain_ids]
    }
    for a, b in zip(chain_ids, chain_ids[1:]):
        cards[a]["relations"] = [dict(subject=a, predicate="edge", object=b)]
    plan = chain.Plan(tuple(chain.Step("edge") for _ in range(3)), None)
    trace = {}
    ranked = sag2.search(None, "a", ["noise", "c", "d", "b", "a"], ["a"], "chain",
                         store.Evidence(cards), {}, 4, plan, trace, prescreen=True)
    assert ranked == chain_ids
    assert trace["expansion"]["prescreen"]["protected"] == chain_ids
    assert trace["expansion"]["rounds"] == []


def test_unverified_semantic_and_chain_inputs_rejected():
    with pytest.raises(ValueError, match="chain"):
        sag2.search(None, "a", ["a"], ["a"], "definition", graph(), {}, 4, None, {},
                    prescreen=True)
    with pytest.raises(ValueError, match="rule-scored"):
        sag2.search(None, "a", ["a"], ["a"], "chain", graph(), {}, 4,
                    chain.Plan((chain.Step("edge"),), None), {}, scorer="trained", prescreen=True)


@pytest.mark.parametrize("order,enabled,expected", [
    (["x", "y", "z", "a"], True, ["x", "a"]),
    (["x", "a", "z", "n"], True, ["x", "a"]),
    (["x", "y", "z", "n", "a"], True, ["x", "y"]),
    (["x", "y", "z", "a"], False, ["x", "y"]),
])
def test_plain_definition_only_reserves_a_seed_inside_k(monkeypatch, order, enabled, expected):
    index = graph()
    # Incidental mentions and other passage kinds do not count as definitions.
    index["x"]["entities"].append("a")
    index["z"].update(entities=["a"], kind="context")
    monkeypatch.setattr(sag2, "activation", lambda *args, **kwargs: [])
    monkeypatch.setattr(sag2, "expand", lambda *args, **kwargs: ([], []))
    trace = {}
    final = sag2.search(None, "a", order, ["a"], "definition", index, {}, 4, None, trace,
                        plain_definition=enabled)
    assert trace["expansion"]["initial"] == expected
    assert set(final) == set(order[:4]) and len(final) == 4
