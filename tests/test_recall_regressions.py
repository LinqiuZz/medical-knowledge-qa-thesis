import sqlite3
from types import SimpleNamespace

import pytest

from app import qa, recall, sag2, store, workflow
from app.models import Question


@pytest.mark.parametrize("term", ["Atrial fibrillation", "心房 ECG", "心房-颤动", "心房"])
def test_indexed_phrase_keeps_pivot(term):
    with sqlite3.connect(":memory:") as db:
        db.execute("CREATE VIRTUAL TABLE lex USING fts5(pid UNINDEXED,content)")
        db.execute("CREATE TABLE passage(id TEXT,payload TEXT)")
        db.execute("INSERT INTO passage VALUES ('p','{}')")
        db.execute("INSERT INTO lex VALUES ('p',?)", (" ".join(store.tokens(term+"记录")),))
        active = [(10, "!!!", "unused"), (9, term, "seed")]
        hits, via = sag2.expand(db, "", active, set(), 4, None, None, shortlist=4)
        assert hits == ["p"]
        assert via == [{"term": term, "seed": "seed", "passage": "p"}]


def test_graph_order_without_rerank(tmp_path, monkeypatch):
    monkeypatch.setenv("ECG_DB", str(tmp_path / "test.db"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    store.init()
    with store.database() as db:
        articles, catalogue, evidence, _ = store.snapshot(db)
    graph_ids = list(evidence)[:2]
    monkeypatch.setattr(store, "lexical", lambda *args: list(reversed(graph_ids)))
    graph = SimpleNamespace(retrieve=lambda *args: [dict(id=i, paths=[]) for i in graph_ids])
    query = SimpleNamespace(ids=[], context=[], intent="context", path=None)
    q = Question(question="测试", mode="sag", semantic=False, rerank=False)
    pool = recall.collect(q, recall.Recall(graph), query, articles, catalogue, evidence, {})
    assert pool.ranking == {key: i for i, key in enumerate(graph_ids)}


def test_retry_preserves_auto_semantic_and_rejects_empty_graph(monkeypatch):
    q = Question(question="测试", mode="auto", decision="jev")
    original = qa._gap("insufficient", "测试")
    original["trace"].update(selected="hybrid", decision={"provider":"jev","backup":"sag"})
    original["contract"].update(selected="hybrid", route_provider="jev", route_backup="sag", entities=[])
    assert not workflow._needs_retry(q, original)
    original["trace"]["decision"]["backup"] = "rag"
    original["contract"]["route_backup"] = "rag"
    assert workflow._needs_retry(q, original)
    sent = []
    monkeypatch.setattr(qa, "_answer_one", lambda q, *a, **kw: sent.append(q) or qa._gap("insufficient", "测试"))
    workflow._retry_result(q, original, False, None, None, 0)
    assert sent[0].mode == "rag" and sent[0].semantic is True
    assert q.semantic is None


def test_retry_preserves_auto_semantic_after_local_fallback(monkeypatch):
    def local_fallback():
        original = qa._gap("insufficient", "测试")
        original["trace"].update(
            selected="sag", decision={"provider": "local", "backup": "rag"}
        )
        original["contract"].update(
            selected="sag",
            route_provider="local",
            route_backup="rag",
            entities=["entity_a"],
        )
        return original

    q = Question(question="测试", mode="auto", decision="jev")
    original = local_fallback()
    assert workflow._needs_retry(q, original)
    sent = []
    monkeypatch.setattr(
        qa,
        "_answer_one",
        lambda request, *a, **kw: sent.append(request)
        or qa._gap("insufficient", "测试"),
    )
    workflow._retry_result(q, original, False, None, None, 0)
    assert sent[0].mode == "rag" and sent[0].decision == "local"
    assert sent[0].semantic is True
    assert q.semantic is None and q.mode == "auto" and q.decision == "jev"

    sent.clear()
    workflow._retry_result(
        q.model_copy(update={"mode": "hybrid"}), local_fallback(), False, None, None, 0
    )
    assert sent[0].semantic is True

    # Explicit opt-outs and already-local decisions keep their old retry policy.
    sent.clear()
    workflow._retry_result(
        q.model_copy(update={"semantic": False}), local_fallback(), False, None, None, 0
    )
    assert sent[0].semantic is False
    sent.clear()
    workflow._retry_result(
        q.model_copy(update={"decision": "local"}), local_fallback(), False, None, None, 0
    )
    assert sent[0].semantic is None
