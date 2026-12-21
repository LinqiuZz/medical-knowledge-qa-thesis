"""Tests for the conservative issue #8 qualification shadow adapter."""

from __future__ import annotations

import json
import os
import sqlite3
from types import SimpleNamespace

import pytest

from app import qualification_adapter as adapter
from app import store, workflow
from app.models import Question
from app.planning import QueryPlan
from app.properties import DirectProperty, PropertyMatch
from app.qualification import Constraint, PublishedSnapshot, Subquestion, qualify
from app.recall import Recall


def pm(**changes):
    values = {
        "subject": "x",
        "aliases": ("甲酶", "甲"),
        "setting": (),
        "left": "抑制",
        "right": "乙酶",
        "count": 0,
        "category": (),
        "setting_id": None,
        "catalogue": {},
        "modifier": "",
        "quantity": "",
        "qualifier": "",
    }
    values.update(changes)
    return PropertyMatch(**values)


def plan(**changes):
    values = {
        "ids": ["x"],
        "intent": "context",
        "dimension": None,
        "required": None,
        "aspect": None,
        "path": None,
    }
    values.update(changes)
    return QueryPlan(**values)


def direct(**changes):
    values = {
        "subject": "x",
        "predicate": "抑制",
        "target": "y",
        "subject_names": ("甲酶", "甲"),
        "names": ("乙酶",),
    }
    values.update(changes)
    return DirectProperty(**values)


@pytest.mark.parametrize(
    "value, expected",
    [
        (None, False),
        ("", False),
        ("legacy", False),
        ("on", False),
        ("SHADOW", False),
        (" shadow ", False),
        ("shadowy", False),
        ("shadow", True),
    ],
)
def test_shadow_switch_is_exact_and_fail_closed(value, expected):
    environ = {} if value is None else {adapter.MODE_ENV: value}
    assert adapter.shadow_enabled(environ) is expected


def test_simple_property_match_is_mapped_without_approximation():
    query = plan(property_match=pm(), excluded=("noise",))
    subquestion = adapter.subquestion_from_query(query, "甲酶抑制乙酶吗？")

    assert subquestion is not None
    assert subquestion.id == "query.property_match"
    assert subquestion.target == "x"
    assert subquestion.excluded == ("noise",)
    assert subquestion.aliases == ("甲酶", "甲")
    assert subquestion.constraints == (Constraint(predicate="抑制", value="乙酶"),)


def test_property_match_preserves_original_object_id_case_from_question():
    from app.properties import property_filter

    catalogue = {
        "a": {"name": "甲酶", "aliases": ["甲酶"]},
        "ABC": {"name": "丙酶", "aliases": ["丙酶"]},
        "abc": {"name": "丁酶", "aliases": ["丁酶"]},
    }
    question_text = "甲酶抑制哪种ABC？"
    matched = property_filter(question_text, {"a"}, catalogue)
    assert matched is not None
    query = plan(ids=["a"], property_match=matched)
    subquestion = adapter.subquestion_from_query(query, question_text)
    assert subquestion is not None
    assert subquestion.constraints[0].predicate == "抑制"
    assert subquestion.constraints[0].value == "ABC"

    snap = PublishedSnapshot(
        revisions={"p1": "r1"},
        aliases={"a": ("甲酶",), "ABC": ("丙酶",), "abc": ("丁酶",)},
    )
    cand = {
        "id": "p1",
        "revision": "r1",
        "entities": ["a", "abc"],
        "summary": "甲酶抑制ABC。",
        "relations": [{"subject": "a", "predicate": "抑制", "object": "abc"}],
    }
    verdict = qualify(subquestion, snap, [cand]).verdicts[0]
    assert not verdict.eligible
    assert verdict.reason == "value_conflict"


def test_property_match_object_span_ignores_subject_case_collision():
    from app.properties import property_filter

    catalogue = {
        "x": {"name": "abc酶", "aliases": ["abc酶"]},
        "ABC": {"name": "丙酶", "aliases": ["丙酶"]},
        "abc": {"name": "丁酶", "aliases": ["丁酶", "abc"]},
    }
    question_text = "abc酶抑制哪种ABC？"
    matched = property_filter(question_text, {"x"}, catalogue)
    assert matched is not None
    assert matched.right == "abc"
    assert matched.right_span == (8, 11)
    assert question_text[matched.right_span[0] : matched.right_span[1]] == "ABC"

    query = plan(ids=["x"], property_match=matched)
    subquestion = adapter.subquestion_from_query(query, question_text)
    assert subquestion is not None
    assert subquestion.constraints[0].value == "ABC"

    snap = PublishedSnapshot(
        revisions={"p1": "r1"},
        aliases={k: tuple(v["aliases"]) for k, v in catalogue.items()},
    )
    cand = {
        "id": "p1",
        "revision": "r1",
        "entities": ["x", "abc"],
        "summary": "abc酶抑制ABC。",
        "relations": [{"subject": "x", "predicate": "抑制", "object": "abc"}],
    }
    verdict = qualify(subquestion, snap, [cand]).verdicts[0]
    assert not verdict.eligible
    assert verdict.reason == "value_conflict"


@pytest.mark.parametrize(
    ("question_text", "expected_raw"),
    [
        ("请问abc酶抑制哪种类型的 ＡＢＣ ？", "ＡＢＣ"),
        ("abc酶抑制哪种ABC的？", "ABC"),
        ("abc酶抑制哪种的ABC？", "ABC"),
    ],
)
def test_property_match_right_span_strips_prefixes_fillers_and_whitespace(
    question_text, expected_raw
):
    from app.properties import property_filter

    catalogue = {"x": {"name": "abc酶", "aliases": ["abc酶"]}}
    matched = property_filter(question_text, {"x"}, catalogue)
    assert matched is not None
    assert matched.right == "abc"
    assert matched.right_span is not None
    assert question_text[matched.right_span[0] : matched.right_span[1]] == expected_raw

    subquestion = adapter.subquestion_from_query(
        plan(ids=["x"], property_match=matched), question_text
    )
    assert subquestion is not None
    assert subquestion.constraints[0].value == expected_raw


@pytest.mark.parametrize("prefix", ["Café酶", "10Å"])
@pytest.mark.parametrize("form", ["NFC", "NFD"])
def test_property_match_right_span_preserves_case_under_nfc_and_nfd(prefix, form):
    import unicodedata
    from app.models import Entity, Relation
    from app.planning import parse

    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE revision(id TEXT, article TEXT, state TEXT)")
    catalogue = {
        key: Entity(id=key, name=name, kind="酶", aliases=[name]).model_dump()
        for key, name in [("x", "甲酶"), ("ABC", "丙酶"), ("abc", "丁酶")]
    }
    card = {
        "id": "r1.1",
        "revision": "r1",
        "entities": ["x", "abc"],
        "kind": "context",
        "terms": [prefix],
        "summary": prefix + "条件下甲酶抑制ABC。",
        "relations": [
            Relation(subject="x", predicate="抑制", object="abc").model_dump()
        ],
    }
    evidence = {card["id"]: card}
    q = Question(
        question=unicodedata.normalize(form, prefix) + "条件下甲酶抑制哪种ABC？",
        decision="local",
    )
    query = parse(q, catalogue, evidence, catalogue)
    assert query.ids == ["x"] and query.property_match is not None
    assert query.property_match.right_span is not None
    start, end = query.property_match.right_span
    assert q.question[start:end] == "ABC"

    subquestion = adapter.subquestion_from_query(query, q.question)
    assert subquestion is not None
    assert subquestion.constraints[0].value == "ABC"

    result = adapter.shadow_record(
        db,
        query,
        q.question,
        [card],
        articles={"r1": {"passages": [card]}},
        catalogue=catalogue,
        evidence=evidence,
    )
    db.close()
    assert result["main_reason"] == "value_conflict"
    assert result["eligible_ids"] == []


@pytest.mark.parametrize("form", ["NFC", "NFD"])
def test_property_match_right_span_preserves_combining_marks_in_object(form):
    import unicodedata
    from app.properties import property_filter

    obj = unicodedata.normalize(form, "Café")
    question_text = f"甲酶抑制哪种{obj}？"
    matched = property_filter(question_text, {"x"}, {"x": {"aliases": ["甲酶"]}})
    assert matched is not None
    assert matched.right_span is not None
    start, end = matched.right_span
    assert question_text[start:end] == obj
    subquestion = adapter.subquestion_from_query(
        plan(ids=["x"], property_match=matched), question_text
    )
    assert subquestion is not None
    assert subquestion.constraints[0].value == obj


def test_property_modifier_and_count_use_existing_constraint_fields():
    query = plan(property_match=pm(count=2, modifier="便携型"))
    subquestion = adapter.subquestion_from_query(query, "便携型甲酶抑制哪两个乙酶？")

    assert subquestion is not None
    constraint = subquestion.constraints[0]
    assert constraint.modifier == "便携型"
    assert constraint.quantity == 2


@pytest.mark.parametrize(
    "changes",
    [
        pytest.param({"category": ("左心房", "右心房")}, id="category"),
        pytest.param({"setting": ("检查",)}, id="setting"),
        pytest.param({"setting_id": "examination"}, id="setting_id"),
        pytest.param({"quantity": "个"}, id="quantity_classifier"),
        pytest.param({"qualifier": "空腹"}, id="qualifier"),
        pytest.param({"aliases": ()}, id="missing_aliases"),
        pytest.param({"left": ""}, id="empty_predicate"),
        pytest.param({"subject": "y"}, id="subject_mismatch"),
    ],
)
def test_property_match_without_a_lossless_constraint_is_skipped(changes):
    query = plan(property_match=pm(**changes))
    assert adapter.subquestion_from_query(query, "甲酶抑制乙酶吗？") is None


@pytest.mark.parametrize(
    "changes",
    [
        pytest.param({"ids": ["x", "y"]}, id="multiple_targets"),
        pytest.param({"path": object()}, id="path"),
        pytest.param({"aspect": "用法"}, id="aspect"),
        pytest.param({"required": "抑制"}, id="required"),
        pytest.param({"dimension": "definition"}, id="dimension"),
        pytest.param({"context": ("c",)}, id="context"),
    ],
)
def test_query_semantics_without_subquestion_fields_are_skipped(changes):
    query = plan(property_match=pm(), **changes)
    assert adapter.subquestion_from_query(query, "甲酶抑制乙酶吗？") is None


@pytest.mark.parametrize(
    "question",
    ["甲酶不抑制乙酶吗？", "甲酶未抑制乙酶吗？", "甲酶并非抑制乙酶吗？"],
)
def test_negated_question_is_skipped_because_queryplan_has_no_polarity(question):
    query = plan(property_match=pm())
    assert adapter.subquestion_from_query(query, question) is None


def test_multiple_plan_kinds_together_are_skipped():
    query = plan(property_match=pm(), direct=direct())
    assert adapter.subquestion_from_query(query, "甲酶抑制乙酶吗？") is None


def test_direct_property_maps_only_a_unique_target_surface():
    query = plan(intent="context", direct=direct())
    subquestion = adapter.subquestion_from_query(query, "甲酶抑制哪种乙酶？")

    assert subquestion is not None
    assert subquestion.id == "query.direct"
    assert subquestion.target == "x"
    assert subquestion.aliases == ("甲酶", "甲")
    assert subquestion.constraints == (
        Constraint(predicate="抑制", value="乙酶", unique=True),
    )


@pytest.mark.parametrize("names", [(), ("乙酶", "乙")])
def test_direct_property_with_ambiguous_value_surface_is_skipped(names):
    query = plan(direct=direct(names=names))
    assert adapter.subquestion_from_query(query, "甲酶抑制哪种乙酶？") is None


def test_bare_definition_plan_maps_to_target_only_subquestion():
    query = plan(intent="definition", excluded=("noise",))
    subquestion = adapter.subquestion_from_query(query, "P波是什么？")

    assert subquestion is not None
    assert subquestion.id == "query.definition"
    assert subquestion.target == "x"
    assert subquestion.excluded == ("noise",)
    assert subquestion.aliases == ()
    assert subquestion.constraints == ()


@pytest.mark.parametrize(
    "changes",
    [
        pytest.param({"ids": ["x", "y"]}, id="multiple_targets"),
        pytest.param({"path": object()}, id="path"),
        pytest.param({"aspect": "用法"}, id="aspect"),
        pytest.param({"required": "抑制"}, id="required"),
        pytest.param({"dimension": "definition"}, id="dimension"),
        pytest.param({"context": ("c",)}, id="context"),
        pytest.param({"intent": "context"}, id="open_context_plan"),
        pytest.param({"intent": "related"}, id="related_plan"),
    ],
)
def test_definition_plan_with_unrepresentable_semantics_is_skipped(changes):
    query = plan(**{"intent": "definition", **changes})
    assert adapter.subquestion_from_query(query, "P波是什么？") is None


@pytest.mark.parametrize("question", ["P波不抑制乙酶吗？", "P波未出现吗？"])
def test_negated_definition_question_is_skipped(question):
    query = plan(intent="definition")
    assert adapter.subquestion_from_query(query, question) is None


def _memory_revisions():
    connection = sqlite3.connect(":memory:")
    connection.execute("CREATE TABLE revision(id TEXT, state TEXT, article TEXT)")
    rows = [
        ("r1", "published", 2),
        ("r2", "published", 1),
        ("old", "withdrawn", 2),
        ("old2", "superseded", 1),
        ("draft", "draft", 1),
    ]
    for revision_id, state, passages in rows:
        article = {"passages": [{} for _ in range(passages)]}
        connection.execute(
            "INSERT INTO revision VALUES (?, ?, ?)", (revision_id, state, json.dumps(article))
        )
    return connection


def test_published_snapshot_only_uses_published_revisions_and_keeps_retired_ids():
    connection = _memory_revisions()
    articles = {
        "r1": SimpleNamespace(passages=[object(), object()]),
        "r2": SimpleNamespace(passages=[object()]),
    }
    catalogue = {
        "x": {"name": "甲酶", "aliases": ["甲酶", "甲"]},
        "y": {"name": "乙", "aliases": ["乙酶", "乙"]},
    }
    def linked(object_id):
        return {"subject": "x", "predicate": "抑制", "object": object_id}

    evidence = {
        "r1.1": {"relations": [linked("y")]},
        "r1.2": {"relations": [linked("y"), linked("z")]},
        "ghost.1": {"relations": [linked("ghost")]},
        "old.1": {"relations": [linked("y")]},
    }

    snapshot = adapter.published_snapshot(connection, articles, catalogue, evidence)

    assert snapshot.revisions == {"r1.1": "r1", "r1.2": "r1", "r2.1": "r2"}
    assert snapshot.withdrawn == frozenset({"old.1", "old.2", "old2.1"})
    assert snapshot.aliases == {
        "x": ("甲酶", "甲"),
        "y": ("乙酶", "乙"),
    }
    assert snapshot.relations == (("x", "抑制", "y"), ("x", "抑制", "z"))


def test_published_snapshot_marks_withdrawn_and_unpublished_candidates_hard():
    connection = _memory_revisions()
    catalogue = {
        "x": {"name": "甲酶", "aliases": ["甲酶", "甲"]},
        "y": {"name": "乙酶", "aliases": ["乙酶"]},
    }
    snapshot = adapter.published_snapshot(
        connection,
        {"r1": SimpleNamespace(passages=[object(), object()])},
        catalogue,
        {},
    )
    subquestion = Subquestion(
        text="",
        target="x",
        constraints=(Constraint(predicate="抑制", value="乙酶"),),
    )
    candidates = [
        {
            "id": candidate_id,
            "revision": candidate_id.split(".")[0],
            "entities": ["x"],
            "summary": "甲酶抑制乙酶。",
            "relations": [],
        }
        for candidate_id in ("r1.1", "old.1", "draft.1")
    ]

    result = qualify(subquestion, snapshot, candidates)
    reasons = [verdict.reason for verdict in result.verdicts]

    assert reasons == ["supported", "withdrawn", "unpublished"]


def _ask(question="P波是什么？"):
    return workflow.answer(
        Question(
            question=question,
            decision="local",
            semantic=False,
            rerank=False,
            generator="extract",
            save_history=False,
            candidate_limit=4,
        ),
        Recall(None),
    )


def _without_timing(value):
    timing = {"elapsed_ms", "started_ms", "retrieval_ms", "decision_ms"}
    if isinstance(value, dict):
        return {key: _without_timing(item) for key, item in value.items() if key not in timing}
    if isinstance(value, list):
        return [_without_timing(item) for item in value]
    return value


@pytest.fixture
def core_store(tmp_path, monkeypatch):
    for name in list(os.environ):
        if name.endswith("_API_KEY"):
            monkeypatch.delenv(name, raising=False)
    monkeypatch.delenv(adapter.MODE_ENV, raising=False)
    monkeypatch.setenv("ECG_DB", str(tmp_path / "qualification-shadow.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    store.init()


def test_default_and_legacy_paths_never_call_the_shadow(core_store, monkeypatch):
    def forbidden(*args, **kwargs):
        raise AssertionError("shadow adapter called without the explicit switch")

    monkeypatch.setattr(adapter, "shadow_record", forbidden)

    default = _ask()
    assert "qualification_shadow" not in default["trace"]

    for mode in ("legacy", "on", "typo"):
        monkeypatch.setenv(adapter.MODE_ENV, mode)
        result = _ask()
        assert "qualification_shadow" not in result["trace"]
        assert _without_timing(result) == _without_timing(default)


def test_shadow_adds_only_a_trace_and_preserves_candidates(core_store, monkeypatch):
    baseline = _ask()
    monkeypatch.setenv(adapter.MODE_ENV, adapter.SHADOW)

    # Force a supported subquestion to exercise the qualify trace itself;
    # the bare definition mapping is covered separately below.
    subquestion = Subquestion(text="合成影子子问", target="PW", constraints=())
    monkeypatch.setattr(adapter, "subquestion_from_query", lambda query, question: subquestion)

    result = _ask()
    record = result["trace"]["qualification_shadow"]

    assert record["status"] == "ok"
    assert record["mode"] == "shadow"
    assert record["candidate_count"] == len(record["verdicts"]) > 0
    assert record["candidate_budget"] == 4
    assert [verdict["candidate_id"] for verdict in record["verdicts"]] == [
        candidate["id"] for candidate in baseline["trace"]["filter"]["candidates"]
    ]
    shadow_trace = _without_timing(result["trace"])
    shadow_trace.pop("qualification_shadow")
    assert shadow_trace == _without_timing(baseline["trace"])
    assert {key: result[key] for key in ("status", "answer", "claims", "citations")} == {
        key: baseline[key] for key in ("status", "answer", "claims", "citations")
    }


def test_shadow_skips_an_unrepresentable_plan_without_changing_the_result(core_store, monkeypatch):
    # An aspect-filtered attribute plan has no lossless Constraint mapping.
    baseline = _ask("P波的正常值是多少？")
    monkeypatch.setenv(adapter.MODE_ENV, adapter.SHADOW)

    result = _ask("P波的正常值是多少？")

    assert result["trace"]["qualification_shadow"] == {
        "status": "skipped",
        "reason": "unsupported_query_plan",
    }
    shadow_trace = _without_timing(result["trace"])
    shadow_trace.pop("qualification_shadow")
    assert shadow_trace == _without_timing(baseline["trace"])


def test_bare_definition_plan_runs_real_qualification_shadow(core_store, monkeypatch):
    baseline = _ask()
    monkeypatch.setenv(adapter.MODE_ENV, adapter.SHADOW)

    result = _ask()
    record = result["trace"]["qualification_shadow"]

    assert record["status"] == "ok"
    assert record["mode"] == "shadow"
    assert record["mapping"] == "query.definition"
    assert record["target"] == "PW"
    assert record["candidate_count"] == len(record["verdicts"]) > 0
    assert record["candidate_budget"] == 4
    assert [verdict["candidate_id"] for verdict in record["verdicts"]] == [
        candidate["id"] for candidate in baseline["trace"]["filter"]["candidates"]
    ]
    assert record["main_reason"] == "supported"
    assert any(verdict["reason"] == "supported" for verdict in record["verdicts"])
    shadow_trace = _without_timing(result["trace"])
    shadow_trace.pop("qualification_shadow")
    assert shadow_trace == _without_timing(baseline["trace"])
    assert {key: result[key] for key in ("status", "answer", "claims", "citations")} == {
        key: baseline[key] for key in ("status", "answer", "claims", "citations")
    }


def test_shadow_exception_falls_back_to_the_legacy_result(core_store, monkeypatch):
    baseline = _ask()
    monkeypatch.setenv(adapter.MODE_ENV, adapter.SHADOW)

    def boom(*args, **kwargs):
        raise RuntimeError("synthetic shadow failure")

    monkeypatch.setattr(adapter, "shadow_record", boom)
    result = _ask()

    assert result["trace"]["qualification_shadow"] == {
        "status": "error",
        "error": "RuntimeError",
    }
    shadow_trace = _without_timing(result["trace"])
    shadow_trace.pop("qualification_shadow")
    assert shadow_trace == _without_timing(baseline["trace"])
    assert {key: result[key] for key in ("status", "answer", "claims", "citations")} == {
        key: baseline[key] for key in ("status", "answer", "claims", "citations")
    }


def test_shadow_record_skips_before_touching_the_snapshot():
    query = plan()
    record = adapter.shadow_record(
        None, query, "无约束的问题", [], articles={}, catalogue={}, evidence={}
    )
    assert record == {
        "status": "skipped",
        "reason": "unsupported_query_plan",
    }
