"""Synthetic, catalogue-bound evidence. No external calls or private questions."""
from copy import deepcopy

import pytest

from app import entity_roles, store
from benchmarks import parent_qualification as pq, scoped_child

S, P, Q = "HP_7700001", "HP_7700002", "HP_7700003"
CAT = {k: dict(name=name, aliases=[name, k.replace("_", ":")], kind="HPO 表型")
       for k, name in ((S, "紫翼型"), (P, "短翼型"), (Q, "浅色型"))}
ASK = "紫翼型的直接上位表型包括哪些"


def card(parents):
    names = "、".join(CAT[k]["name"] for k in parents)
    return dict(id="r.1", revision="r", entities=[S, *parents], kind="definition",
                summary=f"紫翼型（HP:7700001）的直接上位表型为{names}。HPO 英文定义为 “Violet wings.”",
                excerpt="Violet wings.", relations=[
                    dict(subject=S, predicate=pq.UP, object=k) for k in parents])


@pytest.mark.parametrize("text", [
    "紫翼型的直接下位表型有哪些", "哪些表型的直接上位表型是紫翼型",
    "不问紫翼型的直接上位表型有哪些", "依据图谱,紫翼型的直接上位表型有哪些",
    "紫翼型的直接上位表型有几个", "紫翼型的直接上位表型有哪些症状",
    "紫翼型和短翼型的直接上位表型有哪些", "紫翼型直接属于哪个", "紫翼型的直接上位表型包括哪些及其定义",
])
def test_reject_unbound_or_modified_requests(text):
    assert pq.match(text, entity_roles.scope(text, CAT), S, CAT) is None


def test_exact_span_and_direction():
    for text, mode in [(ASK,"list"), ("在表型分类中,紫翼型直接属于哪一类","single")]:
        plan = entity_roles.scope(text, CAT)
        assert pq.match(text, plan, S, CAT) == mode
        assert pq.match(text, dict(plan, reference=S), S, CAT) is None
        plan["mentions"][0]["start"] += 1
        assert pq.match(text, plan, S, CAT) is None


def test_complete_bound_list_and_immutable_pool():
    c = card([P,Q])
    graph = store.Evidence({"r.1": c})
    pool = [deepcopy(c)]
    original = deepcopy(pool)

    def resolve(items, mode="list", retired=()):
        return pq.resolve(ASK, S, mode, items, {"r": {"passages":[1]}}, CAT, graph, retired, 4)

    assert resolve(pool) == c
    assert resolve(pool) == c
    assert pool == original
    assert resolve(pool, "single") is None
    assert resolve(pool, retired={"r.1"}) is None
    assert resolve([]) is None
    assert resolve(pool * 2) is None
    assert resolve([card([P])]) is None
    assert resolve([dict(c,revision="old")]) is None
    assert resolve([dict(c,summary="unrelated")]) is None

def test_exact_forward_parents_in_offline_workflow(tmp_path, monkeypatch):
    from functools import partial
    from app import gateway, retrieval
    from app.models import Article
    from benchmarks import context_replay

    monkeypatch.setenv("ECG_DB", str(tmp_path / "parents.db"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    monkeypatch.delenv("NEO4J_URI", raising=False)
    monkeypatch.setattr(gateway, "post", lambda *a, **kw: pytest.fail("network"))
    store.init()
    passage = card([P,Q])
    for field in ("id", "revision"):
        passage.pop(field)
    doc = Article.model_validate(dict(
        source="wing_parent", title="合成分类", publisher="测试", url="https://example.org/wing",
        entities=[dict(id=k, **v) for k,v in CAT.items()],
        passages=[dict(section="分类", terms=[x["name"] for x in CAT.values()], **passage)]))
    with store.database() as con:
        rev = store.create(con, doc, None, "test")
        store.publish(con, rev, "test")
        cards = store.snapshot(con)[2]
    def run(text):
        case = type("Case", (), {"question": text + "？"})
        return context_replay.observe(case, cards, None)["arms"]["A"]
    before = run(ASK)
    monkeypatch.setattr(retrieval, "_rank_evidence", partial(pq.recover, retrieval._rank_evidence))
    assert run(ASK) == before
    monkeypatch.setattr(context_replay, "bind", partial(pq.bind_original, context_replay.bind))
    after = run(ASK)
    assert after["ordered_pool"] == before["ordered_pool"]
    assert after["valid"] and after["status"] == "answered"
    assert after["units"][0]["direct"] == ["wing_parent.1"]
    # The shortened positive request cannot authorize a complete parent list
    # when a dismissed parent is part of that list (#7, #168).
    for text in ("不问短翼型只问" + ASK, ASK + "，不用解释短翼型是什么"):
        blocked = run(text)
        unit, = blocked["units"]
        assert unit["targets"] == [S] and "wing_parent.1" in unit["candidate"]
        assert blocked["status"] == "insufficient" and not blocked["citations"]
    for text in ("紫翼型的直接上位表型是哪一个", "紫翼型的直接上位表型有哪些症状",
                 "根据不存在的图谱,紫翼型的直接上位表型包括哪些"):
        assert not run(text)["citations"]
    monkeypatch.setattr(retrieval, "_rank_evidence", partial(scoped_child.recover, retrieval._rank_evidence))
    for text in ("短翼型在浅色型相关表型中,直接下位表型是什么",
                 "在浅色型相关表型中,短翼型的直接下位表型是什么"):
        row = run(text)
        assert row["valid"] and row["status"] == "answered"
        assert row["units"][0]["targets"] == [P]
        assert row["units"][0]["direct"] == ["wing_parent.1"]


@pytest.mark.parametrize("text", [
    "根据甲卷,在浅色型相关表型中,短翼型的直接下位表型是什么",
    "在浅色型相关表型中,短翼型的直接上位表型是什么",
    "在浅色型相关表型中,短翼型的直接下位表型是什么颜色",
    "在浅色型相关表型中,短翼型的直接下位表型是什么及其定义",
    "在浅色型相关表型中,短翼型的直接下位表型不是哪个",
    "在浅色型相关表型中,浅色型的直接下位表型是什么",
    "在浅色型相关表型中,短翼型的直接下位表型是哪个表型,有几个",
])
def test_unbound_child_qualifiers(text):
    plan = dict(entity_roles.scope(text, CAT), _parent_original=text)
    assert scoped_child.roles(text, plan, CAT) is None


def test_child_requires_both_edges_and_unique_subject_in_same_revision():
    text = "在浅色型相关表型中,短翼型的直接下位表型是什么"
    plan = dict(entity_roles.scope(text, CAT), _parent_original=text)
    assert scoped_child.roles(text, plan, CAT) == (P, Q)
    assert not scoped_child.roles(text, dict(plan, _parent_original="仅按甲卷," + text), CAT)
    assert not scoped_child.roles(text, dict(plan, ambiguous=True), CAT)
    bad = deepcopy(plan)
    bad["mentions"][0]["role"] = "excluded"
    assert not scoped_child.roles(text, bad, CAT)
    c = card([P, Q])
    pool = [deepcopy(c)]
    graph = store.Evidence({"r.1": c})

    def resolve(items, snapshot=graph, retired=()):
        return scoped_child.resolve(text, P, Q, items, {"r": {"passages":[1,2]}},
                                    CAT, snapshot, retired, 4)

    assert resolve(pool) == c and pool == [c]
    assert resolve([]) is None
    assert resolve(pool, retired={"r.1"}) is None
    assert resolve([dict(c, revision="old")]) is None
    single = card([P])
    assert resolve([single], store.Evidence({"r.1":single})) is None
    extra = dict(c, id="r.2", entities=[Q,P],
                 relations=[dict(subject=Q, predicate=pq.UP, object=P)])
    assert resolve(pool, store.Evidence({"r.1":c, "r.2":extra})) is None
