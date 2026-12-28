import hashlib
import json
import os
from copy import deepcopy
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient

from app import passage_model as model
from app import store
from app.main import app
from benchmarks import eval_auth
from benchmarks import export_langfuse as lf
from benchmarks.passage_eval import SCORERS, dataset, grade, paired, trial
from benchmarks.run import snapshot
from benchmarks.train_passage import fit, serialize


@pytest.fixture(scope="module")
def reader(tmp_path_factory):
    with pytest.MonkeyPatch.context() as env:
        env.setenv("ECG_DB", str(tmp_path_factory.mktemp("scorer") / "db.sqlite3"))
        env.setenv("ECG_SEED_PROFILE", "full")
        env.setenv("ECG_GRAPH_SCOPE", "scorer-" + uuid4().hex)
        env.setenv("NEO4J_URI", os.environ.get("ECG_TEST_BOLT", ""))
        env.setenv("HEARTQA_EVAL_ADMIN_USER", "eval-admin")
        env.setenv("HEARTQA_EVAL_ADMIN_PASSWORD", "eval-admin-password")
        with TestClient(app) as client:
            eval_auth.provision_disposable_admin()
            yield client


def test_fit_and_split():
    data = fit()
    assert hashlib.sha256(serialize(data)).hexdigest() == model.DIGEST
    assert model.load() == tuple(data["weights"])
    assert data["training"]["questions"] == 38
    assert data["training"]["positive"] == 90
    assert len(dataset()[0]) == 36


def test_causal_expansion_control(reader):
    cases, corpus, passages = dataset()
    case = cases[6]
    ids = snapshot(reader, corpus)
    for mode in ["sag2", "hybrid"] if os.getenv("ECG_TEST_BOLT") else ["sag2"]:
        rows = {
            arm: trial(reader, ids, passages, case, mode, 8, arm) for arm in SCORERS
        }
        assert {arm for arm in rows if rows[arm]["complete"]} == {
            "trained",
            "rule_rerank",
        }
        assert len({tuple(row["initial"]) for row in rows.values()}) == 1
        for arm, row in rows.items():
            visited = set(row["initial"])
            for r in row["rounds"]:
                assert set(r["seeds"]) <= visited
                assert len(r["offered"]) <= 8
                assert not (visited & set(r["offered"]))
                admitted = [link[2] for link in r["added"]]
                if arm in ("rule_rerank", "trained"):
                    assert set(r["scores"]) == set(r["offered"])
                    assert (
                        admitted
                        == sorted(r["offered"], key=r["scores"].get, reverse=True)[
                            : len(admitted)
                        ]
                    )
                else:
                    assert admitted == r["offered"][: len(admitted)]
                visited.update(admitted)
            assert visited <= set(row["ranking"])
            assert [row["scores"][pid] for pid in row["ranking"]] == sorted(
                row["scores"].values(), reverse=True
            )
        assert rows["trained"]["scores"] != rows["rule_rerank"]["scores"]


def test_does_not_bypass_review_or_claim_partial_chain(reader, monkeypatch, tmp_path):
    cases, corpus, passages = dataset()
    ids = snapshot(reader, corpus)
    case = cases[23]  # two edges with the same support

    def ask(**kwargs):
        return (
            reader.post(
                "/api/qa",
                json={
                    "mode": "sag2",
                    "scorer": "trained",
                    "question": case["question"],
                    **kwargs,
                },
            )
            .raise_for_status()
            .json()
        )

    body = ask()
    assert grade(case, body, ids, passages)[0]
    assert len(body["claims"]) == 2
    for tamper in ("support", "predicate", "direction", "text", "excerpt", "order"):
        wrong = deepcopy(body)
        link = wrong["trace"]["paths"][0]
        if tamper == "support":
            link["support"] = wrong["citations"][-1]["id"]
        if tamper == "predicate":
            link["predicate"] = "其他关系"
        if tamper == "direction":
            link["from"], link["to"] = link["to"], link["from"]
        if tamper == "text":
            wrong["claims"][0]["text"] = "无效摘要"
        if tamper == "excerpt":
            wrong["citations"][0]["excerpt"] = "来源不符"
        if tamper == "order":
            wrong["claims"].reverse()
        assert not grade(case, wrong, ids, passages)[0], tamper
    limited = ask(limit=1)
    assert limited["status"] == "insufficient" and not limited["citations"]
    assert (
        ask(question="P 波是什么？")["trace"]["expansion"]["reason"]
        == "outside_training_scope"
    )
    assert "expansion" not in ask(mode="rag")["trace"]
    bad = tmp_path / "bad.json"
    monkeypatch.setattr(model, "FILE", bad)
    for payload in (None, b"{}", b'{"weights":[NaN]}'):
        if payload:
            bad.write_bytes(payload)
        trace = ask()["trace"]["expansion"]
        assert (
            trace["judge"] == "local_rules" and trace["reason"] == "model_unavailable"
        )
    with store.database() as db:
        assert len(store.snapshot(db)[2]) == 97


def test_dashboard_report_and_export_scope(reader, monkeypatch, tmp_path):
    report = reader.get("/api/evaluation/passages").raise_for_status().json()
    assert report["cases"] == dataset()[0]
    assert len(report["groups"]) == 6 and report["digest"] == model.DIGEST
    for group in report["groups"]:
        assert len(group["rows"]) == 36
        for arm in SCORERS:
            assert paired(group["rows"], arm) == group["metrics"][arm]
    records = list(lf.records("hybrid", 8))
    assert len(records) == 144
    assert not any(
        k in json.dumps(records, ensure_ascii=False)
        for k in ("question", "answer", "摘要", "summary", "excerpt", "terms")
    )
    with pytest.raises(ValueError):
        lf.export(records, "http://127.0.0.1:3000@remote.example")
    monkeypatch.delenv("LANGFUSE_SECRET_KEY", raising=False)
    with pytest.raises(ValueError):
        lf.export(records, "http://127.0.0.1:3000")
    bad = tmp_path / "user.json"
    bad.write_text("{}", encoding="utf8")
    monkeypatch.setattr(lf, "REPORT", bad)
    with pytest.raises(ValueError):
        list(lf.records("hybrid", 8))
