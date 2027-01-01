from copy import deepcopy
from types import SimpleNamespace

import pytest

from benchmarks.context_qualification_audit import audit_case, capture, summarize


def sample():
    cards = {
        f"r.{i}": dict(id=f"r.{i}", source="source", revision="r")
        for i in range(1, 5)
    }
    ids = list(cards)
    legacy = [dict(id=i, eligible=n == 0, reasons=[] if n == 0 else ["filtered_out"])
              for n, i in enumerate(ids)]
    verdicts = [
        dict(candidate_id=i, revision="r", eligible=n == 1, hard=n == 2,
             reviewable=n == 3, reason=["other", "supported", "direction_conflict",
                                       "semantic_uncertain"][n], seen_reasons=[])
        for n, i in enumerate(ids)
    ]
    shadow = dict(status="ok", mapping="property_match", verdicts=verdicts,
                  ordered_candidates=[dict(id=i, revision="r") for i in ids],
                  comparison=dict(status="ok"), candidate_order_sha256="digest")
    answer = dict(trace=dict(filter=dict(candidates=legacy), qualification_shadow=shadow))
    return answer, cards


def gold(*options):
    return SimpleNamespace(id="E2-000", status="answered", group="parallel",
                           units=[SimpleNamespace(direct_options=options)])


def test_alternatives_and_model_review_are_distinct():
    answer, cards = sample()
    original = deepcopy(answer)
    captured = capture(answer, cards)
    assert answer == original
    row = audit_case(gold(["source.1", "source.2"], ["source.3"], ["source.4"]),
                     {"stage": "eligibility"}, captured)
    unit, = row["blocked_units"]
    assert [o["classification"] for o in unit["options"]] == [
        "shadow_supports_option", "rejected_option", "semantic_review_option"]
    report = summarize({"eligibility": 1, "pass": 2}, [row])
    assert report["qualification_cases"] == 1
    assert report["blocked_gold_candidate_categories"] == {
        "shadow_eligible": 1, "hard_reject": 1, "semantic_reviewable": 1}
    assert not report["release_authorized"]
    assert report["model_calls"] == 0


@pytest.mark.parametrize("tamper", ["order", "revision", "comparison"])
def test_drift_does_not_become_semantic_review(tamper):
    answer, cards = sample()
    shadow = answer["trace"]["qualification_shadow"]
    if tamper == "order":
        shadow["verdicts"].reverse()
    elif tamper == "revision":
        shadow["ordered_candidates"][1]["revision"] = "wrong"
    else:
        shadow["comparison"]["status"] = "unavailable"
    unit, = capture(answer, cards)
    assert unit["status"] == "unpaired"
    assert all(c["category"] == "unassessed" for c in unit["candidates"])
    row = audit_case(gold(["source.2"]), {"stage": "eligibility"}, [unit])
    assert row["blocked_units"][0]["options"][0]["classification"] == "unassessed_option"


def test_skipped_shadow_and_hard_guard():
    answer, cards = sample()
    answer["trace"]["qualification_shadow"] = dict(status="skipped", reason="unsupported_context")
    unit, = capture(answer, cards)
    assert unit["status"] == "skipped"
    assert unit["reason"] == "unsupported_context"
    answer, cards = sample()
    v = answer["trace"]["qualification_shadow"]["verdicts"][2]
    v["reviewable"] = True
    assert capture(answer, cards)[0]["candidates"][2]["category"] == "hard_reject"


def test_requires_aligned_complete_candidates_and_does_not_change_other_stages():
    answer, cards = sample()
    captured = capture(answer, cards)
    assert audit_case(gold(["source.9"]), {"stage": "planning"}, captured) is None
    with pytest.raises(ValueError, match="complete candidate"):
        audit_case(gold(["source.9"]), {"stage": "eligibility"}, captured)
    with pytest.raises(ValueError, match="blocked subquestion"):
        audit_case(gold(["source.1"]), {"stage": "eligibility"}, captured)
    with pytest.raises(ValueError, match="missing eligibility"):
        summarize({"eligibility": 2}, [])


def test_non_gold_addition_is_not_assumed_correct():
    answer, cards = sample()
    row = audit_case(gold(["source.4"]), {"stage": "eligibility"}, capture(answer, cards))
    assert [c["source_key"] for c in row["blocked_units"][0]["outside_gold_shadow_additions"]] == ["source.2"]
