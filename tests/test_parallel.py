import threading
import time

import pytest
from fastapi.testclient import TestClient

from app import qa, store
from app import dsh as app_dsh
from app.main import app
from app.workflow import PARALLEL_ENV as ENV
from app.workflow import stage_units


@pytest.fixture
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("ECG_DB", str(tmp_path / "qa.sqlite3"))
    monkeypatch.delenv("NEO4J_URI", raising=False)
    monkeypatch.delenv(ENV, raising=False)
    with TestClient(app) as c:
        yield c


def ask(client, question, **kwargs):
    return (
        client.post("/api/qa", json={"question": question, "mode": "rag", **kwargs})
        .raise_for_status()
        .json()
    )


def test_stage_units_keeps_dependencies_serial(client):
    with store.database() as db:
        catalogue = store.snapshot(db)[1]
    units = ["SR 表示什么？", "它和常规心电图有什么区别？", "心电图记录什么信号？"]
    assert stage_units(units, catalogue) == [[0], [1], [2]]


def test_independent_subquestions_run_concurrently(client, monkeypatch):
    original = qa._answer_one
    lock = threading.Lock()
    state = {"active": 0, "peak": 0}

    def slow(*args, **kwargs):
        with lock:
            state["active"] += 1
            state["peak"] = max(state["peak"], state["active"])
        time.sleep(0.2)
        try:
            return original(*args, **kwargs)
        finally:
            with lock:
                state["active"] -= 1

    monkeypatch.setattr(qa, "_answer_one", slow)
    monkeypatch.setenv(ENV, "1")
    body = ask(client, "SR 表示什么？Holter 是什么检查？")
    assert body["status"] == "answered"
    assert body["trace"]["parallel_stages"] == [[1, 2]]
    assert state["peak"] >= 2
    assert [p["question"] for p in body["subanswers"]] == [
        "SR 表示什么",
        "Holter 是什么检查",
    ]


def test_reference_subquestion_waits_for_prior_answer(client, monkeypatch):
    original = qa._answer_one
    lock = threading.Lock()
    state = {"active": 0, "peak": 0}

    def slow(*args, **kwargs):
        with lock:
            state["active"] += 1
            state["peak"] = max(state["peak"], state["active"])
        time.sleep(0.1)
        try:
            return original(*args, **kwargs)
        finally:
            with lock:
                state["active"] -= 1

    monkeypatch.setattr(qa, "_answer_one", slow)
    monkeypatch.setenv(ENV, "1")
    body = ask(client, "Holter 是什么检查？它和常规心电图有什么区别？")
    assert body["status"] == "answered"
    assert body["trace"]["parallel_stages"] == [[1], [2]]
    assert state["peak"] == 1


def test_parallel_matches_sequential_answers(client, monkeypatch):
    question = "P 波反映哪部分的电活动？QRS 波群反映哪部分的电活动？"
    monkeypatch.delenv(ENV, raising=False)
    sequential = ask(client, question)
    assert "parallel_stages" not in sequential["trace"]
    monkeypatch.setenv(ENV, "1")
    parallel = ask(client, question)
    assert parallel["trace"]["parallel_stages"] == [[1, 2]]

    def shape(body):
        parts = body.get("subanswers", [body])
        return (
            body["status"],
            [c["id"] for c in body["citations"]],
            [(p["status"], p["citation_ids"]) for p in parts],
            [claim["text"] for claim in body["claims"]],
        )

    assert shape(parallel) == shape(sequential)


def test_shared_budget_never_exceeds_limit(client, monkeypatch):
    monkeypatch.setenv(ENV, "1")
    body = ask(
        client,
        "SR 表示什么？Holter 是什么检查？QT 间期是什么？",
        limit=2,
    )
    assert body["status"] == "partial"
    assert [p["status"] for p in body["subanswers"]] == [
        "answered",
        "answered",
        "insufficient",
    ]
    assert len(body["citations"]) <= 2


def test_reviewer_disables_parallel_path(client, monkeypatch):
    monkeypatch.setenv(ENV, "1")
    monkeypatch.setattr(app_dsh, "invoke", lambda *_: '{"accepted":[1]}')
    body = ask(client, "SR 表示什么？Holter 是什么检查？", reviewer="dsh")
    assert body["status"] == "answered"
    assert "parallel_stages" not in body["trace"]
