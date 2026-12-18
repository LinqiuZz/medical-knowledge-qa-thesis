import httpx
import pytest

from app import jev, store, workflow
from app.models import Question
from app.recall import Recall
from benchmarks.retrieval import frozen_database


@pytest.fixture
def setup(tmp_path, monkeypatch):
    monkeypatch.setenv("TYPESAFE_API_KEY", "fixture")
    monkeypatch.delenv("JEV_API_KEY", raising=False)
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    monkeypatch.delenv("LINGSHU_API_KEY", raising=False)
    monkeypatch.setenv("ECG_DB", str(tmp_path / "seed.db"))
    store.init()
    calls = []

    def mock(**overrides):
        def send(url, **kwargs):
            assert url == jev.URL
            questions = kwargs["json"]["questions"]
            calls.append(questions)
            choices = {
                "split": "accept",
                "intent0": "definition",
                "intent1": "definition",
                "route0": "rag",
                "route1": "rag",
                "role0_0": "target",
                "role0_1": "target",
                "role1_0": "target",
                "ref1": "unit0",
                **overrides,
            }
            return httpx.Response(
                200,
                request=httpx.Request("POST", url),
                json={
                    "answers": {
                        k: {"type": "choice", "confidence": 0.95, "choice": choices[k]}
                        for k in questions
                    }
                },
            )

        monkeypatch.setattr(jev.httpx, "post", send)

    return mock, calls


def test_batch_scope_and_safety(setup):
    mock, calls = setup
    mock()
    result = workflow.answer(
        Question(question="不问P波，解释QRS。SR什么意思？", semantic=False),
        Recall(None),
    )
    assert len(calls) == 1 and "role0_1" in calls[0] and "intent1" in calls[0]
    assert result["status"] == "answered"
    assert result["trace"]["retrieval_api_calls"]["jev_route"] == 1
    assert result["subanswers"][0]["trace"]["entities"] == ["QRS"]
    assert result["subanswers"][0]["trace"]["decision"]["provider"] == "jev"
    workflow.answer(Question(question="我现在胸痛怎么办？"), None)
    workflow.answer(Question(question="P波是什么意思", decision="local"), Recall(None))
    assert len(calls) == 1


@pytest.mark.parametrize("choice", ["invented_id", None, ["target"]])
def test_invalid_choice_falls_back(setup, choice):
    mock, calls = setup
    mock(role0_0=choice)
    result = workflow.answer(
        Question(question="SR是什么", semantic=False), Recall(None)
    )
    assert result["trace"]["decision"]["reason"] == "jev_unavailable"
    assert result["status"] == "answered" and len(calls) == 1


def test_model_cannot_supply_missing_attribute(setup):
    mock, calls = setup
    mock()
    result = workflow.answer(
        Question(
            question="窦房结的重量是多少？", mode="auto", decision="jev", semantic=False
        ),
        Recall(None),
    )
    assert len(calls) == 1 and "intent0" in calls[0]
    assert result["status"] == "insufficient" and not result["claims"]


def test_ambiguous_model_selection(setup):
    mock, _ = setup
    mock(role0_0="unknown")
    assert (
        workflow.answer(Question(question="SR是什么意思"), Recall(None))["status"]
        == "clarify"
    )


def test_named_second_term_does_not_prompt_for_an_antecedent(setup):
    mock, calls = setup
    mock()
    # The core profile does not include the lead definition from borders.
    with frozen_database():
        result = workflow.answer(
            Question(question="导联怎么理解？还想问NORM这个缩写", semantic=False),
            Recall(None),
        )
    assert len(calls) == 1 and "ref1" not in calls[0]
    assert result["status"] == "answered"
    assert result["subanswers"][1]["trace"]["entities"] == ["NORM"]
