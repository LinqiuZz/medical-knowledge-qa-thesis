"""Local public teaching corpus only. Never use a configured provider."""
import pytest

from app import retrieval_tools as tools, store, workflow
from app.models import Question
from app.recall import Recall

ORIGINAL = "心脏负责把血液泵向全身的是哪个心腔？"
REWRITE = "心脏向全身供血的腔室是什么？"


@pytest.fixture(scope="module")
def corpus(tmp_path_factory):
    with pytest.MonkeyPatch.context() as env:
        for name in ("NEO4J_URI", "JEV_API_KEY", "LINGSHU_API_KEY", "WEMM_API_KEY",
                     "QWEN_RERANK_API_KEY", "HEARTQA_RETRIEVAL_TOOLS"):
            env.delenv(name, raising=False)
        env.setenv("ECG_DB", str(tmp_path_factory.mktemp("tools") / "seed.db"))
        env.setenv("ECG_SEED_PROFILE", "textbooks")
        store.init()
        yield


def ask(text, mode="rag", budget=16, **kw):
    q = Question(question=text, decision="local", mode=mode, semantic=False,
                 generator="extract", rerank=False, candidate_limit=budget, **kw)
    return workflow.answer(q, Recall(None))


@pytest.mark.parametrize("mode,budget", [("rag", 16), ("rag", 4), ("sag2", 4)])
def test_tools_reuse_directed_proof_without_changing_public_answer(corpus, monkeypatch, mode, budget):
    baseline = ask(REWRITE, mode, budget)
    assert "retrieval_tools" not in baseline["trace"]
    monkeypatch.setenv("HEARTQA_RETRIEVAL_TOOLS", "shadow")
    observed = ask(REWRITE, mode, budget)
    for key in ("status", "answer", "claims", "citations"):
        assert observed[key] == baseline[key]
    report = observed["trace"]["retrieval_tools"]
    assert report["outcome"] == "proven"
    assert 1 <= len(report["actions"]) <= 3
    assert REWRITE not in str(report)
    token = tools.offline_replay.set(True)
    try:
        result = ask(REWRITE, mode, budget)
        assert result["status"] == "answered"
        assert result["trace"]["chain_endpoint"] == "LV"
        assert len(result["trace"]["final_candidates"]) <= budget
        assert len(result["citations"]) == 2
        if mode == "rag" and budget == 16:
            original = ask(ORIGINAL)
            assert [c["id"] for c in original["citations"]] == [
                c["id"] for c in result["citations"]
            ]
    finally:
        tools.offline_replay.reset(token)


@pytest.mark.parametrize("text", [
    "心脏不向全身供血的腔室是什么？", "心脏从全身收回血液的腔室是什么？",
    "心脏向肺部供血的腔室是什么？", "心脏向全身供血的两个腔室是什么？",
    "仅根据资料甲，心脏向全身供血的腔室是什么？", "肺向全身供血的腔室是什么？",
    "心脏向全身供血的腔室是什么？它位于哪里？", "心脏向全身供血的腔室容量是多少毫升？",
])
def test_no_loss_of_constraints(text):
    assert tools.proposed_relation(text, ["心脏"], {"主要体循环泵"}) is None


def test_direction_and_availability():
    assert tools.proposed_relation("甲的组成部分是什么？", ["甲"], {"组成部分"}) == "组成部分"
    assert tools.proposed_relation("甲的组成部分是什么？", ["甲"], set()) is None
    assert tools.proposed_relation(REWRITE, ["心脏"], {"包含下方的"}) is None


def test_fail_closed(corpus, monkeypatch):
    monkeypatch.setenv("HEARTQA_RETRIEVAL_TOOLS", "shadow")
    assert ask(REWRITE, limit=1)["trace"]["retrieval_tools"]["outcome"] == "unavailable"
    assert ask(REWRITE, budget=1)["trace"]["retrieval_tools"]["outcome"] == "incomplete"

    def broken(*args):
        raise ValueError("sensitive")
    monkeypatch.setattr(tools, "proposed_relation", broken)
    report = ask(REWRITE)["trace"]["retrieval_tools"]
    assert report == {"outcome": "error", "actions": ["list_relations"]}


def test_safety_before_tools(corpus, monkeypatch):
    monkeypatch.setenv("HEARTQA_RETRIEVAL_TOOLS", "shadow")
    monkeypatch.setattr(tools, "inspect", lambda *args: pytest.fail("unexpected retrieval"))
    result = ask("我现在胸痛、呼吸困难，怎么办？")
    assert result["status"] == "urgent"
    assert not result["citations"]


@pytest.mark.parametrize("summary,expected", [
    ("乙室把血液送往全身。", True),
    ("乙室不把血液送往全身。", False),
    ("乙室。丙室把血液送往全身。", False),
    ("乙室把血液送往肺部。", False),
    ("并非由乙室把血液送往全身。", False),
])
def test_index_entry_does_not_override_summary(summary, expected):
    card = {"entities": ["a", "b"], "summary": summary}
    assert tools.direct_support(card, "a", "主要体循环泵", "b", {"b": {"name": "乙室"}}) is expected


def test_catalogue_relation_uses_qualification():
    cat = {i: {"name": name, "aliases": []} for i, name in (("a", "甲酶"), ("b", "乙酶"))}
    card = dict(id="r.1", revision="r", entities=["a", "b"], summary="甲酶抑制乙酶。",
                relations=[dict(subject="a", predicate="抑制", object="b")])
    assert tools.direct_support(card, "a", "抑制", "b", cat)
    card["summary"] = "甲酶不抑制乙酶。"
    assert not tools.direct_support(card, "a", "抑制", "b", cat)


def test_same_proof_for_all_development_phrasings(corpus):
    token = tools.offline_replay.set(True)
    try:
        for text in (ORIGINAL, REWRITE, "心脏的哪个心腔负责向全身输送血液？"):
            result = ask(text, "sag2", 4)
            assert result["status"] == "answered"
            assert result["trace"]["chain_endpoint"] == "LV"
            assert [c["source"] for c in result["citations"]] == ["zh_gas", "zh_heart"]
    finally:
        tools.offline_replay.reset(token)


@pytest.mark.parametrize("path", ["/api/qa", "/api/qa/stream"])
def test_web_demo_and_normal_service_are_isolated(corpus, path):
    import json
    from fastapi.testclient import TestClient
    from app.main import create_app
    from benchmarks.retrieval_tools_demo import demo_app

    def request(client, text):
        response = client.post(path, json={
            "question": text, "decision": "local", "mode": "auto",
            "generator": "extract", "semantic": False, "rerank": False,
            "save_history": False,
        })
        assert response.status_code == 200
        if path.endswith("/stream"):
            frames = [json.loads(s.removeprefix("data: ")) for s in response.iter_lines() if s]
            assert frames[-1]["type"] == "result"
            return frames[-1]["data"]
        return response.json()

    with TestClient(demo_app(create_app())) as preview:
        result = request(preview, REWRITE)
        assert result["status"] == "answered"
        assert result["trace"]["retrieval_tools"]["outcome"] == "proven"
        assert len(result["citations"]) == 2
        stop = request(preview, "我现在胸痛、呼吸困难，怎么办？")
        assert stop["status"] == "urgent"
        assert not stop["citations"] and "retrieval_tools" not in stop["trace"]
    assert not tools.offline_replay.get()
    with TestClient(create_app()) as normal:
        assert "retrieval_tools" not in request(normal, REWRITE)["trace"]
