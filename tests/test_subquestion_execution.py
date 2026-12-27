"""Issue #27: one subquestion execution path for serial and parallel schedules."""

from __future__ import annotations

import json
import threading
import time
from collections import Counter
from concurrent.futures import CancelledError, ThreadPoolExecutor
from contextlib import contextmanager
from contextvars import ContextVar

import httpx
import pytest
from fastapi.testclient import TestClient

from app import gateway, model_budget, qa, store, workflow
from app import subquestion_execution as sx
from app.main import app
from app.model_budget import Ledger, ModelCallStopped, ledger_scope, reconcile
from app.models import Question
from app.recall import Recall

ENV = sx.PARALLEL_ENV
URL = "https://example.invalid/models"
KEYS = (
    "JEV_API_KEY",
    "TYPESAFE_API_KEY",
    "WEMM_API_KEY",
    "LINGSHU_API_KEY",
    "QWEN_RERANK_API_KEY",
    "LANGFUSE_PUBLIC_KEY",
    "LANGFUSE_SECRET_KEY",
    "NEO4J_URI",
    "OLLAMA_MODEL",
)
SWITCHES = (
    ENV,
    "HEARTQA_MODEL_LEDGER",
    "HEARTQA_MODEL_MAX_ATTEMPTS",
    "HEARTQA_MODEL_DEADLINE_MS",
    "HEARTQA_MODEL_TRAFFIC",
    "HEARTQA_SUBQUESTION_STAGE_TIMEOUT",
    "HEARTQA_PLAN_CONTRACT",
    "HEARTQA_EVIDENCE_QUALIFY",
    "HEARTQA_SUBQUESTION_REVIEW",
)
SHADOW = {
    "HEARTQA_PLAN_CONTRACT": "shadow",
    "HEARTQA_EVIDENCE_QUALIFY": "shadow",
    "HEARTQA_SUBQUESTION_REVIEW": "shadow",
}
MODES = {
    "default": {},
    "shadow3": dict(SHADOW),
    "parallel_ledger": {ENV: "1", "HEARTQA_MODEL_LEDGER": "1"},
    "all": {**SHADOW, ENV: "1", "HEARTQA_MODEL_LEDGER": "1"},
}
REVIEW_QUESTION = "P波是什么？P波代表什么？心电图的导联和电极有什么区别？"
BUDGET_QUESTION = "P波是什么？P波代表什么？心电图的导联和电极片有什么区别？"
REQUEST_MARKER = ContextVar("conv27_request_marker", default=None)


@pytest.fixture(autouse=True)
def _isolated_gateway(monkeypatch):
    from app import usage_governance

    monkeypatch.setattr(usage_governance, "_default_governor", usage_governance.Governor())
    monkeypatch.setattr(gateway, "transport", gateway.Gateway(8))
    yield
    assert model_budget.current() is None


@pytest.fixture
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("ECG_DB", str(tmp_path / "qa.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "full")
    monkeypatch.setenv("ECG_ATTACHMENT_DIR", str(tmp_path / "attachments"))
    for name in KEYS:
        monkeypatch.delenv(name, raising=False)
    for name in SWITCHES:
        monkeypatch.delenv(name, raising=False)
    with TestClient(app) as c:
        yield c


def _set_mode(monkeypatch, mode):
    for name in SWITCHES:
        monkeypatch.delenv(name, raising=False)
    for name, value in MODES[mode].items():
        monkeypatch.setenv(name, value)


def _ask(client, question, **kwargs):
    return (
        client.post("/api/qa", json={"question": question, "mode": "rag", **kwargs})
        .raise_for_status()
        .json()
    )


def _ask_stream(client, question, **kwargs):
    response = client.post(
        "/api/qa/stream", json={"question": question, "mode": "rag", **kwargs}
    )
    assert response.status_code == 200
    events = [
        json.loads(line[6:])
        for line in response.text.splitlines()
        if line.startswith("data: ")
    ]
    return events[-1]["data"], events


def _direct(part):
    return {pid for claim in part["claims"] for pid in claim["citations"]}


def _shape(body):
    parts = body.get("subanswers", [body])
    return (
        body["status"],
        [
            (
                part["status"],
                part["answer"],
                part.get("citation_ids", []),
                [(claim["text"], claim["citations"]) for claim in part.get("claims", [])],
            )
            for part in parts
        ],
        [(card["id"], card["summary"]) for card in body["citations"]],
    )


def _trace_shape(body):
    parts = body.get("subanswers", [body])
    return [
        {
            key: part["trace"].get(key)
            for key in (
                "selected",
                "generator",
                "entities",
                "roles",
                "target_entities",
                "candidate_entities",
                "depends_on",
                "reference",
                "context_sources",
            )
        }
        for part in parts
    ]


def _client(handler):
    return httpx.Client(transport=httpx.MockTransport(handler))


def _result(status="answered", claims=None, mode="rag"):
    return {
        "status": status,
        "answer": "ok",
        "claims": claims or [],
        "citations": [],
        "trace": {
            "selected": mode,
            "generator": "extract",
            "entities": [],
            "decision": {"provider": "none"},
            "paths": [],
            "retrieval_ms": None,
            "retrieval_api_calls": {"jev_route": 0, "jev_rerank": 0, "qwen": 0},
        },
    }


def _shallow_assemble(q, parts, start):
    # Synthetic citation labels model budget sharing. Bind them to an active
    # seed revision so the real delivery check still runs in these tests.
    revision = min(store.request_active_ids())
    claims = [claim for part in parts for claim in part["claims"]]
    ids = list(dict.fromkeys(pid for claim in claims for pid in claim["citations"]))
    for part in parts:
        part["citation_ids"] = sorted(
            {pid for claim in part["claims"] for pid in claim["citations"]}
        )
    statuses = [part["status"] for part in parts]
    if all(status == "answered" for status in statuses):
        status = "answered"
    elif any(status == "answered" for status in statuses):
        status = "partial"
    elif any(status == "clarify" for status in statuses):
        status = "clarify"
    else:
        status = "insufficient"
    return {
        "status": status,
        "answer": "",
        "claims": claims,
        "citations": [
            {"id": pid, "revision": revision, "summary": f"summary:{pid}"} for pid in ids
        ],
        "subanswers": parts,
        "trace": {"retrieval_api_calls": qa.call_totals(parts)},
    }


def _gateway_attempts():
    report = gateway.transport.report()["providers"]
    return sum(counts.get("attempts", 0) for counts in report.values())


def test_parallel_flag_keeps_issue_three_value_semantics(monkeypatch):
    for value in ("true", "yes", "on", "0", ""):
        monkeypatch.setenv(ENV, value)
        assert not sx.parallel_enabled()
    monkeypatch.setenv(ENV, "1")
    assert sx.parallel_enabled()
    monkeypatch.setenv(ENV, " 1 ")
    assert sx.parallel_enabled()


def test_stage_units_groups_independents_and_keeps_dependencies_alone(client):
    with store.database() as db:
        catalogue = store.snapshot(db)[1]
    assert sx.stage_units(
        ["P波是什么？", "QRS波群是什么？", "T波是什么？"], catalogue
    ) == [[0, 1, 2]]
    assert sx.stage_units(
        ["SR 表示什么？", "它和常规心电图有什么区别？", "心电图记录什么信号？"],
        catalogue,
    ) == [[0], [1], [2]]
    plans = [
        {"named_term": False, "targets": ["PW"], "antecedent": None},
        {"named_term": False, "targets": [], "antecedent": 0},
    ]
    assert sx.stage_units(["P波是什么？", "再说说它的细节？"], catalogue, plans) == [
        [0],
        [1],
    ]


def test_default_and_non_one_flags_keep_the_serial_graph(client, monkeypatch):
    for value in (None, "0", "true", "yes", "on"):
        if value is None:
            monkeypatch.delenv(ENV, raising=False)
        else:
            monkeypatch.setenv(ENV, value)
        body = _ask(client, "P波是什么？QRS波群是什么？")
        names = [node["name"] for node in body["trace"]["nodes"]]
        assert "batch" not in names
        assert "parallel_stages" not in body["trace"]
        assert "retrieve" in names and "collect" in names
        assert body["status"] == "answered"


@pytest.mark.parametrize("limit", [2, 3, 4])
def test_review_question_is_equivalent_serial_and_parallel(client, monkeypatch, limit):
    original = qa._answer_one
    calls = []

    def counting(current, recall, *, reviewer, compound=False):
        calls.append((current.question, current.limit))
        return original(current, recall, reviewer=reviewer, compound=compound)

    monkeypatch.setattr(qa, "_answer_one", counting)
    monkeypatch.delenv(ENV, raising=False)
    serial = _ask(client, REVIEW_QUESTION, limit=limit)
    serial_calls = list(calls)
    calls.clear()
    monkeypatch.setenv(ENV, "1")
    parallel = _ask(client, REVIEW_QUESTION, limit=limit)
    parallel_calls = list(calls)

    assert serial["status"] == "partial" == parallel["status"]
    assert [part["status"] for part in parallel["subanswers"]] == [
        "answered",
        "answered",
        "clarify",
    ]
    assert [len(_direct(part)) for part in parallel["subanswers"]] == [1, 1, 0]
    assert len({card["id"] for card in parallel["citations"]}) == 1
    assert "想比较哪两个概念" in parallel["subanswers"][2]["answer"]
    assert _shape(serial) == _shape(parallel)
    assert _trace_shape(serial) == _trace_shape(parallel)
    assert parallel["trace"]["parallel_stages"] == [[1, 2, 3]]
    assert [node["name"] for node in parallel["trace"]["nodes"]] == [
        "screen",
        "plan",
        "batch",
    ]
    expected = {
        2: [1, 1, 1],
        3: [1, 1, 2],
        4: [2, 2, 3],
    }[limit]
    assert sorted(limit for _, limit in serial_calls) == expected
    assert len(serial_calls) == 3
    parallel_limits = sorted(limit for _, limit in parallel_calls)
    expected_parallel = {
        2: [1, 1, 1],
        3: [1, 1, 1, 2],
        4: [2, 2, 2, 3],
    }[limit]
    assert parallel_limits == expected_parallel
    assert len(parallel_calls) in (3, 4)
    assert _gateway_attempts() == 0


@pytest.mark.parametrize("limit", [2, 3, 4])
def test_electrode_pad_question_is_equivalent_serial_and_parallel(
    client, monkeypatch, limit
):
    original = qa._answer_one
    calls = []

    def counting(current, recall, *, reviewer, compound=False):
        calls.append((current.question, current.limit))
        return original(current, recall, reviewer=reviewer, compound=compound)

    monkeypatch.setattr(qa, "_answer_one", counting)
    monkeypatch.delenv(ENV, raising=False)
    serial = _ask(client, BUDGET_QUESTION, limit=limit)
    serial_calls = list(calls)
    calls.clear()
    monkeypatch.setenv(ENV, "1")
    parallel = _ask(client, BUDGET_QUESTION, limit=limit)
    parallel_calls = list(calls)

    assert _shape(serial) == _shape(parallel)
    assert _trace_shape(serial) == _trace_shape(parallel)
    assert parallel["trace"]["parallel_stages"] == [[1, 2, 3]]
    if limit == 2:
        assert parallel["status"] == "partial"
        assert [part["status"] for part in parallel["subanswers"]] == [
            "answered",
            "answered",
            "insufficient",
        ]
        assert [len(_direct(part)) for part in parallel["subanswers"]] == [1, 1, 0]
        assert len({card["id"] for card in parallel["citations"]}) == 1
        assert sorted(limit for _, limit in serial_calls) == [1, 1, 1]
        assert sorted(limit for _, limit in parallel_calls) == [1, 1, 1]
    else:
        assert parallel["status"] == "answered"
        assert [part["status"] for part in parallel["subanswers"]] == [
            "answered",
            "answered",
            "answered",
        ]
        assert [len(_direct(part)) for part in parallel["subanswers"]] == [1, 1, 2]
        assert len({card["id"] for card in parallel["citations"]}) == 3
        assert "导联" in parallel["subanswers"][2]["answer"]
        assert "电极" in parallel["subanswers"][2]["answer"]
        serial_expected = [1, 1, 2] if limit == 3 else [2, 2, 3]
        parallel_expected = [1, 1, 1, 2] if limit == 3 else [2, 2, 2, 3]
        assert sorted(limit for _, limit in serial_calls) == serial_expected
        assert sorted(limit for _, limit in parallel_calls) == parallel_expected
    assert _gateway_attempts() == 0


def test_parallel_workers_share_request_ledger_and_bind_own_subquestion(
    client, monkeypatch
):
    monkeypatch.setenv(ENV, "1")
    monkeypatch.setenv("HEARTQA_MODEL_LEDGER", "1")
    barrier = threading.Barrier(2, timeout=5)
    lock = threading.Lock()
    records = []
    main_thread = threading.current_thread().name

    def handler(request):
        return httpx.Response(200, json={"answer": "ok"})

    def fake(current, recall, *, reviewer, compound=False):
        ledger = model_budget.current()
        assert ledger is not None
        with lock:
            records.append(
                {
                    "question": current.question,
                    "ledger": ledger,
                    "binding": dict((ledger._binding.get() or {}).get("subquestion") or {}),
                    "budget": gateway.budget.get(),
                    "thread": threading.current_thread().name,
                }
            )
        if threading.current_thread().name.startswith("heartqa-subquestion"):
            barrier.wait()
        gateway.post(
            "qwen",
            URL,
            client=_client(handler),
            json={
                "model": "synthetic",
                "messages": [{"role": "user", "content": current.question}],
            },
        )
        return _result(claims=[{"text": "x", "citations": [current.question]}])

    monkeypatch.setattr(qa, "_answer_one", fake)
    body = _ask(client, "P波是什么？QRS波群是什么？")
    assert len(records) == 2
    assert len({id(record["ledger"]) for record in records}) == 1
    assert {record["binding"]["index"] for record in records} == {0, 1}
    assert all(
        record["binding"]["text"] == record["question"] for record in records
    )
    assert len({id(record["budget"]) for record in records}) == 1
    assert all(record["budget"] is not None for record in records)
    assert all(record["thread"] != main_thread for record in records)
    assert all("heartqa-subquestion" in record["thread"] for record in records)
    snapshot = body["trace"]["model_budget"]
    assert snapshot["counts"]["logical"] == 2
    assert snapshot["counts"]["attempts"] == 2
    assert snapshot["counts"]["success"] == 2
    assert snapshot["counts"]["reused"] == 0
    assert reconcile(snapshot) == snapshot["counts"]
    assert [part["trace"]["target_entities"] for part in body["subanswers"]] == [
        ["PW"],
        ["QRS"],
    ]


def test_concurrent_requests_keep_ledgers_and_request_budgets_isolated(
    client, monkeypatch
):
    monkeypatch.setenv(ENV, "1")
    monkeypatch.setenv("HEARTQA_MODEL_LEDGER", "1")
    barrier = threading.Barrier(4, timeout=10)
    lock = threading.Lock()
    records = []
    main_thread = threading.current_thread().name

    def handler(request):
        return httpx.Response(200, json={"answer": "ok"})

    def fake(current, recall, *, reviewer, compound=False):
        ledger = model_budget.current()
        assert ledger is not None
        with lock:
            records.append(
                {
                    "question": current.question,
                    "ledger": ledger,
                    "binding": dict((ledger._binding.get() or {}).get("subquestion") or {}),
                    "budget": gateway.budget.get(),
                    "thread": threading.current_thread().name,
                }
            )
        if threading.current_thread().name.startswith("heartqa-subquestion"):
            barrier.wait()
        gateway.post(
            "qwen",
            URL,
            client=_client(handler),
            json={
                "model": "synthetic",
                "messages": [{"role": "user", "content": current.question}],
            },
        )
        return _result(claims=[{"text": "x", "citations": [current.question]}])

    monkeypatch.setattr(qa, "_answer_one", fake)

    def call(question):
        token = gateway.budget.set(
            gateway.RequestBudget(ip="synthetic", guests=gateway.Window(100))
        )
        try:
            return workflow.answer(Question(question=question, mode="rag"), Recall(None))
        finally:
            gateway.budget.reset(token)

    questions = ("P波是什么？QRS波群是什么？", "T波是什么？Holter 是什么检查？")
    with ThreadPoolExecutor(max_workers=2) as pool:
        results = list(pool.map(call, questions))

    assert len(records) == 4
    assert len({id(record["ledger"]) for record in records}) == 2
    assert len({id(record["budget"]) for record in records}) == 2
    assert all(record["budget"] is not None for record in records)
    assert all(record["thread"] != main_thread for record in records)
    groups = {}
    for record in records:
        key = "p" if record["question"].startswith(("P波", "QRS")) else "t"
        groups.setdefault(key, []).append(record)
    assert set(groups) == {"p", "t"}
    for group in groups.values():
        assert len(group) == 2
        assert len({id(record["ledger"]) for record in group}) == 1
        assert len({id(record["budget"]) for record in group}) == 1
        assert {record["binding"]["index"] for record in group} == {0, 1}
        assert all(
            record["binding"]["text"] == record["question"] for record in group
        )
    assert id(groups["p"][0]["ledger"]) != id(groups["t"][0]["ledger"])
    assert id(groups["p"][0]["budget"]) != id(groups["t"][0]["budget"])
    for result in results:
        snapshot = result["trace"]["model_budget"]
        assert snapshot["counts"]["logical"] == 2
        assert snapshot["counts"]["attempts"] == 2
        assert snapshot["counts"]["success"] == 2
        assert reconcile(snapshot) == snapshot["counts"]
    assert model_budget.current() is None


def test_finite_budget_keeps_serial_order_with_parallel_requested(client, monkeypatch):
    monkeypatch.setenv(ENV, "1")
    monkeypatch.setenv("HEARTQA_MODEL_LEDGER", "1")
    monkeypatch.setenv("HEARTQA_MODEL_MAX_ATTEMPTS", "1")
    calls = []
    denied = []

    def handler(request):
        calls.append(request)
        return httpx.Response(200, json={"answer": "ok"})

    def fake(current, recall, *, reviewer, compound=False):
        try:
            gateway.post(
                "qwen",
                URL,
                client=_client(handler),
                json={
                    "model": "synthetic",
                    "messages": [{"role": "user", "content": current.question}],
                },
            )
        except ModelCallStopped as exc:
            denied.append(exc.reason)
            return _result(status="insufficient")
        return _result(claims=[{"text": "x", "citations": [current.question]}])

    monkeypatch.setattr(qa, "_answer_one", fake)
    body = _ask(client, "P波是什么？QRS波群是什么？")
    assert "parallel_stages" not in body["trace"]
    assert len(calls) == 1
    assert denied == ["budget_exhausted"]
    snapshot = body["trace"]["model_budget"]
    assert snapshot["counts"]["logical"] == 1
    assert snapshot["counts"]["attempts"] == 1
    assert snapshot["counts"]["success"] == 1
    assert snapshot["stop_counts"] == {"budget_exhausted": 1}
    assert snapshot["reserved_attempts"] == 0
    assert snapshot["remaining_attempts"] == 0
    assert reconcile(snapshot) == snapshot["counts"]
    assert _gateway_attempts() == 1


def test_request_context_marker_reaches_workers_and_the_settlement_rerun(
    client, monkeypatch
):
    token = REQUEST_MARKER.set("conv27-request-marker")
    seen = []
    original = qa._answer_one

    def tracked(current, recall, *, reviewer, compound=False):
        seen.append(
            (
                current.question,
                current.limit,
                REQUEST_MARKER.get(),
                threading.current_thread().name,
            )
        )
        return original(current, recall, reviewer=reviewer, compound=compound)

    try:
        monkeypatch.setattr(qa, "_answer_one", tracked)
        monkeypatch.setenv(ENV, "1")
        body = _ask(client, BUDGET_QUESTION, limit=4)
        parallel_seen = list(seen)
        assert body["trace"]["parallel_stages"] == [[1, 2, 3]]
        monkeypatch.setenv(ENV, "0")
        serial = _ask(client, BUDGET_QUESTION, limit=4)
        assert _shape(body) == _shape(serial)
    finally:
        REQUEST_MARKER.reset(token)
    assert REQUEST_MARKER.get() is None
    worker_calls = [
        call for call in parallel_seen if call[3].startswith("heartqa-subquestion")
    ]
    caller_calls = [
        call for call in parallel_seen if not call[3].startswith("heartqa-subquestion")
    ]
    assert len(worker_calls) == 3
    assert all(limit == 2 and marker == "conv27-request-marker" for _, limit, marker, _ in worker_calls)
    assert len(caller_calls) == 1
    assert caller_calls[0][1] == 3
    assert caller_calls[0][2] == "conv27-request-marker"
    assert all(marker == "conv27-request-marker" for _, _, marker, _ in parallel_seen)
    assert sorted(limit for _, limit, _, _ in parallel_seen) == [2, 2, 2, 3]

def test_equal_subquestion_texts_do_not_share_model_cache(monkeypatch):
    ledger = Ledger(max_attempts=4, question="same-text-question")
    barrier = threading.Barrier(2, timeout=5)
    lock = threading.Lock()
    handler_calls = [0]
    bindings = []

    def handler(request):
        with lock:
            handler_calls[0] += 1
        return httpx.Response(200, json={"answer": "ok"})

    def fake(current, recall, *, reviewer, compound=False):
        assert current.question == "P波是什么"
        with lock:
            bindings.append(
                (ledger._binding.get() or {}).get("subquestion")
            )
        if threading.current_thread().name.startswith("heartqa-subquestion"):
            barrier.wait()
        gateway.post(
            "qwen",
            URL,
            client=_client(handler),
            json={
                "model": "synthetic",
                "messages": [{"role": "user", "content": "identical payload"}],
            },
        )
        return _result()

    monkeypatch.setattr(qa, "_answer_one", fake)
    q = Question(question="P波是什么", mode="rag", limit=4)
    with ledger_scope(ledger):
        results = sx.run_parallel(
            [0, 1],
            lambda index: sx.answer_attempt(
                q,
                index,
                recall=None,
                reviewer=None,
                compound=True,
                ledger=ledger,
            ),
            max_workers=2,
        )
    assert [result["status"] for result in results] == ["answered", "answered"]
    assert handler_calls[0] == 2
    assert sorted(binding["index"] for binding in bindings) == [0, 1]
    assert all(binding["text"] == "P波是什么" for binding in bindings)
    assert ledger.counts["logical"] == 2
    assert ledger.counts["attempts"] == 2
    assert ledger.counts["success"] == 2
    assert ledger.counts["reused"] == 0


def test_probe_and_rerun_attempts_are_accounted_and_trial_claims_discarded(
    client, monkeypatch
):
    monkeypatch.setenv("HEARTQA_MODEL_LEDGER", "1")
    calls = []
    lock = threading.Lock()

    def handler(request):
        with lock:
            calls.append(request)
        return httpx.Response(200, json={"answer": "ok"})

    def fake(current, recall, *, reviewer, compound=False):
        text = current.question
        limit = current.limit
        gateway.post(
            "qwen",
            URL,
            client=_client(handler),
            json={
                "model": "synthetic",
                "messages": [{"role": "user", "content": text}],
                "documents": [str(limit)],
            },
        )
        if "T波" in text:
            if limit < 2:
                return _result(status="insufficient")
            claims = [
                {
                    "text": f"comparison-{limit}-{i}",
                    "citations": [f"comparison-{limit}-{i}"],
                }
                for i in ("a", "b")
            ]
        else:
            claims = [{"text": "P", "citations": ["p.shared"]}]
        return _result(claims=claims)

    monkeypatch.setattr(qa, "_answer_one", fake)
    monkeypatch.setattr(qa, "assemble", _shallow_assemble)
    probe_question = "P波是什么？QRS波群是什么？T波是什么？"
    expected = {2: [1, 1, 0], 3: [1, 1, 2], 4: [1, 1, 2]}
    for limit in (2, 3, 4):
        monkeypatch.delenv(ENV, raising=False)
        calls.clear()
        before = _gateway_attempts()
        serial = _ask(client, probe_question, limit=limit)
        serial_count = len(calls)
        assert serial_count == 3
        assert _gateway_attempts() - before == serial_count
        monkeypatch.setenv(ENV, "1")
        calls.clear()
        before = _gateway_attempts()
        parallel = _ask(client, probe_question, limit=limit)
        parallel_count = len(calls)
        assert _gateway_attempts() - before == parallel_count
        assert _shape(serial) == _shape(parallel)
        assert [len(_direct(part)) for part in parallel["subanswers"]] == expected[limit]
        assert parallel_count == (3 if limit == 2 else 4)
        snapshot = parallel["trace"]["model_budget"]
        assert snapshot["counts"]["logical"] == parallel_count
        assert snapshot["counts"]["attempts"] == parallel_count
        assert snapshot["counts"]["success"] == parallel_count
        assert snapshot["counts"]["failure"] == 0
        assert snapshot["counts"]["retry"] == 0
        assert snapshot["counts"]["reused"] == 0
        assert snapshot["reserved_attempts"] == 0
        assert reconcile(snapshot) == snapshot["counts"]
        if limit == 4:
            third = parallel["subanswers"][2]
            assert third["status"] == "answered"
            assert {cid for claim in third["claims"] for cid in claim["citations"]} == {
                "comparison-3-a",
                "comparison-3-b",
            }
            assert "comparison-2-a" not in {
                cid for claim in third["claims"] for cid in claim["citations"]
            }
    assert model_budget.current() is None


def test_auto_retry_attempts_are_accounted_with_the_same_subquestion_binding(
    monkeypatch,
):
    ledger = Ledger(max_attempts=5, question="retry-question")
    seen = []
    lock = threading.Lock()
    handler_calls = [0]

    def handler(request):
        handler_calls[0] += 1
        if handler_calls[0] == 1:
            return httpx.Response(503, json={"error": "busy"})
        return httpx.Response(200, json={"answer": "ok"})

    client = _client(handler)

    def fake(current, recall, *, reviewer, compound=False):
        assert model_budget.current() is ledger
        with lock:
            seen.append((current.mode, dict(ledger._binding.get() or {})))
        try:
            gateway.post(
                "qwen",
                URL,
                client=client,
                json={
                    "model": "synthetic",
                    "messages": [{"role": "user", "content": "same-payload"}],
                },
            )
        except httpx.HTTPError:
            return _result(status="insufficient")
        return _result()

    monkeypatch.setattr(qa, "_answer_one", fake)
    q = Question(question="P波是什么", mode="auto", decision="local", limit=4)
    with ledger_scope(ledger):
        result = sx.run_unit(q, 0, recall=None, reviewer=None, compound=True)
    assert model_budget.current() is None
    assert result["status"] == "answered"
    assert [mode for mode, _ in seen] == ["auto", "sag"]
    assert all(
        binding.get("subquestion") == {"index": 0, "text": "P波是什么"}
        for _, binding in seen
    )
    assert handler_calls[0] == 2
    assert ledger.counts == {
        "logical": 2,
        "attempts": 2,
        "success": 1,
        "failure": 1,
        "retry": 1,
        "reused": 0,
    }
    assert reconcile(ledger.snapshot()) == ledger.counts


def test_run_parallel_timeout_cancels_pending_and_keeps_parent_context(monkeypatch):
    ledger = Ledger(question="timeout-question")
    q = Question(question="P波是什么")
    both_done = threading.Event()
    lock = threading.Lock()
    started = []
    finished = []

    def run(item):
        with sx.unit_scope(q, item, ledger=ledger):
            assert model_budget.current() is ledger
            assert (ledger._binding.get() or {}).get("subquestion") == {
                "index": item,
                "text": q.question,
            }
            with lock:
                started.append(item)
            assert gateway.stage_cancel.get().wait(5)
        with lock:
            finished.append(item)
            if len(finished) == 2:
                both_done.set()
        return item

    with ledger_scope(ledger):
        with pytest.raises(sx.StageTimeout):
            sx.run_parallel(range(4), run, max_workers=2, timeout=0.15)
        assert model_budget.current() is ledger
        assert ledger._binding.get() is None
        assert len(started) == 2
        assert set(started) == {0, 1}
        assert sx.run_parallel([0, 1], lambda _: model_budget.current() is ledger) == [
            True,
            True,
        ]
    assert both_done.is_set()
    assert len(started) == 2
    assert ledger._binding.get() is None


def test_deadline_refusal_in_parallel_does_not_leak_reservations(monkeypatch):
    ledger = Ledger(
        max_attempts=3,
        deadline=time.monotonic() - 1,
        question="deadline-question",
    )
    calls = []
    reasons = []
    lock = threading.Lock()

    def handler(request):
        with lock:
            calls.append(request)
        return httpx.Response(200, json={"answer": "ok"})

    def run(index):
        try:
            gateway.post(
                "qwen",
                URL,
                client=_client(handler),
                json={
                    "model": "synthetic",
                    "messages": [{"role": "user", "content": "same"}],
                },
            )
        except ModelCallStopped as exc:
            with lock:
                reasons.append(exc.reason)
        return index

    with ledger_scope(ledger):
        assert sx.run_parallel([0, 1], run, max_workers=2) == [0, 1]
    snapshot = ledger.snapshot()
    assert calls == []
    assert Counter(reasons) == {"deadline_exceeded": 2}
    assert snapshot["counts"] == dict.fromkeys(model_budget.ACCOUNTS, 0)
    assert snapshot["stop_counts"] == {"deadline_exceeded": 2}
    assert snapshot["reserved_attempts"] == 0
    assert reconcile(snapshot) == snapshot["counts"]


def test_reference_subquestion_waits_for_the_prior_answer(client, monkeypatch):
    monkeypatch.setenv(ENV, "1")
    original = qa._answer_one
    lock = threading.Lock()
    active = [0]
    peak = [0]

    def tracked(*args, **kwargs):
        with lock:
            active[0] += 1
            peak[0] = max(peak[0], active[0])
        try:
            return original(*args, **kwargs)
        finally:
            with lock:
                active[0] -= 1

    monkeypatch.setattr(qa, "_answer_one", tracked)
    body = _ask(client, "Holter 是什么检查？它和常规心电图有什么区别？")
    assert body["trace"]["parallel_stages"] == [[1], [2]]
    assert peak[0] == 1
    assert body["status"] == "answered"
    monkeypatch.delenv(ENV, raising=False)
    serial = _ask(client, "Holter 是什么检查？它和常规心电图有什么区别？")
    assert "parallel_stages" not in serial["trace"]
    assert _shape(serial) == _shape(body)
    assert _trace_shape(serial) == _trace_shape(body)


def test_safety_short_circuit_in_both_endpoints_and_all_modes(client, monkeypatch):
    for mode in MODES:
        _set_mode(monkeypatch, mode)
        plain = _ask(client, "我现在胸口剧痛怎么办？")
        streamed, events = _ask_stream(client, "我现在胸口剧痛怎么办？")
        for body in (plain, streamed):
            assert body["status"] == "urgent"
            assert [node["name"] for node in body["trace"]["nodes"]] == ["screen"]
            assert "parallel_stages" not in body["trace"]
            if "HEARTQA_MODEL_LEDGER" in MODES[mode]:
                snapshot = body["trace"]["model_budget"]
                assert snapshot["counts"]["attempts"] == 0
                assert snapshot["counts"]["logical"] == 0
                assert snapshot["halted_by"] == "safety_blocked"
                assert snapshot["stop_counts"] == {"safety_blocked": 1}
            else:
                assert "model_budget" not in body["trace"]
        assert events[0] == {"type": "stage", "stage": "retrieval"}
        assert events[-1]["type"] == "result"
        assert _shape(plain) == _shape(streamed)
        assert _gateway_attempts() == 0


def test_safety_short_circuit_reads_no_store_and_calls_no_gateway(client, monkeypatch):
    for mode in MODES:
        _set_mode(monkeypatch, mode)
        count = [0]
        original = store.database

        def counting(*args, **kwargs):
            count[0] += 1
            return original(*args, **kwargs)

        with monkeypatch.context() as m:
            m.setattr(store, "database", counting)
            result = workflow.answer(
                Question(question="我现在胸口剧痛怎么办？", mode="rag"), Recall(None)
            )
        assert count[0] == 0
        assert result["status"] == "urgent"
        assert [node["name"] for node in result["trace"]["nodes"]] == ["screen"]
        assert "parallel_stages" not in result["trace"]
        assert _gateway_attempts() == 0


def test_order_and_trace_ownership_across_modes_and_both_endpoints(client, monkeypatch):
    shapes = {}
    for mode in MODES:
        _set_mode(monkeypatch, mode)
        plain = _ask(client, "P波是什么？QRS波群是什么？")
        streamed, events = _ask_stream(client, "P波是什么？QRS波群是什么？")
        assert events[0] == {"type": "stage", "stage": "retrieval"}
        assert events[-1]["type"] == "result"
        assert len([event for event in events if event["type"] == "result"]) == 1
        assert _shape(plain) == _shape(streamed)
        shapes[mode] = _shape(plain)
        parallel = ENV in MODES[mode]
        for body in (plain, streamed):
            assert body["status"] == "answered"
            assert [part["question"] for part in body["subanswers"]] == [
                "P波是什么",
                "QRS波群是什么",
            ]
            assert [part["trace"]["target_entities"] for part in body["subanswers"]] == [
                ["PW"],
                ["QRS"],
            ]
            for index, part in enumerate(body["subanswers"], 1):
                assert part["claims"]
                assert {claim["subquestion_id"] for claim in part["claims"]} == {index}
            names = [node["name"] for node in body["trace"]["nodes"]]
            assert names[0] == "screen" and names[1] == "plan"
            if parallel:
                assert names == ["screen", "plan", "batch"]
                assert body["trace"]["parallel_stages"] == [[1, 2]]
            else:
                assert "batch" not in names
                assert "parallel_stages" not in body["trace"]
            assert body["claims"] == [
                claim for part in body["subanswers"] for claim in part["claims"]
            ]
            if "HEARTQA_MODEL_LEDGER" in MODES[mode]:
                snapshot = body["trace"]["model_budget"]
                assert reconcile(snapshot) == snapshot["counts"]
            if "HEARTQA_PLAN_CONTRACT" in MODES[mode]:
                assert "plan_contract" in body["trace"]
                assert "subquestion_review" in body["trace"]
                assert all(
                    "qualification_shadow" in part["trace"]
                    for part in body["subanswers"]
                )
            else:
                assert "plan_contract" not in body["trace"]
                assert "subquestion_review" not in body["trace"]
        assert _trace_shape(plain) == _trace_shape(streamed)
        assert _gateway_attempts() == 0
    assert len(set(json.dumps(shape, ensure_ascii=False, sort_keys=True) for shape in shapes.values())) == 1


@pytest.mark.parametrize("streaming", [False, True], ids=["plain", "stream"])
def test_finite_max_attempts_keeps_serial_answer_order(client, monkeypatch, streaming):
    def ask():
        if streaming:
            return _ask_stream(client, probe_question, limit=3)[0]
        return _ask(client, probe_question, limit=3)

    monkeypatch.setenv("HEARTQA_MODEL_LEDGER", "1")
    monkeypatch.setenv("HEARTQA_MODEL_MAX_ATTEMPTS", "3")
    calls = []
    lock = threading.Lock()

    def handler(request):
        with lock:
            calls.append(request)
        return httpx.Response(200, json={"answer": "ok"})

    def fake(current, recall, *, reviewer, compound=False):
        text = current.question
        limit = current.limit
        try:
            gateway.post(
                "qwen",
                URL,
                client=_client(handler),
                json={
                    "model": "synthetic",
                    "messages": [{"role": "user", "content": text}],
                    "documents": [str(limit)],
                },
            )
        except ModelCallStopped:
            return _result(status="insufficient")
        if "T波" in text:
            if limit < 2:
                return _result(status="insufficient")
            claims = [
                {"text": f"comparison-{limit}-{i}", "citations": [f"comparison-{limit}-{i}"]}
                for i in ("a", "b")
            ]
        else:
            claims = [{"text": "P", "citations": ["p.shared"]}]
        return _result(claims=claims)

    monkeypatch.setattr(qa, "_answer_one", fake)
    monkeypatch.setattr(qa, "assemble", _shallow_assemble)
    probe_question = "P波是什么？QRS波群是什么？T波是什么？"

    # Serial needs 3 attempts -> all 3 subquestions answered within cap=3.
    monkeypatch.delenv(ENV, raising=False)
    calls.clear()
    serial = ask()
    assert serial["status"] == "answered"
    assert len(calls) == 3
    serial_snap = serial["trace"]["model_budget"]
    assert serial_snap["counts"]["attempts"] == 3
    assert serial_snap["stop_counts"] == {}
    assert reconcile(serial_snap) == serial_snap["counts"]

    monkeypatch.setenv(ENV, "1")
    calls.clear()
    parallel = ask()
    assert _shape(parallel) == _shape(serial)
    assert "parallel_stages" not in parallel["trace"]
    assert len(calls) == 3
    parallel_snap = parallel["trace"]["model_budget"]
    assert parallel_snap["counts"]["attempts"] == 3
    assert parallel_snap["stop_counts"] == {}
    assert parallel_snap["remaining_attempts"] == 0
    assert parallel_snap["reserved_attempts"] == 0
    assert reconcile(parallel_snap) == parallel_snap["counts"]


def test_timeout_drains_started_workers_before_return_and_blocks_late_send():
    transport = gateway.Gateway(2)
    finished = threading.Event()
    sent = []
    rendezvous = threading.Barrier(2, timeout=3)

    def worker(index):
        rendezvous.wait()
        assert gateway.stage_cancel.get().wait(3)
        try:
            with transport.attempt("jev"):
                sent.append(index)
        finally:
            finished.set()

    with pytest.raises(sx.StageTimeout):
        sx.run_parallel([0, 1], worker, timeout=0.3)
    assert finished.is_set()
    assert not sent
    assert transport.stats["jev"]["attempts"] == 0


def test_parallel_failure_drains_sibling_and_preserves_original_error():
    ready = threading.Barrier(2, timeout=3)
    drained = threading.Event()

    def worker(index):
        ready.wait()
        if index == 0:
            raise ValueError("failed subquestion")
        assert gateway.stage_cancel.get().wait(3)
        drained.set()

    with pytest.raises(ValueError, match="failed subquestion"):
        sx.run_parallel([0, 1], worker)
    assert drained.is_set()
    assert gateway.stage_cancel.get() is None

def test_stage_units_still_treats_reference_words_as_dependent():
    assert sx.stage_units(
        ["P波是什么？", "它和QRS波群有什么区别？", "上述波形的临床意义是什么？"],
        {},
    ) == [[0], [1], [2]]
    assert sx.stage_units(["P波是什么？", "QRS波群是什么？"], {}) == [[0, 1]]


def test_stage_timeout_setting_semantics(monkeypatch):
    monkeypatch.delenv(sx.STAGE_TIMEOUT_ENV, raising=False)
    assert sx.stage_timeout() is None
    for raw, expected in (
        ("", None),
        ("  ", None),
        ("0", None),
        ("0.0", None),
        ("0.25", 0.25),
        (" 2 ", 2.0),
    ):
        monkeypatch.setenv(sx.STAGE_TIMEOUT_ENV, raw)
        assert sx.stage_timeout() == expected
    for raw in ("-1", "nan", "inf", "abc"):
        monkeypatch.setenv(sx.STAGE_TIMEOUT_ENV, raw)
        with pytest.raises(ValueError, match=sx.STAGE_TIMEOUT_ENV):
            sx.stage_timeout()


def test_timeout_cancellation_before_send_records_stage_cancelled_reason():
    ledger = Ledger(max_attempts=5, question="cancel-reason")
    sends = []
    reasons = []
    lock = threading.Lock()

    def handler(request):
        with lock:
            sends.append(request)
        return httpx.Response(200, json={"answer": "ok"})

    def worker(index):
        with ledger_scope(ledger):
            signal = gateway.stage_cancel.get()
            assert signal is not None and signal.wait(3)
            try:
                gateway.post(
                    "qwen",
                    URL,
                    client=_client(handler),
                    json={
                        "model": "synthetic",
                        "messages": [{"role": "user", "content": f"q{index}"}],
                    },
                )
            except CancelledError:
                with lock:
                    reasons.append("cancelled")
        return index

    with ledger_scope(ledger):
        with pytest.raises(sx.StageTimeout):
            sx.run_parallel([0, 1], worker, max_workers=2, timeout=0.05)
    assert sorted(reasons) == ["cancelled", "cancelled"]
    assert sends == []
    snapshot = ledger.snapshot()
    assert snapshot["counts"] == dict.fromkeys(model_budget.ACCOUNTS, 0)
    assert snapshot["stop_counts"] == {"stage_cancelled": 2}
    assert snapshot["reserved_attempts"] == 0
    assert reconcile(snapshot) == snapshot["counts"]


def test_cancel_after_attempt_started_never_sends_or_charges_an_attempt(monkeypatch):
    transport = gateway.Gateway(2)
    monkeypatch.setattr(gateway, "transport", transport)
    ledger = Ledger(max_attempts=5, question="race")
    sent = []
    signals = []
    original = Ledger.attempt_started

    def handler(request):
        sent.append(request)
        return httpx.Response(200, json={"answer": "ok"})

    def patched(self, admission):
        signal = gateway.stage_cancel.get()
        signals.append(signal is not None)
        if signal is not None and not signal.is_set():
            signal.set()
        time.sleep(0.2)
        return original(self, admission)

    def worker(index):
        gateway.post(
            "qwen",
            URL,
            client=_client(handler),
            json={
                "model": "synthetic",
                "messages": [{"role": "user", "content": "same"}],
            },
        )
        return index

    monkeypatch.setattr(Ledger, "attempt_started", patched)
    with ledger_scope(ledger):
        with pytest.raises(sx.StageTimeout):
            sx.run_parallel([0], worker, timeout=0.05)
    assert signals == [True]
    assert sent == []
    snapshot = ledger.snapshot()
    assert snapshot["counts"] == dict.fromkeys(model_budget.ACCOUNTS, 0)
    assert snapshot["stop_counts"] == {"stage_cancelled": 1}
    assert snapshot["reserved_attempts"] == 0
    assert reconcile(snapshot) == snapshot["counts"]


def test_stream_cancel_after_attempt_started_never_opens_the_stream(monkeypatch):
    ledger = Ledger(max_attempts=5, question="stream-race")
    streams = []
    original = Ledger.attempt_started

    @contextmanager
    def stream_source(method, url, **options):
        streams.append(url)
        yield httpx.Response(
            200, content=b"", request=httpx.Request("POST", url)
        )

    def patched(self, admission):
        signal = gateway.stage_cancel.get()
        if signal is not None and not signal.is_set():
            signal.set()
        time.sleep(0.2)
        return original(self, admission)

    def worker(index):
        list(
            gateway.stream(
                "lingshu",
                URL,
                lambda response, usage: iter(()),
                json={"model": "synthetic"},
            )
        )
        return index

    monkeypatch.setattr(gateway.httpx, "stream", stream_source)
    monkeypatch.setattr(Ledger, "attempt_started", patched)
    with ledger_scope(ledger):
        with pytest.raises(sx.StageTimeout):
            sx.run_parallel([0], worker, timeout=0.05)
    assert streams == []
    snapshot = ledger.snapshot()
    assert snapshot["counts"] == dict.fromkeys(model_budget.ACCOUNTS, 0)
    assert snapshot["stop_counts"] == {"stage_cancelled": 1}
    assert snapshot["reserved_attempts"] == 0
    assert reconcile(snapshot) == snapshot["counts"]

def test_serial_and_parallel_share_the_settle_result_seam(client, monkeypatch):
    calls = []
    original = sx.settle_result

    def spy(*args, **kwargs):
        calls.append(kwargs.get("merge", True))
        return original(*args, **kwargs)

    monkeypatch.setattr(sx, "settle_result", spy)
    question = "P波是什么？QRS波群是什么？"
    monkeypatch.delenv(ENV, raising=False)
    serial = _ask(client, question)
    assert calls == [True, True]
    assert [part["id"] for part in serial["subanswers"]] == [1, 2]

    calls.clear()
    monkeypatch.setenv(ENV, "1")
    parallel = _ask(client, question)
    assert calls == [True, True]
    assert _shape(parallel) == _shape(serial)
    assert "batch" in [node["name"] for node in parallel["trace"]["nodes"]]

    calls.clear()
    monkeypatch.delenv(ENV, raising=False)
    single = _ask(client, "P波是什么？")
    assert calls == [False]
    assert "subanswers" not in single


@pytest.mark.parametrize("streaming", [False, True], ids=["plain", "stream"])
def test_production_stage_timeout_returns_504_and_drains(
    client, monkeypatch, streaming
):
    monkeypatch.setenv(ENV, "1")
    monkeypatch.setenv("HEARTQA_SUBQUESTION_STAGE_TIMEOUT", "0.05")
    active = [0]
    peak = [0]
    finished = threading.Event()
    lock = threading.Lock()

    def fake(current, recall, *, reviewer, compound=False):
        with lock:
            active[0] += 1
            peak[0] = max(peak[0], active[0])
        try:
            if "P波" in current.question:
                time.sleep(0.3)
            return _result(claims=[{"text": "c", "citations": ["p.shared"]}])
        finally:
            with lock:
                active[0] -= 1
            finished.set()

    monkeypatch.setattr(qa, "_answer_one", fake)
    question = "P波是什么？QRS波群是什么？"
    if streaming:
        response = client.post(
            "/api/qa/stream", json={"question": question, "mode": "rag"}
        )
        assert response.status_code == 200
        events = [
            json.loads(line[6:])
            for line in response.text.splitlines()
            if line.startswith("data: ")
        ]
        assert events[0] == {"type": "stage", "stage": "retrieval"}
        error = events[-1]
        assert error["type"] == "error"
        assert error["status"] == 504
        assert "超时" in error["detail"]
    else:
        response = client.post(
            "/api/qa", json={"question": question, "mode": "rag"}
        )
        assert response.status_code == 504
        assert "超时" in response.json()["detail"]
    assert peak[0] >= 2
    assert active[0] == 0
    assert finished.is_set()
    assert not [
        thread
        for thread in threading.enumerate()
        if thread.name.startswith("heartqa-subquestion")
    ]
