"""Index isolation, open-slot matching, and precision on unseen phrasing."""

import json
import sqlite3
from contextlib import closing

import pytest

from app import entity_roles, store, terms
from app.compound import split_question
from app.properties import property_filter


def test_qualified_continuation_preserves_scope_and_sentence_boundary():
    cat = {"x": entry("记录盒")}
    assert split_question("记录盒采集数据，并保存哪里的记录？", cat) == [
        "记录盒采集数据，并保存哪里的记录"
    ]
    assert len(split_question("记录盒采集数据。并保存哪里的记录？", cat)) == 2
    assert len(split_question("记录盒采集什么，并使用什么存储？", cat)) == 2


def test_corrected_subject_is_preserved_and_alternative_is_excluded():
    cat = {"x": entry("记录盒"), "y": entry("压力")}
    parts = split_question("记录盒不是采集压力，而是采集什么？", cat)
    assert len(parts) == 1
    plan = entity_roles.scope(parts[0], cat)
    assert plan["targets"] == ["x"] and plan["query"] == "记录盒采集什么"
    assert entity_roles.excluded_entities(plan) == {"y"}


def test_typed_followup_requires_explicit_local_support():
    check = property_filter("甲装置将信号送往哪个心腔", {"x"}, {"x": entry("甲装置")})
    card = {"entities": ["x"], "kind": "context", "terms": ["甲装置", "左心室"]}
    assert check(dict(card, summary="甲装置没有显示屏。将信号送往左心室。"))
    assert not check(dict(card, summary="甲装置将信号送往主动脉。"))
    assert not check(dict(card, summary="甲装置不将信号送往左心室。"))
    assert not check(dict(card, summary="甲装置没有显示屏。将信号送往右心房。"))


def test_comparison_reserves_each_subject_or_shared_passage():
    with closing(sqlite3.connect(":memory:")) as db:
        db.execute("CREATE VIRTUAL TABLE lex USING fts5(pid UNINDEXED, content)")
        db.execute("CREATE TABLE passage(id TEXT PRIMARY KEY, payload TEXT)")

        def insert(pid, kind, entities, content="term"):
            payload = json.dumps({"kind": kind, "entities": entities})
            db.execute("INSERT INTO passage VALUES (?,?)", (pid, payload))
            db.execute("INSERT INTO lex VALUES (?,?)", (pid, content))

        insert("a1", "definition", ["a"])
        insert("a2", "definition", ["a"])
        insert("b", "definition", ["b"], "term another word")
        insert("other", "comparison", ["a", "c"])
        insert("not-found", "comparison", ["a", "b"], "unrelated")
        assert store.lexical(db, "term", 2, comparison_subjects=("a", "b")) == [
            "a1",
            "b",
        ]
        insert("both", "comparison", ["b", "a", "c"])
        assert store.lexical(db, "term", 1, comparison_subjects=("a", "b")) == ["both"]


def entry(*aliases, kind="术语"):
    return {"aliases": list(aliases), "name": aliases[0], "kind": kind}


def test_index_scope_offsets_and_collisions():
    live = terms.PublishedCatalogue({"lead": entry("ECG"), "signal": entry("心电图")})
    old = terms.PublishedCatalogue({**live, "archive": entry("ecg", "心电图机")})
    assert terms.alias_index(live) is terms.alias_index(live)
    assert terms.alias_index(old) is not terms.alias_index(live)
    assert terms.spans("测Ｅ Ｃ Ｇ和心电图机", old) == [
        (1, 6, ("archive", "lead")),
        (7, 11, ("archive",)),
    ]
    assert terms.resolve("ECG", old, active=live) == ([], True)
    assert terms.resolve("ECG", live) == (["lead"], False)
    assert terms.resolve("ECG2 xECG", live) == ([], False)
    assert terms.resolve("①ECG 示例", live) == (["lead"], False)


def test_explicit_published_spelling_wins_and_preview_can_change():
    preview = {"a": entry("心电图")}
    assert terms.resolve("心电途", preview) == (["a"], False)
    preview["b"] = entry("心电途")
    assert terms.resolve("心电途", preview) == (["b"], False)


def test_shared_suffix_from_active_dictionary_only():
    cat = terms.PublishedCatalogue(
        {
            "x": entry("甲型心电图", kind="检查"),
            "y": entry("乙型心电图", kind="检查"),
        }
    )
    assert entity_roles.normalize("甲型与乙型心电图", cat) == "甲型心电图与乙型心电图"
    assert terms.resolve("甲型和乙型心电图", cat) == (["x", "y"], False)


@pytest.mark.parametrize(
    "question,yes,no",
    [
        (
            "记录盒启动后传输哪些内容",
            "记录盒启动后传输采样数据。",
            "记录盒停机后传输采样数据。",
        ),
        (
            "记录盒依靠什么保持连续供电",
            "记录盒依靠双电池保持连续供电。",
            "记录盒依靠双电池保持稳定通信。",
        ),
        (
            "记录盒采集哪两个指标",
            "记录盒采集振幅与频率。",
            "记录盒采集振幅，显示日期与时间。",
        ),
        (
            "记录盒采集哪三个指标",
            "记录盒采集振幅、周期与频率。",
            "记录盒采集振幅与频率。",
        ),
        (
            "记录盒用什么编码采样数据",
            "记录盒用压缩算法编码采样数据。",
            "记录盒用算法编码日志。另一个设备编码采样数据。",
        ),
        ("记录盒传输什么", "记录盒传输采样数据。", "记录盒不传输采样数据。"),
    ],
)
def test_unseen_predicates_keep_both_constraints(question, yes, no):
    check = property_filter(question, {"x"}, {"x": entry("记录盒")})
    card = {"kind": "context", "entities": ["x"], "summary": yes}
    assert check.check(card) == "supported"
    assert not check({**card, "summary": no})
    assert check.check({**card, "entities": ["y", "x"]}) == "subject"
