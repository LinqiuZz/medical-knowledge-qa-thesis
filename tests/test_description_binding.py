"""Original subquestion constraints survive implicit and explicit lookup."""

from unittest.mock import patch

import pytest

from app import gateway, workflow
from app.models import Question
from app.recall import Recall
from benchmarks.e2_run import replay
from benchmarks.retrieval import frozen_database


@pytest.fixture(scope="module")
def ask():
    with frozen_database() as (_, cards), patch.object(
        gateway, "post", side_effect=AssertionError("offline")
    ) as net:
        def run(question):
            result = workflow.answer(Question(question=question, **replay.DESIGN["query"]), Recall(None))
            row = replay.compact(result, cards)
            assert row["valid"]
            return row
        yield run
        net.assert_not_called()


@pytest.mark.parametrize("question", [
    "只依据《资料甲》自然起搏点叫什么",
    "请仅依据《资料甲》，什么是自然起搏点",
    "《资料甲》中自然起搏点是啥",
    "只依据《资料甲》解释P波是什么",
    "只根据《资料甲》P波是什么",
    "只依据《资料甲》窦房结的作用是什么",
    "只依据《资料甲》，SR是哪个心律的缩写",
    "只依据《资料甲》P波和QRS波群分别是什么",
    "只依据《心脏》自然起搏点叫什么",
    "只依据《心房》P波是什么",
])
def test_unavailable_source_does_not_fall_back_to_any_definition(ask, question):
    row = ask(question)
    assert row["status"] == "insufficient"
    assert row["claims"] == row["citations"] == 0


@pytest.mark.parametrize("text,expected", [
    ("根据《PTB-XL 标注字典》，NORM表示什么", "ptbxl.1"),
    ("只依据《Arrhythmias》自然起搏点叫什么", "medline_rhythm.1"),
])
def test_named_source_still_permits_the_matching_definition(ask, text, expected):
    row = ask(text)
    assert row["status"] == "answered" and row["units"][0]["direct"] == [expected]


@pytest.mark.parametrize("text", [
    "根据《甲》和《乙》，自然起搏点叫什么", "不要依据《Arrhythmias》自然起搏点叫什么",
])
def test_mixed_or_excluded_publications_do_not_authorize_a_definition(ask, text):
    row = ask(text)
    assert row["status"] == "clarify" and not row["citations"]


@pytest.mark.parametrize("text", [
    "自然起搏点是啥", "自然起搏点叫啥名", "什么是自然起搏点", "请问自然起搏点叫什么名字",
    "心脏的自然起搏点是什么", "自然起搏点是指什么", "只依据《Arrhythmias》自然起搏点叫什么",
])
def test_implicit_description_is_resolved_before_recall(ask, text):
    row = ask(text)
    unit, = row["units"]
    assert unit["targets"] == ["SA_NODE"]
    assert unit["direct"] == ["medline_rhythm.1"] and len(unit["candidate"]) <= 4


@pytest.mark.parametrize("same_id", [False, True])
def test_bound_description_cannot_use_a_different_definition(ask, monkeypatch, same_id):
    from app import retrieval

    original = retrieval.collect

    def missing(q, recall, query, articles, catalogue, evidence, trace, **kw):
        pool = original(q, recall, query, articles, catalogue, evidence, trace, **kw)
        assert query.ids == ["SA_NODE"]
        pid = query.definition_support[0][0]
        pool.cards = [dict(evidence[pid], id=pid if same_id else "other.1", summary="窦房结是另一种结构。")]
        return pool

    monkeypatch.setattr(retrieval, "collect", missing)
    result = ask("自然起搏点叫什么")
    assert result["status"] == "insufficient" and not result["citations"]


def test_description_requires_unique_owner_and_positive_heading():
    from app.inference import described_definitions

    cat = {k: {"name": name, "aliases": [name]} for k, name in {"a": "甲项", "b": "乙项"}.items()}

    def card(k, summary):
        return dict(entities=[k], summary=summary, terms=["感应部件"], kind="definition")

    evidence = {"1": card("a", "甲项是仪器的主要感应部件。")}

    def lookup(q="主要感应部件叫什么"):
        return described_definitions(q, cat, evidence)

    assert lookup() == {"a": ["1"]}
    assert lookup("仪器的主要感应部件叫什么") == {"a": ["1"]}
    assert not lookup("机械的主要感应部件叫什么")
    for text in ("不是主要感应部件是什么", "假如主要感应部件是什么", "主要感应部件的颜色是什么"):
        assert not lookup(text)
    for negative in ("乙项不是仪器的主要感应部件。", "乙项可能是仪器的主要感应部件。",
                     "乙项是仪器的主要感应部件之一。", "乙项是某种仪器。甲项是仪器的主要感应部件。"):
        evidence["2"] = card("b", negative)
        assert lookup() == {"a": ["1"]}
    evidence["2"] = card("b", "乙项是仪器的主要感应部件。")
    assert set(lookup()) == {"a", "b"}
    cat["b"]["aliases"].append("甲项")
    assert lookup() is None


@pytest.mark.parametrize("text,order", [
    ("心电图中哪两种波形分别反映心房和心室？", ["PW", "QRS"]),
    ("哪两种波形分别代表心室及心房的电活动", ["QRS", "PW"]),
    ("十二导联是几个观察角度？所属的检查中哪两种波形分别反映心房与心室？", ["PW", "QRS"]),
])
def test_reverse_pair_is_one_question_and_ordered_by_property(ask, text, order):
    row = ask(text)
    assert row["status"] == "answered"
    assert len(row["units"]) == (2 if "所属" in text else 1)
    unit = row["units"][-1]
    assert unit["targets"] == order
    assert set(unit["direct"]) == {"medline.2", "medline.3"}
    assert len(unit["candidate"]) <= 4


def test_single_wave_cannot_be_satisfied_by_one_side(ask):
    row = ask("哪个波形反映心房和心室？")
    assert row["status"] == "clarify" and not row["citations"]


def test_named_parallel_subjects_remain_independent(ask):
    row = ask("P波和QRS波群分别反映什么")
    assert [unit["targets"] for unit in row["units"]] == [["PW"], ["QRS"]]


def test_pair_must_be_present_in_full_in_the_bounded_pool(ask, monkeypatch):
    from app import retrieval

    original = retrieval.collect

    def missing(q, recall, query, articles, catalogue, evidence, trace, **kw):
        pool = original(q, recall, query, articles, catalogue, evidence, trace, **kw)
        pool.cards = [c for c in pool.cards if c["entities"][0] != "PW"]
        return pool

    monkeypatch.setattr(retrieval, "collect", missing)
    row = ask("哪两种波形分别代表心房及心室的电活动")
    assert row["status"] == "insufficient" and not row["citations"]


def test_conditional_description_cannot_fall_through_to_keyword_overlap(ask):
    row = ask("假如自然起搏点是啥")
    assert row["status"] == "clarify" and not row["citations"]


def test_textbook_chamber_aliases_are_properties_not_split_targets(tmp_path, monkeypatch):
    from app import store

    monkeypatch.setenv("ECG_DB", str(tmp_path / "textbooks.db"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "textbooks")
    monkeypatch.setenv("NEO4J_URI", "")
    store.init()
    with store.request_scope(), patch.object(gateway, "post", side_effect=AssertionError("offline")):
        _, _, cards, _ = store.request_snapshot()
        for question, order in [
            ("心电图中哪两种波形分别反映心房和心室？", ["PW", "QRS"]),
            ("哪两种波形分别代表心室及心房的电活动", ["QRS", "PW"]),
            ("十二导联是几个观察角度？所属的检查中哪两种波形分别反映心房与心室？", ["PW", "QRS"]),
        ]:
            result = workflow.answer(Question(question=question, **replay.DESIGN["query"]), Recall(None))
            row = replay.compact(result, cards)
            assert row["valid"] and row["status"] == "answered"
            assert len(row["units"]) == (2 if "所属" in question else 1)
            unit = row["units"][-1]
            assert unit["targets"] == order and len(unit["candidate"]) <= 4
            assert set(unit["direct"]) == {"medline.2", "medline.3"}
            answer = result["answer"].rsplit("：", 1)[-1]
            assert (answer.index("P 波") < answer.index("QRS 波群")) == (order[0] == "PW")


def test_pair_does_not_mix_exams_revisions_or_unrelated_details():
    from app.inference import paired_waves

    catalogue = {k: {"kind": "波形"} for k in "abc"}
    catalogue.update({k: {"kind": "检查"} for k in "xy"})

    def card(wave, clause, revision="1", exam="x"):
        return dict(entities=[wave], summary=clause, kind="definition", revision=revision,
                    relations=[dict(subject=exam, predicate="包含波形", object=wave)])

    pool = {"a": card("a", "反映心房的电活动。"), "b": card("b", "反映心室的电活动。")}

    def lookup():
        return paired_waves(("心室", "心房"), None, catalogue, pool)

    assert lookup() == {("b", "a"): [("b", "a")]}
    for other in (card("b", "反映心室的电活动。", revision="2"),
                  card("b", "反映心室的电活动。", exam="y"),
                  card("b", "反映心室复极。"), card("b", "不能反映心室的电活动。")):
        pool["b"] = other
        assert not lookup()
    pool["b"] = card("b", "反映心室的电活动。")
    pool["c"] = card("c", "反映心室的电活动。")
    assert len(lookup()) == 2
