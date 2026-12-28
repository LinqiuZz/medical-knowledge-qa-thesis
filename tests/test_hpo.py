"""Expanded-profile coverage, source integrity, safety and paired comparison."""

import json
import os
from collections import Counter
from uuid import uuid4

import pytest
from fastapi import HTTPException
from fastapi.testclient import TestClient

from app import phenotypes as hp
from app import store
from app.compound import split_question
from app.main import app
from benchmarks import eval_auth
from benchmarks import confirm_hpo
from benchmarks import export_langfuse as lf
from benchmarks.hpo_eval import ARMS, QUESTIONS, audit, dataset
from benchmarks.passage_eval import paired, trial


@pytest.fixture(scope="module")
def expanded(tmp_path_factory):
    with pytest.MonkeyPatch.context() as env:
        env.setenv("ECG_DB", str(tmp_path_factory.mktemp("expanded") / "db.sqlite3"))
        env.setenv("ECG_SEED_PROFILE", "extended")
        env.setenv("ECG_GRAPH_SCOPE", "hpo-test-" + uuid4().hex)
        env.setenv("NEO4J_URI", os.environ.get("ECG_TEST_BOLT", ""))
        env.setenv("HEARTQA_EVAL_ADMIN_USER", "eval-admin")
        env.setenv("HEARTQA_EVAL_ADMIN_PASSWORD", "eval-admin-password")
        with TestClient(app) as client:
            eval_auth.provision_disposable_admin()
            yield client


def ask(client, text, **overrides):
    return (
        client.post(
            "/api/qa",
            json={
                "question": text,
                "mode": "sag2",
                "candidate_limit": 8,
                "scorer": "trained",
                "endpoint_lookup": True,
                **overrides,
            },
        )
        .raise_for_status()
        .json()
    )


def test_extended_index_and_source_contract(expanded):
    questions, corpus = dataset()
    health = expanded.get("/health").json()
    assert health["inventory"] == {
        "entities": 2338,
        "passages": 2055,
        "relations": 2303,
    }
    assert health["published_sources"] == len(corpus) == 2011
    assert Counter(len(c["links"]) for c in questions) == {2: 24, 3: 36}
    assert all(key.startswith("hpo_") for c in questions for key in c["expected"])
    assert len({c["nodes"][0] for c in questions}) == 60
    raw = hp.read()
    assert len(raw["index_only"]) == 304
    seen = set()
    for key, t in raw["terms"].items():
        a = corpus[hp.source_id(key)]
        (p,) = a.passages
        assert hp.RELEASE in a.publisher and key in p.section
        assert str(a.url).endswith(key.replace(":", "_"))
        assert t["zh"] in p.summary and t["definition"] == p.excerpt.splitlines()[0]
        assert t["definition"] not in seen
        seen.add(t["definition"])
        assert p.entities == [hp.entity_id(k) for k in [key, *t["parents"]]]
        assert p.relations and all(
            r.predicate == hp.UP and r.subject == p.entities[0] for r in p.relations
        )
        assert [r.object for r in p.relations] == p.entities[1:]
    assert len(seen) == 1958
    if os.environ.get("ECG_TEST_BOLT"):
        assert audit(corpus)[2]["relations"] == 2303


def test_ambiguous_alias_and_multi_parent_are_not_collapsed(expanded):
    assert expanded.get("/api/wiki/二尖瓣钙化").status_code == 409
    assert ask(expanded, "二尖瓣钙化是什么？")["status"] == "clarify"
    wiki = expanded.get("/api/wiki/HP:0001631").raise_for_status().json()
    links = [
        r
        for r in wiki["relations"]
        if r["subject"] == wiki["id"] and r["predicate"] == hp.UP
    ]
    assert len({r["object"] for r in links}) == 2
    for edge in links:
        card = (
            expanded.get("/api/evidence/" + edge["citation"]).raise_for_status().json()
        )
        assert (
            card["review_status"] == "teaching_seed" and card["source"] == "hpo_0001631"
        )
        assert edge["object"].replace("_", ":") in card["excerpt"]
    ambiguous = ask(expanded, "房间隔缺损的直接上位表型是什么？")
    assert (
        ambiguous["status"] in {"insufficient", "clarify"} and not ambiguous["claims"]
    )


def test_paired_snapshot_and_endpoint_lookup(expanded):
    base = expanded.get("/api/evaluation/hpo").raise_for_status().json()
    after = expanded.get("/api/evaluation/hpo-lookup").raise_for_status().json()
    assert base["cases"] == after["cases"] == dataset()[0]
    assert base["cases_digest"] == QUESTIONS and not base.get("endpoint_lookup")
    assert after["endpoint_lookup"]
    for g, h in zip(base["groups"], after["groups"], strict=True):
        assert (g["mode"], g["budget"]) == (h["mode"], h["budget"])
        for arm in ARMS:
            for study in (g, h):
                assert paired(study["rows"], arm, ARMS[0]) == study["metrics"][arm]
            for a, b in zip(g["rows"], h["rows"], strict=True):
                assert a["case"] == b["case"]
                old, new = a[arm], b[arm]
                assert (
                    old["initial"] == new["initial"] and old["rounds"] == new["rounds"]
                )
                assert len(new["ranking"]) <= h["budget"]
                if not old["complete"] and new["complete"]:
                    ref = new["endpoint"]
                    assert old["proven"] == a["hops"]
                    assert old["absent"] == [ref["added"]]
                    assert ref["removed"] not in new["cited"]
    with store.database() as db:
        live = store.snapshot(db)[2]
    ids = {p: v["source"] + ":" + p.split(".")[-1] for p, v in live.items()}
    passages = {ids[k]: v for k, v in live.items()}
    case = base["cases"][24]
    mode = "hybrid" if os.getenv("ECG_TEST_BOLT") else "sag2"
    for arm in ARMS:
        before = trial(expanded, ids, passages, case, mode, 8, arm)
        after = trial(expanded, ids, passages, case, mode, 8, arm, endpoint_lookup=True)
        assert after["complete"]
        if mode == "hybrid":
            assert (
                not before["complete"]
                and after["endpoint"]["added"] == case["expected"][-1]
            )
    for limit in ({"candidate_limit": 3}, {"limit": 3}):
        r = ask(expanded, case["question"], mode=mode, **limit)
        assert r["status"] == "insufficient" and not r["citations"]


def test_property_recall_can_reuse_destination_in_anchor(expanded):
    for scorer in ("rules", *ARMS):
        r = ask(
            expanded,
            "二尖瓣关闭不全涉及的瓣膜位于哪里？",
            scorer=scorer,
            endpoint_lookup=False,
            mode="hybrid" if os.environ.get("ECG_TEST_BOLT") else "sag2",
        )
        assert [c["source"] for c in r["citations"]] == ["med_mr", "nhlbi_flow"]


def test_import_does_not_revive_withdrawn_terminal(tmp_path, monkeypatch):
    monkeypatch.setenv("ECG_DB", str(tmp_path / "upgrade.sqlite3"))
    monkeypatch.setenv("NEO4J_URI", "")
    monkeypatch.setenv("ECG_SEED_PROFILE", "full")
    store.init()
    with store.database() as db:
        old = store.active_ids(db)
    monkeypatch.setenv("ECG_SEED_PROFILE", "extended")
    store.init()
    with store.database(True) as db:
        assert len(old) == 53 and old <= store.active_ids(db)
        rid = store.active(db, "hpo_0033353")
        article = store.published(db)[rid]
        with pytest.raises(HTTPException) as err:
            store.create(
                db, article.model_copy(update={"title": "改写外部记录"}), rid, "test"
            )
        assert err.value.status_code == 409
        store.retire(db, rid, "test")
    # Nesting the offline lifespan must not close or replace the shared
    # expanded client's graph in app.state.
    from copy import copy

    from starlette.datastructures import State

    offline = copy(app)
    offline.state = State()
    offline.middleware_stack = None
    with TestClient(offline) as client:
        with store.database() as db:
            assert (
                len(store.active_ids(db)) == 2010
                and store.active(db, "hpo_0033353") is None
            )
        case = dataset()[0][24]
        result = ask(client, case["question"], candidate_limit=16)
        assert result["status"] == "insufficient" and not result["citations"]
        assert client.get("/api/evidence/" + rid + ".1").status_code == 404


def test_hpo_export_pinned_and_redacted(monkeypatch, tmp_path):
    items = list(lf.records("hybrid", 8, dataset="hpo"))
    assert len(items) == 120
    assert all(r["metadata"]["report_sha"] == lf.HPO_SHA for r in items)
    assert not any(
        k in json.dumps(items)
        for k in ("question", "terms", "excerpt", "summary", "answer")
    )
    fake = tmp_path / "forged.json"
    fake.write_bytes(lf.HPO_REPORT.read_bytes() + b" ")
    monkeypatch.setattr(lf, "HPO_REPORT", fake)
    with pytest.raises(ValueError):
        list(lf.records("hybrid", 8, dataset="hpo"))


def test_disjoint_confirmation_and_definition_follow_up(expanded):
    primary = dataset()[0]
    cases = confirm_hpo.questions(primary)
    assert confirm_hpo.fingerprint(cases) == confirm_hpo.PIN
    assert len(cases) == 52
    evidence = {k for q in cases for k in q["expected"]}
    assert len(evidence) == 164 and not evidence.intersection(
        k for q in primary for k in q["expected"]
    )
    with store.database() as db:
        cat = store.snapshot(db)[1]
    q = cases[2]["question"]
    assert len(split_question(q, cat)) == 1
    assert len(split_question(q + "请解释心房颤动是什么？", cat)) == 2
    assert len(split_question("心房颤动是什么？请给出心动过速的定义。", cat)) == 2
    assert len(split_question("心电图检查多久？请给出定义。", cat)) == 2
    assert len(split_question("请给出定义。", cat)) == 1
    assert (
        ask(expanded, q, mode="hybrid" if os.environ.get("ECG_TEST_BOLT") else "sag2")[
            "status"
        ]
        == "answered"
    )
    for name in ["hpo-confirm", "hpo-repaired"]:
        report = expanded.get("/api/evaluation/" + name).raise_for_status().json()
        assert report["cases"] == cases and report["cases_digest"] == confirm_hpo.PIN
        off, on = report["groups"]
        assert not off["endpoint_lookup"] and on["endpoint_lookup"]
        for arm in ARMS:
            for g in (off, on):
                assert paired(g["rows"], arm, ARMS[0]) == g["metrics"][arm]
            assert all(
                r[arm]["initial"] == s[arm]["initial"]
                and r[arm]["rounds"] == s[arm]["rounds"]
                for r, s in zip(off["rows"], on["rows"], strict=True)
            )
