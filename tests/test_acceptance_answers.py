from copy import deepcopy
from types import SimpleNamespace
from typing import ClassVar

import pytest

from benchmarks.dsh import check


@pytest.fixture(autouse=True)
def admin_env(monkeypatch):
    monkeypatch.setenv("HEARTQA_EVAL_ADMIN_USER", "eval-admin")
    monkeypatch.setenv("HEARTQA_EVAL_ADMIN_PASSWORD", "eval-admin-password")


class AnswerClient:
    card: ClassVar[dict] = {
        "id": "revision.1",
        "source": "demo",
        "summary": "公开教学摘要",
    }

    def __init__(self, body):
        self.body = body

    def post(self, path, json, *, headers=None):
        if path == "/api/auth/login":
            return SimpleNamespace(
                status_code=200,
                json=lambda: {
                    "account": {"role": "admin"},
                    "access_token": "test-admin-token",
                },
            )
        assert headers == {
            "Authorization": "Bearer test-admin-token",
            "X-HeartQA-Benchmark": "dsh",
        }
        return self.response(self.body)

    def get(self, path):
        return self.response(self.card)

    @staticmethod
    def response(data):
        response = SimpleNamespace(json=lambda: data)
        response.raise_for_status = lambda: response
        return response


def sample_answer():
    card = AnswerClient.card
    trace = {"selected": "rag", "generator": "extract"}
    supported = {
        "id": 1,
        "question": "术语是什么？",
        "status": "answered",
        "answer": card["summary"],
        "claims": [
            {
                "text": card["summary"],
                "citations": [card["id"]],
                "subquestion_id": 1,
            }
        ],
        "citation_ids": [card["id"]],
        "trace": trace,
    }
    gap = {
        "id": 2,
        "question": "规格是多少？",
        "status": "insufficient",
        "answer": "现有资料不足。",
        "claims": [],
        "citation_ids": [],
        "trace": trace,
    }
    return {
        "status": "partial",
        "answer": "1. 术语是什么？：公开教学摘要\n2. 规格是多少？：现有资料不足。",
        "claims": supported["claims"],
        "citations": [card],
        "subanswers": [supported, gap],
    }


@pytest.mark.parametrize(
    "change", ["none", "subanswer", "summary", "blank_gap", "lost_part"]
)
def test_scores_the_visible_answer_and_each_gap(change):
    result = deepcopy(sample_answer())
    if change == "subanswer":
        result["subanswers"][0]["answer"] = "其他内容"
    elif change == "summary":
        result["answer"] = "1. 术语是什么？：公开教学摘要"
    elif change == "blank_gap":
        result["subanswers"][1]["answer"] = " "
    elif change == "lost_part":
        result["subanswers"].pop()
    case = {"id": "M1", "question": "测试", "expected": ["demo.1", None]}
    score = check(AnswerClient(result), case, "rag", "none")
    assert score["ok"] is (change == "none")
    assert score["unscored_gaps"] == (1 if change == "lost_part" else 0)
