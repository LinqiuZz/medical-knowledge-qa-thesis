import pytest

from app.chain import Plan, Step
from app.store import Evidence
from benchmarks.contribution_audit import ablate, evaluate, verify_inputs


def card(pid, src, dst=None):
    edges = [dict(subject=src, predicate="R", object=dst)] if dst else []
    return dict(id=pid, entities=[src], kind="definition", relations=edges, summary=pid)


def projection(*extra):
    rows = [card("noise", "X"), card("end", "B"), card("link", "A", "B"), *extra]
    return Evidence({c["id"]: c for c in rows})


plan = Plan((Step("R"),), None)


def test_endpoint_and_stable_order():
    evidence = projection()
    pool = list(evidence)
    arms, reason = ablate(pool, plan, "A", evidence)
    assert reason == "complete"
    assert pool == arms["original"] == ["noise", "end", "link"]
    assert arms["edges"] == ["link", "noise", "end"]
    assert arms["endpoint"] == ["link", "end", "noise"]


def test_fork_outside_pool_and_missing_plan_abstain():
    evidence = projection(card("fork", "A", "Y"))
    pool = ["noise", "end", "link"]
    for candidate in (plan, None):
        arms, reason = ablate(pool, candidate, "A", evidence)
        assert reason in ("missing_or_ambiguous", "no_plan")
        assert all(v == pool for v in arms.values())


def test_reverse_and_missing_endpoint():
    evidence = projection()
    arms, reason = ablate(["noise", "link"], Plan((Step("R", True),), None), "B", evidence)
    assert reason == "complete" and arms["endpoint"] == ["link", "noise"]
    arms, reason = ablate(["noise", "link"], plan, "A", evidence)
    assert reason == "partial" and "end" not in arms["endpoint"]


@pytest.mark.parametrize("pool", [["link", "link"], ["unknown"]])
def test_reject_invalid_pool(pool):
    with pytest.raises(ValueError):
        ablate(pool, plan, "A", projection())


def test_reject_order_drift():
    with pytest.raises(ValueError, match="ordered candidates"):
        verify_inputs("original", {})


def test_report_both_gains_and_regressions():
    rows = {k:{s:dict(keys=["a", "b"], reason="complete",
                      top4=dict(original=["a"], edges=["b"], endpoint=["b"]))
                for s in ["lexical", "sag2"]} for k in ["x", "y"]}
    result = evaluate(rows, {"x":{"a"}, "y":{"b"}})
    assert result["lexical"]["original_to_endpoint"] == dict(gained=["y"], lost=["x"])
