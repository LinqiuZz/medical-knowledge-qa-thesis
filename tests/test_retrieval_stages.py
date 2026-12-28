"""Stage contracts for the retrieval pipeline (#83)."""

from types import SimpleNamespace

import pytest

from app import chain, planning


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
