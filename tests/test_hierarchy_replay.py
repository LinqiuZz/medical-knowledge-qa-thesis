"""Offline comparison proofs and pre-retrieval clarification. Synthetic data only."""

from copy import deepcopy

import pytest

from app import entity_roles, hierarchy, store, workflow
from app.models import Article, Question
from app.planning import QueryPlan
from app.recall import Recall
from benchmarks import hierarchy_replay as experiment

NAMES = {"a": "青羽型", "b": "白羽型", "c": "长羽型"}
CAT = {k: dict(name=v, aliases=[v], kind="表型") for k, v in NAMES.items()}
PLAN = dict(targets=["a", "b"], mentions=[
    dict(entity_id="a", role="comparison", start=2, end=5),
    dict(entity_id="b", role="comparison", start=6, end=9),
])
QUERY = QueryPlan(["a", "b"], "comparison", None, None, None, None)
ASK = "青羽型和白羽型谁更上位？"
CARD = dict(id="r.1", revision="r", entities=["a", "b", "c"], kind="definition",
            summary="青羽型的直接上位表型为白羽型、长羽型。",
            relations=[dict(subject="a", predicate=hierarchy.UP, object=i) for i in ("b", "c")])


@pytest.mark.parametrize("question", [ASK, "请问青羽型与白羽型的父子关系如何？",
                                       "青羽型和白羽型相比，哪一个更为下位？"])
def test_open_pair(question):
    assert hierarchy.match(question, PLAN, QUERY, CAT)


@pytest.mark.parametrize("question", [
    "青羽型和白羽型哪个不是上位表型？", "根据手册，青羽型和白羽型谁更上位？",
    "青羽型和白羽型谁的上位是什么？", "青羽型和白羽型之间有几个层级？",
    "青羽型和白羽型有什么区别？", "白羽型和青羽型谁更上位？",
    "青羽型和白羽型谁更上位，还是长羽型？", "青羽型是白羽型的父级吗？",
    "青羽型和白羽型相比，它的上位表型是什么？", "青羽型和白羽型谁更上位以及有什么功能？",
])
def test_preserves_all_constraints(question):
    assert not hierarchy.match(question, PLAN, QUERY, CAT)


def test_binding_and_source_are_required():
    ambiguous = dict(CAT, z=CAT["b"])
    assert not hierarchy.match(ASK, PLAN, QUERY, ambiguous)
    assert not hierarchy.match(ASK, dict(PLAN, reference="a"), QUERY, CAT)
    from dataclasses import replace
    assert not hierarchy.match(ASK, PLAN, replace(QUERY, scope="指南"), CAT)
    assert not hierarchy.match(ASK, PLAN, replace(QUERY, excluded=("b",)), CAT)


def prove(pool, ids=("a", "b"), *, cards=None, catalogue=CAT, retired=()):
    active = cards if cards is not None else {"r.1": CARD}
    return hierarchy.prove(ASK, ids, pool, {"r": {"passages": [1, 2]}},
                           catalogue, active, retired, 4)


def test_forward_edge_not_mention_order_and_no_candidate_mutation():
    pool = [dict(CARD, id="noise.1"), deepcopy(CARD)]
    before = deepcopy(pool)
    result = prove(pool, ids=("b", "a"))
    assert result == prove(pool) and pool == before
    assert (result.child, result.parent, result.passage) == ("a", "b", "r.1")
    assert result.reasons == ("unpublished", "supported")
    assert prove([CARD], ids=("b", "c")).reason == "no_edge"


def test_reject_conflict_stale_and_missing_evidence():
    reverse = dict(CARD, id="r.2", relations=[
        dict(subject="b", predicate=hierarchy.UP, object="a")
    ])
    assert prove([CARD], cards={"r.1": CARD, "r.2": reverse}).reason == "conflicting_direction"
    assert prove([CARD], retired=["r.1"]).reason == "no_edge"
    assert prove([], cards={"r.1": CARD}).reason == "no_direct_proof"
    assert prove([CARD, CARD]).reason == "invalid_binding"
    assert not prove([CARD], catalogue=dict(CAT, z=CAT["c"])).passage
    assert not prove([dict(CARD, revision="stale")]).passage
    assert not prove([dict(CARD, summary=CARD["summary"] + "其它说明。")]).passage
    assert not prove([dict(CARD, relations=[])]).passage


@pytest.mark.parametrize("suffix", ["时，它的编码是什么？", "，它的英文名称是什么？"])
def test_singular_reference_needs_one_target(suffix):
    text = "比较青羽型与白羽型" + suffix
    assert entity_roles.ambiguous_pair_reference(text, PLAN)
    for bound in (dict(PLAN, reference="a"), dict(PLAN, antecedent=0), dict(PLAN, targets=["a"])):
        assert not entity_roles.ambiguous_pair_reference(text, bound)
    for pronoun in ("前者", "后者", "它们", "各自"):
        assert not entity_roles.ambiguous_pair_reference(text.replace("它", pronoun), PLAN)


def test_replay_fails_closed_on_pool_drift_or_unexplained_answer():
    row = dict(id="x", plan="p", inputs="i", diagnostics=[], outcome="a")
    experiment.check_pair(row, row)
    for change in (dict(inputs="other"), dict(outcome="b"), dict(plan="other")):
        with pytest.raises(ValueError):
            experiment.check_pair(row, dict(row, **change))
    with pytest.raises(ValueError, match="unsafe clarification"):
        experiment.check_pair(row, dict(row, diagnostics=[{"reason": "singular_reference"}],
                                        arms={"A": {"status": "answered"}}), clarify=True)


def test_offline_workflow_keeps_proof_and_restores_default(tmp_path, monkeypatch):
    monkeypatch.setenv("ECG_DB", str(tmp_path / "local.db"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    monkeypatch.delenv("NEO4J_URI", raising=False)
    store.init()
    article = Article.model_validate(dict(
        source="test_hier", title="分类示例", publisher="测试", url="https://example.org/test",
        entities=[dict(id=k, name=v, kind="表型") for k, v in NAMES.items()],
        passages=[dict(section="1", excerpt=CARD["summary"], terms=list(NAMES.values()),
                       **{k: CARD[k] for k in ("relations", "entities", "summary", "kind")})]))
    with store.database() as db:
        rev = store.create(db, article, None, "test")
        store.publish(db, rev, "test")
    q = Question(question=ASK, **experiment.replay.DESIGN["query"])
    assert not hierarchy.offline_comparison.get()
    baseline = workflow.answer(q, Recall(None))
    assert "hierarchy" not in baseline["trace"]
    token = hierarchy.offline_comparison.set(True)
    try:
        answer = workflow.answer(q, Recall(None))
    finally:
        hierarchy.offline_comparison.reset(token)
    assert answer["status"] == "answered"
    assert answer["trace"]["hierarchy"]["reason"] == "supported"
    assert answer["claims"][0]["citations"] == [rev + ".1"]
    assert answer["citations"][0]["revision"] == rev
    assert not hierarchy.offline_comparison.get()
