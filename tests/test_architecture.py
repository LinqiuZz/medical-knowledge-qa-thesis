"""Exercise the production entry points and count real lookups, not inferred labels."""

import os
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient

from app import store
from app.compound import split_question
from app.graph import GraphUnavailable
from app.main import app


@pytest.fixture(scope="module")
def reader(tmp_path_factory):
    with pytest.MonkeyPatch.context() as env:
        env.setenv("ECG_DB", str(tmp_path_factory.mktemp("upgraded") / "data.db"))
        env.setenv("ECG_GRAPH_SCOPE", "upgrade-" + uuid4().hex)
        env.setenv("NEO4J_URI", os.getenv("ECG_TEST_BOLT", ""))
        env.setenv("ECG_SEED_PROFILE", "full")
        with TestClient(app) as client:
            yield client


def test_compare_shares_candidates_within_one_request_only(reader, monkeypatch):
    graph = app.state.graph
    counts = {"bm25": 0, "graph": 0}
    real, lex = graph.retrieve, store.lexical

    def search(*args):
        counts["bm25"] += 1
        return lex(*args)

    def query(*args):
        counts["graph"] += 1
        if graph.driver:
            return real(*args)
        with store.database() as db:
            return [
                {"id": pid, "paths": []}
                for pid, c in store.snapshot(db)[2].items()
                if "TW" in c["entities"]
            ]

    monkeypatch.setattr(graph, "retrieve", query)
    monkeypatch.setattr(store, "lexical", search)
    for n in (1, 2):
        body = (
            reader.post(
                "/api/qa/compare?expanded=true", json={"question": "T 波是什么？"}
            )
            .raise_for_status()
            .json()
        )
        assert all(body[m]["status"] == "answered" for m in ("rag", "sag", "hybrid"))
        assert counts == {"bm25": n, "graph": n}
        assert body["hybrid"]["trace"]["reused"] == ["bm25", "graph"]
        assert body["rag"]["trace"].get("reused", []) == []


def test_compound_fullwidth_uses_the_same_spans_as_entity_resolution(reader):
    with store.database() as db:
        assert (
            len(split_question("请逐一解释ＰＡＣ 和 ＰＶＣ", store.snapshot(db)[1]))
            == 2
        )
    r = reader.post("/api/qa", json={"question": "请逐一解释ＰＡＣ 和 ＰＶＣ？"}).json()
    assert [s["trace"]["entities"] for s in r["subanswers"]] == [["PAC"], ["PVC"]]
    assert len(r["citations"]) == 2


def test_position_lookup_preserves_a_targeted_slot_on_a_small_budget(reader):
    for mode in (
        ("sag2", "hybrid", "auto") if os.getenv("ECG_TEST_BOLT") else ("sag2", "auto")
    ):
        body = (
            reader.post(
                "/api/qa",
                json={
                    "question": "窦性心动过速起源的结构在哪个位置？",
                    "candidate_limit": 8,
                    "mode": mode,
                },
            )
            .raise_for_status()
            .json()
        )
        assert body["status"] == "answered" and "右心房" in body["answer"]
        assert body["trace"]["candidates"]["retrieved"] <= 8
        assert len(body["claims"]) == 2


def test_simple_auto_and_boundaries_avoid_unnecessary_graph_reads(reader, monkeypatch):
    def unexpected(*args):
        raise AssertionError("unexpected graph read")

    monkeypatch.setattr(app.state.graph, "retrieve", unexpected)
    for q, status in [
        ("P 波是什么？", "answered"),
        ("我现在胸痛不缓解", "urgent"),
        ("QT 的参考范围是什么？", "insufficient"),
    ]:
        result = reader.post("/api/qa", json={"question": q}).json()
        assert result["status"] == status
        if status == "answered":
            assert result["trace"]["selected"] == "rag"


def test_neighborhood_is_bounded_and_every_edge_has_published_support(reader):
    get = reader.get
    small = get("/api/explore/QT?depth=1").raise_for_status().json()
    big = get("/api/explore/QT?depth=2").raise_for_status().json()
    assert {n["id"] for n in small["nodes"]} < {n["id"] for n in big["nodes"]}
    assert big["source"] == ("neo4j" if os.getenv("ECG_TEST_BOLT") else "sqlite")
    assert max(n["depth"] for n in big["nodes"]) == 2
    for edge in big["edges"]:
        assert (
            get("/api/evidence/" + edge["support"]).json()["revision"]
            == edge["revision"]
        )
    limited = get("/api/explore/ECG?depth=3&limit=5").json()
    assert limited["truncated"] and len(limited["nodes"]) == 5
    assert get("/api/explore/QT?depth=4").status_code == 422
    assert get("/api/explore/none").status_code == 404


def test_neighborhood_fallback_and_revision_change(reader, tmp_path, monkeypatch):
    monkeypatch.setenv("ECG_DB", str(tmp_path / "alt.db"))
    store.init()
    graph = app.state.graph

    def fail(*args):
        raise GraphUnavailable("offline")

    monkeypatch.setattr(graph, "neighborhood", fail)
    fallback = reader.get("/api/explore/QT").json()
    assert fallback["source"] == "sqlite" and fallback["edges"]

    def change(*args):
        with store.database(True) as db:
            store.retire(db, store.active(db, "liberty"), "test")
        raise GraphUnavailable("offline")

    monkeypatch.setattr(graph, "neighborhood", change)
    assert reader.get("/api/explore/QT").status_code == 409
    monkeypatch.setattr(graph, "neighborhood", fail)
    assert all(
        e["predicate"] != "终点位于" or e["from"] != "QT"
        for e in reader.get("/api/explore/QT").json()["edges"]
    )


def test_changed_snapshot_does_not_reuse_candidates(reader, tmp_path, monkeypatch):
    from app.models import Question
    from app.recall import Recall
    from app.workflow import answer

    monkeypatch.setenv("ECG_DB", str(tmp_path / "replaced.db"))
    store.init()
    shared = Recall(app.state.graph)
    q = Question(question="T 波是什么？", mode="rag")
    assert answer(q, shared)["status"] == "answered"
    assert answer(q, shared)["trace"]["reused"] == ["bm25"]
    assert (
        answer(q.model_copy(update={"candidate_limit": 8}), shared)["trace"]["reused"]
        == []
    )
    with store.database(True) as db:
        store.retire(db, store.active(db, "liberty"), "test")
    assert answer(q, shared)["trace"]["reused"] == []


def test_explorer_drops_reversed_fact_and_restarts_offline(reader, monkeypatch):
    graph = app.state.graph
    with store.database() as db:
        pid = next(
            pid
            for pid, c in store.snapshot(db)[2].items()
            if any(r["subject"] == "QT" and r["object"] == "TW" for r in c["relations"])
        )

    def corrupt(*args):
        return [{"src": "TW", "predicate": "终点位于", "dst": "QT", "support": pid}]

    monkeypatch.setattr(graph, "neighborhood", corrupt)
    result = reader.get("/api/explore/QT").raise_for_status().json()
    assert result["edges"] == [] and len(result["nodes"]) == 1

    def interrupted(ids, *args):
        if ids == ["QT"]:
            return [{"src": "QT", "predicate": "终点位于", "dst": "TW", "support": pid}]
        raise GraphUnavailable("offline")

    monkeypatch.setattr(graph, "neighborhood", interrupted)
    result = reader.get("/api/explore/QT").raise_for_status().json()
    assert result["source"] == "sqlite" and any(
        e["to"] == "QRS" for e in result["edges"]
    )


def test_disambiguation_and_offsets_survive_character_expansion():
    from app.terms import mentions, resolve

    catalogue = {"a": {"aliases": ["PAC", "冲突"]}, "b": {"aliases": ["PVC", "冲突"]}}
    text = "①㍿ ＰＡＣ 和 P V C"
    assert [text[a:b] for a, b, _ in mentions(text, catalogue)] == ["ＰＡＣ", "P V C"]
    assert resolve(text, catalogue) == (["a", "b"], False)
    assert resolve("PAC2", catalogue) == ([], False)
    assert resolve("冲突", catalogue) == ([], True)


def test_followup_definition_outranks_procedure_keyword(reader):
    from benchmarks.architecture import probes

    case = next(c for c in probes() if c[0] == "M34")
    data = reader.post("/api/qa", json={"question": case[1]}).raise_for_status().json()
    assert data["status"] == "answered"
    assert [c["source"] for c in data["citations"]] == ["nhlbi_beat", "med_diary"]
    procedure = (
        reader.post(
            "/api/qa", json={"question": "佩戴动态心电图时需要记下症状发生的时间吗？"}
        )
        .raise_for_status()
        .json()
    )
    assert procedure["status"] == "answered" and "具体时间" in procedure["answer"]
