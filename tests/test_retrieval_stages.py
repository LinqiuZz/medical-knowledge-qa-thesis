"""Stage contracts for the retrieval pipeline (#83)."""

from types import SimpleNamespace

import pytest

from app import chain, planning, recall, retrieval


@pytest.mark.parametrize(
    "roles, context, expected",
    [({"linked": True}, "x", []), ({"reference": "x"}, "x", [False]),
     ({}, None, [False]), ({}, "x", [False, True])],
)
def test_leading_relation_requires_unresolved_context(monkeypatch, roles, context, expected):
    calls = []

    def inspect(question, *, leading, catalogue):
        calls.append(leading)
        return chain.Plan((), None)

    monkeypatch.setattr(chain, "inspect_plan", inspect)
    q = SimpleNamespace(question="上一级是什么", _plan=roles, context_entity=context)
    assert planning._chain_plan(q, {}) is None
    assert calls == expected


def test_clarification_takes_precedence_over_followup(monkeypatch):
    reason = chain.REASON_EXPLICIT_RANGE

    def inspect(question, *, leading, catalogue):
        assert not leading
        return chain.Plan((), None, reason=reason)

    monkeypatch.setattr(chain, "inspect_plan", inspect)
    q = SimpleNamespace(question="上十一级", _plan={}, context_entity="x")
    assert planning._chain_plan(q, {}) == planning.Gap("clarify", chain.CLARIFY_MESSAGES[reason])


@pytest.mark.parametrize(
    "intent, expansion, phrases",
    [
        ("definition", "二尖瓣 MV", ("mitral valve",)),
        ("comparison", "二尖瓣 mitral valve MV", ()),
    ],
)
def test_lexical_input_keeps_context_after_target(intent, expansion, phrases):
    catalogue = {
        "a": {"aliases": ["二尖瓣", "mitral valve", "MV"]},
        "b": {"aliases": ["心脏", "heart"]},
    }
    query = SimpleNamespace(ids=["a"], intent=intent, context=("b",))
    assert recall._lexical_input("二尖瓣是什么", query, catalogue) == (
        f"二尖瓣是什么 {expansion} 心脏 heart", phrases
    )


def test_comparison_preserves_target_order_and_prefers_shared_evidence():
    a = {"kind": "definition", "entities": ["a"], "id": "first"}
    b = {"kind": "definition", "entities": ["b"]}
    shared = {"kind": "comparison", "entities": ["b", "a"]}
    catalogue = {key: {"kind": "术语"} for key in ("a", "b")}

    def choose(cards, aspect=None):
        return retrieval._comparison_evidence(
            cards, ["a", "b"], catalogue, dimension=None, aspect=aspect
        )

    ranked = [b, a, dict(a, id="second")]
    assert choose(ranked) == [a, b]
    assert choose([b]) == []
    assert choose(ranked, aspect="时长") == []
    assert choose([*ranked, shared], aspect="时长") == [shared]


def test_comparison_without_second_target_needs_clarification():
    result = retrieval._comparison_evidence([], ["a"], {}, dimension=None, aspect=None)
    assert isinstance(result, planning.Gap) and result.status == "clarify"


def _reverse_chain(*, terminal=True, limit=2, trial=None, expansion=None, scope=None):
    """The relation is published B -> A, but the question starts at A."""
    path = chain.Plan((chain.Step("R", reverse=True),), None)
    query = planning.QueryPlan(["A"], "chain", None, None, None, path, scope=scope)
    q = SimpleNamespace(candidate_limit=4, limit=limit, _plan={})
    edge = {
        "id": "r.1", "source": "r", "revision": "r", "kind": "context", "summary": "A",
        "entities": ["A", "B"],
        "relations": [{"subject": "B", "predicate": "R", "object": "A"}],
    }
    target = dict(edge, id="r.2", entities=["B"], summary="B", relations=[], kind="definition")
    if scope:
        target.update(id="s.2", source="s", revision="s")
    cards = [target, edge] if terminal else [edge]
    trace = {"expansion": expansion or {}}
    result = retrieval._chain_evidence(
        q, query, cards, {}, {"B": {"name": "乙"}}, {}, trace, trial=trial,
        articles={key: SimpleNamespace(source=key, title=key, publisher="出版社") for key in "rs"},
    )
    return result, trace


@pytest.mark.parametrize("title", ["r", "s"])
def test_scoped_chain_requires_both_edge_and_definition_in_scope(title):
    result, _ = _reverse_chain(scope=f"在《{title}》中")
    assert result.status == "insufficient"


def test_chain_proof_order_is_independent_of_candidate_order():
    result, trace = _reverse_chain()
    assert result.endpoint == "B"
    assert result.proof == ("r.1", "r.2")
    assert result.paths == {
        "r.1": [{"from": "B", "to": "A", "predicate": "R", "support": "r.1"}],
        "r.2": [],
    }
    assert [row["id"] for row in trace["filter"]["candidates"]] == ["r.2", "r.1"]
    assert trace["evidence_filter"] == {"r.2": "eligible", "r.1": "eligible"}


@pytest.mark.parametrize("terminal, limit", [(False, 2), (True, 1)])
def test_incomplete_or_oversized_proof_does_not_credit_trial(terminal, limit):
    trial = SimpleNamespace(eligible=set())
    result, trace = _reverse_chain(terminal=terminal, limit=limit, trial=trial)
    assert result.status == "insufficient"
    assert trace["chain"] == {"steps": 1, "proven": 1, "complete": terminal}
    assert not trial.eligible


def test_ambiguous_chain_stops_before_filtering():
    result, trace = _reverse_chain(expansion={"ambiguous_step": 1, "branch_choices": ["B"]})
    assert result.status == "clarify"
    assert "乙" in result.reason
    assert "filter" not in trace
