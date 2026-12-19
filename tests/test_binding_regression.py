from contextlib import nullcontext

import pytest

from app import references, retrieval, workflow
from app.models import Question
from app.planning import QueryPlan
from app.properties import DirectProperty
from app.recall import Candidates, Recall
from benchmarks.retrieval import frozen_database


@pytest.mark.parametrize("name", ["心律不齐", "不良反应", "不完全阻滞"])
def test_negative_character_inside_an_exact_endpoint(name):
    prop = DirectProperty("a", "关联术语", "b", ("甲",), (name,))
    card = dict(entities=["a", "b"], relations=[
        dict(subject="a", predicate="关联术语", object="b")
    ])
    assert prop.supports(dict(card, summary="甲关联术语为" + name))
    assert not prop.supports(dict(card, summary="甲关联术语不是" + name))


def test_uncited_relation_cannot_bind_parent():
    cat = {"a": {"kind": "波形"}, "b": {"kind": "检查"}}
    other = dict(id="p", entities=["a", "b"], relations=[
        dict(subject="b", predicate="包含波形", object="a")
    ])
    args = ("所属的检查", ["a"], "", [], cat, {"p": other})
    result = references.resolve(*args)
    assert not result.context and not result.sources
    args[3].append(other)
    assert references.resolve(*args).context == "b"


def test_excluded_context_removed_before_recall(monkeypatch):
    q = Question(question="不问P波，只问T波", context_entity="PW")
    q._plan = {"query": "T波", "mentions": [{"entity_id":"PW","role":"excluded"}]}
    monkeypatch.setattr(retrieval.store, "database", nullcontext)
    monkeypatch.setattr(retrieval.store, "snapshot", lambda db: ({}, {}, {}, {}))
    monkeypatch.setattr(retrieval, "parse", lambda *a: QueryPlan([], "context", None, None, None, None))
    seen = []
    monkeypatch.setattr(retrieval, "collect", lambda current, *a, **kw:
                        seen.append(current.context_entity) or Candidates([], {}, {}))
    retrieval.retrieve(q, None, {})
    assert seen == [None] and q.context_entity == "PW"


@pytest.fixture
def frozen_ask():
    def run(question):
        return workflow.answer(
            Question(
                question=question,
                mode="rag",
                decision="local",
                candidate_limit=4,
                semantic=False,
                rerank=False,
                generator="extract",
                save_history=False,
            ),
            Recall(None),
        )

    with frozen_database():
        yield run


def test_unresolved_waveform_reference_requires_clarification():
    catalogue = {"p": {"kind": "测量指标"}, "w": {"kind": "波形"}}
    cited = {
        "c": {
            "id": "c",
            "entities": ["p", "w"],
            "relations": [
                {"subject": "p", "predicate": "起点位于", "object": "w"}
            ],
        }
    }
    result = references.resolve(
        "此波群的终点在哪里", ["p"], "p是什么？", list(cited.values()), catalogue, cited
    )
    assert result.context is None and result.sources == ()
    assert result.ambiguous and result.reason == "no_waveform_parent"


@pytest.mark.parametrize(
    ("text", "previous", "reason"),
    [
        ("此波群的终点在哪里", ["p"], "no_waveform_parent"),
        ("此心律是什么", [], "no_rhythm_reference"),
        ("此检查是什么", ["p"], "no_check_reference"),
    ],
)
def test_unresolved_demonstrative_reference_is_not_standalone(
    text, previous, reason
):
    catalogue = {"p": {"kind": "测量指标"}}
    result = references.resolve(text, previous, "p是什么？", [], catalogue, {})
    assert result.context is None and result.ambiguous and result.reason == reason


@pytest.mark.parametrize(
    "question",
    [
        "PR间期的参考值是多少？此波群的终点在哪里？",
        "QT间期的正常值是多少？此波群的起点在哪里？",
        "测试间期的参考值是多少？此波群的终点在哪里？",
        "P波的重量是多少？此波群是什么？",
    ],
)
def test_waveform_followup_after_unanswered_question_is_insufficient(
    frozen_ask, question
):
    result = frozen_ask(question)
    first, second = result["subanswers"]
    assert first["status"] == "insufficient"
    assert second["status"] == "insufficient"
    assert second["answer"] == "上一问没有足够的已发布依据支持这次追问。"
    assert not second["claims"] and not second["citation_ids"]
    assert "QT 间期" not in result["answer"]
    assert "P 波是心电图波形" not in result["answer"]
    assert result["status"] == "insufficient"


def test_waveform_followup_without_matching_cited_relation_requires_clarification(
    frozen_ask,
):
    result = frozen_ask("QT间期是什么？此波群的终点在哪里？")
    first, second = result["subanswers"]
    assert first["status"] == "answered"
    assert second["status"] == "clarify"
    assert second["answer"] == "请补充这个子问所指的具体术语。"
    assert not second["claims"] and not second["citation_ids"]
    assert "QT 间期" not in second["answer"]
    assert result["status"] == "partial"


@pytest.mark.parametrize("deictic", ["此波群", "这个波群"])
def test_waveform_followup_after_unanswered_question_stays_unanswered(
    frozen_ask, deictic
):
    result = frozen_ask(f"PR间期的参考值是多少？{deictic}的终点在哪里？")
    second = result["subanswers"][1]
    assert second["status"] == "insufficient"
    assert second["answer"] == "上一问没有足够的已发布依据支持这次追问。"
    assert not second["claims"] and not second["citation_ids"]


def test_waveform_followup_with_cited_relation_still_resolves(frozen_ask):
    result = frozen_ask("QT间期是什么？此波群的起点在哪里？")
    first, second = result["subanswers"]
    assert first["status"] == "answered"
    assert second["trace"]["context_sources"] == first["citation_ids"]
    assert second["trace"]["entities"] == ["QRS"]


def test_waveform_followup_can_still_refer_to_a_cited_waveform(frozen_ask):
    result = frozen_ask("P波是什么？此波群是什么？")
    first, second = result["subanswers"]
    assert first["status"] == "answered"
    assert second["status"] == "answered"
    assert second["trace"]["entities"] == ["PW"]
    assert second["claims"]
