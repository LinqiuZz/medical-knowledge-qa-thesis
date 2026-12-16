"""Regression tests for clause scope, answer completeness and the paired benchmark."""

import json
import os
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient

from app import store
from app.compound import split_question
from app.main import app
from benchmarks import distractor_eval as stress
from benchmarks import independent_eval as ev


@pytest.fixture(scope="module")
def reader(tmp_path_factory):
    with pytest.MonkeyPatch.context() as env:
        env.setenv("ECG_DB", str(tmp_path_factory.mktemp("multi") / "test.sqlite3"))
        env.setenv("ECG_GRAPH_SCOPE", "multi-" + uuid4().hex)
        env.setenv("ECG_SEED_PROFILE", "textbooks")
        env.setenv("NEO4J_URI", os.environ.get("ECG_TEST_BOLT", ""))
        with TestClient(app) as client:
            yield client


def ask(reader, question, **extra):
    return (
        reader.post(
            "/api/qa",
            json={
                "question": question,
                "mode": "rag",
                "semantic": False,
                "rerank": False,
                "generator": "extract",
                "decision": "local",
                "save_history": False,
            }
            | extra,
        )
        .raise_for_status()
        .json()
    )


@pytest.mark.parametrize(
    "question,targets",
    [
        ("心房颤动和心房扑动是什么病？", ["AFIB", "HP_0004749"]),
        ("心房颤动、房颤和房扑是什么？", ["AFIB", "HP_0004749"]),
        ("房颤、房扑的定义是什么？", ["AFIB", "HP_0004749"]),
        ("P波是什么以及T波是什么？", ["PW", "TW"]),
        ("Ｐ波是什么、T波代表什么？", ["PW", "TW"]),
        ("心电图中的P波和T波是什么？", ["PW", "TW"]),
        ("P波是什么，QRS波群呢？", ["PW", "QRS"]),
        ("P波是什么？T波呢？", ["PW", "TW"]),
        ("P波和T波，前者代表什么，后者代表什么？", ["PW", "TW"]),
        ("P波和T波是什么，前者反映什么，后者反映什么？", ["PW", "TW", "PW", "TW"]),
        ("P波、T波是什么？它们分别反映什么？", ["PW", "TW", "PW", "TW"]),
    ],
)
def test_separate_primary_evidence(reader, question, targets):
    body = ask(reader, question)
    assert body["status"] == "answered"
    assert [p["trace"]["entities"] for p in body["subanswers"]] == [
        [i] for i in targets
    ]
    cards = {c["id"]: c for c in body["citations"]}
    for index, (p, target) in enumerate(
        zip(body["subanswers"], targets, strict=True), 1
    ):
        assert p["status"] == "answered" and p["claims"]
        assert set(p["citation_ids"]) == {
            pid for c in p["claims"] for pid in c["citations"]
        }
        for claim in p["claims"]:
            assert claim["subquestion_id"] == index
            for pid in claim["citations"]:
                published = reader.get("/api/evidence/" + pid).raise_for_status().json()
                assert cards[pid]["summary"] == published["summary"] == claim["text"]
                with store.database() as db:
                    assert store.snapshot(db)[2][pid]["entities"][0] == target


def test_comparison_and_attributes(reader):
    for question in ["请解释P波和QRS波群的区别是什么？", "QT 间期的起点和终点是什么？"]:
        result = ask(reader, question)
        assert not result.get("subanswers") and result["status"] == "answered"
    result = ask(reader, "什么是P波和T波，它们有什么区别？")
    assert [p["trace"]["intent"] for p in result["subanswers"]] == [
        "definition",
        "definition",
        "comparison",
    ]
    assert result["status"] == "answered"
    mixed = ask(reader, "P波是什么以及QRS波群和T波有什么区别？")
    assert [p["trace"]["entities"] for p in mixed["subanswers"]] == [
        ["PW"],
        ["QRS", "TW"],
    ]
    assert mixed["status"] == "answered"


def test_ambiguity_budgets_and_unsupported_attributes(reader):
    assert ask(reader, "请解释P波和未知甲。")["status"] == "clarify"
    assert ask(reader, "P波和未知甲是什么？")["status"] == "clarify"
    assert ask(reader, "未知甲和P波是什么？")["status"] == "clarify"
    assert ask(reader, "房颤和房扑有哪些病因？")["status"] != "answered"
    result = ask(reader, "P波和T波是什么？它代表什么？")
    assert result["status"] == "partial"
    assert result["subanswers"][-1]["status"] == "clarify"
    assert not result["subanswers"][-1]["claims"]
    result = ask(reader, "心房颤动和心房扑动是什么病？", limit=1)
    assert result["status"] == "partial" and len(result["citations"]) == 1
    assert not result["subanswers"][1]["claims"]
    result = ask(reader, "我现在胸痛呼吸困难，P波和T波是什么？")
    assert result["status"] == "urgent" and not result["claims"]


def test_setting_keeps_only_anchor_and_all_v20_evidence(reader):
    case = ev.load_cases("v2")["questions"][19]
    mode = "hybrid" if os.getenv("ECG_TEST_BOLT") else "sag2"
    result = ask(
        reader, case["question"], mode=mode, endpoint_lookup=True, relation_lookup=True
    )
    assert result["trace"]["entities"] == [case["anchor"]]
    assert result["status"] == "answered"
    assert [
        c["source"] + ":" + c["id"].split(".")[-1] for c in result["citations"]
    ] == case["expected"]
    assert (
        ask(reader, "心脏和钾离子参与收缩的组织所在的器官是什么？")["status"]
        == "clarify"
    )


def test_stress_dataset_and_candidate_control(reader):
    rows = stress.load()
    assert len(rows) == len({tuple(q["expected"]) for q in rows}) == 36
    old = {
        tuple(sorted(q["expected"]))
        for f in [ev.CASES, ev.V2_CASES]
        for q in json.loads(f.read_text(encoding="utf8"))["questions"]
    }
    with store.database() as db:
        _, cat, evidence, _ = store.snapshot(db)
        ev.validate_unique(rows, evidence)
        cards = {c["source"] + ":" + k.split(".")[-1]: c for k, c in evidence.items()}
        for q in rows:
            assert split_question(q["question"], cat) == [q["question"].rstrip("？")]
            assert tuple(sorted(q["expected"])) not in old
            assert len({cards[k]["publisher"] for k in q["expected"]}) >= 2
            assert len({cards[k]["url"] for k in q["expected"]}) >= 2
            extra = {d["id"] for d in q["distractors"]}
            assert len(extra) == 4 and extra.isdisjoint(q["expected"])
            assert all(
                d["cosine"] >= 0.75 and d["nearest"] in q["expected"]
                for d in q["distractors"]
            )
    pool = stress.interleave(list(range(16)), [1, 2, 16, 17])
    assert len(set(pool)) == 16 and pool[:8:2] == [1, 2, 16, 17]
    assert [p for p in pool if p not in [1, 2, 16, 17]] == [0, *range(3, 14)]
    with pytest.raises(ValueError):
        stress.interleave([1, 2, 3], [1, 2, 2, 3])
