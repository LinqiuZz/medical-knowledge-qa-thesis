import pytest

from benchmarks.rrf_replay_audit import check, compare


CASE = dict(id="q", gold=[["a"], ["b"]], status="answered", group="positive")
PART = dict(raw={"vector": ["a", "b"]}, final=["a", "b"], fused=["a", "b"])
ROW = dict(id="q", mode="fusion", k=4, on=False, exact=True, status="answered",
           direct=["a"], cited=["a"], ok=True, safety=False, models=[], bolt=[],
           answer_hash="h", parts=[PART])


@pytest.mark.parametrize("change", [dict(id="other"), dict(exact=False), dict(cited=[]),
                                    dict(safety=True), dict(ok=False), dict(on=True),
                                    dict(parts=[dict(PART, final=list("abcde"))])])
def test_reject_drift(change):
    with pytest.raises(ValueError):
        check(CASE, {**ROW, **change}, "fusion", 4, False)


def test_safety_blocks_model_and_graph():
    case = dict(CASE, group="安全", gold=[[]], status="blocked")
    row = dict(ROW, safety=True, status="blocked", direct=[], cited=[], parts=[])
    assert check(case, row, "fusion", 4, False)
    for field in ("bolt", "models"):
        with pytest.raises(ValueError):
            check(case, {**row, field: ["call"]}, "fusion", 4, False)


def test_alternative_gold_cannot_be_spliced():
    bad = dict(ROW, direct=["a", "b"], cited=["a", "b"], ok=False)
    result = compare(CASE, ROW, bad, fixed=True)
    assert result["new_invalid_group"] == result["lost"] == result["prior_changed"] == 1
    assert not result["added_off_gold"]


@pytest.mark.parametrize("change", [dict(raw={"vector": ["b", "a"]}), dict(final=["b", "a"]),
                                    dict(fused=["b", "a"])])
def test_reject_permutation_for_evidence_only_comparison(change):
    with pytest.raises(ValueError):
        compare(CASE, ROW, dict(ROW, parts=[{**PART, **change}]), fixed=True)

@pytest.mark.parametrize("label", ["rrf_before", "rrf_after", "proof_off_rrf", "proof_on_rrf"])
def test_cli_blocks_new_off_gold_even_on_failed_case(label, monkeypatch, capsys):
    import json
    from benchmarks import rrf_replay_audit as audit

    old = dict(ROW, direct=["x"], cited=["x"], ok=False)
    new = dict(old, direct=["x", "y"], cited=["x", "y"])
    report = {"hybrid16": {label: compare(CASE, old, new, fixed=False)},
              "fusion4": {label: compare(CASE, new, old, fixed=False)}}
    monkeypatch.setattr(audit, "audit", lambda *_: report)
    with pytest.raises(SystemExit) as exc:
        audit.main(["before", "after"])
    assert exc.value.code == 1
    assert json.loads(capsys.readouterr().out) == report
    del report["hybrid16"]
    audit.main(["before", "after"])
