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


class Client:
    def __init__(self, decision):
        self.decision = decision

    def post(self, path, json):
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
