"""Tests for the E2.1-R2 development calibration converter (issue #10).

Unit fixtures are synthetic.  The integration test uses the local runtime
artefacts only when they are present and never writes question or gold text.
"""

from __future__ import annotations

import json
from copy import deepcopy
from pathlib import Path

import pytest

from benchmarks import jev_calibration as cal
from benchmarks import jev_calibration_e2 as e2

ROOT = Path(__file__).resolve().parents[1]


def _gold_unit(text, entity="E1", role="target", targets=None):
    return {
        "text": text,
        "mentions": [
            {"start": 0, "end": 1, "surface": "占", "entity": entity, "role": role}
        ],
        "antecedent": None,
        "targets": list(targets) if targets is not None else [entity],
        "direct_options": [["答案" * 4]],
    }


def one_unit_case():
    text = "甲的作用是什么"
    gold = {
        "id": "T-one",
        "group": "background",
        "status": "answered",
        "units": [_gold_unit(text)],
    }
    row = {
        "id": "T-one",
        "local": [
            {
                "text_hash": e2.digest(text),
                "mentions": [[0, 1, "E1", "target"]],
                "targets": [],
                "ambiguous": False,
                "antecedent": None,
            }
        ],
        "arms": {
            "A": {"units": [{"planned": ["E1"], "antecedent": None}]},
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
    return row, gold


def reference_case():
    """Unit 1 needs the locally resolved antecedent; raw local is never enough."""

    first, second = "甲的作用是什么", "前者的禁忌是什么"
    gold = {
        "id": "T-ref",
        "group": "reference",
        "status": "answered",
        "units": [
            _gold_unit(first, targets=["E1"]),
            _gold_unit(second, targets=["E1"]),
        ],
    }
    gold["units"][1]["antecedent"] = 0
    row = {
        "id": "T-ref",
        "local": [
            {
                "text_hash": e2.digest(first),
                "mentions": [[0, 1, "E1", "target"]],
                "targets": [],
                "ambiguous": False,
                "antecedent": None,
            },
            {
                "text_hash": e2.digest(second),
                "mentions": [[0, 1, "E1", "target"]],
                "targets": [],
                "ambiguous": False,
                "antecedent": None,
            },
        ],
        "arms": {
            "A": {
                "units": [
                    {"planned": ["E1"], "antecedent": None},
                    {"planned": ["E1"], "antecedent": 0},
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
                        "roles": [{"index": 0, "role": "target", "confidence": 0.75}],
                        "disposition": "resolve",
                        "confidence": 0.90,
                        "antecedent": 0,
                        "antecedent_confidence": 0.77,
                    },
                ]
            },
        },
    }
    return row, gold


def clarify_case():
    text = "该问需要澄清吗"
    gold = {
        "id": "T-clarify",
        "group": "ambiguous",
        "status": "clarify",
        "units": [_gold_unit(text, targets=[])],
    }
    row, _ = one_unit_case()
    row["id"] = gold["id"]
    row["local"][0]["text_hash"] = e2.digest(text)
    row["local"][0]["targets"] = ["E1"]
    row["arms"]["A"]["units"][0]["planned"] = ["E1"]
    row["arms"]["B"]["units"][0]["targets"] = ["E1"]
    return row, gold


def test_build_sample_uses_arm_a_planned_targets_and_reconstructed_receipt():
    row, gold = one_unit_case()
    sample = e2.build_sample(row, gold)
    assert sample["id"] == "T-one"
    assert sample["units"][0]["targets"] == ["E1"]
    assert sample["units"][0]["antecedent"] is None
    assert sample["gold"]["units"][0]["targets"] == ["E1"]
    assert sample["receipt"]["model"] == cal.MODEL
    assert sample["receipt"]["answers"]["role0_0"]["choice"] == "target"
    assert sample["receipt"]["answers"]["unit0"]["choice"] == "resolve"
    assert "ref0" not in sample["receipt"]["answers"]
    assert sample["actual_targets"] == [["E1"]]


def test_reference_uses_arm_a_resolved_antecedent_and_ref_confidence():
    row, gold = reference_case()
    sample = e2.build_sample(row, gold)
    assert sample["units"][0]["has_reference"] is False
    assert sample["units"][1]["has_reference"] is True
    assert sample["units"][1]["reference_cue"] is True
    assert sample["units"][1]["antecedent"] == 0
    assert sample["units"][1]["targets"] == ["E1"]
    assert sample["receipt"]["answers"]["ref1"] == {
        "type": "choice",
        "choice": "unit0",
        "confidence": 0.77,
    }
    assert sample["gold"]["units"][1]["antecedent"] == 0
    assert "ref0" not in sample["receipt"]["answers"]


def test_reference_none_cannot_be_silently_reconstructed():
    row, gold = reference_case()
    row["planning"]["proposal"]["units"][1]["antecedent"] = None
    row["planning"]["proposal"]["units"][1]["antecedent_confidence"] = None
    with pytest.raises(e2.UnsupportedReceipt):
        e2.build_sample(row, gold)


def test_clarify_status_maps_to_every_unit_in_case():
    row, gold = clarify_case()
    sample = e2.build_sample(row, gold)
    assert sample["gold"]["units"][0]["clarify"] is True
    assert sample["gold"]["units"][0]["targets"] == []


def test_alignment_requires_text_hash_and_mention_triple():
    row, gold = one_unit_case()
    assert e2.alignment([row], [gold])["T-one"] is True
    bad = deepcopy(row)
    bad["local"][0]["mentions"][0][2] = "E2"
    assert e2.alignment([bad], [gold])["T-one"] is False
    bad2 = deepcopy(row)
    bad2["local"][0]["text_hash"] = "0" * 64
    assert e2.alignment([bad2], [gold])["T-one"] is False


def test_e2_score_compatible_matches_baseline_and_requires_alignment():
    row, gold = one_unit_case()
    sample = e2.build_sample(row, gold)
    run = cal.replay(sample, cal.BASELINE_POLICY)
    aligned = e2.alignment([row], [gold])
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
    row, gold = clarify_case()
    sample = e2.build_sample(row, gold)
    run = cal.replay(sample, cal.BASELINE_POLICY)
    aligned = e2.alignment([row], [gold])
    out = e2.e2_score_compatible([sample], [run], aligned, [gold])
    assert out["denominator"] == 0
    assert out["stages"]["proposal"]["targets"] == 0


def test_audit_consistent_flags_count_mismatch():
    row, gold = one_unit_case()
    sample = e2.build_sample(row, gold)
    run = cal.replay(sample, cal.BASELINE_POLICY)
    compat = e2.e2_score_compatible([sample], [run], {"T-one": True}, [gold])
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
    assert summary["evidence_class"] == "development_post_hoc"
    assert summary["is_holdout"] is False
    assert summary["default_changed"] is False
    assert summary["cohort"]["records"] == 74
    assert summary["cohort"]["units"] == 95
    assert summary["cohort"]["mention_aligned_records"] == 70
    assert summary["cohort"]["gold_status"] == {"answered": 69, "clarify": 5}
    assert summary["cohort"]["decisions"] == {"role": 131, "clarify": 95, "antecedent": 12}

    e2c = summary["e2_score_compatible"]["baseline"]["stages"]
    assert e2c["proposal"]["targets"] == 61
    assert e2c["proposal"]["roles"] == 61
    assert e2c["validated"]["targets"] == 38
    assert e2c["validated"]["roles"] == 29
    assert e2c["actual"]["targets"] == 37
    assert e2c["actual"]["roles"] == 29
    assert summary["e2_score_compatible"]["audit"]["all_match"] is True
    assert summary["e2_score_compatible"]["plan_equivalence"] == {
        "proposal": 74,
        "validated": 74,
        "actual": 74,
        "n": 74,
    }

    base = summary["baseline_evaluate_74"]
    assert base["stages"]["validated"]["target_accuracy"]["hits"] == 39
    assert summary["candidate_evaluate_74"]["stages"]["validated"]["target_accuracy"]["hits"] == 55
    assert summary["candidate_evaluate_74"]["stages"]["validated"]["true_clarify"] == {
        "denominator": 5,
        "hits": 0,
        "value": 0,
    }
    assert summary["candidate_actual_measured"] is False
    assert summary["candidate_evaluate_74"]["actual_stage_is_shared_input"] is True
    assert summary["paired"]["validated"]["gained"] == 16
    assert summary["paired"]["validated"]["lost"] == 0
    assert summary["switch_gate"]["recommend_switch"] is False
    assert "no_independent_holdout" in summary["switch_gate"]["blocked_by"]
    assert "records" not in base

    # The aggregate must not leak any gold unit text.
    blob = json.dumps(summary, ensure_ascii=False)
    gold = e2.load_gold(ROOT / e2.DEFAULT_GOLD, ROOT / e2.DEFAULT_KEY)
    for case in gold:
        for unit in case["units"]:
            assert unit["text"] not in blob
    report = e2.render_report(summary)
    assert "development / post-hoc" in report
    assert "不是独立留出" in report
