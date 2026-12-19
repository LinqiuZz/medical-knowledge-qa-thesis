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


@pytest.mark.parametrize(
    "question,anchor,target",
    [
        ("Q波是什么？它所属的波群反映哪里的电活动？", "QW", "QRS"),
        ("导联是什么？它用于的检查记录什么信号？", "LEAD", "ECG"),
        ("QTc是什么？它校正的是哪个间期？", "QTC", "QT"),
        ("RR间期是什么？它测量相邻哪两个波之间的时间？", "RR", "RW"),
        (
            "外置循环事件记录仪是什么？它使用什么电极片采集心脏电信号？",
            "LOOP",
            "ELECT",
        ),
        (
            "希氏束是什么？它接收来自哪个结构的电信号，这个结构位于哪里？",
            "HIS",
            "AV_NODE",
        ),
        (
            "心脏传导系统是什么？正常起搏信号起自哪个结构，这个结构有什么作用？",
            "CCS",
            "SA_NODE",
        ),
    ],
)
def test_anaphoric_chain_followups(reader, question, anchor, target):
    body = ask(reader, question)
    assert body["status"] == "answered"
    assert [part["trace"]["entities"] for part in body["subanswers"]] == [
        [anchor],
        [anchor],
    ]
    second = body["subanswers"][1]
    assert second["trace"]["intent"] == "chain"
    assert second["trace"]["context_chain"]["target"] == target
    assert second["status"] == "answered" and second["claims"]


def test_wave_followup_resolves_complex(reader):
    body = ask(reader, "P波是什么？它所属的检查里哪个波群反映心室活动？")
    assert body["status"] == "answered"
    assert body["subanswers"][1]["trace"]["entities"] == ["QRS"]
    assert body["subanswers"][1]["status"] == "answered"


def test_standalone_references_and_definition_focus(reader):
    assert ask(reader, "刚才那项检查能观察什么？")["status"] == "clarify"
    assert ask(reader, "这个指标的正常范围是多少？")["status"] == "clarify"
    assert ask(reader, "该检查中的伪差是什么？")["status"] == "clarify"
    assert ask(reader, "心脏计算机断层扫描是啥？")["status"] == "answered"
    assert ask(reader, "射血分数是什么？")["status"] == "answered"
    result = ask(reader, "心电伪差可能使什么出错？")
    assert result["status"] == "answered"
    assert any("自动心律名称" in claim["text"] for claim in result["claims"])


def test_direct_trace_records_evidence_channels(reader):
    body = ask(reader, "P波是什么？")
    trace = body["trace"]
    assert trace["retrieved_by"]["bm25"]
    assert trace["retrieved_by"]["fusion"]
    assert trace["evidence_filter"]
    assert trace["selected_ids"]
    assert trace["reranked"] is False

    chain = ask(reader, "Q波是什么？它所属的波群反映哪里的电活动？")
    second = chain["subanswers"][1]["trace"]
    support = second["context_chain"]["support"]
    assert support
    assert set(support) <= set(second["retrieved_by"]["chain"])
    assert second["selected_ids"]


@pytest.mark.parametrize(("question", "entities"), [
    ("比较常见的P波是什么？", ["PW"]),
    ("P波（不问时长）是什么？", ["PW"]),
    ("P波是什么（不问T波）？", ["PW"]),
    ("P波（资料标题为“区别与比较”）是什么？", ["PW"]),
    ("普通心电图和 Holter 有何差异？", ["REST", "AMB"]),
    ("请解释“P波是什么？”。T波是什么？", ["PW", "TW"]),
])
def test_syntax_to_evidence(reader, question, entities):
    response = ask(reader, question)
    assert response["status"] == "answered"
    assert response["trace"]["entities"] == entities
    assert response["citations"]
    assert len(response.get("subanswers", [])) == (2 if entities == ["PW", "TW"] else 0)


@pytest.mark.parametrize("ordinal,key", [("第1个", "PW"), ("第2个", "TW")])
def test_revision_numeric_ordinal(reader, ordinal, key):
    from app.roles import analyze_with_catalogue

    with store.database() as db:
        cat = store.snapshot(db)[1]
    assert analyze_with_catalogue(f"P波和T波，{ordinal}反映什么", cat).targets == (key,)
    answer = ask(reader, f"P波和T波分别是什么？{ordinal}反映什么？")
    assert answer["subanswers"][-1]["trace"]["entities"] == [key]


@pytest.mark.parametrize("parallel", ["0", "1"])
@pytest.mark.parametrize("first,last", [("前者", "后者"), ("后者", "前者")])
def test_revision_pair_dependency(reader, monkeypatch, parallel, first, last):
    monkeypatch.setenv("ECG_PARALLEL_SUBQUESTIONS", parallel)
    result = ask(reader, f"普通心电图和Holter有什么区别？{first}是什么？{last}是什么？")
    assert result["status"] == "answered"
    source, *followups = result["subanswers"]
    for part, word in zip(followups, [first, last], strict=True):
        assert part["trace"]["entities"] == ["REST" if word == "前者" else "AMB"]
        assert part["trace"]["depends_on"] == source["id"]
        assert set(part["trace"]["context_sources"]) <= set(source["citation_ids"])


@pytest.mark.parametrize("role", ["context", "excluded"])
def test_revision_batched_roles_survive_parse(reader, role):
    from app import entity_roles, planning
    from app.models import Question

    text = "心房颤动背景下心房扑动是什么意思"
    with store.database() as db:
        _, cat, evidence, vocabulary = store.snapshot(db)
        plan = entity_roles.scope(text, cat)
        plan["mentions"][0]["role"] = role
        plan["mentions"][1]["role"] = "target"
        plan.update(targets=["HP_0004749"], planner={"provider": "jev", "batched": True})
        q = Question(question=text)
        q._plan = plan
        parsed = planning.parse(q, cat, evidence, vocabulary)
    assert parsed.ids == ["HP_0004749"]
    assert "AFIB" in (parsed.context if role == "context" else parsed.excluded)
