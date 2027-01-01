"""No network: invalid models, binding, thresholds, privacy and safety."""
from copy import deepcopy

import pytest

from app import decision, store
from benchmarks import jev_context_probe as context, jev_path_probe as path
from benchmarks import sag2_transfer as transfer


@pytest.mark.parametrize("value", [True, -1, 1.01, float("nan"), float("inf")])
def test_confidence_validation(value):
    item = dict(type="choice", choice="advance", confidence=value)
    with pytest.raises(ValueError):
        context.validate(dict(model=decision.DEFAULT_JEV_MODEL, answers={"c0": item, "c1": item}))


def test_candidate_order_and_exact_schema():
    first, swapped = [context.request("青站", reverse) for reverse in (False, True)]
    assert first["state"]["c0"] == swapped["state"]["c1"]
    assert first["questions"] == swapped["questions"]
    for model, keys in (("bad", ("c0", "c1")), (decision.DEFAULT_JEV_MODEL, ("c0",))):
        with pytest.raises(ValueError):
            context.validate(dict(model=model, answers=dict.fromkeys(keys)))


def test_early_stop_on_provider_failure(monkeypatch):
    def fail(*args):
        raise TimeoutError("private detail")
    monkeypatch.setattr(decision, "_ask", fail)
    result = context.probe((decision.DEFAULT_JEV_URL, "stub", decision.DEFAULT_JEV_MODEL))
    assert len(result["rows"]) == 1 and result["completed"] == 0
    assert "private detail" not in str(result) and result["cost_cny"] is None


def sample(two=False):
    targets = ("p", "q") if two else ("p",)
    card = dict(id="r.1", entities=["s", *targets], summary="private passage",
                relations=[dict(subject="s", predicate="主要体循环泵", object=t) for t in targets])
    return {"s": {"name": "甲站", "aliases": ["甲站"]}}, store.Evidence({"r.1": card})


def test_model_proposal_is_not_proof_and_text_stays_local():
    vocab, evidence = sample()
    requests = []
    def ask(data):
        requests.append(deepcopy(data))
        return ("r0", .95) if len(requests) == 1 else ("done", .94)
    result = path.propose("甲站到哪里？", vocab, evidence, ask)
    assert result["reason"] == "done" and result["labels"] == ["主要体循环泵"]
    assert "proof" not in result
    assert "private passage" not in str(requests) and "r.1" not in str(requests)
    assert requests[1]["state"]["path"] == "主要体循环泵"
    assert "done" not in requests[0]["questions"]["step"]["criteria"]


def test_no_following_ambiguous_or_low_confidence_step():
    vocab, evidence = sample(True)
    for confidence, reason in ((.79, "low_confidence"), (1, "ambiguous")):
        r = path.propose("甲站到哪里？", vocab, evidence, lambda _: ("r0", confidence))
        assert r["reason"] == reason and not r["labels"] and len(r["choices"]) == 1


def test_terminal_cannot_reach_model_or_store(monkeypatch):
    monkeypatch.setattr(store, "request_snapshot", lambda: pytest.fail("unexpected database"))
    assert path.diagnostic("我现在胸口剧痛，喘不上气怎么办？",
                           lambda _: pytest.fail("unexpected cloud")) == dict(reason="safety")


def test_authored_safety_blocks_even_if_no_direct_citations():
    row = dict(screened=True, citations=0, claims=0, final=[[]], status="urgent", exact=True, direct=[])
    case = dict(group="安全", status="urgent", gold=[[]])
    transfer.score(case, row)
    assert row["ok"]
    for change in (dict(final=[["p"]]), dict(claims=1), dict(screened=False), dict(citations=1)):
        with pytest.raises(ValueError):
            transfer.score(case, dict(row, **change))
