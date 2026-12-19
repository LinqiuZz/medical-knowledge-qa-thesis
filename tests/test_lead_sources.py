from app import lingshu
from app.models import Question


def test_repeated_sentence_retains_each_source_once(monkeypatch):
    monkeypatch.setattr(lingshu, "tokens", lambda *_: iter(["甲 是乙。"]))
    claims = [
        {"text": "甲是乙。", "citations": ["a", "b"]},
        {"text": "甲 是乙。另一个说明。", "citations": ["b", "c"]},
    ]
    result = {"trace": {}, "claims": claims}
    list(lingshu.grounded(Question(question="甲是什么"), result))
    assert result["lead"]["citations"] == ["a", "b", "c"]
    assert claims[0]["citations"] == ["a", "b"]


def test_chain_only_attributes_terminal_claim(monkeypatch):
    monkeypatch.setattr(lingshu, "tokens", lambda *_: iter(["甲是乙。"]))
    result = {"trace": {"chain": {"complete": True}}, "claims": [
        {"text": "甲是乙。", "citations": ["bridge"]},
        {"text": "甲是乙。", "citations": ["final"]},
    ]}
    list(lingshu.grounded(Question(question="甲是什么"), result))
    assert result["lead"]["citations"] == ["final"]
