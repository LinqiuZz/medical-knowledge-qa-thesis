import sys
from contextlib import nullcontext

import pytest

from app.models import Question
from benchmarks import model_comparison as comparison
from benchmarks.strategies import Trial


@pytest.mark.parametrize(
    "confidence,extra,reason",
    [
        (0.9, {"extra": {}}, "jev_unavailable"),
        (True, {}, "jev_unavailable"),
        ("0.95", {}, "jev_unavailable"),
        (0.69, {}, "jev_low_confidence"),
        (0.70, {}, None),
        (1, {}, None),
    ],
)
def test_adaptive_action_rejects_invalid_choices(
    monkeypatch, confidence, extra, reason
):
    monkeypatch.setenv("TYPESAFE_API_KEY", "fixture")
    trial = Trial("adaptive")
    action = {"type": "choice", "choice": "answer", "confidence": confidence}
    monkeypatch.setattr(
        trial, "post", lambda *_: {"answers": {"action": action, **extra}}
    )
    answer = trial.decide(Question(question="P波是什么"), [], {}, [])
    assert answer == ("clarify" if reason else "answer")
    assert trial.degradations == ([reason] if reason else [])


@pytest.mark.parametrize("degraded", [True, False])
def test_resuming_a_larger_sample_rechecks_all_saved_rows(
    monkeypatch, tmp_path, degraded
):
    path = tmp_path / "progress.json"
    calls = []

    def run_one(trial, case, *_):
        calls.append(case["id"])
        return {
            "id": case["id"],
            "degradations": ["fixture"] if degraded and len(calls) == 1 else [],
        }

    monkeypatch.setenv("TYPESAFE_API_KEY", "fixture")
    monkeypatch.setattr(comparison, "seed", lambda: nullcontext(({}, {})))
    monkeypatch.setattr(comparison.Probe, "services", lambda *_: nullcontext(None))
    monkeypatch.setattr(comparison, "run_one", run_one)
    monkeypatch.setattr(comparison, "summary", lambda rows: {"n": len(rows)})

    for limit in (1, 3, 3):
        monkeypatch.setattr(
            sys,
            "argv",
            ["probe", "--groups", "B", "--out", str(path), "--limit", str(limit)],
        )
        comparison.main()
        report = comparison.read(path)
        record = report["groups"]["B"]
        assert record["status"] == ("degraded" if degraded else "complete")
        assert len(record["rows"]) == len(set(calls)) == len(calls) == limit
        assert record["metrics"]["n"] == limit
        if limit == 3 and degraded:
            # Reopen a legacy checkpoint whose final status was already misreported.
            record["status"] = "complete"
            comparison.save(path, report)
