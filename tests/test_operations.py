"""Process-local controls and maintenance integration, without remote providers."""

import sqlite3
import time
from contextlib import closing, contextmanager
from threading import Event
from types import SimpleNamespace
from uuid import uuid4

import httpx
import pytest
from fastapi.testclient import TestClient

from app import auth, backup, board, embeddings, gateway, lingshu, store, vector_index
from app.jobs import Jobs, JobSpec
from app.main import create_app
from benchmarks import independent_eval


@pytest.fixture
def client(monkeypatch, tmp_path):
    monkeypatch.setenv("ECG_DB", str(tmp_path / "kb.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    monkeypatch.setenv("HEARTQA_LOGIN_PER_MINUTE", "2")
    monkeypatch.setenv("HEARTQA_REGISTER_PER_MINUTE", "1")
    monkeypatch.setenv("HEARTQA_GUEST_PER_MINUTE", "1")
    for key in (
        "NEO4J_URI",
        "JEV_API_KEY",
        "TYPESAFE_API_KEY",
        "WEMM_API_KEY",
        "LINGSHU_API_KEY",
        "QWEN_RERANK_API_KEY",
    ):
        monkeypatch.delenv(key, raising=False)
    monkeypatch.setattr(gateway, "transport", gateway.Gateway(2))
    with TestClient(create_app()) as c:
        yield c


def login(client, admin=True):
    password = uuid4().hex
    if admin:
        auth.set_admin("editor", password)
    path = "login" if admin else "register"
    response = client.post(
        "/api/auth/" + path,
        json={"username": "editor" if admin else "reader", "password": password},
    )
    return {"Authorization": "Bearer " + response.json()["access_token"]}


def test_account_windows(client):
    for endpoint, limit in (("login", 2), ("register", 1)):
        for i in range(limit + 1):
            res = client.post(
                "/api/auth/" + endpoint, json={}, headers={"X-Forwarded-For": str(i)}
            )
            assert res.status_code == (422 if i < limit else 429)
        assert 0 < int(res.headers["Retry-After"]) <= 60
        assert res.headers["Cache-Control"] == "no-store"
    clock = [10]
    window = gateway.Window(1, clock=lambda: clock[0])
    assert [window.take(i) for i in ("a", "b", "b")] == [0, 0, 60]
    clock[0] += 60
    assert window.take("b") == 0


def test_guest_limit_runs_in_langgraph_and_stream(client, monkeypatch):
    monkeypatch.setenv("JEV_API_KEY", "dummy")

    def post(url, **kwargs):
        return httpx.Response(503, request=httpx.Request("POST", url))

    monkeypatch.setattr(httpx, "post", post)
    payload = {
        "question": "P波是什么？",
        "generator": "extract",
        "semantic": False,
        "decision": "jev",
        "save_history": False,
    }
    assert client.post("/api/qa", json=payload).status_code == 200
    res = client.post(
        "/api/qa", json=payload, headers={"X-HeartQA-Benchmark": "control"}
    )
    assert res.status_code == 429 and "Retry-After" in res.headers
    res = client.post("/api/qa/stream", json=payload)
    assert '"status": 429' in res.text and "retry_after" in res.text
    assert (
        client.post("/api/qa", json={**payload, "decision": "local"}).status_code == 200
    )
    assert (
        client.post("/api/qa", headers=login(client, False), json=payload).status_code
        == 200
    )
    counts = gateway.transport.report()["providers"]["jev"]
    assert counts["attempts"] == 2 and counts["quota_denied"] == 2


def test_meter_timeout_and_no_sensitive_values(monkeypatch):
    monkeypatch.setattr(gateway, "transport", gateway.Gateway(1))
    monkeypatch.setenv("HEARTQA_QWEN_INPUT_CNY_PER_MILLION", "2")
    monkeypatch.setenv("HEARTQA_QWEN_TIMEOUT", "13")

    def respond(request):
        assert request.extensions["timeout"]["read"] == 13
        return httpx.Response(
            200, json={"usage": {"total_tokens": 1000}, "secret": "sensitive"}
        )

    with httpx.Client(transport=httpx.MockTransport(respond)) as remote:
        gateway.post("qwen", "https://example.invalid/sensitive", client=remote)
    stats = gateway.transport.report()
    assert "sensitive" not in str(stats)
    assert stats["providers"]["qwen"]["estimated_cny"] == pytest.approx(0.002)
    with (
        gateway.transport.attempt("jev"),
        pytest.raises(httpx.PoolTimeout),
        gateway.transport.attempt("wemm"),
    ):
        pytest.fail()
    assert gateway.transport.report()["providers"]["jev"]["usage_unknown"] == 1


def test_stream_retry_before_content_only(monkeypatch):
    monkeypatch.setattr(gateway, "transport", gateway.Gateway(1))
    monkeypatch.setattr(gateway.time, "sleep", lambda _: None)
    calls = []

    @contextmanager
    def connect(*args, **kwargs):
        calls.append(1)
        if len(calls) == 1:
            raise httpx.ConnectError("offline")

        def lines():
            yield 'data: {"choices":[{"delta":{"content":"visible"}}]}'
            raise httpx.ConnectError("lost")

        yield SimpleNamespace(raise_for_status=lambda: None, iter_lines=lines)

    monkeypatch.setattr(httpx, "stream", connect)
    stream = lingshu.tokens("text", "instruction")
    assert next(stream) == "visible"
    with pytest.raises(httpx.ConnectError):
        next(stream)
    assert len(calls) == 2
    counts = gateway.transport.report()["providers"]["lingshu"]
    assert counts["retries"] == 1 and counts["failed"] == 2 and counts["active"] == 0


def wait(client, headers, jid):
    for _ in range(100):
        row = client.get("/api/admin/jobs/" + jid, headers=headers).json()
        if row["state"] in ("failed", "succeeded"):
            return row
        time.sleep(0.01)
    pytest.fail("job timed out")


def drafts():
    with store.database() as db:
        return [
            {"article": a.model_dump(mode="json"), "base_revision": rid}
            for rid, a in list(store.published(db).items())[:2]
        ]


def test_job_access_and_atomic_import(client):
    url = "/api/admin/jobs"
    for path in (url, url + "/none", "/api/admin/models/usage"):
        assert client.get(path).status_code == 401
    user = login(client, False)
    for path in (url, url + "/none", "/api/admin/models/usage"):
        assert client.get(path, headers=user).status_code == 403
    assert client.post(url, headers=user, json={"kind": "graph"}).status_code == 403
    admin = login(client)
    for kind in ("graph", "vectors"):
        assert client.post(url, headers=admin, json={"kind": kind}).status_code == 503
    pair = drafts()

    def submit(items):
        return client.post(url, headers=admin, json={"kind": "import", "drafts": items})

    assert submit([]).status_code == 422
    assert submit([pair[0]] * 2).status_code == 422
    result = submit([pair[0], {**pair[1], "base_revision": "invalid"}])
    assert result.status_code == 202
    failed = wait(client, admin, result.json()["id"])
    assert failed["error"] == "revision_conflict"
    assert client.get("/api/revisions", headers=admin).json() == []
    row = wait(client, admin, submit(pair).json()["id"])
    assert len(row["result"]["drafts"]) == 2
    assert len(client.get("/api/revisions", headers=admin).json()) == 2
    assert "article" not in client.get(url, headers=admin).text
    assert (
        client.get("/api/admin/models/usage", headers=admin).json()["scope"]
        == "process"
    )


def test_build_successor_and_graph_failure(client, monkeypatch):
    calls = []
    started = Event()
    release = Event()

    def build(reading=False, workers=1):
        calls.append(reading)
        started.set()
        assert release.wait(5)

    def fail(_):
        raise RuntimeError("sensitive")

    monkeypatch.setattr(vector_index, "build", build)
    monkeypatch.setattr(embeddings, "enabled", lambda: True)
    jobs = Jobs(SimpleNamespace(driver=True, sync=fail))
    try:
        jobs.refresh()
        assert started.wait(3)
        jobs.refresh()
        jobs.refresh()
        assert len(jobs.list()) == 2
        task = jobs.submit(JobSpec(kind="graph"), "editor")
    finally:
        release.set()
        jobs.close()
    assert calls == [False, True, False, True]
    assert jobs.get(task["id"])["error"] == "internal"
    assert "sensitive" not in str(jobs.list())


def test_publish_rechecks_review_after_unlocked_network_io(client, monkeypatch):
    headers = login(client)
    draft = drafts()[0]
    rid = client.post("/api/revisions", headers=headers, json=draft).json()["revision"]
    checked = []

    def unlocked():
        with closing(sqlite3.connect(store.path(), timeout=0.1)) as other:
            other.execute("BEGIN IMMEDIATE")
            other.rollback()
        checked.append(True)

    def reject(articles):
        assert list(articles) == [rid]
        unlocked()
        with store.database(True) as db:
            db.execute(
                "INSERT INTO review(revision,decision,actor,note) VALUES(?,'rejected','editor','hold')",
                (rid,),
            )

    monkeypatch.setattr(backup, "snapshot", unlocked)
    with monkeypatch.context() as m:
        m.setattr(client.app.state.graph, "driver", True)
        m.setattr(client.app.state.graph, "sync", reject)
        assert (
            client.post(f"/api/revisions/{rid}/publish", headers=headers).status_code
            == 409
        )
    with store.database() as db:
        assert store.info(db, rid)["state"] == "draft"
        assert store.info(db, draft["base_revision"])["state"] == "published"
    assert len(checked) == 2
    old = draft["base_revision"]
    assert (
        client.post(f"/api/revisions/{old}/withdraw", headers=headers).status_code
        == 200
    )
    assert len(checked) == 3


def test_export_verified_batches_are_separate(monkeypatch):
    scores = []
    traces = {}

    @contextmanager
    def observe(**kw):
        tid = uuid4().hex
        traces[tid] = kw["metadata"]
        yield SimpleNamespace(trace_id=tid)

    def read(trace_id=None, **kwargs):
        assert kwargs["fields"] == "details" and kwargs["environment"] == "offline-eval"
        return SimpleNamespace(
            data=[s for s in scores if trace_id is None or s.trace_id == trace_id],
            meta=SimpleNamespace(cursor=None),
        )

    api = SimpleNamespace(
        scores=SimpleNamespace(get_many=read),
        observations=SimpleNamespace(get_many=lambda **_: SimpleNamespace(data=[1])),
    )
    fake = SimpleNamespace(
        api=api,
        auth_check=lambda: True,
        flush=lambda: None,
        shutdown=lambda: None,
        start_as_current_observation=observe,
        create_score=lambda **kw: scores.append(SimpleNamespace(**kw)),
    )
    monkeypatch.setattr(independent_eval, "_export_client", lambda _: fake)
    monkeypatch.setattr(independent_eval.time, "sleep", lambda _: None)
    monkeypatch.setattr(board.observability, "status", lambda: "configured")
    monkeypatch.setattr(board.observability, "client", lambda: fake)
    row = {
        "id": "case",
        "hops": 2,
        "status": "answered",
        "selected": "rag",
        "complete": True,
        "ms": [12],
        "coverage": 1,
        "precision": 1,
        "retrieval_ms": [None],
    }
    report = {
        "settings": independent_eval.SETTINGS,
        "dataset": {"name": "v2", "digest": "aaa"},
        "rounds": 1,
        "arms": {
            name: {**independent_eval.ARMS[name], "questions": [row]}
            for name in ("bm25", "sag")
        },
    }
    first = independent_eval.export_to_langfuse(report, "")
    assert first["scores"] == 8
    assert "independent_retrieval_p50_ms" not in first["names"]
    row.update(complete=False, retrieval_ms=[2])
    second = independent_eval.export_to_langfuse(report, "")
    assert second["scores"] == 10 and first["run_id"] != second["run_id"]
    for s in scores:
        assert all(traces[s.trace_id][k] == v for k, v in s.metadata.items())
    scores.append(
        SimpleNamespace(name="independent_complete", value=0, data_type="NUMERIC")
    )
    extra = vars(scores[0]).copy()
    extra["metadata"] = {**extra["metadata"], "dataset_digest": "bbb"}
    scores.append(SimpleNamespace(**extra))
    groups = [
        s for s in board._scores()["scores"] if s["name"] == "independent_complete"
    ]
    assert len(groups) == 6 and all(s["n"] == 1 for s in groups)
    assert next(s for s in groups if s["run_id"] == first["run_id"])["avg"] == 1
    assert next(s for s in groups if s["run_id"] == second["run_id"])["avg"] == 0
    assert groups[-1]["group"] == "legacy"


@pytest.mark.parametrize("endpoint", ["/api/qa", "/api/qa/stream", "/api/qa/compare"])
def test_benchmark_metadata_requires_admin(client, monkeypatch, endpoint):
    from app.api import questions

    seen = []

    @contextmanager
    def trace(metadata):
        seen.append(metadata)
        yield None

    monkeypatch.setattr(questions.observability, "trace", trace)
    for auth_headers, source in [({}, "online"), (login(client, False), "online"),
                                 (login(client), "benchmark")]:
        seen.clear()
        response = client.post(endpoint, json={
            "question": "P波是什么", "decision": "local", "mode": "rag",
            "generator": "extract", "save_history": False,
        }, headers={**auth_headers, "X-HeartQA-Benchmark": "test"})
        assert response.status_code in {200, 503}
        assert seen and all(item["source"] == source for item in seen)
