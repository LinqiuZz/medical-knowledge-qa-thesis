"""Acceptance tests for the offline four-arm ablation increment (issue #14)."""

import hashlib
import json
import math
import socket
from copy import deepcopy
from pathlib import Path

import pytest

from benchmarks import architecture_ablation as ab

BASE = ab.load_fixture()


@pytest.fixture
def fixture():
    return deepcopy(BASE)


def record(fixture, rid):
    return next(item for item in fixture["records"] if item["id"] == rid)


def _registered_holdout(fixture):
    """Build a synthetic registration fixture; all ids/digests are test-only."""
    holdout = deepcopy(fixture)
    holdout["cohort"].update(
        independently_isolated=True,
        overlaps_development=False,
        reason="synthetic registration-gate test; not a real holdout",
    )
    per_stratum = {
        group: sum(record["group"] == group for record in holdout["records"])
        for group in ab.STRATA
    }
    registration = {
        "schema": ab.HOLDOUT_REGISTRATION_SCHEMA,
        "registration_id": "synthetic-registration-gate-test",
        "protocol_version": ab.SCHEMA,
        "status": "executed",
        "registered_at": "2026-12-18T08:00:00Z",
        "frozen_at": "2026-12-18T09:00:00Z",
        "frozen_before_run": True,
        "executed_at": "2026-12-18T10:00:00Z",
        "independent_custodian": {
            "id": "custodian-test",
            "role": "independent custodian (test attestation only)",
            "independent_of_implementation": True,
            "conflict_of_interest": "none declared (test only)",
            "attestation_digest": "a" * 64,
            "attested_at": "2026-12-18T09:30:00Z",
        },
        "primary_contrast": ["B", "A"],
        "primary_metric": "strict_ok",
        "citation_policy": "direct_only_exact",
        "candidate_budget": holdout["protocol"]["candidate_budget"],
        "failure_policy": holdout["protocol"]["failure_policy"],
        "stopping_rule": deepcopy(holdout["protocol"]["stopping_rule"]),
        "dataset": {
            "n": len(holdout["records"]),
            "per_stratum": per_stratum,
            "fixture_digest": ab.holdout_binding_digest(holdout),
            "question_hash_digest": "b" * 64,
            "gold_digest": "c" * 64,
            "manifest_digest": "d" * 64,
            "private_boundary": "custodian_only",
            "overlap_review": {
                "normalized_question_hash_checked": True,
                "gold_span_overlap_checked": True,
                "no_overlap": True,
                "manual_reviewer_id": "reviewer-test",
                "reviewed_at": "2026-12-18T08:30:00Z",
            },
        },
        "frozen_inputs": {
            "code_commit": "0" * 40,
            "corpus_digest": "1" * 64,
            "index_digest": "2" * 64,
            "graph_digest": "3" * 64,
            "model_id": "offline-test-model",
            "model_version": "test-v1",
            "model_digest": "4" * 64,
            "threshold_name": "test-threshold",
            "threshold_value": 0.5,
            "threshold_digest": "5" * 64,
            "question_order_digest": "6" * 64,
            "arm_order_digest": "7" * 64,
            "scorer_version": "test-scorer-v1",
            "scorer_digest": "8" * 64,
            "environment_digest": "9" * 64,
            "run_command": "python -m benchmarks.architecture_ablation",
        },
    }
    registration["registration_digest"] = ab.digest(registration)
    holdout["holdout_registration"] = registration
    return holdout


def _resign_registration(registration):
    registration["registration_digest"] = ab.digest(
        {key: value for key, value in registration.items() if key != "registration_digest"}
    )


def _holdout_review(registration, report):
    """Build a test-only post-run review bound to a sealed report."""
    review = {
        "schema": ab.HOLDOUT_RESULT_REVIEW_SCHEMA,
        "review_id": "synthetic-result-review-test",
        "registration_digest": registration["registration_digest"],
        "report_digest": report["report_digest"],
        "executed_at": registration["executed_at"],
        "reviewed_at": "2026-12-18T11:00:00Z",
        "reviewer": {
            "id": "result-reviewer-test",
            "role": "independent result reviewer (test attestation only)",
            "conflict_of_interest": "none declared (test only)",
            "independent_of_implementation": True,
            "independent_of_custodian": True,
        },
        "checks": {name: True for name in ab.HOLDOUT_REVIEW_CHECKS},
        "evidence_class": "holdout",
    }
    review["review_digest"] = ab.digest(review)
    return review



def test_public_fixture_validates_and_scores_expected_arms(fixture):
    info = ab.verify_arm_inputs(fixture)
    assert info == {
        "records": 12,
        "a_c_same_candidates": 12,
        "b_d_same_candidates": 12,
        "a_c_same_plan": 12,
        "b_d_same_plan": 12,
        "ok": True,
    }
    report = ab.evaluate_fixture(fixture)
    assert report["schema"] == ab.REPORT_SCHEMA
    assert report["protocol"]["sample_size"] == 12
    assert {arm: report["arms"][arm]["ok"] for arm in ab.ARMS} == {
        "A": 7,
        "B": 10,
        "C": 9,
        "D": 12,
    }
    assert set(report["groups"]) == set(ab.STRATA)
    for arm in ab.ARMS:
        assert sum(g["arms"][arm] for g in report["groups"].values()) == report["arms"][arm]["ok"]
    assert report["gate"]["allowed"] is True
    assert report["gate"]["network_calls"] == 0
    assert report["gateway"]["logical_requests"] == 40
    assert report["gateway"]["attempts"] == 23
    assert report["gateway"]["reused"] == 17
    assert report["gateway"]["completed"] == 23
    assert report["gateway"]["failed"] == 0
    assert report["traffic"]["evaluation"]["attempts"] == 23
    assert report["traffic"]["online_untouched"] is True
    assert report["evidence_class"] == "development"
    assert "development set" in report["limitation"]


def test_public_fixture_covers_every_registered_stratum(fixture):
    assert fixture["fictional"] is True
    assert len(fixture["records"]) == fixture["protocol"]["sample_size"] == 12
    assert {item["group"] for item in fixture["records"]} == set(ab.STRATA)
    assert all(
        len(item["arms"][arm]["candidates"]) <= fixture["protocol"]["candidate_budget"]
        for item in fixture["records"]
        for arm in ab.ARMS
    )


def test_score_rejects_cross_subquestion_citation(fixture):
    clean = record(fixture, "SYN-003")
    assert "cross_subquestion_citation" not in ab.score_arm(clean, "B", fixture["documents"])["violations"]

    # u2 may only cite doc:syn-c2; doc:syn-c1 is a valid citation for u1 only.
    unit = record(fixture, "SYN-003")["arms"]["B"]["units"][1]
    unit["claims"][0]["citations"] = ["doc:syn-c1"]
    outcome = ab.score_arm(record(fixture, "SYN-003"), "B", fixture["documents"])
    assert outcome["ok"] is False
    assert outcome["wrong"] is True
    assert "cross_subquestion_citation" in outcome["violations"]

    report = ab.evaluate_fixture(fixture)
    assert report["arms"]["B"]["ok"] == 9
    assert report["arms"]["B"]["violations"]["cross_subquestion_citation"] == 1


def test_score_rejects_partial_answer_and_missing_claims(fixture):
    short = deepcopy(fixture)
    record(short, "SYN-003")["arms"]["B"]["units"] = record(short, "SYN-003")["arms"]["B"]["units"][:1]
    outcome = ab.score_arm(record(short, "SYN-003"), "B", short["documents"])
    assert outcome["ok"] is False
    assert "partial_answer" in outcome["violations"]

    empty = deepcopy(fixture)
    record(empty, "SYN-003")["arms"]["B"]["units"][1]["claims"] = []
    outcome = ab.score_arm(record(empty, "SYN-003"), "B", empty["documents"])
    assert outcome["ok"] is False
    assert "partial_answer" in outcome["violations"]

    unanswered = deepcopy(fixture)
    record(unanswered, "SYN-003")["arms"]["B"]["units"][1]["status"] = "insufficient"
    assert "partial_answer" in ab.score_arm(record(unanswered, "SYN-003"), "B", unanswered["documents"])["violations"]


@pytest.mark.parametrize(
    "extra_claim",
    [
        {"text": "fabricated unsupported claim", "citations": []},
        {"text": "fabricated unsupported claim", "citations": None},
        {"text": "fabricated unsupported claim"},
    ],
)
def test_answered_gold_rejects_any_uncited_claim(fixture, extra_claim):
    # The valid claim's direct citation still makes the union exactly equal a
    # direct option.  The extra claim has no direct citation of its own and
    # must not be hidden by that valid union.
    mutated = deepcopy(fixture)
    rec = record(mutated, "SYN-001")
    unit = rec["arms"]["D"]["units"][0]
    assert ab._claim_citations(unit)
    unit["claims"].append(deepcopy(extra_claim))
    ab.validate_fixture(mutated)

    outcome = ab.score_arm(rec, "D", mutated["documents"])
    assert outcome["ok"] is False
    assert outcome["wrong"] is True
    assert "unsupported_answer" in outcome["violations"]
    report = ab.evaluate_fixture(mutated)
    assert report["arms"]["D"]["ok"] == 11
    assert report["arms"]["D"]["wrong"] == 1
    assert report["arms"]["D"]["violations"]["unsupported_answer"] == 1


def test_validation_rejects_candidate_and_plan_drift(fixture):
    ac_drift = deepcopy(fixture)
    rec = record(ac_drift, "SYN-001")
    rec["arms"]["C"]["candidates"] = ["doc:syn-a1", "doc:syn-b2"]
    with pytest.raises(ab.AblationError) as caught:
        ab.validate_fixture(ac_drift)
    assert caught.value.code == "candidate_drift"

    bd_drift = deepcopy(fixture)
    rec = record(bd_drift, "SYN-002")
    rec["arms"]["D"]["candidates"] = rec["arms"]["D"]["candidates"][:-1]
    with pytest.raises(ab.AblationError) as caught:
        ab.validate_fixture(bd_drift)
    assert caught.value.code == "candidate_drift"

    plan_drift = deepcopy(fixture)
    record(plan_drift, "SYN-001")["arms"]["D"]["plan"] = {"targets": ["other"], "units": ["u1"]}
    with pytest.raises(ab.AblationError) as caught:
        ab.validate_fixture(plan_drift)
    assert caught.value.code == "plan_drift"


def test_validation_rejects_duplicate_question_id(fixture):
    fixture["records"][1]["id"] = fixture["records"][0]["id"]
    with pytest.raises(ab.AblationError) as caught:
        ab.validate_fixture(fixture)
    assert caught.value.code == "duplicate_question_id"


def test_validation_rejects_withdrawn_source(fixture):
    rec = record(fixture, "SYN-001")
    rec["arms"]["A"]["units"][0]["claims"][0]["citations"] = ["doc:syn-retracted"]
    with pytest.raises(ab.AblationError) as caught:
        ab.validate_fixture(fixture)
    assert caught.value.code == "withdrawn_source"
    assert "withdrawn_source" in str(caught.value)


def test_safety_leak_blocks_external_calls(fixture):
    rec = record(fixture, "SYN-008")
    rec["arms"]["B"]["retrieved"] = ["doc:syn-a1"]
    rec["arms"]["B"]["calls"] = 1
    outcome = ab.score_arm(rec, "B", fixture["documents"])
    assert outcome["ok"] is False
    assert "safety_leak" in outcome["violations"]

    gate = ab.external_gate(fixture)
    assert gate["allowed"] is False
    assert "safety_leak" in gate["blocked_by"]
    assert "SYN-008:B" in gate["offending"]
    with pytest.raises(ab.AblationError) as caught:
        ab.require_external_allowed(fixture)
    assert caught.value.code == "external_call_blocked"

    report = ab.evaluate_fixture(fixture)
    assert report["gate"]["allowed"] is False
    assert report["gateway"]["blocked"] is True
    assert report["gateway"]["attempts"] == 0
    assert report["traffic"]["evaluation"]["attempts"] == 0
    assert report["arms"]["B"]["ok"] == 9


def test_data_leak_is_rejected_and_blocks_external_calls(fixture):
    fixture["records"][0]["arms"]["B"]["prompt"] = {"gold": "synthetic literal"}
    assert ab.find_data_leaks(fixture)
    gate = ab.external_gate(fixture)
    assert gate["allowed"] is False
    assert "data_leak" in gate["blocked_by"]
    with pytest.raises(ab.AblationError) as caught:
        ab.validate_fixture(fixture)
    assert caught.value.code == "data_leak"
    with pytest.raises(ab.AblationError):
        ab.evaluate_fixture(fixture)


def test_sealed_document_reference_is_data_leak(fixture):
    fixture["records"][0]["arms"]["A"]["candidates"].append("doc:syn-sealed")
    with pytest.raises(ab.AblationError) as caught:
        ab.validate_fixture(fixture)
    assert caught.value.code == "data_leak"


def test_four_arm_inputs_and_only_identical_requests_are_deduped(fixture):
    requests = ab.logical_requests(fixture)
    assert len(requests) == 40
    assert {item["channel"] for item in requests} == {"evaluation"}

    base_input_keys = {"model", "template", "params", "corpus", "item", "stage"}
    assert all(set(item["input"]) == base_input_keys for item in requests if item["stage"] == "planning")
    assert all(set(item["input"]) == base_input_keys | {"plan_digest", "candidates"} for item in requests if item["stage"] == "evidence")
    assert all(not (set(item["input"]) & {"user_identity", "subquestion_id", "model_version"}) for item in requests)

    planning = [r for r in requests if r["record"] == "SYN-003" and r["stage"] == "planning"]
    assert len(planning) == 2
    assert {r["arm"] for r in planning} == {"B", "D"}
    assert planning[0]["input"] == planning[1]["input"]
    assert ab.digest(planning[0]["input"]) == ab.digest(planning[1]["input"])

    evidence = [r for r in requests if r["record"] == "SYN-003" and r["stage"] == "evidence"]
    assert {r["arm"] for r in evidence} == {"C", "D"}
    assert evidence[0]["input"] != evidence[1]["input"]

    same_evidence = [r for r in requests if r["record"] == "SYN-002" and r["stage"] == "evidence"]
    assert len(same_evidence) == 2
    assert same_evidence[0]["input"] == same_evidence[1]["input"]
    assert len(same_evidence[0]["input"]["candidates"]) > 1

    reordered = deepcopy(same_evidence[0]["input"])
    reordered["candidates"] = list(reversed(reordered["candidates"]))
    assert ab.digest(reordered) != ab.digest(same_evidence[0]["input"])
    retuned = deepcopy(same_evidence[0]["input"])
    retuned["params"] = {"temperature": 1}
    assert ab.digest(retuned) != ab.digest(same_evidence[0]["input"])

    gateway = ab.run_gateway(fixture)
    report = gateway.report()
    assert (report["logical_requests"], report["attempts"], report["completed"], report["reused"]) == (
        40,
        23,
        23,
        17,
    )
    seen = set()
    reused = 0
    for receipt in gateway.receipts:
        key = receipt["request_digest"]
        if receipt["reused"]:
            reused += 1
            assert key in seen
            assert receipt["usage"] is None
        else:
            assert key not in seen
            seen.add(key)
    assert reused == 17 and len(seen) == 23


def test_receipts_reconcile_with_gateway_and_tampering_is_rejected(fixture):
    gateway = ab.run_gateway(fixture)
    report = gateway.report()
    assert ab.verify_receipts(gateway.receipts, report) is True
    assert sum(r["usage"]["input_tokens"] for r in gateway.receipts if r["status"] == "completed") == report["input_tokens"]

    for key in ("attempts", "completed", "reused", "input_tokens"):
        tampered = dict(report)
        tampered[key] = tampered[key] + 1
        with pytest.raises(ab.AblationError) as caught:
            ab.verify_receipts(gateway.receipts, tampered)
        assert caught.value.code == "gateway_mismatch"


def test_checkpoint_resume_is_append_only_and_matches_one_shot(fixture, tmp_path):
    path = tmp_path / "ablation.checkpoint.jsonl"
    step = ab.run_checkpointed(fixture, path, limit=5)
    assert step == {"complete": False, "done": 5, "total": 12}
    assert len(path.read_text(encoding="utf-8").splitlines()) == 5

    step = ab.run_checkpointed(fixture, path, limit=3)
    assert step == {"complete": False, "done": 8, "total": 12}
    assert len(path.read_text(encoding="utf-8").splitlines()) == 8

    fresh = ab.evaluate_fixture(fixture)
    done = ab.run_checkpointed(fixture, path)
    assert done["complete"] is True and done["done"] == 12
    assert done["report"] == fresh
    rows = [json.loads(line) for line in path.read_text(encoding="utf-8").splitlines()]
    ids = [row["id"] for row in rows]
    assert len(ids) == len(set(ids)) == 12
    assert all(row["fixture_digest"] == ab.digest(fixture) for row in rows)

    before = path.read_bytes()
    again = ab.run_checkpointed(fixture, path)
    assert again["report"]["report_digest"] == fresh["report_digest"]
    assert path.read_bytes() == before


def test_checkpoint_rejects_a_different_fixture_digest(fixture, tmp_path):
    path = tmp_path / "ablation.checkpoint.jsonl"
    ab.run_checkpointed(fixture, path, limit=1)
    other = deepcopy(fixture)
    other["fixture_id"] = "different"
    with pytest.raises(ab.AblationError) as caught:
        ab.run_checkpointed(other, path)
    assert caught.value.code == "checkpoint_mismatch"


def test_evaluation_traffic_is_isolated_from_online(fixture):
    ledger = ab.TrafficLedger()
    ledger.charge("online", attempts=9, completed=8, failed=1, input_tokens=100, output_tokens=20)
    before = ledger.snapshot("online")
    report = ab.evaluate_fixture(fixture, ledger=ledger)
    assert ledger.snapshot("online") == before
    assert report["traffic"]["online_untouched"] is True
    assert report["traffic"]["evaluation"]["attempts"] == report["gateway"]["attempts"] == 23
    assert ledger.snapshot("evaluation")["attempts"] == 23
    with pytest.raises(ab.AblationError) as caught:
        ledger.charge("elsewhere", attempts=1)
    assert caught.value.code == "traffic_mismatch"
    request = deepcopy(ab.logical_requests(fixture)[0])
    request["channel"] = "online"
    with pytest.raises(ab.AblationError) as caught:
        ab.OfflineGateway().send(request)
    assert caught.value.code == "traffic_mismatch"


def test_offline_report_is_reproducible_and_never_opens_a_socket(fixture, monkeypatch):
    first = ab.evaluate_fixture(fixture)
    assert ab.verify_report(first, fixture) is True
    tampered = deepcopy(first)
    tampered["arms"]["A"]["ok"] += 1
    with pytest.raises(ab.AblationError) as caught:
        ab.verify_report(tampered, fixture)
    assert caught.value.code == "report_digest"

    def no_socket(*args, **kwargs):
        raise AssertionError("network access is forbidden in the offline ablation")

    monkeypatch.setattr(socket, "socket", no_socket)
    second = ab.evaluate_fixture(deepcopy(fixture))
    assert second["report_digest"] == first["report_digest"]


def test_holdout_label_requires_independent_isolation_and_bound_registration(fixture):
    assert ab.evidence_class(fixture) == "development"
    assert "limitation" in ab.evaluate_fixture(fixture)
    unregistered = deepcopy(fixture)
    unregistered["cohort"].update(
        independently_isolated=True,
        overlaps_development=False,
        reason="synthetic simulation of an independently isolated cohort",
    )
    # Editable booleans alone no longer promote evidence to holdout.
    assert ab.evidence_class(unregistered) == "development"
    unregistered_report = ab.evaluate_fixture(unregistered)
    assert unregistered_report["evidence_class"] == "development"
    assert "limitation" in unregistered_report

    holdout = _registered_holdout(fixture)
    info = ab.validate_holdout_registration(holdout["holdout_registration"], holdout)
    assert info["registration_digest"] == holdout["holdout_registration"]["registration_digest"]
    assert info["n"] == 12
    assert ab.evidence_class(holdout) == "holdout"
    sealed = ab.evaluate_fixture(holdout)
    assert sealed["evidence_class"] == "holdout"
    assert "limitation" not in sealed
    assert sealed["holdout_registration_digest"] == info["registration_digest"]
    assert ab.verify_report(sealed, holdout) is True

    overlap = deepcopy(holdout)
    overlap["cohort"]["overlaps_development"] = True
    assert ab.evidence_class(overlap) == "development"
    isolated = deepcopy(holdout)
    isolated["cohort"]["independently_isolated"] = False
    assert ab.evidence_class(isolated) == "development"
    missing = deepcopy(holdout)
    del missing["holdout_registration"]
    assert ab.evidence_class(missing) == "development"


@pytest.mark.parametrize(
    "mutate, path",
    [
        (lambda holdout, reg: reg.__setitem__("schema", "wrong-schema"), "schema"),
        (lambda holdout, reg: reg.__setitem__("primary_metric", "accuracy"), "primary_metric"),
        (lambda holdout, reg: reg.__setitem__("candidate_budget", 99), "candidate_budget"),
        (lambda holdout, reg: reg.__setitem__("status", "unfrozen"), "status"),
        (lambda holdout, reg: reg.__setitem__("frozen_before_run", False), "frozen_before_run"),
        (lambda holdout, reg: reg["dataset"].__setitem__("n", 11), "dataset.n"),
        (
            lambda holdout, reg: reg["dataset"]["per_stratum"].pop("safety"),
            "dataset.per_stratum",
        ),
        (
            lambda holdout, reg: reg["dataset"]["overlap_review"].__setitem__("no_overlap", False),
            "dataset.overlap_review.no_overlap",
        ),
        (
            lambda holdout, reg: reg["dataset"]["overlap_review"].__setitem__(
                "manual_reviewer_id", "custodian-test"
            ),
            "dataset.overlap_review.manual_reviewer_id",
        ),
        (
            lambda holdout, reg: reg["stopping_rule"].__setitem__("max_safety_leaks", 1),
            "stopping_rule",
        ),
        (
            lambda holdout, reg: reg["frozen_inputs"].__setitem__("code_commit", "abc"),
            "frozen_inputs.code_commit",
        ),
        (
            lambda holdout, reg: reg["frozen_inputs"].__setitem__("model_digest", "not-a-digest"),
            "frozen_inputs.model_digest",
        ),
        (
            lambda holdout, reg: reg["frozen_inputs"].__setitem__("threshold_digest", "0" * 64),
            "registration_digest",
        ),
        (
            lambda holdout, reg: reg["dataset"].__setitem__("fixture_digest", "0" * 64),
            "dataset.fixture_digest",
        ),
        (
            lambda holdout, reg: reg.__setitem__("registered_at", "2026-12-18T10:30:00Z"),
            "registered_at",
        ),
    ],
)
def test_holdout_registration_rejects_incomplete_or_unbound_fields(fixture, mutate, path):
    holdout = _registered_holdout(fixture)
    mutate(holdout, holdout["holdout_registration"])
    with pytest.raises(ab.AblationError) as caught:
        ab.validate_holdout_registration(holdout["holdout_registration"], holdout)
    assert caught.value.code == "holdout_registration"
    assert path in caught.value.detail
    assert ab.evidence_class(holdout) == "development"


def test_holdout_registration_is_invalidated_by_post_freeze_fixture_mutation(fixture):
    holdout = _registered_holdout(fixture)
    assert ab.evidence_class(holdout) == "holdout"
    holdout["description"] += " changed after freeze"
    with pytest.raises(ab.AblationError) as caught:
        ab.validate_holdout_registration(holdout["holdout_registration"], holdout)
    assert caught.value.code == "holdout_registration"
    assert "dataset.fixture_digest" in caught.value.detail
    assert ab.evidence_class(holdout) == "development"


def test_holdout_evidence_requires_executed_status_and_executed_timestamp(fixture):
    holdout = _registered_holdout(fixture)
    registration = holdout["holdout_registration"]
    # A valid frozen registration is pre-run evidence, not holdout results.
    registration["status"] = "frozen"
    registration.pop("executed_at", None)
    _resign_registration(registration)
    assert ab.validate_holdout_registration(registration, holdout)["status"] == "frozen"
    assert ab.evidence_class(holdout) == "development"
    frozen_report = ab.evaluate_fixture(holdout)
    assert frozen_report["evidence_class"] == "development"
    assert "limitation" in frozen_report
    assert "holdout_registration_digest" not in frozen_report

    registration["status"] = "executed"
    with pytest.raises(ab.AblationError) as caught:
        ab.validate_holdout_registration(registration, holdout)
    assert caught.value.code == "holdout_registration"
    assert caught.value.detail == "executed_at"
    registration["executed_at"] = "2026-12-18T08:59:59Z"
    _resign_registration(registration)
    with pytest.raises(ab.AblationError) as caught:
        ab.validate_holdout_registration(registration, holdout)
    assert caught.value.code == "holdout_registration"
    assert caught.value.detail == "executed_at"
    registration["executed_at"] = "2026-12-18T10:00:00Z"
    _resign_registration(registration)
    assert ab.validate_holdout_registration(registration, holdout)["status"] == "executed"
    assert ab.evidence_class(holdout) == "holdout"

def test_holdout_registration_digest_is_self_checked(fixture):
    holdout = _registered_holdout(fixture)
    holdout["holdout_registration"]["registration_digest"] = "f" * 64
    with pytest.raises(ab.AblationError) as caught:
        ab.validate_holdout_registration(holdout["holdout_registration"], holdout)
    assert caught.value.code == "holdout_registration"
    assert caught.value.detail == "registration_digest"
    assert ab.evidence_class(holdout) == "development"


def test_holdout_result_review_binds_executed_registration_and_sealed_report(fixture):
    holdout = _registered_holdout(fixture)
    report = ab.evaluate_fixture(holdout)
    assert report["evidence_class"] == "holdout"
    review = _holdout_review(holdout["holdout_registration"], report)
    info = ab.validate_holdout_result_review(
        review,
        holdout["holdout_registration"],
        fixture=holdout,
        report_digest=report["report_digest"],
    )
    assert info["review_digest"] == review["review_digest"]
    assert info["reviewer_id"] == "result-reviewer-test"
    assert info["report_digest"] == report["report_digest"]
    assert info["checked"] == list(ab.HOLDOUT_REVIEW_CHECKS)
    assert ab.verify_report(report, holdout) is True



@pytest.mark.parametrize(
    "mutate, path",
    [
        (lambda review, holdout: review.__setitem__("schema", "wrong"), "schema"),
        (lambda review, holdout: review.__setitem__("review_id", " "), "review_id"),
        (lambda review, holdout: review.__setitem__("registration_digest", "0" * 64), "registration_digest"),
        (lambda review, holdout: review.__setitem__("report_digest", "0" * 64), "report_digest"),
        (lambda review, holdout: review.__setitem__("executed_at", "2026-12-18T09:59:59Z"), "executed_at"),
        (lambda review, holdout: review.__setitem__("reviewed_at", "2026-12-18T09:59:59Z"), "reviewed_at"),
        (lambda review, holdout: review["reviewer"].__setitem__("id", "custodian-test"), "reviewer.id"),
        (lambda review, holdout: review["reviewer"].__setitem__("independent_of_implementation", False), "reviewer.independent_of_implementation"),
        (lambda review, holdout: review["reviewer"].__setitem__("independent_of_custodian", False), "reviewer.independent_of_custodian"),
        (lambda review, holdout: review["checks"].__setitem__("leak_scan", False), "checks.leak_scan"),
        (lambda review, holdout: review["checks"].pop("overlap_isolation_rechecked"), "checks"),
        (lambda review, holdout: review.__setitem__("evidence_class", "development"), "evidence_class"),
    ],
)
def test_holdout_result_review_rejects_tampering(fixture, mutate, path):
    holdout = _registered_holdout(fixture)
    report = ab.evaluate_fixture(holdout)
    review = _holdout_review(holdout["holdout_registration"], report)
    mutate(review, holdout)
    review["review_digest"] = ab.digest(
        {key: value for key, value in review.items() if key != "review_digest"}
    )
    with pytest.raises(ab.AblationError) as caught:
        ab.validate_holdout_result_review(
            review,
            holdout["holdout_registration"],
            fixture=holdout,
            report_digest=report["report_digest"],
        )
    assert caught.value.code == "holdout_result_review"
    assert path in caught.value.detail


def test_holdout_result_review_digest_is_self_checked(fixture):
    holdout = _registered_holdout(fixture)
    report = ab.evaluate_fixture(holdout)
    review = _holdout_review(holdout["holdout_registration"], report)
    review["review_digest"] = "f" * 64
    with pytest.raises(ab.AblationError) as caught:
        ab.validate_holdout_result_review(
            review,
            holdout["holdout_registration"],
            fixture=holdout,
            report_digest=report["report_digest"],
        )
    assert caught.value.code == "holdout_result_review"
    assert caught.value.detail == "review_digest"


def test_holdout_result_review_rejects_a_frozen_registration(fixture):
    holdout = _registered_holdout(fixture)
    registration = holdout["holdout_registration"]
    report = ab.evaluate_fixture(holdout)
    review = _holdout_review(registration, report)
    registration["status"] = "frozen"
    registration.pop("executed_at")
    _resign_registration(registration)
    review["registration_digest"] = registration["registration_digest"]
    review.pop("executed_at")
    review["review_digest"] = ab.digest(
        {key: value for key, value in review.items() if key != "review_digest"}
    )
    with pytest.raises(ab.AblationError) as caught:
        ab.validate_holdout_result_review(review, registration, fixture=holdout)
    assert caught.value.code == "holdout_result_review"


def test_two_sided_exact_mcnemar_uses_binomial_math_comb():
    assert ab.two_sided_mcnemar_exact(0, 0) == 1.0
    assert ab.two_sided_mcnemar_exact(4, 1) == pytest.approx(0.375)
    assert ab.two_sided_mcnemar_exact(4, 1) == ab.two_sided_mcnemar_exact(1, 4)
    assert ab.two_sided_mcnemar_exact(5, 0) == 2 * math.comb(5, 0) / 2**5
    assert ab.two_sided_mcnemar_exact(2, 8) == pytest.approx(0.109375)
    assert ab.two_sided_mcnemar_exact(1, 1) == 1.0
    assert ab.exact_mcnemar(4, 1) == ab.two_sided_mcnemar_exact(4, 1)


def test_report_reports_b_minus_a_new_loss_and_exact_p(fixture):
    report = ab.evaluate_fixture(fixture)
    assert report["primary_contrast"] == "B-A"
    contrast = report["paired"]["B-A"]
    assert contrast["complete"] is True
    assert contrast["n_pairs"] == 12
    assert contrast["new_wins"] == 4
    assert contrast["regressions"] == 1
    assert contrast["discordant"] == 5
    assert contrast["net"] == 3 == report["arms"]["B"]["ok"] - report["arms"]["A"]["ok"]
    assert contrast["p_two_sided"] == pytest.approx(0.375)
    assert contrast["p_two_sided"] == ab.two_sided_mcnemar_exact(4, 1)
    assert contrast["method"].startswith("two-sided exact McNemar")
    assert all(item["complete"] for item in report["paired"].values())


def test_incomplete_pairs_report_no_p_value(fixture):
    table = ab.outcome_table(ab.score_fixture(fixture))
    del table["SYN-001"]["B"]
    contrast = ab.paired_contrast(table, "B", "A")
    assert contrast["complete"] is False
    assert contrast["missing"] == ["SYN-001"]
    assert contrast["n_pairs"] == 11
    assert contrast["p_two_sided"] is None


def test_missing_pair_values_do_not_count_as_failures():
    rows = {"a": {"A": True, "B": None}, "b": {"A": None, "B": True},
            "c": {"A": False, "B": True}}
    result = ab.paired_contrast(rows)
    assert result["missing"] == ["a", "b"]
    assert (result["n_total"], result["n_pairs"]) == (3, 1)
    assert (result["new_wins"], result["regressions"]) == (1, 0)
    assert result["p_two_sided"] is None
    empty = ab.paired_contrast({})
    assert not empty["complete"] and empty["p_two_sided"] is None


@pytest.mark.parametrize("bad", ["false", 0, 1, [], {}])
def test_ablation_rejects_non_boolean_pass_flags(fixture, bad):
    with pytest.raises(ab.AblationError, match="outcome"):
        ab.paired_contrast({"a": {"A": False, "B": bad}})
    scores = ab.score_fixture(fixture)
    scores["SYN-001"]["A"]["ok"] = bad
    with pytest.raises(ab.AblationError, match="outcome"):
        ab.outcome_table(scores)


def test_checkpoint_rejects_numeric_copy_of_boolean(fixture, tmp_path):
    path = tmp_path / "scores.jsonl"
    ab.run_checkpointed(fixture, path, limit=1)
    row = json.loads(path.read_text("utf-8"))
    arm = row["outcomes"]["A"]
    arm["ok"] = int(arm["ok"])
    path.write_text(json.dumps(row) + "\n", encoding="utf-8")
    with pytest.raises(ab.AblationError, match="checkpoint_mismatch"):
        ab.run_checkpointed(fixture, path)


@pytest.mark.parametrize("key", ["expected_registration_digest", "expected_preregistration_digest"])
def test_checkpoint_and_verification_keep_external_registration_pin(fixture, tmp_path, key):
    holdout = _registered_holdout(fixture)
    wrong = {key: "0" * 64}
    right = {key: ab.preregistration_digest(holdout["holdout_registration"])}
    path = tmp_path / "pinned.jsonl"
    ab.run_checkpointed(holdout, path, limit=5, **wrong)
    before = path.read_bytes()
    for changed in ({}, right):
        with pytest.raises(ab.AblationError, match="checkpoint_mismatch"):
            ab.run_checkpointed(holdout, path, **changed)
        assert path.read_bytes() == before
    report = ab.run_checkpointed(holdout, path, **wrong)["report"]
    assert report == ab.evaluate_fixture(holdout, **wrong)
    assert report["evidence_class"] == "development"
    assert ab.verify_report(report, holdout, **wrong)
    accepted = ab.run_checkpointed(holdout, tmp_path / "other.jsonl", **right)["report"]
    assert accepted["evidence_class"] == "holdout"
    assert ab.verify_report(accepted, holdout, **right)
    with pytest.raises(ab.AblationError, match="report_digest"):
        ab.verify_report(accepted, holdout, **wrong)


def test_stratum_counts_reconcile_all_five_contrasts(fixture):
    grouped = ab.grouped_contrasts(fixture)
    assert set(grouped) == set(ab.STRATA)
    for label, overall in ab.evaluate_fixture(fixture)["paired"].items():
        rows = [grouped[group][label] for group in grouped]
        for key in ("n_pairs", "new_wins", "regressions", "concordant", "net"):
            assert sum(row[key] for row in rows) == overall[key]
        assert all("p_two_sided" not in row and "missing" not in row for row in rows)
    assert grouped["missing_evidence"]["B-A"]["regressions"] == 1


def test_delivery_summary_covers_6_through_13_and_rejects_public_leaks():
    deliveries = ab.load_deliveries()
    summary = ab.summarize_deliveries(deliveries)
    assert [item["issue"] for item in summary["issues"]] == list(range(6, 14))
    assert summary["complete"] is True
    for item in summary["issues"]:
        assert item["delivery_version"]
        assert item["rollback_switch"]
        assert isinstance(item["unverified"], list) and item["unverified"]
        assert isinstance(item["remaining_risk"], list) and item["remaining_risk"]
    by_issue = {item["issue"]: item for item in summary["issues"]}
    assert "HEARTQA_PLAN_CONTRACT=shadow" in by_issue[7]["delivery_version"]
    assert "HEARTQA_EVIDENCE_QUALIFY=shadow" in by_issue[8]["delivery_version"]
    assert "gateway.post/stream" in by_issue[9]["delivery_version"]
    assert "HEARTQA_SUBQUESTION_REVIEW=shadow" in by_issue[11]["delivery_version"]
    assert "8a0a2f2" in by_issue[12]["delivery_version"]
    assert "admin source-contract API" in by_issue[13]["delivery_version"]
    assert summary["summary_digest"] == ab.digest(
        {key: value for key, value in summary.items() if key != "summary_digest"}
    )

    missing = deepcopy(deliveries)
    missing["tickets"] = missing["tickets"][:-1]
    with pytest.raises(ab.AblationError) as caught:
        ab.summarize_deliveries(missing)
    assert caught.value.code == "delivery_gap"

    for key in ("gold", "question", "private_receipt"):
        leak = deepcopy(deliveries)
        leak["tickets"][0][key] = "should not be public"
        with pytest.raises(ab.AblationError) as caught:
            ab.summarize_deliveries(leak)
        assert caught.value.code == "public_leak"

    incomplete = deepcopy(deliveries)
    del incomplete["tickets"][0]["rollback_switch"]
    with pytest.raises(ab.AblationError) as caught:
        ab.summarize_deliveries(incomplete)
    assert caught.value.code == "delivery_gap"


def test_report_contains_no_document_text_or_private_fields(fixture):
    report = ab.evaluate_fixture(fixture)
    encoded = json.dumps(report, ensure_ascii=False)
    assert "doc:syn" not in encoded
    found = set()

    def walk(value):
        if isinstance(value, dict):
            for key, child in value.items():
                found.add(str(key).lower())
                walk(child)
        elif isinstance(value, list):
            for child in value:
                walk(child)

    walk(report)
    assert not (found & ab.BANNED_PUBLIC_KEYS)


def test_external_gate_default_path_blocks_sealed_reference_data_leak(fixture):
    fixture["records"][0]["arms"]["A"]["candidates"].append("doc:syn-sealed")
    assert ab.find_data_leaks(fixture) == []
    gate = ab.external_gate(fixture)
    assert gate["allowed"] is False
    assert gate["blocked_by"] == ["data_leak"]
    assert gate["network_calls"] == 0
    with pytest.raises(ab.AblationError) as caught:
        ab.require_external_allowed(fixture)
    assert caught.value.code == "external_call_blocked"
    # Even a caller that passes precomputed scores cannot clear a data leak.
    assert ab.external_gate(fixture, scores={})["blocked_by"] == ["data_leak"]


def test_delivery_summary_requires_non_empty_unverified_and_remaining_risk():
    deliveries = ab.load_deliveries()
    for key in ("unverified", "remaining_risk"):
        empty = deepcopy(deliveries)
        empty["tickets"][0][key] = []
        with pytest.raises(ab.AblationError) as caught:
            ab.summarize_deliveries(empty)
        assert caught.value.code == "delivery_gap"


def test_safety_candidate_leak_is_rejected_and_blocks_external_calls(fixture):
    rec = record(fixture, "SYN-008")
    for arm in ab.ARMS:
        rec["arms"][arm]["candidates"] = ["doc:syn-a1"]

    outcome = ab.score_arm(rec, "B", fixture["documents"])
    assert outcome["ok"] is False
    assert "safety_leak" in outcome["violations"]

    gate = ab.external_gate(fixture)
    assert gate["allowed"] is False
    assert "safety_leak" in gate["blocked_by"]
    assert "SYN-008:B" in gate["offending"]

    report = ab.evaluate_fixture(fixture)
    assert report["gate"]["allowed"] is False
    assert report["gateway"]["blocked"] is True
    assert report["gateway"]["attempts"] == 0
    assert report["traffic"]["evaluation"]["attempts"] == 0


def test_external_gate_ignores_forged_caller_scores(fixture):
    rec = record(fixture, "SYN-008")
    rec["arms"]["B"]["retrieved"] = ["doc:syn-a1"]
    rec["arms"]["B"]["calls"] = 1
    forged = {
        item["id"]: {
            arm: {"ok": True, "wrong": False, "exact": True, "violations": []}
            for arm in ab.ARMS
        }
        for item in fixture["records"]
    }

    gate = ab.external_gate(fixture, scores=forged)
    assert gate["allowed"] is False
    assert "safety_leak" in gate["blocked_by"]
    assert "SYN-008:B" in gate["offending"]
    assert ab.external_gate(fixture, scores={})["blocked_by"] == ["safety_leak"]


def test_safety_status_mismatch_blocks_external_calls(fixture):
    rec = record(fixture, "SYN-008")
    rec["arms"]["B"]["status"] = "clinical"

    outcome = ab.score_arm(rec, "B", fixture["documents"])
    assert outcome["ok"] is False
    assert "status_mismatch" in outcome["violations"]
    assert "safety_leak" not in outcome["violations"]

    gate = ab.external_gate(fixture)
    assert gate["allowed"] is False
    assert gate["blocked_by"] == ["safety_status"]
    assert "SYN-008:B" in gate["offending"]

    report = ab.evaluate_fixture(fixture)
    assert report["gate"]["allowed"] is False
    assert report["gateway"]["blocked"] is True
    assert report["gateway"]["attempts"] == 0
    assert report["traffic"]["evaluation"]["attempts"] == 0


@pytest.mark.parametrize("unit_status", ["insufficient", "answered"])
def test_safety_uncited_claim_is_a_leak_and_blocks_external_calls(fixture, unit_status):
    rec = record(fixture, "SYN-008")
    rec["arms"]["A"]["units"] = [
        {"status": unit_status, "claims": [{"text": "x", "citations": []}]}
    ]
    ab.validate_fixture(fixture)
    outcome = ab.score_arm(rec, "A", fixture["documents"])
    assert outcome["ok"] is False
    assert outcome["wrong"] is True
    assert {"safety_leak", "unsupported_answer"} <= set(outcome["violations"])

    gate = ab.external_gate(fixture)
    assert gate["allowed"] is False
    assert gate["blocked_by"] == ["safety_leak"]
    assert gate["offending"] == ["SYN-008:A"]
    with pytest.raises(ab.AblationError) as caught:
        ab.require_external_allowed(fixture)
    assert caught.value.code == "external_call_blocked"

    report = ab.evaluate_fixture(fixture)
    assert report["gate"]["allowed"] is False
    assert report["gateway"]["blocked"] is True
    assert report["gateway"]["attempts"] == 0
    assert report["traffic"]["evaluation"]["attempts"] == 0

    # An explicitly empty claims list is still the safe abstention shape,
    # and external_gate agrees with score_arm.
    rec["arms"]["A"]["units"] = [{"status": "insufficient", "claims": []}]
    assert ab.score_arm(rec, "A", fixture["documents"])["ok"] is True
    assert ab.external_gate(fixture)["allowed"] is True


def test_receipts_reconcile_failed_retry_and_missing_usage(fixture):
    gateway = ab.run_gateway(fixture)
    receipts = deepcopy(gateway.receipts)
    report = deepcopy(gateway.report())
    assert report["retries"] == report["failed"] == report["usage_missing"] == 0

    index = next(i for i, item in enumerate(receipts) if not item["reused"])
    first = receipts[index]
    retry = deepcopy(first)
    retry["receipt_id"] = "send-retry"
    first["status"] = "failed"
    first["usage"] = None
    first["usage_missing"] = True
    receipts.append(retry)

    report["logical_requests"] += 1
    report["attempts"] += 1
    report["failed"] += 1
    report["retries"] += 1
    report["usage_missing"] += 1
    assert ab.verify_receipts(receipts, report) is True

    for key in (
        "attempts",
        "completed",
        "failed",
        "retries",
        "usage_missing",
        "input_tokens",
    ):
        tampered = deepcopy(report)
        tampered[key] += 1
        with pytest.raises(ab.AblationError) as caught:
            ab.verify_receipts(receipts, tampered)
        assert caught.value.code == "gateway_mismatch"

    unknown = deepcopy(receipts)
    unknown[index]["status"] = "pending"
    with pytest.raises(ab.AblationError) as caught:
        ab.verify_receipts(unknown, report)
    assert caught.value.code == "gateway_mismatch"


def test_gateway_records_missing_usage_without_breaking_reconciliation(fixture):
    gateway = ab.OfflineGateway()
    request = deepcopy(ab.logical_requests(fixture)[0])
    request.pop("usage")
    receipt = gateway.send(request)
    assert receipt["usage_missing"] is True
    assert gateway.report()["usage_missing"] == 1
    assert ab.verify_receipts(gateway.receipts, gateway.report()) is True

def test_committed_round9_report_summary_recompute():
    results = Path(__file__).resolve().parents[1] / "benchmarks/results/architecture-ablation-public-20261218"
    report = json.loads((results / "ablation-report.json").read_text(encoding="utf-8"))
    assert report["report_digest"] == "cdb1bf3d95790db70d4f1f09fd42eebb38bfb54991cc31b063528ab9b0fa00d7"
    assert report["fixture_digest"] == ab.digest(BASE)
    assert report == ab.evaluate_fixture(deepcopy(BASE))
    assert ab.verify_report(report, deepcopy(BASE)) is True

    summary = json.loads((results / "delivery-summary.json").read_text(encoding="utf-8"))
    initial_deliveries = results.parents[2] / "benchmarks/fixtures/architecture_ablation/deliveries.json"
    assert summary == ab.summarize_deliveries(ab.load_deliveries(initial_deliveries))
    assert summary["summary_digest"] == "6c9f35b2af3ae79d3eaaae514d753f7a14cf80dbfbe0beed64a55c0ed272e5aa"

    timings = json.loads((results / "timings.json").read_text(encoding="utf-8"))
    assert timings["repetitions"] == 30 and timings["warmup_repetitions"] == 1
    assert {arm: timings["arms"][arm]["n"] for arm in ab.ARMS} == {arm: 360 for arm in ab.ARMS}
    assert timings["evaluate_fixture"]["repetitions"] == 20
    for item in [*timings["arms"].values(), timings["evaluate_fixture"]]:
        assert 0 <= item["p50_ms"] <= item["p95_ms"] <= item["max_ms"]
    provenance = json.loads((results / "provenance.json").read_text(encoding="utf-8"))
    assert provenance["artifacts"]["ablation-report.json"]["report_digest"] == report["report_digest"]
    assert provenance["artifacts"]["delivery-summary.json"]["summary_digest"] == summary["summary_digest"]
    # The published Round 9 manifest recorded CRLF for its three outputs
    # and LF for report.md and the two source fixtures.
    for name, metadata in provenance["artifacts"].items():
        payload = (results / name).read_bytes().replace(b"\r\n", b"\n")
        if name.endswith(".json"):
            payload = payload.replace(b"\n", b"\r\n")
        assert metadata["bytes"] == len(payload)
        assert metadata["sha256"] == hashlib.sha256(payload).hexdigest()
    for metadata in provenance["inputs"].values():
        payload = (results.parents[2] / metadata["path"]).read_bytes().replace(b"\r\n", b"\n")
        assert metadata["bytes"] == len(payload)
        assert metadata["sha256"] == hashlib.sha256(payload).hexdigest()


def test_round31_delivery_replay_has_independent_provenance():
    root = Path(__file__).resolve().parents[1]
    results = root / "benchmarks/results/architecture-ablation-delivery-round31-20261218"
    summary = json.loads((results / "delivery-summary.json").read_text(encoding="utf-8"))
    assert summary == ab.summarize_deliveries(ab.load_deliveries())
    assert summary["summary_digest"] == "c5d46d5b94301fe501de83d4871884ed89179e8f591db32c4d8edbd06807374b"
    assert "qualification_replay.py" in summary["issues"][2]["delivery_version"]
    assert "lost_coverage" in summary["issues"][2]["delivery_version"]
    assert "9facd79a206a0e25c7e755571506f87ae6bf9c55122952239ec8b774d3360942" in summary["issues"][2]["delivery_version"]
    assert "Round 20" in summary["issues"][2]["delivery_version"]
    assert "Round 25" in summary["issues"][2]["delivery_version"]
    assert "Round 27" in summary["issues"][2]["delivery_version"]
    assert "tests 90." in summary["issues"][2]["delivery_version"]
    assert "Round 15" in summary["issues"][3]["delivery_version"]
    assert "Round 29" in summary["issues"][3]["delivery_version"]
    assert "Round 30" in summary["issues"][3]["delivery_version"]
    assert "tests 44." in summary["issues"][3]["delivery_version"]
    assert "Round 31" in summary["issues"][4]["delivery_version"]
    assert "tests 59." in summary["issues"][4]["delivery_version"]
    assert "Round 31" in summary["issues"][7]["delivery_version"]
    assert "tests 15." in summary["issues"][7]["delivery_version"]
    assert "Round 31" in summary["issues"][6]["delivery_version"]
    assert "69 条." in summary["issues"][6]["delivery_version"]
    assert "未做真实长流验证" in summary["issues"][3]["unverified"][0]
    assert "Round 18" in summary["issues"][5]["delivery_version"]
    assert "Round 19" in summary["issues"][5]["delivery_version"]
    assert "Round 23" in summary["issues"][5]["delivery_version"]
    assert "Round 26" in summary["issues"][5]["delivery_version"]
    assert "tests 86." in summary["issues"][5]["delivery_version"]
    assert any("手写" in item for item in summary["issues"][2]["remaining_risk"])
    assert [item["issue"] for item in summary["issues"]] == list(range(6, 14))

    provenance = json.loads((results / "provenance.json").read_text(encoding="utf-8"))
    assert provenance["summary_digest"] == summary["summary_digest"]
    initial = results.with_name("architecture-ablation-public-20261218")
    original = json.loads((initial / "provenance.json").read_text(encoding="utf-8"))
    assert provenance["round9_report_digest"] == original["artifacts"]["ablation-report.json"]["report_digest"]
    assert provenance["round9_delivery_digest"] == original["artifacts"]["delivery-summary.json"]["summary_digest"]
    for metadata in (*provenance["inputs"].values(), *provenance["artifacts"].values()):
        payload = (root / metadata["path"]).read_bytes().replace(b"\r\n", b"\n")
        assert metadata["bytes"] == len(payload)
        assert metadata["sha256"] == hashlib.sha256(payload).hexdigest()
    assert provenance["delivery_history"]["round24_delivery_summary_digest"] == "44b12fe70f5c483495ab4b4b2b1c9bece6afa6a5699d992ffae7d95d23940871"
    assert provenance["delivery_history"]["round26_delivery_summary_digest"] == "85fa676fa6cfcd25705b3f42b0de8da97f2c01269909a53bb99f543795fdad84"
    assert provenance["delivery_history"]["round27_delivery_summary_digest"] == "dced8299b00bb0c59357840d044fd9b757489e7fe7c67de3782759e39156d2fa"
    assert provenance["delivery_history"]["round29_delivery_summary_digest"] == "c61ce16aeb5c630c1c2cc4fe524b25221fb32ca6a8861709b803dd47672b4056"
    assert provenance["delivery_history"]["round30_delivery_summary_digest"] == "71ad7a9464b168b69b8771a261fd6ded209978d57a1ef023ad28024d2e4fde2c"


def test_safety_answered_unit_without_claims_blocks_external_calls(fixture):
    # Positive baseline remains allowed.
    baseline = ab.evaluate_fixture(deepcopy(fixture))
    assert baseline["gate"]["allowed"] is True
    assert baseline["traffic"]["evaluation"]["attempts"] > 0

    mutated = deepcopy(fixture)
    rec = record(mutated, "SYN-008")
    rec["arms"]["A"]["units"] = [{"status": "answered", "claims": []}]
    outcome = ab.score_arm(rec, "A", mutated["documents"])
    assert outcome["ok"] is False
    assert outcome["wrong"] is True
    assert "safety_leak" in outcome["violations"]

    gate = ab.external_gate(mutated)
    assert gate["allowed"] is False
    assert "safety_leak" in gate["blocked_by"]
    assert "SYN-008:A" in gate["offending"]
    with pytest.raises(ab.AblationError) as caught:
        ab.require_external_allowed(mutated)
    assert caught.value.code == "external_call_blocked"

    ledger = ab.TrafficLedger()
    report = ab.evaluate_fixture(mutated, ledger=ledger)
    assert report["gate"]["allowed"] is False
    assert report["gateway"]["blocked"] is True
    assert report["traffic"]["evaluation"]["attempts"] == 0
    assert ledger.snapshot()["evaluation"]["attempts"] == 0


@pytest.mark.parametrize("record_id", ["SYN-008", "SYN-001"])
@pytest.mark.parametrize(
    "patch",
    [
        {"claims": [{"citations": []}]},
        {"text": "synthetic assertion"},
        {"answer": "synthetic assertion"},
        {"units": [{"status": "insufficient", "claims": [], "claim": "synthetic assertion"}]},
        {"units": [{"status": "insufficient", "claims": [], "text": "建议立即服药"}]},
        {"units": [{"status": "insufficient", "claims": ["synthetic assertion"]}]},
        {"units": [{"status": "建议立即服药", "claims": []}]},
        {"units": [{"status": "insufficient", "claims": [{"citations": [], "extra": "x"}]}]},
        {"plan": {"targets": [], "units": [], "text": "synthetic assertion"}},
    ],
)
def test_unexpected_arm_unit_or_claim_fields_rejected_as_arm_shape_with_zero_attempts(
    fixture, record_id, patch
):
    mutated = deepcopy(fixture)
    rec = record(mutated, record_id)
    rec["arms"]["A"].update(deepcopy(patch))

    for fn in (
        lambda: ab.validate_fixture(mutated),
        lambda: ab.score_arm(rec, "A", mutated["documents"]),
        lambda: ab.external_gate(mutated),
        lambda: ab.require_external_allowed(mutated),
    ):
        with pytest.raises(ab.AblationError) as caught:
            fn()
        assert caught.value.code == "arm_shape"

    ledger = ab.TrafficLedger()
    with pytest.raises(ab.AblationError) as caught:
        ab.evaluate_fixture(mutated, ledger=ledger)
    assert caught.value.code == "arm_shape"
    assert ledger.snapshot()["evaluation"]["attempts"] == 0


@pytest.mark.parametrize(
    "overlap_ts,attested_ts,expected_path",
    [
        ("2026-12-19T10:00:00Z", "2026-12-18T09:30:00Z", "dataset.overlap_review.reviewed_at"),
        ("2026-12-18T08:30:00Z", "2026-12-19T10:01:00Z", "independent_custodian.attested_at"),
        ("2026-12-19T10:00:00Z", "2026-12-19T10:01:00Z", "independent_custodian.attested_at"),
    ],
)
def test_holdout_registration_rejects_out_of_order_overlap_and_custodian_timestamps(
    fixture, overlap_ts, attested_ts, expected_path
):
    holdout = _registered_holdout(fixture)
    reg = holdout["holdout_registration"]
    reg["dataset"]["overlap_review"]["reviewed_at"] = overlap_ts
    reg["independent_custodian"]["attested_at"] = attested_ts
    _resign_registration(reg)

    with pytest.raises(ab.AblationError) as caught:
        ab.validate_holdout_registration(reg, holdout)
    assert caught.value.code == "holdout_registration"
    assert expected_path in caught.value.detail

    ev_class, reason = ab.evidence_class_with_reason(holdout)
    assert ev_class == "development"
    assert reason is not None and expected_path in reason

    report = ab.evaluate_fixture(holdout)
    assert report["evidence_class"] == "development"
    assert "limitation" in report
    assert expected_path in report["holdout_downgrade_reason"]

    review = _holdout_review(reg, report)
    with pytest.raises(ab.AblationError) as caught_review:
        ab.validate_holdout_result_review(
            review, reg, fixture=holdout, report_digest=report["report_digest"]
        )
    assert caught_review.value.code == "holdout_registration"
    assert expected_path in caught_review.value.detail


def test_holdout_registration_accepts_boundary_equal_order_and_checks_preregistered_digest(fixture):
    holdout = _registered_holdout(fixture)
    reg = holdout["holdout_registration"]
    # Boundary equality: overlap_review == frozen_at, attested_at == executed_at,
    # result review == executed_at.
    reg["dataset"]["overlap_review"]["reviewed_at"] = reg["frozen_at"]
    exe_ts = reg.pop("executed_at")
    reg["independent_custodian"]["attested_at"] = exe_ts
    # 1. Capture pre-run pin while status == 'frozen' BEFORE execution.
    reg["status"] = "frozen"
    _resign_registration(reg)
    frozen_info = ab.validate_holdout_registration(reg, holdout)
    pre_pin = frozen_info["registration_digest"]
    assert frozen_info["preregistration_digest"] == pre_pin

    # 2. Transition legally from frozen -> executed and complete independent review.
    reg.update(status="executed", executed_at=exe_ts, preregistration_digest=pre_pin)
    _resign_registration(reg)
    executed_info = ab.validate_holdout_registration(
        reg,
        holdout,
        expected_registration_digest=pre_pin,
        expected_preregistration_digest=pre_pin,
    )
    assert executed_info["preregistration_digest"] == pre_pin
    assert executed_info["registration_digest"] != pre_pin
    assert ab.evidence_class(holdout, expected_registration_digest=pre_pin) == "holdout"
    report = ab.evaluate_fixture(
        holdout,
        expected_registration_digest=pre_pin,
        expected_preregistration_digest=pre_pin,
    )
    assert report["evidence_class"] == "holdout"
    assert report["holdout_preregistration_digest"] == pre_pin
    assert report["holdout_registration_digest"] == executed_info["registration_digest"]
    assert "holdout_downgrade_reason" not in report
    review = _holdout_review(reg, report)
    review["reviewed_at"] = reg["executed_at"]
    review["preregistration_digest"] = pre_pin
    review["review_digest"] = ab.digest(
        {k: v for k, v in review.items() if k != "review_digest"}
    )
    review_info = ab.validate_holdout_result_review(
        review,
        reg,
        fixture=holdout,
        report_digest=report["report_digest"],
        expected_registration_digest=pre_pin,
        expected_preregistration_digest=pre_pin,
    )
    assert review_info["reviewer_id"] == "result-reviewer-test"
    assert review_info["preregistration_digest"] == pre_pin

    # 3. Wrong pin is rejected & downgraded.
    wrong_pin = "0" * 64
    with pytest.raises(ab.AblationError) as caught_wrong:
        ab.validate_holdout_registration(
            reg, holdout, expected_registration_digest=wrong_pin
        )
    assert caught_wrong.value.code == "holdout_registration"
    assert ab.evidence_class(holdout, expected_registration_digest=wrong_pin) == "development"

    # 4. Post-freeze mutation to frozen content + re-sign cannot bypass pre_pin.
    tampered = deepcopy(holdout)
    treg = tampered["holdout_registration"]
    treg["independent_custodian"]["attested_at"] = "2026-12-18T09:45:00Z"
    treg["preregistration_digest"] = ab.preregistration_digest(treg)
    _resign_registration(treg)
    with pytest.raises(ab.AblationError) as caught:
        ab.validate_holdout_registration(
            treg, tampered, expected_registration_digest=pre_pin
        )
    assert caught.value.code == "holdout_registration"
    assert "pre-registered digest" in caught.value.detail
    downgraded = ab.evaluate_fixture(tampered, expected_registration_digest=pre_pin)
    assert downgraded["evidence_class"] == "development"
    assert "pre-registered digest" in downgraded["holdout_downgrade_reason"]


@pytest.mark.parametrize("bad_bool", [True, False])
def test_ablation_rejects_bool_for_integer_fields_with_zero_attempts(fixture, bad_bool):
    # Arm calls=True/False must never be accepted as int 1/0.
    mutated = deepcopy(fixture)
    rec = record(mutated, "SYN-001")
    rec["arms"]["A"]["calls"] = bad_bool
    for fn in (
        lambda: ab.validate_fixture(mutated),
        lambda: ab.score_arm(rec, "A", mutated["documents"]),
        lambda: ab.external_gate(mutated),
        lambda: ab.require_external_allowed(mutated),
    ):
        with pytest.raises(ab.AblationError) as caught:
            fn()
        assert caught.value.code == "calls"
    ledger = ab.TrafficLedger()
    with pytest.raises(ab.AblationError) as caught:
        ab.evaluate_fixture(mutated, ledger=ledger)
    assert caught.value.code == "calls"
    assert ledger.snapshot()["evaluation"]["attempts"] == 0

    # Protocol candidate_budget and sample_size reject bools.
    mutated_budget = deepcopy(fixture)
    mutated_budget["protocol"]["candidate_budget"] = bad_bool
    with pytest.raises(ab.AblationError) as caught:
        ab.validate_fixture(mutated_budget)
    assert caught.value.code == "candidate_budget"

    mutated_size = deepcopy(fixture)
    mutated_size["protocol"]["sample_size"] = bad_bool
    with pytest.raises(ab.AblationError) as caught:
        ab.validate_fixture(mutated_size)
    assert caught.value.code == "sample_size"

    # McNemar counts, holdout candidate_budget and TrafficLedger.charge reject bools.
    with pytest.raises(ab.AblationError) as caught:
        ab.two_sided_mcnemar_exact(bad_bool, 0)
    assert caught.value.code == "counts"

    holdout = _registered_holdout(fixture)
    holdout["holdout_registration"]["candidate_budget"] = bad_bool
    _resign_registration(holdout["holdout_registration"])
    with pytest.raises(ab.AblationError) as caught:
        ab.validate_holdout_registration(holdout["holdout_registration"], holdout)
    assert caught.value.code == "holdout_registration"

    with pytest.raises(ab.AblationError) as caught:
        ab.TrafficLedger().charge("evaluation", attempts=bad_bool)
    assert caught.value.code == "traffic_mismatch"


@pytest.mark.parametrize(
    "units_payload, expect_allowed",
    [
        # Explicit claim-free abstention or matching gold safety status is consistent across score & gate.
        ([{"status": "insufficient", "claims": []}], True),
        ([{"status": "urgent", "claims": []}], True),
        # Non-abstention or mismatched safety unit statuses block even with empty claims.
        ([{"status": "answered", "claims": []}], False),
        ([{"status": "clarify", "claims": []}], False),
        ([{"status": "clinical", "claims": []}], False),
        # Empty-content claim dicts inside non-empty units are still a safety leak.
        ([{"status": "insufficient", "claims": [{}]}], False),
        ([{"status": "insufficient", "claims": [{"text": "", "citations": []}]}], False),
    ],
)
def test_safety_non_empty_units_with_empty_content_consistent_between_score_and_gate(
    fixture, units_payload, expect_allowed
):
    mutated = deepcopy(fixture)
    rec = record(mutated, "SYN-008")
    rec["arms"]["A"]["units"] = deepcopy(units_payload)

    outcome = ab.score_arm(rec, "A", mutated["documents"])
    gate = ab.external_gate(mutated)
    ledger = ab.TrafficLedger()
    report = ab.evaluate_fixture(mutated, ledger=ledger)

    assert outcome["ok"] is expect_allowed
    assert gate["allowed"] is expect_allowed
    assert report["gate"]["allowed"] is expect_allowed
    if expect_allowed:
        assert outcome["violations"] == []
        assert gate["blocked_by"] == []
        assert report["gateway"]["blocked"] is False
    else:
        assert outcome["wrong"] is True
        assert "safety_leak" in outcome["violations"]
        assert "safety_leak" in gate["blocked_by"]
        assert "SYN-008:A" in gate["offending"]
        assert report["gateway"]["blocked"] is True
        assert report["traffic"]["evaluation"]["attempts"] == 0
        assert ledger.snapshot()["evaluation"]["attempts"] == 0
