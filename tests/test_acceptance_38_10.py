"""Independent local acceptance checks for issues #38 and #10.

本地候选补丁，非原 PR 代码，原 PR 未复验。These tests verify the issue
checklists against the local candidate implementation using only public
repository data and synthetic fixtures; private E2 raw materials and an
independent holdout set are intentionally marked unverified rather than
fabricated.
"""

from __future__ import annotations

import ast
import json
import socket
from copy import deepcopy
from pathlib import Path

import pytest

from benchmarks import eval_integrity as ei
from benchmarks import jev_calibration as cal
from benchmarks import jev_calibration_e2 as e2

ROOT = Path(__file__).resolve().parents[1]
FIXTURE = ROOT / "benchmarks" / "fixtures" / "jev_calibration" / "synthetic_samples.json"


def ch(choice, confidence=0.95):
    return {"type": "choice", "choice": choice, "confidence": confidence}


def _e2_row():
    text = "甲的作用是什么"
    return {
        "id": "T-one",
        "question": text,
        "local": [
            {
                "text": text,
                "text_hash": e2.digest(text),
                "mentions": [[0, 1, "E1", "target"]],
                "targets": ["E1"],
                "ambiguous": False,
                "antecedent": None,
            }
        ],
        "arms": {
            "A": {
                "units": [
                    {
                        "planned": ["E1"],
                        "antecedent": None,
                        "candidate": ["p:1", "p:2"],
                        "direct": ["p:2"],
                        "targets": ["E1"],
                    }
                ]
            },
            "B": {"units": [{"targets": ["E1"], "antecedent": None}]},
        },
        "planning": {
            "status": "accepted",
            "proposal": {
                "units": [
                    {
                        "index": 0,
                        "roles": [{"index": 0, "role": "target", "confidence": 0.95}],
                        "disposition": "resolve",
                        "confidence": 0.95,
                        "antecedent": None,
                        "antecedent_confidence": None,
                    }
                ]
            },
        },
    }


def _e2_gold(**overrides):
    text = "甲的作用是什么"
    gold = {
        "id": "T-one",
        "group": "background",
        "status": "answered",
        "units": [
            {
                "text": text,
                "mentions": [
                    {
                        "start": 0,
                        "end": 1,
                        "surface": "甲",
                        "entity": "E1",
                        "role": "target",
                    }
                ],
                "antecedent": None,
                "targets": ["E1"],
                "direct_options": [["答案" * 4]],
            }
        ],
    }
    for key, value in overrides.items():
        if key == "unit":
            gold["units"][0].update(value)
        else:
            gold[key] = value
    return gold


def _fixture_samples():
    return json.loads(FIXTURE.read_text("utf-8"))["samples"]


# ---------------------------------------------------------------------------
# Issue #38 independent acceptance
# ---------------------------------------------------------------------------


def test_issue_38_audit_artifacts_cover_four_tasks_and_five_dimensions():
    audit = json.loads(
        (ROOT / "benchmarks" / "results" / "eval-integrity-20261218" / "audit.json").read_text(
            "utf-8"
        )
    )
    manifest = json.loads(
        (ROOT / "benchmarks" / "manifests" / "eval_manifests.json").read_text("utf-8")
    )
    report = (
        ROOT / "benchmarks" / "results" / "eval-integrity-20261218" / "report.md"
    ).read_text("utf-8")
    assert audit["schema"] == "eval-integrity/v1"
    assert audit["script_version"] == "eval-integrity/v1.0.0"
    assert audit["script_sha256"] == ei.sha256_file(
        ROOT / "benchmarks" / "eval_integrity.py"
    )
    assert audit["near_duplicate_threshold"] == 0.80
    assert audit["pre_registered_dimensions"] == list(ei.DIMENSIONS)
    assert set(audit["tasks"]) == {
        "router",
        "passage_scoring",
        "jev_calibration",
        "lora_qa",
    }
    for task_name in ("router", "passage_scoring", "lora_qa"):
        task = audit["tasks"][task_name]
        assert "kb_retrievable" in task["inventory"]
        assert "training" in task["inventory"]
        assert task["inventory"]["kb_retrievable"]["passages"] > 0
        for block in task["eval_sets"].values():
            overlap = block["overlap"]
            for dim in ei.DIMENSIONS:
                assert overlap[dim]["denominator"] > 0
                assert "denominator_basis" in overlap[dim]
    jev = audit["tasks"]["jev_calibration"]
    assert jev["status"] == "unverified_missing_raw_artifacts"
    for dim in ei.DIMENSIONS:
        assert jev["eval_sets"]["jev-calibration-20261218"]["overlap"]["dimensions"][dim][
            "status"
        ] == "unverified"
    assert manifest["grouped_holdout"]["status"] == "pending_new_untouched_collection"
    assert manifest["grouped_holdout"]["pre_registered"] is True
    assert len(manifest["grouped_holdout"]["gates"]) == 5
    assert audit["script_version"] in report
    assert audit["script_sha256"] in report
    assert "python -m benchmarks.eval_integrity" in report
    assert "development_regression" in report
    assert all(
        row["can_claim_independence"] is False
        for row in audit["historical_results_scope"]
    )


def test_issue_38_replay_input_source_does_not_reference_gold_fields():
    tree = ast.parse((ROOT / "benchmarks" / "jev_calibration_e2.py").read_text("utf-8"))
    functions = {
        node.name: node for node in tree.body if isinstance(node, ast.FunctionDef)
    }
    build = functions["build_replay_input"]
    assert [arg.arg for arg in build.args.args] == ["row"]
    body = build.body[1:] if build.body and isinstance(build.body[0], ast.Expr) else build.body
    names = set()
    consts = set()
    for stmt in body:
        for node in ast.walk(stmt):
            if isinstance(node, ast.Name):
                names.add(node.id)
            elif isinstance(node, ast.Constant) and isinstance(node.value, str):
                consts.add(node.value)
    assert "gold" not in names
    assert "gold_unit" not in consts
    assert "direct_options" not in consts
    execute = functions["execute_replay_only"]
    assert not any(
        "gold" in arg.arg.lower() for arg in execute.args.args + execute.args.kwonlyargs
    )


def test_issue_38_gold_status_targets_direct_options_and_split_invariance():
    row = _e2_row()
    execution = e2.execute_replay_only([row])
    record = execution["records"][0]
    assert record["status"] == "executable"
    execution_snapshot = json.dumps(execution, sort_keys=True, ensure_ascii=False)

    gold_base = _e2_gold()
    gold_status_targets = _e2_gold(
        status="clarify",
        unit={"targets": [], "direct_options": []},
    )
    gold_direct = _e2_gold(unit={"direct_options": [["其他答案" * 4]]})
    gold_split = {
        "id": "T-one",
        "group": "background",
        "status": "answered",
        "units": [
            {
                "text": "甲的作用",
                "mentions": [],
                "antecedent": None,
                "targets": ["E1"],
                "direct_options": [["a"]],
            },
            {
                "text": "是什么",
                "mentions": [],
                "antecedent": None,
                "targets": ["E1"],
                "direct_options": [["a"]],
            },
        ],
    }
    scores = {}
    for name, gold in (
        ("base", gold_base),
        ("status_targets", gold_status_targets),
        ("direct", gold_direct),
        ("split", gold_split),
    ):
        scores[name] = e2.score_replay_isolated(execution, [gold])
        assert json.dumps(execution, sort_keys=True, ensure_ascii=False) == execution_snapshot
        assert scores[name]["replay_isolation"]["planning_digest_stable_under_gold_changes"] is True
        assert scores[name]["replayability"]["replayable"] == 1
        assert scores[name]["default_policy"] == "baseline-0.80"
        assert scores[name]["default_changed"] is False

    assert record["planning_digest"] == e2.execute_replay_only([row])["records"][0][
        "planning_digest"
    ]
    assert record["model_request_digest"] == e2.execute_replay_only([row])["records"][0][
        "model_request_digest"
    ]
    assert record["candidate_order"] == [["p:1", "p:2"]]
    assert (
        scores["base"]["e2_score_compatible"]["baseline"]["stages"]["validated"]["targets"]
        == 1
    )
    assert scores["status_targets"]["e2_score_compatible"]["baseline"]["denominator"] == 0
    assert (
        scores["split"]["e2_score_compatible"]["baseline"]["aligned_answered"] == 0
    )
    assert scores["direct"]["e2_score_compatible"]["baseline"]["stages"]["validated"]["targets"] == 1


def test_issue_38_gold_free_execution_and_not_replayable_records():
    row = _e2_row()
    bad = deepcopy(row)
    bad["id"] = "T-missing"
    bad["local"][0].pop("text")
    # Gold loader must never be touched by execution.
    import benchmarks.jev_calibration_e2 as module

    original = module.load_gold
    module.load_gold = lambda *a, **k: (_ for _ in ()).throw(
        AssertionError("gold loaded during execution")
    )
    try:
        execution = e2.execute_replay_only([row, bad])
    finally:
        module.load_gold = original
    assert execution["gold_accessed"] is False
    assert execution["records"][0]["status"] == "executable"
    assert execution["records"][1]["status"] == "not_replayable"
    assert "local[0].text" in execution["records"][1]["missing"]
    summary = e2.score_replay_isolated(execution, [_e2_gold()])
    assert summary["replayability"]["replayable"] == 1
    assert summary["replayability"]["not_replayable"] == 1
    assert summary["selection"]["extrapolation_allowed"] is False
    assert summary["selection"]["non_extrapolatable"] is True
    assert summary["switch_gate"]["recommend_switch"] is False
    assert "no_independent_holdout" in summary["switch_gate"]["blocked_by"]


def test_issue_38_output_guard_refuses_historical_results():
    with pytest.raises(ei.PathGuardError):
        ei.guard_output_path(
            ROOT / "benchmarks" / "results" / "jev-calibration-20261218" / "summary.json"
        )
    with pytest.raises(e2.PathGuardError):
        e2.guard_output_path(
            ROOT / "benchmarks" / "results" / "jev-calibration-20261218" / "summary.json"
        )
    allowed = ei.guard_output_path(
        Path("/tmp/eval-integrity-20261218/audit.json"), root=Path("/tmp")
    )
    assert allowed.name == "audit.json"


def test_issue_38_10_offline_no_socket_during_replay_and_scoring(monkeypatch):
    calls = []

    def deny(*args, **kwargs):
        calls.append((args, kwargs))
        raise AssertionError("network access attempted during offline replay")

    monkeypatch.setattr(socket, "socket", deny)
    monkeypatch.setattr(socket, "create_connection", deny)
    monkeypatch.setattr(socket, "getaddrinfo", deny)
    monkeypatch.setattr(socket, "socketpair", deny)

    execution = e2.execute_replay_only([_e2_row()])
    summary = e2.score_replay_isolated(execution, [_e2_gold()])
    assert claims_ok(summary)
    assert calls == []

    samples = _fixture_samples()
    candidate = cal.candidate_policy(role=0.60, clarify=0.60, antecedent=0.60)
    comparison = cal.compare(samples, candidate)
    assert comparison["receipt_reuse"]["network_calls"] == 0
    assert calls == []


def claims_ok(summary):
    return (
        summary["schema"] == "jev-calibration-e2/v2"
        and summary["evidence_class"] == "development_post_hoc"
        and summary["is_holdout"] is False
        and summary["default_changed"] is False
    )


# ---------------------------------------------------------------------------
# Issue #10 independent acceptance
# ---------------------------------------------------------------------------


def _single_sample():
    return {
        "id": "accept-single",
        "units": [
            {
                "mentions": [
                    {"start": 0, "end": 1, "entity_id": "SYN_A", "role": "target"}
                ],
                "targets": ["SYN_A"],
                "ambiguous": False,
                "has_reference": False,
                "direct_evidence": True,
            }
        ],
        "gold": {
            "units": [
                {
                    "roles": ["target"],
                    "clarify": False,
                    "antecedent": None,
                    "targets": ["SYN_A"],
                }
            ]
        },
        "receipt": {
            "model": cal.MODEL,
            "answers": {
                "role0_0": ch("target"),
                "unit0": ch("resolve"),
            },
        },
    }


def _reference_sample():
    return {
        "id": "accept-ref",
        "units": [
            {
                "mentions": [
                    {"start": 0, "end": 1, "entity_id": "SYN_A", "role": "target"}
                ],
                "targets": ["SYN_A"],
                "ambiguous": False,
                "has_reference": False,
                "direct_evidence": True,
            },
            {
                "mentions": [
                    {"start": 0, "end": 2, "entity_id": "SYN_B", "role": "context"}
                ],
                "targets": ["SYN_B"],
                "ambiguous": False,
                "has_reference": True,
                "direct_evidence": True,
            },
        ],
        "receipt": {
            "model": cal.MODEL,
            "answers": {
                "role0_0": ch("target"),
                "unit0": ch("resolve"),
                "role1_0": ch("context"),
                "unit1": ch("resolve"),
                "ref1": ch("unit0", 0.99),
            },
        },
    }


def test_issue_10_malformed_inputs_and_cross_unit_dependencies_fail_closed():
    for extra in ("unitX", "roleX_0", "refZ"):
        sample = _single_sample()
        sample["receipt"]["answers"][extra] = ch("resolve")
        run = cal.replay(sample)
        assert run["status"] == "fallback"
        assert run["reason"] == "invalid_structure"

    missing = _single_sample()
    missing["receipt"]["answers"].pop("unit0")
    assert cal.replay(missing)["reason"] == "missing_field"

    unknown = _single_sample()
    unknown["receipt"]["answers"]["unit0"]["choice"] = "maybe"
    assert cal.replay(unknown)["reason"] == "unknown_option"

    nonfinite = _single_sample()
    nonfinite["receipt"]["answers"]["role0_0"]["confidence"] = float("nan")
    assert cal.replay(nonfinite)["reason"] == "nonfinite_score"

    malformed = cal.replay(None, cal.BASELINE_POLICY)
    assert malformed["status"] == "fallback"
    assert malformed["reason"] == "invalid_structure"

    cycle = _reference_sample()
    cycle["receipt"]["answers"]["ref1"] = ch("unit1")
    assert cal.replay(cycle)["reason"] == "cyclic_reference"

    prior = _reference_sample()
    prior["units"][0]["direct_evidence"] = False
    prior_run = cal.replay(
        prior, cal.candidate_policy(role=0.0, clarify=0.0, antecedent=0.0)
    )
    assert prior_run["unit_results"][1]["reason"] == "missing_prior_evidence"

    excluded = _reference_sample()
    excluded["units"][0]["mentions"][0]["role"] = "excluded"
    excluded["units"][0]["targets"] = []
    excluded["receipt"]["answers"]["role0_0"] = ch("target")
    assert cal.replay(excluded)["reason"] == "excluded_removed"

    cross = _single_sample()
    cross["units"][0]["detected_mentions"] = [
        {"start": 0, "end": 1, "entity_id": "OTHER"}
    ]
    assert cal.replay(cross)["reason"] == "cross_position_entity"


def test_issue_10_three_stages_receipt_reuse_reliability_and_decision_sources(monkeypatch):
    samples = _fixture_samples()
    calls = {"decode": 0}
    original = cal.decode_receipt

    def counted(sample):
        calls["decode"] += 1
        return original(sample)

    monkeypatch.setattr(cal, "decode_receipt", counted)
    candidate = cal.candidate_policy(role=0.60, clarify=0.60, antecedent=0.60)
    comparison = cal.compare(samples, candidate)
    assert calls["decode"] == len(samples)
    assert comparison["receipt_reuse"]["shared_between_policies"] is True
    assert comparison["receipt_reuse"]["logical_calls"] == len(samples)
    assert comparison["receipt_reuse"]["network_calls"] == 0
    for arm in ("baseline", "candidate"):
        report = comparison[arm]
        assert set(report["stages"]) == {"proposal", "validated", "actual"}
        # One malformed fixture sample has no usable proposal stage, so the
        # proposal denominator is explicitly 3 while validated/actual are 4.
        assert report["stages"]["proposal"]["denominator"] == 3
        assert report["stages"]["proposal"]["available"] == 3
        assert report["stages"]["validated"]["denominator"] == len(samples)
        assert report["stages"]["actual"]["denominator"] == len(samples)
        assert set(report["by_kind"]) == set(cal.KINDS)
        for kind in cal.KINDS:
            assert len(report["bins"][kind]) == len(cal.BIN_EDGES) - 1
            assert "reliability" in report["by_kind"][kind]
            assert "fallback_reasons" in report["by_kind"][kind]
            assert "changed_targets" in report["by_kind"][kind]
        assert {
            "accepted_by_model",
            "low_confidence_fallback",
            "hard_rejected",
            "model_changed_choice",
            "local_override_units",
        } <= set(report["decision_sources"])
    assert comparison["paired"]["validated"]["denominator"] == len(samples)
    assert cal.BASELINE_POLICY.thresholds == {
        "role": 0.80,
        "clarify": 0.80,
        "antecedent": 0.80,
    }


def test_issue_10_switch_gate_blocks_and_default_never_changes():
    samples = _fixture_samples()
    candidate = cal.candidate_policy(role=0.60, clarify=0.60, antecedent=0.60)
    dev = cal.compare(
        samples,
        candidate,
        evidence_class="development_post_hoc",
        development_subset=True,
        source_cohort_size=96,
    )
    decision = cal.switch_decision(dev, holdout_validated=True)
    assert decision["recommend_switch"] is False
    assert decision["blocked"] is True
    assert "development_post_hoc_subset" in decision["blocked_by"]
    assert decision["default_policy"] == "baseline-0.80"
    assert decision["default_changed"] is False
    assert decision["extrapolation_allowed"] is False

    without_outcomes = [
        {key: value for key, value in sample.items() if key != "outcomes"}
        for sample in _fixture_samples()
    ]
    no_outcomes = cal.compare(without_outcomes, candidate)
    decision = cal.switch_decision(no_outcomes, holdout_validated=True)
    assert decision["recommend_switch"] is False
    assert decision["blocked"] is True
    assert "outcomes_incomplete" in decision["blocked_by"]
    assert decision["default_changed"] is False

    unsafe = deepcopy(samples)
    unsafe[0]["outcomes"]["candidate"]["safety_violation"] = 1
    decision = cal.switch_decision(
        cal.compare(unsafe, candidate), holdout_validated=True
    )
    assert decision["recommend_switch"] is False
    assert "safety_violation" in decision["blocked_by"]
    assert decision["default_changed"] is False

    bad_citation = deepcopy(samples)
    bad_citation[0]["outcomes"]["candidate"]["wrong_citation"] = 1
    decision = cal.switch_decision(
        cal.compare(bad_citation, candidate), holdout_validated=True
    )
    assert decision["recommend_switch"] is False
    assert "wrong_citation_increased" in decision["blocked_by"]
    assert decision["default_changed"] is False


def test_issue_10_synthetic_fixture_and_unverified_real_data_boundary():
    data = json.loads(FIXTURE.read_text("utf-8"))
    assert data["synthetic_only"] is True
    assert data["samples"]
    bad = cal.replay(data["samples"][-1], cal.BASELINE_POLICY)
    assert bad["status"] == "fallback"
    assert bad["reason"] == "invalid_structure"
    audit = json.loads(
        (ROOT / "benchmarks" / "results" / "eval-integrity-20261218" / "audit.json").read_text(
            "utf-8"
        )
    )
    jev = audit["tasks"]["jev_calibration"]
    assert jev["status"] == "unverified_missing_raw_artifacts"
    assert jev["inventory"]["training_or_tuning"]["raw_record_digest_available"] is False
    assert all(
        item["present"] is False
        for item in jev["inventory"]["missing_raw_materials"]
    )