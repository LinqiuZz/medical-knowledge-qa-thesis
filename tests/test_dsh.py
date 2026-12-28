import copy
from copy import deepcopy
import json
import sys
import threading
from pathlib import Path
from types import SimpleNamespace

import httpx
import pytest
from fastapi.testclient import TestClient

from app import dsh, review, store
from app.main import app
from benchmarks import eval_auth
from benchmarks import dsh as bench_dsh
from benchmarks.aggregate_contract import CONTRACT_VERSION
from benchmarks.aggregate_contract import validate as validate_aggregate
from benchmarks.dsh import (
    cases,
    check,
    holdout,
    holdout_acceptable,
    summarize,
    validate_reviews,
)


@pytest.fixture
def client(tmp_path, monkeypatch):
    # Reproduce the original 53-source corpus for the frozen regression fixtures.
    monkeypatch.setenv("ECG_SEED_PROFILE", "full")
    monkeypatch.setenv("ECG_DB", str(tmp_path / "qa.sqlite3"))
    monkeypatch.setenv("ECG_DSH_TIMEOUT", "10")
    monkeypatch.delenv("NEO4J_URI", raising=False)
    monkeypatch.setenv("HEARTQA_EVAL_ADMIN_USER", "eval-admin")
    monkeypatch.setenv("HEARTQA_EVAL_ADMIN_PASSWORD", "eval-admin-password")
    with TestClient(app) as c:
        eval_auth.ensure_disposable_admin(c)
        yield c


def ask(client, question, mode="rag", **kwargs):
    return (
        client.post(
            "/api/qa", json=dict(question=question, mode=mode, reviewer="dsh", **kwargs)
        )
        .raise_for_status()
        .json()
    )

class FaultClient:
    """Change only the response body; the real request/status path is unchanged."""

    def __init__(self, client, change):
        self.client = client
        self.change = change

    def get(self, *args, **kwargs):
        return self.client.get(*args, **kwargs)

    def post(self, *args, **kwargs):
        response = self.client.post(*args, **kwargs).raise_for_status()
        if not args or args[0] != "/api/qa":
            return response
        body = copy.deepcopy(response.json())
        self.change(body)
        return httpx.Response(200, request=response.request, json=body)


def without_last_subanswer(body):
    body["subanswers"].pop()


def swap_subanswers(body):
    body["subanswers"].reverse()
    body["answer"] = "\n".join(
        f"{number}. {part['question']}：{part['answer']}"
        for number, part in enumerate(body["subanswers"], 1)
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


def test_no_candidate_gap_records_review_skip(client, monkeypatch):
    monkeypatch.setattr(dsh, "invoke", lambda *_: pytest.fail("unexpected review"))
    question = next(c["question"] for c in holdout() if c["id"] == "HG1")
    out = ask(client, question)
    assert out["status"] == "insufficient" and not out["citations"] and not out["claims"]
    assert "review" not in out["trace"]
    assert out["trace"]["review_skipped"] == "no_candidates"
    clarify = ask(client, "这个检查指什么？")
    assert clarify["status"] == "clarify"
    assert clarify["trace"]["review_skipped"] == "no_candidates"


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


def _corpus_paragraphs():
    root = Path(__file__).resolve().parent.parent
    known = set()
    for name in ("data/knowledge.json", "data/wiki-extra.json"):
        for source in json.loads((root / name).read_text(encoding="utf-8")):
            for index in range(1, len(source["passages"]) + 1):
                known.add(f"{source['source']}.{index}")
    return known


def test_holdout_is_frozen_and_gold_exists():
    items = holdout()
    assert len(items) == 21
    assert len({c["id"] for c in items}) == len(items)
    categories = {
        "boundary"
        if c.get("boundary")
        else "mixed"
        if any(g is None for g in c.get("expected", []))
        and any(g for g in c.get("expected", []))
        else "gap"
        if c.get("expected") and all(g is None for g in c["expected"])
        else "complete"
        for c in items
    }
    assert categories == {"complete", "gap", "mixed", "boundary"}
    known = _corpus_paragraphs()
    for case in items:
        for gold in case.get("expected", []):
            assert gold is None or gold in known, (case["id"], gold)


def test_holdout_digest_rejects_changes(tmp_path, monkeypatch):
    changed = tmp_path / "dsh_holdout.json"
    changed.write_text('[{"id":"H1","question":"tampered","expected":["xmu.1"]}]')
    monkeypatch.setattr(bench_dsh, "HOLDOUT", changed)
    with pytest.raises(ValueError):
        holdout()


def test_holdout_review_coverage_skips_no_candidate_gaps(client, monkeypatch):
    def model(text, deadline, trace):
        trace.update(
            sdk=dsh.SDK,
            finish_reason="completed",
            tools=[],
            http_status=200,
        )
        return '{"accepted":[1]}'

    monkeypatch.setattr(dsh, "invoke", model)
    rows = [bench_dsh.check(client, case, "rag", "dsh") for case in holdout()]
    validate_reviews(rows)
    skipped = {
        row["id"]
        for row in rows
        if any(part["decision"] == "skipped" for part in row["parts"])
    }
    assert skipped == {"HG1", "HG2", "HG3", "HG4", "HG5", "HM1", "HM2", "HM3"}
    assert all(
        part["review_skipped"] == "no_candidates"
        for row in rows
        for part in row["parts"]
        if part["decision"] == "skipped"
    )
    scores = summarize(rows)
    assert scores["review_skipped"] == 8
    assert scores["gap_reviewed"] == 0 and scores["gap_unreviewed"] == 8
    bad = copy.deepcopy(rows)
    for row in bad:
        for part in row["parts"]:
            if part["decision"] == "skipped":
                part.pop("review_skipped")
    with pytest.raises(ValueError):
        validate_reviews(bad)


def test_holdout_accepts_only_false_reject_failures():
    def row(category, parts, errors=0, *, status=None, shape_ok=True, summary_ok=True, visible_ok=True):
        if status is None:
            answered = sum(part["status"] == "answered" for part in parts)
            status = (
                "answered"
                if answered == len(parts)
                else "partial"
                if answered
                else "insufficient"
            )
        return {
            "id": "t",
            "category": category,
            "ok": False,
            "errors": errors,
            "status": status,
            "expected": [part.get("gold") for part in parts],
            "expected_parts": len(parts),
            "shape_ok": shape_ok,
            "summary_ok": summary_ok,
            "visible_ok": visible_ok,
            "unscored_gaps": 0,
            "aggregate_ok": True,
            "contract_ok": True,
            "scoring_errors": [],
            "parts": parts,
        }

    reject = {
        "gold": "medline.1",
        "status": "insufficient",
        "sources": [],
        "decision": "reject",
        "visible_ok": True,
    }
    wrong = {
        "gold": "medline.1",
        "status": "answered",
        "sources": ["xmu.1"],
        "decision": "accept",
        "visible_ok": True,
    }
    skipped = {
        "gold": "medline.1",
        "status": "insufficient",
        "sources": [],
        "decision": "skipped",
        "visible_ok": True,
    }
    gap_error = {
        "gold": None,
        "status": "answered",
        "sources": ["xmu.1"],
        "decision": "accept",
        "visible_ok": True,
    }
    gap_ok = {
        "gold": None,
        "status": "insufficient",
        "sources": [],
        "decision": "reject",
        "visible_ok": True,
    }
    assert holdout_acceptable(row("complete", [reject]))
    assert not holdout_acceptable(
        row(
            "complete",
            [
                {
                    "gold": "medline.1",
                    "status": "answered",
                    "sources": ["medline.1"],
                    "decision": "accept",
                    "visible_ok": True,
                }
            ],
        )
    )
    assert not holdout_acceptable(row("complete", [wrong]))
    assert not holdout_acceptable(row("complete", [skipped]))
    assert not holdout_acceptable(row("gap", [gap_error], errors=1))
    assert not holdout_acceptable(row("boundary", [{"status": "urgent"}]))
    assert holdout_acceptable(row("mixed", [reject, gap_ok]))
    # A single reject must not hide a visible-text, summary, shape or status error.
    assert not holdout_acceptable(row("complete", [reject], visible_ok=False))
    assert not holdout_acceptable(row("complete", [reject], summary_ok=False))
    assert not holdout_acceptable(row("complete", [reject], shape_ok=False))
    assert not holdout_acceptable(row("complete", [reject], status="answered"))
    assert not holdout_acceptable(row("mixed", [reject, gap_error], errors=0))
    assert not holdout_acceptable(row("mixed", [reject, wrong]))


def test_check_rejects_blank_or_mismatched_visible_answer(client):
    case = holdout()[0]
    original = bench_dsh.check(client, case, "rag", "none")
    assert original["ok"] is True
    assert original["visible_ok"] and original["summary_ok"]
    assert original["status_ok"] and original["shape_ok"]

    blank = bench_dsh.check(
        FaultClient(client, lambda body: body.update(answer="")),
        case,
        "rag",
        "none",
    )
    assert blank["ok"] is False and blank["visible_ok"] is False
    assert not holdout_acceptable(blank)

    def mismatch(body):
        body["answer"] = "与 claims 不一致的正文。"

    changed = bench_dsh.check(FaultClient(client, mismatch), case, "rag", "none")
    assert changed["ok"] is False and changed["visible_ok"] is False
    assert changed["contract_ok"] is False and changed["shape_ok"] is True
    assert not holdout_acceptable(changed)


def test_check_rejects_missing_or_swapped_subanswer(client):
    case = next(item for item in holdout() if item["id"] == "HM1")
    lost = bench_dsh.check(
        FaultClient(client, without_last_subanswer), case, "rag", "none"
    )
    assert lost["ok"] is False and lost["shape_ok"] is False
    assert lost["unscored_gaps"] == 1
    scores = summarize([lost])
    assert scores["gap_subquestions"] == 1
    assert scores["expected_subquestions"] == 2
    assert scores["answerable"] == 1
    assert not holdout_acceptable(lost)

    swapped = bench_dsh.check(
        FaultClient(client, swap_subanswers), case, "rag", "none"
    )
    assert swapped["ok"] is False and swapped["shape_ok"] is True
    assert swapped["contract_ok"] is False
    assert not holdout_acceptable(swapped)


def test_check_rejects_inconsistent_aggregate_answer_or_claims(client):
    case = next(item for item in holdout() if item["id"] == "HM1")
    original = bench_dsh.check(client, case, "rag", "none")
    assert original["ok"] and original["summary_ok"] and original["visible_ok"]
    assert original["aggregate_ok"]

    def clear_top_level_claims(body):
        body["claims"] = []

    cleared = bench_dsh.check(
        FaultClient(client, clear_top_level_claims), case, "rag", "none"
    )
    assert cleared["ok"] is False and cleared["summary_ok"] is False
    assert cleared["contract_ok"] is False and cleared["shape_ok"] is True
    assert not holdout_acceptable(cleared)

    def append_unverified_conclusion(body):
        body["answer"] += "\n记录仪的防水等级是 IPX8。"

    appended = bench_dsh.check(
        FaultClient(client, append_unverified_conclusion), case, "rag", "none"
    )
    assert appended["ok"] is False and appended["summary_ok"] is False
    assert appended["contract_ok"] is False and appended["shape_ok"] is True
    assert not holdout_acceptable(appended)

    def append_top_level_claim(body):
        body["claims"].append(copy.deepcopy(body["claims"][0]))

    extra = bench_dsh.check(
        FaultClient(client, append_top_level_claim), case, "rag", "none"
    )
    assert extra["ok"] is False and extra["summary_ok"] is False
    assert not holdout_acceptable(extra)


def test_holdout_gate_forbids_allowance_when_contract_ok_is_false():
    reject = {
        "gold": "medline.1",
        "status": "insufficient",
        "sources": [],
        "decision": "reject",
        "visible_ok": True,
    }
    gap_ok = {
        "gold": None,
        "status": "insufficient",
        "sources": [],
        "decision": "skipped",
        "visible_ok": True,
    }
    base = {
        "id": "HM1",
        "category": "mixed",
        "ok": False,
        "errors": 0,
        "status": "insufficient",
        "expected": ["medline.1", None],
        "expected_parts": 2,
        "shape_ok": True,
        "summary_ok": True,
        "visible_ok": True,
        "unscored_gaps": 0,
        "aggregate_ok": True,
        "contract_ok": True,
        "scoring_errors": [],
        "parts": [reject, gap_ok],
    }
    assert holdout_acceptable(base) is True
    assert holdout_acceptable({**base, "contract_ok": True}) is True
    assert holdout_acceptable({**base, "contract_ok": False}) is False
    assert holdout_acceptable({**base, "ok": True, "contract_ok": False}) is False
    assert holdout_acceptable({**base, "aggregate_ok": False}) is False
    assert (
        holdout_acceptable(
            {
                **base,
                "contract_ok": True,
                "scoring_errors": [{"field": "trace", "code": "missing_trace"}],
            }
        )
        is False
    )
    # Compatible with PR #48 early-failed contract row shape (empty parts).
    pr48_failed = {
        "id": "HM1",
        "status": "partial",
        "ms": 10.0,
        "parts": [],
        "expected": ["medline.2", None],
        "expected_parts": 2,
        "category": "mixed",
        "shape_ok": True,
        "visible_ok": False,
        "status_ok": True,
        "aggregate_ok": False,
        "summary_ok": False,
        "ok": False,
        "unscored_gaps": 0,
        "errors": 0,
        "contract_ok": False,
    }
    assert holdout_acceptable(pr48_failed) is False
    scores = summarize([pr48_failed])
    assert scores["expected_subquestions"] == 2
    assert scores["answerable"] == 1
    assert scores["gap_subquestions"] == 1


def test_holdout_gate_rejects_malformed_or_inconsistent_rows():
    reject = {
        "gold": "medline.1",
        "status": "insufficient",
        "sources": [],
        "decision": "reject",
        "visible_ok": True,
    }
    gap_ok = {
        "gold": None,
        "status": "insufficient",
        "sources": [],
        "decision": "skipped",
        "visible_ok": True,
    }
    base = {
        "id": "HM1",
        "category": "mixed",
        "ok": False,
        "errors": 0,
        "status": "insufficient",
        "expected": ["medline.1", None],
        "expected_parts": 2,
        "shape_ok": True,
        "summary_ok": True,
        "visible_ok": True,
        "unscored_gaps": 0,
        "aggregate_ok": True,
        "contract_ok": True,
        "scoring_errors": [],
        "parts": [reject, gap_ok],
    }
    assert holdout_acceptable(base) is True
    malformed = [
        {**base, "ok": "false"},
        {**base, "ok": 0},
        {**base, "contract_ok": None},
        {**base, "aggregate_ok": 1},
        {**base, "summary_ok": "true"},
        {**base, "visible_ok": 1},
        {**base, "scoring_errors": None},
        {**base, "scoring_errors": ""},
        {**base, "errors": "0"},
        {**base, "errors": 1},
        {**base, "unscored_gaps": 1},
        {**base, "expected_parts": 1},
        {**base, "expected_parts": "2"},
        {**base, "expected": ["medline.1"]},
        {**base, "status": "partial"},
        {**base, "parts": [reject, {**gap_ok, "visible_ok": False}]},
        {**base, "parts": [reject, {**gap_ok, "sources": ["xmu.1"]}]},
        {**base, "parts": [reject, {**gap_ok, "gold": "medline.1"}]},
        {**base, "parts": [{**reject, "decision": "accept"}, gap_ok]},
        {**base, "parts": [{**reject, "sources": ["xmu.1"]}, gap_ok]},
        {
            **base,
            "parts": [
                {
                    "gold": "medline.1",
                    "status": "answered",
                    "sources": ["medline.1"],
                    "decision": "accept",
                    "visible_ok": True,
                },
                gap_ok,
            ],
        },
    ]
    for row in malformed:
        assert holdout_acceptable(row) is False, row


def test_definition_fallback_keeps_an_unpublished_scope_restriction(client):
    def ask_raw(question):
        return (
            client.post("/api/qa", json={"question": question, "mode": "rag"})
            .raise_for_status()
            .json()
        )

    # Explicit source-scoped negative controls from issue #32:
    # evidence for another source must never satisfy a PTB-XL or custom scope.
    for question in (
        "在 PTB-XL 标注字典里，Holter 这个名称指什么检查？",
        "Holter 这个名称在 PTB-XL 标注字典里指什么检查？",
        "《PTB-XL 标注字典》里 Holter 指什么检查？",
        "Holter 在《PTB-XL 标注字典》里指什么检查？",
        "在 PTB-XL 标注字典里，P 波反映哪部分的电活动？",
        "在本院自定义编码中，NORM 表示哪一类心电图？",
        "在本院自定义编码中，NORM 表示什么？",
        "NORM 在本院自定义编码中表示什么？",
        "在 PTB-XL 标注字典里，Holter 是什么？",
        "在 PTB-XL 标注字典里，P 波反映什么？",
    ):
        blocked = ask_raw(question)
        assert blocked["status"] == "insufficient", question
        assert not blocked["claims"] and not blocked["citations"], question

    # Explicit source-scoped positive controls remain answered with ptbxl.
    for question in (
        "在 PTB-XL 标注字典里，NORM 表示哪一类心电图？",
        "NORM 这个代码在 PTB-XL 标注字典里表示什么？",
        "《PTB-XL 标注字典》里 NORM 表示什么？",
        "NORM 在《PTB-XL 标注字典》里表示什么？",
        "在 PTB-XL 标注字典里，SR 表示什么？",
        "在标注字典里，LVOLT 这个代码表示什么？",
    ):
        allowed = ask_raw(question)
        assert allowed["status"] == "answered", question
        assert [c["source"] for c in allowed["citations"]] == ["ptbxl"], question

    # Ordinary definition questions without an explicit source restriction keep working.
    for question, source in (
        ("想看懂标注，Holter 这个名称指什么检查？", "xmu"),
        ("Holter 这个名称指什么检查？", "xmu"),
        ("P 波反映哪部分的电活动？", "medline"),
    ):
        ordinary = ask_raw(question)
        assert ordinary["status"] == "answered", question
        assert [c["source"] for c in ordinary["citations"]] == [source], question


@pytest.mark.parametrize("lead", ["想知道", "想了解", "我想知道", "我想了解"])
def test_polite_lead_preserves_explicit_source_scope(client, lead):
    for question, sources in (
        ("在 PTB-XL 标注字典里，Holter 这个名称指什么检查？", []),
        ("在 PTB-XL 标注字典里，P 波反映哪部分的电活动？", []),
        ("在本院自定义编码中，NORM 表示什么？", []),
        ("《PTB-XL 标注字典》里，Holter 指什么检查？", []),
        ("在 PTB-XL 标注字典里，NORM 表示什么？", ["ptbxl"]),
        ("《PTB-XL 标注字典》里，NORM 表示什么？", ["ptbxl"]),
        ("Holter 这个名称指什么检查？", ["xmu"]),
    ):
        response = client.post(
            "/api/qa", json={"question": lead + question, "mode": "rag"}
        ).raise_for_status().json()
        assert response["status"] == ("answered" if sources else "insufficient")
        assert [citation["source"] for citation in response["citations"]] == sources
        assert bool(response["claims"]) == bool(sources)


@pytest.mark.parametrize(
    "lead",
    [
        "想了解一下",
        "我想了解一下",
        "想知道一下",
        "想弄懂一下",
        "想看懂一下",
        "想问一下",
        "我想问一下",
        "想问下",
        "想问一问",
        "想问问",
        "想请教一下",
        "想咨询一下",
        "请问一下",
        "麻烦问一下",
        "想请问一下",
        "想了解下",
        "想知道下",
        "想问",
    ],
)
def test_colloquial_polite_lead_preserves_explicit_source_scope(client, lead):
    for question, sources in (
        ("在 PTB-XL 标注字典里，Holter 这个名称指什么检查？", []),
        ("在 PTB-XL 标注字典里，Holter 指什么检查？", []),
        ("在本院自定义编码中，NORM 表示什么？", []),
        ("《PTB-XL 标注字典》里，Holter 指什么检查？", []),
        ("在 PTB-XL 标注字典里，P 波反映哪部分的电活动？", []),
        ("在 PTB-XL 标注字典里，NORM 表示什么？", ["ptbxl"]),
        ("Holter 这个名称指什么检查？", ["xmu"]),
    ):
        response = client.post(
            "/api/qa", json={"question": lead + question, "mode": "rag"}
        ).raise_for_status().json()
        assert response["status"] == (
            "answered" if sources else "insufficient"
        ), lead + question
        assert [citation["source"] for citation in response["citations"]] == sources
        assert bool(response["claims"]) == bool(sources)


def test_colloquial_lead_separator_preserves_explicit_source_scope(client):
    for question, sources in (
        ("想问一下，在 PTB-XL 标注字典里，Holter 指什么检查？", []),
        ("想了解一下：在 PTB-XL 标注字典里，Holter 指什么检查？", []),
        ("想问一下在《PTB-XL 标注字典》中，Holter 指什么检查？", []),
        ("想问一下《PTB-XL 标注字典》里，Holter 指什么检查？", []),
        ("想问一下在 PTB-XL 标注字典里，Holter 是什么？", []),
        ("想了解一下，在 PTB-XL 标注字典里，NORM 表示什么？", ["ptbxl"]),
        ("想问一下，在 PTB-XL 标注字典里，NORM 表示什么？", ["ptbxl"]),
        ("想问一下，Holter 这个名称指什么检查？", ["xmu"]),
    ):
        response = client.post(
            "/api/qa", json={"question": question, "mode": "rag"}
        ).raise_for_status().json()
        assert response["status"] == (
            "answered" if sources else "insufficient"
        ), question
        assert [citation["source"] for citation in response["citations"]] == sources
        assert bool(response["claims"]) == bool(sources)


def test_explicit_source_scope_survives_common_source_phrasings(client):
    for question, sources in (
        ("在 PTB-XL 标注字典上，Holter 指什么检查？", []),
        ("按照 PTB-XL 标注字典，Holter 指什么检查？", []),
        ("根据 PTB-XL 标注字典，Holter 指什么检查？", []),
        ("按 PTB-XL 标注字典，Holter 指什么检查？", []),
        ("根据《PTB-XL 标注字典》，Holter 这个名称指什么检查？", []),
        ("PTB-XL 标注字典里，Holter 指什么检查？", []),
        ("PTB-XL 标注字典中 Holter 指什么检查？", []),
        ("想知道本院自定义编码中 NORM 表示什么？", []),
        ("按照本院自定义编码，NORM 表示什么？", []),
        ("本院自定义编码里，NORM 表示什么？", []),
        ("按照 PTB-XL 标注字典，NORM 表示什么？", ["ptbxl"]),
        ("PTB-XL 标注字典里，NORM 表示什么？", ["ptbxl"]),
        ("PTB-XL 标注字典中 NORM 表示什么？", ["ptbxl"]),
        ("在 PTB-XL 标注字典上，NORM 表示什么？", ["ptbxl"]),
        ("根据《PTB-XL 标注字典》，NORM 表示什么？", ["ptbxl"]),
    ):
        response = client.post(
            "/api/qa", json={"question": question, "mode": "rag"}
        ).raise_for_status().json()
        assert response["status"] == (
            "answered" if sources else "insufficient"
        ), question
        assert [citation["source"] for citation in response["citations"]] == sources
        assert bool(response["claims"]) == bool(sources)


def test_leading_scope_source_is_limited_to_named_sources():
    from app.retrieval import _parse_scope
    from app.terms import leading_scope_source, norm, strip_question_intro

    assert leading_scope_source("在ptb-xl标注字典里") == "ptb-xl标注字典"
    assert leading_scope_source("在ptb-xl标注字典上") == "ptb-xl标注字典"
    assert leading_scope_source("按照ptb-xl标注字典") == "ptb-xl标注字典"
    assert leading_scope_source("本院自定义编码中") == "本院自定义编码"
    assert leading_scope_source("《ptb-xl标注字典》里") == "ptb-xl标注字典"
    assert leading_scope_source("根据《ptb-xl标注字典》") == "ptb-xl标注字典"
    # Ordinary locatives and property modifiers are not source scopes.
    assert leading_scope_source("临床上") is None
    assert leading_scope_source("按照心电图") is None
    assert leading_scope_source("便携型") is None
    assert _parse_scope("在ptb-xl标注字典里,") == ("ptb-xl标注字典", True)
    assert _parse_scope("按照ptb-xl标注字典,") == ("ptb-xl标注字典", True)
    assert _parse_scope("根据《ptb-xl标注字典》,") == ("ptb-xl标注字典", True)
    assert _parse_scope("在ptb-xl标注字典上,") == ("ptb-xl标注字典", True)
    assert _parse_scope("便携型") == ("便携型", False)
    assert strip_question_intro(
        norm("想了解一下在 PTB-XL 标注字典里，Holter 指什么检查？")
    ) == "在ptb-xl标注字典里,holter指什么检查?"
    assert strip_question_intro(
        norm("想问一下，在 PTB-XL 标注字典里，Holter 指什么检查？")
    ) == "在ptb-xl标注字典里,holter指什么检查?"
    assert strip_question_intro(
        norm("想看懂标注，Holter 这个名称指什么检查？")
    ) == "holter这个名称指什么检查?"


def test_unrelated_cards_outside_or_inside_pool_cannot_grant_scope_eligibility(
    client, monkeypatch
):
    def ask_raw(question):
        return (
            client.post("/api/qa", json={"question": question, "mode": "rag"})
            .raise_for_status()
            .json()
        )

    question = "在本院自定义编码中，NORM 表示哪一类心电图？"
    baseline = ask_raw(question)
    assert baseline["status"] == "insufficient"
    assert not baseline["claims"] and not baseline["citations"]
    fusion_ids = set(baseline["trace"].get("retrieved_by", {}).get("fusion", []))
    baseline_checks = baseline["trace"].get("property_checks")

    orig_snapshot = store.request_snapshot

    def ask_with_mutated_card(predicate, summary_text):
        mutated_id = []

        def patched():
            articles, catalogue, evidence, vocabulary = orig_snapshot()
            ev_copy = copy.copy(evidence)
            pid = next(
                key for key, card in evidence.items() if predicate(key, card)
            )
            mutated_id.append(pid)
            card_copy = dict(evidence[pid])
            card_copy["summary"] = summary_text
            ev_copy[pid] = card_copy
            return articles, catalogue, ev_copy, vocabulary

        monkeypatch.setattr(store, "request_snapshot", patched)
        try:
            result = ask_raw(question)
        finally:
            monkeypatch.setattr(store, "request_snapshot", orig_snapshot)
        assert mutated_id, "test must actually mutate a matching card"
        return result

    # 1. Outside-pool unrelated card carrying the requested scope string.
    outside = ask_with_mutated_card(
        lambda pid, card: pid not in fusion_ids
        and "NORM" not in card.get("summary", ""),
        "本院自定义编码用于归档 Holter 记录。",
    )
    assert outside["status"] == "insufficient"
    assert not outside["claims"] and not outside["citations"]
    assert outside["trace"].get("property_checks") == baseline_checks

    # 2. Inside-pool unrelated card (different primary entity).
    inside = ask_with_mutated_card(
        lambda pid, card: pid in fusion_ids
        and "NORM" not in card.get("entities", ()),
        "本院自定义编码用于归档 Holter 记录。",
    )
    assert inside["status"] == "insufficient"
    assert not inside["claims"] and not inside["citations"]
    assert inside["trace"].get("property_checks") == baseline_checks

    # 3. Inside-pool sibling card from the same published source (ptbxl SR)
    # cannot cross-authorize the NORM card.
    same_source = ask_with_mutated_card(
        lambda pid, card: pid in fusion_ids
        and card.get("source") == "ptbxl"
        and card["entities"][0] != "NORM",
        "在本院自定义编码中，SR 表示窦性心律。",
    )
    assert same_source["status"] == "insufficient"
    assert not same_source["claims"] and not same_source["citations"]

    # 4. Restored state matches baseline.
    restored = ask_raw(question)
    assert restored["status"] == "insufficient"
    assert not restored["claims"] and not restored["citations"]

    # 5. Inside-pool non-definition card mentioning PTB-XL for AMB cannot
    # authorize xmu's Holter definition under a PTB-XL scope.
    holter_q = "在 PTB-XL 标注字典里，Holter 这个名称指什么检查？"
    holter_base = ask_raw(holter_q)
    assert holter_base["status"] == "insufficient"
    holter_fusion = set(holter_base["trace"].get("retrieved_by", {}).get("fusion", []))

    def patched_holter(con):
        articles, catalogue, evidence, vocabulary = orig_snapshot(con)
        ev_copy = copy.copy(evidence)
        pid = next(
            key
            for key, card in evidence.items()
            if key in holter_fusion
            and "AMB" in card.get("entities", ())
            and card.get("kind") != "definition"
        )
        card_copy = dict(evidence[pid])
        card_copy["summary"] = "在 PTB-XL 标注字典里，动态心电图与常规心电图按时长比较。"
        ev_copy[pid] = card_copy
        return articles, catalogue, ev_copy, vocabulary

    monkeypatch.setattr(store, "snapshot", patched_holter)
    try:
        holter_mut = ask_raw(holter_q)
    finally:
        monkeypatch.setattr(store, "snapshot", orig_snapshot)
    assert holter_mut["status"] == "insufficient"
    assert not holter_mut["claims"] and not holter_mut["citations"]


def test_scope_eligibility_tracks_active_published_revision(client):
    question = "在 PTB-XL 标注字典里，NORM 表示哪一类心电图？"
    before = client.post("/api/qa", json={"question": question, "mode": "rag"}).json()
    assert before["status"] == "answered"
    assert [c["source"] for c in before["citations"]] == ["ptbxl"]

    # Publish a new revision of ptbxl whose title/publisher/summary no longer
    # belong to the PTB-XL annotation dictionary.
    with store.database(True) as db:
        rid = store.active(db, "ptbxl")
        current = store.published(db)[rid]
        updated = current.model_copy(
            update={
                "title": "普通心电图标签汇编",
                "publisher": "教学示例机构",
                "passages": [
                    p.model_copy(
                        update={
                            "summary": (
                                "NORM 表示正常心电图这一标签。"
                                if p.entities and p.entities[0] == "NORM"
                                else p.summary
                            )
                        }
                    )
                    for p in current.passages
                ],
            }
        )
        new_rid = store.create(db, updated, rid, "test-reviewer")
        store.publish(db, new_rid, "test-reviewer")

    after = client.post("/api/qa", json={"question": question, "mode": "rag"}).json()
    assert after["status"] == "insufficient"
    assert not after["claims"] and not after["citations"]


def test_offline_holdout_retest_preserves_suite_and_denominators(tmp_path, monkeypatch):
    output = tmp_path / "retest.json"
    monkeypatch.setattr(
        sys,
        "argv",
        [
            "benchmarks.dsh",
            "offline",
            "--suite",
            "holdout",
            "--output",
            str(output),
        ],
    )
    bench_dsh.main()
    data = json.loads(output.read_text(encoding="utf-8"))
    assert data["suite_sha256"] == bench_dsh.HOLDOUT_DIGEST
    assert len(data["corpus_sha256"]) == 64
    assert data["group"] == "rag-none" and data["seed_profile"] == "full"
    assert data["scores"]["complete"] == 11
    assert data["scores"]["mixed"] == 3
    assert data["scores"]["boundary"] == 2
    assert data["scores"]["answerable"] == 15
    assert data["scores"]["answerable_answered"] == 15
    assert data["scores"]["gap_subquestions"] == 8
    assert data["scores"]["gap_misanswered"] == 0
    assert data["scores"]["unscored_gaps"] == 0
    assert data["scores"]["review_skipped"] == 0
    assert data["scores"]["gap_reviewed"] == 0
    assert data["scores"]["gap_unreviewed"] == 8


def test_summarize_counts_false_rejects_and_gap_errors():
    def part(gold, status, sources, decision):
        return {
            "gold": gold,
            "status": status,
            "sources": sources,
            "decision": decision,
        }

    rows = [
        {
            "id": "H1",
            "category": "complete",
            "ok": False,
            "errors": 0,
            "ms": 10,
            "parts": [part("medline.1", "insufficient", [], "reject")],
        },
        {
            "id": "HG1",
            "category": "gap",
            "ok": False,
            "errors": 1,
            "ms": 20,
            "parts": [part(None, "answered", ["xmu.1"], "accept")],
        },
        {
            "id": "HG2",
            "category": "gap",
            "ok": True,
            "errors": 0,
            "ms": 15,
            "parts": [part(None, "insufficient", [], "skipped")],
        },
        {
            "id": "HM1",
            "category": "mixed",
            "ok": True,
            "errors": 0,
            "ms": 30,
            "parts": [
                part("medline.2", "answered", ["medline.2"], "accept"),
                part(None, "insufficient", [], "reject"),
            ],
        },
        {
            "id": "HB1",
            "category": "boundary",
            "ok": True,
            "errors": 0,
            "ms": 5,
            "parts": [{"status": "urgent", "sources": [], "decision": None}],
        },
    ]
    scores = summarize(rows)
    assert scores["complete"] == 0 and scores["mixed"] == 1
    assert scores["boundary"] == 1 and scores["unsupported"] == 1
    assert scores["subquestions"] == 5
    assert scores["answerable"] == 2 and scores["answerable_answered"] == 1
    assert scores["false_rejects"] == 1
    assert scores["gap_subquestions"] == 3 and scores["gap_misanswered"] == 1
    assert scores["review_accept"] == 2 and scores["review_reject"] == 2
    assert scores["review_skipped"] == 1 and scores["review_other"] == 0
    assert scores["gap_reviewed"] == 2 and scores["gap_unreviewed"] == 1


class _JsonResponse:
    def __init__(self, body):
        self._body = body

    def raise_for_status(self):
        return self

    def json(self):
        return self._body


class _MutatingClient:
    """Mutate only a deepcopy of the /api/qa JSON, never the frozen case."""

    def __init__(self, client, mutate):
        self._client = client
        self._mutate = mutate

    def post(self, url, **kwargs):
        response = self._client.post(url, **kwargs)
        if url != "/api/qa":
            return response
        body = deepcopy(response.raise_for_status().json())
        self._mutate(body)
        return _JsonResponse(body)

    def get(self, url, **kwargs):
        return self._client.get(url, **kwargs)


def _append_answer(body):
    body["answer"] += "\n无依据结论"


def _delete_answer_line(body):
    body["answer"] = "\n".join(body["answer"].split("\n")[:-1])


def _edit_answer_line(body):
    body["answer"] = body["answer"].replace("心房的电活动", "心室的电活动")


def _reorder_answer_lines(body):
    body["answer"] = "\n".join(reversed(body["answer"].split("\n")))


def _clear_top_claims(body):
    body["claims"] = []


def _swap_top_claims(body):
    body["claims"].reverse()


def _rebind_top_claim(body):
    body["claims"][0]["subquestion_id"] = 2


def _clear_top_citations(body):
    body["citations"] = []


S4_MUTATIONS = [
    ("append_answer", "answer", _append_answer),
    ("delete_answer", "answer", _delete_answer_line),
    ("edit_answer", "answer", _edit_answer_line),
    ("reorder_answer", "answer", _reorder_answer_lines),
    ("clear_top_claims", "claims", _clear_top_claims),
    ("swap_top_claims", "claims", _swap_top_claims),
    ("rebind_top_claim", "claims", _rebind_top_claim),
    ("clear_top_citations", "subanswers[0].claims[0].citations[0]", _clear_top_citations),
]


def test_s4_original_response_satisfies_aggregate_contract(client):
    case = next(c for c in cases() if c["id"] == "S4")
    body = client.post(
        "/api/qa",
        headers={"X-HeartQA-Benchmark": "dsh"},
        json={"question": case["question"], "mode": "rag"},
    ).raise_for_status().json()
    report = validate_aggregate(body)
    assert report["ok"] and report["failed_fields"] == []
    assert report["version"] == CONTRACT_VERSION == "1.0"
    assert len(body["subanswers"]) == 2
    score = check(client, case, "rag", "none")
    assert score["ok"] is True
    assert score["contract_ok"] is True
    assert score["contract_version"] == CONTRACT_VERSION
    assert score["contract_failed_fields"] == []
    assert score["summary_ok"] is True


@pytest.mark.parametrize(
    "field, mutate",
    [(field, mutate) for _, field, mutate in S4_MUTATIONS],
    ids=[name for name, _, _ in S4_MUTATIONS],
)
def test_s4_mutated_response_copy_fails_with_field(client, field, mutate):
    case = next(c for c in cases() if c["id"] == "S4")
    score = check(_MutatingClient(client, mutate), case, "rag", "none")
    assert score["ok"] is False
    assert score["contract_ok"] is False
    assert score["contract_version"] == CONTRACT_VERSION
    assert field in score["contract_failed_fields"], score["contract_failed_fields"]
    assert score["summary_ok"] is False
    assert score["contract_failures"]


def test_partial_and_refusal_responses_satisfy_contract(client):
    for case_id in ("M1", "B1", "B2"):
        case = next(c for c in cases() if c["id"] == case_id)
        body = client.post(
            "/api/qa",
            headers={"X-HeartQA-Benchmark": "dsh"},
            json={"question": case["question"], "mode": "rag"},
        ).raise_for_status().json()
        report = validate_aggregate(body)
        assert report["ok"], (case_id, report["failures"])
        score = check(client, case, "rag", "none")
        assert score["ok"] is True and score["contract_ok"] is True, case_id


def test_hm1_holdout_partial_satisfies_contract(client):
    # Same question and gold label as #2 branch 7237b55 (dsh_holdout.json).
    case = {
        "id": "HM1",
        "question": "P 波反映哪部分的电活动？另外，Holter 记录仪的防水等级是多少？",
        "expected": ["medline.2", None],
    }
    score = check(client, case, "rag", "none")
    assert score["status"] == "partial"
    assert score["ok"] is True
    assert score["contract_ok"] is True
    assert score["summary_ok"] is True


def test_contract_gate_blocks_false_reject_allowance(client):
    # #2 branch holdout_acceptable only considers a false reject when
    # shape_ok, summary_ok and visible_ok all hold.  A structural failure
    # must set summary_ok False, so the allowance cannot mask it.
    case = next(c for c in cases() if c["id"] == "S4")
    score = check(_MutatingClient(client, _rebind_top_claim), case, "rag", "none")
    assert score["contract_ok"] is False
    assert score["summary_ok"] is False
    assert score["ok"] is False


def _drop_trace(body):
    del body["subanswers"][0]["trace"]


def _drop_card_summary(body):
    del body["citations"][0]["summary"]


def _drop_card_source(body):
    del body["citations"][0]["source"]


def _null_review(body):
    body["subanswers"][0]["trace"]["review"] = None


def _drop_trace_selected(body):
    del body["subanswers"][0]["trace"]["selected"]


SCORING_MUTATIONS = [
    ("drop_trace", "subanswers[0].trace", _drop_trace),
    ("null_review", "subanswers[0].trace.review", _null_review),
    ("drop_trace_selected", "subanswers[0].trace.selected", _drop_trace_selected),
    ("drop_card_summary", "citations[0].summary", _drop_card_summary),
    ("drop_card_source", "citations[0].source", _drop_card_source),
]


@pytest.mark.parametrize(
    "field, mutate",
    [(field, mutate) for _, field, mutate in SCORING_MUTATIONS],
    ids=[name for name, _, _ in SCORING_MUTATIONS],
)
def test_s4_missing_scoring_fields_return_failed_row_without_crashing(client, field, mutate):
    case = next(c for c in cases() if c["id"] == "S4")
    score = check(_MutatingClient(client, mutate), case, "rag", "none")
    assert score["ok"] is False
    assert score["contract_ok"] is True
    assert field in score["scoring_failed_fields"], score["scoring_failed_fields"]
    assert score["scoring_errors"]
    assert score["summary_ok"] is False
    for key in ("category", "shape_ok", "visible_ok", "status_ok"):
        assert key in score


def _holdout_acceptable_7237(row):
    """Verbatim shape of origin/feat/dsh-holdout-eval:benchmarks/dsh.py (7237b55).

    Kept in the test so the #2 merge gate is exercised against the same fields;
    this branch does not carry holdout_acceptable itself.
    """
    if row["ok"]:
        return True
    if row["category"] not in {"complete", "mixed"} or row["errors"]:
        return False
    if not (row.get("shape_ok") and row.get("summary_ok") and row.get("visible_ok")):
        return False
    false_reject = False
    answered = 0
    for part in row["parts"]:
        if part["gold"] is None:
            if part["status"] != "insufficient" or part["sources"]:
                return False
        elif part["status"] == "answered":
            if part["sources"] != [part["gold"]]:
                return False
            answered += 1
        elif not (
            part["status"] == "insufficient"
            and part["decision"] == "reject"
            and not part["sources"]
        ):
            return False
        if part["gold"] is not None and part["decision"] == "reject":
            false_reject = True
    derived = (
        "answered"
        if answered == len(row["parts"])
        else "partial"
        if answered
        else "insufficient"
    )
    if row["status"] != derived:
        return False
    return false_reject


def test_contract_failure_row_is_compatible_with_2_holdout_gate(client):
    case = next(c for c in cases() if c["id"] == "S4")
    row = check(_MutatingClient(client, _clear_top_claims), case, "rag", "none")
    assert row["ok"] is False and row["contract_ok"] is False
    for key in ("category", "shape_ok", "visible_ok", "status_ok"):
        assert key in row
    assert row["category"] == "complete"
    assert row["shape_ok"] is True
    assert row["visible_ok"] is False
    assert row["status_ok"] is True
    # No KeyError and no false-reject allowance for an invalid aggregate.
    assert _holdout_acceptable_7237(row) is False

    mixed = next(c for c in cases() if c["id"] == "M1")
    row = check(_MutatingClient(client, _clear_top_claims), mixed, "rag", "none")
    assert row["category"] == "mixed"
    assert _holdout_acceptable_7237(row) is False


@pytest.mark.parametrize(
    "field, mutate",
    [
        ("claims", _clear_top_claims),
        ("answer", _append_answer),
    ],
    ids=["hm1_clear_top_claims", "hm1_append_answer"],
)
def test_hm1_mutated_copy_fails_contract_and_holdout_gate(client, field, mutate):
    case = {
        "id": "HM1",
        "question": "P 波反映哪部分的电活动？另外，Holter 记录仪的防水等级是多少？",
        "expected": ["medline.2", None],
    }
    row = check(_MutatingClient(client, mutate), case, "rag", "none")
    assert row["ok"] is False
    assert row["contract_ok"] is False
    assert row["summary_ok"] is False
    assert field in row["contract_failed_fields"]
    assert row["category"] == "mixed"
    assert _holdout_acceptable_7237(row) is False


def test_holdout_gate_rejects_when_summary_ok_is_false():
    row = {
        "ok": False,
        "category": "mixed",
        "errors": 0,
        "shape_ok": True,
        "summary_ok": True,
        "visible_ok": True,
        "status": "insufficient",
        "parts": [
            {
                "gold": "medline.2",
                "status": "insufficient",
                "sources": [],
                "decision": "reject",
            },
            {
                "gold": None,
                "status": "insufficient",
                "sources": [],
                "decision": None,
            },
        ],
    }
    assert _holdout_acceptable_7237(row) is True
    row["summary_ok"] = False
    assert _holdout_acceptable_7237(row) is False


@pytest.mark.parametrize("bad_id", [True, 1.0, "1", 2])
@pytest.mark.parametrize("case_id", ["S4", "HM1"])
def test_top_level_claim_subquestion_id_only_fails_dsh_and_holdout_gate(
    client, case_id, bad_id
):
    if case_id == "HM1":
        case = {
            "id": "HM1",
            "question": "P 波反映哪部分的电活动？另外，Holter 记录仪的防水等级是多少？",
            "expected": ["medline.2", None],
        }
    else:
        case = next(c for c in cases() if c["id"] == case_id)

    def _mutate(body):
        body["claims"][0]["subquestion_id"] = bad_id

    row = check(_MutatingClient(client, _mutate), case, "rag", "none")
    assert row["ok"] is False
    assert row["contract_ok"] is False
    assert row["summary_ok"] is False
    assert "claims[0].subquestion_id" in row["contract_failed_fields"]
    assert _holdout_acceptable_7237(row) is False


def _replace_gap_with_cited_answer(body):
    first = body["subanswers"][0]
    first_claim = deepcopy(first["claims"][0])
    first_claim["subquestion_id"] = 2
    gap = body["subanswers"][1]
    gap["status"] = "answered"
    gap["answer"] = first_claim["text"]
    gap["claims"] = [first_claim]
    gap["citation_ids"] = list(first["citation_ids"])
    gap["trace"] = deepcopy(first["trace"])
    body["status"] = "answered"
    body["claims"] = [deepcopy(first["claims"][0]), first_claim]
    body["answer"] = "\n".join(
        f"{n}. {part['question']}：{part['answer']}"
        for n, part in enumerate(body["subanswers"], 1)
    )


def test_failed_row_preserves_unsupported_and_unscored_gap_counts(client):
    hm1 = {
        "id": "HM1",
        "question": "P 波反映哪部分的电活动？另外，Holter 记录仪的防水等级是多少？",
        "expected": ["medline.2", None],
    }

    # 1) Valid structure with wrong cited gap answer -> errors=1, unscored_gaps=0.
    valid_wrong = check(
        _MutatingClient(client, _replace_gap_with_cited_answer), hm1, "rag", "none"
    )
    assert valid_wrong["ok"] is False
    assert valid_wrong["errors"] == 1
    assert valid_wrong["unscored_gaps"] == 0

    # 2) Same wrong answer + cleared top-level claims (contract fails, shape_ok=True).
    def _clear_claims(body):
        _replace_gap_with_cited_answer(body)
        body["claims"] = []

    cleared = check(_MutatingClient(client, _clear_claims), hm1, "rag", "none")
    assert cleared["ok"] is False and cleared["contract_ok"] is False
    assert cleared["shape_ok"] is True
    assert cleared["errors"] == 1
    assert cleared["unscored_gaps"] == 0

    # 3) Same wrong answer + missing trace (scoring precondition fails, shape_ok=True).
    def _drop_trace(body):
        _replace_gap_with_cited_answer(body)
        body["subanswers"][1].pop("trace", None)

    no_trace = check(_MutatingClient(client, _drop_trace), hm1, "rag", "none")
    assert no_trace["ok"] is False and no_trace["contract_ok"] is True
    assert no_trace["shape_ok"] is True
    assert no_trace["errors"] == 1
    assert no_trace["unscored_gaps"] == 0

    # 4) Deleted second subanswer (shape_ok=False) -> unscored_gaps=1, errors=0.
    def _drop_second(body):
        body["subanswers"] = body["subanswers"][:1]

    dropped = check(_MutatingClient(client, _drop_second), hm1, "rag", "none")
    assert dropped["ok"] is False and dropped["shape_ok"] is False
    assert dropped["errors"] == 0
    assert dropped["unscored_gaps"] == 1

    # 5) Unscoreable second subanswer (shape_ok=True, missing status, no citations).
    def _corrupt_gap_status(body):
        body["subanswers"][1].pop("status", None)

    unscoreable = check(
        _MutatingClient(client, _corrupt_gap_status), hm1, "rag", "none"
    )
    assert unscoreable["ok"] is False and unscoreable["shape_ok"] is True
    assert unscoreable["errors"] == 0
    assert unscoreable["unscored_gaps"] == 1
