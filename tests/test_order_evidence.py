"""Synthetic fixtures for the opt-in temporal comparison experiment."""
import pytest

from benchmarks import order_evidence as proof


CAT = {k: {"name": v, "aliases": [v]} for k, v in zip("sab", ("主题", "甲项", "乙项"))}
CARD = dict(id="p", revision="v", entities=["s", "a", "b"],
            summary="主题与两项关闭有关，正常时甲项的成分一般先于乙项的成分。",
            excerpt="甲项早于乙项关闭")


def plan(text):
    spans = proof.terms.spans(text, CAT)
    return dict(query=text, targets=[ids[0] for _, _, ids in spans],
                mentions=[dict(start=a, end=b, entity_id=ids[0], role="target")
                          for a, b, ids in spans])


class Edges(dict):
    def targets(self, subject, step):
        assert subject == "s" and not step.reverse
        return self[step.predicate]


def check(text="主题中甲项和乙项谁通常先关闭？", card=CARD, pool=None, **edges):
    db = Edges({"通常先关闭": {"a": ["p"]}, "通常后关闭": {"b": ["p"]}, "p": card})
    db.update(edges)
    return proof.prove(proof.parse(text, plan(text), CAT),
                       [card] if pool is None else pool, CAT, db, {"v"})


@pytest.mark.parametrize("text", ["主题中甲项和乙项谁通常先关闭？", "请问在主题里，乙项与甲项哪个更晚关闭",
                                  "主题的乙项跟甲项的成分一般哪个先出现"])
def test_same_proof_for_both_mention_orders(text):
    assert check(text) == CARD


@pytest.mark.parametrize("tail", ["谁先关闭两秒", "谁先出现", "谁先关闭还是开放", "谁不会先关闭",
                                  "的成分谁先关闭", "异常时谁先关闭", "谁先关闭？为什么"])
def test_incomplete_or_qualified_frame(tail):
    assert check("主题中甲项和乙项" + tail) is None


def test_ambiguous_and_unaligned_plans():
    text = "主题中甲项和乙项谁先关闭"
    p = plan(text)
    assert proof.parse(text, p, {**CAT, "x": CAT["a"]}) is None
    assert proof.parse(text, dict(p, targets=["s", "b", "a"]), CAT) is None
    p["mentions"][1]["role"] = "excluded"
    assert proof.parse(text, p, CAT) is None
    p["mentions"][1].update(role="target", start=0)
    assert proof.parse(text, p, CAT) is None


@pytest.mark.parametrize("edges", [
    {"通常先关闭": {}}, {"通常后关闭": {"b": ["other"]}},
    {"通常先关闭": {"a": ["p"], "x": ["p"]}},
    {"通常先关闭": {"b": ["p"]}, "通常后关闭": {"a": ["p"]}},
    {"通常先关闭": {"a": ["p", "q"]}, "通常后关闭": {"b": ["p", "q"]}},
])
def test_missing_conflicting_or_split_edges(edges):
    assert check(**edges) is None


@pytest.mark.parametrize("change", [
    dict(revision="old"), dict(entities=["b", "s", "a"]),
    dict(excerpt="乙项早于甲项关闭"), dict(excerpt="甲项可能早于乙项关闭"),
    dict(summary="主题与两项关闭有关，甲项的成分并非先于乙项的成分。"),
    dict(summary="主题与两项关闭有关，乙项的成分一般先于甲项的成分。"),
    dict(summary="主题与两项关闭有关，甲项位于乙项附近。"),
])
def test_same_card_needs_consistent_published_text(change):
    assert check(card={**CARD, **change}) is None


@pytest.mark.parametrize("pool", [[], [CARD, CARD], [dict(CARD, revision="copy")],
                                  [dict(CARD, id="location")]])
def test_no_out_of_pool_or_substituted_evidence(pool):
    assert check(pool=pool) is None
