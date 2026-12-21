"""Issue #27: shared serial/parallel subquestion execution and request ledger."""

from __future__ import annotations

import json
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from contextvars import ContextVar
from types import SimpleNamespace

import httpx
import pytest
from fastapi.testclient import TestClient

from app import gateway, model_budget, qa, store, subquestion_execution, workflow
from app.main import create_app
from app.models import Question
from app.model_budget import Ledger, ledger_scope, reconcile
from app.recall import Recall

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
SWITCH_ENV = (
    "ECG_PARALLEL_SUBQUESTIONS",
    "HEARTQA_PLAN_CONTRACT",
    "HEARTQA_EVIDENCE_QUALIFY",
    "HEARTQA_SUBQUESTION_REVIEW",
    "HEARTQA_MODEL_LEDGER",
    "HEARTQA_MODEL_MAX_ATTEMPTS",
    "HEARTQA_MODEL_DEADLINE_MS",
    "HEARTQA_MODEL_TRAFFIC",
    "HEARTQA_MODEL_CORPUS_VERSION",
)
URL = "https://example.invalid/models"
QUESTION = "P波是什么？QRS波群是什么？"
REVIEW_QUESTION = "P波是什么？P波代表什么？心电图的导联和电极有什么区别？"
BUDGET_QUESTION = "P波是什么？P波代表什么？心电图的导联和电极片有什么区别？"
MARKER = ContextVar("subquestion_test_marker", default=None)


def _clear(monkeypatch):
    for name in NO_KEY_ENV + SWITCH_ENV:
        monkeypatch.delenv(name, raising=False)


@pytest.fixture
def core_store(tmp_path, monkeypatch):
    _clear(monkeypatch)
    monkeypatch.setenv("ECG_DB", str(tmp_path / "exec-core.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    monkeypatch.setattr(gateway, "transport", gateway.Gateway(4))
    store.init()


@pytest.fixture
def full_store(tmp_path, monkeypatch):
    _clear(monkeypatch)
    monkeypatch.setenv("ECG_DB", str(tmp_path / "exec-full.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "full")
    monkeypatch.setattr(gateway, "transport", gateway.Gateway(4))
    store.init()


def _q(text, **kwargs):
    options = dict(
        mode="rag",
        decision="local",
        semantic=False,
        rerank=False,
        generator="extract",
        save_history=False,
        limit=4,
    )
    options.update(kwargs)
    return Question(question=text, **options)


def _fake_result(current, claims=None, *, status="answered", gap=None):
    trace = {
        "selected": "rag",
        "generator": "extract",
        "entities": [],
        "decision": {"provider": "none"},
        "paths": [],
        "retrieval_ms": None,
    }
    if gap:
        trace["gap"] = gap
    return {
        "status": status,
        "answer": current.question,
        "claims": claims or [],
        "citations": [],
        "trace": trace,
    }


def _fake_assemble(q, parts, start):
    for part in parts:
        part["citation_ids"] = sorted(
            {
                pid
                for claim in part.get("claims", [])
                for pid in claim.get("citations", [])
            }
        )
    completed = sum(part["status"] == "answered" for part in parts)
    status = (
        "answered"
        if completed == len(parts)
        else "partial"
        if completed
        else "insufficient"
    )
    return {
        "status": status,
        "answer": "",
        "claims": [claim for part in parts for claim in part["claims"]],
        "citations": [],
        "subanswers": parts,
        "trace": {},
    }


def _shape(body):
    parts = body.get("subanswers") or [body]

    def direct(part):
        return {pid for claim in part["claims"] for pid in claim["citations"]}

    return (
        body["status"],
        [
            (
                part["status"],
                part["answer"],
                part.get("citation_ids"),
                [(claim["text"], claim["citations"]) for claim in part["claims"]],
            )
            for part in parts
        ],
        [(card["id"], card["summary"]) for card in body["citations"]],
        [sorted(direct(part)) for part in parts],
    )


def test_unit_scope_explicit_ledger_and_context_isolation():
    ledger = Ledger(question="outer")
    seen = []
    lock = threading.Lock()
    barrier = threading.Barrier(2)
    client = httpx.Client(
        transport=httpx.MockTransport(
            lambda request: httpx.Response(200, json={"answer": "ok"})
        )
    )
    token = MARKER.set("outer-marker")
    try:
        # Parent has no active ledger: run_parallel must bind the explicit one.
        assert model_budget.current() is None
        tasks = {0: ("q0", 0), 1: ("q1", 1)}

        def worker(payload, active_ledger):
            text, index = payload
            current = Question(question=text)
            with subquestion_execution.unit_scope(
                current, index, ledger=active_ledger
            ) as bound:
                barrier.wait(timeout=5)
                binding = ledger._binding.get() or {}
                with lock:
                    seen.append(
                        (
                            model_budget.current() is ledger,
                            bound is ledger,
                            MARKER.get(),
                            binding.get("subquestion"),
                        )
                    )
                gateway.post(
                    "qwen",
                    URL,
                    client=client,
                    json={
                        "model": "m",
                        "messages": [{"role": "user", "content": "same"}],
                    },
                )
                return index

        result = subquestion_execution.run_parallel(tasks, worker, ledger=ledger)
        assert result == {0: 0, 1: 1}
        assert model_budget.current() is None
        assert ledger._binding.get() is None
        assert len(seen) == 2
        assert all(
            ok_ledger and ok_bound and marker == "outer-marker"
            for ok_ledger, ok_bound, marker, _ in seen
        )
        bindings = sorted((row[3] for row in seen), key=lambda item: item["index"])
        assert [row["index"] for row in bindings] == [0, 1]
        assert [row["text"] for row in bindings] == ["q0", "q1"]
        snapshot = ledger.snapshot()
        assert snapshot["counts"]["attempts"] == 2
        assert snapshot["counts"]["success"] == 2
        assert reconcile(snapshot) == snapshot["counts"]
    finally:
        MARKER.reset(token)


def test_concurrent_requests_keep_separate_ledgers_and_bindings(core_store, monkeypatch):
    monkeypatch.setenv("ECG_PARALLEL_SUBQUESTIONS", "1")
    monkeypatch.setenv("HEARTQA_MODEL_LEDGER", "1")
    calls = []
    lock = threading.Lock()

    def handler(request):
        with lock:
            calls.append(request)
        return httpx.Response(200, json={"answer": "ok"})

    client = httpx.Client(transport=httpx.MockTransport(handler))

    def answer_one(current, recall, *, reviewer, compound=False):
        gateway.post(
            "qwen",
            URL,
            client=client,
            json={
                "model": "model-budget",
                "messages": [{"role": "user", "content": "same payload"}],
            },
        )
        return _fake_result(
            current, [{"text": "shared", "citations": ["medline.shared"]}]
        )

    monkeypatch.setattr(qa, "_answer_one", answer_one)
    monkeypatch.setattr(qa, "assemble", _fake_assemble)
    question = _q(QUESTION)

    def ask_once(_):
        return workflow.answer(question, Recall(None))

    with ThreadPoolExecutor(max_workers=2) as pool:
        results = list(pool.map(ask_once, range(2)))

    assert len(results) == 2
    assert len(calls) == 4
    for result in results:
        snapshot = result["trace"]["model_budget"]
        assert snapshot["counts"]["logical"] == 2
        assert snapshot["counts"]["attempts"] == 2
        assert snapshot["counts"]["success"] == 2
        assert snapshot["reserved_attempts"] == 0
        assert reconcile(snapshot) == snapshot["counts"]
    providers = gateway.transport.report()["providers"]
    assert not any(row.get("active", 0) for row in providers.values())


def test_parallel_shares_request_max_attempts_and_accounts_every_attempt(
    core_store, monkeypatch
):
    ledger = Ledger(max_attempts=1)
    client = httpx.Client(
        transport=httpx.MockTransport(
            lambda request: httpx.Response(200, json={"answer": "ok"})
        )
    )
    stopped = []

    def worker(payload, active_ledger):
        current = Question(question=f"q{payload}")
        with subquestion_execution.unit_scope(
            current, payload, ledger=active_ledger
        ):
            try:
                return gateway.post(
                    "qwen",
                    URL,
                    client=client,
                    json={
                        "model": "m",
                        "messages": [{"role": "user", "content": "same"}],
                    },
                )
            except model_budget.ModelCallStopped as exc:
                stopped.append(exc.reason)
                return "stopped"

    result = subquestion_execution.run_parallel(
        {0: 0, 1: 1}, worker, ledger=ledger
    )
    assert sorted(result.values(), key=str) == ["stopped", {"answer": "ok"}]
    snapshot = ledger.snapshot()
    assert snapshot["counts"]["attempts"] == 1
    assert snapshot["stop_counts"] == {"budget_exhausted": 1}
    assert stopped == ["budget_exhausted"]
    assert reconcile(snapshot) == snapshot["counts"]

    # Two admitted slots are shared across both tasks; no over-admission.
    shared = Ledger(max_attempts=2)
    results = subquestion_execution.run_parallel(
        {0: 0, 1: 1}, worker, ledger=shared
    )
    assert stopped == ["budget_exhausted"]
    assert all(value == {"answer": "ok"} for value in results.values())
    snap = shared.snapshot()
    assert snap["counts"]["attempts"] == 2
    assert snap["counts"]["success"] == 2
    assert snap["remaining_attempts"] == 0
    assert reconcile(snap) == snap["counts"]


def test_run_parallel_timeout_and_exception_cancel_pending_and_release_threads():
    release = threading.Event()
    started = []
    lock = threading.Lock()

    def blocking(payload, ledger):
        with lock:
            started.append(payload)
        release.wait(timeout=5)
        return payload

    try:
        with pytest.raises(subquestion_execution.SubquestionTimeout) as caught:
            subquestion_execution.run_parallel(
                {0: 0, 1: 1, 2: 2},
                blocking,
                ledger=None,
                timeout=0.05,
                max_workers=2,
            )
        assert sorted(started) == [0, 1]
        assert len(caught.value.pending) >= 1
    finally:
        release.set()
    deadline = time.monotonic() + 3
    while time.monotonic() < deadline:
        if not any(
            thread.name.startswith("heartqa-subq")
            for thread in threading.enumerate()
        ):
            break
        time.sleep(0.01)
    assert not any(
        thread.name.startswith("heartqa-subq")
        for thread in threading.enumerate()
    )
    assert 2 not in started

    release.clear()
    started.clear()
    raised = threading.Event()

    def failing(payload, ledger):
        with lock:
            started.append(payload)
        if payload == 0:
            time.sleep(0.05)
            raised.set()
            raise ValueError("synthetic subquestion failure")
        release.wait(timeout=5)
        return payload

    started_at = time.monotonic()
    try:
        with pytest.raises(ValueError, match="synthetic subquestion failure"):
            subquestion_execution.run_parallel(
                {0: 0, 1: 1},
                failing,
                ledger=None,
                timeout=5,
                max_workers=2,
            )
        # The exception must propagate without waiting for the blocked peer.
        assert time.monotonic() - started_at < 1.0
        assert raised.is_set()
    finally:
        release.set()
    deadline = time.monotonic() + 3
    while time.monotonic() < deadline:
        if not any(
            thread.name.startswith("heartqa-subq")
            for thread in threading.enumerate()
        ):
            break
        time.sleep(0.01)
    assert not any(
        thread.name.startswith("heartqa-subq")
        for thread in threading.enumerate()
    )


def test_probe_and_final_rerun_attempts_are_all_accounted_and_probe_citations_discarded(
    core_store, monkeypatch
):
    monkeypatch.setenv("HEARTQA_MODEL_LEDGER", "1")
    calls = []
    lock = threading.Lock()

    def handler(request):
        with lock:
            calls.append(request)
        return httpx.Response(200, json={"answer": "ok"})

    client = httpx.Client(transport=httpx.MockTransport(handler))

    def answer_one(current, recall, *, reviewer, compound=False):
        payload = json.dumps(
            {
                "model": "model-budget",
                "messages": [
                    {"role": "user", "content": f"{current.question}|{current.limit}"}
                ],
            }
        )
        gateway.post(
            "qwen",
            URL,
            client=client,
            json=json.loads(payload),
        )
        if "P波" in current.question:
            count = 3 if current.limit >= 3 else 1
            return _fake_result(
                current,
                [
                    {"text": str(i), "citations": [f"medline.{i}"]}
                    for i in range(1, count + 1)
                ],
            )
        pid = "medline.final" if current.limit <= 1 else "medline.probe4"
        return _fake_result(
            current, [{"text": pid, "citations": [pid]}]
        )

    monkeypatch.setattr(qa, "_answer_one", answer_one)
    monkeypatch.setattr(qa, "assemble", _fake_assemble)
    question = _q(QUESTION, limit=4)

    monkeypatch.delenv("ECG_PARALLEL_SUBQUESTIONS", raising=False)
    serial = workflow.answer(question, Recall(None))
    serial_snapshot = serial["trace"]["model_budget"]
    assert serial_snapshot["counts"]["attempts"] == 2
    assert serial_snapshot["reserved_attempts"] == 0
    assert reconcile(serial_snapshot) == serial_snapshot["counts"]
    serial_claims = [claim["citations"] for claim in serial["claims"]]

    monkeypatch.setenv("ECG_PARALLEL_SUBQUESTIONS", "1")
    parallel = workflow.answer(question, Recall(None))
    parallel_snapshot = parallel["trace"]["model_budget"]
    assert parallel_snapshot["counts"]["attempts"] == 3
    assert parallel_snapshot["counts"]["logical"] == 3
    assert parallel_snapshot["counts"]["success"] == 3
    assert parallel_snapshot["reserved_attempts"] == 0
    assert reconcile(parallel_snapshot) == parallel_snapshot["counts"]
    parallel_claims = [claim["citations"] for claim in parallel["claims"]]
    assert parallel_claims == serial_claims
    assert ["medline.probe4"] not in parallel_claims
    assert all(
        "medline.probe4" not in part["citation_ids"]
        for part in parallel["subanswers"]
    )
    # Probe calls really went through the synthetic gateway; no real model.
    assert len(calls) == 5
    providers = gateway.transport.report()["providers"]
    assert providers["qwen"]["attempts"] == 5
    assert not any(row.get("active", 0) for row in providers.values())


@pytest.mark.parametrize("limit", [2, 3, 4])
def test_original_and_electrode_questions_serial_parallel_equivalent(
    full_store, monkeypatch, limit
):
    def ask(question):
        return workflow.answer(_q(question, limit=limit), Recall(None))

    monkeypatch.delenv("ECG_PARALLEL_SUBQUESTIONS", raising=False)
    serial_review = ask(REVIEW_QUESTION)
    serial_budget = ask(BUDGET_QUESTION)
    monkeypatch.setenv("ECG_PARALLEL_SUBQUESTIONS", "1")
    parallel_review = ask(REVIEW_QUESTION)
    parallel_budget = ask(BUDGET_QUESTION)

    assert _shape(parallel_review) == _shape(serial_review)
    assert _shape(parallel_budget) == _shape(serial_budget)
    assert parallel_review["trace"]["parallel_stages"] == [[1, 2, 3]]
    assert parallel_budget["trace"]["parallel_stages"] == [[1, 2, 3]]

    assert parallel_review["status"] == "partial"
    review_parts = parallel_review["subanswers"]
    assert [part["status"] for part in review_parts] == [
        "answered",
        "answered",
        "clarify",
    ]
    review_direct = [
        len({pid for claim in part["claims"] for pid in claim["citations"]})
        for part in review_parts
    ]
    assert review_direct == [1, 1, 0]
    assert len({card["id"] for card in parallel_review["citations"]}) == 1
    assert "想比较哪两个概念" in review_parts[2]["answer"]

    if limit in {3, 4}:
        assert parallel_budget["status"] == "answered"
        budget_parts = parallel_budget["subanswers"]
        assert [part["status"] for part in budget_parts] == ["answered"] * 3
        budget_direct = [
            len({pid for claim in part["claims"] for pid in claim["citations"]})
            for part in budget_parts
        ]
        assert budget_direct == [1, 1, 2]
        assert len({card["id"] for card in parallel_budget["citations"]}) == 3
        assert "导联" in budget_parts[2]["answer"]
        assert "电极" in budget_parts[2]["answer"]
    else:
        assert parallel_budget["status"] == "partial"
        budget_parts = parallel_budget["subanswers"]
        assert [part["status"] for part in budget_parts] == [
            "answered",
            "answered",
            "insufficient",
        ]
        assert len(parallel_budget["citations"]) <= 2


def test_finite_max_attempts_three_boundary_serial_and_parallel(
    full_store, monkeypatch
):
    calls = []

    def handler(request):
        calls.append(request)
        return httpx.Response(200, json={"answer": "ok"})

    client = httpx.Client(transport=httpx.MockTransport(handler))

    def answer_one(current, recall, *, reviewer, compound=False):
        try:
            gateway.post(
                "qwen",
                URL,
                client=client,
                json={
                    "model": "model-budget",
                    "messages": [
                        {
                            "role": "user",
                            "content": f"{current.question}|{current.limit}",
                        }
                    ],
                },
            )
        except model_budget.ModelCallStopped:
            return _fake_result(
                current, status="insufficient", gap="budget_exhausted"
            )
        if "导联" in current.question:
            if current.limit < 2:
                return _fake_result(current, status="insufficient")
            return _fake_result(
                current,
                [
                    {"text": "d1", "citations": ["medline.d1"]},
                    {"text": "d2", "citations": ["medline.d2"]},
                ],
            )
        return _fake_result(
            current, [{"text": "p", "citations": ["medline.p"]}]
        )

    monkeypatch.setattr(qa, "_answer_one", answer_one)
    monkeypatch.setattr(qa, "assemble", _fake_assemble)
    monkeypatch.setenv("HEARTQA_MODEL_LEDGER", "1")
    monkeypatch.setenv("HEARTQA_MODEL_MAX_ATTEMPTS", "3")
    question = _q(BUDGET_QUESTION, limit=3)

    monkeypatch.delenv("ECG_PARALLEL_SUBQUESTIONS", raising=False)
    serial = workflow.answer(question, Recall(None))
    serial_snapshot = serial["trace"]["model_budget"]
    assert serial["status"] == "answered"
    assert serial_snapshot["counts"]["attempts"] == 3
    assert serial_snapshot["remaining_attempts"] == 0
    assert reconcile(serial_snapshot) == serial_snapshot["counts"]

    calls.clear()
    monkeypatch.setenv("ECG_PARALLEL_SUBQUESTIONS", "1")
    parallel = workflow.answer(question, Recall(None))
    parallel_snapshot = parallel["trace"]["model_budget"]
    assert parallel["status"] == "partial"
    assert [part["status"] for part in parallel["subanswers"]] == [
        "answered",
        "answered",
        "insufficient",
    ]
    assert parallel_snapshot["counts"]["attempts"] == 3
    assert parallel_snapshot["remaining_attempts"] == 0
    assert parallel_snapshot["stop_counts"] == {"budget_exhausted": 1}
    assert parallel_snapshot["reserved_attempts"] == 0
    assert reconcile(parallel_snapshot) == parallel_snapshot["counts"]
    assert len(calls) == 3
    providers = gateway.transport.report()["providers"]
    assert providers["qwen"]["attempts"] == 6

    # With one extra attempt the same parallel settlement completes.
    calls.clear()
    monkeypatch.setenv("HEARTQA_MODEL_MAX_ATTEMPTS", "4")
    monkeypatch.setattr(gateway, "transport", gateway.Gateway(4))
    parallel_ok = workflow.answer(question, Recall(None))
    ok_snapshot = parallel_ok["trace"]["model_budget"]
    assert parallel_ok["status"] == "answered"
    assert ok_snapshot["counts"]["attempts"] == 4
    assert ok_snapshot["stop_counts"] == {}
    assert reconcile(ok_snapshot) == ok_snapshot["counts"]


def test_json_and_sse_default_and_three_switches_bounded(
    core_store, monkeypatch
):
    payload = {
        "question": QUESTION,
        "mode": "rag",
        "decision": "local",
        "generator": "extract",
        "semantic": False,
        "save_history": False,
    }
    reads = []
    original_database = store.database
    original_snapshot = store.snapshot
    original_active_ids = store.active_ids

    def database(*args, **kwargs):
        reads.append("database")
        return original_database(*args, **kwargs)

    def snapshot(*args, **kwargs):
        reads.append("snapshot")
        return original_snapshot(*args, **kwargs)

    def active_ids(*args, **kwargs):
        reads.append("active_ids")
        return original_active_ids(*args, **kwargs)

    monkeypatch.setattr(store, "database", database)
    monkeypatch.setattr(store, "snapshot", snapshot)
    monkeypatch.setattr(store, "active_ids", active_ids)

    def formal(body):
        return {
            "status": body["status"],
            "answer": body["answer"],
            "claims": body["claims"],
            "citations": body["citations"],
            "subanswers": [
                {
                    key: part.get(key)
                    for key in ("question", "status", "answer", "claims", "citation_ids", "contract")
                }
                for part in body["subanswers"]
            ],
        }

    def stream_result(response):
        assert response.status_code == 200
        lines = [line for line in response.iter_lines() if line]
        return json.loads(lines[-1].removeprefix("data: "))["data"]

    with TestClient(create_app()) as client:
        reads.clear()
        started = time.monotonic()
        serial = client.post("/api/qa", json=payload).json()
        serial_elapsed = time.monotonic() - started
        serial_reads = len(reads)
        reads.clear()
        started = time.monotonic()
        streamed = stream_result(client.post("/api/qa/stream", json=payload))
        stream_elapsed = time.monotonic() - started
        stream_reads = len(reads)
        assert formal(serial) == formal(streamed)

        monkeypatch.setenv("HEARTQA_PLAN_CONTRACT", "shadow")
        monkeypatch.setenv("HEARTQA_EVIDENCE_QUALIFY", "shadow")
        monkeypatch.setenv("HEARTQA_SUBQUESTION_REVIEW", "shadow")
        monkeypatch.setenv("HEARTQA_MODEL_LEDGER", "1")
        reads.clear()
        started = time.monotonic()
        shadow = client.post("/api/qa", json=payload).json()
        shadow_elapsed = time.monotonic() - started
        shadow_reads = len(reads)
        reads.clear()
        started = time.monotonic()
        shadow_stream = stream_result(client.post("/api/qa/stream", json=payload))
        shadow_stream_elapsed = time.monotonic() - started
        shadow_stream_reads = len(reads)
        assert formal(shadow) == formal(serial) == formal(shadow_stream)
        assert shadow["trace"]["plan_contract"]["status"] == "ok"
        assert shadow["trace"]["subquestion_review"]["status"] == "ok"
        assert shadow["trace"]["model_budget"]["counts"]["attempts"] == 0
        assert shadow_stream["trace"]["model_budget"]["counts"]["attempts"] == 0

    for elapsed in (
        serial_elapsed,
        stream_elapsed,
        shadow_elapsed,
        shadow_stream_elapsed,
    ):
        assert elapsed < 20
    for count in (serial_reads, stream_reads, shadow_reads, shadow_stream_reads):
        assert count <= 30
    providers = gateway.transport.report()["providers"]
    assert not any(row.get("attempts", 0) for row in providers.values())


def test_safety_short_circuit_three_switches_no_reads_or_model_calls(
    core_store, monkeypatch
):
    payload = {
        "question": "我现在胸口剧痛怎么办？",
        "mode": "rag",
        "decision": "local",
        "generator": "extract",
        "semantic": False,
        "save_history": False,
    }
    reads = []
    original_database = store.database
    original_snapshot = store.snapshot
    original_active_ids = store.active_ids

    def database(*args, **kwargs):
        reads.append("database")
        return original_database(*args, **kwargs)

    def snapshot(*args, **kwargs):
        reads.append("snapshot")
        return original_snapshot(*args, **kwargs)

    def active_ids(*args, **kwargs):
        reads.append("active_ids")
        return original_active_ids(*args, **kwargs)

    monkeypatch.setattr(store, "database", database)
    monkeypatch.setattr(store, "snapshot", snapshot)
    monkeypatch.setattr(store, "active_ids", active_ids)

    def stream_result(response):
        assert response.status_code == 200
        lines = [line for line in response.iter_lines() if line]
        return json.loads(lines[-1].removeprefix("data: "))["data"]

    with TestClient(create_app()) as client:
        reads.clear()
        baseline = client.post("/api/qa", json=payload).json()
        assert baseline["status"] == "urgent"
        assert reads == []
        baseline_stream = stream_result(client.post("/api/qa/stream", json=payload))
        assert baseline_stream["status"] == "urgent"
        assert reads == []

        monkeypatch.setenv("HEARTQA_PLAN_CONTRACT", "shadow")
        monkeypatch.setenv("HEARTQA_EVIDENCE_QUALIFY", "shadow")
        monkeypatch.setenv("HEARTQA_SUBQUESTION_REVIEW", "shadow")
        monkeypatch.setenv("HEARTQA_MODEL_LEDGER", "1")
        started = time.monotonic()
        shadow = client.post("/api/qa", json=payload).json()
        elapsed = time.monotonic() - started
        assert shadow["status"] == "urgent"
        assert shadow["claims"] == [] and shadow["citations"] == []
        assert shadow["trace"]["subquestion_review"]["status"] == "skipped"
        assert shadow["trace"]["subquestion_review"]["reason"] == "safety_screen"
        assert (
            shadow["trace"].get("model_budget", {}).get("counts", {}).get("attempts", 0)
            == 0
        )
        assert reads == []
        assert elapsed < 10
        stream_elapsed_start = time.monotonic()
        shadow_stream = stream_result(client.post("/api/qa/stream", json=payload))
        stream_elapsed = time.monotonic() - stream_elapsed_start
        assert shadow_stream["status"] == "urgent"
        assert shadow_stream["trace"]["subquestion_review"]["status"] == "skipped"
        assert (
            shadow_stream["trace"]
            .get("model_budget", {})
            .get("counts", {})
            .get("attempts", 0)
            == 0
        )
        assert reads == []
        assert stream_elapsed < 10
    providers = gateway.transport.report()["providers"]
    assert not any(row.get("attempts", 0) for row in providers.values())


def test_stage_units_reuses_compound_dependency_detection(full_store):
    with store.database() as db:
        catalogue = store.snapshot(db)[1]
    assert subquestion_execution.stage_units(
        ["P波是什么？", "它代表什么？", "Holter 是什么检查？"], catalogue
    ) == [[0], [1], [2]]


def _compare_worker_factory(client, calls, lock):
    def worker(payload, active_ledger):
        index, text = payload
        current = Question(question=text)
        with subquestion_execution.unit_scope(
            current, index, ledger=active_ledger
        ) as bound:
            binding = active_ledger._binding.get() or {}
            payload_body = {
                "model": "compare-model",
                "messages": [{"role": "user", "content": "same payload"}],
            }
            result = gateway.post(
                "qwen", URL, client=client, json=payload_body
            )
            with lock:
                calls.append((bound is active_ledger, dict(binding), result))
            return index

    return worker


def test_parallel_compare_mode_same_payload_keys_isolated(monkeypatch):
    monkeypatch.setattr(gateway, "transport", gateway.Gateway(8))
    calls = []
    lock = threading.Lock()

    def handler(request):
        with lock:
            calls.append(request)
        return httpx.Response(200, json={"answer": "ok"})

    client = httpx.Client(transport=httpx.MockTransport(handler))
    ledger = Ledger(question="compare-q", user="user-1")
    seen = []
    tasks = {0: (0, "q0"), 1: (1, "q1")}
    worker = _compare_worker_factory(client, seen, lock)
    try:
        with ledger_scope(ledger), ledger.bind(compare_mode="rag"):
            rag = subquestion_execution.run_parallel(
                tasks, worker, ledger=ledger
            )
            assert ledger._binding.get() == {"compare_mode": "rag"}
        with ledger_scope(ledger), ledger.bind(compare_mode="sag"):
            sag = subquestion_execution.run_parallel(
                tasks, worker, ledger=ledger
            )
            assert ledger._binding.get() == {"compare_mode": "sag"}
        assert ledger._binding.get() is None
        assert model_budget.current() is None
    finally:
        client.close()

    assert rag == {0: 0, 1: 1}
    assert sag == {0: 0, 1: 1}
    assert len(calls) == 4
    assert len(seen) == 4
    assert all(bound for bound, _, _ in seen)
    modes = [binding.get("compare_mode") for _, binding, _ in seen]
    assert sorted(modes) == ["rag", "rag", "sag", "sag"]
    assert all(binding.get("subquestion") for _, binding, _ in seen)
    assert all(
        binding["subquestion"]["index"] in {0, 1}
        for _, binding, _ in seen
    )
    snapshot = ledger.snapshot()
    assert snapshot["counts"] == {
        "logical": 4,
        "attempts": 4,
        "success": 4,
        "failure": 0,
        "retry": 0,
        "reused": 0,
    }
    assert snapshot["reserved_attempts"] == 0
    assert reconcile(snapshot) == snapshot["counts"]


def test_parallel_same_compare_mode_same_payload_deduplicates(monkeypatch):
    monkeypatch.setattr(gateway, "transport", gateway.Gateway(8))
    calls = []
    lock = threading.Lock()

    def handler(request):
        with lock:
            calls.append(request)
        return httpx.Response(200, json={"answer": "ok"})

    client = httpx.Client(transport=httpx.MockTransport(handler))
    ledger = Ledger(question="compare-q", user="user-1")
    seen = []
    worker = _compare_worker_factory(client, seen, lock)
    tasks = {0: (0, "q0"), 1: (0, "q0")}
    try:
        with ledger_scope(ledger), ledger.bind(compare_mode="rag"):
            result = subquestion_execution.run_parallel(
                tasks, worker, ledger=ledger
            )
            assert ledger._binding.get() == {"compare_mode": "rag"}
    finally:
        client.close()

    assert result == {0: 0, 1: 0}
    assert len(calls) == 1
    assert len(seen) == 2
    assert all(binding.get("compare_mode") == "rag" for _, binding, _ in seen)
    snapshot = ledger.snapshot()
    assert snapshot["counts"] == {
        "logical": 2,
        "attempts": 1,
        "success": 1,
        "failure": 0,
        "retry": 0,
        "reused": 1,
    }
    assert snapshot["reserved_attempts"] == 0
    assert reconcile(snapshot) == snapshot["counts"]


def test_parallel_worker_exception_restores_parent_compare_mode_binding(monkeypatch):
    monkeypatch.setattr(gateway, "transport", gateway.Gateway(4))
    ledger = Ledger(question="compare-q", user="user-1")
    child_bindings = []
    lock = threading.Lock()

    def worker(payload, active_ledger):
        index, fail = payload
        current = Question(question=f"q{index}")
        with subquestion_execution.unit_scope(
            current, index, ledger=active_ledger
        ):
            with lock:
                child_bindings.append(dict(active_ledger._binding.get() or {}))
            if fail:
                raise RuntimeError("synthetic worker failure")
            return index

    tasks = {0: (0, False), 1: (1, True)}
    try:
        with ledger_scope(ledger), ledger.bind(compare_mode="sag"):
            with pytest.raises(RuntimeError, match="synthetic worker failure"):
                subquestion_execution.run_parallel(
                    tasks, worker, ledger=ledger
                )
            # The worker's bind token must not leak into the parent context.
            assert ledger._binding.get() == {"compare_mode": "sag"}
            assert model_budget.current() is ledger
        assert ledger._binding.get() is None
        assert model_budget.current() is None
    finally:
        deadline = time.monotonic() + 3
        while time.monotonic() < deadline:
            if not any(
                thread.name.startswith("heartqa-subq")
                for thread in threading.enumerate()
            ):
                break
            time.sleep(0.01)
        assert not any(
            thread.name.startswith("heartqa-subq")
            for thread in threading.enumerate()
        )
    assert child_bindings
    assert all(
        binding.get("compare_mode") == "sag"
        and binding.get("subquestion", {}).get("index") in {0, 1}
        for binding in child_bindings
    )


def test_parallel_compare_mode_request_ledger_reconciles(monkeypatch):
    monkeypatch.setattr(gateway, "transport", gateway.Gateway(8))
    calls = []
    lock = threading.Lock()

    def handler(request):
        with lock:
            calls.append(request)
        return httpx.Response(200, json={"answer": "ok"})

    client = httpx.Client(transport=httpx.MockTransport(handler))
    ledger = Ledger(max_attempts=4, question="compare-q", user="user-1")
    seen = []
    worker = _compare_worker_factory(client, seen, lock)
    try:
        with ledger_scope(ledger), ledger.bind(compare_mode="rag"):
            rag = subquestion_execution.run_parallel(
                {
                    0: (0, "q0"),
                    1: (1, "q1"),
                    2: (1, "q1"),  # same-mode duplicate: cache reuse only
                },
                worker,
                ledger=ledger,
            )
        with ledger_scope(ledger), ledger.bind(compare_mode="sag"):
            sag = subquestion_execution.run_parallel(
                {0: (0, "q0"), 1: (1, "q1")},
                worker,
                ledger=ledger,
            )
        assert ledger._binding.get() is None
    finally:
        client.close()

    assert rag == {0: 0, 1: 1, 2: 1}
    assert sag == {0: 0, 1: 1}
    assert len(calls) == 4
    snapshot = ledger.snapshot()
    assert snapshot["counts"] == {
        "logical": 5,
        "attempts": 4,
        "success": 4,
        "failure": 0,
        "retry": 0,
        "reused": 1,
    }
    assert snapshot["remaining_attempts"] == 0
    assert snapshot["reserved_attempts"] == 0
    assert snapshot["halted_by"] is None
    assert reconcile(snapshot) == snapshot["counts"]
    providers = gateway.transport.report()["providers"]
    assert providers["qwen"]["attempts"] == 4
    assert not any(row.get("active", 0) for row in providers.values())