"""Unambiguous, budgeted cross-document joins on published relations."""

import os
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient

from app import store
from app.compound import split_question
from app.main import app
from benchmarks import eval_auth
from benchmarks.mixed_eval import dataset
from benchmarks.passage_eval import trial


@pytest.fixture(scope="module")
def client(tmp_path_factory):
    with pytest.MonkeyPatch.context() as env:
        env.setenv("ECG_DB", str(tmp_path_factory.mktemp("bridge") / "qa.db"))
        env.setenv("ECG_GRAPH_SCOPE", "test-bridge-" + uuid4().hex)
        env.setenv("ECG_SEED_PROFILE", "zhmix")
        env.setenv("NEO4J_URI", os.getenv("ECG_TEST_BOLT", ""))
        env.setenv("HEARTQA_EVAL_ADMIN_USER", "eval-admin")
        env.setenv("HEARTQA_EVAL_ADMIN_PASSWORD", "eval-admin-password")
        with TestClient(app) as session:
            eval_auth.provision_disposable_admin()
            yield session


def ask(client, text, **opts):
    return (
        client.post(
            "/api/qa",
            json={
                "question": text,
                "mode": "sag2",
                "scorer": "trained",
                "endpoint_lookup": True,
                "candidate_limit": 8,
                **opts,
            },
        )
        .raise_for_status()
        .json()
    )


def test_missed_cases_have_all_citations_in_order(client):
    cases = dataset()[0]
    with store.database() as db:
        cards = store.snapshot(db)[2]
        ids = {k: v["source"] + ":" + k.split(".")[-1] for k, v in cards.items()}
        passages = {ids[k]: v for k, v in cards.items()}
    mode = "hybrid" if os.getenv("ECG_TEST_BOLT") else "sag2"
    old = client.get("/api/evaluation/mixed-lookup").json()["groups"][0]
    missed = [
        q
        for q, r in zip(cases, old["rows"], strict=True)
        if not r["trained"]["complete"]
    ]
    assert len(missed) == 13
    results = [
        (
            q["case"],
            trial(
                client,
                ids,
                passages,
                q,
                mode,
                8,
                "trained",
                endpoint_lookup=True,
                count_misses=True,
            ),
        )
        for q in missed
    ]
    assert [key for key, v in results if not v["complete"]] == []


def test_anchor_and_instruction_do_not_hide_other_asks(client):
    assert ask(client, "肺动脉瓣狭窄是什么？")["status"] == "clarify"
    assert ask(client, "二尖瓣钙化是什么？")["status"] == "clarify"
    assert (
        ask(client, "心脏负荷试验与超声检查可选的超声检查方式采用的成像方式是什么？")[
            "status"
        ]
        != "answered"
    )
    question = "主动脉瓣反流涉及的瓣膜相邻的血管是什么"
    with store.database() as db:
        cat = store.snapshot(db)[1]
    assert split_question(question + "？请逐步解释。", cat) == [question]
    assert len(split_question(question + "？请逐步解释心电图是什么。", cat)) == 2


def test_budget_and_join_controls(client):
    text = "左束支传导阻滞受阻的分支传向的心腔泵入的动脉是什么？"
    for opt in [{"candidate_limit": 3}, {"limit": 3}]:
        result = ask(client, text, **opt)
        assert result["status"] == "insufficient" and not result["citations"]
    q = "室性心动过速记录心律的检查记录电活动的器官是什么？"
    old = ask(client, q, relation_lookup=False)
    new = ask(client, q, relation_lookup=True)
    assert old["status"] == "insufficient" and new["status"] == "answered"
    exp = new["trace"]["expansion"]
    assert len(exp["final"]) == len(set(exp["final"])) <= 8
    assert exp["joins"] and all(row["added"] in exp["final"] for row in exp["joins"])
    assert all(c["id"] in exp["final"] for c in new["citations"])


def test_ambiguous_step_is_not_chosen_from_partial_candidates():
    from app.chain import Plan, Step
    from app.sag2 import complete_relations
    from app.terms import resolve

    plan = Plan((Step("位于"),), None, ((2, 4),))

    def card(dst):
        return {"relations": [{"subject": "X", "predicate": "位于", "object": dst}]}

    evidence = store.Evidence({"p1": card("A"), "p2": card("B")})
    record = {}
    assert complete_relations(plan, "X", ["p1"], evidence, 4, record) == ["p1"]
    assert record == {"ambiguous_step": 1}
    aliases = {k: {"aliases": ["同名"]} for k in ["X", "Y"]}
    assert resolve(
        "同名位于哪里", aliases, plan=plan, evidence=evidence, active={"X"}
    ) == ([], True)
    reverse = Step("位于", True)
    assert evidence.targets("A", reverse) == {"X": ["p1"]}
    assert not evidence.targets("A", plan.steps[0])


def test_missing_step_cannot_be_skipped():
    from app.chain import Plan, Step
    from app.sag2 import complete_relations

    plan = Plan((Step("记录"), Step("流向")), None)
    evidence = store.Evidence(
        {
            "p1": {
                "source": "sample",
                "relations": [{"subject": "X", "predicate": "记录", "object": "A"}],
            }
        }
    )
    record = {}
    assert complete_relations(plan, "X", [], evidence, 8, record) == []
    assert not record


def test_chain_grading_ignores_legacy_prefixes_but_keeps_citation_checks(client):
    from benchmarks.atlas import evaluate
    from benchmarks.passage_eval import grade

    case = dataset()[0][0]
    body = ask(client, case["question"])
    with store.database() as db:
        cards = store.snapshot(db)[2]
        ids = {k: v["source"] + ":" + k.split(".")[-1] for k, v in cards.items()}
        passages = {ids[k]: v for k, v in cards.items()}
    for code in ("M01", "B01", "H01", "L01"):
        assert grade({**case, "case": code}, body, ids, passages)[0]
    assert evaluate(
        ["B01", "boundary", "!clarify"],
        {"status": "clarify", "claims": [], "citations": []},
        {},
    )["passed"]
    body["citations"][0]["excerpt"] = "篡改的引文"
    assert not grade({**case, "case": "B01"}, body, ids, passages)[0]


@pytest.mark.parametrize(
    ("text", "steps"),
    [
        ("肺动脉将血液输送到哪个器官？", ["输往"]),
        ("左心室射血进入的动脉发出哪些为心脏供血的动脉？", ["泵入动脉", "分出冠脉"]),
        ("心脏主要负责将血泵向全身的是哪一个心腔？", ["主要体循环泵"]),
        (
            "窦房结经心房传到一处，再沿下游传导结构找右侧分支，指什么？",
            ["经心房传至", "下游传导结构", "右侧分支"],
        ),
        ("左心房属于哪类心腔？", ["属于"]),
    ],
)
def test_interrogative_inside_relation(text, steps):
    from app.chain import plan

    units = split_question(text, {})
    assert len(units) == 1
    parsed = plan(units[0])
    assert parsed and [s.predicate for s in parsed.steps] == steps
    assert len(split_question("心电图是什么，再请解释心率是什么？", {})) == 2


def test_bridge_studies_match_frozen_questions_and_trials(client):
    import json

    from benchmarks import bridge_eval as suite
    from benchmarks.export_langfuse import BRIDGE, records
    from benchmarks.passage_eval import paired

    cases, _, refs = suite.dataset()
    assert len(cases) == len({q["nodes"][0] for q in cases}) == 48
    assert sum(len(q["links"]) == 3 for q in cases) == 33
    assert sum(c["cross_publisher"] for c in cases) == 41
    groups = {}
    for name, (file, _) in BRIDGE.items():
        study = client.get("/api/evaluation/" + name).raise_for_status().json()
        assert study == json.loads(
            (suite.HERE / "results" / "bridge" / (file + ".json")).read_bytes()
        )
        exported = list(records("hybrid", 8, dataset=name))
        assert len(exported) == 96
        assert not any(
            k in json.dumps(exported)
            for k in ("question", "terms", "excerpt", "summary", "answer")
        )
        if name != "bridge-regression":
            assert (
                study["cases_digest"] == suite.QUESTIONS
                and study["cases"] == cases
                and study["references"] == refs
            )
        assert study["endpoint_lookup"] and study["relation_lookup"] == (
            file != "terminal"
        )
        groups[file] = study["groups"]
        for g in study["groups"]:
            for arm in suite.ARMS:
                assert paired(g["rows"], arm, suite.ARMS[0]) == g["metrics"][arm]
                for q, r in zip(study["cases"], g["rows"], strict=True):
                    v = r[arm]
                    assert r["case"] == q["case"] and len(v["ms"]) == 2
                    assert len(v["ranking"]) == len(set(v["ranking"])) <= g["budget"]
                    assert v["initial"] == r["trained"]["initial"]
                    if v["complete"]:
                        assert v["cited"] == q["expected"] and v["proven"] == len(
                            q["links"]
                        )
                    if file == "terminal":
                        assert "joins" not in v
    assert len(groups["complete"]) == len(groups["terminal"]) == 6
    for a, b in zip(groups["complete"], groups["terminal"], strict=True):
        assert (a["mode"], a["budget"]) == (b["mode"], b["budget"])
        for x, y in zip(a["rows"], b["rows"], strict=True):
            for arm in suite.ARMS:
                assert (
                    x[arm]["initial"] == y[arm]["initial"]
                    and x[arm]["rounds"] == y[arm]["rounds"]
                )
    assert [
        [groups[k][0]["metrics"][arm]["complete"] for arm in suite.ARMS]
        for k in ("regression", "terminal", "complete", "replay")
    ] == [[48, 48], [29, 27], [43, 43], [48, 48]]
