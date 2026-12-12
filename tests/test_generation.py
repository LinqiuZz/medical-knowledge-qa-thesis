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
