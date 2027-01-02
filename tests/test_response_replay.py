"""Regression tests for independent plan and evidence interventions."""
import pytest

from benchmarks import response_replay as replay


@pytest.fixture
def compare(monkeypatch):
    def measure(prediction, arm, gold):
        assert arm == "A"
        return dict(ok=prediction["digest"] in {"pass", "other"}, wrong=False)

    monkeypatch.setattr(replay.c.score, "measure", measure)

    def evaluate(states, mutate=None):
        def prediction(digest):
            return dict(digest=digest, arms={"A": dict(ordered_pool=["x"], valid=True)})

        names = ("baseline", "actual", "controlled", "controlled_evidence")
        records = dict(zip(names, map(prediction, states), strict=True))
        if mutate:
            mutate(records)
        return replay._paired_metrics(prediction("base"), records, None)

    return evaluate


def test_identical_plans_can_both_gain_from_evidence(compare):
    scores = compare(["miss", "pass", "miss", "pass"])
    assert scores["actual"]["gained"] == scores["controlled_evidence"]["gained"] == 1
    assert scores["controlled"]["gained"] == scores["plan_with_evidence"]["gained"] == 0


def test_only_combination_recovers_one_case(compare):
    scores = compare(["miss", "miss", "miss", "pass"])
    assert scores["controlled_evidence"]["gained"] == scores["plan_with_evidence"]["gained"] == 1


@pytest.mark.parametrize("states,edge", [
    (["pass", "miss", "pass", "pass"], "baseline -> actual"),
    (["pass", "pass", "miss", "pass"], "baseline -> controlled"),
    (["miss", "miss", "pass", "miss"], "controlled -> controlled_evidence"),
    (["miss", "pass", "miss", "miss"], "actual -> controlled_evidence"),
    (["miss", "pass", "miss", "other"], "actual -> controlled_evidence"),
    (["miss", "pass", "different", "pass"], "baseline -> controlled"),
])
def test_real_regressions_still_fail(compare, states, edge):
    with pytest.raises(ValueError, match=edge):
        compare(states)


@pytest.mark.parametrize("change,error", [
    ({"ordered_pool": ["y"]}, "ordered pool changed"),
    ({"valid": False}, "invalid answer"),
])
def test_arm_integrity(compare, change, error):
    def mutate(records):
        records["actual"]["arms"]["A"].update(change)

    with pytest.raises(ValueError, match=error):
        compare(["pass"] * 4, mutate)
