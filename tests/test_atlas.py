import os
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient

from app import store
from app.graph import GraphUnavailable
from app.main import app
from app.models import Question
from app.qa import _answer_one
from app.recall import Recall
from app.sag2 import combine
from benchmarks.atlas import cases, evaluate


@pytest.fixture(scope="module")
def reader(tmp_path_factory):
    with pytest.MonkeyPatch.context() as env:
        env.setenv("ECG_DB", str(tmp_path_factory.mktemp("atlas") / "reader.db"))
        env.setenv("ECG_SEED_PROFILE", "full")
        env.setenv("ECG_GRAPH_SCOPE", "atlas-" + uuid4().hex)
        env.setenv("NEO4J_URI", os.environ.get("ECG_TEST_BOLT", ""))
        with TestClient(app) as client:
            yield client


def ask(reader, question, mode="sag2", **kw):
    response = reader.post("/api/qa", json=dict(question=question, mode=mode, **kw))
    return response.raise_for_status().json()


def test_combine_and_seed_inventory(reader):
    assert combine(["a", "b"], [{"id": "b"}, {"id": "c"}]) == ["b", "a", "c"]
    with store.database() as db:
        articles, catalogue, passages, _ = store.snapshot(db)
        assert (len(articles), len(catalogue), len(passages)) == (53, 88, 97)
        assert {
            c["entities"][0] for c in passages.values() if c["kind"] == "definition"
        } == set(catalogue)
        assert {a.source for a in articles.values()} == {
            c["source"] for c in passages.values()
        }
        assert len({str(a.url) for a in articles.values()}) == len(articles)
        for c in passages.values():
            for relation in c["relations"]:
                assert relation["subject"] != relation["object"]
                assert {relation["subject"], relation["object"]} <= set(c["entities"])
    assert reader.get("/api/wiki/AFib").json()["id"] == "AFIB"


def test_real_compact_expansion_and_support(reader):
    mode = "hybrid" if os.getenv("ECG_TEST_BOLT") else "sag2"
    result = ask(
        reader, "LVOLT 描述的波群对应的心腔有什么功能？", mode, candidate_limit=8
    )
    assert result["status"] == "answered"
    trace = result["trace"]
    assert trace["selected"] == mode
    assert trace["chain"] == {"steps": 2, "proven": 2, "complete": True}
    evidence = trace["expansion"]
    assert evidence["judge"] == "local_rules" and 1 <= len(evidence["rounds"]) <= 2
    visited = set(evidence["initial"])
    added = set()
    for group in evidence["rounds"]:
        for row in group["added"]:
            assert row["seed"] in visited and row["passage"] not in visited
            assert row["term"] in group["terms"]
            added.add(row["passage"])
        visited.update(added)
    final = evidence["final"]
    assert visited <= set(final) and len(final) == len(set(final)) <= 8
    direct = {pid for c in result["claims"] for pid in c["citations"]}
    assert direct & added and len(direct) == 3
    assert {p["support"] for p in trace["paths"]} <= direct
    assert "心室" in result["answer"] and "泵" in result["answer"]


def test_chain_cannot_be_truncated_by_budget_or_reviewer(reader):
    question = "QTc 的原始间期终点所在的波形反映什么？"
    for kw in ({"limit": 2}, {"candidate_limit": 1}):
        result = ask(reader, question, **kw)
        assert result["status"] == "insufficient" and not result["citations"]

    class Incomplete:
        def select(self, _question, _context, cards):
            return cards[:-1], {"decision": "accept"}

    response = _answer_one(
        Question(question=question, mode="sag2"),
        Recall(app.state.graph),
        reviewer=Incomplete(),
    )
    assert response["status"] == "insufficient" and not response["claims"]


def test_graph_offline_is_labelled_and_does_not_silently_change_manual_arm(
    reader, monkeypatch
):
    def fail(*a):
        raise GraphUnavailable("test")

    monkeypatch.setattr(app.state.graph, "retrieve", fail)
    q = "PR 间期终点对应的波群反映什么？"
    r = ask(reader, q, "auto")
    assert r["status"] == "answered" and r["trace"]["fallback"] == "graph_unavailable"
    assert r["trace"]["selected"] == "sag2"
    for mode in ("hybrid", "fusion", "sag"):
        assert (
            reader.post("/api/qa", json={"question": q, "mode": mode}).status_code
            == 503
        )
    for mode in ("hybrid", "sag2"):
        r = ask(reader, "我现在胸口剧痛，还要查 QTc 吗？", mode)
        assert r["status"] == "urgent" and r["trace"]["selected"] is None


def test_missing_bridge_after_withdrawal(tmp_path, monkeypatch, reader):
    monkeypatch.setenv("ECG_DB", str(tmp_path / "withdraw.db"))
    store.init()
    q = "QTc 的原始间期终点对应的波形代表什么？"
    initial = ask(reader, q)
    assert initial["status"] == "answered"
    with store.database(True) as db:
        rid = store.active(db, "liberty")
        store.retire(db, rid, "test")
    result = ask(reader, q)
    assert result["status"] == "insufficient" and not result["citations"]
    assert rid not in str(result)
    assert reader.get("/api/evidence/" + rid + ".1").status_code == 404
    assert reader.get("/api/wiki/TW").status_code == 200


def test_change_while_graph_is_read_does_not_mix_revisions(
    reader, tmp_path, monkeypatch
):
    monkeypatch.setenv("ECG_DB", str(tmp_path / "changed.db"))
    store.init()

    def change(*args):
        with store.database(True) as db:
            store.retire(db, store.active(db, "lit_t"), "test")
        return []

    monkeypatch.setattr(app.state.graph, "retrieve", change)
    body = ask(reader, "T 波是什么？", "hybrid")
    assert body["status"] == "insufficient" and not body["citations"]


def test_score_requires_visible_ordered_claims(reader):
    case = next(row for row in cases() if row[0] == "H01")
    r = ask(reader, case[1])
    ids = {c["id"]: c["source"] + ":" + c["id"].split(".")[1] for c in r["citations"]}
    assert evaluate(case, r, ids)["passed"]
    r["claims"].reverse()
    assert not evaluate(case, r, ids)["passed"]
    r["claims"].reverse()
    r["answer"] = "其他文字"
    assert not evaluate(case, r, ids)["passed"]


def test_upgrade_ignores_edited_drafts_and_withdrawals(reader, tmp_path, monkeypatch):
    from app import upgrade_seeds

    monkeypatch.setenv("ECG_DB", str(tmp_path / "test.db"))
    store.init()
    with store.database(True) as db:
        rid = store.active(db, "btch")
        store.retire(db, rid, "test")
        old = store.active(db, "xmu")
        article = store.published(db)[old]
        article.title = "自行修改"
        store.publish(db, store.create(db, article, old, "admin"), "admin")
    result = upgrade_seeds.upgrade(True)
    assert {"btch", "xmu"} <= set(result["skipped"]) and not result["sources"]
    with store.database() as db:
        assert not store.active(db, "btch")
        assert store.published(db)[store.active(db, "xmu")].title == "自行修改"


@pytest.mark.parametrize(
    "question,expected",
    [
        ("能逐一解释一下 PAC 和 PVC 吗？", ["房早", "室早"]),
        ("可以依次介绍一下 P 波、T 波和 QRS 波群吗？", ["心房", "复极", "心室"]),
        ("房室结是什么，希氏束是干什么的？", ["减慢", "浦肯野纤维"]),
    ],
)
def test_colloquial_questions_keep_all_parts(reader, question, expected):
    for mode in ("rag", "sag2"):
        r = ask(reader, question, mode)
        assert r["status"] == "answered"
        assert len(r["subanswers"]) == len(expected)
        for part, word in zip(r["subanswers"], expected, strict=True):
            assert word in part["answer"] and part["citation_ids"]
