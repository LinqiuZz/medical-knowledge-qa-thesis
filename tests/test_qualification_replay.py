"""Tests for the offline fixed-plan qualification replay (issue #8, Round 11)."""

from __future__ import annotations

import copy
import json
import socket
from dataclasses import replace

import pytest

from benchmarks import qualification_replay as replay


def _base():
    return copy.deepcopy(replay.load_fixture())


def _record(fixture, rid):
    return next(item for item in fixture["records"] if item["id"] == rid)


def test_public_fixture_is_synthetic_and_validates():
    fixture = _base()
    assert fixture["fictional"] is True
    assert fixture["evidence_class"] == "synthetic_development"
    assert "not independent holdout" in fixture["limitation"]
    assert len(fixture["records"]) == 11
    assert len({item["id"] for item in fixture["records"]}) == 11
    assert all(item["candidate_budget"] >= len(item["candidates"]) for item in fixture["records"])
    assert all(set(item["gold_eligible_ids"]) <= {c["id"] for c in item["candidates"]} for item in fixture["records"])


def test_replay_is_deterministic_revisible_and_no_network(monkeypatch):
    fixture = _base()
    before = copy.deepcopy(fixture)

    def refuse(*args, **kwargs):
        raise AssertionError("offline replay must not open a socket")

    monkeypatch.setattr(socket, "socket", refuse)
    first = replay.evaluate_fixture(fixture)
    second = replay.evaluate_fixture(fixture)

    assert first == second
    assert fixture == before
    assert first["report_digest"] == "9facd79a206a0e25c7e755571506f87ae6bf9c55122952239ec8b774d3360942"
    assert first["fixture_digest"] == replay.digest(fixture)
    assert replay.verify_report(first, fixture) is True
    tampered = copy.deepcopy(first)
    tampered["summary"]["baseline_strict_ok"] += 1
    assert replay.verify_report(tampered, fixture) is False


def test_replay_has_per_question_and_per_candidate_rows_with_exact_spans():
    report = replay.evaluate_fixture(_base())
    rows = report["records"]
    assert len(rows) == 11
    assert sum(len(row["verdicts"]) for row in rows) == 14
    assert report["summary"]["metrics"]["candidate_count"] == 14

    for row in rows:
        assert [v["candidate_id"] for v in row["verdicts"]] == [
            item["id"] for item in _record(_base(), row["id"])["candidates"]
        ]
        for verdict in row["verdicts"]:
            if verdict["eligible"]:
                assert verdict["span_matches_summary"] is True
                assert verdict["quote"]
                candidate = next(
                    c for c in _record(_base(), row["id"])["candidates"] if c["id"] == verdict["candidate_id"]
                )
                assert candidate["summary"][verdict["start"] : verdict["end"]] == verdict["quote"]
            else:
                assert verdict["span_matches_summary"] is False


def test_replay_keeps_direction_quantity_negation_and_withdrawal_distinct():
    report = replay.evaluate_fixture(_base())
    by_id = {row["id"]: row for row in report["records"]}
    assert by_id["QR-002"]["qualified_eligible_ids"] == ["p2"]
    assert by_id["QR-002"]["verdicts"][0]["reason"] == "direction_conflict"
    assert by_id["QR-002"]["verdicts"][0]["hard"] is True

    assert by_id["QR-003"]["qualified_eligible_ids"] == ["p2"]
    assert by_id["QR-003"]["verdicts"][0]["reason"] == "quantity_conflict"
    assert by_id["QR-004"]["qualified_eligible_ids"] == []
    assert by_id["QR-004"]["verdicts"][0]["reason"] == "negation_conflict"
    assert by_id["QR-005"]["verdicts"][0]["reason"] == "cross_sentence"
    assert by_id["QR-006"]["qualified_eligible_ids"] == []
    assert by_id["QR-006"]["verdicts"][0]["reason"] == "withdrawn"
    assert by_id["QR-006"]["verdicts"][0]["hard"] is True
    assert by_id["QR-007"]["verdicts"][0]["reason"] == "semantic_uncertain"
    assert by_id["QR-007"]["verdicts"][0]["reviewable"] is True
    assert by_id["QR-008"]["verdicts"][0]["reason"] == "ambiguous_relation"
    assert by_id["QR-010"]["verdicts"][0]["reason"] == "ambiguous_subject"


def test_pair_counts_coverage_and_wrong_are_complete():
    summary = replay.evaluate_fixture(_base())["summary"]
    assert summary["baseline_strict_ok"] == 3
    assert summary["qualified_strict_ok"] == 10
    assert summary["paired"] == {
        "both_ok": 2,
        "baseline_only": 1,
        "qualified_only": 8,
        "neither": 0,
        "new_wins": ["QR-002", "QR-003", "QR-004", "QR-005", "QR-006", "QR-007", "QR-008", "QR-010"],
        "regressions": ["QR-009"],
    }
    assert sum(summary["paired"][key] for key in ("both_ok", "baseline_only", "qualified_only", "neither")) == 11
    assert summary["metrics"] == {
        "candidate_count": 14,
        "gold_eligible": 5,
        "baseline_eligible": 11,
        "qualified_eligible": 4,
        "baseline_true_positive": 3,
        "qualified_true_positive": 4,
        "baseline_false_positive": 8,
        "qualified_false_positive": 0,
        "baseline_false_negative": 2,
        "qualified_false_negative": 1,
        "new_coverage": 2,
        "lost_coverage": 1,
        "new_wrong": 0,
        "removed_wrong": 8,
    }
    assert sum(g["new_wins"] for g in summary["by_group"].values()) == 8
    assert sum(g["questions"] for g in summary["by_group"].values()) == 11


def test_paraphrase_regression_is_kept_and_blocks_the_offline_gate():
    report = replay.evaluate_fixture(_base())
    row = {item["id"]: item for item in report["records"]}["QR-009"]
    assert row["baseline_strict_ok"] is True
    assert row["qualified_strict_ok"] is False
    assert row["lost_coverage_ids"] == ["p1"]
    assert row["verdicts"][0]["reason"] == "semantic_uncertain"
    assert report["summary"]["offline_gate"] == {
        "passed": False,
        "blocked_by": ["lost_coverage", "qualified_false_negative"],
        "scope": "synthetic development replay only; never a production switch",
    }
    assert report["summary"]["production_switch_allowed"] is False


def test_absolute_false_positive_blocks_even_when_baseline_is_also_wrong():
    fixture = _base()
    _record(fixture, "QR-001")["gold_eligible_ids"] = []
    _record(fixture, "QR-009")["gold_eligible_ids"] = []
    summary = replay.evaluate_fixture(fixture)["summary"]
    assert summary["metrics"]["new_wrong"] == 0
    assert summary["metrics"]["lost_coverage"] == 0
    assert summary["metrics"]["qualified_false_positive"] == 1
    assert summary["metrics"]["qualified_false_negative"] == 0
    assert summary["offline_gate"]["blocked_by"] == ["qualified_false_positive"]


def test_absolute_false_negative_blocks_without_lost_coverage_or_fn_worsening():
    fixture = _base()
    _record(fixture, "QR-001")["gold_eligible_ids"].append("p2")
    _record(fixture, "QR-009")["baseline_eligible_ids"] = []
    summary = replay.evaluate_fixture(fixture)["summary"]
    assert summary["metrics"]["lost_coverage"] == 0
    assert summary["metrics"]["new_wrong"] == 0
    assert summary["metrics"]["qualified_false_negative"] == 2
    assert (
        summary["metrics"]["qualified_false_negative"]
        <= summary["metrics"]["baseline_false_negative"]
    )
    assert summary["offline_gate"]["blocked_by"] == ["qualified_false_negative"]


@pytest.mark.parametrize(
    "changes, code",
    [
        ({"candidate_budget": 999}, "candidate_budget_changed"),
        ({"candidate_count": 0}, "candidate_count_changed"),
    ],
)
def test_replay_fails_closed_when_result_drops_budget_or_count(monkeypatch, changes, code):
    original = replay.qualify

    def altered(*args, **kwargs):
        return replace(original(*args, **kwargs), **changes)

    monkeypatch.setattr(replay, "qualify", altered)
    with pytest.raises(replay.ReplayError) as caught:
        replay.evaluate_fixture(_base())
    assert caught.value.code == code


@pytest.mark.parametrize(
    "mutate, code",
    [
        (lambda f: f["records"][0].__setitem__("id", f["records"][1]["id"]), "duplicate_record_id"),
        (lambda f: f["records"][0].__setitem__("baseline_eligible_ids", ["nope"]), "baseline_unknown_candidate"),
        (lambda f: f["records"][0].__setitem__("gold_eligible_ids", ["nope"]), "gold_unknown_candidate"),
        (lambda f: f["records"][0].__setitem__("candidate_budget", 1), "candidate_budget"),
        (lambda f: f["records"][0].__setitem__("candidate_budget", True), "candidate_budget"),
        (lambda f: f["records"][0].__setitem__("candidate_budget", False), "candidate_budget"),
        (lambda f: f.__setitem__("fictional", False), "fixture_must_be_fictional"),
        (lambda f: f["records"][0]["candidates"][0].__setitem__("summary", " "), "summary_missing"),
    ],
)
def test_validator_rejects_contract_violations(mutate, code):
    fixture = _base()
    mutate(fixture)
    with pytest.raises(replay.ReplayError) as caught:
        replay.validate_fixture(fixture)
    assert caught.value.code == code


def test_cli_writes_a_verifiable_sealed_report(tmp_path):
    out = tmp_path / "replay.json"
    assert replay.main(["--out", str(out)]) == 0
    report = json.loads(out.read_text(encoding="utf-8"))
    assert report["report_digest"] == "9facd79a206a0e25c7e755571506f87ae6bf9c55122952239ec8b774d3360942"
    assert replay.verify_report(report, _base()) is True


@pytest.mark.parametrize("invalid", [None, "  ", False, 7])
@pytest.mark.parametrize("kind", ["record", "candidate"])
def test_replay_requires_nonblank_string_ids(kind, invalid):
    fixture = _base()
    record = fixture["records"][0]
    item = record if kind == "record" else record["candidates"][1]
    item["id"] = invalid
    with pytest.raises(replay.ReplayError) as caught:
        replay.validate_fixture(fixture)
    assert caught.value.code == f"{kind}_id_missing"


@pytest.mark.parametrize("ids", [(), ("p2",), ("p1", "p1")])
def test_eligible_list_must_match_ordered_verdicts(monkeypatch, ids):
    original = replay.qualify

    def altered(*args, **kwargs):
        return replace(original(*args, **kwargs), eligible_ids=ids)

    monkeypatch.setattr(replay, "qualify", altered)
    with pytest.raises(replay.ReplayError) as caught:
        replay.replay_record(_base()["records"][0])
    assert caught.value.code == "eligible_ids_changed"


@pytest.mark.parametrize("change", [
    {"candidate_id": "p2"},
    {"revision": "other"},
    {"start": 0, "end": 0, "quote": ""},
    {"start": True},
    {"start": -7},
    {"end": 999},
])
def test_invalid_span_does_not_count_as_traceable(monkeypatch, change):
    original = replay.qualify

    def altered(*args, **kwargs):
        result = original(*args, **kwargs)
        first, *rest = result.verdicts
        if first.span is None:
            return result
        span = replace(first.span, **change)
        if "start" in change or "end" in change:
            summary = args[2][0]["summary"]
            span = replace(span, quote=summary[span.start:span.end])
        return replace(result, verdicts=(replace(first, span=span), *rest))

    monkeypatch.setattr(replay, "qualify", altered)
    report = replay.evaluate_fixture(_base())
    assert not report["records"][0]["all_eligible_traceable"]
    assert "untraceable_eligible_span" in report["summary"]["offline_gate"]["blocked_by"]
