"""Synthetic evidence and proposals; no address, sealed cases or network required."""
from copy import deepcopy

import pytest

from app import context_proof as proof, entity_roles, gateway, store
from app.models import Article
from benchmarks import context_replay as bench

PARENT, SUBJECT, CHILD = "HP_8000101", "HP_8000102", "HP_8000103"
CAT = {i: dict(name=name, kind="HPO 表型", aliases=[name]) for i, name in
       ((PARENT, "白羽型"), (SUBJECT, "青羽型"), (CHILD, "小青羽型"))}
BACKGROUND = "青羽型作为白羽型的一种,其定义是什么"
REFERENCE = ["青羽型的直接上位表型是什么", "哪个表型的直接上位表型是它"]


def card(subject, parent):
    name = CAT[subject]["name"]
    heading = f"{name}（{subject.replace('_', ':')}）的直接上位表型为{CAT[parent]['name']}。"
    definition = "An observed change in feather colour."
    return dict(summary=heading + f"HPO 英文定义为 “{definition}”", entities=[subject, parent],
                excerpt=definition + "\nis_a: " + parent.replace("_", ":"),
                kind="definition", relations=[dict(subject=subject, predicate=proof.UP, object=parent)])


def graph():
    return store.Evidence({
        "a.1": dict(card(SUBJECT, PARENT), revision="a", id="a.1"),
        "b.1": dict(card(CHILD, SUBJECT), revision="b", id="b.1"),
    })


def fixture(units, catalogue=CAT):
    plans = [entity_roles.scope(t, catalogue) for t in units]
    proposed = []
    for i, p in enumerate(plans):
        roles = [dict(index=j, confidence=.51, role="target" if m["entity_id"] == SUBJECT else "context")
                 for j, m in enumerate(p["mentions"])]
        proposed.append(dict(index=i, roles=roles, disposition="resolve", confidence=.61,
                             antecedent=0 if i else None, antecedent_confidence=.71 if i else None))
    return plans, dict(local=[bench.replay.shape(t, p) for t, p in zip(units, plans, strict=True)],
                       planning=dict(proposal=dict(version="E2.1", units=proposed)))


def test_pair_direction_and_prior():
    evidence = graph()
    pair = proof.reference(REFERENCE, SUBJECT, CAT, evidence)
    assert [p.passage for p in pair] == ["a.1", "b.1"]
    linked = dict(reference=SUBJECT, context_sources=["a.1"], depends_on=1)
    assert proof.verified(linked, pair[1], evidence, {"a", "b"})
    for update in (dict(missing_context=True), dict(reference=PARENT), dict(depends_on=2),
                   dict(context_sources=[]), dict(context_sources=["b.1"]), dict(ambiguous=True)):
        assert not proof.verified({**linked, **update}, pair[1], evidence, {"a", "b"})
    for active in (set(), {"a"}, {"b"}):
        assert not proof.verified(linked, pair[1], evidence, active)
    evidence.by_relation[(SUBJECT, proof.UP, True)][PARENT] = ["a.1"]
    assert proof.reference(REFERENCE, SUBJECT, CAT, evidence) is None


@pytest.mark.parametrize("modifier", ["未", "仅根据手册", "比较", "请排除", "依据资料", "患者"])
def test_scope_cannot_be_removed(modifier):
    assert not proof.background(modifier + BACKGROUND, SUBJECT, PARENT, CAT, graph())


def test_definition_must_be_bound_and_attribute_supported():
    db = graph()
    assert proof.background(BACKGROUND, SUBJECT, PARENT, CAT, db)
    assert not proof.background(BACKGROUND, PARENT, SUBJECT, CAT, db)
    assert not proof.background(BACKGROUND + "及其成人参考范围", SUBJECT, PARENT, CAT, db)
    db["a.1"]["excerpt"] = "unrelated"
    assert not proof.background(BACKGROUND, SUBJECT, PARENT, CAT, db)


def test_proposal_cannot_guess_across_mentions_or_context():
    plans, raw = fixture(REFERENCE)
    def bind(row):
        return bench.bind(row, REFERENCE, plans, [], CAT, graph(), CAT)
    assert bind(raw)[1]["_context_proof"].prior == "a.1"
    for change in (dict(antecedent=1), dict(antecedent=None, antecedent_confidence=None),
                   dict(confidence=float("nan")), dict(disposition="clarify")):
        invalid = deepcopy(raw)
        invalid["planning"]["proposal"]["units"][1].update(change)
        assert bind(invalid) == plans
    assert bind(None) == plans
    raw["local"][0]["mentions"][0][0] += 1
    assert bind(raw) == plans


def test_offline_workflow_uses_same_snapshot_and_no_model(tmp_path, monkeypatch):
    monkeypatch.setenv("ECG_DB", str(tmp_path / "qa.db"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    monkeypatch.delenv("NEO4J_URI", raising=False)
    monkeypatch.setattr(gateway, "post", lambda *a, **kw: pytest.fail("network"))
    store.init()
    article = Article.model_validate(dict(
        source="test_context", title="合成分类", publisher="测试", url="https://example.org/context",
        entities=[dict(id=k, **v) for k, v in CAT.items()],
        passages=[dict(section=str(i), terms=[CAT[s]["name"], CAT[p]["name"]], **card(s, p))
                  for i, (s, p) in enumerate(((SUBJECT, PARENT), (CHILD, SUBJECT)), 1)]))
    with store.database() as db:
        rev = store.create(db, article, None, "test")
        store.publish(db, rev, "test")
        _, catalogue, evidence, _ = store.snapshot(db)
    for units in ([BACKGROUND], REFERENCE):
        _, receipt = fixture(units, catalogue)
        query = type("Case", (), {"question": "？".join(units) + "？"})
        before = bench.observe(query, evidence, None)
        result = bench.observe(query, evidence, receipt)
        assert result["arms"]["A"]["status"] == "answered"
        assert result["arms"]["A"]["valid"]
        assert len(result["events"]) == len(units)
        assert [unit["direct"] for unit in result["arms"]["A"]["units"]] == [
            [f"test_context.{i+1}"] for i in range(len(units))]
        assert bench.observe(query, evidence, None)["digest"] == before["digest"]


def test_qualification_diagnostic_does_not_change_answer(tmp_path, monkeypatch):
    monkeypatch.setenv("ECG_DB", str(tmp_path / "qa.db"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    monkeypatch.delenv("HEARTQA_EVIDENCE_QUALIFY", raising=False)
    monkeypatch.delenv("NEO4J_URI", raising=False)
    monkeypatch.setattr(gateway, "post", lambda *a, **kw: pytest.fail("network"))
    store.init()
    with store.database() as db:
        _, _, evidence, _ = store.snapshot(db)
    query = type("Case", (), {"question": "P波是什么？"})
    before = bench.observe(query, evidence, None)
    monkeypatch.setenv("HEARTQA_EVIDENCE_QUALIFY", "shadow")
    after = bench.observe(query, evidence, None, diagnostic=True)
    for field in ("local", "arms", "events", "digest"):
        assert before[field] == after[field]
    unit, = after["qualification"]
    assert unit["status"] == "ok"
    assert any(c["category"] == "shadow_eligible" for c in unit["candidates"])
