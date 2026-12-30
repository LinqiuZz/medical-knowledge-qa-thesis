import json

import httpx
import pytest

from app import qa

CARD = {"id": "rev.1", "summary": "心电图记录心脏活动产生的电信号。"}


@pytest.mark.parametrize(
    "claim,expected",
    [
        (
            {
                "text": "心电图记录心脏电信号。",
                "citation": "rev.1",
                "support": "心脏活动产生的电信号",
            },
            "ollama_grounded",
        ),
        (
            {
                "text": "心电图记录心脏电信号。",
                "citation": "bad",
                "support": "心脏活动产生的电信号",
            },
            "extract_ollama_unavailable_or_invalid",
        ),
        (
            {
                "text": "心电图记录心脏电信号。",
                "citation": "rev.1",
                "support": "不存在的句子",
            },
            "extract_ollama_unavailable_or_invalid",
        ),
        (
            {"text": "进行 400 次检测。", "citation": "rev.1", "support": "心电图记录"},
            "extract_ollama_unavailable_or_invalid",
        ),
    ],
)
def test_grounded_output(monkeypatch, claim, expected):
    def response(url, **kwargs):
        return httpx.Response(
            200,
            request=httpx.Request("POST", url),
            json={"message": {"content": json.dumps({"claims": [claim]})}},
        )

    monkeypatch.setattr(qa.httpx, "post", response)
    _, _, provider = qa.local_generate("心电图是什么？", [CARD])
    assert provider == expected


@pytest.mark.parametrize(
    "transcript,provider",
    [
        ("[1] 心电图记录心脏活动产生的电信号。", "lora_verified"),
        ("[1] 该记录可以确诊。", "extract_lora_invalid"),
        ("[2] 心电图记录心脏活动产生的电信号。", "extract_lora_invalid"),
        ("insufficient", "extract_lora_insufficient"),
    ],
)
def test_adapter_returns_only_reviewable_claims(monkeypatch, transcript, provider):
    from app import lora

    monkeypatch.setattr(lora, "load", lambda: (None, None))
    monkeypatch.setattr(lora, "generate", lambda *args: transcript)
    cards, actual = lora.grounded("心电图记录什么？", [CARD])
    assert actual == provider and cards == [CARD]


@pytest.mark.parametrize("claims", [
    [],
    [{"text": CARD["summary"], "citations": ["other"]}],
    [{"text": "心电图不记录心脏活动产生的电信号。", "citations": ["rev.1"]}],
    [{"text": CARD["summary"], "citations": ["rev.1", "other"]}],
])
def test_reject_unbound_summary(claims):
    assert not qa.verified_claims(claims, [CARD])


def test_summary_coverage():
    second = {"id": "rev.2", "summary": "第二段摘要"}
    first = {"text": CARD["summary"], "citations": [CARD["id"]]}
    other = {"text": second["summary"], "citations": [second["id"]]}
    assert qa.verified_claims([other, first], [CARD, second])
    assert not qa.verified_claims([first], [CARD, second])
    assert not qa.verified_claims([first, first], [CARD, second])


def test_empty_generation_keeps_reviewed_summary(tmp_path, monkeypatch):
    from app import store
    from app.models import Question
    from app.recall import Recall

    monkeypatch.setenv("ECG_DB", str(tmp_path / "empty.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "full")
    store.init()
    monkeypatch.setattr(qa, "local_generate", lambda *_: ([], [], "ollama_grounded"))
    q = Question(question="心电图是什么？", mode="rag", generator="ollama",
                 decision="local", semantic=False, rerank=False, save_history=False)
    result = qa._answer_one(q, Recall(None), reviewer=None)
    assert result["status"] == "answered"
    assert result["trace"]["generator"] == "extract_verified_summary"
    assert qa.verified_claims(result["claims"], result["citations"])
