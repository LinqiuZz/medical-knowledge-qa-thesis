"""Model-free checks on public data and synthetic spans."""

import pytest

from benchmarks.uie_binding import EXPANDED, bind, evaluate
from benchmarks.uie_probe import decode, fixture, identity, oral


def sample():
    q = "甲和乙"
    plan = dict(
        targets=["a", "b"],
        ambiguous=False,
        mentions=[
            dict(start=n, end=n + 1, entity_id=i, role="target") for n, i in [(0, "a"), (2, "b")]
        ],
    )
    row = {k: [] for k in ("anchor", *EXPANDED)}
    row["text_sha256"] = identity(q)
    row["anchor"].append(dict(value="甲", start=0, end=1, probability=0.8))
    return q, plan, row


def test_fixture_and_decode():
    assert len(fixture()) == 20 and len(oral()) == 12
    assert len({r[0] for r in fixture()}) == 20
    for q, target, attribute, negation, reference, *_ in fixture():
        assert all(w in q for w in (target, attribute, negation, reference))
    offsets = [[0, 0], [0, 1], [0, 0], [0, 1]]
    types = [0, 0, 0, 1]
    for a, b in [(0, 0), (1, 3), (1, 1), (2, 3)]:
        assert decode("anchor", "甲", offsets, types, ((a, 0.9), (b, 0.9))) is None
    assert decode("anchor", "甲", offsets, types, ((3, 0.9), (3, 0.9)))["value"] == "甲"


@pytest.mark.parametrize(
    "edit",
    [
        dict(start=False),
        dict(end=-1),
        dict(value="乙"),
        dict(probability=True),
        dict(probability=float("nan")),
        dict(probability=1.01),
    ],
)
def test_reject_invalid(edit):
    q, plan, row = sample()
    row["anchor"][0].update(edit)
    with pytest.raises(ValueError):
        bind(q, plan, row)


def test_abstention_and_binding():
    q, plan, row = sample()
    assert bind(q, plan, row) == (None, "a")
    plan["ambiguous"] = True
    assert bind(q, plan, row) == (None, None)
    plan["ambiguous"] = False
    row["anchor"][0]["probability"] = 0.79
    assert bind(q, plan, row) == (None, None)
    row["anchor"][0]["probability"] = 0.9
    row["site"].append(dict(value="乙", start=2, end=3, probability=0.9))
    assert bind(q, plan, row) == (None, None)
    plan["mentions"][0]["role"] = "excluded"
    plan["targets"] = ["b"]
    assert bind(q, plan, row) == ("b", "b")
    with pytest.raises(ValueError):
        bind("另一题", plan, row)


def test_scoring_new_wrong():
    counts = evaluate([("a", None), (None, "x"), (None, None)], ["a", "b", "c"])
    assert counts["new_wrong"] == counts["exact"] == 1 and counts["resolved"] == 2


def test_guard_checks_anchor_and_menu(monkeypatch):
    from benchmarks import uie_binding as binding

    menus = {"a": ("x", [("one", "two")]), "b": ("x", [("one",)])}
    monkeypatch.setattr(binding.path_shortlist, "shortlist", lambda q, *args: menus[q])
    proposals = [(None, "x"), (None, "y"), (None, "x"), ("k", "x")]
    pairs, first = binding.guard(proposals, ["a", "a", "b", "a"], None, None)
    assert pairs[:3] == [(None, "x"), (None, None), (None, None)]
    assert binding.evaluate(pairs, ["x", "y", "z", "k"])["exact"] == 2
    assert len(first) == 4
