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
