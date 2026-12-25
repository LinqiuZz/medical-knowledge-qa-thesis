"""No live credentials. All questions are synthetic or old test examples."""

import json
import math
from copy import deepcopy

import httpx
import pytest
from fastapi.testclient import TestClient

from app import entity_roles, gateway, store
from app import semantic_planning as sp
from app.main import create_app
from app.models import Question
from benchmarks.e2.contracts import GoldCase
from benchmarks.e2_run.control import signature
from benchmarks.e2_run.replay import DESIGN, baseline, one
from benchmarks.e2_run.score import measure


@pytest.fixture
def service(tmp_path, monkeypatch):
    for k in (
        "NEO4J_URI",
        "HEARTQA_JEV_PLANNING",
        "HEARTQA_JEV_EVIDENCE",
        "TYPESAFE_API_KEY",
        "LANGFUSE_PUBLIC_KEY",
        "LANGFUSE_SECRET_KEY",
        "JEV_MODEL",
    ):
        monkeypatch.delenv(k, raising=False)
    monkeypatch.setenv("JEV_API_KEY", "fixture")
    monkeypatch.setenv("JEV_API_URL", "https://jev.invalid")
    monkeypatch.setenv("ECG_DB", str(tmp_path / "data.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "textbooks")
    calls = []
    choices = {}

    def respond(self, url, **options):
        data = options["json"]
        calls.append(data)
        body = {
            "model": sp.MODEL,
            "answers": {
                k: {
                    "type": "choice",
                    "choice": choices.get(k, next(iter(s["criteria"]))),
                    "confidence": 0.95,
                }
                for k, s in data["questions"].items()
            },
        }
        return httpx.Response(200, json=body, request=httpx.Request("POST", url))

    monkeypatch.setattr(sp.DeadlineClient, "post", respond)
    monkeypatch.setattr(gateway, "transport", gateway.Gateway(2))
    with TestClient(create_app()) as client:
        yield client, calls, choices


@pytest.mark.parametrize("path", ["/api/qa", "/api/qa/stream"])
def test_server_shadow(service, monkeypatch, path):
    client, calls, choices = service
    choices.update(unit0="clarify")

    def ask(text):
        response = client.post(
            path, json={**DESIGN["query"], "decision": "jev", "question": text}
        )
        assert response.status_code == 200
        if path.endswith("/stream"):
            return [
                json.loads(s.removeprefix("data: ")) for s in response.iter_lines() if s
            ][-1]["data"]
        return response.json()

    text = "心房颤动是什么意思？"
    base = ask(text)
    assert not calls
    monkeypatch.setenv("HEARTQA_JEV_PLANNING", "shadow")
    result = ask(text)
    assert all(
        result[k] == base[k] for k in ("answer", "claims", "status", "citations")
    )
    audit = result["trace"]["semantic_planning"]
    assert audit["status"] == "clarify" and audit["calls"] == len(calls) == 1
    assert set(audit) == {"version", "status", "reason", "elapsed_ms", "calls"}
    assert "AFIB" not in str(calls[0])
    assert ask("我现在胸痛呼吸困难怎么办？")["status"] == "urgent" and len(calls) == 1


@pytest.mark.parametrize(
    "fault",
    [
        "extra",
        "missing",
        "low",
        "bool",
        "model",
        "role",
        "timeout",
        "stale",
        "excluded",
        "context",
        "budget",
    ],
)
def test_reject_entire_proposal(service, monkeypatch, fault):
    q = Question(question="心房颤动是什么？", **DESIGN["query"])
    with store.database() as db:
        cat = store.snapshot(db)[1]
    plans = [entity_roles.scope(q.question, cat)]
    if fault == "excluded":
        plans[0]["mentions"][0]["role"] = "excluded"
    if fault == "budget":
        plans[0]["mentions"] *= 25
    if fault == "context":
        q.context_entity = "AFIB"
    old = deepcopy(plans)

    def ask(*args):
        a = {
            "role0_0": {"type": "choice", "choice": "target", "confidence": 0.99},
            "unit0": {"type": "choice", "choice": "resolve", "confidence": 0.95},
        }
        if fault == "extra":
            a["route"] = a["unit0"]
        elif fault == "missing":
            del a["unit0"]
        elif fault == "low":
            a["role0_0"]["confidence"] = 0.79
        elif fault == "bool":
            a["unit0"]["confidence"] = True
        elif fault == "role":
            a["role0_0"]["choice"] = "comparison"
        elif fault == "timeout":
            raise TimeoutError
        elif fault == "stale":
            monkeypatch.setattr(store, "snapshot", lambda db: (None, {}, None, {}))
        return {"model": "other" if fault == "model" else sp.MODEL, "answers": a}

    monkeypatch.setattr(sp.decision, "_ask", ask)
    returned, audit = sp.review(q, [q.question], plans, cat, [])
    assert (
        returned is plans
        and old == plans
        and audit["status"] in {"skipped", "fallback"}
    )
    assert audit["calls"] == (0 if fault in {"context", "budget"} else 1)


def test_actual_offline_roles_and_replay(service):
    _, calls, choices = service
    choices.update(role0_0="context", role0_1="target")
    text = "心房颤动背景下心房扑动是什么意思？"
    local = baseline(text)
    result = one(text, "BA", lambda e: None)
    assert signature(local) == signature(result)
    assert result["planning"]["status"] == "accepted"
    assert result["arms"]["B"]["units"][0]["targets"] == ["HP_0004749"]
    assert len(calls) == result["gateway"]["attempts"] <= 3


def test_alternatives_are_not_additive():
    gold = GoldCase.model_validate(
        {
            "id": "E2-001",
            "group": "control",
            "status": "answered",
            "units": [
                {
                    "text": "甲",
                    "mentions": [
                        {
                            "start": 0,
                            "end": 1,
                            "surface": "甲",
                            "entity": "X",
                            "role": "target",
                        }
                    ],
                    "antecedent": None,
                    "targets": ["X"],
                    "direct_options": [["a.1"], ["a.2"]],
                }
            ],
        }
    )
    u = {
        "status": "answered",
        "direct": ["a.1"],
        "eligible": [],
        "candidate": [],
        "exact": True,
        "claims": 1,
        "targets": ["X"],
        "planned": ["X"],
        "antecedent": None,
    }
    record = {
        "local": [],
        "arms": {"A": {"status": "answered", "units": [u], "valid": True}},
    }
    assert measure(record, "A", gold)["ok"]
    u["direct"].append("a.2")
    assert measure(record, "A", gold)["wrong"]
    u["direct"] = []
    assert (
        not measure(record, "A", gold)["ok"] and not measure(record, "A", gold)["wrong"]
    )


@pytest.fixture
def guarded(service, monkeypatch):
    client, calls, choices = service
    monkeypatch.setenv("HEARTQA_JEV_PLANNING", "guarded")
    from app import recall

    monkeypatch.setattr(recall, "route", lambda *a, **kw: {
        "mode": "rag", "provider": "local", "reason": "test"
    })

    def ask(text, **options):
        response = client.post("/api/qa", json={
            "question": text, "decision": "jev", "mode": "auto", "semantic": False,
            "generator": "extract", "rerank": False, "save_history": False, **options,
        })
        response.raise_for_status()
        return response.json()
    return ask, calls, choices


def test_guarded_roles_change_real_retrieval(guarded):
    ask, calls, choices = guarded
    choices.update(role0_0="context", role0_1="target")
    result = ask("心房颤动背景下心房扑动是什么意思？")
    assert result["trace"]["semantic_planning"]["applied"]
    assert result["trace"]["entities"] == ["HP_0004749"]
    assert result["status"] == "answered" and result["citations"]
    assert len(calls) == 1
    choices.update(unit0="clarify")
    result = ask("心房颤动背景下心房扑动是什么意思？")
    assert result["status"] == "clarify" and not result["citations"]


def test_guarded_protects_exclusions_and_bypasses_simple_or_fixed_requests(guarded):
    ask, calls, choices = guarded
    text = "不问P波，只问T波是什么？"
    for q in ["P波是什么？", "我现在胸痛呼吸困难怎么办？"]:
        ask(q)
    ask(text, mode="rag")
    ask(text, decision="local")
    assert not calls
    result = ask(text)
    assert result["trace"]["entities"] == ["TW"]
    audit = result["trace"]["semantic_planning"]
    assert not audit["applied"] and audit["reason"] == "protected"


def test_guarded_antecedent_needs_direct_citations(guarded):
    ask, calls, choices = guarded
    choices.update(ref2="unit0")
    result = ask("P波是什么？T波是什么？它反映什么？")
    assert result["trace"]["semantic_planning"]["applied"]
    part = result["subanswers"][2]
    assert part["trace"]["depends_on"] == 1
    assert part["trace"]["entities"] == ["PW"]
    assert part["trace"]["context_sources"]
    result = ask("P波的发明者是谁？T波是什么？它反映什么？")
    assert result["subanswers"][0]["status"] != "answered"
    assert result["subanswers"][2]["status"] == "insufficient"
    assert not result["subanswers"][2]["citation_ids"]


def test_guarded_preserves_both_comparison_arms(guarded):
    ask, calls, choices = guarded
    choices.update(role0_0="context", role0_1="target")
    result = ask("普通心电图和 Holter 有何差异？")
    assert result["trace"]["semantic_planning"]["reason"] == "protected_pair"
    assert result["trace"]["entities"] == ["REST", "AMB"]
    assert result["status"] == "answered"


def test_guarded_ineligible_request_records_skipped_trace(guarded):
    ask, calls, choices = guarded
    result = ask("P波是什么？")
    assert result["trace"]["semantic_planning"] == {
        "version": "E2.1",
        "status": "skipped",
        "reason": "not_eligible",
        "calls": 0,
        "elapsed_ms": 0.0,
        "applied": False,
    }
    assert not calls


_VALIDATE_VOCAB = {
    "A": {"name": "甲", "aliases": ["甲"], "kind": "疾病"},
    "B": {"name": "乙", "aliases": ["乙"], "kind": "疾病"},
}


def _one_unit_validate(unit_confidence=0.99, role_confidence=0.99):
    from app import terms

    text = "甲是什么？"
    spans = terms.spans(text, _VALIDATE_VOCAB)
    assert len(spans) == 1 and list(spans[0][2]) == ["A"]
    a, b, _ = spans[0]
    plans = [
        {
            "query": text,
            "mentions": [
                {"start": a, "end": b, "entity_id": "A", "role": "target"}
            ],
            "targets": ["A"],
            "ambiguous": False,
            "candidates": [],
        }
    ]
    proposal = {
        "version": "E2.1",
        "units": [
            {
                "index": 0,
                "roles": [
                    {"index": 0, "role": "target", "confidence": role_confidence}
                ],
                "disposition": "resolve",
                "confidence": unit_confidence,
                "antecedent": None,
                "antecedent_confidence": None,
            }
        ],
    }
    return sp.validate(proposal, [text], plans, _VALIDATE_VOCAB, [])


@pytest.mark.parametrize(
    "score",
    [True, False, math.nan, math.inf, -0.1, 1.01, 5, "0.99", None],
)
@pytest.mark.parametrize("field", ["unit", "role"])
def test_validate_rejects_invalid_confidence_on_direct_call(field, score):
    kwargs = {field + "_confidence": score}
    with pytest.raises(ValueError, match="^schema$"):
        _one_unit_validate(**kwargs)


def test_validate_accepts_the_inclusive_threshold_on_direct_call():
    updated = _one_unit_validate(unit_confidence=0.8, role_confidence=0.8)
    assert updated[0]["targets"] == ["A"]


def _reference_validate(antecedent_confidence):
    from app import terms

    texts = ["甲是什么？", "它是什么？"]
    spans = terms.spans(texts[0], _VALIDATE_VOCAB)
    assert len(spans) == 1 and list(spans[0][2]) == ["A"]
    a, b, _ = spans[0]
    plans = [
        {
            "query": texts[0],
            "mentions": [
                {"start": a, "end": b, "entity_id": "A", "role": "target"}
            ],
            "targets": ["A"],
            "ambiguous": False,
            "candidates": [],
        },
        {
            "query": texts[1],
            "mentions": [],
            "targets": [],
            "ambiguous": False,
            "candidates": [],
        },
    ]
    proposal = {
        "version": "E2.1",
        "units": [
            {
                "index": 0,
                "roles": [{"index": 0, "role": "target", "confidence": 0.99}],
                "disposition": "resolve",
                "confidence": 0.99,
                "antecedent": None,
                "antecedent_confidence": None,
            },
            {
                "index": 1,
                "roles": [],
                "disposition": "resolve",
                "confidence": 0.99,
                "antecedent": 0,
                "antecedent_confidence": antecedent_confidence,
            },
        ],
    }
    return sp.validate(proposal, texts, plans, _VALIDATE_VOCAB, [])


@pytest.mark.parametrize(
    "score",
    [True, False, math.nan, math.inf, -0.1, 1.01, 5, "0.99", None],
)
def test_validate_rejects_invalid_antecedent_confidence_on_direct_call(score):
    with pytest.raises(ValueError, match="^schema$"):
        _reference_validate(score)


def test_validate_accepts_a_valid_antecedent_confidence():
    updated = _reference_validate(0.8)
    assert updated[0]["targets"] == ["A"]
