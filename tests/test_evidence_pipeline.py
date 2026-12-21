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


@pytest.mark.parametrize("reason,change", [
    ("plan_unavailable", lambda r: r["trace"].update(plan_contract={"status": "error"})),
    ("review_unavailable", lambda r: r["trace"].update(subquestion_review={"status": "error"})),
    ("ambiguous_target", lambda r: r["trace"]["plan_contract"]["report"]["diffs"][0].update(
        validated=[], actual=[])),
    ("empty_recall", lambda r: r["trace"].update(final_candidates=[])),
    ("qualification_unavailable", lambda r: r["trace"].update(
        qualification_shadow={"status": "error"})),
    ("candidate_mismatch", lambda r: r["trace"]["qualification_shadow"]["verdicts"][0].update(
        candidate_id="other")),
])
def test_additional_diagnose_branches_are_fail_closed(reason, change):
    row = example()
    assert diagnose(row)["status"] == "ok"
    change(row)
    before = deepcopy(row)
    report = diagnose(row)
    assert report["status"] == "fallback"
    if reason in {"plan_unavailable", "review_unavailable"}:
        assert report["reason"] == reason
    else:
        assert report["units"][0]["reason"] == reason
    assert not report["applied"] and not report["extra_requests"]
    assert row == before


def test_directed_proposal_all_reason_codes():
    from app.relation_shadow import propose

    cat = {"A": {"aliases": ["循环器官"]}, "B": {"name": "远端腔"}}
    edge = {"subject": "A", "predicate": "体循环泵", "object": "B"}
    base_evidence = {
        "s": {"id": "s", "revision": "live", "relations": [edge], "kind": "context",
              "entities": ["A"], "summary": "循环器官的远端腔向全身泵血。"},
        "t": {"id": "t", "revision": "live", "relations": [], "kind": "definition",
              "entities": ["B"], "summary": "远端腔是向体循环泵血的心腔。"},
    }
    question = "循环器官向全身泵血的是哪个心腔？"

    def run(text=question, pool=("s", "t"), evidence=None, limit=2):
        return propose(text, {"final_candidates": pool}, cat,
                       base_evidence if evidence is None else evidence, {"live"}, limit)

    assert run(text="循环器官向全身泵血的是哪一个？")["reason"] == "unsupported_intent"
    assert run(text="循环器官向全身的是哪个心腔？")["reason"] == "direction"
    assert run(text="循环器官不向全身泵血的是哪个心腔？")["reason"] == "constraint"
    assert run(pool=())["reason"] == "empty_or_duplicate_pool"
    assert run(pool=("s", "s"))["reason"] == "empty_or_duplicate_pool"
    assert run(pool=("t",))["reason"] == "missing_or_ambiguous_edge"
    assert run(pool=("s",))["reason"] == "missing_endpoint"
    stale = deepcopy(base_evidence)
    stale["t"]["revision"] = "withdrawn"
    assert run(evidence=stale)["reason"] == "stale_pool"
    ambiguous = deepcopy(base_evidence)
    ambiguous["other"] = {**ambiguous["s"], "id": "other",
                          "relations": [{**edge, "object": "C"}]}
    assert run(evidence=ambiguous)["reason"] == "ambiguous_relation"
    weak = deepcopy(base_evidence)
    weak["t"]["summary"] = "远端腔是向体循环泵血的结构。"
    assert run(evidence=weak)["reason"] == "insufficient_definition"
    # Empty entities on a definition card must not raise IndexError.
    empty_entities = deepcopy(base_evidence)
    empty_entities["t"]["entities"] = []
    assert run(evidence=empty_entities)["reason"] == "missing_endpoint"


def test_evidence_git_binding_fields():
    from unittest.mock import patch
    from benchmarks import evidence_pairs
    from benchmarks.evidence_pairs import BASE_COMMIT, REFERENCE_COMMIT, git_binding

    binding = git_binding()
    assert set(binding) == {
        "candidate_commit", "candidate_tree", "dirty", "baseline",
        "base_commit", "base_tree", "reference_commit",
    }
    assert binding["baseline"] == BASE_COMMIT
    assert binding["base_commit"] == BASE_COMMIT
    assert binding["reference_commit"] == REFERENCE_COMMIT
    assert binding["candidate_commit"] and len(binding["candidate_commit"]) == 40
    assert binding["candidate_tree"] and len(binding["candidate_tree"]) == 40
    assert binding["base_tree"] and len(binding["base_tree"]) == 40
    assert isinstance(binding["dirty"], bool)
    with patch.object(evidence_pairs, "_git", return_value=None):
        missing = git_binding()
    assert missing["candidate_commit"] is None and missing["dirty"] is None
    assert missing["base_commit"] is None and missing["baseline"] == BASE_COMMIT


def test_fusion_vector_ledger_metadata_matches_vector_stage():
    from app.recall_ledger import build_recall_ledger

    trace = {
        "selected": "fusion",
        "retrieved_by": {"bm25": ["a"], "vector": [], "graph": []},
        "vectors": {"status": "empty", "indexed": 0, "total": 0},
        "fusion": {"bm25": 1, "graph": 0, "shared": 0, "vector": 0,
                   "ids": ["a"], "inputs": {"lexical": ["a"], "vector": [], "graph": []}},
        "final_candidates": ["a"],
    }
    entries = {entry["stage"]: entry for entry in build_recall_ledger(
        trace, requested="fusion", budget=4)["entries"]}
    assert entries["vector"]["detail"]["status"] == "empty"
    assert entries["fusion"]["sources"] == ["lexical", "vector", "graph"]

    trace.pop("vectors")
    entries = {entry["stage"]: entry for entry in build_recall_ledger(
        trace, requested="fusion", budget=4)["entries"]}
    assert "vector" not in entries
    assert entries["fusion"]["sources"] == ["lexical", "graph"]
