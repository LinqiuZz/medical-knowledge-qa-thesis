"""Regression tests for formal-answer evidence polarity, N1 and N2 units."""
import json

import pytest
from fastapi.testclient import TestClient

from app import gateway, retrieval
from app.main import create_app
from app.recall import Candidates, collect as recall_collect


@pytest.fixture
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("ECG_DB", str(tmp_path / "evidence.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "textbooks")
    for name in ("NEO4J_URI", "JEV_API_KEY", "LINGSHU_API_KEY", "WEMM_API_KEY",
                 "LANGFUSE_PUBLIC_KEY", "LANGFUSE_SECRET_KEY", "TYPESAFE_API_KEY"):
        monkeypatch.delenv(name, raising=False)

    def forbidden(*args, **kwargs):
        pytest.fail("model call in local evidence test")

    monkeypatch.setattr(gateway, "post", forbidden)
    monkeypatch.setattr(gateway, "stream", forbidden)
    with TestClient(create_app()) as http:
        yield http


def _replace_flow_pool(monkeypatch, *, positives=None, bad=()):
    """Rewrite a collected candidate into controlled summaries.

    The seed card is chosen by the resolved entity rather than by any seed
    summary wording, so the regression pool is independent of corpus text.
    """

    def wrapped(q, recall, query, articles, catalogue, evidence, trace, *, trial=None):
        pool = recall_collect(
            q, recall, query, articles, catalogue, evidence, trace, trial=trial
        )
        if not isinstance(pool, Candidates):
            return pool
        wanted = set(getattr(query, "ids", ()) or ())
        source = next(
            (
                card
                for card in pool.cards
                if wanted.intersection(card.get("entities", ()))
            ),
            None,
        )
        if source is None:
            source = next(
                (
                    card
                    for card in evidence.values()
                    if wanted.intersection(card.get("entities", ()))
                ),
                None,
            )
        if source is None:
            source = next(iter(pool.cards), None)
        if source is None:
            return pool
        cards = []
        for index, summary in enumerate(bad):
            card = dict(source)
            card["id"] = f"bad-{index}"
            card["summary"] = summary
            cards.append(card)
        if positives is None:
            cards.append(dict(source))
        else:
            for index, summary in enumerate(positives):
                card = dict(source)
                card["id"] = f"positive-{index}"
                card["summary"] = summary
                cards.append(card)
        ranking = {card["id"]: index for index, card in enumerate(cards)}
        return Candidates(cards, ranking, pool.paths)

    monkeypatch.setattr(retrieval, "collect", wrapped)


def _ask(client, text, suffix):
    response = client.post("/api/qa" + suffix, json={
        "question": text, "semantic": False, "decision": "local", "mode": "rag",
        "generator": "extract", "candidate_limit": 16, "save_history": False,
        "rerank": False,
    })
    assert response.status_code == 200
    if suffix:
        events = [json.loads(line.removeprefix("data: ")) for line in response.iter_lines() if line]
        assert events[-1]["type"] == "result"
        return events[-1]["data"]
    return response.json()


BAD_SUMMARIES = (
    "左心室向全身供血吗？",
    "左心室向全身供血吗",
    "左心室是否向全身供血。",
    "左心室能不能向全身供血。",
    "左心室也许会向全身供血。",
    "左心室大概向全身供血。",
    "左心室似乎向全身供血。",
    "左心室向全身供血的说法只是推测。",
    "左心室向全身供血并非事实。",
    "左心室向全身供血并不成立。",
    "左心室向全身供血的说法错误。",
    "左心室向全身供血不是事实。",
    "左心室向全身供血不成立。",
    "左心室向全身供血不对。",
    "左心室向全身供血有误。",
    "左心室向全身供血并非如此。",
    "左心室向全身供血是不可能的。",
    # P1: indirect questions and quoted questions.
    "左心室向全身供血到哪些部位。",
    "左心室向全身供血如何实现。",
    "左心室向全身供血是什么机制。",
    "左心室向全身供血是什么原因。",
    "左心室向全身供血与否尚不明确。",
    "左心室“向全身供血吗”",
    # P2: missing trailing negation and comma-separated trailing negation.
    "左心室向全身供血并不存在。",
    "左心室向全身供血未必成立。",
    "左心室向全身供血不一定成立。",
    "左心室向全身供血的说法不实。",
    "左心室向全身供血是假的。",
    "左心室向全身供血是谎言。",
    "左心室向全身供血，并非事实。",
    "左心室向全身供血，但并不成立。",
    # P3 boundary: reserved modality is not direct affirmative evidence.
    "左心室向全身供血不能否定。",
    "左心室向全身供血不能否认。",
)


@pytest.mark.parametrize("suffix", ["", "/stream"])
def test_question_summary_is_not_affirmative_evidence(client, monkeypatch, suffix):
    _replace_flow_pool(monkeypatch, positives=["左心室向全身供血吗？"])
    for flag in ("off", "shadow"):
        monkeypatch.setenv("HEARTQA_EVIDENCE_PIPELINE", flag)
        row = _ask(client, "左心室向全身供血吗？", suffix)
        assert row["status"] == "insufficient"
        assert not row["claims"] and not row["citations"]
        assert row["trace"]["gap"] == "unsupported_direction"
        assert "吗" not in row["answer"]
        assert row["trace"].get("evidence_pipeline", {}).get(
            "proposal", {}
        ).get("status") != "supported"


@pytest.mark.parametrize("suffix", ["", "/stream"])
def test_unasserted_or_negated_summary_is_refused_on_both_routes(
    client, monkeypatch, suffix
):
    for bad_summary in BAD_SUMMARIES:
        _replace_flow_pool(monkeypatch, positives=[bad_summary])
        for flag in ("off", "shadow"):
            monkeypatch.setenv("HEARTQA_EVIDENCE_PIPELINE", flag)
            row = _ask(client, "左心室向全身供血吗？", suffix)
            assert row["status"] == "insufficient", bad_summary
            assert not row["claims"] and not row["citations"]
            assert row["trace"]["gap"] == "unsupported_direction"


@pytest.mark.parametrize("suffix", ["", "/stream"])
def test_mixed_pool_uses_only_valid_evidence(client, monkeypatch, suffix):
    positive = "左心室是向体循环泵血的心腔，射血时血液经主动脉瓣进入主动脉。"
    _replace_flow_pool(
        monkeypatch,
        positives=[positive],
        bad=[
            "左心室向全身供血吗？",
            "左心室也许会向全身供血。",
            "左心室向全身供血并非事实。",
            "左心室向全身供血的说法错误。",
        ],
    )
    for flag in ("off", "shadow"):
        monkeypatch.setenv("HEARTQA_EVIDENCE_PIPELINE", flag)
        row = _ask(client, "左心室向全身供血吗？", suffix)
        assert row["status"] == "answered"
        assert "体循环泵血" in row["answer"]
        assert all("体循环泵血" in card["summary"] for card in row["citations"])
        cited = {cid for claim in row["claims"] for cid in claim["citations"]}
        assert cited == {card["id"] for card in row["citations"]} != set()
        for claim in row["claims"]:
            assert claim["text"] == next(
                card["summary"]
                for card in row["citations"]
                if card["id"] in claim["citations"]
            )


@pytest.mark.parametrize("suffix", ["", "/stream"])
@pytest.mark.parametrize("summary", [
    "左心室向全身供血的可能机制是心肌收缩。",
    "左心室向全身供血的可能原因是心肌收缩。",
    "左心室向全身供血并非向肺循环供血。",
    "左心室不是向肺循环供血，而是向全身供血。",
])
def test_positive_or_contrast_summary_stays_answered(
    client, monkeypatch, suffix, summary
):
    _replace_flow_pool(monkeypatch, positives=[summary])
    for flag in ("off", "shadow"):
        monkeypatch.setenv("HEARTQA_EVIDENCE_PIPELINE", flag)
        row = _ask(client, "左心室向全身供血吗？", suffix)
        assert row["status"] == "answered", summary
        assert summary in row["answer"]
        assert all(card["summary"] == summary for card in row["citations"])
        cited = {cid for claim in row["claims"] for cid in claim["citations"]}
        assert cited == {card["id"] for card in row["citations"]} != set()


@pytest.mark.parametrize("suffix", ["", "/stream"])
def test_contrast_sentence_still_supports_the_asserted_direction(
    client, monkeypatch, suffix
):
    _replace_flow_pool(
        monkeypatch,
        positives=["左心室向全身供血而不是向肺循环供血。"],
    )
    for flag in ("off", "shadow"):
        monkeypatch.setenv("HEARTQA_EVIDENCE_PIPELINE", flag)
        row = _ask(client, "左心室向全身供血吗？", suffix)
        assert row["status"] == "answered"
        assert "向全身供血而不是向肺循环供血" in row["answer"]
        assert all("而不是" in card["summary"] for card in row["citations"])


def test_numeric_shadow_remains_diagnostic_on_both_routes(tmp_path, monkeypatch):
    from app import store
    from app.main import create_app as factory
    from app.models import Question
    from app.recall import Recall
    from app.workflow import answer

    monkeypatch.setenv("ECG_DB", str(tmp_path / "numeric-shadow.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "textbooks")
    for name in ("NEO4J_URI", "JEV_API_KEY", "LINGSHU_API_KEY", "WEMM_API_KEY",
                 "LANGFUSE_PUBLIC_KEY", "LANGFUSE_SECRET_KEY", "TYPESAFE_API_KEY"):
        monkeypatch.delenv(name, raising=False)

    def forbidden(*args, **kwargs):
        pytest.fail("model call in local numeric test")

    monkeypatch.setattr(gateway, "post", forbidden)
    monkeypatch.setattr(gateway, "stream", forbidden)
    store.init()
    question = Question(
        question="左心室向全身供血吗？",
        decision="local",
        semantic=False,
        rerank=False,
        generator="extract",
        save_history=False,
        candidate_limit=4,
    )
    baseline = answer(question, Recall(None))
    monkeypatch.setenv("HEARTQA_EVIDENCE_QUALIFY", "shadow")
    monkeypatch.setenv("HEARTQA_SUBQUESTION_REVIEW", "shadow")
    monkeypatch.setenv("HEARTQA_EVIDENCE_PIPELINE", "shadow")
    shadowed = answer(question, Recall(None))
    # The numeric checks are only consulted in the opt-in shadows; the formal
    # answer path remains the legacy one and is unchanged.
    for key in ("status", "answer", "claims", "citations"):
        assert shadowed[key] == baseline[key]
    assert "qualification_shadow" in shadowed["trace"]
    assert shadowed["trace"]["subquestion_review"]["applied"] is False
    with TestClient(factory()) as http:
        for suffix in ("", "/stream"):
            for flag in ("off", "shadow"):
                monkeypatch.setenv("HEARTQA_EVIDENCE_PIPELINE", flag)
                monkeypatch.setenv("HEARTQA_EVIDENCE_QUALIFY", "shadow")
                monkeypatch.setenv("HEARTQA_SUBQUESTION_REVIEW", "shadow")
                row = _ask(http, "左心室向全身供血吗？", suffix)
                assert row["status"] == "answered"
                assert row["trace"].get("subquestion_review", {}).get("applied") is False