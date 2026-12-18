"""The semantic arm may propose one published extract but never edit the answer."""

import json
from copy import deepcopy
from unittest.mock import Mock

import httpx
import pytest

from app import decision, semantic, store, workflow
from app.models import Question
from benchmarks.retrieval import frozen_database
from benchmarks.semantic_eval import proposal, score


@pytest.fixture
def example(monkeypatch):
    monkeypatch.setenv("JEV_API_KEY", "fixture")
    monkeypatch.delenv("HEARTQA_JEV_EVIDENCE", raising=False)
    with frozen_database() as (_, cards):
        card = next(c for c in cards.values() if c["kind"] == "definition")
        pid = card["id"]
        entity = card["entities"][0]
        trace = {
            "entities": [entity],
            "target_entities": [entity],
            "intent": "context",
            "filter": {
                "eligible": 0,
                "candidates": [
                    {
                        "id": pid,
                        "entities": card["entities"],
                        "kind": card["kind"],
                        "excluded": False,
                        "entity_match": True,
                        "required_match": True,
                        "aspect_match": True,
                    }
                ],
            },
            "property_checks": {pid: "constraint"},
            "evidence_filter": {pid: "PROPERTY_MISMATCH"},
        }
        result = {
            "status": "insufficient",
            "claims": [],
            "citations": [],
            "answer": "原回答",
            "trace": trace,
        }
        yield (
            Question(question="这个术语主要表示的是什么？", generator="extract"),
            result,
            card,
        )


def reply(choice="p1", confidence=0.8, aspect="meaning"):
    return {
        "answers": {
            "aspect": {"type": "choice", "choice": aspect, "confidence": 0.94},
            "evidence": {"type": "choice", "choice": choice, "confidence": confidence},
        }
    }


@pytest.mark.parametrize(
    ("choice", "confidence", "aspect", "status", "action"),
    [
        ("p1", 0.8, "function", "reviewed", "select"),
        ("none", 0.98, "other", "reviewed", "abstain"),
        ("p1", 0.7999, "relation", "low_confidence", "keep"),
        ("none", 0.7999, "quantity", "low_confidence", "keep"),
        ("ambiguous", 0.98, "meaning", "ambiguous", "keep"),
        ("p1", 0.99, "unclear", "ambiguous", "keep"),
        ("p2", 0.99, "function", "invalid", "keep"),
        ("p1", True, "condition", "invalid", "keep"),
        ("p1", 0.94, "unknown", "invalid", "keep"),
    ],
)
def test_closed_choices(example, choice, confidence, aspect, status, action):
    q, result, card = example
    before = deepcopy(result)

    def handler(request):
        payload = json.loads(request.content)
        assert set(payload["questions"]) == {"aspect", "evidence"}
        assert set(payload["state"]) == {"question", "subject", "p1"}
        assert payload["state"]["p1"] == card["summary"]
        assert card["id"] not in str(payload)
        return httpx.Response(200, json=reply(choice, confidence, aspect))

    with httpx.Client(transport=httpx.MockTransport(handler)) as client:
        audit = semantic.review(q, result, client=client)
    assert (audit["calls"], audit["status"], audit["action"]) == (1, status, action)
    assert result == before
    assert q.question not in str(audit) and card["summary"] not in str(audit)
    if action == "select":
        assert audit["direct"] == card["id"]
        assert (
            proposal(result, audit, {card["id"]: card})["claims"][0]["text"]
            == card["summary"]
        )


@pytest.mark.parametrize(
    "veto",
    [
        "negation",
        "category",
        "cardinality",
        "subject",
        "excluded",
        "aspect_match",
        "required_match",
        "entity_match",
        "gap",
        "chain",
        "multiple",
        "urgent",
        "clinical",
        "compound",
        "attachment",
        "history",
        "uncontested",
    ],
)
def test_strong_guards(example, monkeypatch, veto):
    q, result, card = example
    trace = result["trace"]
    candidate = trace["filter"]["candidates"][0]
    if veto in {"excluded", "aspect_match", "required_match", "entity_match"}:
        candidate[veto] = veto == "excluded"
    elif veto == "multiple":
        trace["target_entities"].append("other")
    elif veto in {"chain", "gap"}:
        trace[veto] = True
    elif veto in {"urgent", "clinical"}:
        result["status"] = veto
    elif veto == "compound":
        result["subanswers"] = [{}, {}]
    elif veto == "attachment":
        q = q.model_copy(update={"attachments": ["private"]})
    elif veto == "history":
        q = q.model_copy(update={"reply_to": 1})
    elif veto == "uncontested":
        trace["filter"]["eligible"] = 1
    else:
        trace["property_checks"][card["id"]] = veto
    ask = Mock()
    monkeypatch.setattr(decision, "_ask", ask)
    assert semantic.review(q, result)["status"] == "skipped"
    ask.assert_not_called()


def test_fallback_and_publication_change(example, monkeypatch):
    q, result, _ = example
    ask = Mock(side_effect=httpx.ReadTimeout("sensitive"))
    monkeypatch.setattr(decision, "_ask", ask)
    audit = semantic.review(q, result)
    assert audit["status"] == "unavailable" and "sensitive" not in str(audit)
    ask.side_effect = None
    ask.return_value = reply()
    monkeypatch.setattr(store, "active_ids", lambda db: set())
    audit = semantic.review(q, result)
    assert audit["status"] == "stale" and audit["action"] == "keep"
    monkeypatch.delenv("JEV_API_KEY")
    audit = semantic.review(q, result)
    assert audit["status"] == "missing_key" and audit["calls"] == 0


def test_opt_in_never_edits_answer(example, monkeypatch):
    q, result, _ = example
    monkeypatch.setattr(
        workflow.WORKFLOW, "invoke", lambda *a, **kw: {"response": deepcopy(result)}
    )
    ask = Mock(return_value=reply())
    monkeypatch.setattr(decision, "_ask", ask)
    assert "semantic_evidence" not in workflow.answer(q, None)["trace"]
    monkeypatch.setenv("HEARTQA_JEV_EVIDENCE", "shadow")
    assert (
        "semantic_evidence"
        not in workflow.answer(q.model_copy(update={"decision": "local"}), None)[
            "trace"
        ]
    )
    got = workflow.answer(q, None)
    assert got["trace"]["retrieval_api_calls"]["jev_evidence"] == 1
    assert got["trace"]["semantic_evidence"]["action"] == "select"
    assert all(got[k] == v for k, v in result.items() if k != "trace")
    ask.assert_called_once()


def test_negative_strict_and_direct_only(example):
    _, result, card = example
    cards = {card["id"]: card}
    absent = {"status": "insufficient", "gold": []}
    assert score(absent, result, cards)["ok"]
    result["citations"] = [card]
    assert not score(absent, result, cards)["ok"]
    result["status"] = "answered"
    assert not score({"status": "answered", "gold": ["support"]}, result, cards)["ok"]
