"""Regression and counterexamples for evidence selection after candidate recall."""

import pytest

from app import chain, entity_roles
from app.compound import split_question
from app.decision import boundary
from app.focus import requested_detail, requested_detail_after_subject
from app.properties import property_filter


@pytest.mark.parametrize(
    "question,summary",
    [
        ("甲参数是哪两个量的乘积", "甲参数等于基数乘以系数。"),
        ("甲参数主要分布在何处", "甲参数主要分布于材料内部。"),
        ("甲参数通过什么控制转速", "甲参数通过改变电流控制转速。"),
        ("甲参数除了位置还可以提供哪些信息", "甲参数除了位置还能提供速度信息。"),
        ("甲参数能监测哪两个指标", "甲参数可监测速度和位移。"),
        ("甲参数用于评估装置的什么", "甲参数用于评估装置的稳定性。"),
    ],
)
def test_property_needs_assertion_and_same_subject(question, summary):
    check = property_filter(question, {"a"}, {"a": {"aliases": ["甲参数"]}})
    card = {"kind": "context", "entities": ["a"], "summary": summary}
    assert check(card)
    assert not check(dict(card, summary="甲参数的名称和别名。"))
    assert not check(dict(card, entities=["b", "a"]))
    assert not check(
        dict(card, summary="甲参数的说明。" + summary.replace("甲参数", "乙参数"))
    )


def test_property_keeps_modifiers_and_rejects_negation():
    cat = {"a": {"aliases": ["甲装置"]}, "b": {"aliases": ["普通检查"]}}
    check = property_filter(
        "普通检查的甲装置可记录哪两个指标", {"a"}, cat, context=("b",)
    )
    card = {"kind": "definition", "entities": ["a"]}
    assert check(dict(card, summary="普通检查的甲装置能记录甲值和乙值。"))
    for text in [
        "另一次检查的甲装置能记录甲值和乙值。",
        "普通检查的甲装置不能记录甲值和乙值。",
        "普通检查的甲装置记录甲值。",
    ]:
        assert not check(dict(card, summary=text))
    assert property_filter("甲装置能记录多久", {"a"}, cat) is None
    check = property_filter("甲装置除了温度还能提供什么信息", {"a"}, cat)
    assert not check(dict(card, summary="甲装置除了时间还能提供温度信息。"))


def test_excluded_question_does_not_hide_real_asks_or_safety_boundaries():
    cat = {"a": {"aliases": ["Holter"], "name": "Holter", "kind": "检查"}}
    parts = split_question("不问记录多久，Holter是什么，Holter有什么作用", cat)
    assert len(parts) == 2
    assert entity_roles.scope(parts[0], cat)["query"] == "Holter是什么"
    assert boundary("我没问收费，想问Holter是什么") is None
    assert boundary("我没问时长，想问收费多少")[0] == "insufficient"
    assert boundary("我没问收费，剂量是多少")[0] == "clinical"
    assert boundary("不问剂量，现在胸痛怎么办")[0] == "urgent"


def test_typo_requires_confirmation_and_detail_still_checked():
    cat = {"w": {"aliases": ["ABC波群"]}}
    typo = entity_roles.scope("ABD波群的意思是什么", cat)
    assert typo["ambiguous"] and typo["candidates"] == ["w"] and not typo["targets"]
    assert requested_detail("它所属的检查里某术语是什么意思") is None
    assert requested_detail("它所属的检查里某术语的直径是多少") == "直径"


def test_requested_detail_after_subject_without_possessive():
    aliases = ("植入式循环记录仪", "ILR", "循环记录仪")
    assert requested_detail_after_subject("植入式循环记录仪固件版本号是什么？", aliases) == "固件版本号"
    assert requested_detail_after_subject("植入式循环记录仪的固件版本号是什么？", aliases) == "固件版本号"
    assert requested_detail_after_subject("植入式循环记录仪设备编号是什么？", aliases) == "设备编号"
    assert requested_detail_after_subject("植入式循环记录仪生产批号是哪一串？", aliases) == "生产批号"
    assert requested_detail_after_subject("植入式循环记录仪是什么？", aliases) is None
    assert requested_detail_after_subject("植入式循环记录仪是什么检查？", aliases) is None
    assert requested_detail_after_subject("植入式循环记录仪检查是什么？", aliases) is None
    assert requested_detail_after_subject("植入式循环记录仪有几个电极？", aliases) is None
    assert requested_detail_after_subject("NORM 怎么翻译？", ("NORM",)) is None
    assert requested_detail_after_subject("解释一下 QRS 这个术语", ("QRS",)) is None
    assert requested_detail_after_subject("QRS 是什么意思？", ("QRS",)) is None


def test_bridge_reuse_preserves_real_direction_and_requires_explicit_text():
    plan = chain.Plan((chain.Step("接收来自"),), "位于")
    cards = [
        {
            "id": "p",
            "entities": ["a", "b"],
            "kind": "definition",
            "summary": "甲接收来自乙的电信号。",
            "relations": [{"subject": "b", "predicate": "下游传导结构", "object": "a"}],
        },
        {
            "id": "d",
            "entities": ["b"],
            "kind": "definition",
            "summary": "乙位于上方。",
            "relations": [],
        },
        {
            "id": "e",
            "entities": ["a", "b"],
            "kind": "context",
            "summary": "甲的信号来自乙。",
            "relations": [{"subject": "a", "predicate": "接收来自", "object": "b"}],
        },
    ]
    cat = {"b": {"aliases": ["乙"]}}
    _, edges, missing = chain.follow(plan, "a", cards)
    assert missing is None

    def reuse(prior):
        return chain.reuse_bridge(plan, "a", cards, edges, prior, cat)

    assert reuse(["unrelated"]) is None
    inverse, proof, links = reuse(["p"])
    assert inverse.steps[0].reverse and [c["id"] for c in proof] == ["p", "d"]
    assert links == [
        {"from": "b", "predicate": "下游传导结构", "to": "a", "support": "p"}
    ]
    cards[0]["summary"] = "乙的下游传导结构包括甲。"
    assert reuse(["p"]) is None
    cards[0]["relations"] = []
    assert reuse(["p"]) is None
