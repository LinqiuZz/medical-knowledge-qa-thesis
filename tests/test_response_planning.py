"""Distinguish a reaction from the colloquial ECG mapping cue (#85, #173)."""
from functools import partial
from types import SimpleNamespace
from unittest.mock import patch

import pytest

from app import entity_roles, gateway, hierarchy, planning, retrieval, store
from app.focus import focus
from app.models import Article, Question
from benchmarks import attribute_evidence, context_replay
from benchmarks.e2_run.replay import DESIGN

S, T, P, U = "HP_7700001", "HP_7700002", "HP_7700003", "HP_7700004"
CAT = {k: dict(name=n, aliases=[n, k.replace("_", ":")], kind="HPO 表型")
       for k, n in ((S, "紫翼型"), (T, "蓝翼反应型"), (P, "彩翼型"), (U, "绿翼型"))}
STIMULUS = "紫翼型表现为气道对吸入性收缩激动剂产生何种反应变化"
SUPPLEMENT = "蓝翼反应型在补充哪种物质后症状能改善"


def parse(text, catalog):
    q = Question(question=text, **DESIGN["query"])
    q._plan = entity_roles.scope(text, catalog)
    plan = planning.parse(q, catalog, store.Evidence({}), catalog)
    assert isinstance(plan, planning.QueryPlan)
    assert (plan.intent, plan.dimension, plan.required) == tuple(
        q._plan[field] for field in ("intent", "dimension", "required"))
    return plan


@pytest.mark.parametrize("text,subject,left,right", [
    (STIMULUS, S, "气道", "反应变化"),
    (STIMULUS.replace("何种", "怎样的"), S, "气道", "反应变化"),
    (SUPPLEMENT, T, "补充", "改善"),
    ("紫翼型对刺激产生什么反应", S, "刺激", "反应"),
])
def test_plain_response_retains_both_predicate_sides(text, subject, left, right):
    plan = parse(text, CAT)
    assert plan.intent == "context" and plan.dimension is plan.required is None
    prop = plan.property_match
    assert prop.subject == subject and left in prop.left and right in prop.right
    a, b = prop.right_span
    assert right in text[a:b]


@pytest.mark.parametrize("text", ["P波反应什么", "P波反应的是哪儿的电活动", "紫翼型反映什么",
                                  "紫翼型反应哪部分心室活动", "紫翼型反应什么心电信号吗"])
def test_keep_electrical_cues(text):
    plan = parse(text, CAT | {"PW": dict(name="P波", aliases=["P波"], kind="波形")})
    assert plan.intent == plan.dimension == "definition" and plan.required


def test_exact_alias_does_not_supply_a_predicate():
    plan = parse("蓝翼反应型是什么", CAT)
    assert plan.ids == [T] and plan.intent == "definition" and plan.required is None
    assert not parse("紫翼型能接受任何种类的刺激", CAT).property_match


def test_uncertain_subject_and_other_constraints_stay_protected():
    shared = {k: dict(v, aliases=v["aliases"] + ["灰翼型"]) for k, v in CAT.items()}
    for text in ("灰翼型对刺激有什么反应", "紫翼型和蓝翼反应型对刺激有什么反应",
                 "未知型对刺激有什么反应", "紫翼型对刺激产生什么心电反应"):
        assert focus(text, catalogue=shared) == ("definition", "反映|心房|心室")
    assert focus("蓝翼反应型的正常范围是多少", catalogue=CAT) == focus("紫翼型的正常范围是多少", catalogue=CAT)
    assert focus("蓝翼反应型的起点在哪", catalogue=CAT) == ("definition", "起点|终点|开始|结束")


@pytest.mark.parametrize("site", ["哪一部位", "哪个部位", "哪一个部位"])
def test_site_and_kind_are_one_qualified_attribute(site):
    text = "绿翼型表现为" + site + "的何种形态改变"
    plan = parse(text, CAT)
    assert plan.intent == "context" and plan.required is None
    prop = plan.property_match
    assert prop.subject == U and prop.left == "表现为"
    assert "部位" in prop.right and "何种形态改变" in prop.right
    start, end = prop.right_span
    assert text[start:end].endswith("部位的何种形态改变")


@pytest.mark.parametrize("tail", [
    "表现为哪一部位和何种形态改变", "出现在哪个部位以及何种因素导致",
    "表现为哪一部位的何种形态改变还有哪些症状", "何种刺激导致何种反应",
])
def test_independent_slots_still_rejected(tail):
    assert parse("绿翼型" + tail, CAT).property_match is None


def card(k, body):
    name = CAT[k]["name"]
    return dict(section="测试", entities=[k, P], terms=[name, "彩翼型"], kind="definition",
                excerpt=body, summary=f"{name}（{k.replace('_', ':')}）的直接上位表型为彩翼型。"
                f"HPO 英文定义为 “{body}”",
                relations=[dict(subject=k, predicate=hierarchy.UP, object=P)])


def test_planned_attributes_use_actual_k4_and_require_the_offline_proof(tmp_path, monkeypatch):
    monkeypatch.setenv("ECG_DB", str(tmp_path / "data.db"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    monkeypatch.delenv("NEO4J_URI", raising=False)
    monkeypatch.setattr(gateway, "post", lambda *a, **kw: pytest.fail("external call"))
    store.init()
    doc = Article.model_validate(dict(
        source="response_probe", title="合成测试", publisher="测试", url="https://example.org/response",
        entities=[dict(id=k, **v) for k, v in CAT.items()],
        passages=[card(S, "A decreased sensitivity of the airways to an inhaled constrictor agonist."),
                  card(T, "A form of fictional syndrome that improves after administration of mineral supplements."),
                  card(U, "A bell-shaped dilation of the duct near the opening.")]))
    with store.database() as con:
        rev = store.create(con, doc, None, "test")
        store.publish(con, rev, "test")
        cards = store.snapshot(con)[2]

    def run(q):
        return context_replay.observe(SimpleNamespace(question=q + "？"), cards, None)["arms"]["A"]

    for text, target, key in [
        (STIMULUS, S, "response_probe.1"), (SUPPLEMENT, T, "response_probe.2"),
        ("绿翼型表现为哪一部位的何种形态改变", U, "response_probe.3"),
        ("绿翼型表现为哪个部位的何种形态改变", U, "response_probe.3"),
    ]:
        original = run(text)
        assert original["status"] == "insufficient" and not original["citations"]
        with patch.object(retrieval, "_rank_evidence", partial(attribute_evidence.recover, retrieval._rank_evidence)):
            after = run(text)
        assert original["ordered_pool"] == after["ordered_pool"]
        unit, = after["units"]
        assert unit["planned"] == unit["targets"] == [target]
        assert after["status"] == "answered" and after["valid"]
        assert unit["direct"] == [key] and key in unit["candidate"] and key in unit["eligible"]
    with patch.object(retrieval, "_rank_evidence", partial(attribute_evidence.recover, retrieval._rank_evidence)):
        for text in (STIMULUS.replace("吸入性", "口服"), SUPPLEMENT.replace("改善", "恶化"),
                     "紫翼型对刺激有何反应", "紫翼型表现为气道对吸入性收缩激动剂产生何种反应变化并持续几天"):
            blocked = run(text)
            assert blocked["status"] != "answered" and not blocked["claims"] and not blocked["citations"]
