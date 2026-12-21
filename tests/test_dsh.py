import json
import sys
import threading
from copy import deepcopy
from pathlib import Path
from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient

from app import dsh, review, store
from app.main import app
from benchmarks import aggregate_contract
from benchmarks.dsh import cases, check, holdout_acceptable, summarize


@pytest.fixture
def client(tmp_path, monkeypatch):
    # Reproduce the original 53-source corpus for the frozen regression fixtures.
    monkeypatch.setenv("ECG_SEED_PROFILE", "full")
    monkeypatch.setenv("ECG_DB", str(tmp_path / "qa.sqlite3"))
    monkeypatch.setenv("ECG_DSH_TIMEOUT", "10")
    monkeypatch.delenv("NEO4J_URI", raising=False)
    with TestClient(app) as c:
        yield c


def ask(client, question, mode="rag", **kwargs):
    return (
        client.post(
            "/api/qa", json=dict(question=question, mode=mode, reviewer="dsh", **kwargs)
        )
        .raise_for_status()
        .json()
    )


@pytest.mark.parametrize(
    "raw",
    [
        "[]",
        '{"accepted":{}}',
        '{"accepted":[0]}',
        '{"accepted":[2]}',
        '{"accepted":[1,1]}',
        '{"accepted":[true]}',
        '{"accepted":["1"]}',
        '{"accepted":[1.0]}',
        '{"accepted":[1],"accepted":[]}',
        '{"accepted":[1],"answer":"extra"}',
        'text {"accepted":[]}',
    ],
)
def test_closed_schema(raw):
    with pytest.raises((TypeError, ValueError)):
        review.parse(raw, 1)


def test_tools_and_model():
    request = {"model": dsh.MODEL, "messages": [], "tools": []}
    assert dsh.allowed(request)
    assert not dsh.allowed({**request, "tools": [{"name": "shell"}]})
    assert not dsh.allowed({**request, "model": "other"})
    assert not dsh.allowed({**request, "tool_choice": "any"})


def test_default_and_screening(client, monkeypatch):
    monkeypatch.setattr(dsh, "invoke", lambda *_: pytest.fail("unexpected review"))
    out = client.post("/api/qa", json={"question": "Holter 是什么？"}).json()
    assert out["trace"]["generator"] == "extract" and "review" not in out["trace"]
    for case in cases():
        if "boundary" in case:
            assert ask(client, case["question"])["status"] == case["boundary"]
    assert ask(client, "Holter 收费多少？")["status"] == "insufficient"
    assert (
        client.post("/api/qa", json={"question": "q", "reviewer": "other"}).status_code
        == 422
    )


def test_subquestion_scope_and_readback(client, monkeypatch):
    calls = []

    def model(text, *args):
        calls.append(json.loads(text.split("\n", 1)[1]))
        return '{"accepted":[1]}' if len(calls) == 1 else '{"accepted":[]}'

    monkeypatch.setattr(dsh, "invoke", model)
    out = ask(
        client,
        "这个标签的中文含义是什么？请介绍 Holter 的电池容量。",
        context_entity="SR",
    )
    assert out["status"] == "partial"
    a, b = out["subanswers"]
    assert len(calls) == 2 and calls[0]["指代"] and "Holter" not in str(calls[0])
    assert "窦性心律" not in str(calls[1])
    assert a["trace"]["review"]["accepted"] == a["citation_ids"]
    assert b["trace"]["review"]["decision"] == "reject" and not b["citation_ids"]
    assert len(out["claims"]) == 1
    card = client.get("/api/evidence/" + a["citation_ids"][0]).json()
    assert card["summary"] == a["answer"] and card["source"] == "ptbxl"


@pytest.mark.parametrize("event", ["invalid", "timeout", "unavailable"])
def test_failure_no_retry_or_unreviewed_output(client, monkeypatch, event):
    def model(*args):
        if event == "timeout":
            raise TimeoutError
        if event == "unavailable":
            raise ImportError("private path")
        return '{"accepted":[666]}'

    monkeypatch.setattr(dsh, "invoke", model)
    out = ask(client, "Holter 是什么？", "auto")
    assert (
        out["status"] == "insufficient" and not out["citations"] and not out["claims"]
    )
    assert (
        "attempts" not in out["trace"] and out["trace"]["review"]["decision"] == event
    )
    assert "private path" not in str(out)


def test_auto_retry_and_manual(client, monkeypatch):
    # Same candidate list for this unit test. Real graph coverage is separate.
    with store.database() as db:
        rows = [{"id": pid, "paths": []} for pid in store.cards(store.published(db))]
    monkeypatch.setattr(app.state.graph, "retrieve", lambda *_: rows)
    decisions = iter(['{"accepted":[]}', '{"accepted":[1]}', '{"accepted":[]}'])
    monkeypatch.setattr(dsh, "invoke", lambda *_: next(decisions))
    trace = ask(client, "Holter 是什么？", "auto")["trace"]
    assert trace["selected"] == "sag"
    assert [(x["mode"], x["review"]["decision"]) for x in trace["attempts"]] == [
        ("rag", "reject"),
        ("sag", "accept"),
    ]
    out = ask(client, "Holter 是什么？", "sag")
    assert out["status"] == "insufficient" and "attempts" not in out["trace"]


def test_revision_change(client, monkeypatch):
    def withdraw(*args):
        with store.database(True) as db:
            rid = next(k for k, v in store.published(db).items() if v.source == "xmu")
            store.retire(db, rid, "test")
        return '{"accepted":[1]}'

    monkeypatch.setattr(dsh, "invoke", withdraw)
    out = ask(client, "Holter 是什么？")
    assert out["trace"]["review"]["decision"] == "accept"
    assert (
        out["status"] == "insufficient" and not out["claims"] and not out["citations"]
    )


def test_deadline_closes_session_and_removes_home(client, monkeypatch):
    closed = threading.Event()
    homes = []

    class Slow:
        def __init__(self, **kw):
            homes.append(Path(kw["dsh_home"]))
            homes[0].mkdir()
            assert kw["profile"] == "sdk-minimal"

        def run(self, text):
            assert closed.wait(2)
            raise RuntimeError("closed")

        def close(self):
            closed.set()

    monkeypatch.setitem(
        sys.modules, "deepseek_harness", SimpleNamespace(DeepSeekHarness=Slow)
    )
    monkeypatch.setattr(dsh, "version", lambda _: dsh.SDK)
    monkeypatch.setenv("ECG_DSH_TIMEOUT", "0.1")
    out = ask(client, "Holter 是什么？")
    assert closed.is_set() and not homes[0].parent.exists()
    assert out["trace"]["review"]["decision"] == "timeout" and not out["claims"]


@pytest.mark.parametrize("tools,status", [([], 200), ([{"name": "unexpected"}], 422)])
def test_messages_relay(monkeypatch, tools, status):
    import io
    from contextlib import contextmanager

    import httpx

    sent = []

    @contextmanager
    def stream(method, url, **kwargs):
        sent.append(kwargs)
        assert (
            url == dsh.URL
            and not kwargs["trust_env"]
            and not kwargs["follow_redirects"]
        )
        yield httpx.Response(
            200,
            request=httpx.Request(method, url),
            content=b"data: response\n\n",
            headers={"content-type": "text/event-stream"},
        )

    monkeypatch.setattr(dsh.httpx, "stream", stream)
    payload = json.dumps(
        {
            "model": dsh.MODEL,
            "messages": [
                {
                    "role": "user",
                    "content": [
                        {"type": "text", "text": "probe"},
                        {"type": "text", "text": "temporary working directory"},
                    ],
                }
            ],
            "system": "runtime context",
            "tools": tools,
            "stream": True,
            "metadata": {"private": True},
        }
    ).encode()

    class Wire:
        def __init__(self):
            self.response = b""

        def settimeout(self, value):
            pass

        def makefile(self, *args):
            return io.BytesIO(
                b"POST /v1/messages HTTP/1.0\r\nx-api-key: mock\r\nContent-Length: "
                + str(len(payload)).encode()
                + b"\r\n\r\n"
                + payload
            )

        def sendall(self, chunk):
            self.response += chunk

    wire = Wire()
    server = SimpleNamespace(
        info={}, deadline=dsh.monotonic() + 2, used=False, key="mock", prompt="probe"
    )
    dsh.Relay(wire, ("127.0.0.1", 1), server)
    assert wire.response.startswith(f"HTTP/1.0 {status}".encode())
    if tools:
        assert not sent and server.info["decision"] == "blocked"
    else:
        assert len(sent) == 1 and b"data: response" in wire.response
        assert "metadata" not in sent[0]["json"] and "tools" not in sent[0]["json"]
        assert sent[0]["json"]["system"] == dsh.SYSTEM
        assert sent[0]["json"]["messages"] == [{"role": "user", "content": "probe"}]
        assert server.info == {"tools": [], "http_status": 200}


def test_same_subquestion_subset_only():
    assert review.parse('{"accepted":[2]}', 2) == [2]
    assert review.parse('{"accepted":[]}', 2) == []


def test_reviewer_preserves_first_answer_if_second_times_out(client, monkeypatch):
    def model(text, *args):
        if "Holter" in text:
            raise TimeoutError
        return '{"accepted":[1]}'

    monkeypatch.setattr(dsh, "invoke", model)
    out = ask(client, "SR 表示什么？Holter 是什么检查？")
    assert out["status"] == "partial" and len(out["claims"]) == 1
    assert out["subanswers"][1]["trace"]["review"]["decision"] == "timeout"
    assert not out["subanswers"][1]["citation_ids"]


def test_one_deadline_across_parts_and_new_budget_next_request(client, monkeypatch):
    now = [100.0]
    deadlines = []

    def model(text, deadline, trace):
        deadlines.append(deadline)
        now[0] += 6
        return '{"accepted":[1]}'

    monkeypatch.setattr(review, "monotonic", lambda: now[0])
    monkeypatch.setattr(dsh, "invoke", model)
    result = ask(client, "SR 表示什么？Holter 是什么检查？QRS 是什么意思？")
    assert [p["trace"]["review"]["decision"] for p in result["subanswers"]] == [
        "accept",
        "timeout",
        "timeout",
    ]
    assert result["status"] == "partial" and deadlines == [110, 110]
    assert ask(client, "SR 表示什么？")["status"] == "answered"
    assert deadlines == [110, 110, 122]


def test_compare_review_contract(client, monkeypatch):
    with store.database() as db:
        rows = [{"id": pid, "paths": []} for pid in store.cards(store.published(db))]
    monkeypatch.setattr(app.state.graph, "retrieve", lambda *_: rows)
    monkeypatch.setattr(dsh, "invoke", lambda *_: '{"accepted":[1]}')
    result = (
        client.post(
            "/api/qa/compare", json={"reviewer": "dsh", "question": "SR 表示什么？"}
        )
        .raise_for_status()
        .json()
    )
    for mode in ("rag", "sag"):
        trace = result[mode]["trace"]
        assert trace["selected"] == mode and trace["generator"] == "extract"
        assert trace["review"]["accepted"] == result[mode]["claims"][0]["citations"]


class FixedClient:
    """Serve one fixed response body and its citation cards for scoring."""

    def __init__(self, body, cards):
        self.body = body
        self.cards = {c["id"]: c for c in cards}

    def post(self, path, json, *, headers):
        assert path == "/api/qa"
        assert headers["X-HeartQA-Benchmark"] == "dsh"
        return self._response(self.body)

    def get(self, path):
        pid = path.removeprefix("/api/evidence/")
        return self._response(self.cards[pid])

    @staticmethod
    def _response(data):
        response = SimpleNamespace(json=lambda: data)
        response.raise_for_status = lambda: response
        return response


def raw_answer(client, case, mode="rag"):
    return (
        client.post(
            "/api/qa",
            headers={"X-HeartQA-Benchmark": "dsh"},
            json={"question": case["question"], "mode": mode},
        )
        .raise_for_status()
        .json()
    )


def case_by_id(cid):
    return next(case for case in cases() if case["id"] == cid)


def test_real_responses_pass_contract_and_carry_version(client):
    for cid in ("S4", "M1", "G1", "B1", "B2"):
        case = case_by_id(cid)
        body = raw_answer(client, case)
        result = aggregate_contract.validate(body)
        assert result["ok"] is True, (cid, result)
        row = check(client, case, "rag", "none")
        assert row["ok"] is True, (cid, row)
        assert row["contract_ok"] is True
        assert row["contract_version"] == aggregate_contract.CONTRACT_VERSION
        assert row["contract_failures"] == []
        assert row["contract_failed_fields"] == []
        assert row["scoring_errors"] == []
        assert holdout_acceptable(row) is True


def _mutate_s4(name, body):
    if name == "append_answer":
        body["answer"] += "\n3. 无依据的额外结论。"
    elif name == "delete_answer":
        body["answer"] = body["answer"].splitlines()[0]
    elif name == "rewrite_answer":
        body["answer"] = body["answer"].replace("心房", "心室")
    elif name == "reorder_subanswers":
        body["subanswers"].reverse()
    elif name == "clear_top_claims":
        body["claims"] = []
    elif name == "duplicate_top_claim":
        body["claims"].append(deepcopy(body["claims"][0]))
    elif name == "misbind_ownership":
        body["subanswers"][0]["claims"][0]["subquestion_id"] = 2
        body["claims"][0]["subquestion_id"] = 2
    elif name == "missing_citation":
        body["citations"].pop(0)
    elif name == "rewrite_subquestion_id_bool":
        body["subanswers"][1]["id"] = True
    else:
        raise AssertionError(name)
    return body


S4_MUTATION_FIELDS = {
    "append_answer": "answer",
    "delete_answer": "answer",
    "rewrite_answer": "answer",
    "reorder_subanswers": "subanswers[0].id",
    "clear_top_claims": "claims",
    "duplicate_top_claim": "claims",
    "misbind_ownership": "subanswers[0].claims[0].subquestion_id",
    "missing_citation": "citations",
    "rewrite_subquestion_id_bool": "subanswers[1].id",
}


@pytest.mark.parametrize("mutation,field", S4_MUTATION_FIELDS.items())
def test_s4_response_copy_mutations_fail_with_fields(client, mutation, field):
    case = case_by_id("S4")
    original = raw_answer(client, case)
    assert aggregate_contract.validate(original)["ok"] is True
    cards = original["citations"]
    body = _mutate_s4(mutation, deepcopy(original))
    row = check(FixedClient(body, cards), case, "rag", "none")
    assert row["ok"] is False
    assert row["contract_ok"] is False
    assert row["contract_version"] == aggregate_contract.CONTRACT_VERSION
    assert row["summary_ok"] is False
    assert row["visible_ok"] is False
    assert row["parts"] == []
    assert row["expected_parts"] == len(case["expected"])
    assert row["contract_failures"]
    assert field in row["contract_failed_fields"]
    assert holdout_acceptable(row) is False
    assert holdout_acceptable({**row, "summary_ok": True, "visible_ok": True}) is False


def test_partial_hm1_copy_mutations_keep_gap_denominator_and_block_waiver(client):
    case = case_by_id("M1")
    original = raw_answer(client, case)
    cards = original["citations"]
    good = check(FixedClient(original, cards), case, "rag", "none")
    assert good["ok"] is True and good["contract_ok"] is True
    assert holdout_acceptable(good) is True

    for mutate in (
        lambda body: body.update(claims=[]),
        lambda body: body.update(answer=body["answer"] + "\n3. 追加"),
    ):
        body = deepcopy(original)
        mutate(body)
        row = check(FixedClient(body, cards), case, "rag", "none")
        assert row["ok"] is False and row["contract_ok"] is False
        assert row["expected_parts"] == 2
        assert row["unscored_gaps"] == case["expected"].count(None) == 1
        assert row["summary_ok"] is False and row["visible_ok"] is False
        assert holdout_acceptable(row) is False
        assert holdout_acceptable({**row, "summary_ok": True, "visible_ok": True}) is False


@pytest.mark.parametrize(
    "remove,field",
    [
        (lambda body: body["subanswers"][0].pop("trace"), "subanswers[0].trace"),
        (lambda body: body["citations"][0].pop("summary"), "citations[0].summary"),
        (lambda body: body["citations"][0].pop("source"), "citations[0].source"),
    ],
)
def test_scoring_field_precheck_avoids_key_error(client, remove, field):
    case = case_by_id("M1")
    body = deepcopy(raw_answer(client, case))
    cards = body["citations"]
    remove(body)
    row = check(FixedClient(body, cards), case, "rag", "none")
    assert row["ok"] is False
    assert row["contract_ok"] is True
    assert row["summary_ok"] is False and row["visible_ok"] is False
    assert field in {error["field"] for error in row["scoring_errors"]}
    assert row["unscored_gaps"] == case["expected"].count(None)
    assert holdout_acceptable(row) is False


def test_single_missing_trace_is_a_precheck_failure(client):
    case = case_by_id("B1")
    body = deepcopy(raw_answer(client, case))
    body.pop("trace")
    row = check(FixedClient(body, []), case, "rag", "none")
    assert row["ok"] is False
    assert row["contract_ok"] is True
    assert "trace" in {error["field"] for error in row["scoring_errors"]}
    assert holdout_acceptable(row) is False
    summary = summarize([row])
    assert summary["unscored_gaps"] == 0 and summary["unsupported"] == 0


def test_holdout_acceptable_hard_gates():
    base = {
        "ok": False,
        "summary_ok": True,
        "visible_ok": True,
        "contract_ok": True,
        "parts": [{"status": "reject", "sources": []}],
    }
    assert holdout_acceptable(base) is True
    for change in (
        {"contract_ok": False},
        {"aggregate_ok": False},
        {"scoring_errors": [{"field": "trace"}]},
        {"summary_ok": False},
        {"visible_ok": False},
    ):
        assert holdout_acceptable({**base, **change}) is False
    assert holdout_acceptable(None) is False
