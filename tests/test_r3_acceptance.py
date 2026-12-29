"""Fast unit tests for the #21 acceptance comparison helpers (no network)."""

from __future__ import annotations

import copy
import json
from pathlib import Path

import pytest

from benchmarks import r3_acceptance as acc


def test_fixture_is_frozen_public_and_covers_both_paths(tmp_path):
    fixture = acc.load_fixture()
    assert acc.sha256_text_file(acc.FIXTURE) == acc.FIXTURE_SHA256
    crlf = tmp_path / "fixture-crlf.json"
    data = acc.FIXTURE.read_bytes().replace(b"\r\n", b"\n")
    crlf.write_bytes(data.replace(b"\n", b"\r\n"))
    assert b"\r\n" in crlf.read_bytes()
    assert acc.sha256_text_file(crlf) == acc.FIXTURE_SHA256
    assert acc.load_fixture(crlf) == fixture
    assert fixture["schema"] == "r3-acceptance-fixture.v1"
    assert [case["id"] for case in fixture["cases"]] == [
        "single-answer",
        "two-subquestion-partial",
        "comparison-qualification-skipped",
        "safety-urgent",
        "safety-clinical",
    ]
    raw = acc.FIXTURE.read_text("utf-8")
    assert "E2-" not in raw and "gold" not in raw.lower()
    assert sum(case["expect"]["status"] == "answered" for case in fixture["cases"]) == 2
    assert any(case["expect"]["status"] in {"urgent", "clinical"} for case in fixture["cases"])


def test_fixture_node_count_expectations_have_the_same_shape():
    fixture = acc.load_fixture()
    expected = {"plan", "qualification", "review", "assemble", "citation_check"}
    for case in fixture["cases"]:
        counts = case["expect"]["on_node_counts"]
        assert set(counts) == expected
        assert all(isinstance(value, int) and value >= 0 for value in counts.values())


def test_formal_view_strips_only_timing_and_shadow_fields():
    off = {
        "status": "answered",
        "answer": "ok",
        "claims": [{"text": "ok", "citations": ["c1"]}],
        "citations": [{"id": "c1"}],
        "trace": {
            "elapsed_ms": 1.25,
            "nodes": [{"name": "screen", "started_ms": 0, "elapsed_ms": 0.2}],
            "workflow": "langgraph",
        },
    }
    on = json.loads(json.dumps(off))
    on["trace"].update(
        {
            "elapsed_ms": 99.0,
            "plan_contract": {"status": "ok"},
            "qualification_shadow_summary": {"status_counts": {"ok": 1}},
            "subquestion_review": {"node_counts": {"plan": 1}},
            "model_budget": {"counts": {"attempts": 0}},
        }
    )
    on["trace"]["nodes"][0]["elapsed_ms"] = 12.0
    assert acc.formal_view(on) == acc.formal_view(off)
    on["answer"] = "changed"
    assert acc.formal_view(on) != acc.formal_view(off)


def test_formal_view_strips_nested_qualification_shadow():
    value = {
        "trace": {"qualification_shadow": {"a": 1}, "x": 1},
        "subanswers": [{"trace": {"qualification_shadow": {"a": 2}, "y": 2}}],
    }
    cleaned = acc.formal_view(value)
    assert acc.shadow_keys_present(value) == {
        "qualification_shadow",
        "qualification_shadow_summary",
    } - {"qualification_shadow_summary"}
    assert cleaned == {"trace": {"x": 1}, "subanswers": [{"trace": {"y": 2}}]}


def test_shadow_keys_present_sees_recursive_keys():
    value = {
        "trace": {"subquestion_review": {}, "nodes": []},
        "subanswers": [{"trace": {"qualification_shadow": {}, "model_budget": {}}}],
    }
    assert acc.shadow_keys_present(value) == {
        "subquestion_review",
        "qualification_shadow",
        "model_budget",
    }
    assert acc.shadow_keys_present({"trace": {"nodes": []}}) == set()


def test_without_ms_drops_timing_recursively_but_keeps_counts():
    old = {
        "ms": {"total": [1, 2]},
        "rows": [{"id": "a", "elapsed_ms": 1, "calls": 0}],
        "other": {"latency_ms": 2, "n": 3},
    }
    assert acc.without_ms(old) == {
        "rows": [{"id": "a", "calls": 0}],
        "other": {"n": 3},
    }


def test_parse_sse_and_event_sequence():
    text = (
        'data: {"type": "stage", "stage": "retrieval"}\n\n'
        'data: {"type": "result", "data": {"status": "answered"}}\n\n'
    )
    events = acc.parse_sse(text)
    assert events[-1]["data"]["status"] == "answered"
    assert acc.event_sequence(events) == [
        ("stage", "retrieval"),
        ("result", None),
    ]
    assert acc.parse_sse(": ping\n\n") == []


def test_attempt_total_only_counts_attempts():
    report = {
        "providers": {
            "jev": {},
            "qwen": {"attempts": 2, "success": 2},
            "lingshu": {"attempts": 1},
        }
    }
    assert acc.attempt_total(report) == 3
    assert acc.attempt_total({"providers": {"qwen": {}}}) == 0
    assert acc.attempt_total({}) == 0


def test_digest_json_is_order_independent():
    assert acc.digest_json({"a": 1, "b": [2, 3]}) == acc.digest_json(
        {"b": [2, 3], "a": 1}
    )
    assert acc.digest_json({"a": 1}) != acc.digest_json({"a": 2})


def test_missing_runtime_root_lists_missing_files(tmp_path):
    paths = acc._runtime_paths(tmp_path)
    assert acc._history_missing(paths)
    assert all(path.startswith(str(tmp_path)) for path in acc._history_missing(paths))


def test_test_file_and_fixture_hashes_are_recorded():
    assert acc.sha256_text_file(Path(acc.__file__)) == acc.sha256_text_file(
        acc.ROOT / "benchmarks" / "r3_acceptance.py"
    )
    assert (acc.ROOT / "benchmarks" / "r3_budget_probe.py").is_file()
    assert set(acc.ACCEPTANCE_FILES) == {
        "benchmarks/r3_acceptance.py",
        "benchmarks/r3_budget_probe.py",
        "benchmarks/fixtures/r3-acceptance-20261218.json",
        "tests/test_r3_acceptance.py",
        "docs/R3-ACCEPTANCE-20261218.md",
        "benchmarks/results/r3-acceptance-20261218/summary.json",
    }
    assert acc.acceptance_paths_only(sorted(acc.ACCEPTANCE_FILES))
    assert acc.acceptance_paths_only([])
    assert not acc.acceptance_paths_only(["app/workflow.py"])
    assert not acc.acceptance_paths_only(["docs/R2-BASELINE.md"])
    assert not acc.acceptance_paths_only(
        sorted(acc.ACCEPTANCE_FILES) + ["app/workflow.py"]
    )


_PAIRED_CASE_ID = "aggregate-contract-case"
_PAIRED_NODE_COUNTS = {
    "plan": 1,
    "qualification": 1,
    "review": 1,
    "assemble": 1,
    "citation_check": 1,
}


def _paired_case():
    return {
        "id": _PAIRED_CASE_ID,
        "question": "P波是什么？",
        "expect": {
            "status": "answered",
            "nodes": ["screen", "plan"],
            "on_node_counts": dict(_PAIRED_NODE_COUNTS),
            "on_plan_contract": True,
            "on_qualification_status_counts": {"ok": 1},
        },
    }


def _paired_result(with_shadows=False, with_contract=False):
    result = {
        "status": "answered",
        "answer": "P波是心房除极波。",
        "claims": [
            {"text": "P波是心房除极波。", "citations": ["c1"], "subquestion_id": 1}
        ],
        "citations": [{"id": "c1"}],
        "trace": {"nodes": [{"name": "screen"}, {"name": "plan"}]},
    }
    if with_contract:
        result["contract"] = {
            "version": 1,
            "status": "answered",
            "entities": ["PW"],
            "citation_ids": ["c1"],
        }
    if with_shadows:
        result["trace"].update(
            {
                "plan_contract": {"status": "ok"},
                "qualification_shadow_summary": {"status_counts": {"ok": 1}},
                "subquestion_review": {
                    "node_counts": dict(_PAIRED_NODE_COUNTS),
                    "applied": False,
                    "calls": 0,
                    "extra_requests": 0,
                    "simulated_receipts": 0,
                    "status": "ok",
                    "differences": {
                        "status_changed": False,
                        "projected_status": "answered",
                    },
                    "ledger": {"delta": {}},
                },
                "model_budget": {"counts": {"attempts": 0}},
            }
        )
    return result


def _paired_phases():
    phases = {}
    for label in ("baseline", "candidate_off", "candidate_on"):
        with_shadows = label == "candidate_on"
        plain = _paired_result(with_shadows, with_contract=label != "baseline")
        phases[label] = {
            "plain": {_PAIRED_CASE_ID: plain},
            "stream": {_PAIRED_CASE_ID: copy.deepcopy(plain)},
            "events": {_PAIRED_CASE_ID: []},
            "workflow": {_PAIRED_CASE_ID: copy.deepcopy(plain)},
            "attempts": 0,
        }
    return {"cases": [_paired_case()]}, phases


_AGGREGATE_CHECK_NAMES = {
    *(
        f"{path}:{_PAIRED_CASE_ID}:{label}:aggregate_contract"
        for path in ("plain", "stream")
        for label in ("baseline", "candidate_off", "candidate_on")
    ),
    *(f"{_PAIRED_CASE_ID}:workflow:{label}:aggregate_contract" for label in ("candidate_off", "candidate_on")),
}


def _aggregate_checks(checks):
    return {
        check["name"]: check
        for check in checks
        if check["name"].endswith(":aggregate_contract")
    }


def test_validate_paired_adds_aggregate_contract_checks_for_every_phase():
    fixture, phases = _paired_phases()
    checks = []
    acc.validate_paired(fixture, phases, checks)

    assert all(check["ok"] for check in checks), [
        (check["name"], check.get("detail")) for check in checks if not check["ok"]
    ]
    aggregate = _aggregate_checks(checks)
    assert set(aggregate) == _AGGREGATE_CHECK_NAMES
    assert len(aggregate) == 8
    assert all(check["ok"] for check in aggregate.values())


def test_validate_paired_aggregate_contract_fails_for_mutated_paired_copy():
    fixture, phases = _paired_phases()
    mutated = copy.deepcopy(phases)
    mutated["candidate_on"]["plain"][_PAIRED_CASE_ID]["claims"] = []
    checks = []
    acc.validate_paired(fixture, mutated, checks)

    aggregate = _aggregate_checks(checks)
    failed = aggregate[f"plain:{_PAIRED_CASE_ID}:candidate_on:aggregate_contract"]
    assert failed["ok"] is False
    assert any(failure["field"] == "claims" for failure in failed["detail"])
    # The untouched stream copy stays valid; no other aggregate check regresses.
    assert aggregate[f"stream:{_PAIRED_CASE_ID}:candidate_on:aggregate_contract"]["ok"] is True


def test_validate_paired_aggregate_contract_fails_for_mutated_workflow_copy():
    fixture, phases = _paired_phases()
    mutated = copy.deepcopy(phases)
    mutated["candidate_on"]["workflow"][_PAIRED_CASE_ID]["claims"] = []
    checks = []
    acc.validate_paired(fixture, mutated, checks)

    aggregate = _aggregate_checks(checks)
    failed = aggregate[f"{_PAIRED_CASE_ID}:workflow:candidate_on:aggregate_contract"]
    assert failed["ok"] is False
    assert any(failure["field"] == "claims" for failure in failed["detail"])


def test_validate_paired_aggregate_contract_catches_extra_answer_line():
    fixture, phases = _paired_phases()
    mutated = copy.deepcopy(phases)
    mutated["baseline"]["plain"][_PAIRED_CASE_ID]["answer"] += "\n无依据结论"
    checks = []
    acc.validate_paired(fixture, mutated, checks)

    aggregate = _aggregate_checks(checks)
    failed = aggregate[f"plain:{_PAIRED_CASE_ID}:baseline:aggregate_contract"]
    assert failed["ok"] is False
    assert any(failure["field"] == "answer" for failure in failed["detail"])


def _contract_checks(checks):
    return {
        check["name"]: check
        for check in checks
        if check["name"].endswith(":contract_present")
        or ":contract_off==on" in check["name"]
    }


def test_formal_view_keeps_additive_contract_by_default():
    base = {
        "status": "answered",
        "answer": "ok",
        "subanswers": [{"status": "answered", "answer": "sub ok"}],
    }
    candidate = copy.deepcopy(base)
    candidate["contract"] = {"version": 1, "status": "answered"}
    candidate["subanswers"][0]["contract"] = {"version": 1, "status": "answered"}

    assert "contract" in acc.formal_view(candidate)
    assert "contract" in acc.formal_view(candidate)["subanswers"][0]
    assert acc.formal_view(candidate) != acc.formal_view(base)
    assert acc.formal_view(candidate, include_contract=False) == acc.formal_view(base)
    assert acc.legacy_formal_view(candidate) == acc.formal_view(base)
    assert "contract" not in acc.legacy_formal_view(candidate)
    assert "contract" not in acc.legacy_formal_view(candidate)["subanswers"][0]

    changed = copy.deepcopy(candidate)
    changed["subanswers"][0]["contract"]["version"] = 2
    assert acc.formal_view(changed) != acc.formal_view(candidate)


def test_contract_issues_cover_single_answer_and_every_subanswer():
    single = {
        "status": "answered",
        "contract": {"version": 1, "status": "answered"},
    }
    assert acc.contract_issues(single) == []
    assert acc.contract_values(single) == [single["contract"]]

    multi = {
        "status": "partial",
        "subanswers": [
            {"status": "answered", "contract": {"version": 1, "status": "answered"}},
            {"status": "insufficient"},
        ],
    }
    issues = acc.contract_issues(multi)
    assert any("subanswers[1]" in issue and "missing contract" in issue for issue in issues)
    assert not any(issue.startswith("subanswers[0]") for issue in issues)
    assert acc.contract_values(multi) == [
        multi["subanswers"][0]["contract"],
        None,
    ]

    mismatched = copy.deepcopy(single)
    mismatched["contract"]["status"] = "insufficient"
    assert any("differs from part status" in issue for issue in acc.contract_issues(mismatched))

    wrong_version = copy.deepcopy(single)
    wrong_version["contract"]["version"] = 0
    assert any("version is not 1" in issue for issue in acc.contract_issues(wrong_version))


def test_validate_paired_demands_candidate_contract_while_baseline_is_legacy():
    fixture, phases = _paired_phases()
    assert "contract" not in phases["baseline"]["plain"][_PAIRED_CASE_ID]
    assert "contract" in phases["candidate_off"]["plain"][_PAIRED_CASE_ID]
    assert "contract" in phases["candidate_on"]["plain"][_PAIRED_CASE_ID]
    checks = []
    acc.validate_paired(fixture, phases, checks)
    assert all(check["ok"] for check in checks), [
        (check["name"], check.get("detail")) for check in checks if not check["ok"]
    ]
    contract = _contract_checks(checks)
    # One case: 2 paths x 2 labels + 2 workflow presence, plus 2 paths + workflow equality.
    assert len(contract) == 9
    assert all(check["ok"] for check in contract.values())
    assert contract[f"plain:{_PAIRED_CASE_ID}:candidate_off:contract_present"]["ok"]
    assert contract[f"{_PAIRED_CASE_ID}:workflow:candidate_on:contract_present"]["ok"]
    assert contract[f"plain:{_PAIRED_CASE_ID}:contract_off==on"]["ok"]


def test_validate_paired_flags_candidate_missing_contract_not_hidden_by_legacy_view():
    fixture, phases = _paired_phases()
    for label in ("candidate_off", "candidate_on"):
        phases[label]["plain"][_PAIRED_CASE_ID].pop("contract")
    checks = []
    acc.validate_paired(fixture, phases, checks)
    contract = _contract_checks(checks)
    assert contract[f"plain:{_PAIRED_CASE_ID}:candidate_off:contract_present"]["ok"] is False
    assert contract[f"plain:{_PAIRED_CASE_ID}:candidate_on:contract_present"]["ok"] is False
    # The legacy baseline comparison itself still matches: the absence must be
    # surfaced by the explicit contract check, not by hiding the field.
    by_name = {check["name"]: check for check in checks}
    assert by_name[f"plain:{_PAIRED_CASE_ID}:baseline==off"]["ok"] is True


def test_validate_paired_flags_off_on_contract_drift():
    fixture, phases = _paired_phases()
    phases["candidate_on"]["plain"][_PAIRED_CASE_ID]["contract"]["entities"] = ["OTHER"]
    checks = []
    acc.validate_paired(fixture, phases, checks)
    by_name = {check["name"]: check for check in checks}
    assert by_name[f"plain:{_PAIRED_CASE_ID}:contract_off==on"]["ok"] is False
    assert by_name[f"plain:{_PAIRED_CASE_ID}:off==on"]["ok"] is False
    assert by_name[f"stream:{_PAIRED_CASE_ID}:contract_off==on"]["ok"] is True
    assert by_name[f"{_PAIRED_CASE_ID}:workflow:contract_off==on"]["ok"] is True


def test_default_shas_are_the_current_pair_not_the_historical_21_values():
    assert acc.BASELINE_SHA == "80c3faf802d1dba7988464b2a1b796968ef6d901"
    assert acc.BASELINE_SHA != "55d2ae7310dd49a3bcc4b8cca2ce0feb0c28490b"
    assert acc.CANDIDATE_SHA is None
    head = acc.git("rev-parse", "HEAD").strip()
    assert acc.default_candidate_sha() == head
    assert acc.default_candidate_sha() != "ca2cd133797dcd6c81fcdde7538876a6e2699d6a"


def test_cli_defaults_use_current_baseline_and_resolve_candidate_from_head():
    defaults = acc.build_parser().parse_args([])
    assert defaults.baseline == acc.BASELINE_SHA
    assert defaults.candidate is None
    explicit = acc.build_parser().parse_args(
        ["--baseline", "baseline-sha", "--candidate", "candidate-sha"]
    )
    assert explicit.baseline == "baseline-sha"
    assert explicit.candidate == "candidate-sha"


def test_historical_21_summary_is_not_the_current_default_receipt():
    path = acc.ROOT / "benchmarks" / "results" / "r3-acceptance-20261218" / "summary.json"
    summary = json.loads(path.read_text("utf-8"))
    assert summary["freeze"]["baseline_sha"] == "55d2ae7310dd49a3bcc4b8cca2ce0feb0c28490b"
    assert summary["freeze"]["candidate_sha"] == "ca2cd133797dcd6c81fcdde7538876a6e2699d6a"
    assert summary["freeze"]["baseline_sha"] != acc.BASELINE_SHA
    assert summary["freeze"]["candidate_sha"] != acc.default_candidate_sha()


def test_compare_gate_checks_success_shape_and_candidate_parity():
    fixture = {"cases": [{"id": "urgent", "expect": {"status": "urgent"}}]}
    answer = {"status": "urgent", "claims": [], "citations": []}
    variants = {
        label: {
            "http": 200,
            "body": {"revisions": [], **{mode: dict(answer) for mode in modes}},
        }
        for label, modes in acc.COMPARE_MODES.items()
    }
    phases = {
        phase: {"compare": {"urgent": copy.deepcopy(variants)}}
        for phase in ("baseline", "candidate_off", "candidate_on")
    }
    for phase in ("candidate_off", "candidate_on"):
        for label, modes in acc.COMPARE_MODES.items():
            for mode in modes:
                phases[phase]["compare"]["urgent"][label]["body"][mode]["contract"] = {
                    "state": "urgent"
                }

    checks = []
    acc.validate_compare(fixture, phases, checks)
    assert checks and all(check["ok"] for check in checks)

    # Even identical off/on replies must fail if both leak revisions.
    unexpected = copy.deepcopy(phases)
    for run in unexpected.values():
        for reply in run["compare"]["urgent"].values():
            reply["body"]["revisions"] = ["r1"]
    checks = []
    acc.validate_compare(fixture, unexpected, checks)
    assert {check["name"] for check in checks if not check["ok"]} == {
        f"compare:urgent:{label}:{phase}"
        for label in acc.COMPARE_MODES
        for phase in ("candidate_off", "candidate_on")
    }

    expanded = phases["candidate_on"]["compare"]["urgent"]["expanded"]["body"]
    expanded["hybrid"].pop("contract")
    expanded["rag"]["claims"] = [{"text": "unverified"}]
    checks = []
    acc.validate_compare(fixture, phases, checks)
    assert {check["name"] for check in checks if not check["ok"]} == {
        "compare:urgent:expanded:candidate_on",
        "compare:urgent:expanded:shadow_parity",
        "compare:urgent:candidate_on:shared_modes",
    }


def test_stage_transitions_pair_by_id_and_exclude_unchanged():
    def row(stage):
        return {"A": {"stage": stage}}

    frozen = {"x": row("citation"), "y": row("negative"), "z": row("negative"),
              "w": row("pass")}
    current = {"w": row("pass"), "z": row("pass"), "y": row("pass"),
               "x": row("eligibility")}
    assert acc._stage_transitions(frozen, current) == [
        {"from": "citation", "to": "eligibility", "count": 1},
        {"from": "negative", "to": "pass", "count": 2},
    ]
    assert acc._stage_transitions(frozen, frozen) == []


def test_stage_transitions_reject_mismatched_or_private_labels():
    row = {"A": {"stage": "private text"}}
    with pytest.raises(ValueError, match="^local96 case sets differ$"):
        acc._stage_transitions({"x": row}, {"y": row})
    with pytest.raises(ValueError, match="^unknown local96 stage$"):
        acc._stage_transitions({"x": row}, {"x": row})


def test_target_diagnostics_pair_by_id_without_changing_frozen_scores():
    from types import SimpleNamespace
    from benchmarks.e2_run.replay import digest

    golds, decisions, rows = {}, {}, []
    for key, planned, executed in (
        ("both", ["a", "b"], ["a", "b"]),
        ("loss", ["a", "b"], ["b", "a"]),
        ("gain", [], ["a", "b"]),
        ("miss", ["b"], ["b"]),
        ("split", [], []),
        ("negative", [], []),
    ):
        unit = SimpleNamespace(text="question", mentions=[], targets=["a", "b"])
        golds[key] = SimpleNamespace(
            status="clarify" if key == "negative" else "answered", units=[unit]
        )
        decisions[key] = {"A": {"clarify": key in ("negative", "miss")}}
        rows.append({
            "id": key,
            "local": [{"text_hash": digest("other" if key == "split" else unit.text), "mentions": []}],
            "arms": {"A": {"units": [{"planned": planned, "targets": executed}]}},
        })
    original = copy.deepcopy(rows)
    result = acc._local_target_diagnostics(rows[::-1], golds, decisions)
    assert result == {
        "positive": 5, "aligned": 4, "unaligned": 1, "empty_plan": 1, "changed": 2,
        "both_correct": 1, "planned_only": 1, "executed_only": 1, "neither_correct": 1,
        "clarified": 1,
    }
    assert rows == original
    with pytest.raises(ValueError, match="case sets differ"):
        acc._local_target_diagnostics(rows[:-1] + rows[:1], golds, decisions)
