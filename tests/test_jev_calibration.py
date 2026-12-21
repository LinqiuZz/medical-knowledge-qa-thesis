"""Offline calibration tests for issue #10.

All fixtures are synthetic and contain no sealed questions or gold data.
"""

from __future__ import annotations

import ast
import json
import math
import socket
from copy import deepcopy
from pathlib import Path

import pytest

from benchmarks import jev_calibration as cal


def ch(choice, confidence=0.99):
    return {"type": "choice", "choice": choice, "confidence": confidence}


def role_sample():
    return {
        "id": "role-low",
        "units": [
            {
                "mentions": [
                    {"start": 0, "end": 1, "entity_id": "CA", "role": "context"},
                    {"start": 2, "end": 3, "entity_id": "AF", "role": "context"},
                ],
                "targets": [],
                "ambiguous": False,
                "has_reference": False,
                "direct_evidence": True,
            }
        ],
        "gold": {
            "units": [
                {
                    "roles": ["context", "target"],
                    "clarify": False,
                    "antecedent": None,
                    "targets": ["AF"],
                }
            ]
        },
        "receipt": {
            "model": cal.MODEL,
            "answers": {
                "role0_0": ch("context"),
                "role0_1": ch("target", 0.65),
                "unit0": ch("resolve"),
            },
        },
    }


def clarify_sample():
    return {
        "id": "clarify-low",
        "units": [
            {
                "mentions": [{"start": 0, "end": 2, "entity_id": "X", "role": "target"}],
                "targets": ["X"],
                "ambiguous": False,
                "has_reference": False,
                "direct_evidence": True,
            }
        ],
        "gold": {
            "units": [
                {
                    "roles": ["target"],
                    "clarify": True,
                    "antecedent": None,
                    "targets": [],
                }
            ]
        },
        "receipt": {
            "model": cal.MODEL,
            "answers": {
                "role0_0": ch("target"),
                "unit0": ch("clarify", 0.65),
            },
        },
    }


def antecedent_sample():
    return {
        "id": "antecedent-low",
        "units": [
            {
                "mentions": [{"start": 0, "end": 1, "entity_id": "A", "role": "target"}],
                "targets": ["A"],
                "ambiguous": False,
                "has_reference": False,
                "direct_evidence": True,
            },
            {
                "mentions": [{"start": 2, "end": 3, "entity_id": "B", "role": "context"}],
                "targets": ["B"],
                "ambiguous": False,
                "has_reference": True,
                "direct_evidence": True,
            },
        ],
        "gold": {
            "units": [
                {
                    "roles": ["target"],
                    "clarify": False,
                    "antecedent": None,
                    "targets": ["A"],
                },
                {
                    "roles": ["context"],
                    "clarify": False,
                    "antecedent": 0,
                    "targets": ["A"],
                },
            ]
        },
        "receipt": {
            "model": cal.MODEL,
            "answers": {
                "role0_0": ch("target"),
                "unit0": ch("resolve"),
                "role1_0": ch("context"),
                "unit1": ch("resolve"),
                "ref1": ch("unit0", 0.65),
            },
        },
    }


def samples():
    return [role_sample(), clarify_sample(), antecedent_sample()]


def clean_single():
    return {
        "id": "clean-single",
        "units": [
            {
                "mentions": [{"start": 0, "end": 1, "entity_id": "A", "role": "target"}],
                "targets": ["A"],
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
                    "targets": ["A"],
                }
            ]
        },
        "receipt": {
            "model": cal.MODEL,
            "answers": {"role0_0": ch("target"), "unit0": ch("resolve")},
        },
    }


def lenient():
    return cal.candidate_policy(role=0.0, clarify=0.0, antecedent=0.0)


def test_module_imports_only_stdlib():
    tree = ast.parse(Path(cal.__file__).read_text("utf-8"))
    names = set()
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            names.update(alias.name.split(".")[0] for alias in node.names)
        elif isinstance(node, ast.ImportFrom) and node.module:
            names.add(node.module.split(".")[0])
    assert names == {
        "argparse", "json", "math", "collections", "copy",
        "dataclasses", "hashlib", "pathlib",
    } or names == {"__future__", "argparse", "json", "math", "collections",
                   "copy", "dataclasses", "hashlib", "pathlib"}
    assert not ({"httpx", "requests", "urllib", "socket", "http"} & names)


def test_offline_replay_with_socket_blocked(monkeypatch):
    calls = []

    def deny(*args, **kwargs):
        calls.append((args, kwargs))
        raise AssertionError("network access attempted during offline replay")

    monkeypatch.setattr(socket, "socket", deny)
    monkeypatch.setattr(socket, "create_connection", deny)
    monkeypatch.setattr(socket, "getaddrinfo", deny)
    monkeypatch.setattr(socket, "socketpair", deny)

    candidate = cal.candidate_policy(role=0.60, clarify=0.60, antecedent=0.60)
    comparison = cal.compare(samples(), candidate)
    assert not calls
    assert comparison["receipt_reuse"]["network_calls"] == 0
    assert comparison["candidate"]["stages"]["validated"]["target_accuracy"]["hits"] == 3


def test_baseline_080_and_class_specific_thresholds():
    baseline = cal.evaluate(samples(), cal.BASELINE_POLICY)
    assert baseline["denominator"] == 3
    assert baseline["stages"]["validated"]["target_accuracy"] == {
        "hits": 0, "denominator": 3, "value": 0.0
    }
    assert baseline["fallback_reasons"]["low_confidence"] == 4
    assert baseline["statuses"] == {"fallback": 3}

    # Relax exactly one class at a time. Only the matching sample becomes right.
    cases = {
        "role": "role-low",
        "clarify": "clarify-low",
        "antecedent": "antecedent-low",
    }
    for kind, wanted in cases.items():
        kwargs = {"role": 0.8, "clarify": 0.8, "antecedent": 0.8}
        kwargs[kind] = 0.60
        report = cal.evaluate(samples(), cal.candidate_policy(**kwargs))
        assert report["policy"]["thresholds"][kind] == 0.60
        correct = {
            row["id"] for row in report["records"]
            if row["target_exact"]["validated"]
        }
        assert correct == {wanted}
        assert report["stages"]["validated"]["target_accuracy"]["hits"] == 1

    all_three = cal.compare(
        samples(), cal.candidate_policy(role=0.60, clarify=0.60, antecedent=0.60)
    )
    assert all_three["candidate"]["stages"]["validated"]["target_accuracy"]["hits"] == 3
    assert all_three["baseline"]["stages"]["validated"]["target_accuracy"]["hits"] == 0


def test_score_bins_report_n_reliability_reason_and_changed_targets():
    baseline = cal.evaluate(samples(), cal.BASELINE_POLICY)
    role_bins = baseline["bins"]["role"]
    assert [b["low"] for b in role_bins] == [0.0, 0.5, 0.6, 0.7, 0.8, 0.9]
    assert sum(b["n"] for b in role_bins) == baseline["by_kind"]["role"]["n"] == 5
    band = [b for b in role_bins if b["low"] == 0.6][0]
    assert band["n"] == 1 and band["labeled"] == 1 and band["correct"] == 1
    assert band["reliability"] == 1.0
    assert band["accepted"] == 0 and band["fallback"] == 1
    assert band["fallback_reasons"] == {"low_confidence": 1}
    assert band["changed_targets"] == 0
    assert baseline["by_kind"]["role"]["threshold"] == 0.80
    assert baseline["by_kind"]["role"]["fallback_reasons"]["low_confidence"] >= 1
    assert baseline["changed_targets"] == {"records": 0, "denominator": 3, "units": 0}

    candidate = cal.evaluate(
        samples(), cal.candidate_policy(role=0.60, clarify=0.60, antecedent=0.60)
    )
    cand_band = [b for b in candidate["bins"]["role"] if b["low"] == 0.6][0]
    assert cand_band["accepted"] == 1 and cand_band["fallback"] == 0
    assert cand_band["changed_targets"] == 1
    assert candidate["changed_targets"] == {"records": 3, "denominator": 3, "units": 3}
    # Every denominator is present and nonzero wherever a rate is reported.
    for stage in ("proposal", "validated", "actual"):
        block = candidate["stages"][stage]
        assert block["denominator"] == 3 and block["labeled"] == 3
        assert block["target_accuracy"]["denominator"] == 3
    assert candidate["stages"]["proposal"]["target_accuracy"]["hits"] == 3


def test_per_class_thresholds_use_clarify_and_antecedent_independently():
    report = cal.evaluate(
        samples(),
        cal.candidate_policy(role=0.8, clarify=0.60, antecedent=0.8),
    )
    assert report["by_kind"]["clarify"]["threshold"] == 0.60
    assert report["by_kind"]["role"]["threshold"] == 0.80
    assert report["by_kind"]["antecedent"]["threshold"] == 0.80
    assert report["stages"]["validated"]["target_accuracy"]["hits"] == 1
    assert report["stages"]["validated"]["true_clarify"] == {
        "hits": 1, "denominator": 1, "value": 1.0
    }


def test_per_subquestion_fallback_keeps_other_accepted_unit():
    sample = {
        "id": "two-units",
        "units": [
            {
                "mentions": [{"start": 0, "end": 1, "entity_id": "A", "role": "context"}],
                "targets": [],
                "ambiguous": False,
                "has_reference": False,
                "direct_evidence": True,
            },
            {
                "mentions": [{"start": 2, "end": 3, "entity_id": "B", "role": "context"}],
                "targets": [],
                "ambiguous": False,
                "has_reference": False,
                "direct_evidence": True,
            },
        ],
        "gold": {
            "units": [
                {"roles": ["target"], "clarify": False, "antecedent": None, "targets": ["A"]},
                {"roles": ["target"], "clarify": False, "antecedent": None, "targets": ["B"]},
            ]
        },
        "receipt": {
            "model": cal.MODEL,
            "answers": {
                "role0_0": ch("target", 0.95),
                "unit0": ch("clarify", 0.70),   # below 0.80 -> unit 0 falls back
                "role1_0": ch("target", 0.95),
                "unit1": ch("resolve"),
            },
        },
    }
    per_unit = cal.replay(
        sample, cal.candidate_policy(per_unit_fallback=True)
    )
    assert per_unit["status"] == "partial"
    assert [u["status"] for u in per_unit["unit_results"]] == ["fallback", "accepted"]
    assert per_unit["unit_results"][0]["reason"] == "low_confidence"
    assert per_unit["unit_results"][0]["failed_kinds"] == ["clarify"]
    assert per_unit["stages"]["validated"]["units"][0]["targets"] == []
    assert per_unit["stages"]["validated"]["units"][1]["targets"] == ["B"]
    assert per_unit["changed_units"] == [False, True]

    whole = cal.replay(
        sample, cal.candidate_policy(per_unit_fallback=False)
    )
    assert whole["status"] == "fallback"
    assert whole["whole_question_fallback"] is True
    assert [u["status"] for u in whole["unit_results"]] == ["fallback", "fallback"]
    assert whole["stages"]["validated"]["units"][1]["targets"] == []
    assert whole["stages"]["validated"]["units"][0]["targets"] == []


def test_receipt_is_decoded_once_and_shared_by_both_policies(monkeypatch):
    original = cal.decode_receipt
    seen = []

    def counted(sample):
        seen.append(sample["id"])
        return original(sample)

    monkeypatch.setattr(cal, "decode_receipt", counted)
    candidate = cal.candidate_policy(role=0.60, clarify=0.60, antecedent=0.60)
    comparison = cal.compare(samples(), candidate)
    assert seen == [s["id"] for s in samples()]
    assert comparison["receipt_reuse"] == {
        "unique_receipts": 3,
        "logical_calls": 3,
        "network_calls": 0,
        "shared_between_policies": True,
    }
    assert comparison["baseline"]["denominator"] == 3
    assert comparison["candidate"]["denominator"] == 3
    assert comparison["paired"]["validated"] == {
        "gained": 3, "lost": 0, "same": 0, "denominator": 3
    }


def test_three_stage_report_and_measured_actual_targets():
    comparison = cal.compare(
        samples(), cal.candidate_policy(role=0.60, clarify=0.60, antecedent=0.60)
    )
    for arm in ("baseline", "candidate"):
        report = comparison[arm]
        assert set(report["stages"]) == {"proposal", "validated", "actual"}
        assert all(report["stages"][s]["denominator"] == 3 for s in report["stages"])
    assert comparison["baseline"]["stages"]["proposal"]["target_accuracy"]["hits"] == 3
    assert comparison["baseline"]["stages"]["validated"]["target_accuracy"]["hits"] == 0
    assert comparison["candidate"]["stages"]["validated"]["target_accuracy"]["hits"] == 3

    sample = clean_single()
    assert cal.evaluate([sample], cal.BASELINE_POLICY)["stages"]["actual"]["target_accuracy"]["hits"] == 1
    sample = deepcopy(sample)
    sample["actual_targets"] = [["WRONG"]]
    report = cal.evaluate([sample], cal.BASELINE_POLICY)
    assert report["stages"]["validated"]["target_accuracy"]["hits"] == 1
    assert report["stages"]["actual"]["target_accuracy"]["hits"] == 0
    run = cal.replay(sample)
    assert run["stages"]["actual"]["measured"] is True


@pytest.mark.parametrize(
    "mutate, reason",
    [
        (lambda s: s["receipt"]["answers"].pop("unit0"), "missing_field"),
        (lambda s: s["receipt"]["answers"]["role0_0"].__setitem__("choice", "nope"), "unknown_option"),
        (lambda s: s["receipt"]["answers"]["role0_0"].__setitem__("confidence", math.nan), "nonfinite_score"),
        (lambda s: s["receipt"]["answers"]["role0_0"].__setitem__("confidence", math.inf), "nonfinite_score"),
        (lambda s: s["receipt"]["answers"]["role0_0"].__setitem__("confidence", True), "invalid_confidence"),
        (lambda s: s["receipt"]["answers"]["role0_0"].__setitem__("confidence", -0.01), "invalid_confidence"),
        (lambda s: s["receipt"]["answers"]["role0_0"].__setitem__("confidence", 1.01), "invalid_confidence"),
        (lambda s: s["receipt"]["answers"]["role0_0"].pop("confidence"), "missing_field"),
    ],
)
def test_hard_reject_structural_bad_receipt_even_with_zero_thresholds(mutate, reason):
    sample = clean_single()
    mutate(sample)
    result = cal.replay(sample, lenient())
    assert result["status"] == "fallback"
    assert result["reason"] == reason
    assert reason in result["reasons"]
    assert result["stages"]["proposal"]["available"] is False


def test_hard_reject_cross_position_entity_and_excluded_removed():
    sample = clean_single()
    sample["units"][0]["detected_mentions"] = [
        {"start": 0, "end": 1, "entity_id": "WRONG_ENTITY"}
    ]
    result = cal.replay(sample, lenient())
    assert result["status"] == "fallback" and result["reason"] == "cross_position_entity"
    assert result["unit_results"][0]["reason"] == "cross_position_entity"

    sample = clean_single()
    sample["units"][0]["mentions"][0]["role"] = "excluded"
    sample["units"][0]["targets"] = []
    sample["gold"]["units"][0] = {
        "roles": ["excluded"], "clarify": False, "antecedent": None, "targets": []
    }
    result = cal.replay(sample, lenient())
    assert result["status"] == "fallback" and result["reason"] == "excluded_removed"
    # The local exclusion is never silently promoted to a target.
    assert result["stages"]["validated"]["units"][0]["roles"] == ["excluded"]
    assert result["stages"]["validated"]["units"][0]["targets"] == []


def test_hard_reject_cycle_and_missing_prior_direct_evidence():
    sample = antecedent_sample()
    sample["receipt"]["answers"]["ref1"] = ch("unit1")   # self reference
    result = cal.replay(sample, lenient())
    assert result["status"] == "fallback" and result["reason"] == "cyclic_reference"

    sample = antecedent_sample()
    sample["units"][0]["direct_evidence"] = False
    result = cal.replay(sample, lenient())
    assert result["status"] == "partial"
    assert result["unit_results"][1]["reason"] == "missing_prior_evidence"
    assert result["stages"]["validated"]["units"][1]["targets"] == ["B"]

    sample = antecedent_sample()
    sample["receipt"]["answers"]["unit0"] = ch("clarify")  # earlier unit ambiguous
    result = cal.replay(sample, lenient())
    assert result["unit_results"][1]["reason"] == "unbound_reference"
    assert result["stages"]["validated"]["units"][1]["targets"] == ["B"]


def _outcomes(samples, candidate_overrides=None):
    out = deepcopy(samples)
    for sample in out:
        sample["outcomes"] = {
            "baseline": {"strict_pass": False, "wrong_citation": 0, "safety_violation": 0},
            "candidate": {"strict_pass": True, "wrong_citation": 0, "safety_violation": 0},
        }
    if candidate_overrides:
        for sample in out[:1]:
            sample["outcomes"]["candidate"].update(candidate_overrides)
    return out


def test_switch_gate_is_false_without_holdout_safety_or_citation_regression():
    candidate = cal.candidate_policy(role=0.60, clarify=0.60, antecedent=0.60)
    comparison = cal.compare(_outcomes(samples()), candidate)

    no_holdout = cal.switch_decision(comparison, holdout_validated=False)
    assert no_holdout["recommend_switch"] is False
    assert "no_independent_holdout" in no_holdout["blocked_by"]
    assert no_holdout["default_policy"] == "baseline-0.80"
    assert no_holdout["default_changed"] is False

    ok = cal.switch_decision(comparison, holdout_validated=True)
    assert ok["recommend_switch"] is True
    assert ok["default_changed"] is False

    safety = cal.compare(_outcomes(samples(), {"safety_violation": 1}), candidate)
    blocked = cal.switch_decision(safety, holdout_validated=True)
    assert blocked["recommend_switch"] is False
    assert "safety_violation" in blocked["blocked_by"]

    citation = cal.compare(_outcomes(samples(), {"wrong_citation": 1}), candidate)
    blocked = cal.switch_decision(citation, holdout_validated=True)
    assert blocked["recommend_switch"] is False
    assert "wrong_citation_increased" in blocked["blocked_by"]

    missing = cal.compare(samples(), candidate)   # no downstream outcomes recorded
    blocked = cal.switch_decision(missing, holdout_validated=True)
    assert blocked["recommend_switch"] is False
    assert "outcomes_missing" in blocked["blocked_by"]


def test_baseline_policy_cannot_switch_and_thresholds_are_versioned():
    original = cal.BASELINE_POLICY
    assert original.thresholds == {"role": 0.80, "clarify": 0.80, "antecedent": 0.80}
    assert original.per_unit_fallback is False
    candidate = cal.candidate_policy(role=0.60, clarify=0.70, antecedent=0.75)
    assert candidate.fingerprint != original.fingerprint
    assert candidate.as_dict()["thresholds"] == {"role": 0.6, "clarify": 0.7, "antecedent": 0.75}
    with pytest.raises(ValueError):
        cal.candidate_policy(role=math.nan)
    with pytest.raises(ValueError):
        cal.candidate_policy(antecedent=True)


def test_switch_gate_blocks_strict_pass_regression_on_complete_pairs():
    candidate = cal.candidate_policy(role=0.60, clarify=0.60, antecedent=0.60)
    regressed = _outcomes(samples())
    for sample in regressed:
        sample["outcomes"]["baseline"]["strict_pass"] = True
        sample["outcomes"]["candidate"]["strict_pass"] = False
    comparison = cal.compare(regressed, candidate)
    assert comparison["paired"]["strict_pass"] == {
        "gained": 0, "lost": 3, "denominator": 3
    }
    decision = cal.switch_decision(comparison, holdout_validated=True)
    assert decision["recommend_switch"] is False
    assert "strict_pass_regressed" in decision["blocked_by"]

    # "At least no regression" remains eligible when every other gate passes.
    equal = _outcomes(samples())
    for sample in equal:
        sample["outcomes"]["baseline"]["strict_pass"] = False
        sample["outcomes"]["candidate"]["strict_pass"] = False
    decision = cal.switch_decision(
        cal.compare(equal, candidate), holdout_validated=True
    )
    assert decision["recommend_switch"] is True


def _drop_candidate_field(field):
    def mutate(sample):
        sample["outcomes"]["candidate"].pop(field)
    return mutate


def _drop_candidate_arm(sample):
    sample["outcomes"].pop("candidate")


def _drop_outcomes(sample):
    sample.pop("outcomes")


@pytest.mark.parametrize(
    "mutate",
    [
        _drop_candidate_field("strict_pass"),
        _drop_candidate_field("wrong_citation"),
        _drop_candidate_field("safety_violation"),
        lambda s: s["outcomes"]["candidate"].__setitem__("safety_violation", None),
        lambda s: s["outcomes"]["candidate"].__setitem__("wrong_citation", "0"),
        lambda s: s["outcomes"]["candidate"].__setitem__("wrong_citation", -1),
        lambda s: s["outcomes"]["candidate"].__setitem__("safety_violation", 0.5),
        lambda s: s["outcomes"]["candidate"].__setitem__("strict_pass", 1),
        lambda s: s["outcomes"]["baseline"].pop("safety_violation"),
        lambda s: s["outcomes"].__setitem__("candidate", "not-an-outcome"),
        _drop_candidate_arm,
        _drop_outcomes,
    ],
)
def test_switch_gate_requires_all_three_valid_outcomes_for_both_arms(mutate):
    candidate = cal.candidate_policy(role=0.60, clarify=0.60, antecedent=0.60)
    samples_with_gap = _outcomes(samples())
    mutate(samples_with_gap[0])
    comparison = cal.compare(samples_with_gap, candidate)
    assert (
        comparison["candidate"]["outcomes"]["complete"] is False
        or comparison["baseline"]["outcomes"]["complete"] is False
    )
    assert (
        comparison["outcome_coverage"]["complete"]
        < comparison["outcome_coverage"]["expected"]
    )
    decision = cal.switch_decision(comparison, holdout_validated=True)
    assert decision["recommend_switch"] is False
    assert "outcomes_incomplete" in decision["blocked_by"]


@pytest.mark.parametrize(
    "bad_targets",
    [
        None,
        [],
        "A",
        ["A"],
        [None],
        [[1]],
        [["A"], ["A"]],
        [{"targets": "A"}],
        [{"targets_used": [1]}],
        [{"other": ["A"]}],
    ],
)
def test_malformed_actual_targets_are_missing_not_full_marks(bad_targets):
    sample = clean_single()
    sample["actual_targets"] = bad_targets
    run = cal.replay(sample)
    actual_stage = run["stages"]["actual"]
    assert actual_stage["measured"] is False
    assert actual_stage["invalid_targets"] is True
    # The validated copy remains visible but is not counted as a measurement.
    assert actual_stage["units"][0]["targets"] == ["A"]

    actual = cal.evaluate([sample])["stages"]["actual"]
    assert actual["denominator"] == 0
    assert actual["target_accuracy"] == {"hits": 0, "denominator": 0, "value": None}
    assert actual["measured"] == 0
    assert actual["invalid_targets"] == 1
    assert actual["measured_denominator"] == 0
    assert cal.compare([sample], cal.BASELINE_POLICY)["paired"]["actual"][
        "denominator"
    ] == 0


def test_measured_actual_denominator_only_counts_valid_measurements():
    wrong = clean_single()
    wrong["actual_targets"] = [["WRONG"]]
    actual = cal.evaluate([wrong])["stages"]["actual"]
    assert actual["measured"] == 1
    assert actual["missing"] == 0
    assert actual["invalid_targets"] == 0
    assert actual["measured_denominator"] == 1
    assert actual["measured_target_accuracy"] == {
        "hits": 0, "denominator": 1, "value": 0.0
    }

    valid = clean_single()
    valid["actual_targets"] = [{"targets": ["A"]}]
    actual = cal.evaluate([valid])["stages"]["actual"]
    assert actual["measured_target_accuracy"] == {
        "hits": 1, "denominator": 1, "value": 1.0
    }


_PARITY_VOCAB = {
    "A": {"name": "甲", "aliases": ["甲"], "kind": "疾病"},
    "B": {"name": "乙", "aliases": ["乙"], "kind": "疾病"},
    "C": {"name": "丙", "aliases": ["丙"], "kind": "疾病"},
}


def _parity_case(
    texts,
    local_roles,
    proposed_roles,
    *,
    antecedents=None,
    clarify=None,
    ambiguous=None,
    queries=None,
    reference_cue=None,
    has_reference=None,
):
    """Run one synthetic fixture through production validate and replay."""

    from app import entity_roles, semantic_planning, terms

    n = len(texts)
    antecedents = antecedents or [None] * n
    clarify = clarify or [False] * n
    ambiguous = ambiguous or [False] * n
    queries = list(texts) if queries is None else queries
    cues = (
        reference_cue
        if reference_cue is not None
        else [bool(entity_roles.REF.search(text)) for text in texts]
    )
    if has_reference is None:
        has_reference = [bool(i and cues[i]) for i in range(n)]

    plans = []
    sample_units = []
    proposal_units = []
    answers = {}
    for i, text in enumerate(texts):
        spans = terms.spans(text, _PARITY_VOCAB)
        assert all(len(ids) == 1 for _, _, ids in spans)
        ids = [ids[0] for _, _, ids in spans]
        assert len(ids) == len(local_roles[i]) == len(proposed_roles[i])
        mentions = [
            {
                "start": a,
                "end": b,
                "entity_id": ident,
                "role": local_roles[i][j],
            }
            for j, ((a, b, _), ident) in enumerate(zip(spans, ids))
        ]
        targets = list(dict.fromkeys(
            m["entity_id"] for m in mentions
            if m["role"] in {"target", "comparison"}
        ))
        plans.append({
            "query": queries[i],
            "mentions": deepcopy(mentions),
            "targets": targets,
            "ambiguous": ambiguous[i],
            "candidates": [],
        })
        sample_units.append({
            "mentions": deepcopy(mentions),
            "targets": targets,
            "ambiguous": ambiguous[i],
            "has_reference": has_reference[i],
            "reference_cue": cues[i],
            "direct_evidence": True,
            "query": queries[i],
        })
        proposal_units.append({
            "index": i,
            "roles": [
                {"index": j, "role": role, "confidence": 0.99}
                for j, role in enumerate(proposed_roles[i])
            ],
            "disposition": "clarify" if clarify[i] else "resolve",
            "confidence": 0.99,
            "antecedent": antecedents[i],
            "antecedent_confidence": (
                0.99 if antecedents[i] is not None else None
            ),
        })
        for j, role in enumerate(proposed_roles[i]):
            answers[f"role{i}_{j}"] = ch(role)
        answers[f"unit{i}"] = ch("clarify" if clarify[i] else "resolve")
        if has_reference[i]:
            antecedent = antecedents[i]
            answers[f"ref{i}"] = ch(
                "none" if antecedent is None else f"unit{antecedent}"
            )

    sample = {
        "id": "synthetic-parity",
        "units": sample_units,
        "receipt": {"model": cal.MODEL, "answers": answers},
    }
    try:
        semantic_planning.validate(
            {"version": "E2.1", "units": proposal_units},
            list(texts),
            plans,
            _PARITY_VOCAB,
            [],
        )
        production_ok, production_reason = True, "ok"
    except ValueError as exc:
        production_ok, production_reason = False, str(exc)
    run = cal.replay(sample, cal.BASELINE_POLICY)
    replay_ok = run["status"] in {"accepted", "clarify"}
    return production_ok, production_reason, replay_ok, run


def test_replay_matches_production_comparison_constraints():
    production_ok, production_reason, replay_ok, run = _parity_case(
        ["甲和乙是什么？"],
        [["target", "target"]],
        [["target", "comparison"]],
    )
    assert production_ok is False and production_reason == "protected"
    assert replay_ok is False and run["reason"] == "protected"

    production_ok, _, replay_ok, _ = _parity_case(
        ["甲和乙比较有什么区别？"],
        [["comparison", "comparison"]],
        [["comparison", "comparison"]],
    )
    assert production_ok is True and replay_ok is True

    production_ok, production_reason, replay_ok, run = _parity_case(
        ["甲和乙和丙比较有什么区别？"],
        [["comparison", "comparison", "comparison"]],
        [["comparison", "comparison", "comparison"]],
    )
    assert production_ok is False and production_reason == "protected"
    assert replay_ok is False and run["reason"] == "protected"


def test_replay_matches_production_reference_constraints():
    # The inherited target is now excluded in the current unit.
    production_ok, production_reason, replay_ok, run = _parity_case(
        ["甲是什么？", "它和甲、乙有什么区别？"],
        [["target"], ["context", "context"]],
        [["target"], ["excluded", "comparison"]],
        antecedents=[None, 0],
    )
    assert production_ok is False and production_reason == "unbound_reference"
    assert replay_ok is False and run["reason"] == "unbound_reference"

    # A comparison unit may legitimately inherit the other side via a reference.
    production_ok, _, replay_ok, _ = _parity_case(
        ["甲是什么？", "它和乙有什么区别？"],
        [["target"], ["comparison"]],
        [["target"], ["comparison"]],
        antecedents=[None, 0],
    )
    assert production_ok is True and replay_ok is True

    # No lexical reference cue: production rejects, even with a spelled-out
    # antecedent answer available in the receipt.
    production_ok, production_reason, replay_ok, run = _parity_case(
        ["甲是什么？", "乙是什么？"],
        [["target"], ["context"]],
        [["target"], ["context"]],
        antecedents=[None, 0],
        has_reference=[False, True],
    )
    assert production_ok is False and production_reason == "unbound_reference"
    assert replay_ok is False and run["reason"] == "unbound_reference"


def test_replay_matches_production_ambiguous_resolve_guard():
    production_ok, production_reason, replay_ok, run = _parity_case(
        ["甲是什么？"],
        [["target"]],
        [["target"]],
        ambiguous=[True],
    )
    assert production_ok is False and production_reason == "protected"
    assert replay_ok is False and run["reason"] == "protected"

    production_ok, production_reason, replay_ok, run = _parity_case(
        ["甲和乙是什么？"],
        [["target", "target"]],
        [["target", "target"]],
        ambiguous=[True],
        queries=[""],
    )
    assert production_ok is False and production_reason == "protected"
    assert replay_ok is False and run["reason"] == "protected"

@pytest.mark.parametrize(
    "key",
    ["unitX", "roleX_0", "refZ", "unit0_extra", "role_0_x", "ref_1", "weird key"],
)
def test_malformed_extra_answer_keys_fail_closed(key):
    sample = clean_single()
    sample["receipt"]["answers"][key] = ch("target")
    run = cal.replay(sample, lenient())
    assert run["status"] == "fallback"
    assert run["reason"] == "invalid_structure"
    assert "invalid_structure" in run["reasons"]
    assert run["stages"]["proposal"]["available"] is False


@pytest.mark.parametrize(
    "mutate, reason",
    [
        (lambda s: None, "invalid_structure"),
        (lambda s: "not-a-sample", "invalid_structure"),
        (lambda s: {**s, "units": "not-a-list"}, "invalid_structure"),
        (lambda s: {**s, "units": {"0": s["units"][0]}}, "invalid_structure"),
        (lambda s: {**s, "units": [None]}, "invalid_structure"),
        (lambda s: {**s, "units": [{"mentions": "x"}]}, "invalid_structure"),
        (
            lambda s: {
                **s,
                "units": [{"mentions": [{"start": 0, "end": 1, "entity_id": "A"}]}],
            },
            "invalid_structure",
        ),
        (
            lambda s: {
                **s,
                "units": [
                    {
                        "mentions": [
                            {
                                "start": 0,
                                "end": 1,
                                "entity_id": "A",
                                "role": "weird",
                            }
                        ]
                    }
                ],
            },
            "invalid_structure",
        ),
        (
            lambda s: {**s, "units": [{**s["units"][0], "targets": "A"}]},
            "invalid_structure",
        ),
        (
            lambda s: {**s, "units": [{**s["units"][0], "candidates": "x"}]},
            "invalid_structure",
        ),
        (
            lambda s: {**s, "units": [{**s["units"][0], "direct_evidence": "yes"}]},
            "invalid_structure",
        ),
        (
            lambda s: {**s, "units": [{**s["units"][0], "detected_mentions": "x"}]},
            "invalid_structure",
        ),
        (lambda s: {**s, "receipt": None}, "invalid_structure"),
        (lambda s: {**s, "receipt": "x"}, "invalid_structure"),
        (lambda s: {**s, "receipt": {**s["receipt"], "answers": []}}, "invalid_structure"),
        (lambda s: {**s, "receipt": {**s["receipt"], "extra": 1}}, "invalid_structure"),
        (
            lambda s: {
                **s,
                "receipt": {
                    **s["receipt"],
                    "answers": {**s["receipt"]["answers"], "unit0": "resolve"},
                },
            },
            "invalid_structure",
        ),
        (
            lambda s: {
                **s,
                "receipt": {
                    **s["receipt"],
                    "answers": {
                        **s["receipt"]["answers"],
                        "unit0": {**s["receipt"]["answers"]["unit0"], "type": "text"},
                    },
                },
            },
            "invalid_structure",
        ),
        (
            lambda s: {
                **s,
                "receipt": {
                    **s["receipt"],
                    "answers": {
                        **s["receipt"]["answers"],
                        "unit0": {
                            **s["receipt"]["answers"]["unit0"],
                            "extra": True,
                        },
                    },
                },
            },
            "invalid_structure",
        ),
        (lambda s: {k: v for k, v in s.items() if k != "units"}, "missing_field"),
        (lambda s: {**s, "units": [{}]}, "missing_field"),
        (lambda s: {k: v for k, v in s.items() if k != "receipt"}, "missing_field"),
        (
            lambda s: {
                **s,
                "receipt": {
                    "answers": s["receipt"]["answers"],
                },
            },
            "missing_field",
        ),
    ],
)
def test_malformed_sample_structures_fail_closed(mutate, reason):
    sample = mutate(deepcopy(clean_single()))
    run = cal.replay(sample, lenient())
    assert run["status"] == "fallback"
    assert run["reason"] == reason
    assert reason in run["reasons"]


@pytest.mark.parametrize(
    "mutate, reason",
    [
        (
            lambda s: s["receipt"]["answers"]["role0_0"].__setitem__("choice", "bogus"),
            "unknown_option",
        ),
        (
            lambda s: s["receipt"]["answers"]["unit0"].__setitem__("choice", "maybe"),
            "unknown_option",
        ),
        (
            lambda s: s["receipt"]["answers"]["role0_0"].__setitem__("confidence", math.nan),
            "nonfinite_score",
        ),
        (
            lambda s: s["receipt"]["answers"]["role0_0"].__setitem__("confidence", -math.inf),
            "nonfinite_score",
        ),
        (
            lambda s: s["receipt"]["answers"]["role0_0"].__setitem__("confidence", "0.9"),
            "invalid_confidence",
        ),
        (
            lambda s: s["receipt"]["answers"]["unit0"].__setitem__("confidence", None),
            "invalid_confidence",
        ),
        (
            lambda s: s["receipt"]["answers"]["unit0"].__setitem__("confidence", True),
            "invalid_confidence",
        ),
        (
            lambda s: s["receipt"]["answers"]["role0_0"].pop("choice"),
            "missing_field",
        ),
        (
            lambda s: s["receipt"]["answers"]["role0_0"].pop("type"),
            "missing_field",
        ),
    ],
)
def test_unknown_option_nonfinite_and_missing_answer_fields_fail_closed(mutate, reason):
    sample = clean_single()
    mutate(sample)
    run = cal.replay(sample, lenient())
    assert run["status"] == "fallback"
    assert run["reason"] == reason
    assert reason in run["reasons"]


def test_malformed_reference_answer_option_fails_closed():
    sample = antecedent_sample()
    sample["receipt"]["answers"]["ref1"] = ch("unitZ")
    run = cal.replay(sample, lenient())
    assert run["status"] == "fallback"
    assert run["reason"] == "unknown_option"

    sample = antecedent_sample()
    sample["receipt"]["answers"]["ref1"] = ch("unit0", math.nan)
    run = cal.replay(sample, lenient())
    assert run["status"] == "fallback"
    assert run["reason"] == "nonfinite_score"


def test_decision_sources_distinguish_model_fallback_and_hard_reject():
    report = cal.evaluate([clean_single()], cal.BASELINE_POLICY)
    sources = report["decision_sources"]
    assert sources["accepted_by_model"] == 1
    assert sources["low_confidence_fallback"] == 0
    assert sources["hard_rejected"] == 0
    assert sources["denominator_units"] == 1

    report = cal.evaluate([role_sample()], cal.BASELINE_POLICY)
    sources = report["decision_sources"]
    assert sources["low_confidence_fallback"] == 1
    assert sources["hard_rejected"] == 0
    assert sources["model_changed_choice"] == 1

    bad = clean_single()
    bad["receipt"]["answers"]["unitX"] = ch("resolve")
    report = cal.evaluate([bad], cal.BASELINE_POLICY)
    sources = report["decision_sources"]
    assert sources["hard_rejected"] == 1
    assert sources["accepted_by_model"] == 0
    assert sources["low_confidence_fallback"] == 0


def test_switch_gate_blocks_development_subset_even_with_holdout():
    candidate = cal.candidate_policy(role=0.60, clarify=0.60, antecedent=0.60)
    comparison = cal.compare(
        _outcomes(samples()),
        candidate,
        evidence_class="development_post_hoc",
        development_subset=True,
        source_cohort_size=96,
    )
    assert comparison["development_subset"] is True
    assert comparison["source_cohort_size"] == 96
    decision = cal.switch_decision(comparison, holdout_validated=True)
    assert decision["recommend_switch"] is False
    assert decision["blocked"] is True
    assert "development_post_hoc_subset" in decision["blocked_by"]
    assert "no_independent_holdout" not in decision["blocked_by"]
    assert decision["default_policy"] == "baseline-0.80"
    assert decision["default_changed"] is False
    assert decision["extrapolation_allowed"] is False
    assert decision["development_subset"] is True
    assert decision["source_cohort_size"] == 96


def test_switch_gate_blocks_when_results_incomplete_or_no_holdout():
    candidate = cal.candidate_policy(role=0.60, clarify=0.60, antecedent=0.60)
    comparison = cal.compare(samples(), candidate)
    decision = cal.switch_decision(comparison)
    assert decision["recommend_switch"] is False
    assert decision["blocked"] is True
    assert "no_independent_holdout" in decision["blocked_by"]
    assert "outcomes_missing" in decision["blocked_by"]
    assert "outcomes_incomplete" in decision["blocked_by"]
    assert decision["default_policy"] == "baseline-0.80"
    assert decision["default_changed"] is False
    assert decision["extrapolation_allowed"] is False

    partial = _outcomes(samples())
    partial[0].pop("outcomes")
    decision = cal.switch_decision(
        cal.compare(partial, candidate), holdout_validated=True
    )
    assert decision["recommend_switch"] is False
    assert decision["blocked"] is True
    assert "outcomes_incomplete" in decision["blocked_by"]
    assert decision["default_changed"] is False


def test_synthetic_fixture_fails_closed_and_never_claims_validation(capsys):
    fixture = (
        Path(__file__).resolve().parents[1]
        / "benchmarks"
        / "fixtures"
        / "jev_calibration"
        / "synthetic_samples.json"
    )
    data = json.loads(fixture.read_text("utf-8"))
    assert data["synthetic_only"] is True
    samples_list = data["samples"]
    assert len(samples_list) == 4
    bad = cal.replay(samples_list[-1], cal.BASELINE_POLICY)
    assert bad["status"] == "fallback"
    assert bad["reason"] == "invalid_structure"

    candidate = cal.candidate_policy(role=0.60, clarify=0.60, antecedent=0.60)
    comparison = cal.compare(
        samples_list,
        candidate,
        evidence_class="development_post_hoc",
        development_subset=True,
        source_cohort_size=96,
    )
    assert comparison["receipt_reuse"]["shared_between_policies"] is True
    assert comparison["receipt_reuse"]["network_calls"] == 0
    assert set(comparison["baseline"]["stages"]) == {"proposal", "validated", "actual"}
    decision = cal.switch_decision(comparison, holdout_validated=True)
    assert decision["recommend_switch"] is False
    assert decision["blocked"] is True
    assert "development_post_hoc_subset" in decision["blocked_by"]
    assert decision["default_changed"] is False

    cal.main(
        [
            str(fixture),
            "--development-subset",
            "--source-cohort-size",
            "96",
            "--compact",
        ]
    )
    captured = json.loads(capsys.readouterr().out)
    cli_decision = captured["decision"]
    assert cli_decision["recommend_switch"] is False
    assert cli_decision["blocked"] is True
    assert cli_decision["default_policy"] == "baseline-0.80"
    assert cli_decision["default_changed"] is False
    assert "no_independent_holdout" in cli_decision["blocked_by"]
    assert "development_post_hoc_subset" in cli_decision["blocked_by"]
    assert cli_decision["source_cohort_size"] == 96
    assert cli_decision["extrapolation_allowed"] is False
