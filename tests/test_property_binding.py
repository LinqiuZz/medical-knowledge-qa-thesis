"""Evidence binding beyond the primary topic, including negative controls."""

import pytest

from app.entity_roles import normalize
from app.properties import property_filter

CATALOGUE = {
    "a": {"name": "记录仪", "aliases": ["记录仪"]},
    "b": {"name": "信号箱", "aliases": ["信号箱"]},
    "c": {"name": "传感器", "aliases": ["传感器"]},
}


def passage(summary, entities=("a",), edges=()):
    return {
        "summary": summary,
        "entities": entities,
        "kind": "context",
        "relations": [{"subject": x, "predicate": p, "object": y} for x, p, y in edges],
    }


def test_answer_is_primary_requires_direct_link_and_local_grammatical_binding():
    check = property_filter("记录仪安装在哪个位置？", {"a"}, CATALOGUE)
    edges = [("b", "容纳", "a")]
    assert check(passage("记录仪安装在信号箱。", ("b", "a"), edges))
    assert not check(passage("记录仪安装在信号箱。", ("b", "a")))
    assert not check(passage("记录仪安装在信号箱。", ("b", "a"), [("b", "容纳", "c")]))
    assert not check(
        passage("记录仪安装在信号箱。", ("b", "a"), [("b", "安装在", "a")])
    )
    for text in (
        "信号箱安装在记录仪。",
        "记录仪没有安装在信号箱。",
        "旧记录仪安装在信号箱。",
        "记录仪安装在传感器。另有信号箱。",
        "记录仪位于箱内，传感器安装在信号箱。",
    ):
        assert not check(passage(text, ("b", "a"), edges))


@pytest.mark.parametrize("value", ["两", "三个或四个", "12个"])
def test_count_must_bind_the_object_and_the_exact_modifier(value):
    check = property_filter("便携型记录仪显示几个通道？", {"a"}, CATALOGUE)
    assert check(passage(f"便携型记录仪显示{value}通道。"))
    for text in (
        "记录仪显示两个通道。",
        "固定型记录仪显示两个通道。",
        "便携型记录仪显示一组通道。",
        "便携型记录仪显示两个时段，自动切换通道。",
        "便携型记录仪显示通道，另有两个接口。",
    ):
        assert not check(passage(text))


@pytest.mark.parametrize("slot", ["多少次", "几次"])
def test_event_count_requires_value_for_the_same_action_and_interval(slot):
    check = property_filter(
        f"记录仪每小时发送{slot}校验信号？", {"a"}, CATALOGUE
    )
    assert check is not None
    assert check(passage("记录仪每小时发送3次校验信号。"))
    assert check(passage("记录仪每小时发送三次校验信号。"))
    for text in (
        "记录仪是发送校验信号的装置。",
        "记录仪每小时发送多次校验信号。",
        "记录仪每分钟发送3次校验信号。",
        "记录仪每小时发送3次温度信号。",
        "记录仪每小时发送校验信号，传感器每小时发送3次校验信号。",
    ):
        assert not check(passage(text))


def test_paired_noun_is_not_an_unrelated_conjunction():
    check = property_filter("记录仪监测哪两个心腔的信号？", {"a"}, CATALOGUE)
    assert check(passage("记录仪监测左右心房的信号。"))
    assert not check(passage("记录仪监测右心房的信号。"))
    assert not check(passage("记录仪监测右心房的信号，设备左右对称。"))


def test_qualifier_cannot_be_borrowed_from_another_subject_or_sentence():
    check = property_filter(
        "记录仪安装在信号箱，它是采集什么的设备？", {"a", "b"}, CATALOGUE
    )
    assert check(passage("记录仪是采集温度的设备，安装在信号箱。"))
    for text in (
        "记录仪安装在信号箱，传感器是采集温度的设备。",
        "记录仪是采集温度的设备，安装在机房。",
        "记录仪是采集温度的设备。传感器安装在信号箱。",
        "记录仪是采集温度的设备，传感器安装在信号箱。",
    ):
        assert not check(passage(text))


def test_continue_ordinal_only_with_same_predicate_and_subject():
    check = property_filter("记录仪是列表中的第几个设备？", {"a"}, CATALOGUE)
    assert check(passage("记录仪用于采样，通常是列表中的第一个设备。"))
    assert not check(passage("记录仪用于采样，信号箱是列表中的第一个设备。"))


def test_demonstratives_and_previous_references_are_not_literal_modifiers():
    for text in (
        "记录仪这几个字怎么理解",
        "由它连接的记录仪用什么代码",
        "这里写的记录仪采集什么数据",
    ):
        assert property_filter(text, {"a"}, CATALOGUE) is None


def test_colloquial_endings_use_existing_canonical_intents():
    assert normalize("记录仪是咋回事？", CATALOGUE) == "记录仪是什么意思?"
    assert normalize("记录仪是查啥的？", CATALOGUE) == "记录仪是看啥的?"
