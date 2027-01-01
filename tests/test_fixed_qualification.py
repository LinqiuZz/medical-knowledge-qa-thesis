from types import SimpleNamespace as Obj

import pytest

from benchmarks import fixed_qualification as audit, slot_proof as slots


def test_passage_counts_do_not_double_count_subquestions():
    case = dict(id="q", status="answered", group="multi", gold=[["p", "q"]])
    part = dict(final=["p", "q"], filters={"p": "PROPERTY_MISMATCH", "q": "eligible"},
                properties={"p": "subject"})
    row = dict(id="q", parts=[part, part], status="partial", ok=False)
    report = audit.breakdown([case], [row])
    assert report["property_reasons"] == {"subject": 1}
    assert report["total"]["lost"] == 1
    part["filters"]["p"] = "eligible"
    assert audit.breakdown([case], [row])["eligible_failed"] == {"partial": 1}


@pytest.mark.parametrize("size,wide,policy,hits,accepted", [
    (16, True, "local", 1, True), (16, False, "local", 1, False),
    (16, True, "proposal", 1, False), (17, True, "local", 1, False),
    (16, True, "local", 2, False), (16, True, "local", 0, False),
])
def test_only_one_local_certificate_in_registered_pool(monkeypatch, size, wide, policy, hits, accepted):
    cards = [dict(id=str(i), revision="v") for i in range(size)]
    evidence = {c["id"]: c for c in cards}
    q = Obj(question="test", context_entity=None, reply_to=None, attachments=[],
            generator="extract", reviewer="none", decision="local", candidate_limit=16,
            _plan=dict(targets=["x"], query="test", mentions=[]))
    query = Obj(context=[], excluded=[], path=None, scope=None, aspect=None, required=None)
    original = slots.retrieval.Retrieval("context", ["x"], {}, evidence, {}, [], {})
    monkeypatch.setattr(slots.store, "request_snapshot", lambda: [None]*4)
    monkeypatch.setattr(slots.store, "request_active_ids", lambda: {"v"})
    monkeypatch.setattr(slots, "certificate", lambda text, ids, card, *a:
                        "match" if int(card["id"]) >= size-hits else None)
    monkeypatch.setattr(slots.retrieval, "_filter_trace", lambda *a, **k: {})
    trace = dict(evidence_filter=dict.fromkeys(evidence, "PROPERTY_MISMATCH"), candidates={})
    result = slots.rank(lambda *a, **k: original, q, query, Obj(cards=cards), {}, {}, evidence,
                        trace, trial=None, policy=policy, lookup=None, text="test", wide=wide)
    assert result.ranked == ([cards[-1]] if accepted else [])
