"""Synthetic receipt tests; no model, answer data or training required."""

from types import SimpleNamespace

import pytest

from app import store
from benchmarks import top2_review as review
from benchmarks.top2_experiment import inputs, scripted


@pytest.fixture
def example(monkeypatch):
    monkeypatch.setattr(review.terms, "spans", lambda *args: [(0, 1, ("A",))])
    monkeypatch.setattr(review.base.safety, "triage", lambda q: SimpleNamespace(terminal=False))
    cards = {}
    for start, label, end in (("A", "记录器官", "B"), ("B", "主要体循环泵", "C")):
        cards[start] = dict(
            revision="v1",
            source="synthetic",
            summary="private passage",
            relations=[dict(subject=start, predicate=label, object=end)],
        )
    data = ("甲记录器官主要体循环泵", {}, store.Evidence(cards))
    return data, review.prepare(*data)


@pytest.mark.parametrize("index", [0, 1])
def test_both_options_are_bound(example, index):
    args, p = example
    first = scripted(p.selection, f"p{index}")
    second = scripted(p.confirmations[index], "yes")
    assert review.review(*args, first, second) == ("A", p.paths[index])
    assert review.review(*args, first, scripted(p.confirmations[1 - index], "yes")) is None
    assert "private passage" not in repr((p.selection, p.confirmations))
    assert set(p.selection["questions"]["path"]["criteria"]) == {"p0", "p1", "reject"}


@pytest.mark.parametrize("bad", [True, float("nan"), 0.799, 1.5, "0.8"])
@pytest.mark.parametrize("field", ["path", "scope", "end", "hop1", "hop2"])
def test_confidence_is_per_component(example, field, bad):
    args, p = example
    first, second = scripted(p.selection, "p0"), scripted(p.confirmations[0], "yes")
    receipt = first if field == "path" else second
    receipt["response"]["answers"][field]["confidence"] = bad
    assert review.review(*args, first, second) is None


@pytest.mark.parametrize("key", ["source", "summary", "revision"])
def test_evidence_drift(example, key):
    args, p = example
    args[-1]["B"][key] = "changed"
    assert review.review(*args, scripted(p.selection, "p0"), scripted(p.confirmations[0], "yes")) is None


def test_fallback_and_unknown_qualifier(example):
    args, p = example
    first = scripted(p.selection, "p0")
    assert review.review(*args, first, None) is None
    assert review.review(*args, first, scripted(p.confirmations[0], "reject")) is None
    assert review.review(*args, scripted(p.selection, "reject"), None) is None
    decision = ("A", p.paths[0])
    assert review.eligible(args[0], p, decision, {"甲"})
    assert not review.eligible(args[0] + "颜色", p, decision, {"甲"})
    assert not review.eligible(args[0], p, None, {"甲"})


def test_safety_and_freeze():
    assert review.prepare("我现在胸痛、呼吸困难，怎么办？", None, None) is None
    assert [len(v) for v in inputs().values()] == [12, 12, 4, 12]


def test_guard_attributes_first_refusal_without_gold(example):
    from types import SimpleNamespace
    args, p = example
    choice = ("A", p.paths[0])
    reason = review.guard_reason
    assert reason(args[0], None, None, set()) == "no_proposal"
    assert reason(args[0], p, None, set()) == "no_choice"
    assert reason(args[0], p, ("X", p.paths[0]), set()) == "unbound_path"
    tie = SimpleNamespace(anchor="A", paths=[p.paths[0]] * 2, nodes=[p.nodes[0]] * 2)
    assert reason(args[0] + "颜色", tie, choice, set()) == "same_nodes"
    assert reason(args[0] + "颜色", p, choice, {"甲"}) == "uncovered_character"
    assert reason(args[0], p, choice, {"甲"}) == "accepted"
