import threading
import time
from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient

from app import qa, store
from app import dsh as app_dsh
from app import workflow
from app.compound import context_for, split_question
from app.main import app
from app.models import Question
from app.workflow import PARALLEL_ENV as ENV
from app.workflow import Services, batch, parallel_enabled, stage_units

NO_KEY_ENV = (
    "NEO4J_URI",
    "JEV_API_KEY",
    "TYPESAFE_API_KEY",
    "WEMM_API_KEY",
    "LINGSHU_API_KEY",
    "QWEN_RERANK_API_KEY",
    "LANGFUSE_PUBLIC_KEY",
    "LANGFUSE_SECRET_KEY",
)
REVIEW_QUESTION = "P波是什么？P波代表什么？心电图的导联和电极有什么区别？"
BUDGET_QUESTION = "P波是什么？P波代表什么？心电图的导联和电极片有什么区别？"


@pytest.fixture
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("ECG_DB", str(tmp_path / "qa.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "full")
    for name in NO_KEY_ENV:
        monkeypatch.delenv(name, raising=False)
    monkeypatch.delenv(ENV, raising=False)
    monkeypatch.delenv("HEARTQA_SUBQUESTION_STAGE_TIMEOUT", raising=False)
    with TestClient(app) as c:
        yield c


def ask(client, question, **kwargs):
    return (
        client.post(
            "/api/qa", json={"question": question, "mode": "rag", **kwargs}
        )
        .raise_for_status()
        .json()
    )


def direct(part):
    return {pid for claim in part["claims"] for pid in claim["citations"]}


def shape(body):
    parts = body.get("subanswers", [body])
    return (
        body["status"],
        [
            (
                part["status"],
                part["answer"],
                part["citation_ids"],
                [(claim["text"], claim["citations"]) for claim in part["claims"]],
            )
            for part in parts
        ],
        [(card["id"], card["summary"]) for card in body["citations"]],
    )


def assert_quote_attribution(body):
    parts = body.get("subanswers", [body])
    assert {card["id"] for card in body["citations"]} == set().union(
        *(direct(part) for part in parts)
    )
    for index, part in enumerate(parts, 1):
        assert set(part["citation_ids"]) == direct(part)
        assert all(claim["subquestion_id"] == index for claim in part["claims"])


def test_stage_units_keeps_dependencies_serial(client):
    with store.database() as db:
        catalogue = store.snapshot(db)[1]
    units = ["SR 表示什么？", "它和常规心电图有什么区别？", "心电图记录什么信号？"]
    assert stage_units(units, catalogue) == [[0], [1], [2]]


def test_stage_units_honours_plan_antecedent(client):
    with store.database() as db:
        catalogue = store.snapshot(db)[1]
    plans = [
        {"named_term": False, "targets": ["PW"], "antecedent": None},
        {"named_term": False, "targets": [], "antecedent": 0},
    ]
    assert stage_units(["P波是什么？", "再说说它的细节？"], catalogue, plans) == [
        [0],
        [1],
    ]


def test_ordinal_reference_context_and_main_normalization(client, monkeypatch):
    with store.database() as db:
        catalogue = store.snapshot(db)[1]
    units = [
        "动态心电图与普通心电图在记录时长上有何不同？",
        "前一种检查的活动日记有什么用处？",
    ]
    assert stage_units(units, catalogue) == [[0], [1]]
    _, context, ambiguous = context_for(units[1], ["AMB", "REST"], None, catalogue)
    assert context == "AMB" and not ambiguous

    # Main now resolves the ordinal to a named target before staging, so the
    # pair is independent. It must still answer and never take the serial path.
    resolved = split_question("".join(units), catalogue)
    assert resolved[0] == "动态心电图与普通心电图在记录时长上有何不同"
    assert "前一种" not in resolved[1] and "动态心电图" in resolved[1]
    monkeypatch.setenv(ENV, "1")
    body = ask(client, "".join(units))
    assert body["status"] == "answered"
    assert body["trace"]["parallel_stages"] == [[1, 2]]


def test_parallel_flag_requires_one(monkeypatch):
    for value in ("true", "yes", "on", "0", ""):
        monkeypatch.setenv(ENV, value)
        assert not parallel_enabled()
    monkeypatch.setenv(ENV, "1")
    assert parallel_enabled()


def test_parallel_budget_keeps_serial_three_plus_one(client, monkeypatch):
    calls = []

    def fake(current, recall, *, reviewer, compound=False):
        calls.append((current.question, current.limit))
        if current.question.startswith("P波"):
            if current.limit < 3:
                return {
                    "status": "insufficient",
                    "answer": "",
                    "claims": [],
                    "citations": [],
                    "trace": {
                        "selected": "rag",
                        "generator": "none",
                        "entities": [],
                        "decision": {"provider": "none"},
                        "paths": [],
                        "retrieval_ms": None,
                    },
                }
            count = 3
        else:
            count = 1
        return {
            "status": "answered",
            "answer": "",
            "claims": [
                {"text": str(i), "citations": [f"medline.{i}"]}
                for i in range(1, count + 1)
            ],
            "citations": [],
            "trace": {
                "selected": "rag",
                "generator": "extract",
                "entities": [],
                "decision": {"provider": "none"},
                "paths": [],
                "retrieval_ms": None,
            },
        }

    monkeypatch.setattr(qa, "_answer_one", fake)
    monkeypatch.setattr(
        qa,
        "assemble",
        lambda q, parts, start: {
            "status": "partial",
            "answer": "",
            "claims": [],
            "citations": [],
            "subanswers": parts,
            "trace": {},
        },
    )
    question = Question(
        question="P波是什么？QRS波群是什么？",
        mode="rag",
        decision="local",
        limit=4,
    )
    runtime = SimpleNamespace(context=Services(None, None))
    state = {"question": question, "start": time.perf_counter()}
    state.update(workflow.plan(state, runtime))
    response = batch(state, runtime)["response"]
    first, second = state["units"]
    assert [len(part["claims"]) for part in response["subanswers"]] == [3, 1]
    assert (first, 3) in calls
    assert (second, 3) in calls and (second, 1) in calls
    assert response["trace"]["parallel_stages"] == [[1, 2]]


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
    body = ask(client, "P波是什么？Holter 是什么检查？")
    assert body["status"] == "answered"
    assert body["trace"]["parallel_stages"] == [[1, 2]]
    assert any(node["name"] == "batch" for node in body["trace"]["nodes"])
    assert state["peak"] >= 2
    assert [part["question"] for part in body["subanswers"]] == [
        "P波是什么",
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
    question = "P波是什么？QRS波群是什么？T波是什么？"
    monkeypatch.delenv(ENV, raising=False)
    sequential = ask(client, question)
    assert "parallel_stages" not in sequential["trace"]
    monkeypatch.setenv(ENV, "1")
    parallel = ask(client, question)
    assert parallel["trace"]["parallel_stages"] == [[1, 2, 3]]
    assert shape(parallel) == shape(sequential)
    assert parallel["status"] == "answered"


def test_cross_stage_shared_citation_does_not_consume_twice(client, monkeypatch):
    monkeypatch.setenv(ENV, "1")
    body = ask(client, "P波是什么？它代表什么？", limit=1)
    assert body["trace"]["parallel_stages"] == [[1], [2]]
    assert body["status"] == "answered"
    first, second = body["subanswers"]
    assert [first["status"], second["status"]] == ["answered", "answered"]
    assert direct(first) == direct(second)
    assert len(direct(first)) == 1
    assert len({card["id"] for card in body["citations"]}) == 1
    assert_quote_attribution(body)


def test_unanswered_previous_subquestion_blocks_dependent_followup(client, monkeypatch):
    monkeypatch.setenv(ENV, "1")
    body = ask(client, "QT的价格是多少？这个波群反映什么？", limit=4)
    assert body["trace"]["parallel_stages"] == [[1], [2]]
    assert body["status"] == "insufficient"
    assert [part["status"] for part in body["subanswers"]] == [
        "insufficient",
        "insufficient",
    ]
    assert (
        body["subanswers"][1]["answer"]
        == "上一问没有足够的已发布依据支持这次追问。"
    )
    assert not body["claims"] and not body["citations"]


def test_distinct_cards_exhaust_parallel_budget(client, monkeypatch):
    monkeypatch.setenv(ENV, "1")
    body = ask(client, "P波是什么？QRS波群是什么？T波是什么？", limit=2)
    assert body["trace"]["parallel_stages"] == [[1, 2, 3]]
    assert body["status"] == "partial"
    assert [part["status"] for part in body["subanswers"]] == [
        "answered",
        "answered",
        "insufficient",
    ]
    first, second, third = body["subanswers"]
    assert len(direct(first)) == len(direct(second)) == 1
    assert direct(first).isdisjoint(direct(second))
    assert not third["claims"] and third["citation_ids"] == []
    assert "直接引用数量已达上限" in third["answer"]
    assert len({card["id"] for card in body["citations"]}) == 2
    assert_quote_attribution(body)


@pytest.mark.parametrize("limit", [3, 4])
def test_review_wording_after_main_role_plan(client, monkeypatch, limit):
    # Main's role planner now treats the unrecognised "电极" as a missing
    # comparison member, so both modes clarify the third part after the merge.
    monkeypatch.setenv(ENV, "1")
    body = ask(client, REVIEW_QUESTION, limit=limit)
    assert body["trace"]["parallel_stages"] == [[1, 2, 3]]
    assert any(node["name"] == "batch" for node in body["trace"]["nodes"])
    assert body["status"] == "partial"
    assert [part["status"] for part in body["subanswers"]] == [
        "answered",
        "answered",
        "clarify",
    ]
    parts = body["subanswers"]
    assert parts[0]["answer"] == parts[1]["answer"] and "P" in parts[0]["answer"]
    assert direct(parts[0]) == direct(parts[1]) and len(direct(parts[0])) == 1
    assert "想比较哪两个概念" in parts[2]["answer"]
    assert not parts[2]["claims"] and not parts[2]["citation_ids"]
    assert len({card["id"] for card in body["citations"]}) == 1
    assert_quote_attribution(body)


@pytest.mark.parametrize("limit", [3, 4])
def test_parallel_shared_budget_matches_serial_at_review_limit(client, monkeypatch, limit):
    monkeypatch.setenv(ENV, "1")
    parallel = ask(client, BUDGET_QUESTION, limit=limit)
    assert parallel["trace"]["parallel_stages"] == [[1, 2, 3]]
    assert any(node["name"] == "batch" for node in parallel["trace"]["nodes"])
    assert parallel["status"] == "answered"
    assert [part["status"] for part in parallel["subanswers"]] == ["answered"] * 3
    first, second, third = parallel["subanswers"]
    assert [len(direct(part)) for part in parallel["subanswers"]] == [1, 1, 2]
    assert direct(first) == direct(second)
    assert direct(first).isdisjoint(direct(third))
    assert "导联" in third["answer"] and "电极" in third["answer"]
    assert len({card["id"] for card in parallel["citations"]}) == 3
    assert_quote_attribution(parallel)

    monkeypatch.delenv(ENV, raising=False)
    sequential = ask(client, BUDGET_QUESTION, limit=limit)
    assert "parallel_stages" not in sequential["trace"]
    assert shape(parallel) == shape(sequential)


def test_shared_budget_never_exceeds_limit(client, monkeypatch):
    monkeypatch.setenv(ENV, "1")
    body = ask(client, BUDGET_QUESTION, limit=2)
    assert body["status"] == "partial"
    assert [part["status"] for part in body["subanswers"]] == [
        "answered",
        "answered",
        "insufficient",
    ]
    assert len(body["citations"]) <= 2
    assert_quote_attribution(body)


def test_reviewer_disables_parallel_path(client, monkeypatch):
    monkeypatch.setenv(ENV, "1")
    monkeypatch.setattr(app_dsh, "invoke", lambda *_: '{"accepted":[1]}')
    body = ask(client, "P波是什么？Holter 是什么检查？", reviewer="dsh")
    assert body["status"] == "answered"
    assert "parallel_stages" not in body["trace"]
    assert all(node["name"] != "batch" for node in body["trace"]["nodes"])
    assert [
        part["trace"]["review"]["decision"] for part in body["subanswers"]
    ] == ["accept", "accept"]


def test_dsh_question_also_runs_parallel_when_reviewer_is_not_dsh(client, monkeypatch):
    # The same question above takes the batch path without the DSH gate, so
    # the serial result is a control rather than a coupling-induced fallback.
    monkeypatch.setenv(ENV, "1")
    body = ask(client, "P波是什么？Holter 是什么检查？")
    assert body["trace"]["parallel_stages"] == [[1, 2]]
    assert any(node["name"] == "batch" for node in body["trace"]["nodes"])
