import pytest

from app import chain, store
from benchmarks import proof_pool_review as pool


@pytest.fixture
def dataset():
    cards = {k: dict(id=k, entities=[k], kind="definition", relations=[], summary=k) for k in "abcd"}
    cards["a"]["relations"] = [dict(subject="a", predicate="r", object="b")]
    plan = chain.Plan((chain.Step("r"),), None)
    return plan, cards


def test_recovery_and_stable_order(dataset):
    plan, cards = dataset
    graph = store.Evidence(cards)
    old = ["a", "c", "d"]
    assert pool.recover(plan, "a", old, ["b"], graph, 3) == ["a", "b", "c"]
    assert old == ["a", "c", "d"]
    assert pool.recover(plan, "a", ["c", "a", "b"], ["d"], graph, 3) == ["c", "a", "b"]
    assert pool.recover(plan, "a", ["a"], ["b"], graph, 1) == ["a"]
    assert pool.recover(plan, "a", old, ["absent"], graph, 3) == old


def test_off_pool_branch_and_reversal(dataset):
    plan, cards = dataset
    assert pool.recover(plan, "b", ["a"], ["b"], store.Evidence(cards), 2) == ["a"]
    cards["a"]["relations"].append(dict(subject="a", predicate="r", object="d"))
    assert pool.recover(plan, "a", ["a", "c"], ["b"], store.Evidence(cards), 2) == ["a", "c"]


@pytest.mark.parametrize(
    "ranked,initial,k",
    [(["a", "a"], [], 2), (["a", "c"], [], 1), ([], [], False), ([], [], 0), ([], ["a"] * 101, 4)],
)
def test_budget_and_duplicates(dataset, ranked, initial, k):
    plan, cards = dataset
    with pytest.raises(ValueError):
        pool.recover(plan, "a", ranked, initial, store.Evidence(cards), k)
