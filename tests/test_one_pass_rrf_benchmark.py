"""Smoke coverage for the offline #148 paired benchmark runner."""

from benchmarks import one_pass_rrf
from benchmarks.retrieval import frozen, frozen_database


def test_paired_benchmark_is_deterministic_and_offline():
    cases = frozen()[:4]
    with frozen_database() as (_, cards):
        report = one_pass_rrf.evaluate(cases, cards, ["fusion", "hybrid"], [16])
    for label in ("fusion16", "hybrid16"):
        item = report[label]
        assert item["old"]["n"] == 4
        assert item["paired"]["same_input"] is True
        assert item["old"]["api_calls"] == 0
        assert item["new"]["api_calls"] == 0
