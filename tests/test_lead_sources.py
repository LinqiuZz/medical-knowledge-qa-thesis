import json
import pytest

from app import lingshu, store, workflow
from app.graph import KnowledgeGraph
from app.models import Question
from app.recall import Recall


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


def test_compound_chain_subanswer_excludes_intermediate_bridge_claims(monkeypatch):
    captured = {}

    def fake_tokens(prompt, system):
        captured["prompt"] = json.loads(prompt)
        return iter(["心室负责泵血。\nP波反映心房电活动。"])

    monkeypatch.setattr(lingshu, "tokens", fake_tokens)
    result = {
        "trace": {},
        "claims": [
            {"text": "LVOLT表示QRS低电压。", "citations": ["c1"]},
            {"text": "QRS波群反映心室电活动。", "citations": ["c2"]},
            {"text": "心室负责泵血。", "citations": ["c3"]},
            {"text": "P波反映心房电活动。", "citations": ["c4"]},
        ],
        "subanswers": [
            {
                "trace": {"chain": {"complete": True}},
                "claims": [
                    {"text": "LVOLT表示QRS低电压。", "citations": ["c1"]},
                    {"text": "QRS波群反映心室电活动。", "citations": ["c2"]},
                    {"text": "心室负责泵血。", "citations": ["c3"]},
                ],
            },
            {
                "trace": {},
                "claims": [
                    {"text": "P波反映心房电活动。", "citations": ["c4"]},
                ],
            },
        ],
    }
    list(
        lingshu.grounded(
            Question(question="LVOLT描述的波群对应的心腔有什么功能？P波是什么？"),
            result,
        )
    )
    assert captured["prompt"]["可选依据"] == ["心室负责泵血。", "P波反映心房电活动。"]
    assert result["lead"]["citations"] == ["c3", "c4"]


def test_compound_chain_rejects_intermediate_claim_from_generator(monkeypatch):
    monkeypatch.setattr(
        lingshu, "tokens", lambda *_: iter(["LVOLT表示QRS低电压。"])
    )
    result = {
        "trace": {},
        "claims": [
            {"text": "LVOLT表示QRS低电压。", "citations": ["c1"]},
            {"text": "心室负责泵血。", "citations": ["c3"]},
            {"text": "P波反映心房电活动。", "citations": ["c4"]},
        ],
        "subanswers": [
            {
                "trace": {"chain": {"complete": True}},
                "claims": [
                    {"text": "LVOLT表示QRS低电压。", "citations": ["c1"]},
                    {"text": "心室负责泵血。", "citations": ["c3"]},
                ],
            },
            {
                "trace": {},
                "claims": [{"text": "P波反映心房电活动。", "citations": ["c4"]}],
            },
        ],
    }
    with pytest.raises(ValueError, match="unsupported completion"):
        list(
            lingshu.grounded(
                Question(question="LVOLT描述的波群对应的心腔有什么功能？P波是什么？"),
                result,
            )
        )
    assert "lead" not in result


def test_compound_chain_real_workflow_assembly_blocks_bridge_lead(
    tmp_path, monkeypatch
):
    monkeypatch.setenv("ECG_DB", str(tmp_path / "qa.sqlite3"))
    monkeypatch.setenv("LINGSHU_API_KEY", "fixture")
    store.init()
    graph = KnowledgeGraph()
    try:
        q = Question(
            question="LVOLT 描述的波群对应的心腔有什么功能？P波是什么？",
            mode="sag2",
            decision="local",
            semantic=False,
            rerank=False,
            generator="lingshu",
            endpoint_lookup=True,
            candidate_limit=16,
            limit=8,
        )
        result = workflow.answer(q, Recall(graph))
    finally:
        graph.close()

    subanswers = result.get("subanswers") or []
    assert len(subanswers) == 2
    chain_part = subanswers[0]
    assert chain_part["trace"].get("chain", {}).get("complete")
    assert len(chain_part["claims"]) >= 2
    bridge_text = chain_part["claims"][0]["text"]
    terminal_text = chain_part["claims"][-1]["text"]
    second_text = subanswers[1]["claims"][0]["text"]
    assert bridge_text != terminal_text

    # Generator attempting to emit the intermediate bridge sentence must be rejected and fall back.
    monkeypatch.setattr(lingshu, "tokens", lambda *_: iter([bridge_text]))
    events = list(lingshu.generate(q, result))
    assert "lead" not in result
    assert result["trace"]["lingshu"]["answer"] == "fallback"
    assert any(e.get("type") == "reset" and e.get("section") == "answer" for e in events)

    # Generator emitting terminal + second subanswer must be accepted with exact citations.
    monkeypatch.setattr(
        lingshu, "tokens", lambda *_: iter([f"{terminal_text}\n{second_text}"])
    )
    list(lingshu.generate(q, result))
    assert result["trace"]["lingshu"]["answer"] == "verified"
    assert set(result["lead"]["citations"]) == set(
        chain_part["claims"][-1]["citations"] + subanswers[1]["claims"][0]["citations"]
    )
    assert not (
        set(chain_part["claims"][0]["citations"]) - set(chain_part["claims"][-1]["citations"])
    ).intersection(result["lead"]["citations"])


def test_contract_v1_chain_complete_overrides_empty_or_stale_trace(monkeypatch):
    # Contract v1 with chain_complete=True must reject bridge claims even when trace is empty.
    monkeypatch.setattr(lingshu, "tokens", lambda *_: iter(["中间句。"]))
    result = {
        "trace": {},
        "claims": [
            {"text": "中间句。", "citations": ["bridge"]},
            {"text": "终点句。", "citations": ["end"]},
            {"text": "另一个答案。", "citations": ["other"]},
        ],
        "subanswers": [
            {
                "contract": {"version": 1, "chain": True, "chain_complete": True},
                "trace": {},
                "claims": [
                    {"text": "中间句。", "citations": ["bridge"]},
                    {"text": "终点句。", "citations": ["end"]},
                ],
            },
            {
                "trace": {},
                "claims": [{"text": "另一个答案。", "citations": ["other"]}],
            },
        ],
    }
    with pytest.raises(ValueError, match="unsupported completion"):
        list(lingshu.grounded(Question(question="复合题测试"), result))
    assert "lead" not in result

    # Contract v1 is authoritative over legacy trace when chain_complete=False.
    assert not lingshu._is_complete_chain(
        {
            "contract": {"version": 1, "chain": True, "chain_complete": False},
            "trace": {"chain": {"complete": True}},
        }
    )
    # Non-v1 contract falls back to legacy trace; non-mapping trace.chain stays safe.
    assert lingshu._is_complete_chain(
        {
            "contract": {"version": 2, "chain_complete": False},
            "trace": {"chain": {"complete": True}},
        }
    )
    assert not lingshu._is_complete_chain({"trace": {"chain": None}})


def test_is_complete_chain_delegates_to_subquestion_result_view_when_available(
    monkeypatch,
):
    seen = []

    class FakeContractModule:
        @staticmethod
        def view(part):
            seen.append(part)
            return {"chain_complete": True}

    monkeypatch.setattr(lingshu, "subquestion_result", FakeContractModule)
    part = {"contract": {"version": 1, "chain_complete": False}, "trace": {}}
    assert lingshu._is_complete_chain(part) is True
    assert seen == [part]
