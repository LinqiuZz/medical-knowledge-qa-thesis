"""Synthetic tests for the offline per-hop ledger and four-arm ablation report."""

import json
import os
from copy import deepcopy

import pytest

from app import chain, store
from benchmarks import multihop_ablation as ab


def definition(pid, entity, *, kind="definition", summary="定义。"):
    return {
        "id": pid,
        "source": "synthetic",
        "summary": summary,
        "excerpt": summary,
        "entities": [entity],
        "kind": kind,
        "terms": [],
        "relations": [],
    }


def relation(pid, src, dst, predicate="R", *, kind="context"):
    return {
        "id": pid,
        "source": "synthetic",
        "summary": f"{src} {predicate} {dst}。",
        "excerpt": f"{src} {predicate} {dst}。",
        "entities": [src, dst],
        "kind": kind,
        "terms": [],
        "relations": [{"subject": src, "predicate": predicate, "object": dst}],
    }


def evidence(*cards):
    return store.Evidence({card["id"]: card for card in cards})


def test_recall_ledger_orders_sources_and_keeps_requested_and_executed():
    trace = {
        "requested": "hybrid",
        "selected": "hybrid",
        "reused": [],
        "retrieved_by": {
            "bm25": ["p1"],
            "vector": ["p3"],
            "graph": ["p2"],
            "fusion": ["p1", "p2", "p3"],
        },
        "vectors": {"status": "ready", "indexed": 2, "total": 2},
        "fusion": {"bm25": 1, "graph": 1, "shared": 0},
        "expansion": {
            "initial": ["p1"],
            "rounds": [
                {
                    "seeds": {"p1": 1.0},
                    "terms": ["term"],
                    "offered": ["p2"],
                    "added": [{"term": "term", "seed": "p1", "passage": "p2"}],
                }
            ],
            "joins": [
                {"predicate": "R", "from": "A", "to": "B", "added": "p2"}
            ],
            "endpoint": {"entity": "B", "added": "p2", "removed": "p1"},
            "final": ["p2"],
        },
    }
    ledger = ab.build_recall_ledger(trace, requested="hybrid", budget=4)
    assert ledger["stage_order"] == [
        "lexical",
        "vector",
        "graph",
        "fusion",
        "sag2_initial",
        "sag2_expansion",
        "relation_repair",
        "endpoint_repair",
        "final",
    ]
    entries = ledger["entries"]
    assert [entry["seq"] for entry in entries] == list(range(1, len(entries) + 1))
    assert entries[0]["label"] == "词项召回"
    assert entries[3]["label"] == "融合"
    assert entries[4]["label"] == "SAG2 初始池"
    assert entries[5]["label"] == "SAG2 词项扩展"
    assert entries[6]["label"] == "关系补查"
    assert entries[7]["label"] == "终点补查"
    assert entries[6]["ids"] == ["p2"]
    assert entries[7]["ids"] == ["p2"]
    assert "lexical" in entries[3]["sources"]
    assert ledger["requested"] == "hybrid" and ledger["executed"] == "hybrid"
    assert ledger["degraded"] is False and ledger["budget"] == 4
    # Only technical ids/counts are copied; the ledger is JSON serializable.
    blob = json.dumps(ledger, ensure_ascii=False)
    assert "summary" not in blob and "question" not in blob


def test_recall_ledger_marks_a_fallback_not_an_original_path_success():
    trace = {
        "requested": "sag2",
        "selected": "rag",
        "fallback": "graph_unavailable",
        "retrieved_by": {"bm25": ["p1"], "graph": [], "fusion": ["p1"]},
    }
    ledger = ab.build_recall_ledger(trace, requested="sag2", budget=4)
    assert ledger["degraded"] is True
    assert ledger["degradation"] == "graph_unavailable"
    assert ledger["requested"] == "sag2" and ledger["executed"] == "rag"
    # The attempted graph stage stays visible even though it fell back.
    assert "graph" in ledger["stage_order"]

    auto = ab.build_recall_ledger(
        {"requested": "auto", "selected": "rag", "retrieved_by": {"bm25": ["p1"]}},
        requested="auto",
    )
    assert auto["degraded"] is False
    mismatch = ab.build_recall_ledger(
        {"selected": "rag", "retrieved_by": {"bm25": ["p1"]}},
        requested="sag2",
    )
    assert mismatch["degraded"] is True


def test_two_hop_ledger_requires_every_support_and_terminal_in_the_pool():
    ev = evidence(
        relation("a.1", "A", "B"),
        relation("b.1", "B", "C"),
        definition("c.1", "C"),
    )
    plan = chain.Plan((chain.Step("R"), chain.Step("R")), None)
    full = ab.audit_multihop(plan, "A", ev, ["a.1", "b.1", "c.1"])
    assert full["structural_complete"] is True
    assert full["path_complete"] is True
    assert full["first_gap"] is None
    assert full["step_count"] == 2 and len(full["hops"]) == 2
    assert full["endpoints"] == ["C"]
    assert full["proofs"][0]["entities"] == ["A", "B", "C"]
    assert full["proofs"][0]["supports"] == ["a.1", "b.1"]
    assert full["proofs"][0]["terminal"] == "c.1"
    assert full["hop_coverage"] == [True, True]
    assert full["hops"][0]["choices"]["A"]["B"] == ["a.1"]
    assert full["hops"][0]["viable"]["A"] == ["B"]

    missing_support = ab.audit_multihop(plan, "A", ev, ["a.1", "c.1"])
    assert missing_support["structural_complete"] is True
    assert missing_support["path_complete"] is False
    assert missing_support["first_gap"] == "hop_2"
    assert missing_support["hop_coverage"] == [True, False]

    missing_terminal = ab.audit_multihop(plan, "A", ev, ["a.1", "b.1"])
    assert missing_terminal["first_gap"] == "terminal"
    assert missing_terminal["path_complete"] is False

    structural = ab.audit_multihop(plan, "A", ev)
    assert structural["structural_complete"] is True
    assert structural["path_complete"] is None
    assert structural["hop_coverage"] is None


def test_three_hop_path_ends_at_a_terminal_without_outgoing_edges():
    ev = evidence(
        relation("a.1", "A", "B"),
        relation("b.1", "B", "C"),
        relation("c.1", "C", "D"),
        definition("d.1", "D"),
    )
    plan = chain.Plan((chain.Step("R"), chain.Step("R"), chain.Step("R")), None)
    assert ev.targets("D", chain.Step("R")) == {}
    ledger = ab.audit_multihop(plan, "A", ev, ["a.1", "b.1", "c.1", "d.1"])
    assert ledger["path_complete"] is True
    assert ledger["endpoints"] == ["D"]
    assert ledger["step_count"] == 3 and len(ledger["hops"]) == 3
    assert ledger["proofs"][0]["entities"] == ["A", "B", "C", "D"]
    assert ledger["proofs"][0]["supports"] == ["a.1", "b.1", "c.1"]
    assert ledger["hop_coverage"] == [True, True, True]


def test_unique_reachable_parent_survives_remaining_hop_pruning():
    ev = evidence(
        relation("a.1", "A", "B1"),
        relation("a.2", "A", "B2"),
        relation("b.1", "B1", "C"),
        definition("c.1", "C"),
    )
    plan = chain.Plan((chain.Step("R"), chain.Step("R")), None)
    ledger = ab.audit_multihop(plan, "A", ev, ["a.1", "a.2", "b.1", "c.1"])
    assert ledger["hops"][0]["choices"]["A"]["B1"] == ["a.1"]
    assert ledger["hops"][0]["choices"]["A"]["B2"] == ["a.2"]
    assert ledger["hops"][0]["viable"]["A"] == ["B1"]
    assert ledger["hops"][0]["pruned"]["A"] == ["B2"]
    assert [proof["entities"] for proof in ledger["proofs"]] == [["A", "B1", "C"]]
    assert ledger["path_complete"] is True


def test_multiple_valid_endpoints_are_kept_not_collapsed_to_one():
    ev = evidence(
        relation("a.1", "A", "B"),
        relation("b.1", "B", "C1"),
        relation("b.2", "B", "C2"),
        definition("c1.1", "C1"),
        definition("c2.1", "C2"),
    )
    plan = chain.Plan((chain.Step("R"), chain.Step("R")), None)
    ledger = ab.audit_multihop(
        plan, "A", ev, ["a.1", "b.1", "b.2", "c1.1", "c2.1"]
    )
    assert ledger["endpoints"] == ["C1", "C2"]
    assert ledger["hops"][1]["viable"]["B"] == ["C1", "C2"]
    assert {proof["terminal"] for proof in ledger["proofs"]} == {"c1.1", "c2.1"}
    assert len(ledger["proofs"]) == 2
    assert ledger["path_complete"] is True and ledger["first_gap"] is None


def test_reverse_relation_keeps_source_direction_and_traversal_direction():
    ev = evidence(
        relation("r.1", "B", "A", "parent"),
        definition("b.def", "B"),
    )
    assert ev.targets("A", chain.Step("parent")) == {}
    plan = chain.Plan((chain.Step("parent", True),), None)
    ledger = ab.audit_multihop(plan, "A", ev, ["r.1", "b.def"])
    assert ledger["path_complete"] is True
    assert ledger["proofs"][0]["entities"] == ["A", "B"]
    edge = ledger["proofs"][0]["edges"][0]
    assert edge == {
        "from": "B",
        "to": "A",
        "predicate": "parent",
        "reverse": True,
        "support": "r.1",
    }
    assert ledger["hops"][0]["reverse"] is True


def test_withdrawn_middle_segment_or_terminal_is_not_a_valid_path():
    ev = evidence(
        relation("a.1", "A", "B"),
        relation("b.1", "B", "C"),
        definition("c.1", "C"),
    )
    plan = chain.Plan((chain.Step("R"), chain.Step("R")), None)
    pool = ["a.1", "b.1", "c.1"]
    withdrawn_middle = ab.audit_multihop(
        plan, "A", ev, pool, published={"a.1", "c.1"}
    )
    assert withdrawn_middle["structural_complete"] is False
    assert withdrawn_middle["path_complete"] is False
    assert withdrawn_middle["first_gap"] == "no_structural_path"
    assert "b.1" in withdrawn_middle["withheld_supports"]
    assert withdrawn_middle["proofs"] == []

    withdrawn_terminal = ab.audit_multihop(
        plan, "A", ev, pool, published={"a.1", "b.1"}
    )
    assert withdrawn_terminal["structural_complete"] is False
    assert withdrawn_terminal["withheld_terminals"]["C"] == ["c.1"]

    restored = ab.audit_multihop(
        plan, "A", ev, pool, published={"a.1", "b.1", "c.1"}
    )
    assert restored["path_complete"] is True


def test_taxonomy_context_terminal_requires_a_matching_up_relation():
    up = chain.UP
    plain = definition("b.ctx", "B", kind="context")
    ev_plain = evidence(relation("a.1", "A", "B", up), plain)
    plan = chain.Plan((chain.Step(up),), None)
    plain_result = ab.audit_multihop(plan, "A", ev_plain, ["a.1", "b.ctx"])
    assert plain_result["structural_complete"] is False

    valid = definition("b.ctx", "B", kind="context")
    valid["relations"] = [{"subject": "B", "predicate": up, "object": "P"}]
    ev_valid = evidence(relation("a.1", "A", "B", up), valid)
    valid_result = ab.audit_multihop(plan, "A", ev_valid, ["a.1", "b.ctx"])
    assert valid_result["structural_complete"] is True
    assert valid_result["path_complete"] is True
    assert valid_result["endpoints"] == ["B"]
    assert valid_result["proofs"][0]["terminal"] == "b.ctx"


def row(qid, gold, candidate, ok, ms, *, path_complete=None, **extra):
    value = {
        "id": qid,
        "budget": 4,
        "gold": gold,
        "candidate": candidate,
        "ok": ok,
        "ms": ms,
    }
    if path_complete is not None:
        value["path_complete"] = path_complete
    value.update(extra)
    return value


def four_arm_records():
    return {
        "bm25": [
            row("Q1", ["a.1", "b.1"], ["a.1", "x"], False, 10.0,
                path_complete=False, failure_stage="upstream_target"),
            row("Q2", ["c.1"], ["c.1"], True, 30.0, path_complete=True),
        ],
        "graph": [
            row("Q1", ["a.1", "b.1"], ["a.1", "b.1"], True, 20.0, path_complete=True),
            row("Q2", ["c.1"], ["c.1", "x"], True, 40.0, path_complete=True),
        ],
        "sag2": [
            row("Q1", ["a.1", "b.1"], ["a.1", "b.1"], True, 15.0, path_complete=True),
            row("Q2", ["c.1"], ["c.1"], False, 25.0, path_complete=True),
        ],
        "sag2_lookup": [
            row("Q1", ["a.1", "b.1"], ["a.1", "b.1"], True, 25.0, path_complete=True),
            row("Q2", ["c.1"], ["c.1"], True, 50.0, path_complete=True),
        ],
    }


def test_four_arm_report_uses_same_budget_and_lists_all_required_metrics():
    report = ab.build_four_arm_report(four_arm_records())
    assert report["status"] == "offline_only"
    assert report["same_budget"] is True and report["budget"] == 4
    assert set(report["arms"]) == set(ab.ARM_ORDER)
    assert report["missing_arms"] == []

    bm25 = report["arms"]["bm25"]
    assert bm25["candidate_recall"] == round(2 / 3, 4)
    assert bm25["candidate_hits"] == 2 and bm25["candidate_total"] == 3
    assert bm25["path_complete"] == 0.5
    assert bm25["strict_pass"] == 0.5
    assert bm25["p50_ms"] == 10.0 and bm25["p95_ms"] == 30.0
    assert bm25["degradations"] == 0
    assert bm25["upstream_target_errors"] == 1
    assert bm25["clean_n"] == 1
    assert bm25["clean_strict_pass"] == 1.0
    assert bm25["clean_path_complete"] == 1.0
    assert bm25["clean_candidate_recall"] == 1.0
    assert bm25["clean_p50_ms"] == 30.0
    assert bm25["semantic"] is False and bm25["rerank"] is False
    assert report["arms"]["sag2_lookup"]["relation_lookup"] is True

    assert report["arms"]["graph"]["candidate_recall"] == 1.0
    assert report["arms"]["graph"]["strict_pass"] == 1.0
    assert report["arms"]["sag2"]["strict_pass"] == 0.5
    assert report["arms"]["sag2_lookup"]["strict_pass"] == 1.0
    assert report["arms"]["sag2_lookup"]["p95_ms"] == 50.0
    assert "25/25" in report["historical_reference"]["text"]
    text = ab.render_report(report)
    assert "历史参照" in text and "25/25" in text
    assert "剔除上游目标错误后" in text


def test_four_arm_report_rejects_mismatched_budget_or_question_sets():
    bad_budget = deepcopy(four_arm_records())
    bad_budget["graph"][0]["budget"] = 8
    with pytest.raises(ValueError, match="同预算"):
        ab.build_four_arm_report(bad_budget)
    with pytest.raises(ValueError, match="同预算"):
        ab.build_four_arm_report(four_arm_records(), budget=8)

    bad_ids = deepcopy(four_arm_records())
    bad_ids["sag2"][0]["id"] = "Q9"
    with pytest.raises(ValueError, match="同一组题目"):
        ab.build_four_arm_report(bad_ids)

    too_many = deepcopy(four_arm_records())
    too_many["bm25"][0]["candidate"] = ["a.1", "x", "y", "z", "w"]
    with pytest.raises(ValueError, match="候选预算"):
        ab.build_four_arm_report(too_many)


def test_empty_or_partial_records_are_explicitly_unverified():
    empty = ab.build_four_arm_report({})
    assert empty["status"] == "unverified" and empty["arms"] == {}
    assert empty["same_budget"] is None
    text = ab.render_report(empty)
    assert "未验证" in text and "25/25" in text

    partial = ab.build_four_arm_report({"bm25": four_arm_records()["bm25"]})
    assert partial["status"] == "partial"
    assert partial["missing_arms"] == ["graph", "sag2", "sag2_lookup"]
    assert partial["arms"]["graph"]["status"] == "unverified"
    assert partial["arms"]["graph"]["n"] == 0
    assert "未验证" in ab.render_report(partial)


@pytest.mark.parametrize(
    "trace",
    [
        {"selected": "rag", "fallback": "graph_unavailable"},
        {"selected": "sag2", "vectors": {"status": "unavailable", "indexed": 0, "total": 2}},
        {"selected": "sag2", "vectors": {"status": "partial", "indexed": 1, "total": 2}},
        {"selected": "sag2", "vectors": {"status": "ready", "indexed": 1, "total": 2}},
        {"selected": "sag2", "vectors": {"status": "disabled", "indexed": 0, "total": 2}},
        {"selected": "rag", "requested": "sag2"},
    ],
)
def test_degraded_vector_or_graph_fallback_is_not_an_arm_success(trace):
    record = row("Q1", ["a.1"], ["a.1"], True, 12.0, path_complete=True)
    record["trace"] = trace
    assert ab.degradation_reasons(record)
    assert ab.effective_success(record) is False
    summary = ab.summarize_arm([record])
    assert summary["raw_ok_rows"] == 1
    assert summary["strict_pass_rows"] == 0
    assert summary["ignored_degraded_successes"] == 1
    assert summary["degraded_rows"] == 1
    assert summary["degradations"] >= 1
    assert ab.build_four_arm_report({"sag2": [record]}, budget=4)["arms"]["sag2"]["strict_pass"] == 0.0


def test_ready_complete_vector_metadata_does_not_turn_success_into_degradation():
    record = row("Q1", ["a.1"], ["a.1"], True, 12.0, path_complete=True)
    record["trace"] = {
        "selected": "sag2",
        "vectors": {"status": "ready", "indexed": 2, "total": 2},
    }
    assert ab.degradation_reasons(record) == []
    assert ab.effective_success(record) is True


def test_gap_report_uses_ledger_first_gap_and_hop_coverage():
    ev = evidence(
        relation("a.1", "A", "B"),
        relation("b.1", "B", "C"),
        definition("c.1", "C"),
    )
    plan = chain.Plan((chain.Step("R"), chain.Step("R")), None)
    ledger = ab.audit_multihop(plan, "A", ev, ["a.1", "c.1"])
    record = row("Q1", ["a.1", "b.1"], ["a.1", "c.1"], False, 12.0)
    record["ledger"] = ledger
    summary = ab.summarize_arm([record])
    assert summary["path_complete"] == 0.0
    assert summary["path_complete_rows"] == 0
    assert summary["gaps"] == {"hop_2": 1}
    assert summary["hop_coverage"] == [1.0, 0.0]
    assert "hop_coverage" not in summary["missing"]


def test_hop_coverage_uses_per_depth_denominator_for_mixed_hop_lengths():
    two = _metric_complete_row("Q1")
    two["ledger"]["hop_coverage"] = [True, True]
    three = _metric_complete_row("Q2")
    three["ledger"]["hop_coverage"] = [True, False, True]
    summary = ab.summarize_arm([two, three])
    assert summary["hop_coverage"] == [1.0, 0.5, 1.0]
    assert summary["hop_coverage_n"] == [2, 2, 1]
    assert "hop_coverage" not in summary["missing"]


def test_build_hop_ledger_joins_support_ids_to_stage_order():
    ev = evidence(
        relation("a.1", "A", "B"),
        relation("b.1", "B", "C"),
        definition("c.1", "C"),
    )
    plan = chain.Plan((chain.Step("R"), chain.Step("R")), None)
    trace = {
        "selected": "sag2",
        "retrieved_by": {"bm25": ["a.1"], "graph": [], "fusion": ["a.1", "b.1", "c.1"]},
        "expansion": {
            "initial": ["a.1"],
            "rounds": [{"added": [{"passage": "b.1"}]}],
            "final": ["a.1", "b.1", "c.1"],
        },
    }
    ledger = ab.build_hop_ledger(
        plan, "A", ev, ["a.1", "b.1", "c.1"],
        trace=trace, requested="sag2", budget=3,
        settings=ab.arm_settings("sag2_lookup"),
    )
    assert ledger["path_complete"] is True
    stages = ledger["recall_ledger"]["stage_order"]
    assert stages == ["lexical", "sag2_initial", "sag2_expansion", "final"]
    entries = ledger["recall_ledger"]["entries"]
    assert [entry["stage"] for entry in entries if "b.1" in entry["ids"]] == [
        "sag2_expansion",
        "final",
    ]
    assert ledger["proofs"][0]["supports"] == ["a.1", "b.1"]
    assert ledger["hops"][1]["viable"]["B"] == ["C"]
    assert ledger["recall_ledger"]["degraded"] is False
    assert ledger["recall_ledger"]["settings"]["relation_lookup"] is True
    assert ledger["recall_ledger"]["settings"]["endpoint_lookup"] is True


def _metric_complete_row(qid):
    value = row(qid, ["a.1"], ["a.1"], True, 10.0)
    value["ledger"] = {"path_complete": True, "first_gap": None, "hop_coverage": [True]}
    return value


def test_all_clean_gap_rows_make_a_complete_arm_summary():
    summary = ab.summarize_arm([_metric_complete_row("Q1"), _metric_complete_row("Q2")])
    assert summary["status"] == "complete"
    assert summary["missing"] == []
    assert summary["gaps"] == {}
    assert summary["hop_coverage"] == [1.0]


@pytest.mark.parametrize(
    "field, metric, fields",
    [
        ("ok", "strict_pass", ["strict_pass", "strict_pass_rows", "raw_ok_rows"]),
        ("candidate", "candidate_recall", ["candidate_recall", "candidate_hits", "candidate_total"]),
        ("ms", "latency", ["p50_ms", "p95_ms"]),
    ],
)
def test_a_row_missing_a_field_nulls_that_metric_instead_of_shrinking_the_denominator(
    field, metric, fields
):
    rows = [_metric_complete_row("Q1"), _metric_complete_row("Q2")]
    del rows[1][field]
    summary = ab.summarize_arm(rows)
    assert summary["status"] == "partial"
    assert metric in summary["missing"]
    assert summary["n"] == 2
    for name in fields:
        assert summary[name] is None
    assert summary["path_complete"] == 1.0
    assert ab.build_four_arm_report({"sag2": rows}, budget=4)["arms"]["sag2"]["status"] == "partial"


def test_gap_metric_requires_first_gap_on_every_row():
    rows = [_metric_complete_row("Q1"), _metric_complete_row("Q2")]
    rows[1]["ledger"] = {"path_complete": True, "hop_coverage": [True]}
    summary = ab.summarize_arm(rows)
    assert summary["status"] == "partial"
    assert "gaps" in summary["missing"]
    assert summary["gaps"] is None
    assert summary["hop_coverage"] == [1.0]


def test_direct_first_gap_field_counts_as_a_gap_verdict():
    rows = [_metric_complete_row("Q1")]
    rows[0].pop("ledger")
    rows[0]["path_complete"] = True
    rows[0]["first_gap"] = None
    summary = ab.summarize_arm(rows)
    assert "gaps" not in summary["missing"]
    assert summary["gaps"] == {}
    assert "hop_coverage" in summary["missing"]


def test_recall_ledger_degraded_is_its_own_reason_and_not_a_success():
    ledger = ab.build_recall_ledger(
        {"selected": "rag", "retrieved_by": {"bm25": ["a.1"]}},
        requested="sag2",
    )
    assert ledger["degraded"] is True
    record = _metric_complete_row("Q1")
    record["trace"] = {"recall_ledger": ledger}
    assert "recall_ledger_degraded" in ab.degradation_reasons(record)
    assert ab.effective_success(record) is False
    summary = ab.summarize_arm([record])
    assert summary["raw_ok_rows"] == 1
    assert summary["strict_pass_rows"] == 0
    assert summary["degraded_rows"] == 1
    assert summary["ignored_degraded_successes"] == 1

    nested = _metric_complete_row("Q2")
    nested["ledger"] = {**nested["ledger"], "recall_ledger": ledger}
    assert "recall_ledger_degraded" in ab.degradation_reasons(nested)

    flagged = ab.build_recall_ledger(
        {"selected": "rag", "fallback": "graph_unavailable", "retrieved_by": {"bm25": ["a.1"]}},
        requested="rag",
    )
    assert flagged["degraded"] is True and flagged["requested"] == flagged["executed"]
    flagged_record = _metric_complete_row("Q3")
    flagged_record["trace"] = {"recall_ledger": flagged}
    assert "recall_ledger_degraded" in ab.degradation_reasons(flagged_record)
    assert ab.effective_success(flagged_record) is False


def test_frozen_suite_keys_map_to_evidence_pids_without_dropping_unknown():
    cards = evidence(definition("p.1", "A"), definition("q.2", "B"))
    mapping = ab.key_to_pid(cards)
    assert mapping == {"synthetic.1": "p.1", "synthetic.2": "q.2"}
    assert ab.passage_ids(["synthetic.2", "p.1"], cards) == ["q.2", "p.1"]
    with pytest.raises(KeyError):
        ab.passage_ids(["synthetic.999"], cards)
    duplicate = evidence(definition("p.1", "A"), definition("q.1", "B"))
    with pytest.raises(ValueError, match="duplicate"):
        ab.key_to_pid(duplicate)


def test_recall_ledger_does_not_invent_vector_or_graph_stage_from_empty_placeholders():
    trace = {
        "requested": "rag",
        "selected": "rag",
        "retrieved_by": {
            "bm25": ["p1"],
            "vector": [],
            "graph": [],
            "fusion": ["p1"],
        },
    }
    ledger = ab.build_recall_ledger(trace, requested="rag", budget=4)
    assert ledger["stage_order"] == ["lexical", "final"]
    # Real vector metadata must still expose a disabled/partial request.
    trace["vectors"] = {"status": "disabled", "indexed": 0, "total": 2}
    disabled = ab.build_recall_ledger(trace, requested="rag", budget=4)
    assert disabled["stage_order"] == ["lexical", "vector", "final"]
    vector = next(entry for entry in disabled["entries"] if entry["stage"] == "vector")
    assert vector["detail"]["status"] == "disabled"

    settings = ab.arm_settings("sag2_lookup")
    assert settings["semantic"] is False and settings["rerank"] is False
    assert settings["relation_lookup"] is True and settings["endpoint_lookup"] is True
    configured = ab.build_recall_ledger(
        {"selected": "sag2", "retrieved_by": {"bm25": ["p1"]}},
        requested="sag2",
        settings=settings,
    )
    assert configured["settings"] == settings


def test_planning_failure_stage_aliases_are_isolated_from_clean_denominator():
    for extra in (
        {"primary_failure_stage": "planning_clarify"},
        {"failure_stages": ["planning_clarify"]},
    ):
        probe = deepcopy(_metric_complete_row("Q1"))
        probe.update(extra)
        summary = ab.summarize_arm([probe])
        assert summary["upstream_target_errors"] == 1
        assert summary["clean_n"] == 0
        assert summary["clean_strict_pass"] is None
        assert summary["strict_pass"] == 1.0


def test_explicit_budget_cannot_claim_same_budget_when_rows_omit_their_budget():
    records = deepcopy(four_arm_records())
    for rows in records.values():
        for record in rows:
            record.pop("budget", None)
    report = ab.build_four_arm_report(records, budget=4)
    assert report["same_budget"] is False
    assert report["missing_budget_rows"] == 8
    assert "题目一致：False" in ab.render_report(report)


def test_report_rejects_different_row_counts_even_when_ids_are_absent():
    records = deepcopy(four_arm_records())
    for rows in records.values():
        for record in rows:
            record.pop("id", None)
    records["sag2"] = records["sag2"][:1]
    with pytest.raises(ValueError, match="相同数量"):
        ab.build_four_arm_report(records)


def test_v3_chain_loader_has_25_frozen_rows_and_rejects_a_tampered_suite(tmp_path):
    from benchmarks import multihop_runner as runner

    if not runner.SUITE.is_file() or not runner.MANIFEST_PATH.is_file():
        pytest.skip("frozen v3 development suite is not in the public checkout")
    cases, manifest = runner.load_chain_cases()
    assert len(cases) == 25 and manifest["questions"] == 100
    assert {len(case["hops"]) for case in cases} == {2, 3}
    tampered = tmp_path / "independent_v3.jsonl"
    tampered.write_text(runner.SUITE.read_text("utf8") + "\n", encoding="utf8")
    with pytest.raises(ValueError, match="sha256"):
        runner.load_chain_cases(tampered, runner.MANIFEST_PATH)


def test_run_four_arm_v3_marks_missing_graph_unverified_and_runs_free_paths(monkeypatch):
    from benchmarks import multihop_runner as runner

    if not runner.SUITE.is_file() or not runner.SOURCE_DB.is_file():
        pytest.skip("local v3 suite or runtime/knowledge.sqlite3 is not in the public checkout")
    monkeypatch.delenv("NEO4J_URI", raising=False)
    report = runner.run_four_arm_v3(case_ids=["T01"])
    assert report["status"] == "partial"
    assert report["missing_arms"] == ["graph"]
    assert report["same_budget"] is True
    assert report["runner"]["evaluated_cases"] == 1
    assert report["runner"]["case_ids"] == ["T01"]
    assert report["runner"]["paid_api_calls"] == 0
    assert report["runner"]["gateway_attempts"] == 0
    assert report["environment"]["graph"]["status"] == "unverified"
    assert "NEO4J_URI" in report["environment"]["graph"]["reason"]
    assert report["environment"]["vector"]["status"] in {"disabled", "unavailable"}
    assert report["arms"]["graph"]["status"] == "unverified"
    assert report["arms"]["graph"]["n"] == 0
    assert report["arms"]["graph"].get("strict_pass") is None
    assert "NEO4J_URI" in report["arms"]["graph"]["reason"]
    assert "graph" not in report["records"]
    for name in ("bm25", "sag2", "sag2_lookup"):
        assert report["arms"][name]["n"] == 1
        assert report["arms"][name]["semantic"] is False
        assert report["arms"][name]["rerank"] is False
        row = report["records"][name][0]
        assert row["budget"] == 4
        assert row["ledger"]["recall_ledger"]["settings"]["semantic"] is False
        assert row["ledger"]["recall_ledger"]["degraded"] is False
    assert len(json.dumps(report, ensure_ascii=False)) > 1000


def test_trial_demo_recall_ledger_records_channels_before_returning():
    """Trial.search sets channels after collect begins; the ledger must still see them."""
    from app import workflow
    from app.models import Question
    from app.recall import Recall
    from app.recall_ledger import build_recall_ledger
    from app.retrieval import experiment
    from benchmarks.retrieval import frozen, frozen_database
    from benchmarks.strategies import Trial

    assert ab.build_recall_ledger is build_recall_ledger
    cases = frozen()
    with frozen_database() as (_articles, cards):
        trial = Trial("bm25")
        trial.reset()
        token = experiment.set(trial)
        try:
            result = workflow.answer(
                Question(
                    question=cases[0]["question"],
                    decision="local",
                    mode="rag",
                    generator="extract",
                    semantic=False,
                    rerank=False,
                    save_history=False,
                    candidate_limit=4,
                ),
                Recall(None),
            )
        finally:
            experiment.reset(token)

    trace = result["trace"]
    channels = trace["retrieved_by"]
    ledger = trace["recall_ledger"]
    assert ledger["requested"] == ledger["executed"] == "rag"
    assert ledger["degraded"] is False
    assert ledger["entries"][0]["stage"] == "lexical"
    assert ledger["entries"][0]["ids"] == channels["bm25"]
    assert ledger["entries"][0]["ids"]
    assert ledger["entries"][-1]["stage"] == "final"
    assert ledger["entries"][-1]["ids"] == channels["fusion"]
    assert ledger["entries"][-1]["ids"]
    fusion_entry = next(entry for entry in ledger["entries"] if entry["stage"] == "fusion")
    assert fusion_entry["ids"] == channels["fusion"]
    assert fusion_entry["detail"]["contributor_ids"]["lexical"]
    assert trace["final_candidates"] == channels["fusion"]
    assert cards


def test_fusion_provenance_reports_contributors_and_overlap():
    from app.recall_ledger import fusion_provenance

    assert ab.fusion_provenance is fusion_provenance
    result = fusion_provenance(
        {"lexical": ["p1", "p2", "p3"], "graph": ["p2", "p4"]},
        ["p2", "p1", "p4"],
    )
    assert result["ids"] == ["p2", "p1", "p4"]
    assert result["inputs"] == {
        "lexical": ["p1", "p2", "p3"],
        "graph": ["p2", "p4"],
    }
    assert result["contributors"] == {
        "p2": ["lexical", "graph"],
        "p1": ["lexical"],
        "p4": ["graph"],
    }
    assert result["contributor_ids"] == {
        "lexical": ["p2", "p1"],
        "graph": ["p2", "p4"],
        "overlap": ["p2"],
    }


def test_production_fusion_ledger_includes_source_contributor_ids():
    from app import workflow
    from app.models import Question
    from app.recall import Recall
    from benchmarks.retrieval import frozen, frozen_database

    class StubGraph:
        def retrieve(self, ids, articles, budget):
            return [{"id": graph_id, "paths": []}]

    with frozen_database() as (_articles, cards):
        cases = frozen()
        graph_id = next(iter(cards))
        question = Question(
            question=cases[0]["question"],
            decision="local",
            mode="fusion",
            generator="extract",
            semantic=False,
            rerank=False,
            save_history=False,
            candidate_limit=4,
        )
        result = workflow.answer(question, Recall(StubGraph()))
    trace = result["trace"]
    fusion = trace["fusion"]
    assert trace["selected"] == "fusion"
    assert fusion["ids"] == trace["final_candidates"] == trace["retrieved_by"]["fusion"]
    assert graph_id in fusion["contributor_ids"]["graph"]
    assert fusion["contributor_ids"]["lexical"]
    assert set(fusion["ids"]) == (
        set(fusion["contributor_ids"]["lexical"])
        | set(fusion["contributor_ids"]["graph"])
    )
    assert fusion["contributors"] == {
        pid: [name for name in ("lexical", "graph") if pid in fusion["contributor_ids"][name]]
        for pid in fusion["ids"]
    }
    ledger = trace["recall_ledger"]
    entry = next(entry for entry in ledger["entries"] if entry["stage"] == "fusion")
    assert entry["ids"] == fusion["ids"]
    assert entry["detail"]["contributor_ids"] == fusion["contributor_ids"]
    assert entry["sources"] == ["lexical", "graph"]


def test_trial_rerank_keeps_rrf_ids_separate_from_final_order():
    from app import workflow
    from app.models import Question
    from app.recall import Recall
    from app.retrieval import experiment
    from benchmarks.retrieval import frozen, frozen_database
    from benchmarks.strategies import Trial

    with frozen_database() as (_articles, cards):
        cases = frozen()
        trial = Trial("post")
        trial.dense = lambda q, items: []

        def reverse(q, pool, items):
            trial.reranked = True
            trial.actions.append({"reranked": len(pool)})
            return list(reversed(pool))

        trial.rerank = reverse
        token = experiment.set(trial)
        try:
            result = workflow.answer(
                Question(
                    question=cases[0]["question"],
                    decision="local",
                    mode="rag",
                    generator="extract",
                    semantic=False,
                    rerank=False,
                    save_history=False,
                    candidate_limit=4,
                ),
                Recall(None),
            )
        finally:
            experiment.reset(token)
    trace = result["trace"]
    fusion = trace["fusion"]
    final_ids = trace["final_candidates"]
    assert trace["reranked"] is True
    assert len(final_ids) > 1
    assert final_ids == list(reversed(fusion["ids"]))
    assert trace["retrieved_by"]["fusion"] == final_ids
    assert fusion["contributor_ids"]["lexical"] == fusion["ids"]
    ledger = trace["recall_ledger"]
    assert [entry["stage"] for entry in ledger["entries"]] == ["lexical", "fusion", "final"]
    assert ledger["entries"][1]["ids"] == fusion["ids"]
    assert ledger["entries"][-1]["ids"] == final_ids
    assert cards


def _snapshot_article(source, passages):
    from app.models import Article

    ids = list(dict.fromkeys(e for spec in passages for e in spec["entities"]))
    built = [
        {
            "section": "synthetic",
            "excerpt": "synthetic passage",
            "summary": "synthetic passage",
            "terms": ["synthetic"],
            "entities": spec["entities"],
            "relations": spec.get("relations", []),
            "kind": spec.get("kind", "context"),
        }
        for spec in passages
    ]
    return Article.model_validate(
        {
            "source": source,
            "title": "synthetic snapshot article",
            "publisher": "tests",
            "url": "https://example.test/snapshot",
            "entities": [
                {"id": entity, "name": entity, "kind": "concept"}
                for entity in ids
            ],
            "passages": built,
        }
    )


def test_snapshot_graph_returns_direct_and_one_hop_candidates_with_paths():
    from benchmarks.snapshot_graph import SnapshotGraph

    article = _snapshot_article(
        "s",
        [
            {
                "entities": ["A", "B"],
                "relations": [{"subject": "A", "predicate": "R", "object": "B"}],
            },
            {"entities": ["B"], "kind": "definition"},
            {"entities": ["C"]},
        ],
    )
    graph = SnapshotGraph({"r1": article})
    rows = graph.retrieve(["A"], ["r1"], 10)
    via = {"from": "A", "predicate": "R", "to": "B", "support": "r1.1"}
    assert rows == [
        {
            "id": "r1.1",
            "hops": 0,
            "coverage": 1,
            "paths": [via],
            "primaryMatch": 1,
            "sortKey": "s:0001",
        },
        {
            "id": "r1.2",
            "hops": 1,
            "coverage": 1,
            "paths": [via],
            "primaryMatch": 0,
            "sortKey": "s:0002",
        },
    ]
    assert "r1.3" not in {row["id"] for row in rows}
    assert graph.stats() == {"revision_count": 1, "passage_count": 3, "fact_count": 1}


def test_snapshot_graph_reverse_relation_dedupes_paths_and_ignores_self_loops():
    from benchmarks.snapshot_graph import SnapshotGraph

    article = _snapshot_article(
        "s",
        [
            {
                "entities": ["A", "B"],
                "relations": [
                    {"subject": "B", "predicate": "R", "object": "A"},
                    {"subject": "B", "predicate": "R", "object": "A"},
                ],
            },
            {"entities": ["B"]},
            {
                "entities": ["A"],
                "relations": [{"subject": "A", "predicate": "Self", "object": "A"}],
            },
        ],
    )
    graph = SnapshotGraph({"r1": article})
    rows = graph.retrieve(["A"], ["r1"], 10)
    via = {"from": "B", "predicate": "R", "to": "A", "support": "r1.1"}
    assert [row["id"] for row in rows] == ["r1.1", "r1.3", "r1.2"]
    assert rows[0]["paths"] == [via]
    assert rows[2]["hops"] == 1 and rows[2]["paths"] == [via]
    assert rows[1]["paths"] == []
    assert graph.stats()["fact_count"] == 3


def test_snapshot_graph_orders_by_coverage_hops_primary_match_sort_and_limit():
    from benchmarks.snapshot_graph import SnapshotGraph

    article = _snapshot_article(
        "s",
        [
            {"entities": ["B"]},
            {
                "entities": ["B", "A"],
                "relations": [{"subject": "A", "predicate": "R", "object": "B"}],
            },
            {"entities": ["A"]},
            {"entities": ["C"]},
            {"entities": ["A", "C"]},
        ],
    )
    graph = SnapshotGraph({"r1": article})
    both = graph.retrieve(["A", "C"], ["r1"], 10)
    assert [row["id"] for row in both] == [
        "r1.5",
        "r1.3",
        "r1.4",
        "r1.2",
        "r1.1",
    ]
    assert both[0]["coverage"] == 2
    assert all(row["coverage"] == 1 for row in both[1:])
    only_a = graph.retrieve(["A"], ["r1"], 10)
    assert [row["id"] for row in only_a] == ["r1.3", "r1.5", "r1.2", "r1.1"]
    assert [row["primaryMatch"] for row in only_a] == [1, 1, 0, 0]
    assert only_a[-1]["hops"] == 1
    assert [row["id"] for row in graph.retrieve(["A", "C"], ["r1"], 2)] == [
        "r1.5",
        "r1.3",
    ]


def test_snapshot_graph_enforces_revision_scope_and_fails_closed():
    from app.graph import GraphUnavailable
    from benchmarks.snapshot_graph import SnapshotGraph

    r1 = _snapshot_article(
        "s1",
        [
            {
                "entities": ["A", "B"],
                "relations": [{"subject": "A", "predicate": "R", "object": "B"}],
            },
            {"entities": ["B"]},
        ],
    )
    r2 = _snapshot_article("s2", [{"entities": ["B"]}, {"entities": ["B"]}])
    graph = SnapshotGraph({"r1": r1, "r2": r2})
    assert [row["id"] for row in graph.retrieve(["A"], ["r1"], 10)] == [
        "r1.1",
        "r1.2",
    ]
    assert graph.retrieve(["A"], ["r2"], 10) == []
    assert graph.retrieve(["A"], [], 10) == []
    with pytest.raises(GraphUnavailable):
        graph.retrieve(["A"], ["r1", "missing"], 10)
    with pytest.raises(GraphUnavailable):
        graph.retrieve(["A"], ["r1", "r1"], 10)


def test_snapshot_graph_feeds_recall_graph_arm_on_public_fixture():
    from app import workflow
    from app.models import Question
    from app.recall import Recall
    from benchmarks.retrieval import frozen, frozen_database
    from benchmarks.snapshot_graph import SnapshotGraph

    with frozen_database() as (articles, cards):
        graph = SnapshotGraph(articles)
        assert graph.stats()["fact_count"] > 0
        cases = frozen()
        result = workflow.answer(
            Question(
                question=cases[0]["question"],
                save_history=False,
                candidate_limit=4,
                **ab.arm_settings("graph"),
            ),
            Recall(graph),
        )
        trace = result["trace"]
        assert trace["selected"] == "sag"
        assert trace.get("fallback") is None
        expected = [
            row["id"]
            for row in graph.retrieve(trace["entities"], list(articles), 4)
        ]
        assert trace["retrieved_by"]["graph"] == expected
    assert cards


def test_runner_rejects_unknown_graph_backend_before_private_input_checks():
    from benchmarks import multihop_runner as runner

    with pytest.raises(ValueError, match="unknown graph_backend"):
        runner.run_four_arm_v3(graph_backend="made-up")


# --- public synthetic runner fixture: #29 / #30 ---


def _synthetic_chain_case(case_id, *, from_entity="SYNTHETIC_A", question=None):
    return {
        "id": case_id,
        "group": "T",
        "question": question or f"合成夹具题目 {case_id}",
        "status": "insufficient",
        "gold": [],
        "hops": [
            {
                "from": from_entity,
                "predicate": "R",
                "to": "SYNTHETIC_B",
                "support": "synthetic.1",
            }
        ],
    }


def _public_runner_fixture(monkeypatch, tmp_path, cases=None):
    """A public one-question stand-in for the private v3 suite and archive DB.

    The core seed is initialised in a temporary SQLite file, the snapshot
    digest is computed from that database, and parsing/answering are
    deterministic stubs.  The runner itself, its digest check, budget checks
    and report builder remain real.  No private text or API key is needed.
    """
    from types import SimpleNamespace

    from app import planning, store, workflow
    from benchmarks import multihop_runner as runner
    from benchmarks.independent_retrieval import cards_snapshot_digest

    monkeypatch.setenv("ECG_DB", str(tmp_path / "source.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    monkeypatch.delenv("NEO4J_URI", raising=False)
    monkeypatch.delenv("ECG_BENCH_GRAPH_WRITE", raising=False)
    store.init()
    with store.database() as db:
        _articles, _catalogue, evidence, _vocabulary = store.snapshot(db)
    if cases is None:
        cases = [_synthetic_chain_case("S01")]
    manifest = {
        "snapshot_sha256": cards_snapshot_digest(evidence),
        "sha256": "synthetic-suite",
    }
    monkeypatch.setattr(runner, "SOURCE_DB", tmp_path / "source.sqlite3")
    monkeypatch.setattr(runner, "load_chain_cases", lambda: (cases, manifest))

    def answer(question, recall):
        return {
            "status": "insufficient",
            "claims": [],
            "citations": [],
            "trace": {"retrieved_by": {"fusion": []}, "evidence_filter": {}},
        }

    monkeypatch.setattr(workflow, "answer", answer)
    monkeypatch.setattr(
        planning, "parse", lambda *args, **kwargs: planning.Gap("synthetic", "synthetic")
    )
    return SimpleNamespace(
        runner=runner,
        cases=cases,
        manifest=manifest,
        evidence=evidence,
        workflow=workflow,
        planning=planning,
        source_db=tmp_path / "source.sqlite3",
    )


def test_public_synthetic_snapshot_four_arms_stay_offline_only(monkeypatch, tmp_path):
    fixture = _public_runner_fixture(monkeypatch, tmp_path)
    report = fixture.runner.run_four_arm_v3(case_ids=["S01"], graph_backend="snapshot")
    assert report["status"] == "offline_only"
    assert report["missing_arms"] == []
    assert report["same_budget"] is True
    assert report["environment"]["graph"]["status"] == "ran"
    assert report["environment"]["graph"]["backend"] == "local_snapshot"
    assert report["environment"]["graph"]["live_neo4j"] is False
    assert report["environment"]["graph"]["stats"]["passage_count"] > 0
    assert report["runner"]["paid_api_calls"] == 0
    for arm in ("bm25", "graph", "sag2", "sag2_lookup"):
        assert report["arms"][arm]["n"] == 1
        assert report["arms"][arm]["status"] == "complete"
        assert report["records"][arm][0]["id"] == "S01"
        assert report["records"][arm][0]["budget"] == 4


def test_public_synthetic_auto_without_neo4j_leaves_graph_unverified(monkeypatch, tmp_path):
    fixture = _public_runner_fixture(monkeypatch, tmp_path)
    report = fixture.runner.run_four_arm_v3(case_ids=["S01"])
    assert report["status"] == "partial"
    assert report["missing_arms"] == ["graph"]
    assert report["environment"]["graph"]["status"] == "unverified"
    assert "NEO4J_URI" in report["environment"]["graph"]["reason"]
    assert report["arms"]["graph"]["status"] == "unverified"
    assert "graph" not in report["records"]
    assert report["runner"]["paid_api_calls"] == 0


@pytest.mark.parametrize("arm", ["bm25", "graph", "sag2", "sag2_lookup"])
@pytest.mark.parametrize("failure", ["calls", "over_budget", "score"])
def test_snapshot_constraint_failure_propagates_from_every_arm(
    monkeypatch, tmp_path, arm, failure
):
    fixture = _public_runner_fixture(monkeypatch, tmp_path)
    runner = fixture.runner
    if failure == "calls":
        monkeypatch.setattr(runner, "_api_calls", lambda trace: 1)
        match = "paid retrieval API call"
    elif failure == "over_budget":
        def answer(question, recall):
            return {
                "status": "insufficient",
                "claims": [],
                "citations": [],
                "trace": {
                    "retrieved_by": {"fusion": ["x1", "x2", "x3", "x4", "x5"]},
                    "evidence_filter": {},
                },
            }

        monkeypatch.setattr(fixture.workflow, "answer", answer)
        match = "more than budget candidates"
    else:
        from benchmarks import retrieval

        def boom(*args, **kwargs):
            raise RuntimeError("synthetic scoring failure")

        monkeypatch.setattr(retrieval, "score", boom)
        match = "synthetic scoring failure"
    with pytest.raises(RuntimeError, match=match):
        runner.run_four_arm_v3(case_ids=["S01"], arms=[arm], graph_backend="snapshot")


def test_snapshot_constraint_failure_cli_writes_no_success_receipt(monkeypatch, tmp_path):
    fixture = _public_runner_fixture(monkeypatch, tmp_path)
    monkeypatch.setattr(fixture.runner, "_api_calls", lambda trace: 1)
    output = tmp_path / "should-not-exist.json"
    with pytest.raises(RuntimeError, match="paid retrieval API call"):
        fixture.runner.main(
            [
                "--source-db", str(fixture.source_db),
                "--case-id", "S01",
                "--arm", "graph",
                "--graph-backend", "snapshot",
                "--budget", "4",
                "--output", str(output),
            ]
        )
    assert not output.exists()


def _install_fake_neo4j(monkeypatch, *, unavailable=False):
    from contextlib import contextmanager

    from app.graph import GraphUnavailable
    from benchmarks import model_arms

    scopes = []

    @contextmanager
    def isolated_graph(articles, scope):
        scopes.append(scope)
        if unavailable:
            raise GraphUnavailable("synthetic Neo4j connection failure")
        yield object()

    monkeypatch.setattr(model_arms, "isolated_graph", isolated_graph)
    monkeypatch.setenv("NEO4J_URI", "bolt://synthetic.invalid")
    monkeypatch.setenv("ECG_BENCH_GRAPH_WRITE", "1")
    return scopes


def test_simulated_neo4j_graph_arm_runs_and_restores_scope(monkeypatch, tmp_path):
    fixture = _public_runner_fixture(monkeypatch, tmp_path)
    scopes = _install_fake_neo4j(monkeypatch)
    before = os.environ.get("ECG_GRAPH_SCOPE")
    report = fixture.runner.run_four_arm_v3(case_ids=["S01"], graph_backend="neo4j")
    assert report["status"] == "offline_only"
    assert report["environment"]["graph"] == {"status": "ran", "scope": scopes[0]}
    assert len(scopes) == 1
    assert report["records"]["graph"][0]["id"] == "S01"
    assert os.environ.get("ECG_GRAPH_SCOPE") == before


def test_simulated_neo4j_connection_failure_stays_unverified(monkeypatch, tmp_path):
    fixture = _public_runner_fixture(monkeypatch, tmp_path)
    scopes = _install_fake_neo4j(monkeypatch, unavailable=True)
    before = os.environ.get("ECG_GRAPH_SCOPE")
    report = fixture.runner.run_four_arm_v3(case_ids=["S01"], graph_backend="neo4j")
    assert report["status"] == "partial"
    assert report["missing_arms"] == ["graph"]
    assert report["environment"]["graph"]["status"] == "unverified"
    assert "synthetic Neo4j connection failure" in report["environment"]["graph"]["reason"]
    assert report["arms"]["graph"]["status"] == "unverified"
    assert "graph" not in report["records"]
    assert len(scopes) == 1
    assert os.environ.get("ECG_GRAPH_SCOPE") == before


@pytest.mark.parametrize("failure", ["calls", "over_budget", "score"])
def test_simulated_neo4j_constraint_failure_is_not_availability(
    monkeypatch, tmp_path, failure
):
    fixture = _public_runner_fixture(monkeypatch, tmp_path)
    _install_fake_neo4j(monkeypatch)
    if failure == "calls":
        monkeypatch.setattr(fixture.runner, "_api_calls", lambda trace: 1)
        match = "paid retrieval API call"
    elif failure == "over_budget":
        def answer(question, recall):
            return {
                "status": "insufficient",
                "claims": [],
                "citations": [],
                "trace": {
                    "retrieved_by": {"fusion": ["x1", "x2", "x3", "x4", "x5"]},
                    "evidence_filter": {},
                },
            }

        monkeypatch.setattr(fixture.workflow, "answer", answer)
        match = "more than budget candidates"
    else:
        from benchmarks import retrieval

        def boom(*args, **kwargs):
            raise RuntimeError("synthetic scoring failure")

        monkeypatch.setattr(retrieval, "score", boom)
        match = "synthetic scoring failure"
    with pytest.raises(RuntimeError, match=match):
        fixture.runner.run_four_arm_v3(case_ids=["S01"], graph_backend="neo4j")


def test_runner_timing_is_milliseconds_and_clean_quantiles(monkeypatch, tmp_path):
    from types import SimpleNamespace

    cases = [
        _synthetic_chain_case("S01", question="合成计时一"),
        _synthetic_chain_case("S02", question="合成计时二"),
        _synthetic_chain_case("S03", question="合成计时三"),
    ]
    fixture = _public_runner_fixture(monkeypatch, tmp_path, cases=cases)
    parse = fixture.planning.parse

    def synthetic_parse(question, *args, **kwargs):
        if question.question == "合成计时三":
            return fixture.planning.Gap("synthetic", "unresolved")
        return SimpleNamespace(ids=["SYNTHETIC_A"], path=object())

    monkeypatch.setattr(fixture.planning, "parse", synthetic_parse)
    ledger = {
        "path_complete": True,
        "first_gap": None,
        "hop_coverage": [True],
        "recall_ledger": {"degraded": False},
    }
    monkeypatch.setattr(ab, "build_hop_ledger", lambda *args, **kwargs: dict(ledger))
    ticks = iter([0.0, 0.125, 0.0, 0.25, 0.0, 0.5] * len(ab.ARM_ORDER))
    monkeypatch.setattr(fixture.runner, "perf_counter", lambda: next(ticks))

    report = fixture.runner.run_four_arm_v3(graph_backend="snapshot")

    for arm in ab.ARM_ORDER:
        assert [row["ms"] for row in report["records"][arm]] == [125.0, 250.0, 500.0]
        summary = report["arms"][arm]
        assert summary["p50_ms"] == 250.0
        assert summary["p95_ms"] == 500.0
        assert summary["clean_n"] == 2
        assert summary["clean_p50_ms"] == 125.0
        assert summary["clean_p95_ms"] == 250.0
        assert summary["upstream_target_errors"] == 1
    assert parse is not synthetic_parse


def test_retrieval_score_takes_elapsed_ms_without_rescaling():
    import inspect
    from collections import Counter
    from types import SimpleNamespace

    from benchmarks.retrieval import score

    assert "elapsed_ms" in inspect.signature(score).parameters
    cards = {
        "p1": {
            "id": "p1",
            "source": "synthetic",
            "summary": "合成段落",
            "kind": "definition",
            "entities": ["A"],
            "relations": [],
            "terms": [],
        }
    }
    trial = SimpleNamespace(
        pool=set(), eligible=set(), usage=Counter(), failures=[], calls={},
        actions=[], retries=0, degradations=[], reranked=False,
    )
    result = {
        "status": "insufficient",
        "claims": [],
        "citations": [],
        "trace": {"retrieved_by": {}, "evidence_filter": {}},
    }
    row = score(
        {"id": "S01", "gold": [], "status": "insufficient"},
        result, cards, trial, elapsed_ms=125.0,
    )
    assert row["ms"] == 125.0


def test_isolated_graph_preserves_primary_exception_and_closes_on_cleanup_failure(monkeypatch):
    from app.graph import GraphUnavailable
    from benchmarks import model_arms

    events = []

    class FakeGraph:
        def __init__(self):
            self.scope = None

        def sync(self, articles):
            events.append(("sync", self.scope))

        def run(self, work, write=False):
            events.append(("cleanup", self.scope, write))
            raise GraphUnavailable("simulated cleanup failure")

        def close(self):
            events.append(("close", self.scope))

    monkeypatch.setattr(model_arms, "KnowledgeGraph", FakeGraph)
    with pytest.raises(RuntimeError, match="primary evaluation failure") as exc_info:
        with model_arms.isolated_graph({}, "scope-primary"):
            raise RuntimeError("primary evaluation failure")
    assert ("close", "scope-primary") in events
    notes = getattr(exc_info.value, "__notes__", [])
    assert any("simulated cleanup failure" in note and "scope-primary" in note for note in notes)

    events.clear()

    class FailingSyncGraph(FakeGraph):
        def sync(self, articles):
            events.append(("sync", self.scope))
            raise GraphUnavailable("sync failed first")

    monkeypatch.setattr(model_arms, "KnowledgeGraph", FailingSyncGraph)
    with pytest.raises(GraphUnavailable, match="sync failed first") as exc_info:
        with model_arms.isolated_graph({}, "scope-sync"):
            pass
    assert ("close", "scope-sync") in events
    notes = getattr(exc_info.value, "__notes__", [])
    assert any("simulated cleanup failure" in note for note in notes)

    events.clear()

    class FailingCleanupAndCloseGraph(FakeGraph):
        def close(self):
            events.append(("close", self.scope))
            raise RuntimeError("close failed")

    monkeypatch.setattr(model_arms, "KnowledgeGraph", FailingCleanupAndCloseGraph)
    with pytest.raises(GraphUnavailable, match="simulated cleanup failure") as exc_info:
        with model_arms.isolated_graph({}, "scope-cleanup-only"):
            pass
    assert ("close", "scope-cleanup-only") in events
    notes = getattr(exc_info.value, "__notes__", [])
    assert any("close failed" in note for note in notes)


def test_isolated_graph_attaches_cleanup_and_close_notes_to_base_exception(monkeypatch):
    from app.graph import GraphUnavailable
    from benchmarks import model_arms

    events = []

    class FailingCleanupAndCloseGraph:
        def __init__(self):
            self.scope = None

        def sync(self, articles):
            events.append(("sync", self.scope))

        def run(self, work, write=False):
            events.append(("cleanup", self.scope, write))
            raise GraphUnavailable("cleanup failed after interrupt")

        def close(self):
            events.append(("close", self.scope))
            raise RuntimeError("close failed after interrupt")

    monkeypatch.setattr(model_arms, "KnowledgeGraph", FailingCleanupAndCloseGraph)
    with pytest.raises(SystemExit) as exc_info:
        with model_arms.isolated_graph({}, "scope-base-exception"):
            raise SystemExit(2)

    assert exc_info.value.code == 2
    assert events == [
        ("sync", "scope-base-exception"),
        ("cleanup", "scope-base-exception", True),
        ("close", "scope-base-exception"),
    ]
    # BaseException.add_note is part of the supported Python 3.12 runtime;
    # both diagnostics must be attached directly, without a hasattr fallback.
    notes = exc_info.value.__notes__
    assert len(notes) == 2
    assert "isolated_graph cleanup failed" in notes[0]
    assert "cleanup failed after interrupt" in notes[0]
    assert "scope-base-exception" in notes[0]
    assert "isolated_graph close failed" in notes[1]
    assert "close failed after interrupt" in notes[1]
    assert "scope-base-exception" in notes[1]


@pytest.mark.parametrize("failure", ["calls", "over_budget", "score"])
def test_simulated_neo4j_double_failure_cli_propagates_and_writes_no_receipt(
    monkeypatch, tmp_path, failure
):
    from app.graph import GraphUnavailable
    from benchmarks import model_arms, retrieval

    fixture = _public_runner_fixture(monkeypatch, tmp_path)
    closed = []

    class CleanupFailingGraph:
        def sync(self, articles):
            return None

        def run(self, work, write=False):
            raise GraphUnavailable("simulated cleanup failure")

        def close(self):
            closed.append(True)

    monkeypatch.setattr(model_arms, "KnowledgeGraph", CleanupFailingGraph)
    monkeypatch.setenv("NEO4J_URI", "bolt://synthetic.invalid")
    monkeypatch.setenv("ECG_BENCH_GRAPH_WRITE", "1")
    before = os.environ.get("ECG_GRAPH_SCOPE")

    if failure == "calls":
        monkeypatch.setattr(fixture.runner, "_api_calls", lambda trace: 1)
        expected = ("S01", "graph", "paid retrieval API call")
    elif failure == "over_budget":
        def answer(question, recall):
            return {
                "status": "insufficient",
                "claims": [],
                "citations": [],
                "trace": {
                    "retrieved_by": {"fusion": ["x1", "x2", "x3", "x4", "x5"]},
                    "evidence_filter": {},
                },
            }

        monkeypatch.setattr(fixture.workflow, "answer", answer)
        expected = ("S01", "graph", "more than budget candidates")
    else:
        def boom(*args, **kwargs):
            raise ValueError("synthetic scoring failure")

        monkeypatch.setattr(retrieval, "score", boom)
        expected = ("S01", "graph", "scoring failed", "ValueError: synthetic scoring failure")

    output = tmp_path / f"double-failure-{failure}.json"
    with pytest.raises(RuntimeError) as exc_info:
        fixture.runner.main(
            [
                "--source-db", str(fixture.source_db),
                "--case-id", "S01",
                "--arm", "graph",
                "--graph-backend", "neo4j",
                "--budget", "4",
                "--output", str(output),
            ]
        )

    message = str(exc_info.value)
    for token in expected:
        assert token in message
    notes = getattr(exc_info.value, "__notes__", [])
    assert any("simulated cleanup failure" in note for note in notes)
    assert closed == [True]
    assert not output.exists()
    assert os.environ.get("ECG_GRAPH_SCOPE") == before


def test_real_isolated_graph_sync_unavailable_with_cleanup_failure_keeps_first_reason(
    monkeypatch, tmp_path
):
    from app.graph import GraphUnavailable
    from benchmarks import model_arms

    fixture = _public_runner_fixture(monkeypatch, tmp_path)
    closed = []

    class UnavailableGraph:
        def sync(self, articles):
            raise GraphUnavailable("sync unavailable")

        def run(self, work, write=False):
            raise GraphUnavailable("cleanup unavailable")

        def close(self):
            closed.append(True)

    monkeypatch.setattr(model_arms, "KnowledgeGraph", UnavailableGraph)
    monkeypatch.setenv("NEO4J_URI", "bolt://synthetic.invalid")
    monkeypatch.setenv("ECG_BENCH_GRAPH_WRITE", "1")
    before = os.environ.get("ECG_GRAPH_SCOPE")

    report = fixture.runner.run_four_arm_v3(case_ids=["S01"], graph_backend="neo4j")

    assert report["status"] == "partial"
    assert report["missing_arms"] == ["graph"]
    assert report["environment"]["graph"]["status"] == "unverified"
    assert "sync unavailable" in report["environment"]["graph"]["reason"]
    assert report["arms"]["graph"]["status"] == "unverified"
    assert closed == [True]
    assert os.environ.get("ECG_GRAPH_SCOPE") == before


def test_real_isolated_graph_graph_unavailable_run_error_with_cleanup_failure_stays_unverified(
    monkeypatch, tmp_path
):
    from app.graph import GraphUnavailable
    from benchmarks import model_arms

    fixture = _public_runner_fixture(monkeypatch, tmp_path)
    closed = []

    class CleanupFailingGraph:
        def sync(self, articles):
            return None

        def run(self, work, write=False):
            raise GraphUnavailable("cleanup unavailable")

        def close(self):
            closed.append(True)

    def unavailable_answer(question, recall):
        if recall.graph is None:
            return {
                "status": "insufficient",
                "claims": [],
                "citations": [],
                "trace": {"retrieved_by": {"fusion": []}, "evidence_filter": {}},
            }
        raise GraphUnavailable("graph read unavailable mid-run")

    monkeypatch.setattr(model_arms, "KnowledgeGraph", CleanupFailingGraph)
    monkeypatch.setattr(fixture.workflow, "answer", unavailable_answer)
    monkeypatch.setenv("NEO4J_URI", "bolt://synthetic.invalid")
    monkeypatch.setenv("ECG_BENCH_GRAPH_WRITE", "1")
    before = os.environ.get("ECG_GRAPH_SCOPE")

    report = fixture.runner.run_four_arm_v3(case_ids=["S01"], graph_backend="neo4j")

    assert report["status"] == "partial"
    assert report["missing_arms"] == ["graph"]
    assert report["environment"]["graph"]["status"] == "unverified"
    assert "graph read unavailable mid-run" in report["environment"]["graph"]["reason"]
    assert report["arms"]["graph"]["status"] == "unverified"
    assert "graph" not in report["records"]
    assert closed == [True]
    assert os.environ.get("ECG_GRAPH_SCOPE") == before


def test_real_isolated_graph_cleanup_only_failure_marks_graph_unverified(monkeypatch, tmp_path):
    from app.graph import GraphUnavailable
    from benchmarks import model_arms

    fixture = _public_runner_fixture(monkeypatch, tmp_path)
    closed = []

    class CleanupOnlyFailingGraph:
        def sync(self, articles):
            return None

        def run(self, work, write=False):
            raise GraphUnavailable("cleanup-only failure")

        def close(self):
            closed.append(True)

    monkeypatch.setattr(model_arms, "KnowledgeGraph", CleanupOnlyFailingGraph)
    monkeypatch.setenv("NEO4J_URI", "bolt://synthetic.invalid")
    monkeypatch.setenv("ECG_BENCH_GRAPH_WRITE", "1")
    before = os.environ.get("ECG_GRAPH_SCOPE")

    report = fixture.runner.run_four_arm_v3(case_ids=["S01"], graph_backend="neo4j")

    assert report["status"] == "partial"
    assert report["missing_arms"] == ["graph"]
    assert report["environment"]["graph"]["status"] == "unverified"
    assert "cleanup-only failure" in report["environment"]["graph"]["reason"]
    assert report["arms"]["graph"]["status"] == "unverified"
    assert "graph" not in report["records"]
    assert closed == [True]
    assert os.environ.get("ECG_GRAPH_SCOPE") == before


def test_real_isolated_graph_close_only_failure_propagates_out_of_runner(monkeypatch, tmp_path):
    from benchmarks import model_arms

    fixture = _public_runner_fixture(monkeypatch, tmp_path)
    closed = []

    class CloseOnlyFailingGraph:
        def sync(self, articles):
            return None

        def run(self, work, write=False):
            return None

        def close(self):
            closed.append(True)
            raise RuntimeError("close-only failure")

    monkeypatch.setattr(model_arms, "KnowledgeGraph", CloseOnlyFailingGraph)
    monkeypatch.setenv("NEO4J_URI", "bolt://synthetic.invalid")
    monkeypatch.setenv("ECG_BENCH_GRAPH_WRITE", "1")
    before = os.environ.get("ECG_GRAPH_SCOPE")

    with pytest.raises(RuntimeError, match="close-only failure"):
        fixture.runner.run_four_arm_v3(case_ids=["S01"], graph_backend="neo4j")

    assert closed == [True]
    assert os.environ.get("ECG_GRAPH_SCOPE") == before


# --- #29 residual regressions: cleanup/close masking, primary errors, counts ---


def _install_neo4j_cleanup_and_close_failing_graph(monkeypatch, *, close_fails=True):
    from app.graph import GraphUnavailable
    from benchmarks import model_arms

    closed = []

    class CleanupFailingGraph:
        def sync(self, articles):
            return None

        def run(self, work, write=False):
            raise GraphUnavailable("simulated cleanup failure")

        def close(self):
            closed.append(True)
            if close_fails:
                raise RuntimeError("simulated close failure")

    monkeypatch.setattr(model_arms, "KnowledgeGraph", CleanupFailingGraph)
    monkeypatch.setenv("NEO4J_URI", "bolt://synthetic.invalid")
    monkeypatch.setenv("ECG_BENCH_GRAPH_WRITE", "1")
    return closed


def _install_masking_graph_context(monkeypatch):
    from contextlib import contextmanager

    from app.graph import GraphUnavailable
    from benchmarks import model_arms

    @contextmanager
    def masking_graph(articles, scope):
        try:
            yield object()
        except BaseException:
            raise GraphUnavailable("cleanup failure masked primary")

    monkeypatch.setattr(model_arms, "isolated_graph", masking_graph)
    monkeypatch.setenv("NEO4J_URI", "bolt://synthetic.invalid")
    monkeypatch.setenv("ECG_BENCH_GRAPH_WRITE", "1")


def _inject_constraint_failure(monkeypatch, fixture, failure, arm):
    if failure == "calls":
        monkeypatch.setattr(fixture.runner, "_api_calls", lambda trace: 1)
        return f"paid retrieval API call observed for S01 {arm}: 1"
    if failure == "over_budget":
        def answer(question, recall):
            return {
                "status": "insufficient",
                "claims": [],
                "citations": [],
                "trace": {
                    "retrieved_by": {"fusion": ["x1", "x2", "x3", "x4", "x5"]},
                    "evidence_filter": {},
                },
            }

        monkeypatch.setattr(fixture.workflow, "answer", answer)
        return f"{arm} S01 returned more than budget candidates"
    from benchmarks import retrieval

    def boom(*args, **kwargs):
        raise ValueError("synthetic scoring failure")

    monkeypatch.setattr(retrieval, "score", boom)
    return f"scoring failed for S01 {arm}: ValueError: synthetic scoring failure"


@pytest.mark.parametrize("arm", ["bm25", "graph", "sag2", "sag2_lookup"])
@pytest.mark.parametrize("failure", ["calls", "over_budget", "score"])
def test_neo4j_cleanup_and_close_failures_preserve_constraint_primary_error(
    monkeypatch, tmp_path, arm, failure
):
    fixture = _public_runner_fixture(monkeypatch, tmp_path)
    closed = _install_neo4j_cleanup_and_close_failing_graph(monkeypatch)
    expected = _inject_constraint_failure(monkeypatch, fixture, failure, arm)
    before = os.environ.get("ECG_GRAPH_SCOPE")

    with pytest.raises(RuntimeError) as exc_info:
        fixture.runner.run_four_arm_v3(
            case_ids=["S01"], arms=[arm], graph_backend="neo4j"
        )

    assert str(exc_info.value) == expected
    notes = getattr(exc_info.value, "__notes__", [])
    if arm == "graph":
        assert closed == [True]
        assert any("simulated cleanup failure" in note for note in notes)
        assert any("simulated close failure" in note for note in notes)
    else:
        assert closed == []
        assert notes == []
    assert os.environ.get("ECG_GRAPH_SCOPE") == before


@pytest.mark.parametrize("backend", ["snapshot", "neo4j"])
@pytest.mark.parametrize("arm", ["bm25", "graph", "sag2", "sag2_lookup"])
@pytest.mark.parametrize("failure", ["calls", "over_budget", "score"])
def test_constraint_failure_cli_nonzero_and_no_receipt_for_both_backends(
    monkeypatch, tmp_path, backend, arm, failure
):
    fixture = _public_runner_fixture(monkeypatch, tmp_path)
    if backend == "neo4j":
        _install_neo4j_cleanup_and_close_failing_graph(monkeypatch)
    expected = _inject_constraint_failure(monkeypatch, fixture, failure, arm)
    output = tmp_path / f"receipt-{backend}-{arm}-{failure}.json"

    with pytest.raises(RuntimeError) as exc_info:
        fixture.runner.main(
            [
                "--source-db", str(fixture.source_db),
                "--case-id", "S01",
                "--arm", arm,
                "--graph-backend", backend,
                "--budget", "4",
                "--output", str(output),
            ]
        )

    assert str(exc_info.value) == expected
    assert not output.exists()


@pytest.mark.parametrize("failure", ["calls", "over_budget", "score"])
def test_runner_rethrows_primary_error_masked_by_context_exit(
    monkeypatch, tmp_path, failure
):
    fixture = _public_runner_fixture(monkeypatch, tmp_path)
    _install_masking_graph_context(monkeypatch)
    expected = _inject_constraint_failure(monkeypatch, fixture, failure, "graph")
    before = os.environ.get("ECG_GRAPH_SCOPE")

    with pytest.raises(RuntimeError) as exc_info:
        fixture.runner.run_four_arm_v3(
            case_ids=["S01"], arms=["graph"], graph_backend="neo4j"
        )

    assert str(exc_info.value) == expected
    notes = getattr(exc_info.value, "__notes__", [])
    assert any(
        "GraphUnavailable" in note and "cleanup failure masked primary" in note
        for note in notes
    )
    assert os.environ.get("ECG_GRAPH_SCOPE") == before


@pytest.mark.parametrize("failure", ["calls", "over_budget", "score"])
def test_runner_cli_nonzero_when_context_exit_masks_primary_error(
    monkeypatch, tmp_path, failure
):
    fixture = _public_runner_fixture(monkeypatch, tmp_path)
    _install_masking_graph_context(monkeypatch)
    expected = _inject_constraint_failure(monkeypatch, fixture, failure, "graph")
    output = tmp_path / f"masked-receipt-{failure}.json"

    with pytest.raises(RuntimeError) as exc_info:
        fixture.runner.main(
            [
                "--source-db", str(fixture.source_db),
                "--case-id", "S01",
                "--arm", "graph",
                "--graph-backend", "neo4j",
                "--budget", "4",
                "--output", str(output),
            ]
        )

    assert str(exc_info.value) == expected
    assert not output.exists()


def test_runner_masking_context_with_explicit_graph_unavailable_keeps_original_reason(
    monkeypatch, tmp_path
):
    from app.graph import GraphUnavailable

    fixture = _public_runner_fixture(monkeypatch, tmp_path)
    _install_masking_graph_context(monkeypatch)

    def unavailable_answer(question, recall):
        if recall.graph is not None:
            raise GraphUnavailable("primary graph unavailable mid-run")
        return {
            "status": "insufficient",
            "claims": [],
            "citations": [],
            "trace": {"retrieved_by": {"fusion": []}, "evidence_filter": {}},
        }

    monkeypatch.setattr(fixture.workflow, "answer", unavailable_answer)

    report = fixture.runner.run_four_arm_v3(
        case_ids=["S01"], graph_backend="neo4j"
    )

    assert report["status"] == "partial"
    assert report["missing_arms"] == ["graph"]
    assert report["environment"]["graph"]["status"] == "unverified"
    assert "primary graph unavailable mid-run" in report["environment"]["graph"]["reason"]
    assert "graph" not in report["records"]


def test_snapshot_explicit_graph_unavailable_stays_unverified(monkeypatch, tmp_path):
    from app.graph import GraphUnavailable

    fixture = _public_runner_fixture(monkeypatch, tmp_path)

    def unavailable_answer(question, recall):
        if recall.graph is not None:
            raise GraphUnavailable("explicit snapshot graph unavailable")
        return {
            "status": "insufficient",
            "claims": [],
            "citations": [],
            "trace": {"retrieved_by": {"fusion": []}, "evidence_filter": {}},
        }

    monkeypatch.setattr(fixture.workflow, "answer", unavailable_answer)

    report = fixture.runner.run_four_arm_v3(
        case_ids=["S01"], graph_backend="snapshot"
    )

    assert report["status"] == "partial"
    assert report["missing_arms"] == ["graph"]
    assert report["environment"]["graph"]["status"] == "unverified"
    assert "explicit snapshot graph unavailable" in report["environment"]["graph"]["reason"]
    assert "graph" not in report["records"]
    assert report["runner"]["paid_api_calls"] == 0


@pytest.mark.parametrize("backend", ["snapshot", "neo4j"])
def test_gateway_attempts_nonzero_fails_run_and_writes_no_receipt(
    monkeypatch, tmp_path, backend
):
    fixture = _public_runner_fixture(monkeypatch, tmp_path)
    if backend == "neo4j":
        _install_fake_neo4j(monkeypatch)
    ticks = iter([0, 1])
    monkeypatch.setattr(fixture.runner, "_gateway_attempts", lambda: next(ticks))
    output = tmp_path / f"gateway-receipt-{backend}.json"

    with pytest.raises(RuntimeError, match="model gateway received 1 attempt"):
        fixture.runner.main(
            [
                "--source-db", str(fixture.source_db),
                "--case-id", "S01",
                "--graph-backend", backend,
                "--budget", "4",
                "--output", str(output),
            ]
        )

    assert not output.exists()


def test_isolated_graph_preserves_primary_when_cleanup_raises_base_exception(monkeypatch):
    from benchmarks import model_arms

    events = []

    class FakeGraph:
        def __init__(self):
            self.scope = None

        def sync(self, articles):
            events.append("sync")

        def run(self, work, write=False):
            events.append("cleanup")
            raise KeyboardInterrupt("cleanup interrupted")

        def close(self):
            events.append("close")
            raise RuntimeError("close failure")

    monkeypatch.setattr(model_arms, "KnowledgeGraph", FakeGraph)
    with pytest.raises(RuntimeError, match="primary evaluation failure") as exc_info:
        with model_arms.isolated_graph({}, "scope-base-cleanup"):
            raise RuntimeError("primary evaluation failure")

    assert events == ["sync", "cleanup", "close"]
    notes = exc_info.value.__notes__
    assert any("cleanup interrupted" in note for note in notes)
    assert any("close failure" in note for note in notes)


def test_production_vector_fusion_contributors(monkeypatch):
    from app import workflow, vector_index
    from app.models import Question
    from app.recall import Recall
    from benchmarks.retrieval import frozen, frozen_database

    class Graph:
        def retrieve(self, ids, articles, budget):
            return []

    with frozen_database() as (_, cards):
        q = Question(question=frozen()[0]["question"], decision="local", mode="fusion",
                     generator="extract", semantic=False, rerank=False,
                     save_history=False, candidate_limit=4)
        original = workflow.answer(q, Recall(Graph()))["trace"]["retrieved_by"]["bm25"]
        only = next(pid for pid in cards if pid not in original)
        hits = [only, original[0]]
        monkeypatch.setattr(vector_index, "search", lambda *args: (hits, {}))
        trace = workflow.answer(q.model_copy(update={"semantic": True}), Recall(Graph()))["trace"]
    fusion = trace["fusion"]
    assert fusion["contributors"][only] == ["vector"]
    assert fusion["contributors"][original[0]] == ["lexical", "vector"]
    assert trace["retrieved_by"]["vector"] == hits
    assert only in trace["final_candidates"]
    entry = next(e for e in trace["recall_ledger"]["entries"] if e["stage"] == "fusion")
    assert entry["sources"] == ["lexical", "vector", "graph"]
    assert entry["detail"]["inputs"] == fusion["inputs"]

    with frozen_database():
        monkeypatch.setattr(vector_index, "search", lambda *args: (
            [], {"status": "empty", "indexed": 0, "total": 0}
        ))
        trace = workflow.answer(q.model_copy(update={"semantic": True}), Recall(Graph()))["trace"]
    assert trace["fusion"]["vector"] == 0
    assert trace["fusion"]["inputs"]["vector"] == []
    entries = {e["stage"]: e for e in trace["recall_ledger"]["entries"]}
    assert entries["vector"]["detail"]["status"] == "empty"
    assert entries["fusion"]["sources"] == ["lexical", "vector", "graph"]
