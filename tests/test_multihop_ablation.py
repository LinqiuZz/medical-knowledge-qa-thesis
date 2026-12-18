"""Synthetic tests for the offline per-hop ledger and four-arm ablation report."""

import json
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

    assert report["arms"]["graph"]["candidate_recall"] == 1.0
    assert report["arms"]["graph"]["strict_pass"] == 1.0
    assert report["arms"]["sag2"]["strict_pass"] == 0.5
    assert report["arms"]["sag2_lookup"]["strict_pass"] == 1.0
    assert report["arms"]["sag2_lookup"]["p95_ms"] == 50.0
    assert "25/25" in report["historical_reference"]["text"]
    text = ab.render_report(report)
    assert "未重跑" in text and "25/25" in text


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


def test_runtime_and_evaluator_share_one_ledger_implementation():
    from app import recall_ledger

    assert ab.LEDGER_STAGES is recall_ledger.LEDGER_STAGES
    assert ab.build_recall_ledger is recall_ledger.build_recall_ledger
    assert ab.audit_multihop is recall_ledger.audit_multihop
    assert ab.build_hop_ledger is recall_ledger.build_hop_ledger
