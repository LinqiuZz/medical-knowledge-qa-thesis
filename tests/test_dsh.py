from copy import deepcopy
import json
import sys
import threading
from pathlib import Path
from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient

from app import dsh, review, store
from app.main import app
from benchmarks import eval_auth
from benchmarks.aggregate_contract import CONTRACT_VERSION
from benchmarks.aggregate_contract import validate as validate_aggregate
from benchmarks.dsh import cases, check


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
