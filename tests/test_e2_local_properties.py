import pytest

from app import entity_roles
from app.properties import direct_property
from app.store import Evidence


def entry(name):
    return {"aliases": [name], "name": name, "kind": "术语"}


CAT = {"box": entry("采集器"), "a": entry("模块甲"), "b": entry("独立模块乙")}


def card():
    return {
        "entities": ["box", "a"],
        "summary": "采集器（X）的输入模块为模块甲。",
        "relations": [{"subject": "box", "object": "a", "predicate": "输入模块"}],
    }


def test_graph_relation_requires_direction_single_target_and_co_located_value():
    c = card()
    check = direct_property("采集器的输入模块是什么？", "box", CAT, Evidence({"1": c}))
    assert check and check.supports(c)
    for text in (
        "模块甲的输入模块为采集器。",
        "采集器的输入模块不是模块甲。",
        "采集器的输入模块为独立模块乙，备用模块为模块甲。",
        "旧采集器的输入模块为模块甲。",
        "采集器的输入模块为模块甲二号。",
        "采集器的输入模块为空。其余为模块甲。",
    ):
        assert not check.supports(dict(c, summary=text))
    assert not check.supports(dict(c, relations=[]))
    c["relations"].append({"subject": "box", "object": "b", "predicate": "输入模块"})
    assert (
        direct_property("采集器的输入模块是什么？", "box", CAT, Evidence({"1": c}))
        is None
    )


@pytest.mark.parametrize(
    "text",
    [
        "采集器的输入模块有什么作用？",
        "采集器的输入模块是什么型号？",
        "采集器的输入模块有几个？",
        "旧采集器的输入模块是什么？",
        "采集器的输入模块是什么意思？",
    ],
)
def test_relation_does_not_satisfy_a_question_about_the_endpoint(text):
    assert direct_property(text, "box", CAT, Evidence({"1": card()})) is None


@pytest.mark.parametrize(
    "text", ["资料提及独立模块乙，采集器是什么", "采集器是什么，刚才看到独立模块乙"]
)
def test_background_on_either_side_of_question(text):
    p = entity_roles.scope(text, CAT)
    assert p["targets"] == ["box"] and p["query"] == "采集器是什么"
    assert all(
        text[m["start"] : m["end"]] == CAT[m["entity_id"]]["name"]
        for m in p["mentions"]
    )


@pytest.mark.parametrize(
    "text",
    [
        "如果资料提到模块甲，采集器是什么",
        "模块甲，采集器是什么",
        "采集器和模块甲有什么区别，资料提到独立模块乙",
        "模块甲是什么，采集器是什么",
    ],
)
def test_do_not_discard_conditions_or_other_subjects(text):
    assert entity_roles.scope(text, CAT)["query"] == text


def test_direct_location_uses_verified_edge_and_bound_value(monkeypatch):
    from contextlib import nullcontext

    from app import retrieval
    from app.models import Question
    from app.recall import Candidates

    c = card()
    c.update(id="1", kind="definition", terms=[], summary="采集器的安装位置为模块甲。")
    c["relations"][0]["predicate"] = "安装位置"
    evidence = Evidence({"1": c})
    monkeypatch.setattr(retrieval.store, "database", nullcontext)
    monkeypatch.setattr(retrieval.store, "snapshot", lambda db: ({}, CAT, evidence, CAT))
    monkeypatch.setattr(retrieval, "collect", lambda *a, **kw: Candidates([c], {}, {}))
    q = Question(question="采集器的安装位置是什么？", decision="local")
    assert retrieval.retrieve(q, None, {}).ranked == [c]
    c["summary"] = "采集器的安装位置不是模块甲。"
    assert not retrieval.retrieve(q, None, {}).ranked
