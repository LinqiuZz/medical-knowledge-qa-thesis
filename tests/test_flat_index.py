import hashlib

import numpy as np
import pytest

from app import store, vector_index as v


ENC = ("https://example.test", "m", 2)


def evidence(summary):
    return store.Evidence({"p": dict(title="甲", section="乙", summary=summary,
                                    terms=["a", "b"], excerpt="段", relations=[])})


def test_publication_and_encoder_isolation():
    cards = evidence("old")
    old = v._items(cards, False, ENC)
    assert old is v._items(cards, False, ENC)
    assert old[0][1] == hashlib.sha256(
        ("https://example.test\0m\0" + "2\0甲\n乙\nold\na b\n段").encode()
    ).digest()
    for enc in [("url", "m", 2), (ENC[0], "n", 2), (*ENC[:2], 3)]:
        assert old != v._items(cards, False, enc)
    assert old != v._items(evidence("new"), False, ENC)
    assert v._items(store.Evidence({}), False, ENC) == ()
    subset = dict(cards)
    subset["p"]["summary"] = "changed"
    assert old != v._items(subset, False, ENC)


def test_reading_scope_order_and_same_row_edit():
    rows = {p: dict(heading="h", body=p) for p in "ab"}
    old = v._items(rows, True, ENC)
    assert old is v._items(dict(rows), True, ENC)
    assert v._items(dict(reversed(list(rows.items()))), True, ENC) == old[::-1]
    assert v._items({"b": rows["b"]}, True, ENC) == old[1:]
    rows["a"]["body"] = "changed"
    assert v._items(rows, True, ENC) != old


@pytest.mark.parametrize("n", [0, 10, 511, 512, 2207, 13575])
def test_stable_top_agrees_with_exact_sort(n):
    rng = np.random.default_rng(n)
    for scores in [np.zeros(n), rng.normal(size=n).astype("f"),
                   rng.integers(-4, 5, n).astype("f"), np.resize([np.nan, np.inf, 0.], n)]:
        for k in [-1, 0, 1, 16, 40, n // 4, n, n + 1]:
            expected = np.argsort(-scores, kind="stable")[:k]
            np.testing.assert_array_equal(v._stable_top(scores, k), expected)
