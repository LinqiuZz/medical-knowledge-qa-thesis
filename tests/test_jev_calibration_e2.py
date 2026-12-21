"""Tests for the isolated E2.1-R2 calibration v2 converter (issues #10/#38).

All fixtures are synthetic.  Execution is asserted to run without any gold
loader being called; scoring receives gold only in the isolated scoring step.
"""

from __future__ import annotations

import json
from copy import deepcopy
from pathlib import Path

import pytest

from benchmarks import jev_calibration as cal
from benchmarks import jev_calibration_e2 as e2

ROOT = Path(__file__).resolve().parents[1]


def ch(choice, confidence=0.95):
    return {"type": "choice", "choice": choice, "confidence": confidence}


def one_unit_row():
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


def one_unit_gold(**overrides):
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


def reference_row():
    first, second = "甲的作用是什么", "前者的禁忌是什么"
    return {
        "id": "T-ref",
        "question": f"{first}；{second}",
        "local": [
            {
                "text": first,
                "text_hash": e2.digest(first),
                "mentions": [[0, 1, "E1", "target"]],
                "targets": ["E1"],
                "ambiguous": False,
                "antecedent": None,
            },
            {
                "text": second,
                "text_hash": e2.digest(second),
                "mentions": [[0, 2, "E1", "context"]],
                "targets": ["E1"],
                "ambiguous": False,
                "antecedent": None,
            },
        ],
        "arms": {
            "A": {
                "units": [
                    {
                        "planned": ["E1"],
                        "antecedent": None,
                        "candidate": [],
                        "direct": ["p:1"],
                        "targets": ["E1"],
                    },
                    {
                        "planned": ["E1"],
                        "antecedent": 0,
                        "candidate": [],
                        "direct": [],
                        "targets": ["E1"],
                    },
                ]
            },
            "B": {
                "units": [
                    {"targets": ["E1"], "antecedent": None},
                    {"targets": ["E1"], "antecedent": 0},
                ]
            },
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
                    },
                    {
                        "index": 1,
                        "roles": [{"index": 0, "role": "context", "confidence": 0.75}],
                        "disposition": "resolve",
                        "confidence": 0.90,
                        "antecedent": 0,
                        "antecedent_confidence": 0.77,
                    },
                ]
            },
        },
    }


def reference_gold():
    first, second = "甲的作用是什么", "前者的禁忌是什么"
    return {
        "id": "T-ref",
        "group": "reference",
        "status": "answered",
        "units": [
            {
                "text": first,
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
            },
            {
                "text": second,
                "mentions": [
                    {
                        "start": 0,
                        "end": 2,
                        "surface": "前者",
                        "entity": "E1",
                        "role": "context",
                    }
                ],
                "antecedent": 0,
                "targets": ["E1"],
                "direct_options": [["答案" * 4]],
            },
        ],
    }


def test_build_replay_input_uses_runtime_fields_only():
    row = one_unit_row()
    built = e2.build_replay_input(row)
    assert built["status"] == "ready"
    sample = built["input"]
    assert "gold" not in sample
    assert sample["units"][0]["targets"] == ["E1"]
    assert sample["units"][0]["query"] == "甲的作用是什么"
    assert sample["units"][0]["direct_evidence"] is True
    assert sample["units"][0]["candidates"] == ["p:1", "p:2"]
    assert sample["receipt"]["model"] == cal.MODEL
    assert sample["receipt"]["answers"]["role0_0"]["choice"] == "target"
    assert sample["receipt"]["answers"]["unit0"]["choice"] == "resolve"
    assert "ref0" not in sample["receipt"]["answers"]
    assert sample["actual_targets"] == [["E1"]]
    assert built["candidate_order"] == [["p:1", "p:2"]]
    assert built["model_request"]["units"][0]["text"] == "甲的作用是什么"


def test_reference_derives_has_reference_from_runtime_sentence():
    row = reference_row()
    built = e2.build_replay_input(row)
    assert built["status"] == "ready"
    units = built["input"]["units"]
    assert units[0]["has_reference"] is False
    assert units[1]["has_reference"] is True
    assert units[1]["reference_cue"] is True
    assert units[1]["antecedent"] == 0
    assert built["input"]["receipt"]["answers"]["ref1"] == {
        "type": "choice",
        "choice": "unit0",
        "confidence": 0.77,
    }


def test_reference_none_confidence_is_not_reconstructed():
    row = reference_row()
    row["planning"]["proposal"]["units"][1]["antecedent"] = None
    row["planning"]["proposal"]["units"][1]["antecedent_confidence"] = None
    built = e2.build_replay_input(row)
    assert built["status"] == "not_replayable"
    assert built["reason"] == "unsupported_receipt"


def test_gold_changes_do_not_change_planning_request_or_candidate_order():
    row = one_unit_row()
    execution = e2.execute_replay_only([row])
    record = execution["records"][0]
    assert record["status"] == "executable"
    g1 = one_unit_gold()
    g2 = one_unit_gold(
        status="clarify",
        unit={
            "targets": [],
            "direct_options": [],
            "roles": "changed",
            "mentions": [
                {
                    "start": 0,
                    "end": 1,
                    "surface": "甲",
                    "entity": "E1",
                    "role": "context",
                }
            ],
        },
    )
    g3 = one_unit_gold(unit={"targets": ["E2"]})
    execution_again = e2.execute_replay_only([row])
    record_again = execution_again["records"][0]
    for field in (
        "planning_digest",
        "model_request_digest",
        "candidate_digest",
        "candidate_order",
        "model_request",
        "receipt_digest",
    ):
        assert record[field] == record_again[field]

    s1 = e2.score_replay_isolated(execution, [g1])
    s3 = e2.score_replay_isolated(execution, [g3])
    # target mismatch in gold changes the score while execution digests remain.
    assert s1["e2_score_compatible"]["baseline"]["stages"]["validated"]["targets"] == 1
    assert s3["e2_score_compatible"]["baseline"]["stages"]["validated"]["targets"] == 0
    assert s1["replay_isolation"]["planning_digest_stable_under_gold_changes"] is True
    assert s1["replayability"]["replayable"] == 1

    # Status and direct_options replacement changes the scoring denominator
    # (or direct-option field) but never the planning digest.
    s2 = e2.score_replay_isolated(execution, [g2])
    assert s2["e2_score_compatible"]["baseline"]["denominator"] == 0
    assert s1["e2_score_compatible"]["baseline"]["denominator"] == 1
    assert record["planning_digest"] == execution_again["records"][0]["planning_digest"]


@pytest.mark.parametrize(
    "mutate, expected_missing, expected_reason",
    [
        (lambda r: r.pop("question"), "question", "missing_runtime_fields"),
        (
            lambda r: r["local"][0].pop("text"),
            "local[0].text",
            "missing_runtime_fields",
        ),
        (
            lambda r: r["local"][0].__setitem__("text_hash", "0" * 64),
            "",
            "text_hash_mismatch",
        ),
        (
            lambda r: r["arms"]["A"]["units"][0].pop("candidate"),
            "arms.A.units[0].candidate",
            "missing_runtime_fields",
        ),
        (
            lambda r: r["arms"]["A"]["units"][0].pop("direct"),
            "arms.A.units[0].direct",
            "missing_runtime_fields",
        ),
        (
            lambda r: r.pop("planning"),
            "planning",
            "missing_runtime_fields",
        ),
        (
            lambda r: r["local"][0]["mentions"][0].__setitem__(2, 1),
            "",
            "invalid_structure",
        ),
    ],
)
def test_missing_or_malformed_runtime_fields_are_not_replayable(
    mutate, expected_missing, expected_reason
):
    row = one_unit_row()
    mutate(row)
    built = e2.build_replay_input(row)
    assert built["status"] == "not_replayable"
    assert built["reason"] == expected_reason
    if expected_missing:
        assert expected_missing in built["missing"]
    execution = e2.execute_replay_only([row])
    assert execution["records"][0]["status"] == "not_replayable"
    assert execution["gold_accessed"] is False
    summary = e2.score_replay_isolated(execution, [one_unit_gold()])
    assert summary["replayability"]["replayable"] == 0
    assert summary["replayability"]["not_replayable"] == 1
    assert summary["selection"]["not_replayable_records"] == 1
    assert summary["baseline_evaluate"]["denominator"] == 0


def test_no_gold_execution_path_runs_independently(monkeypatch, tmp_path):
    def forbidden(*args, **kwargs):
        raise AssertionError("load_gold must not be called during execution")

    monkeypatch.setattr(e2, "load_gold", forbidden)
    rows = [one_unit_row(), reference_row()]
    execution = e2.execute_replay_only(rows)
    assert execution["gold_accessed"] is False
    assert execution["network_calls"] == 0
    assert [r["status"] for r in execution["records"]] == [
        "executable",
        "executable",
    ]
    runs = execution["records"][0]["runs"]
    assert set(runs) == {"baseline", "candidate"}
    assert runs["baseline"]["stages"]["proposal"]["available"] is True

    # The scoring side consumes the frozen execution and gold separately.
    golds = [one_unit_gold(), reference_gold()]
    summary = e2.score_replay_isolated(execution, golds)
    assert summary["schema"] == "jev-calibration-e2/v2"
    assert summary["replayability"]["replayable"] == 2
    assert summary["candidate_actual_measured"] is False

    # --execute-only writes the gold-free execution payload without touching gold.
    rescue = tmp_path / "rescue.jsonl"
    rescue.write_text(
        "\n".join(json.dumps(r, ensure_ascii=False) for r in rows) + "\n",
        encoding="utf-8",
    )
    out = tmp_path / "execution.json"
    assert (
        e2.main(
            [
                "--rescue",
                str(rescue),
                "--execute-only",
                "--out",
                str(out),
                "--gold",
                str(tmp_path / "missing.enc"),
                "--gold-key",
                str(tmp_path / "missing.key"),
            ]
        )
        == 0
    )
    payload = json.loads(out.read_text(encoding="utf-8"))
    assert payload["gold_accessed"] is False
    assert len(payload["records"]) == 2


def test_synthetic_end_to_end_cli_isolates_scoring(tmp_path):
    rows = [one_unit_row(), reference_row()]
    golds = [one_unit_gold(), reference_gold()]
    rescue = tmp_path / "rescue.jsonl"
    rescue.write_text(
        "\n".join(json.dumps(r, ensure_ascii=False) for r in rows) + "\n",
        encoding="utf-8",
    )
    gold_json = tmp_path / "synthetic_gold.json"
    gold_json.write_text(
        json.dumps(golds, ensure_ascii=False), encoding="utf-8"
    )
    out_dir = tmp_path / "out"
    rc = e2.main(
        [
            "--rescue",
            str(rescue),
            "--gold-json",
            str(gold_json),
            "--audit",
            str(tmp_path / "missing_audit.json"),
            "--out",
            str(out_dir),
        ]
    )
    assert rc == 0
    summary = json.loads((out_dir / "summary.json").read_text(encoding="utf-8"))
    assert summary["schema"] == "jev-calibration-e2/v2"
    assert summary["evidence_class"] == "development_post_hoc"
    assert summary["is_holdout"] is False
    assert summary["selection"]["extrapolation_allowed"] is False
    assert summary["selection"]["non_extrapolatable"] is True
    assert summary["selection"]["subset"] == "A_failure_error_subset"
    assert summary["default_policy"] == "baseline-0.80"
    assert summary["default_changed"] is False
    assert summary["switch_gate"]["recommend_switch"] is False
    assert "no_independent_holdout" in summary["switch_gate"]["blocked_by"]
    assert summary["switch_gate"]["default_changed"] is False
    assert summary["replayability"]["replayable"] == 2
    assert summary["replay_isolation"]["execute_phase_gold_accessed"] is False
    assert summary["replay_isolation"]["scoring_phase_received_gold"] is True
    report = (out_dir / "report.md").read_text(encoding="utf-8")
    assert "development / post-hoc" in report
    assert "不是独立留出" in report
    assert "禁止外推全量净收益" in report
    assert "default_changed=False" in report


def test_score_worker_stdin_protocol_and_clean_env(monkeypatch):
    monkeypatch.setenv("JEV_API_KEY", "should-not-leak")
    monkeypatch.setenv("OPENAI_API_KEY", "should-not-leak")
    env = e2._clean_env()
    assert "JEV_API_KEY" not in env
    assert "OPENAI_API_KEY" not in env
    assert env["PYTHONUTF8"] == "1"
    execution = e2.execute_replay_only([one_unit_row()])
    summary = e2.score_in_subprocess(
        {"execution": execution, "gold_cases": [one_unit_gold()]}
    )
    assert summary["schema"] == "jev-calibration-e2/v2"
    assert summary["replayability"]["replayable"] == 1
    assert summary["switch_gate"]["recommend_switch"] is False


def test_e2_score_compatible_matches_baseline_and_requires_alignment():
    row = one_unit_row()
    built = e2.build_replay_input(row)
    execution = e2.execute_replay_only([row])
    run = execution["records"][0]["runs"]["baseline"]
    gold = one_unit_gold()
    sample = built["input"]
    aligned = e2.alignment_from_inputs(execution["records"], [gold])
    assert aligned["T-one"] is True
    out = e2.e2_score_compatible([sample], [run], aligned, [gold])
    assert out["denominator"] == 1
    assert out["aligned_answered"] == 1
    assert out["stages"]["validated"]["targets"] == 1
    assert out["stages"]["validated"]["roles"] == 1

    dropped = e2.e2_score_compatible([sample], [run], {"T-one": False}, [gold])
    assert dropped["denominator"] == 1
    assert dropped["aligned_answered"] == 0
    assert dropped["stages"]["validated"]["targets"] == 0


def test_e2_score_compatible_excludes_clarify_from_official_denominator():
    row = one_unit_row()
    built = e2.build_replay_input(row)
    execution = e2.execute_replay_only([row])
    run = execution["records"][0]["runs"]["baseline"]
    gold = one_unit_gold(status="clarify", unit={"targets": []})
    aligned = e2.alignment_from_inputs(execution["records"], [gold])
    out = e2.e2_score_compatible([built["input"]], [run], aligned, [gold])
    assert out["denominator"] == 0
    assert out["stages"]["proposal"]["targets"] == 0


def test_audit_consistent_flags_count_mismatch():
    row = one_unit_row()
    execution = e2.execute_replay_only([row])
    run = execution["records"][0]["runs"]["baseline"]
    gold = one_unit_gold()
    sample = execution["records"][0]["input"]
    compat = e2.e2_score_compatible(
        [sample], [run], {"T-one": True}, [gold]
    )
    audit = {
        "rescue": {
            "B": {
                "n": 1,
                "raw_targets": 1,
                "raw_roles": 1,
                "validated_targets": 1,
                "validated_roles": 1,
                "actual_targets": 1,
                "actual_roles": 1,
            }
        }
    }
    assert e2.audit_consistent(compat, audit)["all_match"] is True
    audit["rescue"]["B"]["validated_targets"] = 0
    assert e2.audit_consistent(compat, audit)["all_match"] is False


def test_path_guard_refuses_historical_results(tmp_path):
    historical = tmp_path / "benchmarks" / "results" / "jev-calibration-20261218" / "summary.json"
    with pytest.raises(e2.PathGuardError):
        e2.guard_output_path(historical, root=tmp_path)
    with pytest.raises(e2.PathGuardError):
        e2.guard_output_path(
            tmp_path / "benchmarks" / "results" / "atlas" / "report.md", root=tmp_path
        )
    with pytest.raises(e2.PathGuardError):
        e2.guard_output_path(
            tmp_path / "benchmarks" / "results" / "jev-calibration-v2-20261218" / "other.json",
            root=tmp_path,
        )
    allowed = e2.guard_output_path(
        tmp_path / "benchmarks" / "results" / "jev-calibration-v2-20261218" / "summary.json",
        root=tmp_path,
    )
    assert allowed.name == "summary.json"
    with pytest.raises(e2.PathGuardError):
        e2.guard_output_path(ROOT / "benchmarks/results/jev-calibration-20261218/summary.json")


@pytest.mark.skipif(
    not (
        (ROOT / e2.DEFAULT_RESCUE).exists()
        and (ROOT / e2.DEFAULT_GOLD).exists()
        and (ROOT / e2.DEFAULT_KEY).exists()
    ),
    reason="local E2.1-R2 runtime artefacts are not available",
)
def test_real_development_set_reproduces_audit_aggregate_without_text():
    summary = e2.run_experiment(
        ROOT / e2.DEFAULT_RESCUE,
        ROOT / e2.DEFAULT_GOLD,
        ROOT / e2.DEFAULT_KEY,
        ROOT / e2.DEFAULT_AUDIT,
    )
    assert summary["schema"] == "jev-calibration-e2/v2"
    assert summary["evidence_class"] == "development_post_hoc"
    assert summary["is_holdout"] is False
    assert summary["default_changed"] is False
    assert summary["selection"]["extrapolation_allowed"] is False
    assert summary["replayability"]["records"] == 74