"""Issue #21 independent probe for #17 budget and stop behaviour.

All model traffic here is simulated through httpx.MockTransport or a mocked
httpx.stream.  No credential, proxy or real endpoint is used.  Run via
benchmarks.r3_acceptance (or with --seed-db and --out).
"""

from __future__ import annotations

import argparse
import copy
import json
import os
import shutil
import sys
import tempfile
from contextlib import contextmanager
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
URL = "https://example.invalid/models"
LEDGER_ENV = (
    "HEARTQA_MODEL_LEDGER",
    "HEARTQA_MODEL_MAX_ATTEMPTS",
    "HEARTQA_MODEL_DEADLINE_MS",
    "HEARTQA_MODEL_TRAFFIC",
    "HEARTQA_MODEL_CORPUS_VERSION",
)


def _clean_env():
    for key in list(os.environ):
        upper = key.upper()
        if (
            upper.endswith(("_API_KEY", "_SECRET", "_TOKEN", "_PASSWORD"))
            or upper.startswith(("HEARTQA_", "NEO4J_", "LANGFUSE_", "LANGCHAIN_", "LANGSMITH_"))
        ):
            os.environ.pop(key, None)
    os.environ.update(
        {
            "HTTP_PROXY": "http://127.0.0.1:9",
            "HTTPS_PROXY": "http://127.0.0.1:9",
            "ALL_PROXY": "http://127.0.0.1:9",
            "http_proxy": "http://127.0.0.1:9",
            "https_proxy": "http://127.0.0.1:9",
            "all_proxy": "http://127.0.0.1:9",
            "NO_PROXY": "127.0.0.1,localhost,::1",
            "no_proxy": "127.0.0.1,localhost,::1",
            "PYTHONUTF8": "1",
            "PYTHONIOENCODING": "utf-8",
        }
    )


@contextmanager
def env_patch(values, clear=()):
    before = os.environ.copy()
    try:
        for key in clear:
            os.environ.pop(key, None)
        os.environ.update(values)
        yield
    finally:
        os.environ.clear()
        os.environ.update(before)


def _sse_body():
    frames = [
        "data: "
        + json.dumps({"choices": [{"delta": {"content": "你"}}]}, ensure_ascii=False)
        + "\n\n",
        "data: "
        + json.dumps(
            {
                "choices": [{"delta": {"content": "好"}, "finish_reason": "stop"}],
                "usage": {"prompt_tokens": 3, "completion_tokens": 2, "total_tokens": 5},
            },
            ensure_ascii=False,
        )
        + "\n\n",
        "data: [DONE]\n\n",
    ]
    return "".join(frames).encode("utf-8")


def _evidence_sse(options):
    """A complete SSE answer using the prompt evidence phrase (same as #17 tests)."""

    prompt = json.loads(options["json"]["messages"][-1]["content"])
    phrase = prompt["可选依据"][0]
    frames = [
        "data: "
        + json.dumps(
            {"choices": [{"delta": {"content": phrase[i : i + 2]}}]},
            ensure_ascii=False,
        )
        + "\n\n"
        for i in range(0, len(phrase), 2)
    ]
    frames.append(
        "data: "
        + json.dumps(
            {
                "choices": [{"delta": {}, "finish_reason": "stop"}],
                "usage": {"prompt_tokens": 9, "completion_tokens": 2, "total_tokens": 11},
            },
            ensure_ascii=False,
        )
        + "\n\n"
    )
    frames.append("data: [DONE]\n\n")
    return "".join(frames).encode("utf-8")


def _payload():
    return {
        "model": "model-a",
        "messages": [{"role": "user", "content": "RAW-QUESTION-MARKER"}],
        "documents": ["a", "b"],
        "temperature": 0,
    }


def _answer():
    return {
        "status": "answered",
        "answer": "P波是心房除极。",
        "claims": [{"text": "P波是心房除极。", "citations": []}],
        "citations": [],
        "trace": {},
    }


def _body():
    return {
        "question": "P波是什么？",
        "decision": "local",
        "generator": "lingshu",
        "semantic": False,
        "save_history": False,
    }


def _result_of(response, path):
    if path == "/api/qa":
        return response.json(), None
    raw = "".join(response.iter_text())
    events = [
        json.loads(line[6:]) for line in raw.splitlines() if line.startswith("data: ")
    ]
    return events[-1]["data"], events


def _call(client, path, body):
    if path == "/api/qa":
        response = client.post(path, json=body)
        assert response.status_code == 200, response.text[:200]
        result, events = _result_of(response, path)
        return result, events
    with client.stream("POST", path, json=body) as response:
        assert response.status_code == 200
        result, events = _result_of(response, path)
        return result, events


def _check(checks, name, ok, detail=None):
    item = {"name": name, "ok": bool(ok)}
    if detail is not None:
        item["detail"] = detail
    checks.append(item)
    return bool(ok)


def _fresh_db(seed, tmp, name):
    target = Path(tmp) / f"{name}.sqlite3"
    shutil.copyfile(seed, target)
    return target


def scenario_exhaust(seed, tmp, checks):
    import httpx

    from fastapi.testclient import TestClient

    from app import gateway, model_budget
    from app.api import questions
    from app.main import create_app
    from app.model_budget import reconcile

    out = {}
    for path in ("/api/qa", "/api/qa/stream"):
        tag = path.rsplit("/", 1)[-1]
        db = _fresh_db(seed, tmp, f"exhaust-{tag}")
        post_calls, stream_calls = [], []
        old_answer = questions.answer
        old_stream = gateway.httpx.stream
        old_transport = gateway.transport
        gateway.transport = gateway.Gateway(4)

        def handler(request):
            post_calls.append(1)
            return httpx.Response(
                200,
                json={
                    "answer": "ok",
                    "usage": {"prompt_tokens": 5, "completion_tokens": 2, "total_tokens": 7},
                },
            )

        mock_client = httpx.Client(transport=httpx.MockTransport(handler))

        def fake_answer(q, recall, observer=None):
            gateway.post("qwen", URL, client=mock_client, json=_payload())
            return _answer()

        def forbidden_stream(*args, **kwargs):
            stream_calls.append(1)
            raise AssertionError("must stop before transport")

        try:
            with env_patch(
                {
                    "ECG_DB": str(db),
                    "ECG_SEED_PROFILE": "core",
                    "HEARTQA_MODEL_LEDGER": "1",
                    "HEARTQA_MODEL_MAX_ATTEMPTS": "1",
                    "LINGSHU_API_KEY": "test",
                },
                clear=LEDGER_ENV,
            ):
                questions.answer = fake_answer
                gateway.httpx.stream = forbidden_stream
                with TestClient(create_app()) as http:
                    result, events = _call(http, path, _body())
            snap = result["trace"]["model_budget"]
        finally:
            questions.answer = old_answer
            gateway.httpx.stream = old_stream
            gateway.transport = old_transport

        prefix = f"exhaust-{tag}"
        _check(checks, prefix + ":post_called_once", len(post_calls) == 1, len(post_calls))
        _check(checks, prefix + ":stream_not_called", stream_calls == [], stream_calls)
        _check(
            checks,
            prefix + ":counts",
            snap["counts"]
            == {"logical": 1, "attempts": 1, "success": 1, "failure": 0, "retry": 0, "reused": 0},
            snap["counts"],
        )
        _check(
            checks,
            prefix + ":stop",
            snap["stop_counts"] == {"budget_exhausted": 1}
            and snap["remaining_attempts"] == 0,
            {"stop_counts": snap["stop_counts"], "remaining": snap["remaining_attempts"]},
        )
        _check(checks, prefix + ":reconcile", reconcile(snap) == snap["counts"])
        _check(
            checks,
            prefix + ":fallback",
            result["trace"]["lingshu"].get("answer") == "fallback"
            and "lead" not in result,
        )
        _check(checks, prefix + ":model_budget_cleared", model_budget.current() is None)
        if path == "/api/qa/stream":
            _check(checks, prefix + ":stream_result", events[-1]["type"] == "result")
        out[path] = {
            "counts": snap["counts"],
            "stop_counts": snap["stop_counts"],
            "remaining_attempts": snap["remaining_attempts"],
            "post_calls": len(post_calls),
            "stream_calls": len(stream_calls),
        }
    return out


def scenario_success(seed, tmp, checks):
    import httpx

    from fastapi.testclient import TestClient

    from app import gateway, model_budget
    from app.api import questions
    from app.main import create_app
    from app.model_budget import reconcile

    out = {}
    for path in ("/api/qa", "/api/qa/stream"):
        tag = path.rsplit("/", 1)[-1]
        db = _fresh_db(seed, tmp, f"success-{tag}")
        post_calls, stream_calls = [], []
        old_answer = questions.answer
        old_stream = gateway.httpx.stream
        old_transport = gateway.transport
        gateway.transport = gateway.Gateway(4)

        def handler(request):
            post_calls.append(1)
            return httpx.Response(
                200,
                json={
                    "answer": "ok",
                    "usage": {"prompt_tokens": 5, "completion_tokens": 2, "total_tokens": 7},
                },
            )

        mock_client = httpx.Client(transport=httpx.MockTransport(handler))

        def fake_answer(q, recall, observer=None):
            assert model_budget.current() is not None
            gateway.post("qwen", URL, client=mock_client, json=_payload())
            return _answer()

        @contextmanager
        def stream_source(method, url, **options):
            stream_calls.append(options)
            yield httpx.Response(
                200, content=_evidence_sse(options), request=httpx.Request("POST", url)
            )

        try:
            with env_patch(
                {
                    "ECG_DB": str(db),
                    "ECG_SEED_PROFILE": "core",
                    "HEARTQA_MODEL_LEDGER": "1",
                    "LINGSHU_API_KEY": "test",
                },
                clear=LEDGER_ENV,
            ):
                questions.answer = fake_answer
                gateway.httpx.stream = stream_source
                with TestClient(create_app()) as http:
                    result, events = _call(http, path, _body())
            snap = result["trace"]["model_budget"]
            report = gateway.transport.report()["providers"]
        finally:
            questions.answer = old_answer
            gateway.httpx.stream = old_stream
            gateway.transport = old_transport

        prefix = f"success-{tag}"
        _check(checks, prefix + ":post_called_once", len(post_calls) == 1)
        _check(checks, prefix + ":stream_called_once", len(stream_calls) == 1)
        _check(
            checks,
            prefix + ":verified",
            result["trace"].get("generator") == "lingshu_verified"
            and "lead" in result,
        )
        _check(
            checks,
            prefix + ":counts",
            snap["counts"]
            == {"logical": 2, "attempts": 2, "success": 2, "failure": 0, "retry": 0, "reused": 0},
            snap["counts"],
        )
        _check(
            checks,
            prefix + ":providers",
            snap["providers"].get("qwen", {}).get("attempts") == 1
            and snap["providers"].get("lingshu", {}).get("attempts") == 1,
        )
        _check(checks, prefix + ":reconcile", reconcile(snap) == snap["counts"])
        _check(
            checks,
            prefix + ":transport_attempts",
            sum(value.get("attempts", 0) for value in report.values()) == 2,
        )
        _check(checks, prefix + ":model_budget_cleared", model_budget.current() is None)
        out[path] = {
            "counts": snap["counts"],
            "providers": {k: v.get("attempts") for k, v in snap["providers"].items()},
            "post_calls": len(post_calls),
            "stream_calls": len(stream_calls),
        }
    return out


def scenario_cancel(seed, tmp, checks):
    import httpx

    from app import gateway, lingshu, model_budget
    from app.api import questions
    from app.model_budget import reconcile
    from app.models import Question

    db = _fresh_db(seed, tmp, "cancel")
    calls = []
    holder = {}
    old_answer = questions.answer
    old_generate = questions.lingshu.generate
    old_stream = gateway.httpx.stream
    old_transport = gateway.transport
    gateway.transport = gateway.Gateway(4)

    @contextmanager
    def stream_source(method, url, **options):
        calls.append(options)
        yield httpx.Response(
            200, content=_sse_body(), request=httpx.Request("POST", url)
        )

    def fake_answer(q, recall, observer=None):
        holder["result"] = {
            "status": "answered",
            "answer": "ok",
            "claims": [],
            "citations": [],
            "trace": {},
        }
        return holder["result"]

    def fake_generate(q, result):
        for token in gateway.stream(
            "lingshu",
            URL,
            lingshu._decode,
            json={
                "model": "Lingshu-32B",
                "stream": True,
                "messages": [{"role": "user", "content": "raw question"}],
            },
        ):
            yield {"type": "delta", "section": "answer", "text": token}

    try:
        with env_patch(
            {
                "ECG_DB": str(db),
                "ECG_SEED_PROFILE": "core",
                "HEARTQA_MODEL_LEDGER": "1",
            },
            clear=LEDGER_ENV,
        ):
            questions.answer = fake_answer
            questions.lingshu.generate = fake_generate
            gateway.httpx.stream = stream_source
            generated = questions._events(
                Question(question="P波是什么？", generator="extract"),
                None,
                None,
                None,
                {"source": "online"},
            )
            first = next(generated)
            second = next(generated)
            active = gateway.transport.report()["providers"].get("lingshu", {}).get("active")
            generated.close()
            after = gateway.transport.report()["providers"].get("lingshu", {})
            snap = holder["result"]["trace"]["model_budget"]
            leaked = model_budget.current()
    finally:
        questions.answer = old_answer
        questions.lingshu.generate = old_generate
        gateway.httpx.stream = old_stream
        gateway.transport = old_transport

    _check(checks, "cancel:first_event", first == {"type": "stage", "stage": "retrieval"})
    _check(checks, "cancel:delta", second.get("type") == "delta")
    _check(checks, "cancel:active_before_close", active == 1, active)
    _check(
        checks,
        "cancel:counts",
        snap["counts"]
        == {"logical": 1, "attempts": 1, "success": 0, "failure": 1, "retry": 0, "reused": 0},
        snap["counts"],
    )
    _check(
        checks,
        "cancel:failure_reason",
        [e["reason"] for e in snap["events"] if e["outcome"] == "failure"] == ["cancelled"],
    )
    _check(checks, "cancel:reserved_zero", snap["reserved_attempts"] == 0)
    _check(checks, "cancel:reconcile", reconcile(snap) == snap["counts"])
    _check(checks, "cancel:model_budget_cleared", leaked is None)
    _check(
        checks,
        "cancel:transport_released",
        after.get("active") == 0 and after.get("attempts") == 1 and after.get("failed") == 1,
        after,
    )
    return {
        "counts": snap["counts"],
        "reason": "cancelled",
        "active_before_close": active,
        "transport_after": after,
    }


def main(argv=None):
    parser = argparse.ArgumentParser()
    parser.add_argument("--seed-db", required=True)
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args(argv)
    os.chdir(ROOT)
    _clean_env()
    checks = []
    tmp = tempfile.mkdtemp(prefix="r3-budget-probe-")
    try:
        exhaust = scenario_exhaust(args.seed_db, tmp, checks)
        success = scenario_success(args.seed_db, tmp, checks)
        cancel = scenario_cancel(args.seed_db, tmp, checks)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    failed = [check for check in checks if not check["ok"]]
    data = {
        "schema": "r3-budget-probe.v1",
        "result": "PASS" if not failed else "BLOCKED",
        "checks": checks,
        "scenarios": {"exhaust": exhaust, "success": success, "cancel": cancel},
        "note": "All transport here is httpx.MockTransport or a mocked httpx.stream; no real network.",
    }
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps({"result": data["result"], "failed": failed[:10]}, ensure_ascii=False))
    return 0 if not failed else 1


if __name__ == "__main__":
    raise SystemExit(main())
