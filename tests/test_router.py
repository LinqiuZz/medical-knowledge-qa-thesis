import json
import os
from copy import deepcopy
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient

from app import router, store
from app.decision import route
from app.main import app
from app.models import Question
from benchmarks.run import fingerprint
from benchmarks.train_router import development, training_corpus


@pytest.fixture(scope="module")
def reader(tmp_path_factory):
    with pytest.MonkeyPatch.context() as env:
        env.setenv("ECG_DB", str(tmp_path_factory.mktemp("router") / "data.db"))
        env.setenv("ECG_GRAPH_SCOPE", "router-" + uuid4().hex)
        env.setenv("NEO4J_URI", os.environ.get("ECG_TEST_BOLT", ""))
        env.setenv("ECG_SEED_PROFILE", "full")
        with TestClient(app) as client:
            yield client


def test_model_provenance_and_limits():
    model = router.load()
    assert model["training"]["data_digest"] == fingerprint(training_corpus())
    assert model["training"]["cases_digest"] == fingerprint(development())
    assert model["training"]["samples"] == 192
    assert model["training"]["questions"] == 80
    q = Question(question="P 波是什么？", decision="trained")
    direct = route(q, ["PW"], "definition")
    assert direct["provider"] == "trained"
    assert direct["mode"] == max(direct["scores"], key=direct["scores"].get) == "rag"
    assert route(q, ["QT"], "chain", steps=2)["mode"] != "rag"
    outside = route(q.model_copy(update={"candidate_limit": 1}), ["PW"], "definition")
    assert (
        outside["provider"] == "local" and outside["reason"] == "outside_training_scope"
    )
    assert (
        route(q.model_copy(update={"mode": "sag"}), ["PW"], "definition")["provider"]
        == "manual"
    )


@pytest.mark.parametrize("value", [[float("nan")] * len(router.FEATURES), [0], {}])
def test_model_format_is_checked(value):
    model = deepcopy(router.load())
    model["weights"]["rag"] = value
    with pytest.raises(ValueError):
        router.validate(model)


def test_missing_model_falls_back_without_cloud_call(reader, monkeypatch):
    def fail():
        raise OSError

    monkeypatch.setattr(router, "load", fail)
    monkeypatch.setenv("TYPESAFE_API_KEY", "not-used")

    def forbidden(*a, **kw):
        raise AssertionError("unexpected external call")

    monkeypatch.setattr("httpx.post", forbidden)
    data = (
        reader.post("/api/qa", json={"question": "P 波是什么？", "decision": "trained"})
        .raise_for_status()
        .json()
    )
    assert data["status"] == "answered"
    assert data["trace"]["decision"]["reason"] == "model_unavailable"


def test_boundary_precedes_router_and_claim_limits(reader, monkeypatch):
    req = {
        "decision": "trained",
        "question": "QTc 校正的原始间期终点所在的波形反映什么？",
        "limit": 2,
    }
    data = reader.post("/api/qa", json=req).raise_for_status().json()
    assert data["status"] == "insufficient" and not data["citations"]

    def forbidden(*a, **kw):
        raise AssertionError("safety guard bypassed")

    monkeypatch.setattr(router, "predict", forbidden)
    for q, status in [("我现在胸痛不缓解", "urgent"), ("该吃什么药？", "clinical")]:
        data = (
            reader.post("/api/qa", json={**req, "question": q})
            .raise_for_status()
            .json()
        )
        assert data["status"] == status and not data["claims"]


def test_expanded_seeds_and_idempotent_import(reader, tmp_path, monkeypatch):
    monkeypatch.setenv("ECG_DB", str(tmp_path / "old.db"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "atlas")
    store.init()
    with store.database(True) as db:
        prior = store.active_ids(db)
        assert len(prior) == 30
        rid = store.active(db, "lit_p")
        store.retire(db, rid, "test")
    monkeypatch.setenv("ECG_SEED_PROFILE", "full")
    store.init()
    with store.database() as db:
        old = store.active_ids(db)
        assert prior - {rid} <= old and len(old) == 52 and rid not in old
    store.init()
    with store.database() as db:
        assert store.active_ids(db) == old
    additions = json.loads((store.ROOT / "data/cardio.json").read_text(encoding="utf8"))
    assert len(additions) == 23
    assert sum(len(p["relations"]) for a in additions for p in a["passages"]) == 51
    assert {a["source"] for a in additions}.isdisjoint(
        {a["source"] for a in training_corpus()}
    )


def test_frozen_source_disjoint_questions():
    from benchmarks.cardio import frozen

    items, corpus = frozen()
    assert len(corpus) == 53
    assert len(items) == 40
    assert sum(1 for item in items if item[0].startswith("B")) == 8


@pytest.mark.parametrize(
    ("text", "source"),
    [
        ("指夹式血氧仪是做什么的？", "med_ox"),
        ("科普书里的冠心病是什么病？", "med_cad"),
        ("老师提到的冠脉是什么？", "med_cad"),
        ("血氧仪的防水等级是多少？", None),
        ("冠心病的发病率是多少？", None),
    ],
)
def test_aliases_and_function_evidence(reader, text, source):
    for decision in ("trained", "local"):
        body = (
            reader.post("/api/qa", json={"question": text, "decision": decision})
            .raise_for_status()
            .json()
        )
        if source:
            assert body["status"] == "answered"
            assert [c["source"] for c in body["citations"]] == [source]
        else:
            assert body["status"] == "insufficient" and not body["citations"]


def test_inventory_counts_live_publication(reader, tmp_path, monkeypatch):
    monkeypatch.setenv("ECG_DB", str(tmp_path / "counter.db"))
    store.init()
    state = reader.get("/health").raise_for_status().json()
    assert state["inventory"] == {"entities": 88, "passages": 97, "relations": 124}
    with store.database(True) as db:
        store.retire(db, store.active(db, "med_mr"), "review")
    new = reader.get("/health").raise_for_status().json()
    assert new["published_sources"] == 52
    assert new["inventory"] == {"entities": 87, "passages": 96, "relations": 123}
