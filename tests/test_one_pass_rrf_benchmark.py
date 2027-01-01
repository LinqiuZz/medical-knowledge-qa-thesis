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



def _trace(bm25, final, eligible=(), triggered=False):
    return {
        "retrieved_by": {"bm25": list(bm25), "vector": [], "graph": []},
        "fusion": {"strategy": "three_way_rrf"} if triggered else {},
        "final_candidates": list(final),
        "evidence_filter": {pid: "eligible" for pid in eligible},
        "retrieval_api_calls": {"jev_route": 0},
    }


def _compound(traces):
    return {
        "status": "answered",
        "trace": {},
        "claims": [],
        "citations": [],
        "subanswers": [
            {"status": "answered", "trace": trace} for trace in traces
        ],
    }


def test_compound_subanswers_are_scored_and_compared_per_unit():
    cards = {
        "p1": {"id": "doc.1", "source": "doc"},
        "p2": {"id": "doc.2", "source": "doc"},
    }
    case = {"id": "H99", "gold": ["doc.1", "doc.2"], "status": "answered"}
    old = one_pass_rrf._score(
        case,
        _compound([
            _trace(["p1"], ["p1"], ("p1",), triggered=True),
            _trace(["p2"], ["p2"], ("p2",)),
        ]),
        cards,
        1.0,
    )
    new = one_pass_rrf._score(
        case,
        _compound([
            _trace(["p1"], ["p1"], ("p1",), triggered=True),
            _trace(["p2", "p1"], ["p2", "p1"], ("p2",)),
        ]),
        cards,
        1.0,
    )
    assert [unit["raw_hits"]["bm25"] for unit in old["subquestions"]] == [
        ["doc.1"],
        ["doc.2"],
    ]
    assert old["raw_union"] == ["doc.1", "doc.2"]
    assert old["final"] == ["doc.1", "doc.2"]
    assert old["eligible"] == ["doc.1", "doc.2"]
    assert old["triggered"] == 1
    assert one_pass_rrf._same_input_units(old, new) == [True, False]
    changed = one_pass_rrf._changed_subquestions(old, new, "H99")
    assert [item["subquestion"] for item in changed] == [2]
    assert changed[0]["old"] == ["doc.2"]
    assert changed[0]["new"] == ["doc.1", "doc.2"]


def test_compound_frozen_case_records_subquestion_stats():
    cases = [case for case in frozen() if case["id"] == "H01"]
    with frozen_database() as (_, cards):
        report = one_pass_rrf.evaluate(cases, cards, ["fusion"], [16])
    item = report["fusion16"]
    assert item["old"]["n"] == 1
    assert item["old"]["subquestions"] == 2
    row = item["rows"][0]
    assert len(row["old"]["subquestions"]) == len(row["new"]["subquestions"]) == 2
    assert all(unit["raw_hits"] for unit in row["old"]["subquestions"])
    assert all(unit["final"] for unit in row["old"]["subquestions"])
    assert item["paired"]["subquestion_units"] == 2
    assert item["paired"]["same_input_units"] == 2

def test_order_drift_in_same_raw_hit_set():
    cards = {k: {"id": k, "source": "s"} for k in ("a", "b")}
    case = dict(id="q", status="answered", gold=[])
    def score(ids):
        return one_pass_rrf._score(case, _compound([_trace(ids, [])]), cards, 0)
    assert one_pass_rrf._same_input_units(score("ab"), score("ba")) == [False]


def test_replaced_invalid_citation_is_a_regression_even_with_equal_counts():
    import pytest

    def row(q, invalid):
        return dict(id=q, invalid_direct=invalid, ok=False, wrong=bool(invalid), gold=["s.1"])
    pairs = []
    for q, before, after in [("x", ["a"], ["b"]), ("y", ["b"], [])]:
        old, new = row(q, before), row(q, after)
        pairs.append(dict(id=q, old=old, new=new, citation_delta=one_pass_rrf._citation_delta(old, new)))
    stats = one_pass_rrf._regressions(pairs)
    assert stats == dict(lost_pass=0, new_wrong_cases=0, added_invalid_direct=1,
                         removed_invalid_direct=2, added_invalid_direct_ids=["x"])
    with pytest.raises(ValueError):
        one_pass_rrf._citation_delta(old, dict(new, gold=[]))
    with pytest.raises(ValueError):
        one_pass_rrf._citation_delta(old, dict(new, id="z"))


def test_unknown_direct_id_is_counted_without_exposing_it():
    raw = "private-value"
    result = _compound([_trace([], [])])
    result["claims"] = [{"text": "claim", "citations": [raw]}]
    score = one_pass_rrf._score(dict(id="x", gold=[], status="answered"), result, {}, 0)
    assert score["wrong"] and not score["ok"]
    assert len(score["invalid_direct"]) == 1 and raw not in repr(score)


def test_strict_cli_writes_report_before_rejecting_drift_or_regressions(monkeypatch, tmp_path):
    from contextlib import nullcontext
    import pytest

    monkeypatch.setattr(one_pass_rrf, "frozen_database", lambda: nullcontext((None, {})))
    monkeypatch.setattr(one_pass_rrf, "frozen", lambda: [{}])
    arm = dict(n=1, passed=0, api_calls=0)
    clean = dict(active=1, final_changed=0, same_input=True, lost_pass=0,
                 new_wrong_cases=0, added_invalid_direct=0)
    for key in ("same_input", "lost_pass", "new_wrong_cases", "added_invalid_direct"):
        pair = {**clean, key: int(not clean[key])}
        report = {"fusion4": dict(old=arm, new=arm, paired=pair)}
        monkeypatch.setattr(one_pass_rrf, "evaluate", lambda *args: report)
        with pytest.raises(SystemExit) as exc:
            one_pass_rrf.main(["--output", str(tmp_path / key), "--fail-on-regression"])
        assert exc.value.code == 1
        assert (tmp_path / key / "one-pass-rrf.json").is_file()
