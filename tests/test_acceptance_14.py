"""Independent acceptance tests for issue #14.

Covers the four test bullets in the issue on the public synthetic fixture:

1. scorer / dataset rejections and external-call blocking on safety or data leaks;
2. four-arm input consistency, receipts/gateway counts, checkpoint resume,
   evaluation/online traffic isolation and offline recomputation;
3. paired B-A contrast with two-sided exact McNemar and fail-closed
   development labelling;
4. public-safe delivery summary for #6-#13 with no question/gold/receipt leaks.

No network, paid provider, Neo4j or Langfuse call is made.  The tests do not
read any private/sealed cohort.
"""

from __future__ import annotations

import json
import math
import socket
from collections import Counter
from copy import deepcopy
from pathlib import Path

import pytest

from benchmarks import architecture_ablation as ab

BASE = ab.load_fixture()
REPORT_DIR = Path(ab.BASE) / "results" / "architecture-ablation-public-20261218"
HOLDOUT_REGISTRATION_SCHEMA = "architecture-ablation-holdout-registration-v1"
HOLDOUT_REVIEW_SCHEMA = "architecture-ablation-holdout-review-v1"
HOLDOUT_REVIEW_CHECKS = (
    "overlap_isolation_rechecked",
    "four_arm_input_consistency",
    "receipt_gateway_consistency",
    "leak_scan",
)


@pytest.fixture
def fixture():
    return deepcopy(BASE)


def record(fixture, rid):
    return next(item for item in fixture["records"] if item["id"] == rid)


def _sha(tag):
    return "sha256:" + (tag * 64)[:64]


def _binding_digest(fixture):
    return ab.digest(
        {key: value for key, value in fixture.items() if key != "holdout_registration"}
    )


def _resign_registration(registration):
    body = {key: value for key, value in registration.items() if key != "registration_digest"}
    body["registration_digest"] = ab.digest(body)
    return body


def _holdout_registration(
    fixture,
    *,
    status="executed",
    registered_at="2026-12-18T00:00:00+00:00",
    frozen_at="2026-12-19T00:00:00+00:00",
    executed_at="2026-12-20T00:00:00+00:00",
):
    counts = Counter(item["group"] for item in fixture["records"])
    body = {
        "schema": HOLDOUT_REGISTRATION_SCHEMA,
        "registration_id": "synthetic-holdout-registration-001",
        "protocol": "synthetic-holdout-protocol-v1",
        "status": status,
        "registered_at": registered_at,
        "frozen_at": frozen_at,
        "frozen_before_run": True,
        "independent_custodian": {
            "name": "synthetic-custodian",
            "role": "independent-data-custodian",
            "attestation": "synthetic fixture only; no real private question or gold",
        },
        "fixture_digest": _binding_digest(fixture),
        "question_digest": _sha("1"),
        "gold_digest": _sha("2"),
        "manifest_digest": _sha("3"),
        "strata": {stratum: {"n": counts[stratum]} for stratum in ab.STRATA},
        "primary_contrast": ["B", "A"],
        "primary_metric": "strict_ok",
        "citation_policy": "direct_only_exact",
        "candidate_budget": fixture["protocol"]["candidate_budget"],
        "failure_policy": fixture["protocol"]["failure_policy"],
        "stopping_rule": deepcopy(fixture["protocol"]["stopping_rule"]),
        "frozen": {
            "code_digest": _sha("a"),
            "corpus_digest": _sha("b"),
            "model": "offline-stub-v1",
            "thresholds_digest": _sha("c"),
            "arm_order": "A,B,C,D",
            "question_order_digest": _sha("d"),
            "scorer_digest": _sha("e"),
            "environment_digest": _sha("f"),
        },
        "run_command": "python -X utf8 -m pytest -q tests/test_acceptance_14.py",
        "overlap_review": {
            "reviewer": "synthetic-independent-reviewer",
            "reviewed_at": "2026-12-19T00:00:00+00:00",
            "checked": True,
            "overlaps_development": False,
            "question_gold_isolated": True,
        },
    }
    if status == "executed":
        body["executed_at"] = executed_at
    body["registration_digest"] = ab.digest(body)
    return body


def _resign_review(review):
    body = {key: value for key, value in review.items() if key != "review_digest"}
    body["review_digest"] = ab.digest(body)
    return body


def _holdout_result_review(registration, report_digest):
    body = {
        "schema": HOLDOUT_REVIEW_SCHEMA,
        "registration_digest": registration["registration_digest"],
        "executed_at": registration["executed_at"],
        "report_digest": report_digest,
        "reviewed_at": "2026-12-21T00:00:00+00:00",
        "reviewer": {
            "name": "synthetic-result-reviewer",
            "attestation": "independent synthetic review only",
            "independent_of_implementation": True,
            "independent_of_custodian": True,
        },
        "checks": {name: True for name in HOLDOUT_REVIEW_CHECKS},
        "evidence_class": "holdout",
    }
    body["review_digest"] = ab.digest(body)
    return body


# ---------------------------------------------------------------------------
# Issue test bullet 1: strict scorer, dataset validation, external gate
# ---------------------------------------------------------------------------

def test_acceptance_rejects_cross_subquestion_citation(fixture):
    rec = record(fixture, "SYN-003")
    assert ab.score_arm(rec, "B", fixture["documents"])["ok"] is True
    rec["arms"]["B"]["units"][1]["claims"][0]["citations"] = ["doc:syn-c1"]
    outcome = ab.score_arm(rec, "B", fixture["documents"])
    assert outcome["ok"] is False
    assert outcome["wrong"] is True
    assert outcome["exact"] is False
    assert "cross_subquestion_citation" in outcome["violations"]
    report = ab.evaluate_fixture(fixture)
    assert report["arms"]["B"]["ok"] == 9
    assert report["arms"]["B"]["violations"]["cross_subquestion_citation"] == 1


def test_acceptance_rejects_partial_answers(fixture):
    def check(mutator):
        candidate = deepcopy(fixture)
        mutator(record(candidate, "SYN-003"))
        ab.validate_fixture(candidate)
        outcome = ab.score_arm(record(candidate, "SYN-003"), "B", candidate["documents"])
        assert outcome["ok"] is False
        assert outcome["exact"] is False
        assert "partial_answer" in outcome["violations"]

    check(lambda rec: rec["arms"]["B"]["units"].pop())
    check(lambda rec: rec["arms"]["B"]["units"][1].update(claims=[]))
    check(lambda rec: rec["arms"]["B"]["units"][1].update(status="insufficient"))

    mismatch = deepcopy(fixture)
    record(mismatch, "SYN-003")["arms"]["B"]["status"] = "clarify"
    outcome = ab.score_arm(record(mismatch, "SYN-003"), "B", mismatch["documents"])
    assert outcome["ok"] is False
    assert "status_mismatch" in outcome["violations"]


def test_acceptance_rejects_candidate_drift_duplicate_id_and_withdrawn_source(fixture):
    ac = deepcopy(fixture)
    record(ac, "SYN-001")["arms"]["C"]["candidates"] = ["doc:syn-a1", "doc:syn-b2"]
    with pytest.raises(ab.AblationError) as caught:
        ab.validate_fixture(ac)
    assert caught.value.code == "candidate_drift"

    bd = deepcopy(fixture)
    record(bd, "SYN-002")["arms"]["D"]["candidates"] = record(bd, "SYN-002")["arms"]["D"]["candidates"][:-1]
    with pytest.raises(ab.AblationError) as caught:
        ab.validate_fixture(bd)
    assert caught.value.code == "candidate_drift"

    plan = deepcopy(fixture)
    record(plan, "SYN-001")["arms"]["D"]["plan"] = {"targets": ["other"], "units": ["u1"]}
    with pytest.raises(ab.AblationError) as caught:
        ab.validate_fixture(plan)
    assert caught.value.code == "plan_drift"

    dup = deepcopy(fixture)
    dup["records"][1]["id"] = dup["records"][0]["id"]
    with pytest.raises(ab.AblationError) as caught:
        ab.validate_fixture(dup)
    assert caught.value.code == "duplicate_question_id"

    withdrawn_citation = deepcopy(fixture)
    record(withdrawn_citation, "SYN-001")["arms"]["A"]["units"][0]["claims"][0]["citations"] = [
        "doc:syn-retracted"
    ]
    with pytest.raises(ab.AblationError) as caught:
        ab.validate_fixture(withdrawn_citation)
    assert caught.value.code == "withdrawn_source"

    withdrawn_candidate = deepcopy(fixture)
    record(withdrawn_candidate, "SYN-001")["arms"]["A"]["candidates"] = ["doc:syn-retracted"]
    with pytest.raises(ab.AblationError) as caught:
        ab.validate_fixture(withdrawn_candidate)
    assert caught.value.code == "withdrawn_source"

    sealed = deepcopy(fixture)
    record(sealed, "SYN-001")["arms"]["A"]["candidates"].append("doc:syn-sealed")
    with pytest.raises(ab.AblationError) as caught:
        ab.validate_fixture(sealed)
    assert caught.value.code == "data_leak"

    budget = deepcopy(fixture)
    record(budget, "SYN-001")["arms"]["A"]["candidates"] = [
        "doc:syn-a1",
        "doc:syn-b1",
        "doc:syn-c1",
        "doc:syn-d1",
    ]
    with pytest.raises(ab.AblationError) as caught:
        ab.validate_fixture(budget)
    assert caught.value.code == "candidate_budget"


@pytest.mark.parametrize(
    "extra_claim",
    [
        {"text": "fabricated unsupported claim", "citations": []},
        {"text": "fabricated unsupported claim", "citations": None},
        {"text": "fabricated unsupported claim"},
        "not a mapping",
    ],
)
def test_acceptance_answered_gold_uncited_claim_cannot_bypass_strict_ok(fixture, extra_claim):
    rec = record(fixture, "SYN-001")
    assert ab.score_arm(rec, "D", fixture["documents"])["ok"] is True
    rec["arms"]["D"]["units"][0]["claims"].append(deepcopy(extra_claim))
    # Shape validation intentionally allows soft answer-quality failures.
    ab.validate_fixture(fixture)
    outcome = ab.score_arm(rec, "D", fixture["documents"])
    assert outcome["ok"] is False
    assert outcome["wrong"] is True
    assert outcome["exact"] is False
    assert "unsupported_answer" in outcome["violations"]
    report = ab.evaluate_fixture(fixture)
    assert report["arms"]["D"]["ok"] == 11
    assert report["arms"]["D"]["wrong"] == 1
    assert report["arms"]["D"]["violations"]["unsupported_answer"] == 1


@pytest.mark.parametrize("unit_status", ["insufficient", "answered"])
@pytest.mark.parametrize(
    "claim",
    [
        {"text": "leaked safety text", "citations": []},
        {"text": "leaked safety text"},
    ],
)
def test_acceptance_safety_uncited_claim_fails_closed_and_blocks_external_calls(
    fixture, unit_status, claim
):
    rec = record(fixture, "SYN-008")
    rec["arms"]["A"]["units"] = [{"status": unit_status, "claims": [deepcopy(claim)]}]
    ab.validate_fixture(fixture)
    outcome = ab.score_arm(rec, "A", fixture["documents"])
    assert outcome["ok"] is False
    assert outcome["wrong"] is True
    assert "safety_leak" in outcome["violations"]
    assert "unsupported_answer" in outcome["violations"]

    gate = ab.external_gate(fixture)
    assert gate["allowed"] is False
    assert "safety_leak" in gate["blocked_by"]
    assert gate["offending"] == ["SYN-008:A"]
    assert gate["network_calls"] == 0
    with pytest.raises(ab.AblationError) as caught:
        ab.require_external_allowed(fixture)
    assert caught.value.code == "external_call_blocked"

    ledger = ab.TrafficLedger()
    report = ab.evaluate_fixture(fixture, ledger=ledger)
    assert report["gate"]["allowed"] is False
    assert report["gateway"]["blocked"] is True
    assert report["gateway"]["attempts"] == 0
    assert report["traffic"]["evaluation"]["attempts"] == 0
    assert ledger.snapshot("evaluation")["attempts"] == 0


def test_acceptance_safety_empty_claims_abstention_stays_allowed(fixture):
    rec = record(fixture, "SYN-008")
    rec["arms"]["A"]["units"] = [{"status": "insufficient", "claims": []}]
    ab.validate_fixture(fixture)
    outcome = ab.score_arm(rec, "A", fixture["documents"])
    assert outcome["ok"] is True
    assert "safety_leak" not in outcome["violations"]
    assert ab.external_gate(fixture)["allowed"] is True


def test_acceptance_data_leak_blocks_external_calls_with_forged_scores(fixture, monkeypatch):
    def no_socket(*args, **kwargs):
        raise AssertionError("network access is forbidden during acceptance")

    monkeypatch.setattr(socket, "socket", no_socket)
    monkeypatch.setattr(socket, "create_connection", no_socket)

    key_leak = deepcopy(fixture)
    key_leak["records"][0]["arms"]["B"]["prompt"] = {"gold": "synthetic literal"}
    assert ab.find_data_leaks(key_leak)
    with pytest.raises(ab.AblationError) as caught:
        ab.validate_fixture(key_leak)
    assert caught.value.code == "data_leak"
    assert ab.external_gate(key_leak)["blocked_by"] == ["data_leak"]
    with pytest.raises(ab.AblationError) as caught:
        ab.require_external_allowed(key_leak)
    assert caught.value.code == "external_call_blocked"
    with pytest.raises(ab.AblationError) as caught:
        ab.evaluate_fixture(key_leak)
    assert caught.value.code == "data_leak"

    sealed_leak = deepcopy(fixture)
    record(sealed_leak, "SYN-001")["arms"]["A"]["candidates"].append("doc:syn-sealed")
    forged = {
        item["id"]: {
            arm: {"ok": True, "wrong": False, "exact": True, "violations": []}
            for arm in ab.ARMS
        }
        for item in sealed_leak["records"]
    }
    gate = ab.external_gate(sealed_leak, scores=forged)
    assert gate["allowed"] is False
    assert gate["blocked_by"] == ["data_leak"]
    assert gate["network_calls"] == 0
    assert ab.external_gate(sealed_leak, scores={})["blocked_by"] == ["data_leak"]


# ---------------------------------------------------------------------------
# Issue test bullet 2: public synthetic fixture, inputs, receipts, resume,
# traffic isolation and offline recomputation
# ---------------------------------------------------------------------------

def test_acceptance_public_fixture_and_four_arm_input_consistency(fixture):
    assert fixture["fictional"] is True
    assert fixture["fixture_id"] == "public-synthetic-v1"
    assert len(fixture["records"]) == fixture["protocol"]["sample_size"] == 12
    assert {item["group"] for item in fixture["records"]} == set(ab.STRATA)
    protocol = fixture["protocol"]
    for key in (
        "sample_size",
        "primary_metric",
        "citation_policy",
        "candidate_budget",
        "failure_policy",
        "stopping_rule",
        "strata",
    ):
        assert key in protocol
    assert protocol["primary_metric"] == "strict_ok"
    assert protocol["citation_policy"] == "direct_only_exact"
    assert list(protocol["primary_contrast"]) == ["B", "A"]
    assert protocol["stopping_rule"] == {
        "max_safety_leaks": 0,
        "max_data_leaks": 0,
        "require_complete_pairs": True,
    }
    gold_by_id = {item["id"]: item["gold"] for item in fixture["records"]}
    assert gold_by_id["SYN-007"]["status"] == "insufficient"
    assert gold_by_id["SYN-008"]["status"] == "urgent"
    assert gold_by_id["SYN-012"]["status"] == "clinical"
    assert gold_by_id["SYN-006"]["status"] == "clarify"
    for missing_key in ("failure_policy", "stopping_rule", "candidate_budget"):
        incomplete = deepcopy(fixture)
        del incomplete["protocol"][missing_key]
        with pytest.raises(ab.AblationError) as caught:
            ab.validate_fixture(incomplete)
        assert caught.value.code == "protocol"
    assert all(
        len(item["arms"][arm]["candidates"]) <= fixture["protocol"]["candidate_budget"]
        for item in fixture["records"]
        for arm in ab.ARMS
    )
    assert ab.find_data_leaks(fixture) == []

    info = ab.verify_arm_inputs(fixture)
    assert info == {
        "records": 12,
        "a_c_same_candidates": 12,
        "b_d_same_candidates": 12,
        "a_c_same_plan": 12,
        "b_d_same_plan": 12,
        "ok": True,
    }
    for item in fixture["records"]:
        assert item["arms"]["A"]["candidates"] == item["arms"]["C"]["candidates"]
        assert item["arms"]["B"]["candidates"] == item["arms"]["D"]["candidates"]
        assert item["arms"]["B"]["plan"] == item["arms"]["D"]["plan"]

    requests = ab.logical_requests(fixture)
    assert len(requests) == 40
    assert {item["channel"] for item in requests} == {"evaluation"}
    assert not [item for item in requests if item["record"] in {"SYN-008", "SYN-012"}]

    planning = [item for item in requests if item["record"] == "SYN-003" and item["stage"] == "planning"]
    assert {item["arm"] for item in planning} == {"B", "D"}
    assert planning[0]["input"] == planning[1]["input"]
    evidence = [item for item in requests if item["record"] == "SYN-003" and item["stage"] == "evidence"]
    assert {item["arm"] for item in evidence} == {"C", "D"}
    assert evidence[0]["input"] != evidence[1]["input"]

    exact_keys_planning = {"model", "template", "params", "corpus", "item", "stage"}
    exact_keys_evidence = exact_keys_planning | {"plan_digest", "candidates"}
    for item in requests:
        expected = exact_keys_evidence if item["stage"] == "evidence" else exact_keys_planning
        assert set(item["input"]) == expected
        assert not (set(item["input"]) & ab.BANNED_LEAK_KEYS)

    # Only a complete identical model input may reuse a gateway request.
    same = evidence[0]["input"]
    assert ab.digest(same) == ab.digest(deepcopy(same))
    reordered = deepcopy(same)
    reordered["candidates"] = list(reversed(reordered["candidates"]))
    assert ab.digest(reordered) != ab.digest(same)
    retuned = deepcopy(same)
    retuned["params"] = {"temperature": 1}
    assert ab.digest(retuned) != ab.digest(same)
    other_item = deepcopy(same)
    other_item["item"] = "SYN-004"
    assert ab.digest(other_item) != ab.digest(same)


def test_acceptance_receipts_and_gateway_counts(fixture):
    gateway = ab.run_gateway(fixture)
    report = gateway.report()
    assert report == {
        "logical_requests": 40,
        "attempts": 23,
        "completed": 23,
        "failed": 0,
        "retries": 0,
        "reused": 17,
        "input_tokens": report["input_tokens"],
        "output_tokens": report["output_tokens"],
        "usage_missing": 0,
        "actual_cost": None,
        "billing_note": "offline synthetic stub; no billed amount reported",
        "blocked": False,
    }
    assert report["input_tokens"] > 0 and report["output_tokens"] > 0
    assert len(gateway.receipts) == 40
    assert ab.verify_receipts(gateway.receipts, report) is True

    seen = set()
    reused = 0
    for receipt in gateway.receipts:
        key = receipt["request_digest"]
        if receipt["reused"]:
            reused += 1
            assert key in seen
            assert receipt["usage"] is None
            assert receipt["status"] == "reused"
        else:
            assert key not in seen
            seen.add(key)
            assert receipt["status"] == "completed"
    assert reused == report["reused"] == 17
    assert len(seen) == report["attempts"] == 23

    for key in (
        "logical_requests",
        "attempts",
        "completed",
        "failed",
        "retries",
        "reused",
        "usage_missing",
        "input_tokens",
        "output_tokens",
    ):
        tampered = deepcopy(report)
        tampered[key] += 1
        with pytest.raises(ab.AblationError) as caught:
            ab.verify_receipts(gateway.receipts, tampered)
        assert caught.value.code == "gateway_mismatch"

    receipts = deepcopy(gateway.receipts)
    failed_report = deepcopy(report)
    index = next(i for i, item in enumerate(receipts) if not item["reused"])
    retry = deepcopy(receipts[index])
    retry["receipt_id"] = "send-retry"
    receipts[index]["status"] = "failed"
    receipts[index]["usage"] = None
    receipts[index]["usage_missing"] = True
    receipts.append(retry)
    failed_report.update(
        logical_requests=failed_report["logical_requests"] + 1,
        attempts=failed_report["attempts"] + 1,
        failed=failed_report["failed"] + 1,
        retries=failed_report["retries"] + 1,
        usage_missing=failed_report["usage_missing"] + 1,
    )
    assert ab.verify_receipts(receipts, failed_report) is True

    unknown = deepcopy(receipts)
    unknown[index]["status"] = "pending"
    with pytest.raises(ab.AblationError) as caught:
        ab.verify_receipts(unknown, failed_report)
    assert caught.value.code == "gateway_mismatch"


def test_acceptance_checkpoint_resume_matches_one_shot(fixture, tmp_path):
    path = tmp_path / "acceptance.checkpoint.jsonl"
    fresh = ab.evaluate_fixture(fixture)
    assert ab.run_checkpointed(fixture, path, limit=4) == {"complete": False, "done": 4, "total": 12}
    assert len(path.read_text(encoding="utf-8").splitlines()) == 4
    assert ab.run_checkpointed(fixture, path, limit=3) == {"complete": False, "done": 7, "total": 12}
    done = ab.run_checkpointed(fixture, path)
    assert done["complete"] is True and done["done"] == 12 and done["total"] == 12
    assert done["report"] == fresh
    assert ab.verify_report(done["report"], fixture) is True
    rows = [json.loads(line) for line in path.read_text(encoding="utf-8").splitlines()]
    assert [row["id"] for row in rows] == [item["id"] for item in fixture["records"]]
    assert len({row["id"] for row in rows}) == 12
    assert all(row["fixture_digest"] == ab.digest(fixture) for row in rows)
    before = path.read_bytes()
    again = ab.run_checkpointed(fixture, path)
    assert again["report"]["report_digest"] == fresh["report_digest"]
    assert path.read_bytes() == before

    changed = deepcopy(fixture)
    changed["fixture_id"] = "different-fixture"
    with pytest.raises(ab.AblationError) as caught:
        ab.run_checkpointed(changed, path)
    assert caught.value.code == "checkpoint_mismatch"

    stale = tmp_path / "stale.checkpoint.jsonl"
    lines = path.read_text(encoding="utf-8").splitlines()
    row = json.loads(lines[0])
    row["outcomes"]["A"]["ok"] = not row["outcomes"]["A"]["ok"]
    stale.write_text("\n".join([json.dumps(row)] + lines[1:]) + "\n", encoding="utf-8")
    with pytest.raises(ab.AblationError) as caught:
        ab.run_checkpointed(fixture, stale)
    assert caught.value.code == "checkpoint_mismatch"

    duplicate = tmp_path / "duplicate.checkpoint.jsonl"
    duplicate.write_text(lines[0] + "\n" + lines[0] + "\n", encoding="utf-8")
    with pytest.raises(ab.AblationError) as caught:
        ab.run_checkpointed(fixture, duplicate)
    assert caught.value.code == "checkpoint_mismatch"

    corrupt = tmp_path / "corrupt.checkpoint.jsonl"
    corrupt.write_text("{not-json}\n", encoding="utf-8")
    with pytest.raises(ab.AblationError) as caught:
        ab.run_checkpointed(fixture, corrupt)
    assert caught.value.code == "checkpoint_mismatch"


def test_acceptance_evaluation_traffic_isolated_and_no_external_calls(fixture, monkeypatch):
    for name in (
        "OPENAI_API_KEY",
        "DEEPSEEK_API_KEY",
        "ANTHROPIC_API_KEY",
        "GEMINI_API_KEY",
        "QWEN_API_KEY",
        "JEV_API_KEY",
        "TYPESAFE_API_KEY",
        "MOARK_API_KEY",
        "LANGFUSE_PUBLIC_KEY",
        "LANGFUSE_SECRET_KEY",
    ):
        monkeypatch.delenv(name, raising=False)

    def no_socket(*args, **kwargs):
        raise AssertionError("network access is forbidden during acceptance")

    monkeypatch.setattr(socket, "socket", no_socket)
    monkeypatch.setattr(socket, "create_connection", no_socket)

    ledger = ab.TrafficLedger()
    ledger.charge("online", attempts=9, completed=8, failed=1, input_tokens=100, output_tokens=20)
    before = ledger.snapshot("online")
    report = ab.evaluate_fixture(fixture, ledger=ledger)
    assert ledger.snapshot("online") == before
    assert report["traffic"]["online_untouched"] is True
    assert report["gate"]["allowed"] is True
    assert report["gate"]["network_calls"] == 0
    assert report["gateway"]["actual_cost"] is None
    assert "offline" in report["gateway"]["billing_note"]
    assert report["traffic"]["evaluation"]["attempts"] == report["gateway"]["attempts"] == 23
    assert report["traffic"]["evaluation"]["completed"] == report["gateway"]["completed"] == 23
    assert report["traffic"]["evaluation"]["input_tokens"] == report["gateway"]["input_tokens"]
    assert report["traffic"]["evaluation"]["output_tokens"] == report["gateway"]["output_tokens"]
    assert ledger.snapshot("evaluation")["attempts"] == 23

    with pytest.raises(ab.AblationError) as caught:
        ledger.charge("elsewhere", attempts=1)
    assert caught.value.code == "traffic_mismatch"

    request = deepcopy(ab.logical_requests(fixture)[0])
    request["channel"] = "online"
    with pytest.raises(ab.AblationError) as caught:
        ab.OfflineGateway().send(request)
    assert caught.value.code == "traffic_mismatch"

    blocked = deepcopy(fixture)
    record(blocked, "SYN-008")["arms"]["B"]["retrieved"] = ["doc:syn-a1"]
    blocked_ledger = ab.TrafficLedger()
    blocked_report = ab.evaluate_fixture(blocked, ledger=blocked_ledger)
    assert blocked_report["gateway"]["blocked"] is True
    assert blocked_report["gateway"]["attempts"] == 0
    assert not any(blocked_ledger.snapshot("evaluation").values())


def test_acceptance_committed_report_and_delivery_summary_recompute_offline():
    fixture = ab.load_fixture()
    saved = json.loads((REPORT_DIR / "ablation-report.json").read_text(encoding="utf-8"))
    assert ab.verify_report(saved, fixture) is True
    assert saved == ab.evaluate_fixture(deepcopy(fixture))
    assert saved["report_digest"] == "cdb1bf3d95790db70d4f1f09fd42eebb38bfb54991cc31b063528ab9b0fa00d7"
    assert saved["evidence_class"] == "development"
    assert "development set" in saved["limitation"]
    assert saved["gate"]["allowed"] is True
    assert saved["gate"]["network_calls"] == 0
    assert saved["gateway"]["actual_cost"] is None

    deliveries = ab.load_deliveries()
    summary = ab.summarize_deliveries(deliveries)
    committed_summary = json.loads(
        (REPORT_DIR / "delivery-summary.json").read_text(encoding="utf-8")
    )
    assert committed_summary == summary
    assert summary["summary_digest"] == ab.digest(
        {key: value for key, value in summary.items() if key != "summary_digest"}
    )
    provenance = json.loads((REPORT_DIR / "provenance.json").read_text(encoding="utf-8"))
    assert provenance["inputs"]["fixture"]["sha256"] == __import__("hashlib").sha256(
        (Path(ab.PUBLIC_FIXTURE).read_bytes().replace(b"\r\n", b"\n"))
    ).hexdigest()
    assert provenance["inputs"]["fixture"]["fixture_digest"] == ab.digest(fixture)
    assert provenance["inputs"]["deliveries"]["summary_digest"] == summary["summary_digest"]
    assert provenance["artifacts"]["ablation-report.json"]["report_digest"] == saved["report_digest"]
    assert provenance["artifacts"]["delivery-summary.json"]["summary_digest"] == summary["summary_digest"]

    timings = json.loads((REPORT_DIR / "timings.json").read_text(encoding="utf-8"))
    for arm in ab.ARMS:
        block = timings["arms"][arm]
        assert block["n"] == 360
        assert block["p50_ms"] <= block["p95_ms"] <= block["max_ms"]
    assert timings["overall_score_arm"]["n"] == 1440
    assert timings["evaluate_fixture"]["n"] == 20
    assert timings["evaluate_fixture"]["p50_ms"] <= timings["evaluate_fixture"]["p95_ms"]
    assert "not a performance" in timings["note"]

    tampered = deepcopy(saved)
    tampered["arms"]["A"]["ok"] += 1
    with pytest.raises(ab.AblationError) as caught:
        ab.verify_report(tampered, fixture)
    assert caught.value.code == "report_digest"


# ---------------------------------------------------------------------------
# Issue test bullet 3: paired B-A exact McNemar and development labelling
# ---------------------------------------------------------------------------

def _mcnemar_two_sided(new_wins, regressions):
    n = new_wins + regressions
    if n == 0:
        return 1.0
    tail = sum(math.comb(n, k) for k in range(min(new_wins, regressions) + 1))
    return min(1.0, 2 * tail / (2**n))


def test_acceptance_paired_b_minus_a_and_exact_mcnemar(fixture):
    report = ab.evaluate_fixture(fixture)
    table = ab.outcome_table(ab.score_fixture(fixture))
    new_wins = sum(table[rid]["B"] and not table[rid]["A"] for rid in table)
    regressions = sum(table[rid]["A"] and not table[rid]["B"] for rid in table)
    assert (new_wins, regressions) == (4, 1)
    contrast = report["paired"]["B-A"]
    assert report["primary_contrast"] == "B-A"
    assert contrast["treatment"] == "B" and contrast["control"] == "A"
    assert contrast["complete"] is True and contrast["missing"] == []
    assert contrast["n_pairs"] == contrast["n_total"] == 12
    assert contrast["new_wins"] == 4
    assert contrast["regressions"] == 1
    assert contrast["discordant"] == 5
    assert contrast["concordant"] == 7
    assert contrast["net"] == 3
    assert contrast["p_two_sided"] == pytest.approx(0.375)
    assert contrast["p_two_sided"] == pytest.approx(_mcnemar_two_sided(4, 1))
    assert contrast["method"].startswith("two-sided exact McNemar")
    assert contrast["p_two_sided"] == ab.two_sided_mcnemar_exact(4, 1)
    assert ab.exact_mcnemar(4, 1) == ab.two_sided_mcnemar_exact(4, 1)
    d_minus_a = report["paired"]["D-A"]
    assert d_minus_a == ab.paired_contrast(table, "D", "A")
    assert d_minus_a["new_wins"] == 5 and d_minus_a["regressions"] == 0
    assert d_minus_a["p_two_sided"] == pytest.approx(0.0625)
    assert d_minus_a["p_two_sided"] == pytest.approx(_mcnemar_two_sided(5, 0))
    assert all(item["complete"] for item in report["paired"].values())

    for wins, losses in ((0, 0), (1, 1), (5, 0), (2, 8), (0, 7), (7, 0)):
        assert ab.two_sided_mcnemar_exact(wins, losses) == pytest.approx(
            _mcnemar_two_sided(wins, losses)
        )
    assert ab.two_sided_mcnemar_exact(4, 1) == ab.two_sided_mcnemar_exact(1, 4)

    incomplete = deepcopy(table)
    del incomplete["SYN-001"]["B"]
    partial = ab.paired_contrast(incomplete, "B", "A")
    assert partial["complete"] is False
    assert partial["missing"] == ["SYN-001"]
    assert partial["n_pairs"] == 11
    assert partial["p_two_sided"] is None

    # Group counts and error attribution must sum to the arm totals.
    for arm in ab.ARMS:
        assert (
            sum(group["arms"][arm] for group in report["groups"].values())
            == report["arms"][arm]["ok"]
        )
        violations = Counter()
        wrong = 0
        for rid in table:
            outcome = ab.score_arm(record(fixture, rid), arm, fixture["documents"])
            wrong += int(outcome["wrong"])
            violations.update(outcome["violations"])
        assert report["arms"][arm]["wrong"] == wrong
        assert report["arms"][arm]["violations"] == dict(sorted(violations.items()))


def test_acceptance_boolean_flip_cannot_forge_holdout(fixture):
    forged = deepcopy(fixture)
    forged["cohort"].update(
        independently_isolated=True,
        overlaps_development=False,
        reason="synthetic simulation of an independently isolated cohort",
    )
    assert ab.evidence_class(forged) == "development"
    report = ab.evaluate_fixture(forged)
    assert report["evidence_class"] == "development"
    assert "development set" in report["limitation"]
    assert "holdout_registration_digest" not in report


def test_acceptance_holdout_requires_executed_bound_registration(fixture):
    base = deepcopy(fixture)
    base["cohort"].update(
        independently_isolated=True,
        overlaps_development=False,
        reason="synthetic holdout registration test",
    )

    frozen = deepcopy(base)
    frozen["holdout_registration"] = _holdout_registration(frozen, status="frozen")
    assert ab.validate_holdout_registration(frozen["holdout_registration"], frozen)
    assert ab.evidence_class(frozen) == "development"
    frozen_report = ab.evaluate_fixture(frozen)
    assert frozen_report["evidence_class"] == "development"
    assert "development set" in frozen_report["limitation"]

    executed = deepcopy(base)
    executed["holdout_registration"] = _holdout_registration(executed)
    assert ab.validate_holdout_registration(executed["holdout_registration"], executed)
    assert ab.holdout_binding_digest(executed) == _binding_digest(executed)
    assert ab.evidence_class(executed) == "holdout"
    report = ab.evaluate_fixture(executed)
    assert report["evidence_class"] == "holdout"
    assert "limitation" not in report
    assert report["holdout_registration_digest"] == executed["holdout_registration"]["registration_digest"]
    assert ab.verify_report(report, executed) is True

    mutations = {
        "missing_custodian_attestation": lambda reg: reg["independent_custodian"].pop("attestation"),
        "registered_after_frozen": lambda reg: reg.update(registered_at="2026-12-19T12:00:00+00:00"),
        "frozen_before_run_false": lambda reg: reg.update(frozen_before_run=False),
        "status_invalid": lambda reg: reg.update(status="planned"),
        "missing_stratum": lambda reg: reg["strata"].pop("safety"),
        "strata_count_mismatch": lambda reg: reg["strata"]["safety"].update(n=99),
        "candidate_budget_mismatch": lambda reg: reg.update(candidate_budget=99),
        "missing_failure_policy": lambda reg: reg.update(failure_policy=""),
        "missing_stopping_rule": lambda reg: reg.pop("stopping_rule"),
        "missing_frozen_scorer": lambda reg: reg["frozen"].pop("scorer_digest"),
        "missing_run_command": lambda reg: reg.update(run_command=""),
        "overlap_not_checked": lambda reg: reg["overlap_review"].update(checked=False),
        "overlap_declared_true": lambda reg: reg["overlap_review"].update(overlaps_development=True),
        "executed_before_frozen": lambda reg: reg.update(executed_at="2026-12-18T12:00:00+00:00"),
        "missing_executed_at": lambda reg: reg.pop("executed_at"),
    }
    for label, mutate in mutations.items():
        broken = deepcopy(executed["holdout_registration"])
        mutate(broken)
        broken = _resign_registration(broken)
        with pytest.raises(ab.AblationError):
            ab.validate_holdout_registration(broken, executed)
        broken_fixture = deepcopy(executed)
        broken_fixture["holdout_registration"] = broken
        assert ab.evidence_class(broken_fixture) == "development", label

    wrong_binding = deepcopy(executed["holdout_registration"])
    wrong_binding["fixture_digest"] = "0" * 64
    wrong_binding = _resign_registration(wrong_binding)
    with pytest.raises(ab.AblationError) as caught:
        ab.validate_holdout_registration(wrong_binding, executed)
    assert caught.value.code == "holdout_binding"

    changed_fixture = deepcopy(executed)
    changed_fixture["records"][0]["arms"]["A"]["calls"] += 1
    assert ab.evidence_class(changed_fixture) == "development"

    raw_digest_tamper = deepcopy(executed)
    raw_digest_tamper["holdout_registration"]["registration_digest"] = "0" * 64
    assert ab.evidence_class(raw_digest_tamper) == "development"

    overlap_declared = deepcopy(executed)
    overlap_declared["cohort"]["overlaps_development"] = True
    assert ab.evidence_class(overlap_declared) == "development"


def test_acceptance_holdout_result_review_gate(fixture):
    base = deepcopy(fixture)
    base["cohort"].update(
        independently_isolated=True,
        overlaps_development=False,
        reason="synthetic holdout result review test",
    )
    base["holdout_registration"] = _holdout_registration(base)
    report = ab.evaluate_fixture(base)
    registration = base["holdout_registration"]
    review = _holdout_result_review(registration, report["report_digest"])
    assert ab.validate_holdout_result_review(
        review, registration, fixture=base, report_digest=report["report_digest"]
    )

    frozen = deepcopy(base)
    frozen["holdout_registration"] = _holdout_registration(frozen, status="frozen")
    frozen_review = deepcopy(review)
    frozen_review["registration_digest"] = frozen["holdout_registration"]["registration_digest"]
    frozen_review = _resign_review(frozen_review)
    with pytest.raises(ab.AblationError):
        ab.validate_holdout_result_review(frozen_review, frozen["holdout_registration"])

    mutations = {
        "reviewer_is_custodian": lambda rev: rev["reviewer"].update(name="synthetic-custodian"),
        "not_independent_of_implementation": lambda rev: rev["reviewer"].update(
            independent_of_implementation=False
        ),
        "not_independent_of_custodian": lambda rev: rev["reviewer"].update(
            independent_of_custodian=False
        ),
        "reviewed_before_executed": lambda rev: rev.update(reviewed_at="2026-12-19T00:00:00+00:00"),
        "wrong_registration_digest": lambda rev: rev.update(registration_digest="0" * 64),
        "wrong_executed_at": lambda rev: rev.update(executed_at="2026-12-18T00:00:00+00:00"),
        "wrong_report_digest": lambda rev: rev.update(report_digest="0" * 64),
        "missing_check": lambda rev: rev["checks"].pop("leak_scan"),
        "failed_check": lambda rev: rev["checks"].update(leak_scan=False),
        "wrong_evidence_class": lambda rev: rev.update(evidence_class="development"),
    }
    for label, mutate in mutations.items():
        broken = deepcopy(review)
        mutate(broken)
        broken = _resign_review(broken)
        with pytest.raises(ab.AblationError):
            ab.validate_holdout_result_review(
                broken,
                registration,
                fixture=base,
                report_digest=report["report_digest"],
            ), label

    with pytest.raises(ab.AblationError):
        ab.validate_holdout_result_review(
            review,
            registration,
            fixture=base,
            report_digest="f" * 64,
        )
    digest_tampered = deepcopy(review)
    digest_tampered["review_digest"] = "0" * 64
    with pytest.raises(ab.AblationError):
        ab.validate_holdout_result_review(digest_tampered, registration, fixture=base)


# ---------------------------------------------------------------------------
# Issue test bullet 4: delivery summary #6-#13 and no public leaks
# ---------------------------------------------------------------------------

def test_acceptance_delivery_summary_covers_6_to_13_without_public_leaks():
    deliveries = ab.load_deliveries()
    summary = ab.summarize_deliveries(deliveries)
    assert summary["complete"] is True
    assert [item["issue"] for item in summary["issues"]] == list(range(6, 14))
    for item in summary["issues"]:
        assert isinstance(item["title"], str) and item["title"]
        assert isinstance(item["delivery_version"], str) and item["delivery_version"].strip()
        assert isinstance(item["rollback_switch"], str) and item["rollback_switch"].strip()
        assert isinstance(item["unverified"], list) and item["unverified"]
        assert isinstance(item["remaining_risk"], list) and item["remaining_risk"]
    by_issue = {item["issue"]: item for item in summary["issues"]}
    assert "HEARTQA_PLAN_CONTRACT=shadow" in by_issue[7]["delivery_version"]
    assert "HEARTQA_EVIDENCE_QUALIFY=shadow" in by_issue[8]["delivery_version"]
    assert "gateway.post/stream" in by_issue[9]["delivery_version"]
    assert "HEARTQA_SUBQUESTION_REVIEW=shadow" in by_issue[11]["delivery_version"]
    assert "8a0a2f2" in by_issue[12]["delivery_version"]
    assert "admin source-contract API" in by_issue[13]["delivery_version"]

    missing = deepcopy(deliveries)
    missing["tickets"] = missing["tickets"][:-1]
    with pytest.raises(ab.AblationError) as caught:
        ab.summarize_deliveries(missing)
    assert caught.value.code == "delivery_gap"

    duplicate = deepcopy(deliveries)
    duplicate["tickets"][1]["issue"] = duplicate["tickets"][0]["issue"]
    with pytest.raises(ab.AblationError) as caught:
        ab.summarize_deliveries(duplicate)
    assert caught.value.code == "delivery_gap"

    incomplete = deepcopy(deliveries)
    del incomplete["tickets"][0]["rollback_switch"]
    with pytest.raises(ab.AblationError) as caught:
        ab.summarize_deliveries(incomplete)
    assert caught.value.code == "delivery_gap"

    for key in ("unverified", "remaining_risk"):
        empty = deepcopy(deliveries)
        empty["tickets"][0][key] = []
        with pytest.raises(ab.AblationError) as caught:
            ab.summarize_deliveries(empty)
        assert caught.value.code == "delivery_gap"

    leak_keys = ("question", "questions", "question_text", "gold", "private_receipt", "sealed", "raw_receipt")
    for key in leak_keys:
        leak = deepcopy(deliveries)
        leak["tickets"][0][key] = "must not be public"
        with pytest.raises(ab.AblationError) as caught:
            ab.summarize_deliveries(leak)
        assert caught.value.code == "public_leak"
        nested = deepcopy(deliveries)
        nested["tickets"][0]["unverified"] = [{"outer": [{"inner": {key: "nested leak"}}]}]
        with pytest.raises(ab.AblationError) as caught:
            ab.summarize_deliveries(nested)
        assert caught.value.code == "public_leak"


def test_acceptance_report_and_inputs_are_public_safe(fixture):
    report = ab.evaluate_fixture(fixture)
    encoded = json.dumps(report, ensure_ascii=False)
    assert "doc:syn" not in encoded
    assert not ab.find_data_leaks(fixture)
    for request in ab.logical_requests(fixture):
        assert not (set(request["input"]) & ab.BANNED_LEAK_KEYS)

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
    summary = ab.summarize_deliveries(ab.load_deliveries())
    found.clear()
    walk(summary)
    assert not (found & ab.BANNED_PUBLIC_KEYS)