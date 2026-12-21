from copy import deepcopy

import pytest

from app.evidence_pipeline import diagnose


def example():
    return {
        "claims": [{"citations": ["p"]}],
        "citations": [{"id": "p", "revision": "r"}],
        "trace": {
            "plan_contract": {"status": "ok", "report": {"diffs": [
                {"index": 0, "raw": ["A"], "validated": ["A"], "actual": ["A"]}]}},
            "subquestion_review": {"status": "ok", "subanswers": [
                {"id": "1", "status": "answered", "direct_citations": ["p"]}]},
            "final_candidates": ["p"],
            "qualification_shadow": {"status": "ok", "candidate_count": 1, "target": "A",
                                     "verdicts": [{"candidate_id": "p", "revision": "r",
                                                   "eligible": True, "hard": False}]},
        },
    }


@pytest.mark.parametrize("issue", [
    "target_mismatch", "candidate_count_mismatch", "review_unit_mismatch",
    "unqualified_citation", "citation_revision_mismatch", "no_qualified_evidence",
    "qualification_target_mismatch", "assembly_gap", "review_mismatch",
])
def test_first_divergence_cannot_change_answer(issue):
    row = example()
    assert diagnose(row)["status"] == "ok"
    trace = row["trace"]
    quality = trace["qualification_shadow"]
    review = trace["subquestion_review"]["subanswers"][0]
    mutate = {
        "target_mismatch": lambda: trace["plan_contract"]["report"]["diffs"][0].update(actual=["B"]),
        "candidate_count_mismatch": lambda: quality.update(candidate_count=0),
        "review_unit_mismatch": lambda: review.update(id="2"),
        "unqualified_citation": lambda: row["claims"][0].update(citations=["other"]),
        "citation_revision_mismatch": lambda: row["citations"][0].update(revision="old"),
        "no_qualified_evidence": lambda: quality["verdicts"][0].update(hard=True),
        "qualification_target_mismatch": lambda: quality.update(target="B"),
        "assembly_gap": lambda: row.update(claims=[]),
        "review_mismatch": lambda: review.update(direct_citations=[]),
    }
    mutate[issue]()
    before = deepcopy(row)
    report = diagnose(row)
    assert report["status"] == "fallback" and report["units"][0]["reason"] == issue
    assert not report["applied"] and not report["extra_requests"]
    assert row == before


def test_directed_proposal_requires_unique_published_proof():
    from app.relation_shadow import propose

    cat = {"A": {"aliases": ["循环器官"]}, "B": {"name": "远端腔"}}
    edge = {"subject": "A", "predicate": "体循环泵", "object": "B"}
    evidence = {
        "s": {"id": "s", "revision": "live", "relations": [edge], "kind": "context",
              "entities": ["A"], "summary": "循环器官的远端腔向全身泵血。"},
        "t": {"id": "t", "revision": "live", "relations": [], "kind": "definition",
              "entities": ["B"], "summary": "远端腔是向体循环泵血的心腔。"},
    }
    question = "循环器官向全身泵血的是哪个心腔？"

    def run(text=question, pool=("s", "t"), limit=2):
        return propose(text, {"final_candidates": pool}, cat, evidence, {"live"}, limit)

    assert run()["direct"] == ["s", "t"]
    assert run()["applied"] is False
    for pool in (("t",), ("s",), ("s", "s", "t")):
        assert run(pool=pool)["status"] == "fallback"
    assert run(limit=1)["status"] == "fallback"
    for text in ("从全身回流到循环器官的是哪个心腔？", "另一个器官向全身泵血的是哪个心腔？",
                 "循环器官不向全身泵血的是哪个心腔？", "根据资料向全身泵血的是哪个心腔？"):
        assert run(text)["status"] == "fallback"
    evidence["t"]["revision"] = "withdrawn"
    assert run()["reason"] == "stale_pool"
    evidence["t"]["revision"] = "live"
    evidence["other"] = {**evidence["s"], "relations": [{**edge, "object": "C"}]}
    assert run()["reason"] == "ambiguous_relation"


def test_explicit_qualification_channel_precedes_diagnostic_trace():
    row = example()
    record = row["trace"].pop("qualification_shadow")
    row["trace"]["qualification_shadow"] = {"status": "error"}
    side = {1: {"qualification_shadow": record}}
    assert diagnose(row, qualification_shadows=side)["status"] == "ok"
    row["trace"]["qualification_shadow"] = record
    assert diagnose(row, qualification_shadows={})["status"] == "fallback"
