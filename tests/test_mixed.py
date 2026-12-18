"""Frozen cross-source study, original attribution and withdrawal safety."""

import json
from collections import Counter
from copy import deepcopy

import pytest
from fastapi.testclient import TestClient

from app import store
from app.main import app
from benchmarks import mixed_eval as mixed
from benchmarks.hpo_eval import ARMS
from benchmarks.passage_eval import paired
from benchmarks.zh_corpus import verify


@pytest.fixture(scope="module")
def frozen():
    return mixed.dataset()


def test_mixed_provenance_and_disjoint_pages(frozen):
    cases, docs, refs = frozen
    assert Counter(len(c["links"]) for c in cases) == {2: 32, 3: 16}
    assert len({q["case"] for q in cases}) == 48
    assert sum(q["cross_publisher"] for q in cases) == 34
    for q in cases:
        assert len({refs[k]["url"] for k in q["expected"]}) == len(q["links"]) + 1
        assert len({l[1] for l in q["links"]}) >= 2
    folder = mixed.HERE / "results" / "mixed"
    meta = json.loads((folder / "audit.json").read_bytes())
    assert meta["verified_html"] and not meta["page_hash_changes"]
    assert meta["summaries"] == 85 and meta["distinct_blocks"] == 78
    assert meta["relations"] == meta["distinct_edges"] == 104
    assert meta["pages"] == 56 and meta["predicates"] == 63
    assert verify(docs) == {
        **{k: v for k, v in meta.items() if k != "inventory"},
        "verified_html": False,
    }
    index = (folder / "SOURCES.md").read_text(encoding="utf8")
    for key, d in docs.items():
        if key.startswith("zh_"):
            assert f"| {key} |" in index and f"]({d.url})" in index


def test_reject_wrong_link_or_repeated_source(frozen, monkeypatch):
    cases, docs, _ = frozen
    altered = deepcopy(cases[:1])
    altered[0]["links"][0][1] = "无此关系"
    with pytest.raises(ValueError, match="Missing source support"):
        mixed.validate(altered, docs)
    altered[0]["expected"][1] = altered[0]["expected"][0]
    with pytest.raises(ValueError, match="Invalid mixed chain"):
        mixed.validate(altered, docs)
    monkeypatch.setattr(mixed, "QUESTIONS", "invalid")
    with pytest.raises(ValueError, match="Changed mixed questions"):
        mixed.dataset()


@pytest.mark.parametrize(("name", "lookup"), [("run", False), ("lookup", True)])
def test_mixed_reports_are_paired_and_complete(frozen, name, lookup):
    cases, _, refs = frozen
    study = json.loads(
        (mixed.HERE / "results" / "mixed" / (name + ".json")).read_bytes()
    )
    assert study["cases"] == cases and study["references"] == refs
    assert (
        study["cases_digest"] == mixed.QUESTIONS and study["endpoint_lookup"] is lookup
    )
    assert study["inventory"] == {
        "sources": 2067,
        "entities": 2371,
        "passages": 2140,
        "relations": 2407,
    }
    assert {(g["mode"], g["budget"]) for g in study["groups"]} == {
        (m, n) for m in ("hybrid", "sag2") for n in (4, 8, 16)
    }
    for g in study["groups"]:
        assert g["diagnostics"] == mixed.metrics(g, cases)
        for arm in ARMS:
            assert g["metrics"][arm] == paired(g["rows"], arm, ARMS[0])
        for q, r in zip(cases, g["rows"], strict=True):
            assert r["case"] == q["case"]
            assert r["rule_rerank"]["initial"] == r["trained"]["initial"]
            for arm in ARMS:
                v = r[arm]
                assert len(v["ranking"]) <= g["budget"]
                assert len(v["ms"]) == len(v["retrieval_ms"]) == study["repeats"] == 2
                if not lookup:
                    assert "endpoint" not in v
                if v.get("error"):
                    assert not v["complete"] and v["ap"] == 0
                if v["complete"]:
                    assert v["cited"] == q["expected"] and v["proven"] == len(
                        q["links"]
                    )


def test_missing_retrieval_timer_does_not_remove_miss():
    miss = {"complete": False, "ap": 0.0, "ms": [21], "retrieval_ms": [None]}
    hit = {"complete": True, "ap": 1.0, "ms": [11], "retrieval_ms": [6]}
    rows = [{"case": i, "rules": x} for i, x in enumerate((miss, hit))]
    assert paired(rows[:1], "rules")["retrieval_p50"] is None
    result = paired(rows, "rules")
    assert result["p50"] == 16 and result["retrieval_p50"] == 6
    assert result["complete"] == 1 and result["count"] == 2


def test_default_seed_withdrawal_breaks_mixed_chain(tmp_path, monkeypatch, frozen):
    monkeypatch.delenv("ECG_SEED_PROFILE", raising=False)
    monkeypatch.setenv("ECG_DB", str(tmp_path / "mixed.sqlite3"))
    monkeypatch.setenv("NEO4J_URI", "")
    query = {
        "mode": "sag2",
        "question": frozen[0][0]["question"],
        "scorer": "trained",
        "endpoint_lookup": True,
        "candidate_limit": 8,
    }
    with TestClient(app) as client:
        result = client.post("/api/qa", json=query).raise_for_status().json()
        assert result["status"] == "answered"
        assert [c["source"] for c in result["citations"]] == [
            "zh_ts",
            "zh_valves",
            "zh_heart",
        ]
        for c in result["citations"]:
            card = client.get("/api/evidence/" + c["id"]).raise_for_status().json()
            assert card["url"] == str(frozen[1][card["source"]].url)
    with store.database(True) as db:
        rid = store.active(db, "zh_valves")
        store.retire(db, rid, "test")
    with TestClient(app) as client:
        assert client.get("/api/evidence/" + rid + ".1").status_code == 404
        result = client.post("/api/qa", json=query).raise_for_status().json()
        assert result["status"] == "insufficient" and not result["citations"]


@pytest.mark.parametrize("key", ["mixed", "mixed-lookup"])
def test_export_has_no_text_or_synthetic_latency(key):
    from benchmarks.export_langfuse import records

    exported = list(records("hybrid", 8, dataset=key))
    assert len(exported) == 96
    assert {
        v["metadata"]["case"] for v in exported if "retrieval_p50_ms" not in v["scores"]
    } == {"M03", "M44"}
    assert all("request_p50_ms" in v["scores"] for v in exported)
    assert not any(
        k in json.dumps(exported)
        for k in ("question", "terms", "excerpt", "summary", "answer")
    )
