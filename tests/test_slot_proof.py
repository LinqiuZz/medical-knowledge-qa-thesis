"""Offline controls with invented subjects and evidence."""
import pytest

from benchmarks import semantic_choice as jev, slot_proof as slots


CAT = {k: {"name": name, "aliases": [name]} for k, name in
       zip("sabcpx", ("甲指标", "乙量", "丙量", "区域状态", "初期组", "标的区"))}


def prove(text, summary, edges=(), ids=("s",), context=()):
    card = dict(entities=["s", "a", "b", "c", "x"], summary=summary, kind="context",
                relations=[dict(subject=s, predicate=p, object=o) for s, p, o in edges])
    return slots.certificate(text, list(ids), card, CAT, CAT, context)


def test_factor_count_and_direction():
    text = "甲指标的两个主要影响因素有哪些？"
    summary = "影响甲指标的主要因素包括乙量和丙量。"
    edges = [("s", "受以下因素影响", k) for k in "ab"]
    assert prove(text, summary, edges) == "factor_set"
    assert not prove(text.replace("两", "三"), summary, edges)
    assert not prove(text, summary, edges[:1])
    assert not prove(text, summary, [(o, p, s) for s, p, o in edges])
    assert not prove(text, summary.replace("丙量", "乙量"), edges)
    assert not prove(text + "按大小排序", summary, edges)


def test_observation_slot():
    text = "甲指标主要想看区域哪方面的情况？"
    summary = "甲指标可帮助观察区域状态。"
    edges = [("s", "用于观察", "c")]
    assert prove(text, summary, edges) == "observation"
    assert not prove(text, summary.replace("可帮助", "未能"), edges)
    assert not prove(text, summary, [("s", "用于观察", "x")])
    assert not prove(text, "甲指标是一个名称。其他方法可帮助观察区域状态。", edges)


def test_dynamic_population_and_driver_binding():
    text = "初期组的甲指标为何对乙量变化敏感？"
    summary = "初期组的甲指标对乙量变化敏感，与缓冲能力有限有关。"
    args = ([("s", "在初期组期依赖", "a")], ("s", "a"), ("p",))
    assert prove(text, summary, *args) == "conditional_dependency"
    assert not prove(text.replace("初期组", "另一组"), summary, *args)
    assert not prove(text.replace("乙量", "丙量"), summary, *args)
    assert not prove(text, summary.split("，")[0], *args)
    assert not prove(text, summary.replace("初期组", "另一组"), *args)


def test_component_and_medium():
    text = "甲指标的探头装在支架的哪一端？"
    summary = "甲指标通过位于支架前端的探头来测量。"
    assert prove(text, summary) == "component_location"
    assert not prove(text.replace("支架", "支架手柄"), summary)
    assert not prove(text, summary.replace("探头", "导线"))
    text = "甲指标借助什么随水流到达标的区？"
    summary = "甲指标借助随水流到达标的区的浮标。"
    args = ([("s", "观察组织", "x")], ("s", "x"))
    assert prove(text, summary, *args) == "transport"
    assert not prove(text.replace("水流", "气流"), summary, *args)
    assert not prove(text, summary.replace("到达", "离开"), *args)
    assert not prove(text, summary, [], ("s", "x"))


def receipt(req, label, score):
    return dict(id=jev.digest(req), response=dict(model=req["model"],
                answers=dict(evidence=dict(type="choice", choice=label, confidence=score))))


@pytest.mark.parametrize("score", [float("nan"), float("inf"), -1, 2, True, "0.9"])
def test_invalid_confidence(score):
    req = jev.proposal("甲指标指什么？", [dict(summary="甲指标是甲。")])
    with pytest.raises(ValueError):
        jev.pick(req, receipt(req, "p0", score))


def test_no_label_or_position_reuse():
    cards = [dict(summary=x) for x in ("甲", "乙")]
    text = "甲指标指什么？"
    req = jev.proposal(text, cards)
    assert jev.pick(req, receipt(req, "p0", .8)) == 0
    assert jev.pick(req, receipt(req, "p0", .7999)) is None
    assert jev.pick(req, receipt(req, "none", .99)) is None
    assert jev.pick(req, receipt(req, "ambiguous", .99)) is None
    with pytest.raises(ValueError):
        jev.pick(req, receipt(req, "p2", .99))
    with pytest.raises(ValueError):
        jev.pick(jev.proposal(text, cards[::-1]), receipt(req, "p0", .99))
    assert jev.proposal(text, cards * 3) is None
    assert jev.proposal("我现在胸痛呼吸困难怎么办？", cards) is None
