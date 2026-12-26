"""Acceptance tests for the opt-in subquestion evidence review from issue #11."""

from copy import deepcopy
from types import SimpleNamespace

import pytest

from app import review_assembly as ra
from app import subquestion_review as sr
from app.qualification import HARD_REASONS


def candidate(cid, *, entities=("A",), summary=None, role="direct", **extra):
    data = {
        "id": cid,
        "entities": list(entities),
        "summary": summary if summary is not None else f"{cid} 的说明。",
        "role": role,
    }
    data.update(extra)
    return data


def one_answer(sid="s1", cid="p1", *, entity="A", text=None, **extra):
    text = text or f"{entity} 的阈值为 5。"
    data = {
        "id": sid,
        "question": f"{entity} 的阈值是多少？",
        "required": True,
        "target_entities": [entity],
        "candidates": [candidate(cid, entities=[entity], summary=text)],
        "claims": [{"text": text, "citations": [cid]}],
        "status": "answered",
    }
    data.update(extra)
    return data


def conflict_sub(sid="s1"):
    """Baseline answers using c1; both direct candidates need semantic review."""
    return {
        "id": sid,
        "question": "A 的阈值是多少？",
        "required": True,
        "target_entities": ["A"],
        "candidates": [
            candidate("c1", summary="A 的阈值为 5。", semantic_conflict=True),
            candidate("c2", summary="A 的阈值为 7。", semantic_conflict=True),
            candidate("c3", summary="A 的阈值为 6。"),
        ],
        "claims": [{"text": "A 的阈值为 5。", "citations": ["c1"]}],
        "status": "answered",
    }


def renamed_conflict_sub(sid):
    """A conflict fixture whose candidate ids are unique per subquestion."""
    part = conflict_sub(sid)
    rename = {c["id"]: f"{sid}-{c['id']}" for c in part["candidates"]}
    for item in part["candidates"]:
        item["id"] = rename[item["id"]]
    part["claims"][0]["citations"] = [rename["c1"]]
    return part


def chain_sub(*, complete=True):
    candidates = [
        candidate("d1", entities=["D"], summary="D 是链的终点。"),
        candidate("e1", entities=["A"], summary="A 连接到 B。", role="support"),
        candidate("e2", entities=["B"], summary="B 连接到 C。", role="support"),
        candidate("e3", entities=["C"], summary="C 连接到 D。", role="support"),
    ]
    paths = [
        {"from": "A", "to": "B", "support": "e1"},
        {"from": "B", "to": "C", "support": "e2"},
        {"from": "C", "to": "D", "support": "e3"},
    ]
    if not complete:
        paths = [paths[0], paths[2]]
    return {
        "id": "chain",
        "question": "A 到 D 的链是什么？",
        "target_entities": ["D"],
        "required_entities": ["D"],
        "required_paths": [["A", "B", "C", "D"]],
        "paths": paths,
        "candidates": candidates,
        "claims": [{"text": "D 是链的终点。", "citations": ["d1"]}],
        "status": "answered",
    }


def comparison_sub(*, include_second=True):
    candidates = [
        candidate("pa", entities=["A"], summary="A 是左侧结构。"),
        candidate("pb", entities=["B"], summary="B 是右侧结构。"),
    ]
    claims = [{"text": "A 是左侧结构。", "citations": ["pa"]}]
    if include_second:
        claims.append({"text": "B 是右侧结构。", "citations": ["pb"]})
    return {
        "id": "cmp",
        "question": "比较 A 与 B。",
        "target_entities": ["A", "B"],
        "required_entities": ["A", "B"],
        "candidates": candidates,
        "claims": claims,
        "status": "answered",
    }


def by_id(result):
    return {part["id"]: part for part in result["subanswers"]}


# ---------------------------------------------------------------------------
# Acceptance cases from issue #11 Tests (1)
# ---------------------------------------------------------------------------


def test_basic_answer_is_verified_and_strictly_passes():
    result = sr.aggregate([one_answer()], citation_budget=4)
    assert result["status"] == "answered"
    assert result["strict_pass"] is True
    assert result["partial"] is False
    assert result["citation_count"] == 1
    assert result["citations"] == ["p1"]
    assert result["coverage"]["complete"] is True
    assert result["mis_citations"] == []
    part = result["subanswers"][0]
    assert part["direct_citations"] == ["p1"]
    assert part["claims"] == [{"text": "A 的阈值为 5。", "citations": ["p1"]}]
    assert part["reason"] is None


def test_two_subquestions_only_one_answered_is_partial():
    answered = one_answer("s1", "p1", entity="甲")
    missing = {
        "id": "s2",
        "question": "乙的阈值是多少？",
        "required": True,
        "target_entities": ["乙"],
        "candidates": [candidate("p2", entities=["乙"], summary="乙的阈值为 7。")],
        "claims": [],
        "status": "insufficient",
        "reason": "baseline_no_evidence",
    }
    result = sr.aggregate([answered, missing], citation_budget=4)
    assert result["status"] == "partial"
    assert result["strict_pass"] is False
    assert result["partial"] is True
    assert result["coverage"]["answered"] == 1
    assert result["coverage"]["required_total"] == 2
    assert result["coverage"]["required_answered"] == 1
    assert result["coverage"]["complete"] is False
    assert result["subanswers"][1]["reason"] == "baseline_no_evidence"
    assert [claim["text"] for claim in result["claims"]] == ["甲 的阈值为 5。"]


def test_two_subquestions_citing_each_others_evidence_are_cross_mis_citations():
    s1 = one_answer("s1", "p1", entity="甲")
    s2 = one_answer("s2", "p2", entity="乙")
    s1["claims"] = [{"text": "甲 的阈值为 5。", "citations": ["p2"]}]
    s2["claims"] = [{"text": "乙 的阈值为 5。", "citations": ["p1"]}]
    result = sr.aggregate([s1, s2], citation_budget=4)
    assert result["status"] == "insufficient"
    assert result["strict_pass"] is False
    assert result["claims"] == []
    assert result["mis_citation_count"] == 2
    assert {issue["reason"] for issue in result["mis_citations"]} == {
        "cross_subquestion_citation"
    }
    assert {part["reason"] for part in result["subanswers"]} == {
        "cross_subquestion_citation"
    }
    assert {issue["subquestion_id"] for issue in result["mis_citations"]} == {
        "s1",
        "s2",
    }


def test_same_source_cited_twice_is_deduplicated_against_budget():
    part = one_answer("s1", "p1")
    part["claims"] = [
        {"text": "A 的阈值为 5。", "citations": ["p1"]},
        {"text": "A 的阈值为 5。", "citations": ["p1"]},
    ]
    result = sr.aggregate([part], citation_budget=1)
    assert result["status"] == "answered"
    assert len(result["claims"]) == 2
    assert result["citation_count"] == 1
    assert result["subanswers"][0]["direct_citations"] == ["p1"]


def test_shared_citation_budget_demotes_the_overflowing_subquestion():
    parts = [
        one_answer("s1", "p1", entity="甲"),
        one_answer("s2", "p2", entity="乙"),
        one_answer("s3", "p3", entity="丙"),
    ]
    result = sr.aggregate(parts, citation_budget=2)
    assert result["status"] == "partial"
    assert result["citation_count"] == 2
    assert result["coverage"]["answered"] == 2
    overflow = by_id(result)["s3"]
    assert overflow["status"] == "insufficient"
    assert overflow["reason"] == "citation_budget"
    assert overflow["claims"] == []
    assert result["citations"] == ["p1", "p2"]


def test_three_hop_missing_middle_evidence_is_insufficient():
    result = sr.aggregate([chain_sub(complete=False)], citation_budget=4)
    assert result["status"] == "insufficient"
    part = result["subanswers"][0]
    assert part["status"] == "insufficient"
    assert part["reason"] == "missing_hop"
    assert part["claims"] == []
    assert part["issues"][0]["hop"] == ["B", "C"]
    assert part["support_paths"] == []


def test_complete_three_hop_path_records_support_separately_from_direct_budget():
    result = sr.aggregate([chain_sub(complete=True)], citation_budget=1)
    assert result["status"] == "answered"
    assert result["strict_pass"] is True
    assert result["citation_count"] == 1
    part = result["subanswers"][0]
    assert part["direct_citations"] == ["d1"]
    assert part["support_citations"] == ["e1", "e2", "e3"]
    assert len(part["support_paths"]) == 3
    assert all("citations" not in edge for edge in part["support_paths"])


@pytest.mark.parametrize(
    ("role", "reason"),
    [("support", "support_only"), ("background", "background_only")],
)
def test_support_and_background_edges_cannot_be_direct_evidence(role, reason):
    part = one_answer("s1", "e1", text="A 的阈值为 5。")
    part["candidates"][0]["role"] = role
    result = sr.aggregate([part], citation_budget=4)
    assert result["status"] == "insufficient"
    assert result["subanswers"][0]["reason"] == reason
    assert result["claims"] == []
    assert result["mis_citation_count"] == 1


def test_comparison_missing_one_side_is_insufficient():
    result = sr.aggregate([comparison_sub(include_second=False)], citation_budget=4)
    part = result["subanswers"][0]
    assert result["status"] == "insufficient"
    assert part["reason"] == "comparison_missing_side"
    assert part["issues"][0]["missing_entities"] == ["B"]
    assert part["claims"] == []


def test_comparison_with_both_sides_answered_passes():
    result = sr.aggregate([comparison_sub(include_second=True)], citation_budget=2)
    assert result["status"] == "answered"
    assert result["citation_count"] == 2
    assert result["subanswers"][0]["direct_citations"] == ["pa", "pb"]


def test_background_material_is_recorded_separately_from_direct_evidence():
    part = one_answer()
    part["candidates"].append(
        candidate("bg", role="background", summary="A 的背景资料。")
    )
    result = sr.aggregate([part], citation_budget=1)
    assert result["status"] == "answered"
    subanswer = result["subanswers"][0]
    assert subanswer["background"] == ["bg"]
    assert subanswer["direct_citations"] == ["p1"]
    assert subanswer["claims"][0]["citations"] == ["p1"]


def test_single_required_entity_missing_is_insufficient():
    part = one_answer()
    part["required_entities"] = ["B"]
    result = sr.aggregate([part], citation_budget=4)
    assert result["status"] == "insufficient"
    assert result["subanswers"][0]["reason"] == "missing_required_entity"
    assert result["subanswers"][0]["issues"][0]["missing_entities"] == ["B"]


def test_missing_or_unknown_claim_citation_is_rejected():
    no_citation = one_answer()
    no_citation["claims"] = [{"text": "A 的阈值为 5。", "citations": []}]
    result = sr.aggregate([no_citation], citation_budget=4)
    assert result["subanswers"][0]["reason"] == "missing_citation"
    assert result["claims"] == []

    unknown = one_answer()
    unknown["claims"] = [{"text": "A 的阈值为 5。", "citations": ["ghost"]}]
    result = sr.aggregate([unknown], citation_budget=4)
    assert result["subanswers"][0]["reason"] == "unknown_citation"
    assert result["mis_citations"][0]["citation"] == "ghost"


def test_unanswered_dependency_blocks_dependent_without_inference():
    bridge = one_answer("s1", "p1", entity="甲")
    bridge["status"] = "insufficient"
    bridge["reason"] = "baseline_no_evidence"
    bridge["claims"] = []
    dependent = one_answer("s2", "p2", entity="乙")
    dependent["depends_on"] = ["s1"]
    result = sr.aggregate([dependent, bridge], citation_budget=4)
    assert result["status"] == "insufficient"
    assert result["claims"] == []
    blocked = by_id(result)["s2"]
    assert blocked["status"] == "insufficient"
    assert blocked["reason"] == "dependency_unanswered"
    assert blocked["issues"][0]["unmet"] == ["s1"]
    assert blocked["direct_citations"] == []
    assert by_id(result)["s1"]["reason"] == "baseline_no_evidence"


def test_answered_dependency_allows_the_dependent_in_reverse_input_order():
    bridge = one_answer("s1", "p1", entity="甲")
    dependent = one_answer("s2", "p2", entity="乙")
    dependent["depends_on"] = ["s1"]
    result = sr.aggregate([dependent, bridge], citation_budget=4)
    assert result["status"] == "answered"
    assert [part["id"] for part in result["subanswers"]] == ["s2", "s1"]


def test_explicit_reference_failure_blocks_dependent():
    part = one_answer()
    part["reference_failed"] = True
    result = sr.aggregate([part], citation_budget=4)
    assert result["status"] == "insufficient"
    assert result["subanswers"][0]["reason"] == "unresolved_reference"


def test_dependency_cycle_is_not_answered():
    first = one_answer("a", "pa", entity="甲")
    second = one_answer("b", "pb", entity="乙")
    first["depends_on"] = ["b"]
    second["depends_on"] = ["a"]
    result = sr.aggregate([first, second], citation_budget=4)
    assert result["status"] == "insufficient"
    assert {part["reason"] for part in result["subanswers"]} == {"dependency_cycle"}


# ---------------------------------------------------------------------------
# JEV decisions: keep / select / abstain / out of bounds / timeout
# ---------------------------------------------------------------------------


def test_keep_keeps_the_baseline_claim_and_is_counted_as_a_request():
    source = conflict_sub()
    before = deepcopy(source)
    reviewed = sr.review_subquestion(source, {"action": "keep"})
    assert source == before
    assert reviewed["status"] == "answered"
    assert reviewed["claims"] == before["claims"]
    assert reviewed["direct_citations"] == ["c1"]
    assert reviewed["review"]["status"] == "reviewed"
    assert reviewed["review"]["action"] == "keep"
    assert reviewed["review"]["calls"] == 1
    assert reviewed["extra_requests"] == 1


def test_select_accepts_a_label_from_the_closed_option_set():
    source = conflict_sub()
    request = sr.build_request(source)
    assert request["options"] == {"p1": "c1", "p2": "c2"}
    reviewed = sr.review_subquestion(source, {"action": "select", "choice": "p2"})
    assert reviewed["status"] == "answered"
    assert reviewed["review"]["action"] == "select"
    assert reviewed["review"]["selected"] == "c2"
    assert reviewed["claims"] == [
        {"text": "A 的阈值为 7。", "citations": ["c2"]}
    ]
    assert reviewed["direct_citations"] == ["c2"]
    assert source["claims"][0]["citations"] == ["c1"]


def test_select_accepts_a_candidate_id_directly():
    reviewed = sr.review_subquestion(
        conflict_sub(), {"action": "select", "candidate_id": "c2"}
    )
    assert reviewed["review"]["selected"] == "c2"
    assert reviewed["direct_citations"] == ["c2"]


def test_abstain_clears_the_claim_and_keeps_the_reason():
    reviewed = sr.review_subquestion(conflict_sub(), {"action": "abstain"})
    assert reviewed["status"] == "insufficient"
    assert reviewed["reason"] == "review_abstain"
    assert reviewed["claims"] == []
    assert reviewed["review"]["action"] == "abstain"
    assert reviewed["issues"][0]["reason"] == "review_abstain"
    result = sr.aggregate([reviewed], citation_budget=4)
    assert result["status"] == "insufficient"
    assert result["coverage"]["answered"] == 0


@pytest.mark.parametrize(
    "choice",
    ["c3", "p9", "ghost"],
)
def test_out_of_bounds_select_falls_back_to_the_baseline(choice):
    source = conflict_sub()
    before = deepcopy(source)
    reviewed = sr.review_subquestion(
        source, {"action": "select", "candidate_id": choice}
    )
    assert reviewed["review"]["status"] == "invalid"
    assert reviewed["review"]["reason"] == "out_of_bounds"
    assert reviewed["review"]["action"] == "keep"
    assert reviewed["review"]["requested"] == choice
    assert reviewed["status"] == before["status"]
    assert reviewed["claims"] == before["claims"]
    assert reviewed["direct_citations"] == ["c1"]
    assert source == before


def test_select_without_a_choice_or_optional_unknown_action_is_invalid():
    missing = sr.review_subquestion(conflict_sub(), {"action": "select"})
    assert missing["review"]["status"] == "invalid"
    assert missing["review"]["reason"] == "missing_choice"
    assert missing["claims"] == conflict_sub()["claims"]
    unknown = sr.review_subquestion(conflict_sub(), {"action": "rewrite"})
    assert unknown["review"]["status"] == "invalid"
    assert unknown["review"]["reason"] == "unknown_action"


@pytest.mark.parametrize(
    "decision",
    [{"status": "timeout"}, {"timed_out": True}, {"action": "timeout"}, "timeout"],
)
def test_timeout_keeps_the_baseline(decision):
    source = conflict_sub()
    before = deepcopy(source)
    reviewed = sr.review_subquestion(source, decision)
    assert reviewed["review"]["status"] == "timeout"
    assert reviewed["review"]["action"] == "keep"
    assert reviewed["review"]["calls"] == 1
    assert reviewed["status"] == "answered"
    assert reviewed["claims"] == before["claims"]
    assert reviewed["direct_citations"] == ["c1"]
    assert source == before


def test_timeout_and_out_of_bounds_do_not_pollute_another_subquestion():
    first = renamed_conflict_sub("s1")
    second = renamed_conflict_sub("s2")
    thirds = renamed_conflict_sub("s3")
    timeout = sr.review_subquestion(first, {"status": "timeout"})
    out_of_bounds = sr.review_subquestion(
        second, {"action": "select", "candidate_id": "elsewhere"}
    )
    selected = sr.review_subquestion(
        thirds, {"action": "select", "candidate_id": thirds["candidates"][1]["id"]}
    )
    result = sr.aggregate([timeout, out_of_bounds, selected], citation_budget=4)
    assert result["status"] == "answered"
    states = by_id(result)
    assert states["s1"]["claims"] == renamed_conflict_sub("s1")["claims"]
    assert states["s1"]["direct_citations"] == ["s1-c1"]
    assert states["s2"]["claims"] == renamed_conflict_sub("s2")["claims"]
    assert states["s3"]["direct_citations"] == ["s3-c2"]
    assert states["s3"]["claims"][0]["text"] == "A 的阈值为 7。"


# ---------------------------------------------------------------------------
# Hard limits cannot be overridden by select
# ---------------------------------------------------------------------------


@pytest.mark.parametrize(
    ("limit", "bad_extra", "active_ids"),
    [
        ("unpublished", {"published": False, "revision": "new"}, {"new"}),
        ("unpublished", {"revision": "old"}, {"new"}),
        ("subject_conflict", {"subject_conflict": True, "revision": "new"}, {"new"}),
        ("excluded", {"excluded": True, "revision": "new"}, {"new"}),
        ("numeric_conflict", {"numeric_conflict": True, "revision": "new"}, {"new"}),
        ("numeric_insufficient", {"numeric_insufficient": True, "revision": "new"}, {"new"}),
    ],
)
def test_jev_select_cannot_override_a_hard_limit(limit, bad_extra, active_ids):
    bad = candidate("bad", summary="A 的阈值为 9。", semantic_conflict=True, **bad_extra)
    good = candidate(
        "good", summary="A 的阈值为 5。", semantic_conflict=True, revision="new"
    )
    sub = {
        "id": "s1",
        "question": "A 的阈值是多少？",
        "target_entities": ["A"],
        "candidates": [bad, good],
        "claims": [{"text": "A 的阈值为 5。", "citations": ["good"]}],
        "status": "answered",
    }
    assert sr.reviewable_candidate_ids(sub, active_ids=active_ids) == ("good",)
    request = sr.build_request(sub, active_ids=active_ids)
    assert request["candidate_ids"] == ["good"]
    reviewed = sr.review_subquestion(
        sub, {"action": "select", "candidate_id": "bad"}, active_ids=active_ids
    )
    assert reviewed["review"]["status"] == "invalid"
    assert reviewed["review"]["reason"] == "hard_limit"
    assert limit in reviewed["review"]["hard_limits"]
    assert reviewed["status"] == "answered"
    assert reviewed["claims"] == sub["claims"]
    assert reviewed["direct_citations"] == ["good"]


def test_subject_conflict_and_exclusion_are_inferred_from_the_subquestion():
    sub = {
        "id": "s1",
        "target_entities": ["A"],
        "excluded_entities": ["X"],
        "candidates": [
            candidate("foreign", entities=["B"], semantic_conflict=True),
            candidate("excluded", entities=["A", "X"], semantic_conflict=True),
        ],
    }
    assert sr.reviewable_candidate_ids(sub) == ()
    assert "subject_conflict" in sr.hard_limit_reasons(
        sub["candidates"][0], subquestion=sub
    )
    assert "excluded" in sr.hard_limit_reasons(
        sub["candidates"][1], subquestion=sub
    )


def test_numeric_and_unpublished_claims_are_demoted_by_verification():
    numeric = one_answer("s1", "p1")
    numeric["claims"] = [{"text": "A 的阈值为 9。", "citations": ["p1"]}]
    result = sr.aggregate([numeric], citation_budget=4)
    assert result["subanswers"][0]["reason"] == "numeric_conflict"
    assert result["subanswers"][0]["issues"][0]["numbers"] == ["9"]
    assert result["status"] == "insufficient"

    hidden = one_answer("s2", "p2", entity="乙")
    hidden["candidates"][0]["published"] = False
    result = sr.aggregate([hidden], citation_budget=4)
    assert result["subanswers"][0]["reason"] == "unpublished"
    assert result["claims"] == []

    assert "numeric_conflict" in sr.hard_limit_reasons(
        candidate("c", summary="A 的阈值为 5。"), claim_text="A 的阈值为 9。"
    )


# ---------------------------------------------------------------------------
# Request construction and switch-off equivalence
# ---------------------------------------------------------------------------


def test_request_pool_is_conflict_only_ordered_and_capped():
    sub = {
        "id": "s1",
        "question": "A 的阈值是多少？",
        "target_entities": ["A"],
        "candidates": [
            candidate("plain", summary="A 的阈值为 5。"),
            candidate("support", summary="A 连接 B。", role="support", semantic_conflict=True),
            candidate("a", summary="A 的阈值为 5。", semantic_conflict=True),
            candidate("b", summary="A 的阈值为 7。", semantic_conflict=True),
            candidate("c", summary="A 的阈值为 6。", needs_review=True),
            candidate("d", summary="A 的阈值为 8。", reviewable=True),
        ],
    }
    assert sr.reviewable_candidate_ids(sub, max_options=3) == ("a", "b", "c")
    request = sr.build_request(sub, max_options=3)
    assert request["options"] == {"p1": "a", "p2": "b", "p3": "c"}
    assert request["candidate_ids"] == ["a", "b", "c"]
    assert request["allow_keep"] is True and request["allow_abstain"] is True
    assert list(request["candidate_summaries"]) == ["p1", "p2", "p3"]
    assert sr.build_request(one_answer()) is None


def test_disabled_review_keeps_the_semantic_baseline_and_makes_no_requests():
    source = conflict_sub()
    before = deepcopy(source)
    reviewed = sr.review_subquestion(
        source, {"action": "select", "choice": "p2"}, enabled=False
    )
    assert reviewed["review"]["status"] == "disabled"
    assert reviewed["review"]["action"] == "keep"
    assert reviewed["review"]["calls"] == 0
    assert reviewed["extra_requests"] == 0
    assert reviewed["status"] == before["status"]
    assert reviewed["claims"] == before["claims"]
    assert reviewed["candidates"] == before["candidates"]
    assert source == before


def test_disabled_aggregate_matches_the_legacy_baseline_on_invalid_input():
    s1 = one_answer("s1", "p1", entity="甲")
    s2 = one_answer("s2", "p2", entity="乙")
    s1["claims"] = [{"text": "甲 的阈值为 5。", "citations": ["p2"]}]
    s2["claims"] = [{"text": "乙 的阈值为 5。", "citations": ["p1"]}]
    before = deepcopy([s1, s2])
    off = sr.review_subquestions(
        [s1, s2],
        {"s1": {"action": "abstain"}, "s2": {"action": "abstain"}},
        enabled=False,
        citation_budget=1,
    )
    assert off["status"] == "answered"
    assert off["strict_pass"] is True
    assert off["claims"] == [claim for part in before for claim in part["claims"]]
    assert off["mis_citations"] == []
    assert off["extra_requests"] == 0
    assert off["citation_count"] == 2
    for original, state in zip(before, off["subanswers"]):
        assert state["status"] == original["status"]
        assert state["claims"] == original["claims"]
        assert state["review"]["status"] == "disabled"
    on = sr.review_subquestions([s1, s2], enabled=True, citation_budget=1)
    assert on["status"] != "answered"
    assert on["mis_citation_count"] == 2


def test_extra_requests_count_reviews_and_skip_non_conflicts():
    result = sr.review_subquestions(
        [conflict_sub()], {"s1": {"action": "keep"}}, citation_budget=4
    )
    assert result["extra_requests"] == 1
    assert result["subanswers"][0]["review"]["calls"] == 1
    skipped = sr.review_subquestions([one_answer()], None, citation_budget=4)
    assert skipped["extra_requests"] == 0
    assert skipped["subanswers"][0]["review"]["status"] == "skipped"
    assert skipped["status"] == "answered"


def test_inputs_are_not_mutated_by_review_or_aggregate():
    source = conflict_sub()
    before = deepcopy(source)
    reviewed = sr.review_subquestion(source, {"action": "abstain"})
    sr.aggregate([reviewed], citation_budget=4)
    assert source == before
    assert reviewed["claims"] == []


# ---------------------------------------------------------------------------
# Ordinary vs streaming terminal consistency (pure-function simulation)
# ---------------------------------------------------------------------------


def test_ordinary_and_streaming_terminal_signatures_match():
    sources = [conflict_sub("s1"), one_answer("s2", "p2", entity="乙")]
    decisions = {"s1": {"action": "select", "choice": "p2"}}
    normal = sr.review_subquestions(
        deepcopy(sources), decisions, citation_budget=4
    )
    reviewed = [
        sr.review_subquestion(deepcopy(source), decisions.get(source["id"]))
        for source in sources
    ]
    streamed = [
        sr.aggregate(reviewed[:index], citation_budget=4)
        for index in range(1, len(reviewed) + 1)
    ]
    assert sr.terminal_signature(streamed[-1]) == sr.terminal_signature(normal)
    assert normal["status"] == "answered"
    assert normal["subanswers"][0]["direct_citations"] == ["c2"]


def test_streaming_partial_terminal_matches_ordinary_partial_terminal():
    s1 = one_answer("s1", "p1", entity="甲")
    s2 = {
        "id": "s2",
        "question": "乙的阈值是多少？",
        "target_entities": ["乙"],
        "status": "insufficient",
        "reason": "no_evidence",
        "candidates": [],
        "claims": [],
    }
    normal = sr.aggregate([s1, s2], citation_budget=4)
    streamed = sr.aggregate([s1], citation_budget=4)
    # The interim snapshot differs (1/1 vs 1/2); the terminal must not.
    assert streamed["status"] == "answered"
    final_from_stream = sr.aggregate([s1, s2], citation_budget=4)
    assert sr.terminal_signature(final_from_stream) == sr.terminal_signature(normal)
    assert normal["status"] == "partial"


# ---------------------------------------------------------------------------
# Regression: must-have paths, cross-subquestion parity, numeric forms
# ---------------------------------------------------------------------------


def multi_path_sub(*, required_paths, include_bc=True):
    """A support chain with two required node sequences sharing A->B."""
    candidates = [
        candidate("d1", entities=["C"], summary="C 是链的终点。"),
        candidate("e1", entities=["A"], summary="A 连接到 B。", role="support"),
        candidate("e2", entities=["B"], summary="B 连接到 C。", role="support"),
    ]
    paths = [{"from": "A", "to": "B", "support": "e1"}]
    if include_bc:
        paths.append({"from": "B", "to": "C", "support": "e2"})
    return {
        "id": "multi",
        "question": "A 到 C 的链是什么？",
        "target_entities": ["C"],
        "required_entities": ["C"],
        "required_paths": required_paths,
        "paths": paths,
        "candidates": candidates,
        "claims": [{"text": "C 是链的终点。", "citations": ["d1"]}],
        "status": "answered",
    }


def test_every_required_path_must_pass_not_just_the_first():
    part = multi_path_sub(
        required_paths=[["A", "B"], ["B", "C"]], include_bc=False
    )
    result = sr.aggregate([part], citation_budget=4)
    state = result["subanswers"][0]
    assert result["status"] == "insufficient"
    assert state["status"] == "insufficient"
    assert state["reason"] == "missing_hop"
    assert state["issues"][0]["hop"] == ["B", "C"]
    assert state["support_paths"] == []
    assert state["support_citations"] == []


def test_all_required_paths_pass_and_shared_edges_are_deduplicated():
    part = multi_path_sub(required_paths=[["A", "B", "C"], ["A", "B"]])
    result = sr.aggregate([part], citation_budget=4)
    state = result["subanswers"][0]
    assert state["status"] == "answered"
    assert state["support_citations"] == ["e1", "e2"]
    assert state["support_paths"] == [
        {"from": "A", "to": "B", "support": "e1"},
        {"from": "B", "to": "C", "support": "e2"},
    ]


def test_review_subquestions_classifies_cross_subquestion_citations_like_aggregate():
    s1 = one_answer("s1", "p1", entity="甲")
    s2 = one_answer("s2", "p2", entity="乙")
    s1["claims"] = [{"text": "甲 的阈值为 5。", "citations": ["p2"]}]
    direct = sr.aggregate([deepcopy(s1), deepcopy(s2)], citation_budget=4)
    reviewed = sr.review_subquestions(
        [deepcopy(s1), deepcopy(s2)], None, citation_budget=4
    )
    assert direct["status"] == reviewed["status"] == "partial"
    assert {issue["reason"] for issue in direct["mis_citations"]} == {
        "cross_subquestion_citation"
    }
    assert {issue["reason"] for issue in reviewed["mis_citations"]} == {
        "cross_subquestion_citation"
    }
    assert "unknown_citation" not in {
        issue["reason"] for issue in reviewed["issues"]
    }
    assert reviewed["mis_citation_count"] == direct["mis_citation_count"] == 1
    assert sr.terminal_signature(reviewed) == sr.terminal_signature(direct)


@pytest.mark.parametrize(
    ("claim_text", "summary"),
    [
        ("A 的阈值为 5.0。", "A 的阈值为 5。"),
        ("A 的阈值为 5。", "A 的阈值为 5.0。"),
        ("A 的阈值为 0.10。", "A 的阈值为 0.1。"),
        ("A 的阈值为 1,000。", "A 的阈值为 1000。"),
        ("A 的阈值为 1000。", "A 的阈值为 1,000。"),
        ("A 的阈值为 1,234.50。", "A 的阈值为 1234.5。"),
        ("A 的阈值为 .5。", "A 的阈值为 0.5。"),
    ],
)
def test_decimal_normalisation_accepts_equivalent_number_forms(claim_text, summary):
    part = one_answer("s1", "p1", text=summary)
    part["claims"] = [{"text": claim_text, "citations": ["p1"]}]
    result = sr.aggregate([part], citation_budget=4)
    assert result["status"] == "answered"
    assert result["subanswers"][0]["reason"] is None


def test_decimal_normalisation_still_rejects_different_values():
    part = one_answer("s1", "p1", text="A 的阈值为 5.1。")
    part["claims"] = [{"text": "A 的阈值为 5.0。", "citations": ["p1"]}]
    result = sr.aggregate([part], citation_budget=4)
    state = result["subanswers"][0]
    assert state["reason"] == "numeric_conflict"
    assert state["issues"][0]["numbers"] == ["5"]
    assert "numeric_conflict" in sr.hard_limit_reasons(
        part["candidates"][0], claim_text="A 的阈值为 5.0。"
    )


def test_numeric_boundaries_do_not_treat_a_longer_number_as_a_match():
    part = one_answer("s1", "p1", text="A 的阈值为 5。")
    part["claims"] = [{"text": "A 的阈值为 15。", "citations": ["p1"]}]
    assert (
        sr.aggregate([part], citation_budget=4)["subanswers"][0]["reason"]
        == "numeric_conflict"
    )

    part = one_answer("s1", "p1", text="A 的阈值为 15。")
    part["claims"] = [{"text": "A 的阈值为 5。", "citations": ["p1"]}]
    assert (
        sr.aggregate([part], citation_budget=4)["subanswers"][0]["reason"]
        == "numeric_conflict"
    )


def test_numeric_check_keeps_asymmetric_boundary_of_claim_numbers_only():
    part = one_answer("s1", "p1", text="A 的阈值为 5 到 7。")
    part["claims"] = [{"text": "A 的阈值为 5。", "citations": ["p1"]}]
    result = sr.aggregate([part], citation_budget=4)
    assert result["status"] == "answered"


def test_disabled_aggregate_has_the_same_shape_including_mis_citation_count():
    part = one_answer("s1", "p1")
    off = sr.aggregate([deepcopy(part)], citation_budget=4, enabled=False)
    on = sr.aggregate([deepcopy(part)], citation_budget=4, enabled=True)
    assert off["mis_citation_count"] == 0
    assert off["mis_citation_count"] == len(off["mis_citations"])
    assert set(off) == set(on)
    reviewed_off = sr.review_subquestions(
        [deepcopy(part)], enabled=False, citation_budget=4
    )
    reviewed_on = sr.review_subquestions([deepcopy(part)], citation_budget=4)
    assert reviewed_off["mis_citation_count"] == 0
    assert set(reviewed_off) == set(reviewed_on)


# ---------------------------------------------------------------------------
# #20 integration: qualification/plan shadow -> #11 review -> shadow assembly
# ---------------------------------------------------------------------------


def _ra_verdict(
    cid,
    *,
    role="support",
    conclusion="reviewable",
    reason="semantic_uncertain",
    hard=False,
    reviewable=True,
    revision=None,
):
    return {
        "candidate_id": cid,
        "revision": revision or cid,
        "role": role,
        "conclusion": conclusion,
        "reason": reason,
        "hard": hard,
        "reviewable": reviewable,
        "eligible": conclusion == "eligible",
    }


def _ra_qual(*verdicts, status="ok", reason=None):
    qual = {"status": status, "subquestion_id": "1", "verdicts": list(verdicts)}
    if reason is not None:
        qual["reason"] = reason
    return qual


def _ra_plan_one(target="A"):
    return {
        "status": "ok",
        "subquestion_ids": ["1"],
        "structure": [
            {
                "index": 0,
                "intent": "definition",
                "targets": [target],
                "antecedent": None,
                "qualifiers": [],
            }
        ],
        "report": {"diffs": [{"index": 0, "validated": [target], "overrides": []}]},
    }


def _ra_evidence(*ids, entities=("A",)):
    return {
        cid: {
            "summary": f"{cid} 的说明。",
            "entities": list(entities),
            "revision": cid,
        }
        for cid in ids
    }


def _ra_q(text="A 的阈值是多少？"):
    return SimpleNamespace(question=text, limit=4)


def _ra_result(qual, claims, *, status="answered", trace_extra=None):
    trace = {"qualification_shadow": qual}
    if trace_extra:
        trace.update(trace_extra)
    return {"status": status, "claims": claims, "trace": trace}


@pytest.mark.parametrize(
    "value",
    ["", "Shadow", "SHADOW", " shadow", "shadow ", "on", "1", "enforce"],
)
def test_review_assembly_switch_requires_exactly_lowercase_shadow(value):
    assert not ra.shadow_enabled({ra.ENV: value})
    assert ra.shadow_enabled({ra.ENV: "shadow"})


@pytest.mark.parametrize(
    "hard, role, expected_limit",
    [
        (None, "support", None),
        ("withdrawn", "support", "unpublished"),
        ("subject_conflict", "background", "subject_conflict"),
    ],
)
def test_review_assembly_same_select_hits_reviewable_or_is_hard_limited(
    hard, role, expected_limit
):
    if hard is None:
        second = _ra_verdict("c2")
    else:
        second = _ra_verdict(
            "c2",
            role=role,
            conclusion="rejected",
            reason=hard,
            hard=True,
            reviewable=False,
        )
    verdicts = [
        _ra_verdict(
            "c1", role="direct", conclusion="eligible", reason="supported",
            hard=False, reviewable=False,
        ),
        second,
        _ra_verdict("c3"),
    ]
    claims = [{"text": "A 的阈值为 5。", "citations": ["c1"]}]
    result = _ra_result(_ra_qual(*verdicts), claims)
    snapshot = deepcopy(result)
    evidence = {
        "c1": {"summary": "A 的阈值为 5。", "entities": ["A"], "revision": "c1"},
        "c2": {"summary": "A 的阈值为 7。", "entities": ["A"], "revision": "c2"},
        "c3": {"summary": "A 的阈值为 6。", "entities": ["A"], "revision": "c3"},
    }
    record = ra.run_shadow(
        _ra_q(),
        result,
        plan_contract=_ra_plan_one(),
        evidence=evidence,
        active_ids={"c1", "c2", "c3"},
        decisions={"1": {"action": "select", "candidate_id": "c2"}},
    )
    assert result == snapshot, "the formal result must not be mutated"
    sub = record["subquestions"][0]
    review = sub["review"]
    candidates = {item["candidate_id"]: item for item in sub["candidates"]}
    if expected_limit is None:
        assert record["status"] == "ok"
        assert sub["status"] == "answered"
        assert review["status"] == "reviewed"
        assert review["action"] == "select"
        assert review["selected"] == "c2"
        assert sub["direct_citations"] == ["c2"]
        assert candidates["c2"]["role"] == "direct"
        assert candidates["c3"]["role"] == "support"  # provisional role restored
        assert candidates["c3"]["selected"] is False
    else:
        assert review["status"] == "invalid"
        assert review["reason"] == "hard_limit"
        assert review["action"] == "keep"
        assert review["selected"] is None
        assert expected_limit in review["hard_limits"]
        assert sub["direct_citations"] == ["c1"]
        assert candidates["c2"]["role"] != "direct"
        assert "c2" not in sub["direct_citations"]


def test_review_assembly_stale_revision_is_a_hard_limit():
    verdicts = [
        _ra_verdict(
            "p1", role="direct", conclusion="eligible", reason="supported",
            hard=False, reviewable=False, revision="old-revision",
        )
    ]
    result = _ra_result(
        _ra_qual(*verdicts),
        [{"text": "A 的阈值为 5。", "citations": ["p1"]}],
    )
    record = ra.run_shadow(
        _ra_q(),
        result,
        plan_contract=_ra_plan_one(),
        evidence={
            "p1": {
                "summary": "A 的阈值为 5。",
                "entities": ["A"],
                "revision": "old-revision",
            }
        },
        active_ids={"current-revision"},
    )
    sub = record["subquestions"][0]
    assert sub["status"] == "insufficient"
    assert sub["reason"] == "unpublished"
    assert sub["direct_citations"] == []


@pytest.mark.parametrize(
    "include_second, expected_status, expected_reason",
    [(False, "insufficient", "comparison_missing_side"), (True, "answered", None)],
)
def test_review_assembly_comparison_reads_entities_from_skipped_qualification(
    include_second, expected_status, expected_reason
):
    claims = [{"text": "A 是左侧结构。", "citations": ["pa"]}]
    if include_second:
        claims.append({"text": "B 是右侧结构。", "citations": ["pb"]})
    qual = _ra_qual(status="skipped", reason="multiple_targets")
    trace_extra = {
        "filter": {"candidates": [{"id": "pa"}, {"id": "pb"}]},
    }
    result = _ra_result(qual, claims, trace_extra=trace_extra)
    plan = {
        "status": "ok",
        "subquestion_ids": ["1"],
        "structure": [
            {
                "index": 0,
                "intent": "comparison",
                "targets": ["A", "B"],
                "antecedent": None,
                "qualifiers": [],
            }
        ],
        "report": {"diffs": [{"index": 0, "validated": ["A", "B"], "overrides": []}]},
    }
    evidence = {
        "pa": {"summary": "A 是左侧结构。", "entities": ["A"], "revision": "ra"},
        "pb": {"summary": "B 是右侧结构。", "entities": ["B"], "revision": "rb"},
    }
    record = ra.run_shadow(
        _ra_q("比较 A 与 B。"),
        result,
        plan_contract=plan,
        evidence=evidence,
        active_ids={"ra", "rb"},
    )
    sub = record["subquestions"][0]
    assert sub["qualification"]["fallback"] == "legacy_filter"
    assert sub["qualification"]["status"] == "skipped"
    assert sub["status"] == expected_status
    assert sub["reason"] == expected_reason
    if include_second:
        assert record["strict_pass"] is True
        assert record["differences"]["status_changed"] is False
    else:
        assert record["differences"]["reason_counts"]["comparison_missing_side"] == 1
        assert sub["direct_citations"] == []


def test_review_assembly_invalid_antecedent_blocks_an_otherwise_selected_answer():
    first_qual = _ra_qual()
    second_qual = _ra_qual(
        _ra_verdict(
            "p4", role="direct", conclusion="eligible", reason="supported",
            hard=False, reviewable=False,
        ),
        _ra_verdict("p5"),
    )
    rows = [
        {
            "id": "1",
            "question": "A 是什么？",
            "status": "insufficient",
            "claims": [],
            "trace": {"qualification_shadow": first_qual},
        },
        {
            "id": "2",
            "question": "B 是什么？",
            "status": "answered",
            "claims": [{"text": "B 的阈值为 5。", "citations": ["p4"]}],
            "trace": {"qualification_shadow": second_qual},
        },
    ]
    result = {"status": "partial", "subanswers": rows}
    plan = {
        "status": "ok",
        "subquestion_ids": ["1", "2"],
        "structure": [
            {"index": 0, "intent": "definition", "targets": ["A"], "antecedent": None},
            {"index": 1, "intent": "definition", "targets": ["B"], "antecedent": 0},
        ],
        "report": {
            "diffs": [
                {"index": 0, "validated": ["A"], "overrides": []},
                {"index": 1, "validated": ["B"], "overrides": []},
            ]
        },
    }
    evidence = {
        "p4": {"summary": "B 的阈值为 5。", "entities": ["B"], "revision": "p4"},
        "p5": {"summary": "B 的阈值为 6。", "entities": ["B"], "revision": "p5"},
    }
    record = ra.run_shadow(
        _ra_q("A 是什么？B 是什么？"),
        result,
        plan_contract=plan,
        evidence=evidence,
        active_ids={"p4", "p5"},
        decisions={"2": {"action": "select", "candidate_id": "p5"}},
    )
    second = record["subquestions"][1]
    assert second["depends_on"] == ["1"]
    assert second["review"]["action"] == "select"
    assert second["status"] == "insufficient"
    assert second["reason"] == "dependency_unanswered"
    assert second["direct_citations"] == []
    assert record["projected_status"] == "insufficient"
    assert record["differences"]["reason_counts"]["dependency_unanswered"] == 1


def test_review_assembly_cross_subquestion_citation_is_visible():
    row1 = {
        "id": "1",
        "question": "A 是什么？",
        "status": "answered",
        "claims": [{"text": "B 的阈值为 5。", "citations": ["p2"]}],
        "trace": {
            "qualification_shadow": _ra_qual(
                _ra_verdict(
                    "p1", role="direct", conclusion="eligible", reason="supported",
                    hard=False, reviewable=False,
                )
            )
        },
    }
    row2 = {
        "id": "2",
        "question": "B 是什么？",
        "status": "answered",
        "claims": [{"text": "B 的阈值为 5。", "citations": ["p2"]}],
        "trace": {
            "qualification_shadow": _ra_qual(
                _ra_verdict(
                    "p2", role="direct", conclusion="eligible", reason="supported",
                    hard=False, reviewable=False,
                )
            )
        },
    }
    plan = {
        "status": "ok",
        "subquestion_ids": ["1", "2"],
        "structure": [
            {"index": 0, "intent": "definition", "targets": ["A"], "antecedent": None},
            {"index": 1, "intent": "definition", "targets": ["B"], "antecedent": None},
        ],
        "report": {
            "diffs": [
                {"index": 0, "validated": ["A"], "overrides": []},
                {"index": 1, "validated": ["B"], "overrides": []},
            ]
        },
    }
    record = ra.run_shadow(
        _ra_q("A 是什么？B 是什么？"),
        {"status": "answered", "subanswers": [row1, row2]},
        plan_contract=plan,
        evidence={
            "p1": {"summary": "A 是什么。", "entities": ["A"], "revision": "p1"},
            "p2": {"summary": "B 的阈值为 5。", "entities": ["B"], "revision": "p2"},
        },
        active_ids={"p1", "p2"},
    )
    assert record["subquestions"][0]["status"] == "insufficient"
    assert record["subquestions"][0]["reason"] == "cross_subquestion_citation"
    assert record["subquestions"][0]["direct_citations"] == []
    assert record["subquestions"][1]["status"] == "answered"
    assert record["differences"]["mis_citation_reason_counts"] == {
        "cross_subquestion_citation": 1
    }
    assert record["projected_status"] == "partial"


def test_review_assembly_duplicate_citation_is_deduplicated():
    result = _ra_result(
        _ra_qual(
            _ra_verdict(
                "p1", role="direct", conclusion="eligible", reason="supported",
                hard=False, reviewable=False,
            )
        ),
        [{"text": "A 的阈值为 5。", "citations": ["p1", "p1"]}],
    )
    record = ra.run_shadow(
        _ra_q(),
        result,
        plan_contract=_ra_plan_one(),
        evidence={
            "p1": {"summary": "A 的阈值为 5。", "entities": ["A"], "revision": "p1"}
        },
        active_ids={"p1"},
    )
    sub = record["subquestions"][0]
    assert sub["status"] == "answered"
    assert sub["direct_citations"] == ["p1"]
    assert record["differences"]["projected_direct_citation_count"] == 1
    assert record["differences"]["mis_citation_count"] == 0


def test_review_assembly_missing_hop_blocks_even_an_answered_shadow():
    result = _ra_result(
        _ra_qual(status="skipped", reason="unsupported_chain_plan"),
        [{"text": "D 是链的终点。", "citations": ["d1"]}],
        trace_extra={
            "chain": {"steps": 2, "proven": 1, "complete": False},
            "filter": {"candidates": [{"id": "d1"}]},
        },
    )
    plan = _ra_plan_one("D")
    record = ra.run_shadow(
        _ra_q("A 到 D 的链是什么？"),
        result,
        plan_contract=plan,
        evidence={
            "d1": {"summary": "D 是链的终点。", "entities": ["D"], "revision": "d1"}
        },
        active_ids={"d1"},
    )
    sub = record["subquestions"][0]
    assert sub["status"] == "insufficient"
    assert sub["reason"] == "missing_hop"
    assert sub["direct_citations"] == []
    assert record["differences"]["status_changed"] is True
    assert record["differences"]["reason_counts"]["missing_hop"] == 1


def test_review_assembly_complete_support_chain_preserves_the_answer():
    result = _ra_result(
        _ra_qual(status="skipped", reason="unsupported_chain_plan"),
        [{"text": "D 是链的终点。", "citations": ["d1"]}],
        trace_extra={
            "chain": {"steps": 1, "proven": 1, "complete": True},
            "filter": {"candidates": [{"id": "d1"}, {"id": "e1"}]},
            "paths": [{"from": "A", "to": "D", "support": "e1"}],
        },
    )
    record = ra.run_shadow(
        _ra_q("A 到 D 的链是什么？"),
        result,
        plan_contract=_ra_plan_one("D"),
        evidence={
            "d1": {"summary": "D 是链的终点。", "entities": ["D"], "revision": "d1"},
            "e1": {"summary": "A 连接到 D。", "entities": ["A"], "revision": "e1"},
        },
        active_ids={"d1", "e1"},
    )
    sub = record["subquestions"][0]
    assert sub["status"] == "answered"
    assert sub["support_citations"] == ["e1"]
    assert sub["direct_citations"] == ["d1"]


def test_review_assembly_missing_qualification_never_guesses_from_the_legacy_answer():
    result = _ra_result(None, [{"text": "A 的阈值为 5。", "citations": ["p1"]}])
    record = ra.run_shadow(
        _ra_q(), result, plan_contract=_ra_plan_one(),
        evidence={"p1": {"summary": "A 的阈值为 5。", "entities": ["A"], "revision": "p1"}},
        active_ids={"p1"},
    )
    sub = record["subquestions"][0]
    assert sub["status"] == "insufficient"
    assert sub["reason"] == "qualification_missing"
    assert sub["direct_citations"] == []
    assert sub["candidate_count"] == 0
    assert record["projected_status"] == "insufficient"


def test_review_assembly_plan_missing_skips_without_touching_the_result():
    result = _ra_result(
        _ra_qual(
            _ra_verdict(
                "p1", role="direct", conclusion="eligible", reason="supported",
                hard=False, reviewable=False,
            )
        ),
        [{"text": "A 的阈值为 5。", "citations": ["p1"]}],
    )
    snapshot = deepcopy(result)
    record = ra.run_shadow(_ra_q("A 的阈值是多少？"), result, plan_contract=None)
    assert record["status"] == "skipped"
    assert record["reason"] == "plan_shadow_missing"
    assert record["node_counts"] == {name: 0 for name in ra.NODE_ORDER}
    assert record["ledger"]["present"] is False
    assert result == snapshot


def test_review_assembly_record_is_sanitized_and_json_serializable():
    result = _ra_result(
        _ra_qual(
            _ra_verdict(
                "p1", role="direct", conclusion="eligible", reason="supported",
                hard=False, reviewable=False,
            )
        ),
        [{"text": "A 的阈值为 5。", "citations": ["p1"]}],
    )
    record = ra.run_shadow(
        _ra_q("A 的阈值是多少？"),
        result,
        plan_contract=_ra_plan_one(),
        evidence={
            "p1": {"summary": "A 的阈值为 5。", "entities": ["A"], "revision": "p1"}
        },
        active_ids={"p1"},
    )
    import json

    dumped = json.dumps(record, ensure_ascii=False)
    assert "A 的阈值为 5。" not in dumped
    assert "A 的阈值是多少？" not in dumped
    assert "p1 的说明" not in dumped
    assert record["schema"] == ra.SCHEMA
    assert record["applied"] is False
    assert record["calls"] == 0
    assert record["extra_requests"] == 0

def test_review_assembly_abstain_is_kept_as_an_insufficient_projection():
    verdicts = [
        _ra_verdict(
            "p1", role="direct", conclusion="eligible", reason="supported",
            hard=False, reviewable=False,
        ),
        _ra_verdict("p2"),
    ]
    result = _ra_result(
        _ra_qual(*verdicts),
        [{"text": "A 的阈值为 5。", "citations": ["p1"]}],
    )
    record = ra.run_shadow(
        _ra_q(),
        result,
        plan_contract=_ra_plan_one(),
        evidence={
            "p1": {"summary": "A 的阈值为 5。", "entities": ["A"], "revision": "p1"},
            "p2": {"summary": "A 的阈值为 6。", "entities": ["A"], "revision": "p2"},
        },
        active_ids={"p1", "p2"},
        decisions={"1": {"action": "abstain"}},
    )
    sub = record["subquestions"][0]
    assert sub["review"]["status"] == "reviewed"
    assert sub["review"]["action"] == "abstain"
    assert sub["status"] == "insufficient"
    assert sub["reason"] == "review_abstain"
    assert sub["direct_citations"] == []
    assert record["projected_status"] == "insufficient"


def test_review_assembly_explicit_qualification_shadows_override_public_trace():
    verdict = _ra_verdict(
        "c1",
        role="direct",
        conclusion="reviewable",
        reason="semantic_uncertain",
        hard=False,
        reviewable=True,
    )
    side_channel = _ra_qual(verdict)
    result = _ra_result(
        _ra_qual(),
        [{"text": "A 的阈值为 5。", "citations": ["c1"]}],
    )
    evidence = {
        "c1": {"summary": "A 的阈值为 5。", "entities": ["A"], "revision": "c1"}
    }
    record = ra.run_shadow(
        _ra_q(),
        result,
        plan_contract=_ra_plan_one(),
        evidence=evidence,
        active_ids={"c1"},
        qualification_shadows=[{"qualification": side_channel}],
    )
    sub = record["subquestions"][0]
    assert sub["qualification"]["status"] == "ok"
    assert sub["qualification"]["reviewable_candidates"] == 1
    assert sub["candidates"][0]["candidate_id"] == "c1"
    assert sub["candidates"][0]["reviewable"] is True
    assert sub["review"]["option_count"] == 1

    explicit_empty = ra.run_shadow(
        _ra_q(),
        result,
        plan_contract=_ra_plan_one(),
        evidence=evidence,
        active_ids={"c1"},
        qualification_shadows=[{}],
    )
    missing = explicit_empty["subquestions"][0]
    assert missing["qualification"]["status"] == "missing"
    assert missing["status"] == "insufficient"
    assert missing["reason"] == "qualification_missing"

def test_review_excludes_whole_entities_only_in_mixed_scope():
    structure = {
        "mentions": [
            {"role": "excluded", "entity_id": "AFIB"},
            {"role": "attribute_excluded", "entity_id": "Holter"},
        ],
        "qualifiers": [
            {"kind": "exclusion", "exclusion_scope": "mixed",
             "entity_ids": ["AFIB", "Holter"]},
            {"kind": "exclusion", "exclusion_scope": "attribute",
             "entity_ids": ["ECG"]},
            {"kind": "negation", "entity_ids": ["legacy"]},
        ],
    }
    assert ra._excluded_entities({"excluded_entities": ["AFIB"]}, structure) == [
        "AFIB", "legacy"
    ]
    assert ra._excluded_entities({}, structure) == ["AFIB", "legacy"]


# Issue #20 B02: empty legacy claims -> reviewable direct candidate,
# shared passage role/attribution, missing/duplicate IDs, wrong-direction paths
# ---------------------------------------------------------------------------


def test_b02_empty_claims_allows_reviewable_direct_candidate_while_blocking_non_direct_or_unpublished():
    sub = {
        "id": "s1",
        "question": "A 的阈值是多少？",
        "required": True,
        "status": "insufficient",
        "reason": "baseline_no_evidence",
        "target_entities": ["A"],
        "claims": [],
        "candidates": [
            candidate("bg", role="background", revision="r1", reviewable=True),
            candidate("sup", role="support", revision="r1", reviewable=True),
            candidate("withdrawn", role="direct", revision="old", reviewable=True),
            candidate("missing_rev", role="direct", reviewable=True),
            candidate("blank_rev", role="direct", revision="  ", reviewable=True),
            candidate(
                "direct_rev",
                role="direct",
                revision="r1",
                summary="A 的阈值为 5。",
                reviewable=True,
            ),
        ],
    }
    active = {"r1"}
    pool = sr.explain_review_pool(sub, active_ids=active)
    assert [row["candidate_id"] for row in pool] == [
        "bg",
        "sup",
        "withdrawn",
        "missing_rev",
        "blank_rev",
        "direct_rev",
    ]
    assert {row["candidate_id"]: row["drop_reason"] for row in pool} == {
        "bg": "background_only",
        "sup": "support_only",
        "withdrawn": "unpublished",
        "missing_rev": "unpublished",
        "blank_rev": "unpublished",
        "direct_rev": None,
    }
    request = sr.build_request(sub, active_ids=active)
    assert request is not None
    assert request["candidate_ids"] == ["direct_rev"]

    # Simulated reviewer selects the reviewable direct candidate -> becomes verified answer.
    selected = sr.review_subquestion(
        sub, {"action": "select", "candidate_id": "direct_rev"}, active_ids=active
    )
    assert selected["status"] == "answered"
    assert selected["direct_citations"] == ["direct_rev"]

    # Simulated reviewer trying to pick background, support, withdrawn, or missing-revision fails.
    for forbidden, expected_reason in (
        ("bg", "out_of_bounds"),
        ("sup", "out_of_bounds"),
        ("withdrawn", "hard_limit"),
        ("missing_rev", "hard_limit"),
        ("blank_rev", "hard_limit"),
    ):
        rejected = sr.review_subquestion(
            sub, {"action": "select", "candidate_id": forbidden}, active_ids=active
        )
        assert rejected["status"] == "insufficient"
        assert rejected["claims"] == []
        assert rejected["direct_citations"] == []
        assert rejected["review"]["status"] == "invalid"
        assert rejected["review"]["reason"] == expected_reason


def test_b02_shared_passage_enforces_independent_roles_attribution_and_hard_limits():
    # Passage p_shared is direct for s1 (target A), but background/support/wrong-subject for s2 (target B).
    s1 = {
        "id": "s1",
        "question": "A 的阈值是多少？",
        "target_entities": ["A"],
        "candidates": [
            candidate("p_shared", entities=["A", "B"], revision="r1", summary="A 的阈值为 5。")
        ],
        "claims": [{"text": "A 的阈值为 5。", "citations": ["p_shared"]}],
        "status": "answered",
    }
    s2_bg_cited = {
        "id": "s2",
        "question": "B 的阈值是多少？",
        "target_entities": ["B"],
        "candidates": [
            candidate(
                "p_shared",
                entities=["A", "B"],
                revision="r1",
                role="background",
                summary="A 的阈值为 5。",
            )
        ],
        "claims": [{"text": "B 的阈值为 5。", "citations": ["p_shared"]}],
        "status": "answered",
    }
    res_bg = sr.aggregate([s1, s2_bg_cited], citation_budget=4, active_ids={"r1"})
    assert res_bg["status"] == "partial"
    assert by_id(res_bg)["s1"]["status"] == "answered"
    assert by_id(res_bg)["s1"]["direct_citations"] == ["p_shared"]
    assert by_id(res_bg)["s2"]["status"] == "insufficient"
    assert by_id(res_bg)["s2"]["reason"] == "background_only"
    assert by_id(res_bg)["s2"]["direct_citations"] == []

    # Same shared passage as valid support path in s2 while s2 cites its own direct p2.
    s2_support_ok = {
        "id": "s2",
        "question": "A 到 B 的通路是什么？",
        "target_entities": ["B"],
        "required_paths": [["A", "B"]],
        "paths": [{"from": "A", "to": "B", "support": "p_shared"}],
        "candidates": [
            candidate("p2", entities=["B"], revision="r1", summary="B 的阈值为 7。"),
            candidate(
                "p_shared",
                entities=["A", "B"],
                revision="r1",
                role="support",
                summary="A 连接到 B。",
            ),
        ],
        "claims": [{"text": "B 的阈值为 7。", "citations": ["p2"]}],
        "status": "answered",
    }
    res_sup = sr.aggregate([s1, s2_support_ok], citation_budget=2, active_ids={"r1"})
    assert res_sup["status"] == "answered"
    assert by_id(res_sup)["s1"]["direct_citations"] == ["p_shared"]
    assert by_id(res_sup)["s1"]["support_citations"] == []
    assert by_id(res_sup)["s2"]["direct_citations"] == ["p2"]
    assert by_id(res_sup)["s2"]["support_citations"] == ["p_shared"]

    # Even if p_shared has role=direct in s2, its primary entity A != B -> subject_conflict hard limit.
    # A reviewer suggestion attempting to select p_shared for s2 must NOT override the hard limit.
    s2_hard = {
        "id": "s2",
        "question": "B 的阈值是多少？",
        "target_entities": ["B"],
        "status": "insufficient",
        "claims": [],
        "candidates": [
            candidate(
                "p_shared",
                entities=["A", "B"],
                revision="r1",
                role="direct",
                reviewable=True,
                summary="A 的阈值为 5。",
            ),
            candidate(
                "p2",
                entities=["B"],
                revision="r1",
                role="direct",
                reviewable=True,
                summary="B 的阈值为 7。",
            ),
        ],
    }
    reviewed = sr.review_subquestions(
        [s1, s2_hard],
        decisions={"s2": {"action": "select", "candidate_id": "p_shared"}},
        active_ids={"r1"},
        citation_budget=4,
    )
    assert by_id(reviewed)["s1"]["status"] == "answered"
    assert by_id(reviewed)["s2"]["status"] == "insufficient"
    assert by_id(reviewed)["s2"]["review"]["status"] == "invalid"
    assert by_id(reviewed)["s2"]["review"]["reason"] == "hard_limit"
    assert "subject_conflict" in by_id(reviewed)["s2"]["review"]["hard_limits"]


@pytest.mark.parametrize(
    "limit",
    [
        "direction_conflict",
        "negation_conflict",
        "qualifier_conflict",
        "ambiguous_relation",
        "cross_sentence",
    ],
)
def test_b02_qualification_only_hard_limits_cannot_be_selected_or_override_claim(limit):
    sub = {
        "id": "s1",
        "question": "A 抑制 B 吗？",
        "required": True,
        "target_entities": ["A"],
        "status": "answered",
        "candidates": [
            candidate(
                "c_hard",
                summary="A 抑制 B。",
                revision="r1",
                hard_limits=[limit],
                reviewable=True,
            ),
            candidate(
                "c_good", summary="A 抑制 B。", revision="r1", reviewable=True
            ),
        ],
        "claims": [{"text": "A 抑制 B。", "citations": ["c_hard"]}],
    }
    active = {"r1"}
    pool = {
        row["candidate_id"]: row
        for row in sr.explain_review_pool(sub, active_ids=active)
    }
    assert pool["c_hard"]["in_review_pool"] is False
    assert pool["c_hard"]["drop_reason"] == limit
    assert pool["c_good"]["in_review_pool"] is True
    assert limit in sr.hard_limit_reasons(
        sub["candidates"][0], subquestion=sub, active_ids=active
    )
    assert sr.build_request(sub, active_ids=active)["candidate_ids"] == ["c_good"]

    reviewed = sr.review_subquestion(
        sub, {"action": "select", "candidate_id": "c_hard"}, active_ids=active
    )
    assert reviewed["status"] == "insufficient"
    assert reviewed["claims"] == []
    assert reviewed["direct_citations"] == []
    assert reviewed["reason"] == limit
    assert reviewed["review"]["status"] == "invalid"
    assert reviewed["review"]["reason"] == "hard_limit"
    assert limit in reviewed["review"]["hard_limits"]


@pytest.mark.parametrize("bad_id", [None, "", "   "])
def test_b02_missing_candidate_or_subquestion_id_is_rejected(bad_id):
    sub_missing_cid = {
        "id": "s1",
        "target_entities": ["A"],
        "candidates": [{"id": bad_id, "entities": ["A"], "summary": "A 的阈值为 5。"}],
        "claims": [],
    }
    sub_omitted_cid = {
        "id": "s1",
        "target_entities": ["A"],
        "candidates": [{"entities": ["A"], "summary": "A 的阈值为 5。"}],
        "claims": [],
    }
    for sub in (sub_missing_cid, sub_omitted_cid):
        for fn in (
            lambda s=sub: sr.explain_review_pool(s),
            lambda s=sub: sr.reviewable_candidate_ids(s),
            lambda s=sub: sr.build_request(s),
            lambda s=sub: sr.review_subquestion(s, None),
            lambda s=sub: sr.aggregate([s]),
            lambda s=sub: sr.review_subquestions([s]),
        ):
            with pytest.raises(ValueError, match="candidate id is required"):
                fn()

    sub_bad_sid = one_answer(sid="s1")
    sub_bad_sid["id"] = bad_id
    with pytest.raises(ValueError, match="subquestion id is required"):
        sr.aggregate([sub_bad_sid])


def test_b02_duplicate_candidate_ids_are_rejected_across_all_entry_points():
    sub = one_answer("s1", "1")
    sub["candidates"].append(candidate(1, summary="A 的阈值为 7。", reviewable=True))
    for fn in (
        lambda: sr.explain_review_pool(sub),
        lambda: sr.reviewable_candidate_ids(sub),
        lambda: sr.build_request(sub),
        lambda: sr.review_subquestion(sub, {"action": "select", "candidate_id": "1"}),
        lambda: sr.aggregate([sub]),
        lambda: sr.review_subquestions([sub]),
    ):
        with pytest.raises(ValueError, match="duplicate candidate id"):
            fn()


def test_b02_wrong_direction_required_path_is_rejected_as_direction_conflict():
    part = chain_sub(complete=True)
    # Reverse middle hop B->C into C->B.
    part["paths"] = [
        {"from": "A", "to": "B", "support": "e1"},
        {"from": "C", "to": "B", "support": "e2"},
        {"from": "C", "to": "D", "support": "e3"},
    ]
    for item in part["candidates"]:
        item["revision"] = "r1"
    result = sr.aggregate([part], citation_budget=4, active_ids={"r1"})
    state = result["subanswers"][0]
    assert result["status"] == "insufficient"
    assert state["status"] == "insufficient"
    assert state["reason"] == "direction_conflict"
    assert state["issues"][0]["hop"] == ["B", "C"]
    assert state["issues"][0]["reversed_hop"] == ["C", "B"]
    assert state["claims"] == []
    assert state["support_paths"] == []
    assert state["support_citations"] == []


def test_b02_pr31_path_hard_limits_numeric_ranges_and_bool_budgets():
    # Optional path support must be active and not excluded.
    opt = multi_path_sub(required_paths=[], include_bc=False)
    opt["candidates"][0]["revision"] = "r1"
    opt["candidates"][1]["revision"] = "old"
    opt["candidates"][2]["revision"] = "r1"
    res_opt = sr.aggregate([opt], citation_budget=4, active_ids={"r1"})
    assert res_opt["status"] == "answered"
    assert res_opt["subanswers"][0]["support_paths"] == []
    assert res_opt["subanswers"][0]["support_citations"] == []

    # Required path support must honor explicit exclusion.
    req = multi_path_sub(required_paths=[["A", "B"]], include_bc=False)
    req["excluded_entities"] = ["A"]
    res_req = sr.aggregate([req], citation_budget=4)
    assert res_req["status"] == "insufficient"
    assert res_req["subanswers"][0]["reason"] == "excluded"

    # Range hyphen is not treated as a negative sign.
    part = one_answer(text="A 的阈值为 5mg-7mg。")
    part["claims"][0]["text"] = "A 的阈值为 7mg。"
    assert sr.aggregate([part], citation_budget=4)["status"] == "answered"
    part["claims"][0]["text"] = "A 的阈值为 -7mg。"
    assert sr.aggregate([part], citation_budget=4)["status"] == "insufficient"

    for bad_bool in (True, False):
        with pytest.raises(ValueError, match="citation_budget"):
            sr.aggregate([one_answer()], citation_budget=bad_bool)
        with pytest.raises(ValueError, match="max_options"):
            sr.reviewable_candidate_ids(one_answer(), max_options=bad_bool)


# ---------------------------------------------------------------------------
# Round 4 port: every qualification hard reason reaches #11 hard limits in
# the main #51 review_assembly mapping (13 reasons -> 9 limits).
# ---------------------------------------------------------------------------


HARD_REASON_LIMITS = {
    "withdrawn": "unpublished",
    "unpublished": "unpublished",
    "revision_mismatch": "unpublished",
    "subject_conflict": "subject_conflict",
    "ambiguous_subject": "subject_conflict",
    "explicit_exclusion": "excluded",
    "quantity_conflict": "numeric_conflict",
    "value_conflict": "numeric_conflict",
    "value_insufficient": "numeric_insufficient",
    "direction_conflict": "direction_conflict",
    "negation_conflict": "negation_conflict",
    "qualifier_conflict": "qualifier_conflict",
    "ambiguous_relation": "ambiguous_relation",
    "cross_sentence": "cross_sentence",
}


def test_review_assembly_maps_every_qualification_hard_reason():
    assert set(HARD_REASON_LIMITS) == set(HARD_REASONS)
    assert ra._HARD_LIMIT_BY_REASON == HARD_REASON_LIMITS
    assert set(HARD_REASON_LIMITS.values()) == set(sr.HARD_LIMITS)


@pytest.mark.parametrize("reason", sorted(HARD_REASONS))
def test_review_assembly_qualification_hard_reason_blocks_a_legacy_claim(reason):
    limit = HARD_REASON_LIMITS[reason]
    verdict = _ra_verdict(
        "c1",
        role="direct",
        conclusion="rejected",
        reason=reason,
        hard=True,
        reviewable=False,
    )
    result = _ra_result(
        _ra_qual(verdict),
        [{"text": "A 的阈值为 5。", "citations": ["c1"]}],
    )
    record = ra.run_shadow(
        _ra_q(),
        result,
        plan_contract=_ra_plan_one(),
        evidence={
            "c1": {"summary": "A 的阈值为 5。", "entities": ["A"], "revision": "c1"}
        },
        active_ids={"c1"},
    )
    assert record["status"] == "ok"
    sub = record["subquestions"][0]
    assert sub["status"] == "insufficient"
    assert sub["reason"] == limit
    assert sub["direct_citations"] == []
    assert sub["reason_counts"] == {limit: 1}
    assert sub["review"]["action"] == "keep"


def test_active_ids_requires_an_explicit_published_revision():
    part = one_answer()
    assert "revision" not in part["candidates"][0]
    assert sr.hard_limit_reasons(
        part["candidates"][0], subquestion=part, active_ids={"r1"}
    ) == ("unpublished",)
    result = sr.aggregate([part], citation_budget=4, active_ids={"r1"})
    state = result["subanswers"][0]
    assert result["status"] == "insufficient"
    assert result["strict_pass"] is False
    assert state["reason"] == "unpublished"
    assert state["claims"] == [] and state["direct_citations"] == []
    explicit_none = deepcopy(part)
    explicit_none["candidates"][0]["revision"] = None
    assert sr.aggregate([explicit_none], citation_budget=4, active_ids={"r1"})[
        "status"
    ] == "insufficient"


def test_duplicate_candidate_ids_are_rejected_by_all_review_entry_points():
    good = candidate(
        "same", summary="A 的阈值为 5。", semantic_conflict=True, revision="new"
    )
    bad = candidate(
        "same", summary="A 的阈值为 9。", revision="old", published=False
    )
    sub = {
        "id": "s1",
        "question": "A 的阈值是多少？",
        "target_entities": ["A"],
        "candidates": [good, bad],
        "claims": [{"text": "A 的阈值为 5。", "citations": ["same"]}],
        "status": "answered",
    }
    calls = {
        "reviewable": lambda: sr.reviewable_candidate_ids(sub, active_ids={"new"}),
        "request": lambda: sr.build_request(sub, active_ids={"new"}),
        "select": lambda: sr.review_subquestion(
            sub, {"action": "select", "candidate_id": "same"}, active_ids={"new"}
        ),
        "aggregate": lambda: sr.aggregate([sub], active_ids={"new"}),
        "review_all": lambda: sr.review_subquestions(
            [sub],
            {"s1": {"action": "select", "candidate_id": "same"}},
            active_ids={"new"},
        ),
    }
    for name, call in calls.items():
        with pytest.raises(ValueError, match="duplicate candidate id"):
            call()
            pytest.fail(f"{name} accepted a duplicate candidate id")


def test_duplicate_candidate_id_collision_uses_string_identity():
    sub = one_answer("s1", "1")
    sub["candidates"].append(candidate(1, summary="A 的阈值为 7。"))
    before = deepcopy(sub)
    with pytest.raises(ValueError, match="duplicate candidate id"):
        sr.aggregate([sub])
    assert sub == before


def test_optional_path_support_must_be_active():
    part = multi_path_sub(required_paths=[], include_bc=False)
    part["candidates"][0]["revision"] = "r1"
    part["candidates"][1]["revision"] = "old"
    part["candidates"][2]["revision"] = "r1"
    result = sr.aggregate([part], citation_budget=4, active_ids={"r1"})
    state = result["subanswers"][0]
    assert result["status"] == "answered"
    assert state["support_citations"] == []
    assert state["support_paths"] == []


def test_optional_path_support_honours_explicit_exclusion():
    part = multi_path_sub(required_paths=[], include_bc=False)
    part["excluded_entities"] = ["A"]
    result = sr.aggregate([part], citation_budget=4)
    state = result["subanswers"][0]
    assert result["status"] == "answered"
    assert state["support_citations"] == []
    assert state["support_paths"] == []


def test_required_path_support_honours_explicit_exclusion():
    part = multi_path_sub(required_paths=[["A", "B"]], include_bc=False)
    part["excluded_entities"] = ["A"]
    result = sr.aggregate([part], citation_budget=4)
    state = result["subanswers"][0]
    assert state["status"] == "insufficient"
    assert state["reason"] == "excluded"
    assert state["support_citations"] == []


@pytest.mark.parametrize(
    ("claim_text", "summary"),
    [
        ("A 的阈值为 -5。", "A 的阈值为 5。"),
        ("A 的阈值为 5。", "A 的阈值为 -5。"),
        ("A 的阈值为 −5。", "A 的阈值为 5。"),
        ("A 的阈值为 5。", "A 的阈值为 −5。"),
    ],
)
def test_signed_numeric_claims_conflict(claim_text, summary):
    part = one_answer(text=summary)
    part["claims"][0]["text"] = claim_text
    result = sr.aggregate([part], citation_budget=4)
    state = result["subanswers"][0]
    assert state["status"] == "insufficient"
    assert state["reason"] == "numeric_conflict"
    assert "numeric_conflict" in sr.hard_limit_reasons(
        part["candidates"][0], subquestion=part, claim_text=claim_text
    )


@pytest.mark.parametrize(
    ("claim_text", "summary"),
    [
        ("A 的阈值为 -5。", "A 的阈值为 -5.0。"),
        ("A 的阈值为 −5。", "A 的阈值为 -5。"),
        ("A 的阈值为 +5。", "A 的阈值为 5。"),
    ],
)
def test_signed_equivalent_numbers_are_supported(claim_text, summary):
    part = one_answer(text=summary)
    part["claims"][0]["text"] = claim_text
    result = sr.aggregate([part], citation_budget=4)
    assert result["status"] == "answered"
    assert result["subanswers"][0]["reason"] is None


@pytest.mark.parametrize("claim_text", ["A 的阈值为 5。", "A 的阈值为 7。"])
def test_hyphen_range_is_not_read_as_a_negative_sign(claim_text):
    part = one_answer(text="A 的阈值为 5-7。")
    part["claims"][0]["text"] = claim_text
    result = sr.aggregate([part], citation_budget=4)
    assert result["status"] == "answered"


@pytest.mark.parametrize(
    "raw,val,expected_status",
    [
        ("5-7", "-7", "insufficient"),
        ("5-7", "7", "answered"),
        ("5\u22127", "-7", "insufficient"),
        ("5\u22127", "7", "answered"),
        ("1,000", "1", "insufficient"),
        ("1,000", "1000", "answered"),
        ("1,000", "1,000", "answered"),
        ("-7", "-7", "answered"),
        ("-7", "7", "insufficient"),
        ("\uff0d\uff17", "7", "insufficient"),
        ("\uff0d\uff17", "-7", "answered"),
        ("\uff0d\uff17", "\u22127", "answered"),
        ("\ufe637", "7", "insufficient"),
        ("\ufe637", "-7", "answered"),
        ("\uff0b\uff17", "7", "answered"),
        ("\uff0b\uff17", "-7", "insufficient"),
        ("5\uff5e7", "7", "answered"),
        ("5\u20137", "-7", "insufficient"),
        ("-5--3", "-3", "answered"),
        ("-5--3", "3", "insufficient"),
        ("5 7", "57", "insufficient"),
        ("5 7", "5", "answered"),
        ("5 7", "7", "answered"),
        ("- 7", "-7", "insufficient"),
        ("5 .7", "5.7", "insufficient"),
        ("10\u00b2", "102", "insufficient"),
        # 10² is the number 100 under #47 structured powers, not a bare 10.
        ("10\u00b2", "10", "insufficient"),
        # Temperature is a physical dimension: a bare count ("个") cannot prove it.
        ("-5\u2103", "-5", "insufficient"),
        ("-5\u2103", "5", "insufficient"),
        ("\uff0d\uff17mg", "7mg", "insufficient"),
        ("\uff0d\uff17mg", "-7mg", "answered"),
        ("5-7mg", "7mg", "answered"),
        ("5-7mg", "-7mg", "insufficient"),
        ("5mg-7mg", "7mg", "answered"),
        ("5mg-7mg", "-7mg", "insufficient"),
        ("5mg\u22127mg", "7mg", "answered"),
        ("5mg\u22127mg", "-7mg", "insufficient"),
        ("5次-7次", "7次", "answered"),
        ("5次-7次", "-7次", "insufficient"),
        ("-0.5mV", "-0.5mV", "answered"),
        ("-0.5mV", "0.5mV", "insufficient"),
        ("第1次测得-0.5mV", "-0.5mV", "answered"),
        ("第1次测得-0.5mV", "0.5mV", "insufficient"),
        ("-10℃至-5℃", "-5℃", "answered"),
        ("-10℃至-5℃", "5℃", "insufficient"),
        ("-10--5", "-5", "answered"),
        ("-10--5", "5", "insufficient"),
        ("-10~-5", "-5", "answered"),
        ("-10~-5", "5", "insufficient"),
        ("0.12s-0.20s", "0.20s", "answered"),
        ("0.12s-0.20s", "-0.20s", "insufficient"),
        ("3:2", "3:2", "answered"),
        ("13:20", "3:2", "insufficient"),
        ("1.5%", "1.5%", "answered"),
        ("1.5%", "5%", "insufficient"),
        ("4×10^9/L-10×10^9/L", "10^9/L", "insufficient"),
        ("4×10^9/L-10×10^9/L", "4e9/L", "answered"),
        ("5mm²-7mm²", "7mm²", "answered"),
        ("5mm²-7mm²", "-7mm²", "insufficient"),
        ("5m²-7m²", "7m²", "answered"),
        ("5m²-7m²", "-7m²", "insufficient"),
        ("10³-10⁴", "10⁴", "answered"),
        ("10³-10⁴", "-10⁴", "insufficient"),
        ("1,000mg", "1000mg", "answered"),
        ("14mg", "4mg", "insufficient"),
        ("14", "4", "insufficient"),
        ("4", "14", "insufficient"),
        ("4/14", "4", "answered"),
        ("4/14", "14", "answered"),
    ],
)
def test_unified_numeric_ranges_thousands_and_signs_in_review(raw, val, expected_status):
    part = one_answer(text=f"甲酶有{raw}个亚基。")
    part["claims"][0]["text"] = f"甲酶有{val}个亚基。"
    result = sr.aggregate([part], citation_budget=4)
    assert result["status"] == expected_status


@pytest.mark.parametrize("bad_bool", [True, False])
def test_subquestion_review_rejects_bool_budgets_and_max_options(bad_bool):
    part = one_answer("s1", "p1")
    with pytest.raises(ValueError, match="citation_budget"):
        sr.aggregate([deepcopy(part)], citation_budget=bad_bool)
    with pytest.raises(ValueError, match="max_options"):
        sr.reviewable_candidate_ids(part, max_options=bad_bool)


# ---------------------------------------------------------------------------
# Structured numeric semantics (#47): units, comparators, binding and hard limits
# ---------------------------------------------------------------------------


@pytest.mark.parametrize(
    ("summary", "claim", "expected_reason"),
    [
        ("A 的阈值为 7mg。", "A 的阈值为 7g。", "numeric_conflict"),
        ("A 的阈值为 7mg。", "A 的阈值为 0.007g。", None),
        ("A 的阈值为 7mg/mL。", "A 的阈值为 7mg。", "numeric_conflict"),
        ("A 的阈值为 1000ms。", "A 的阈值为 1s。", None),
        ("A 的阈值为 7mV。", "A 的阈值为 7。", "numeric_insufficient"),
        ("A 的阈值为 7。", "A 的阈值为 7mV。", "numeric_insufficient"),
        ("A 的阈值为 7xyz。", "A 的阈值为 7xyz。", "numeric_insufficient"),
        ("A 的阈值为 7xyz。", "A 的阈值为 7。", "numeric_insufficient"),
        ("A 的阈值为 7。", "A 的阈值为 7xyz。", "numeric_insufficient"),
        ("A 的阈值为 5-7mg。", "A 的阈值为 6mg。", None),
        ("A 的阈值为 5-7mg。", "A 的阈值为 -7mg。", "numeric_conflict"),
        ("A 的阈值为 -5℃。", "A 的阈值为 268.15K。", None),
        ("A 的阈值为 -5℃。", "A 的阈值为 -5。", "numeric_insufficient"),
    ],
)
def test_structured_numeric_semantics_in_review(summary, claim, expected_reason):
    part = one_answer("s1", "p1", text=summary)
    part["claims"][0]["text"] = claim
    result = sr.aggregate([part], citation_budget=4)
    state = result["subanswers"][0]
    if expected_reason is None:
        assert result["status"] == "answered"
        assert state["status"] == "answered"
    else:
        assert result["status"] == "insufficient"
        assert state["reason"] == expected_reason
    reasons = sr.hard_limit_reasons(
        part["candidates"][0], subquestion=part, claim_text=claim
    )
    if expected_reason is None:
        assert "numeric_conflict" not in reasons
        assert "numeric_insufficient" not in reasons
    else:
        assert expected_reason in reasons


def test_numeric_insufficient_flag_is_hard_and_not_selectable():
    bad = candidate(
        "bad",
        summary="A 的阈值为 7mV。",
        semantic_conflict=True,
        numeric_insufficient=True,
        revision="new",
    )
    good = candidate(
        "good",
        summary="A 的阈值为 5mV。",
        semantic_conflict=True,
        revision="new",
    )
    sub = {
        "id": "s1",
        "question": "A 的阈值是多少？",
        "target_entities": ["A"],
        "candidates": [bad, good],
        "claims": [{"text": "A 的阈值为 5mV。", "citations": ["good"]}],
        "status": "answered",
    }
    assert "numeric_insufficient" in sr.HARD_LIMITS
    assert sr.reviewable_candidate_ids(sub, active_ids={"new"}) == ("good",)
    reviewed = sr.review_subquestion(
        sub, {"action": "select", "candidate_id": "bad"}, active_ids={"new"}
    )
    assert reviewed["review"]["status"] == "invalid"
    assert reviewed["review"]["reason"] == "hard_limit"
    assert "numeric_insufficient" in reviewed["review"]["hard_limits"]
    assert reviewed["status"] == "answered"
    assert reviewed["claims"] == sub["claims"]
    assert reviewed["direct_citations"] == ["good"]


def test_cross_subject_factor_cannot_rescue_a_numeric_claim():
    part = one_answer("s1", "p1", text="A 为 7mg，B 为 10mg。")
    part["claims"] = [{"text": "A 为 10mg。", "citations": ["p1"]}]
    result = sr.aggregate([part], citation_budget=4)
    state = result["subanswers"][0]
    assert result["status"] == "insufficient"
    assert state["reason"] == "numeric_conflict"
    issue = next(item for item in state["issues"] if item["reason"] == "numeric_conflict")
    assert issue["numbers"] == ["10"]


def test_same_number_under_another_attribute_does_not_verify_the_claim():
    part = one_answer("s1", "p1", text="A 的剂量为 7mg，A 的半衰期为 10h。")
    part["claims"] = [{"text": "A 的半衰期为 10h。", "citations": ["p1"]}]
    assert sr.aggregate([part], citation_budget=4)["status"] == "answered"
    part["claims"] = [{"text": "A 的剂量为 10h。", "citations": ["p1"]}]
    result = sr.aggregate([part], citation_budget=4)
    assert result["status"] == "insufficient"
    assert result["subanswers"][0]["reason"] == "numeric_conflict"


def test_ambiguous_parallel_numeric_subjects_stay_insufficient():
    part = one_answer("s1", "p1", text="A 和 B 分别为 7mg 和 10mg。")
    part["claims"] = [{"text": "A 为 7mg。", "citations": ["p1"]}]
    result = sr.aggregate([part], citation_budget=4)
    assert result["status"] == "insufficient"
    assert result["subanswers"][0]["reason"] == "numeric_insufficient"


@pytest.mark.parametrize(
    "summary,claim,expected_reason",
    [
        ("A 的阈值为 [5,7]mg。", "A 的阈值为 6mg。", None),
        ("A 的阈值为 [5,7)mg。", "A 的阈值为 7mg。", "numeric_conflict"),
        ("A 的阈值为 5 mg×s。", "A 的阈值为 5mg。", "numeric_conflict"),
        ("A 的阈值为 5 mg·(s)。", "A 的阈值为 5mg。", "numeric_insufficient"),
        ("A 为 CD4+。", "A 为 4。", "numeric_insufficient"),
        ("A 为 IL-6。", "A 为 -6。", "numeric_insufficient"),
        ("A 为 SpO2 98%。", "A 为 2。", "numeric_conflict"),
        ("A 为 SpO2 98%。", "A 为 98%。", None),
        ("A 为 98%。", "A 为 SpO2 98%。", None),
        ("A 有7个小时。", "A 有7小时。", None),
        ("A 有7周岁。", "A 有7周。", "numeric_insufficient"),
    ],
)
def test_bracket_products_identifiers_and_cjk_units_in_review(
    summary, claim, expected_reason
):
    part = one_answer("s1", "p1", text=summary)
    part["claims"][0]["text"] = claim
    result = sr.aggregate([part], citation_budget=4)
    state = result["subanswers"][0]
    if expected_reason is None:
        assert result["status"] == "answered"
        assert state["status"] == "answered"
    else:
        assert result["status"] == "insufficient"
        assert state["reason"] == expected_reason
    reasons = sr.hard_limit_reasons(
        part["candidates"][0], subquestion=part, claim_text=claim
    )
    if expected_reason is None:
        assert "numeric_conflict" not in reasons
        assert "numeric_insufficient" not in reasons
    else:
        assert expected_reason in reasons
