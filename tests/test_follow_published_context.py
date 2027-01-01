"""Issue #7: every selected antecedent needs live direct evidence."""
from copy import deepcopy

import pytest

from app.entity_roles import follow
from app.subquestion_result import blank


def answer(key, entities, sources):
    contract = blank("answered")
    contract.update(entities=entities, source_revisions={p: "v1" for p in sources})
    return dict(id=key, status="answered", contract=contract,
                claims=[{"citations": sources}] if sources else [])


def resolve(parts, query="它是什么？", *, removed=False, excluded=False):
    catalogue = {i: dict(name=i, kind="检查") for i in ("a", "b")}
    if removed:
        del catalogue["a"]
    evidence = {
        p: dict(revision=rev, entities=ids, relations=[])
        for p, rev, ids in [
            ("one", "v1", ["a"]), ("pair", "v1", ["a", "b"]), ("new", "v2", ["a"])
        ]
    }
    original = deepcopy(parts)
    results = []
    for _ in range(2):
        mentions = [dict(entity_id="a", role="excluded")] if excluded else []
        plan = dict(query=query, intent="definition", targets=[], mentions=mentions)
        follow(plan, parts, catalogue, evidence)
        results.append(plan)
    assert results[0] == results[1]
    assert parts == original
    return results[0]


def assert_missing(plan):
    assert plan.get("missing_context")
    assert plan["targets"] == []
    assert not {"reference", "depends_on", "context_sources"}.intersection(plan)


@pytest.mark.parametrize("sources", [[], ["gone"], ["one", "gone"], ["new"]])
def test_earlier_focus_must_have_current_sources(sources):
    older = answer("first", ["a"], sources)
    pair = answer("second", ["a", "b"], ["pair"])
    assert_missing(resolve([older, pair], "佩戴时注意什么？"))


def test_earlier_focus_preserves_its_own_provenance():
    older = answer("first", ["a"], ["one", "one"])
    pair = answer("second", ["a", "b"], ["pair"])
    plan = resolve([older, pair], "佩戴时注意什么？")
    assert plan["targets"] == ["a"]
    assert plan["depends_on"] == "first"
    assert plan["context_sources"] == ["one"]


@pytest.mark.parametrize("query", ["它是什么？", "前者是什么？", "并有什么作用？"])
def test_removed_target_is_not_inherited(query):
    ids = ["a", "b"] if "前者" in query else ["a"]
    assert_missing(resolve([answer("s", ids, ["pair"])], query, removed=True))


def test_changed_revision_is_not_current():
    assert_missing(resolve([answer("s", ["a"], ["new"])]))


def test_exclusion_and_ambiguity_still_block_inheritance():
    for ids, excluded in [(["a"], True), (["a", "b"], False)]:
        plan = resolve([answer("s", ids, ["pair"])], excluded=excluded)
        assert plan["ambiguous"] and not plan["targets"]


def test_withdrawn_waveform_does_not_fall_back_to_previous_waveform():
    evidence = {"one": dict(revision="v1", entities=["a"], relations=[
        dict(subject="a", predicate="所属波群", object="gone")
    ])}
    plan = dict(query="该波群是什么？", intent="definition", targets=[], mentions=[])
    follow(plan, [answer("s", ["a"], ["one"])], {"a": dict(kind="波形")}, evidence)
    assert_missing(plan)


def test_legacy_answer_with_current_passage_id():
    prior = dict(id="s", status="answered", trace=dict(entities=["a"]),
                 claims=[dict(citations=["one"])])
    assert resolve([prior])["targets"] == ["a"]
