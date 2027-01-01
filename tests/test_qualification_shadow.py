"""Issue #19 tests for the default-off qualification shadow.

Synthetic text and the seeded core catalogue only.  Every test clears cloud
keys, uses a temporary SQLite database and never calls a real model.
"""

from __future__ import annotations

import hashlib
import json
import sqlite3

import pytest
from fastapi.testclient import TestClient

from app import gateway, qualification_adapter, store, workflow
from app.main import create_app
from app.models import Article, Question
from app.planning import QueryPlan
from app.properties import DirectProperty, PropertyMatch
from app.qualification import PublishedSnapshot, may_override_with_semantic_review, qualify
from app.recall import Recall

adapter = qualification_adapter

NO_KEY_ENV = (
    "NEO4J_URI",
    "JEV_API_KEY",
    "TYPESAFE_API_KEY",
    "WEMM_API_KEY",
    "LINGSHU_API_KEY",
    "QWEN_RERANK_API_KEY",
    "LANGFUSE_PUBLIC_KEY",
    "LANGFUSE_SECRET_KEY",
    "HEARTQA_JEV_PLANNING",
    "HEARTQA_JEV_EVIDENCE",
    "HEARTQA_PLAN_CONTRACT",
    "HEARTQA_MODEL_LEDGER",
    "HEARTQA_SUBQUESTION_REVIEW",
    "HEARTQA_EVIDENCE_QUALIFY",
)

QUESTION = "甲酶素直接抑制什么？"
QUANTITY_QUESTION = "甲酶素抑制哪两个酶素？"
CROSS_QUESTION = "甲酶素抑制什么物质？"
MULTI = "甲酶素直接抑制什么？甲酶素抑制哪两个酶素？"


@pytest.fixture
def core_db(tmp_path, monkeypatch):
    for name in NO_KEY_ENV:
        monkeypatch.delenv(name, raising=False)
    monkeypatch.setenv("ECG_DB", str(tmp_path / "qualification-shadow.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    monkeypatch.setattr(gateway, "transport", gateway.Gateway(2))
    store.init()
    yield tmp_path


def _article() -> Article:
    return Article.model_validate(
        {
            "source": "r19synthetic",
            "title": "R19 合成酶学资料",
            "publisher": "R19 测试",
            "url": "https://example.org/r19/synthetic",
            "entities": [
                {"id": "R19A", "name": "甲酶素", "kind": "蛋白质"},
                {"id": "R19B", "name": "乙酶素", "kind": "蛋白质"},
                {"id": "R19C", "name": "丙酶素", "kind": "蛋白质"},
                {"id": "R19D", "name": "丁酶素", "kind": "蛋白质"},
            ],
            "passages": [
                {
                    "section": "1",
                    "excerpt": "甲酶素是一种酶蛋白。",
                    "summary": "甲酶素是一种酶蛋白。",
                    "terms": ["甲酶素"],
                    "entities": ["R19A"],
                    "kind": "definition",
                },
                {
                    "section": "2",
                    "excerpt": "甲酶素直接抑制乙酶素。",
                    "summary": "甲酶素直接抑制乙酶素。",
                    "terms": ["甲酶素", "乙酶素", "直接抑制"],
                    "entities": ["R19A", "R19B"],
                    "relations": [
                        {"subject": "R19A", "predicate": "直接抑制", "object": "R19B"}
                    ],
                    "kind": "context",
                },
                {
                    "section": "3",
                    "excerpt": "乙酶素直接抑制甲酶素。",
                    "summary": "乙酶素直接抑制甲酶素。",
                    "terms": ["甲酶素", "乙酶素", "直接抑制"],
                    "entities": ["R19A", "R19B"],
                    "relations": [
                        {"subject": "R19B", "predicate": "直接抑制", "object": "R19A"}
                    ],
                    "kind": "context",
                },
                {
                    "section": "4",
                    "excerpt": "甲酶素抑制乙酶素、丙酶素和丁酶素。",
                    "summary": "甲酶素抑制乙酶素、丙酶素和丁酶素。",
                    "terms": ["甲酶素", "乙酶素", "丙酶素", "丁酶素", "抑制"],
                    "entities": ["R19A", "R19B", "R19C", "R19D"],
                    "relations": [
                        {"subject": "R19A", "predicate": "抑制", "object": "R19B"},
                        {"subject": "R19A", "predicate": "抑制", "object": "R19C"},
                        {"subject": "R19A", "predicate": "抑制", "object": "R19D"},
                    ],
                    "kind": "context",
                },
                {
                    "section": "5",
                    "excerpt": "甲酶素可以抑制。这种物质参与代谢。",
                    "summary": "甲酶素可以抑制。这种物质参与代谢。",
                    "terms": ["甲酶素", "物质", "抑制"],
                    "entities": ["R19A"],
                    "relations": [],
                    "kind": "context",
                },
            ],
        }
    )


@pytest.fixture
def synthetic_db(core_db):
    with store.database() as db:
        revision_id = store.create(db, _article(), None, "r19test")
        store.publish(db, revision_id, "r19test")
    return core_db


def _ask(text, **overrides):
    values = {
        "question": text,
        "decision": "local",
        "mode": "rag",
        "semantic": False,
        "rerank": False,
        "generator": "extract",
        "save_history": False,
    }
    values.update(overrides)
    return workflow.answer(Question(**values), Recall(None))


def _without_shadow(value):
    if isinstance(value, dict):
        return {
            key: _without_shadow(item)
            for key, item in value.items()
            if key not in {"qualification_shadow", "qualification_shadow_summary"}
            and not key.endswith("_ms")
        }
    if isinstance(value, list):
        return [_without_shadow(item) for item in value]
    return value


def _keys(value):
    if isinstance(value, dict):
        return set(value) | {key for item in value.values() for key in _keys(item)}
    if isinstance(value, list):
        return {key for item in value for key in _keys(item)}
    return set()


def _sha(text):
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def _pm(**overrides):
    values = dict(
        subject="PW",
        aliases=("p波", "p wave"),
        setting=(),
        left="代表",
        right="心房除极",
        count=0,
        category=(),
        setting_id=None,
        catalogue={},
        modifier="",
        quantity="",
        qualifier="",
    )
    values.update(overrides)
    return PropertyMatch(**values)


def _direct(**overrides):
    values = dict(
        subject="PW",
        predicate="代表",
        target="ATR",
        subject_names=("P波", "P wave"),
        names=("心房除极",),
    )
    values.update(overrides)
    return DirectProperty(**values)


def _plan(**overrides):
    values = dict(
        ids=["PW"],
        intent="definition",
        dimension=None,
        required=None,
        aspect=None,
        path=None,
        context=(),
        excluded=(),
        property_match=None,
        direct=None,
    )
    values.update(overrides)
    return QueryPlan(**values)


# ---------------------------------------------------------------------------
# Switch, mapping and snapshot building (pure, no store)
# ---------------------------------------------------------------------------


@pytest.mark.parametrize(
    "value",
    ["", "Shadow", "SHADOW", " shadow", "shadow ", "on", "1", "enforce"],
)
def test_switch_requires_exactly_lowercase_shadow(value):
    assert not adapter.shadow_enabled({adapter.ENV: value})


def test_switch_is_off_when_unset_or_other_variables_set():
    assert not adapter.shadow_enabled({})
    assert not adapter.shadow_enabled({"HEARTQA_PLAN_CONTRACT": "shadow"})
    assert adapter.shadow_enabled({adapter.ENV: "shadow"})


def test_property_match_maps_to_constraint_without_losing_fields():
    plan = _plan(
        property_match=_pm(left="代表", right="心房除极", count=3, modifier="通常"),
        excluded=("AFIB",),
    )
    mapped = adapter.map_query(plan, "P波通常代表哪三个心房除极？", 2)

    assert mapped.reason == ""
    assert mapped.mapping == "property_match"
    subquestion = mapped.subquestion
    assert subquestion.id == "2" and subquestion.target == "PW"
    assert subquestion.excluded == ("AFIB",)
    assert subquestion.aliases == ("p波", "p wave")
    constraint = subquestion.constraints[0]
    assert constraint.predicate == "代表"
    assert constraint.value == "心房除极"
    assert constraint.quantity == 3
    assert constraint.modifier == "通常"
    assert constraint.unique is False


def test_direct_maps_to_a_unique_relation_constraint():
    mapped = adapter.map_query(
        _plan(direct=_direct()),
        "P波代表什么？",
        1,
    )
    assert mapped.mapping == "direct"
    constraint = mapped.subquestion.constraints[0]
    assert constraint.predicate == "代表"
    assert constraint.value == "心房除极"
    assert constraint.unique is True
    assert mapped.subquestion.aliases == ("P波", "P wave")


@pytest.mark.parametrize("excluded", [(), ("AFIB",)])
def test_target_only_mapping_carries_the_existing_subquestion_id(excluded):
    mapped = adapter.map_query(_plan(excluded=excluded), "P波是什么？", 4)
    assert mapped.mapping == "target_only"
    assert mapped.subquestion.id == "4"
    assert mapped.subquestion.target == "PW"
    assert mapped.subquestion.excluded == excluded
    assert mapped.subquestion.aliases == ()
    assert mapped.subquestion.constraints == ()


@pytest.mark.parametrize(
    "overrides,question,reason",
    [
        ({"ids": []}, "什么？", "invalid_plan"),
        ({"ids": ["PW", "QRS"]}, "P波和QRS波群是什么？", "multiple_targets"),
        ({"path": object()}, "P波通向QRS波群？", "unsupported_chain_plan"),
        ({"aspect": "振幅"}, "P波振幅是多少？", "unsupported_aspect"),
        ({"required": "作用"}, "P波有什么作用？", "unsupported_requirement"),
        ({"dimension": "definition"}, "P波是什么？", "unsupported_dimension"),
        ({"context": ("ECG",)}, "心电图的P波代表什么？", "unsupported_context"),
        ({"intent": "comparison"}, "P波是什么？", "unsupported_intent"),
        (
            {"property_match": _pm(category=("心腔",))},
            "P波代表哪个心腔？",
            "unsupported_property_field",
        ),
        (
            {"property_match": _pm(quantity="个")},
            "P波代表哪个心房除极？",
            "unsupported_property_field",
        ),
        (
            {"property_match": _pm(qualifier="在窦性心律下")},
            "在窦性心律下P波代表什么？",
            "unsupported_qualifier_scope",
        ),
        (
            {"property_match": _pm(subject="QRS")},
            "P波代表什么？",
            "property_subject_mismatch",
        ),
        (
            {"property_match": _pm(aliases=())},
            "P波代表什么？",
            "invalid_plan",
        ),
        (
            {"direct": _direct(names=("心房除极", "心室除极"))},
            "P波代表什么？",
            "ambiguous_value_surface",
        ),
        (
            {"direct": _direct(subject="QRS")},
            "P波代表什么？",
            "property_subject_mismatch",
        ),
        (
            {"direct": _direct(), "property_match": _pm()},
            "P波代表什么？",
            "conflicting_query_plan",
        ),
        (
            {"property_match": _pm()},
            "P波不代表什么？",
            "negated_question_unrepresented",
        ),
    ],
)
def test_unrepresentable_query_plans_are_skipped_with_a_reason(
    overrides, question, reason
):
    mapped = adapter.map_query(_plan(**overrides), question, 1)
    assert mapped.subquestion is None
    assert mapped.reason == reason


def test_shadow_record_without_subquestion_id_is_a_binding_skip():
    record = adapter.shadow_record(
        _plan(), "P波是什么？", [], articles={}, catalogue={}
    )
    assert record["status"] == "skipped"
    assert record["stage"] == "binding"
    assert record["reason"] == "missing_subquestion_id"
    assert record["question_sha256"] == _sha("P波是什么？")


def test_published_snapshot_projects_only_loaded_publication_data():
    class ArticleStub:
        def __init__(self, passages):
            self.passages = passages

    articles = {"rA": ArticleStub([1, 2]), "rB": ArticleStub([1])}
    catalogue = {
        "A": {"name": "甲酶", "aliases": ["甲酶", "甲酶类"]},
        "B": {"name": "乙酶"},
    }
    evidence = {
        "rA.1": {
            "relations": [
                {"subject": "A", "predicate": "抑制", "object": "B"},
                {"subject": "X", "predicate": "无关", "object": "B"},
            ]
        },
        "rA.2": {"revision": "old", "relations": [
            {"subject": "A", "predicate": "已过期", "object": "B"}
        ]},
        "rB.1": {"revision": "rB", "relations": [
            {"subject": "A", "predicate": "已撤稿", "object": "B"}
        ]},
        "rZ.1": {
            "relations": [{"subject": "A", "predicate": "已撤稿", "object": "B"}]
        },
    }
    snapshot = adapter.published_snapshot(
        articles, catalogue, evidence, iter(["rB.1"]), relation_subjects=("A",)
    )
    assert snapshot.revisions == {"rA.1": "rA", "rA.2": "rA", "rB.1": "rB"}
    assert snapshot.withdrawn == frozenset({"rB.1"})
    assert snapshot.aliases["A"] == ("甲酶", "甲酶类")
    assert snapshot.aliases["B"] == ("乙酶",)
    assert snapshot.relations == (("A", "抑制", "B"),)


def test_retired_candidate_ids_reads_withdrawn_and_superseded_passages():
    connection = sqlite3.connect(":memory:")
    connection.execute("CREATE TABLE revision (id TEXT, article TEXT, state TEXT)")
    article = json.dumps({"passages": [{}, {}, {}]})
    connection.executemany(
        "INSERT INTO revision VALUES (?, ?, ?)",
        [
            ("old", article, "withdrawn"),
            ("prior", article, "superseded"),
            ("live", article, "published"),
        ],
    )
    assert adapter.retired_candidate_ids(connection) == frozenset(
        {"old.1", "old.2", "old.3", "prior.1", "prior.2", "prior.3"}
    )


# ---------------------------------------------------------------------------
# Real retrieval entry: toggle, unchanged answer, ordered snapshot
# ---------------------------------------------------------------------------


def test_shadow_off_and_wrong_switch_value_leave_the_trace_unchanged(
    core_db, monkeypatch
):
    baseline = _ask("P波是什么？")
    assert "qualification_shadow" not in baseline["trace"]
    assert "qualification_shadow_summary" not in baseline["trace"]

    for value in ("Shadow", "SHADOW", " shadow", "shadow ", "on"):
        monkeypatch.setenv(adapter.ENV, value)
        assert _without_shadow(_ask("P波是什么？")) == _without_shadow(baseline)


def test_shadow_adds_a_read_only_record_and_keeps_the_answer_identical(
    core_db, monkeypatch
):
    baseline = _ask("P波是什么？")
    calls = {"n": 0}
    original_snapshot = store.snapshot

    def counted(connection):
        calls["n"] += 1
        return original_snapshot(connection)

    monkeypatch.setattr(store, "snapshot", counted)
    _ask("P波是什么？")
    off_calls = calls["n"]
    calls["n"] = 0
    monkeypatch.setenv(adapter.ENV, "shadow")
    shadow = _ask("P波是什么？")
    on_calls = calls["n"]

    assert on_calls == off_calls
    assert _without_shadow(shadow) == _without_shadow(baseline)
    report = gateway.transport.report()
    assert sum(
        int(item.get("attempts", 0)) for item in report["providers"].values()
    ) == 0

    trace = shadow["trace"]
    record = trace["qualification_shadow"]
    assert record["schema"] == "evidence-qualification-shadow.v1"
    assert record["mode"] == "shadow"
    assert record["source"] == "app.qualification"
    assert record["applied"] is False and record["calls"] == 0
    assert record["status"] == "ok"
    assert record["subquestion_id"] == "1"
    # q.question is the workflow-normalized subquestion, so its punctuation
    # has already been stripped; the hash is over that processed text.
    assert record["question_sha256"] in {
        _sha("P波是什么？"),
        _sha("P波是什么"),
    }
    assert record["mapping"] == "target_only"
    assert record["target"] == "PW"
    assert record["denominator"] == record["candidate_count"]
    assert record["denominator"] == len(record["ordered_candidates"])
    legacy_ids = [row["id"] for row in trace["filter"]["candidates"]]
    with store.database() as db:
        evidence = store.snapshot(db)[2]
    legacy_order = [
        (candidate_id, evidence[candidate_id]["revision"])
        for candidate_id in legacy_ids
    ]
    assert [
        (row["id"], row["revision"]) for row in record["ordered_candidates"]
    ] == legacy_order
    expected_order_sha = hashlib.sha256(
        json.dumps(
            [list(pair) for pair in legacy_order],
            ensure_ascii=False,
            separators=(",", ":"),
            sort_keys=True,
        ).encode("utf-8")
    ).hexdigest()
    assert record["candidate_order_sha256"] == expected_order_sha
    assert record["binding"]["published_revision_count"] >= 1

    verdicts = record["verdicts"]
    assert len(verdicts) == record["denominator"]
    assert [item["candidate_id"] for item in verdicts] == legacy_ids
    for item in verdicts:
        assert item["role"] in adapter.ROLES
        assert item["eligible"] == (item["role"] == "direct")
        assert item["eligible"] == (item["conclusion"] == "eligible")
        if item["eligible"]:
            assert item["span"] is not None
        else:
            assert item["span"] is None
    eligible = [item for item in verdicts if item["eligible"]]
    assert len(eligible) == record["summary"]["eligible"]

    summary = record["summary"]
    assert summary["denominator"] == record["denominator"]
    assert sum(summary["roles"].values()) == record["denominator"]
    assert (
        summary["eligible"] + summary["reviewable"]
        <= record["denominator"]
    )

    comparison = record["comparison"]
    assert comparison["status"] == "ok"
    assert comparison["denominator"] == record["denominator"]
    assert comparison["shadow_eligible"] == len(eligible)
    assert comparison["changed"] == (
        len(comparison["newly_eligible"]) + len(comparison["newly_rejected"])
    )

    aggregate = trace["qualification_shadow_summary"]
    assert aggregate["denominator"] == 1
    assert aggregate["evaluated"] == 1
    assert aggregate["stage_denominator"] == 1
    assert sum(aggregate["stage_counts"].values()) == 1
    assert aggregate["target_consistent"]["denominator"] == 1
    assert aggregate["subquestions"][0]["subquestion_id"] == "1"

    # The record is sanitized: no question text, quote or exception detail.
    blob = json.dumps(record, ensure_ascii=False)
    assert "P波" not in blob and "心房" not in blob
    assert not (
        _keys(record)
        & {"question", "text", "quote", "detail", "surface", "normalized", "answer"}
    )

    again = _ask("P波是什么？")
    assert again["trace"]["qualification_shadow"] == record
    assert again["trace"]["qualification_shadow_summary"] == aggregate


def test_multi_subquestion_result_has_one_record_per_subquestion(synthetic_db, monkeypatch):
    monkeypatch.setenv(adapter.ENV, "shadow")
    monkeypatch.delenv("HEARTQA_PLAN_CONTRACT", raising=False)
    result = _ask(MULTI)
    parts = result["subanswers"]
    assert len(parts) == 2
    records = [part["trace"]["qualification_shadow"] for part in parts]

    assert [record["subquestion_id"] for record in records] == ["1", "2"]
    assert [record["mapping"] for record in records] == [
        "direct",
        "property_match",
    ]
    assert all(record["status"] == "ok" for record in records)
    for part, record in zip(parts, records, strict=True):
        assert record["denominator"] == len(record["ordered_candidates"])
        assert [row["candidate_id"] for row in record["verdicts"]] == [
            item["id"] for item in record["ordered_candidates"]
        ]
        assert record["target"] in part["trace"]["entities"]

    # The same published passage is a direct hit for subquestion 1 and a
    # quantity conflict for subquestion 2: qualification is per subquestion.
    direct_hit = next(
        row for row in records[0]["verdicts"] if row["candidate_id"].endswith(".2")
    )
    quantity_miss = next(
        row for row in records[1]["verdicts"] if row["candidate_id"].endswith(".2")
    )
    assert direct_hit["candidate_id"] == quantity_miss["candidate_id"]
    assert direct_hit["eligible"] and direct_hit["role"] == "direct"
    assert direct_hit["reason"] == "supported"
    assert not quantity_miss["eligible"] and quantity_miss["role"] == "support"
    assert quantity_miss["reason"] == "quantity_conflict" and quantity_miss["hard"]
    assert not may_override_with_semantic_review(quantity_miss["reason"])

    aggregate = result["trace"]["qualification_shadow_summary"]
    assert aggregate["denominator"] == 2 and aggregate["evaluated"] == 2
    assert aggregate["status_counts"] == {"ok": 2}
    assert [row["subquestion_id"] for row in aggregate["subquestions"]] == ["1", "2"]
    assert aggregate["comparison"]["denominator"] == sum(
        record["denominator"] for record in records
    )
    assert aggregate["comparison"]["changed"] == sum(
        record["comparison"]["changed"] for record in records
    )
    assert aggregate["comparison"]["changed"] == len(
        aggregate["comparison"]["changed_ids"]
    )
    assert aggregate["target_consistent"]["denominator"] == 2
    assert aggregate["target_consistent"]["qualification_changed"] == aggregate[
        "comparison"
    ]["changed"]
    assert sum(aggregate["stage_counts"].values()) == 2
    assert aggregate["stage_counts"].get("covered") == 1
    assert aggregate["stage_counts"].get("qualification_rejected") == 1
    assert aggregate["citation"]["omitted"] == (
        aggregate["citation"]["eligible"] - aggregate["citation"]["cited"]
    )


def test_direction_quantity_and_cross_sentence_are_hard_and_have_spans(
    synthetic_db, monkeypatch
):
    monkeypatch.setenv(adapter.ENV, "shadow")

    direct = _ask(QUESTION)["trace"]["qualification_shadow"]
    conflict = next(
        row for row in direct["verdicts"] if row["reason"] == "direction_conflict"
    )
    assert conflict["hard"] and not conflict["eligible"]
    assert conflict["role"] in {"support", "background"}
    assert not may_override_with_semantic_review(conflict["reason"])
    assert may_override_with_semantic_review("semantic_uncertain")

    winner = next(row for row in direct["verdicts"] if row["eligible"])
    assert winner["conclusion"] == "eligible" and winner["role"] == "direct"
    span = winner["span"]
    assert span["candidate_id"] == winner["candidate_id"]
    assert span["revision"] == winner["revision"]
    with store.database() as db:
        articles, catalogue, evidence, vocabulary = store.snapshot(db)
    summary_text = evidence[span["candidate_id"]]["summary"]
    quote = summary_text[span["start"] : span["end"]]
    assert "直接抑制" in quote and "甲酶素" in quote and "乙酶素" in quote

    quantity = _ask(QUANTITY_QUESTION)["trace"]["qualification_shadow"]
    quantity_conflicts = [
        row for row in quantity["verdicts"] if row["reason"] == "quantity_conflict"
    ]
    assert quantity_conflicts and all(
        row["hard"] and not row["eligible"] for row in quantity_conflicts
    )

    cross = _ask(CROSS_QUESTION)["trace"]["qualification_shadow"]
    assert any(row["reason"] == "cross_sentence" for row in cross["verdicts"])
    assert not cross["summary"]["eligible"]


def test_negated_query_plan_is_skipped_not_guessed(synthetic_db, monkeypatch):
    monkeypatch.setenv(adapter.ENV, "shadow")
    result = _ask("甲酶素不直接抑制什么？")
    record = result["trace"]["qualification_shadow"]
    assert record["status"] == "skipped"
    assert record["reason"] == "negated_question_unrepresented"
    assert "verdicts" not in record
    aggregate = result["trace"]["qualification_shadow_summary"]
    assert aggregate["evaluated"] == 0
    assert aggregate["skip_reason_counts"]["negated_question_unrepresented"] == 1


def test_unrepresentable_live_plans_report_clear_skip_reasons(core_db, monkeypatch):
    monkeypatch.setenv(adapter.ENV, "shadow")
    expected = {
        "P波有什么作用？": "unsupported_requirement",
        "P波和QRS波群有什么区别？": "multiple_targets",
        "心电图的P波代表什么？": "unsupported_context",
        "QRS波群的正常范围是多少？": "unsupported_aspect",
    }
    for text, reason in expected.items():
        result = _ask(text)
        record = result["trace"]["qualification_shadow"]
        assert record["status"] == "skipped", text
        assert record["reason"] == reason, text
        assert record["applied"] is False and record["calls"] == 0
        aggregate = result["trace"]["qualification_shadow_summary"]
        assert aggregate["evaluated"] == 0
        assert aggregate["skip_reason_counts"] == {reason: 1}


def test_withdrawn_candidate_is_a_hard_verdict_in_live_retrieval(
    synthetic_db, monkeypatch
):
    monkeypatch.setenv(adapter.ENV, "shadow")
    first = _ask(QUESTION)
    record = first["trace"]["qualification_shadow"]
    candidate_id = record["ordered_candidates"][0]["id"]

    monkeypatch.setattr(
        adapter,
        "retired_candidate_ids",
        lambda connection: frozenset({candidate_id}),
    )
    second = _ask(QUESTION)
    second_record = second["trace"]["qualification_shadow"]
    verdict = next(
        row
        for row in second_record["verdicts"]
        if row["candidate_id"] == candidate_id
    )
    assert verdict["reason"] == "withdrawn"
    assert verdict["hard"] and not verdict["eligible"]
    assert verdict["role"] != "direct"
    assert _without_shadow(second) == _without_shadow(first)


def test_stale_revision_and_unpublished_candidate_are_hard_verdicts(
    synthetic_db, monkeypatch
):
    monkeypatch.setenv(adapter.ENV, "shadow")
    with store.database() as db:
        articles, catalogue, evidence, vocabulary = store.snapshot(db)
    query = _plan(ids=["R19A"], intent="definition")
    candidates = [
        dict(evidence[item["id"]])
        for item in _ask(QUESTION)["trace"]["qualification_shadow"][
            "ordered_candidates"
        ]
        if item["id"] in evidence
    ]
    assert candidates

    drifted = [dict(candidates[0]), *candidates[1:]]
    drifted[0]["revision"] = "drifted-revision"
    record = adapter.shadow_record(
        query,
        "甲酶素是什么？",
        drifted,
        articles=articles,
        catalogue=catalogue,
        evidence=evidence,
        subquestion_id="1",
    )
    verdict = next(
        row
        for row in record["verdicts"]
        if row["candidate_id"] == candidates[0]["id"]
    )
    assert verdict["reason"] == "revision_mismatch"
    assert verdict["hard"] and not verdict["eligible"]

    ghost = dict(candidates[0], id="ghost.1", revision="ghost")
    record = adapter.shadow_record(
        query,
        "甲酶素是什么？",
        [ghost, *candidates],
        articles=articles,
        catalogue=catalogue,
        evidence=evidence,
        subquestion_id="1",
    )
    ghost_verdict = next(
        row for row in record["verdicts"] if row["candidate_id"] == "ghost.1"
    )
    assert ghost_verdict["reason"] == "unpublished"
    assert ghost_verdict["hard"] and not ghost_verdict["eligible"]


def test_qualify_exception_keeps_the_answer_and_writes_a_sanitized_error(
    core_db, monkeypatch
):
    baseline = _ask("P波是什么？")
    monkeypatch.setenv(adapter.ENV, "shadow")
    secret = "secret " + "P波是什么？"

    def boom(*args, **kwargs):
        raise RuntimeError(secret)

    monkeypatch.setattr(adapter, "qualify", boom)
    result = _ask("P波是什么？")

    assert _without_shadow(result) == _without_shadow(baseline)
    record = result["trace"]["qualification_shadow"]
    assert record["status"] == "error"
    assert record["stage"] == "qualify"
    assert record["reason"] == "RuntimeError"
    assert record["reason_code"] == "unexpected_error"
    assert record["question_sha256"] in {
        _sha("P波是什么？"),
        _sha("P波是什么"),
    }
    blob = json.dumps(record, ensure_ascii=False)
    assert "secret" not in blob and "P波" not in blob
    aggregate = result["trace"]["qualification_shadow_summary"]
    assert aggregate["status_counts"] == {"error": 1}
    assert aggregate["error_reason_counts"] == {"RuntimeError": 1}
    assert aggregate["evaluated"] == 0
    assert aggregate["stage_counts"] == {"not_evaluated": 1}


def test_retrieve_wrapper_exception_is_isolated(synthetic_db, monkeypatch):
    monkeypatch.setenv(adapter.ENV, "shadow")
    baseline = _ask(QUESTION)
    monkeypatch.setattr(
        adapter,
        "shadow_record",
        lambda *args, **kwargs: (_ for _ in ()).throw(ValueError("secret")),
    )
    result = _ask(QUESTION)
    assert _without_shadow(result) == _without_shadow(baseline)
    record = result["trace"]["qualification_shadow"]
    assert record["status"] == "error" and record["stage"] == "retrieve"
    assert record["reason"] == "ValueError"
    assert "secret" not in json.dumps(record, ensure_ascii=False)


def test_retired_candidate_read_failure_is_isolated(core_db, monkeypatch):
    baseline = _ask("P波是什么？")
    monkeypatch.setenv(adapter.ENV, "shadow")

    def boom(connection):
        raise RuntimeError("secret retired")

    def forbidden(*args, **kwargs):
        raise AssertionError("shadow must skip shadow_record after retired failure")

    monkeypatch.setattr(adapter, "retired_candidate_ids", boom)
    monkeypatch.setattr(adapter, "shadow_record", forbidden)
    result = _ask("P波是什么？")

    assert _without_shadow(result) == _without_shadow(baseline)
    record = result["trace"]["qualification_shadow"]
    assert record["status"] == "error"
    assert record["stage"] == "retired"
    assert record["reason"] == "RuntimeError"
    assert record["reason_code"] == "unexpected_error"
    assert record["question_sha256"] in {
        _sha("P波是什么？"),
        _sha("P波是什么"),
    }
    assert "verdicts" not in record
    blob = json.dumps(record, ensure_ascii=False)
    assert "secret" not in blob and "P波" not in blob
    aggregate = result["trace"]["qualification_shadow_summary"]
    assert aggregate["status_counts"] == {"error": 1}
    assert aggregate["error_reason_counts"] == {"RuntimeError": 1}
    assert aggregate["evaluated"] == 0
    assert aggregate["stage_counts"] == {"not_evaluated": 1}


def test_loss_summary_uses_clear_stages_and_target_consistent_denominator():
    rows = [
        {"target_ok": False, "candidate": False, "qualified": False, "cited": False},
        {
            "target_ok": True,
            "candidate": False,
            "qualified": False,
            "cited": False,
            "legacy_eligible": False,
        },
        {
            "target_ok": True,
            "candidate": True,
            "qualified": False,
            "cited": False,
            "legacy_eligible": True,
        },
        {
            "target_ok": True,
            "candidate": True,
            "qualified": True,
            "cited": False,
            "legacy_eligible": True,
        },
        {
            "target_ok": True,
            "candidate": True,
            "qualified": True,
            "cited": True,
            "legacy_eligible": False,
        },
        {
            "target_ok": True,
            "candidate": True,
            "qualified": True,
            "cited": True,
            "legacy_eligible": True,
        },
    ]
    summary = adapter.loss_summary(rows)
    assert summary["denominator"] == 6
    assert summary["stage_counts"] == {
        "target_error": 1,
        "candidate_missing": 1,
        "qualification_rejected": 1,
        "citation_omission": 1,
        "covered": 2,
    }
    assert summary["target_consistent"]["denominator"] == 5
    assert summary["target_consistent"]["qualification_changed"] == 2
    assert summary["target_consistent"]["newly_eligible"] == 1
    assert summary["target_consistent"]["newly_rejected"] == 1
    assert summary["target_consistent"]["unchanged"] == 3
    assert adapter.loss_stage(rows[2]) == "qualification_rejected"
    assert adapter.loss_stage(rows[4]) == "covered"


def test_aggregate_returns_none_without_any_record():
    assert adapter.aggregate({"status": "answered", "trace": {}}) is None


# ---------------------------------------------------------------------------
# HTTP entry: per-request switch (no restart, no cached flag)
# ---------------------------------------------------------------------------


@pytest.fixture
def client(tmp_path, monkeypatch):
    for name in NO_KEY_ENV:
        monkeypatch.delenv(name, raising=False)
    monkeypatch.setenv("ECG_DB", str(tmp_path / "qualification-shadow-api.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    monkeypatch.setattr(gateway, "transport", gateway.Gateway(2))
    with TestClient(create_app()) as connection:
        yield connection


def test_http_switch_is_read_per_request(client, monkeypatch):
    body = {
        "question": "P波是什么？",
        "decision": "local",
        "semantic": False,
        "generator": "extract",
        "save_history": False,
    }
    off = client.post("/api/qa", json=body).json()
    assert "qualification_shadow" not in off["trace"]

    monkeypatch.setenv(adapter.ENV, "shadow")
    on = client.post("/api/qa", json=body).json()
    record = on["trace"]["qualification_shadow"]
    assert record["status"] == "ok"
    assert record["subquestion_id"] == "1"
    assert on["trace"]["qualification_shadow_summary"]["denominator"] == 1
    assert _without_shadow(on) == _without_shadow(off)

    monkeypatch.delenv(adapter.ENV)
    again = client.post("/api/qa", json=body).json()
    assert "qualification_shadow" not in again["trace"]
    assert "qualification_shadow_summary" not in again["trace"]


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
    query = _plan(intent="context", ids=["a"], property_match=matched)
    subquestion = adapter.map_query(query, question_text, "1").subquestion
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

    query = _plan(intent="context", ids=["x"], property_match=matched)
    subquestion = adapter.map_query(query, question_text, "1").subquestion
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

    subquestion = adapter.map_query(
        _plan(intent="context", ids=["x"], property_match=matched), question_text, "1"
    ).subquestion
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

    subquestion = adapter.map_query(query, q.question, "1").subquestion
    assert subquestion is not None
    assert subquestion.constraints[0].value == "ABC"

    result = adapter.shadow_record(
        query,
        q.question,
        [card],
        articles={"r1": {"passages": [card]}},
        catalogue=catalogue,
        evidence=evidence,
        withdrawn=adapter.retired_candidate_ids(db),
        subquestion_id="1",
    )
    db.close()
    assert result["summary"]["main_reason"] == "value_conflict"
    assert result["summary"]["eligible"] == 0
    assert not any(row["eligible"] for row in result["verdicts"])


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
    subquestion = adapter.map_query(
        _plan(intent="context", ids=["x"], property_match=matched), question_text, "1"
    ).subquestion
    assert subquestion is not None
    assert subquestion.constraints[0].value == obj


@pytest.mark.parametrize(
    ("legacy_rows", "verdict_rows", "expected_reason"),
    [
        (
            [{"id": "p2", "eligible": False}, {"id": "p1", "eligible": True}],
            [
                {"candidate_id": "p1", "eligible": True},
                {"candidate_id": "p2", "eligible": False},
            ],
            "candidate_order_mismatch",
        ),
        (
            [{"id": "p1", "eligible": True}, {"id": "p1", "eligible": False}],
            [
                {"candidate_id": "p1", "eligible": True},
                {"candidate_id": "p1", "eligible": False},
            ],
            "duplicate_candidate_id",
        ),
        (
            [{"id": "p1", "eligible": True}, {"id": "p2", "eligible": False}],
            [
                {"candidate_id": "p1", "eligible": True},
                {"candidate_id": "p3", "eligible": False},
            ],
            "candidate_id_mismatch",
        ),
        (
            [{"id": "p1", "eligible": True}],
            [
                {"candidate_id": "p1", "eligible": True},
                {"candidate_id": "p2", "eligible": False},
            ],
            "candidate_count_mismatch",
        ),
        ([{}], [{"candidate_id": "None"}], "invalid_candidate_id"),
        ([{"id": 7}], [{"candidate_id": "7"}], "invalid_candidate_id"),
        ([{"id": "7"}], [{"candidate_id": 7}], "invalid_candidate_id"),
        ([{"id": " "}], [{"candidate_id": " "}], "invalid_candidate_id"),
    ],
)
def test_note_legacy_rejects_mismatched_order_duplicates_or_ids(
    legacy_rows, verdict_rows, expected_reason
):
    trace = {
        "filter": {"candidates": legacy_rows},
        "qualification_shadow": {"status": "ok", "verdicts": verdict_rows},
    }
    adapter.note_legacy(trace)
    assert trace["qualification_shadow"]["comparison"] == {
        "status": "unavailable",
        "reason": expected_reason,
        "denominator": len(verdict_rows),
    }


def test_note_legacy_accepts_same_ordered_unique_snapshot():
    trace = {
        "filter": {
            "candidates": [
                {"id": "p1", "eligible": True},
                {"id": "p2", "eligible": False},
            ]
        },
        "qualification_shadow": {
            "status": "ok",
            "verdicts": [
                {"candidate_id": "p1", "eligible": True},
                {"candidate_id": "p2", "eligible": True},
            ],
        },
    }
    adapter.note_legacy(trace)
    assert trace["qualification_shadow"]["comparison"] == {
        "status": "ok",
        "denominator": 2,
        "legacy_eligible": 1,
        "shadow_eligible": 2,
        "both_eligible": 1,
        "newly_eligible": ["p2"],
        "newly_rejected": [],
        "changed": 1,
        "unchanged": 1,
    }


@pytest.mark.parametrize("change, text, reason", [
    ({"scope": "教材乙"}, "仅按教材乙，甲是什么？", "unsupported_source_scope"),
    ({"scope": "教材乙", "property_match": _pm()}, "根据教材乙，甲抑制什么？", "unsupported_source_scope"),
    ({"intent": "context"}, "哪种表型以它作为直接上位表型？", "unbound_relation"),
    ({"intent": "definition"}, "它的直接下位表型之一是什么？", "unbound_relation"),
    ({"intent": "context"}, "它的一个下位表型具有什么特征？", "unbound_relation"),
    ({"intent": "context"}, "它的直接上位表型有哪些？", "unbound_relation"),
    ({"intent": "context"}, "它支持哪些功能？", "unbound_context"),
])
def test_unrepresented_conditions_cannot_become_target_only(change, text, reason):
    query = _plan(**change)
    mapping = adapter.map_query(query, text, "2")
    assert mapping.subquestion is None and mapping.reason == reason


def test_parent_followup_needs_bound_reference_and_complete_forward_edges():
    query = _plan(ids=["child"], intent="context")
    text = "该表型的直接上位表型有哪些？"
    edges = [dict(subject="child", predicate="直接上位表型", object=p) for p in ("x", "y")]
    card = dict(id="r.1", revision="r", summary="甲型的直接上位表型为乙型、丙型。",
                entities=["child", "x", "y"], relations=edges)
    catalogue = {k: dict(name=v, aliases=[v]) for k, v in
                 (("child", "甲型"), ("x", "乙型"), ("y", "丙型"))}

    def check(candidate, reference="child", pool=None, question=text, withdrawn=()):
        return adapter.shadow_record(
            query, question, [candidate], articles={"r": {"passages": [candidate]}},
            catalogue=catalogue, evidence=pool or {"r.1": candidate},
            reference=reference, subquestion_id="2", budget=4, withdrawn=withdrawn,
        )

    record = check(card)
    assert record["status"] == "ok" and record["mapping"] == "direct_parents"
    assert record["verdicts"][0]["eligible"]
    assert record["verdicts"][0]["span"]["revision"] == "r"
    catalogue["child"]["aliases"].append("HP:9999999")
    heading = dict(card, summary="甲型（HP:9999999）的直接上位表型为乙型、丙型。另有说明。")
    assert check(heading)["verdicts"][0]["eligible"]
    assert not check(dict(heading, summary="甲型（HP:1234567）的直接上位表型为乙型、丙型。"))["verdicts"][0]["eligible"]
    assert check(card, "other")["status"] == "skipped"
    assert check(card, question="它的直接上位表型是哪个？")["status"] == "skipped"
    assert check(card, question="它的直接上位表型有哪些特征？")["status"] == "skipped"
    assert check(card, withdrawn=["r.1"])["verdicts"][0]["reason"] == "withdrawn"
    other = dict(card, id="r.2", relations=edges + [
        dict(subject="child", predicate="直接上位表型", object="z")
    ])
    extended = adapter.shadow_record(
        query, text, [card], articles={"r": {"passages": [card, other]}},
        catalogue=catalogue, evidence={"r.1": card, "r.2": other}, reference="child", subquestion_id="2", budget=4,
    )
    assert not extended["verdicts"][0]["eligible"]
    for changed in (
        dict(card, summary=card["summary"] + "甲型的直接上位表型不是乙型。"),
        dict(card, summary="甲型的直接上位表型不是丙型。" + card["summary"]),
        dict(card, summary="甲型的直接上位表型为乙型、乙型。"),
        dict(card, summary="甲型的直接上位表型为乙型。"),
        dict(card, summary="甲型的直接上位表型为乙型、丙型、丁型。"),
        dict(card, summary="甲型的直接上位表型不是乙型、丙型。"),
        dict(card, summary="甲型的直接上位表型为乙型。丙型另列。"),
        dict(card, relations=[]),
        dict(card, relations=[dict(subject="x", predicate="直接上位表型", object="child")]),
    ):
        tested = check(changed, pool={"r.1": card})
        assert tested["status"] == "ok"
        assert not tested["verdicts"][0]["eligible"]
