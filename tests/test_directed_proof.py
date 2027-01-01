from copy import deepcopy

import pytest

from app import entity_roles, store
from benchmarks import directed_proof as dp


def entry(name, kind="设备", *aliases):
    return dict(name=name, aliases=[name, *aliases], kind=kind)


S, P = "HP_7700001", "HP_7700002"
CAT = {S: entry("白翼型", "HPO 表型", "HP:7700001"),
       P: entry("宽翼型", "HPO 关联索引", "HP:7700002"),
       "x": entry("甲仪", "设备", "AZ"), "y": entry("辅助信号器", "设备", "信号器")}
ASK = "宽翼型是哪个表型的直接上位表型"
DEVICE = "甲仪是否具备其他设备的功能"
CHILD = dict(id="r.1", revision="r", kind="definition", entities=[S, P],
             summary="白翼型（HP:7700001）的直接上位表型为宽翼型。HPO 英文定义为 “White wings.”",
             excerpt="White wings.\nis_a: HP:7700002 ! Wide wings",
             relations=[dict(subject=S, predicate=dp.UP, object=P)])
FEATURE = dict(id="r.2", revision="r", kind="definition", entities=["x", "y"],
               summary="甲仪可以具有信号器的功能。", excerpt="甲仪(AZ)也包含信号器功能",
               relations=[dict(subject="x", predicate=dp.FEATURE, object="y")])


def check(card, *, retired=(), pool=None, extras=(), cat=CAT):
    reverse = card["id"] == CHILD["id"]
    graph = store.Evidence({c["id"]: c for c in [card, *extras]})
    return dp.resolve("reverse" if reverse else "capability", ASK if reverse else DEVICE,
                      P if reverse else "x", [card] if pool is None else pool,
                      {"r": {"passages": [1, 2]}}, cat, graph, retired, 4)


@pytest.mark.parametrize("text,subject,kind", [(ASK, P, "reverse"), (DEVICE, "x", "capability")])
def test_exact_question_and_span(text, subject, kind):
    plan = entity_roles.scope(text, CAT)
    plan["_parent_original"] = text
    assert dp.intent(text, plan, subject, CAT) == kind
    for update in [dict(reference=subject), dict(targets=[]), dict(ambiguous=True),
                   dict(_parent_original="排除" + text), dict(missing_context=True)]:
        assert dp.intent(text, dict(plan, **update), subject, CAT) is None
    plan["mentions"][0]["end"] -= 1
    assert dp.intent(text, plan, subject, CAT) is None


@pytest.mark.parametrize("text", ["宽翼型的直接上位表型是哪个", "宽翼型是哪些表型的直接上位表型",
                                  "宽翼型是哪个表型的间接上位表型", "按手册" + ASK,
                                  "甲仪是否不具备其他设备的功能", DEVICE + "及作用时长"])
def test_no_source_negation_quantity_or_direction_loss(text):
    plan = entity_roles.scope(text, CAT)
    plan["_parent_original"] = text
    assert dp.intent(text, plan, P if "翼" in text else "x", CAT) is None


@pytest.mark.parametrize("card", [CHILD, FEATURE])
def test_strict_pool_and_direction(card):
    copy = deepcopy(card)
    assert check(card) == card
    assert check(card, retired={card["id"]}) is None
    assert check(card, pool=[]) is None
    assert check(card, pool=[card, card]) is None
    assert check(card, pool=[dict(card, revision="old")]) is None
    assert check(card, pool=[dict(card, summary="other")]) is None
    relation, = card["relations"]
    inverse = dict(relation, subject=relation["object"], object=relation["subject"])
    assert check(dict(card, relations=[inverse])) is None
    assert check(card, extras=[dict(card, id="r.3", relations=[inverse])]) is None
    assert check(card, extras=[dict(card, id="r.3")]) is None
    assert card == copy


def test_reverse_requires_unique_child_and_source_code():
    assert check(dict(CHILD, excerpt="White wings.")) is None
    assert check(dict(CHILD, excerpt="White wings.\nis_a: HP:7700003")) is None
    alternative = dict(CHILD, id="r.3", relations=[dict(subject="other", predicate=dp.UP, object=P)])
    assert check(CHILD, extras=[alternative]) is None
    assert check(CHILD, cat={**CAT, "alias": entry("宽翼型")}) is None


@pytest.mark.parametrize("change", [
    dict(summary="甲仪并不具备信号器的功能。"), dict(summary="信号器具有甲仪的功能。"),
    dict(excerpt="甲仪(BZ)包含信号器功能"), dict(excerpt="甲仪不包含信号器功能"),
    dict(excerpt="甲仪包含警报器功能"), dict(entities=["y", "x"])])
def test_device_relation_needs_direct_corroboration(change):
    assert check(dict(FEATURE, **change)) is None


def test_device_short_form_must_be_unique():
    assert check(FEATURE, cat={**CAT, "extra": entry("备用信号器")}) is None
    assert check(FEATURE, cat={**CAT, "y": entry("信号器", "检查")}) is None
