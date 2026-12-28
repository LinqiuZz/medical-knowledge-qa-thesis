import json
from pathlib import Path
from types import SimpleNamespace

import pytest

from benchmarks.run import run_one, summarize

CASE = {
    "id": "q01",
    "question": "公开比较题",
    "passages": ["s:1", "s:2"],
    "route": "sag",
    "status": "answered",
}


@pytest.fixture(autouse=True)
def admin_env(monkeypatch):
    monkeypatch.setenv("HEARTQA_EVAL_ADMIN_USER", "eval-admin")
    monkeypatch.setenv("HEARTQA_EVAL_ADMIN_PASSWORD", "eval-admin-password")


class Client:
    def __init__(self, decision, subanswers=None):
        self.decision = decision
        self.subanswers = subanswers

    def post(self, path, json, *, headers=None):
        if path == "/api/auth/login":
            assert json == {
                "username": "eval-admin",
                "password": "eval-admin-password",
            }
            return SimpleNamespace(
                status_code=200,
                json=lambda: {
                    "account": {"role": "admin"},
                    "access_token": "test-admin-token",
                },
            )
        assert headers == {
            "Authorization": "Bearer test-admin-token",
            "X-HeartQA-Benchmark": "run",
        }
        data = {
            "status": "answered",
            "answer": "两个维度只回答一个",
            "claims": [{"text": "一", "citations": ["r.1"]}],
            "citations": [{"id": "r.1"}, {"id": "r.2"}],
            "trace": {
                "selected": "sag",
                "paths": [{"support": "r.2"}],
                "generator": "extract",
                "decision": self.decision,
                "elapsed_ms": 2,
            },
        }
        if self.subanswers is not None:
            data["subanswers"] = self.subanswers
        return SimpleNamespace(raise_for_status=lambda: None, json=lambda: data)


@pytest.mark.parametrize(
    "decision,expected_model,correct",
    [
        ({"provider": "local", "reason": "jev_key_missing", "mode": "sag"}, 0, 0),
        ({"provider": "jev", "mode": "sag", "model": "fixture"}, 1, 1),
        (
            {
                "provider": "local",
                "mode": "sag",
                "model_choice": "rag",
                "reason": "jev_low_confidence_or_no_anchor",
            },
            1,
            0,
        ),
    ],
)
def test_routing_and_evidence_denominators(decision, expected_model, correct):
    record = run_one(Client(decision), CASE, "jev", {"r.1": "s:1", "r.2": "s:2"}, 1)
    m = summarize([CASE], [record])["jev"]
    assert record["all_evidence"] == ["s:1", "s:2"] and record["claim_evidence"] == [
        "s:1"
    ]
    assert not record["complete"] and (m["covered"], m["required"]) == (1, 2)
    assert (m["model_choices_scored"], m["model_choice_correct"]) == (
        expected_model,
        correct,
    )


def test_compound_jev_records_each_route_but_has_no_subquestion_gold():
    adopted = {
        "provider": "jev",
        "mode": "sag",
        "model_choice": "sag",
        "reason": "choice",
    }
    fallback = {
        "provider": "local",
        "mode": "sag",
        "model_choice": "rag",
        "reason": "jev_low_confidence_or_no_anchor",
    }
    attempts = [
        {"mode": "sag", "status": "insufficient"},
        {"mode": "rag", "status": "answered"},
    ]
    client = Client(
        {"provider": "mixed", "reason": "per_subquestion"},
        [
            {
                "id": 1,
                "question": "第一问",
                "trace": {"selected": "rag", "decision": adopted, "attempts": attempts},
            },
            {
                "id": 2,
                "question": "第二问",
                "trace": {"selected": "sag", "decision": fallback},
            },
            {
                "id": 3,
                "question": "第三问",
                "trace": {"selected": None, "decision": {"provider": "none"}},
            },
        ],
    )
    ids = {"r.1": "s:1", "r.2": "s:2"}
    record = run_one(client, CASE, "jev", ids, 1)
    units = record["routing_units"]
    assert [u["decision"] for u in units] == [adopted, fallback, {"provider": "none"}]
    assert [u["selected"] for u in units] == ["rag", "sag", None]
    assert units[0]["attempts"] == attempts
    score = summarize([CASE], [record])["jev"]
    assert score["model_choices_scored"] == 0
    assert score["unit_routing"] == {
        "routed": 2,
        "before_routing": 1,
        "model_choices_returned": 2,
        "model_choices_adopted": 1,
        "provider_counts": {"jev": 1, "local": 1, "none": 1},
        "reasons": {
            "choice": 1,
            "before_routing": 1,
            "jev_low_confidence_or_no_anchor": 1,
        },
    }

    with pytest.raises(ValueError, match="Manual route changed"):
        run_one(client, CASE, "sag", ids, 1)


def test_frozen_benchmark_shape():
    root = Path(__file__).resolve().parents[1]
    cases = json.loads(
        (root / "benchmarks/questions-v1.json").read_text(encoding="utf-8")
    )
    seed = json.loads((root / "data/knowledge.json").read_text(encoding="utf-8"))
    valid = {
        f"{a['source']}:{i}" for a in seed for i in range(1, len(a["passages"]) + 1)
    }
    assert (
        len(cases)
        == len({c["id"] for c in cases})
        == len({c["question"] for c in cases})
        == 30
    )
    assert all(set(c["passages"]) <= valid for c in cases)
    assert all(bool(c["passages"]) == (c["status"] == "answered") for c in cases)
