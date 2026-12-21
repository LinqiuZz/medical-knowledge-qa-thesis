"""Issue #28: subquestion result contract decoupled from diagnostic trace."""

from __future__ import annotations

import copy
import json
import time
from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient

from app import (
    entity_roles,
    gateway,
    personal,
    plan_adapter,
    qa,
    qualification_adapter,
    store,
    subquestion_result,
    workflow,
)
from app.main import create_app
from app.models import Question
from app.recall import Recall

NO_KEY_ENV = (
    "NEO4J_URI",
    "JEV_API_KEY",
    "TYPESAFE_API_KEY",
    "WEMM_API_KEY",
    "LINGSHU_API_KEY",
    "QWEN_RERANK_API_KEY",
    "LANGFUSE_PUBLIC_KEY",
    "LANGFUSE_SECRET_KEY",
)
SHADOW_ENV = (
    "ECG_PARALLEL_SUBQUESTIONS",
    "HEARTQA_PLAN_CONTRACT",
    "HEARTQA_EVIDENCE_QUALIFY",
    "HEARTQA_SUBQUESTION_REVIEW",
    "HEARTQA_MODEL_LEDGER",
    "HEARTQA_MODEL_MAX_ATTEMPTS",
    "HEARTQA_MODEL_DEADLINE_MS",
    "HEARTQA_MODEL_TRAFFIC",
    "HEARTQA_MODEL_CORPUS_VERSION",
)
FOLLOWUP = "P 波反映什么？再说它所属的检查通常用来观察什么。"


@pytest.fixture
def full_store(tmp_path, monkeypatch):
    for name in NO_KEY_ENV + SHADOW_ENV:
        monkeypatch.delenv(name, raising=False)
    monkeypatch.setenv("ECG_DB", str(tmp_path / "contract.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "full")
    monkeypatch.setattr(gateway, "transport", gateway.Gateway(4))
    store.init()


@pytest.fixture
def core_store(tmp_path, monkeypatch):
    for name in list(__import__("os").environ):
        if name.endswith("_API_KEY"):
            monkeypatch.delenv(name, raising=False)
    for name in NO_KEY_ENV + SHADOW_ENV:
        monkeypatch.delenv(name, raising=False)
    monkeypatch.setenv("ECG_DB", str(tmp_path / "contract-core.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    monkeypatch.setattr(gateway, "transport", gateway.Gateway(4))
    store.init()


def _question(text=FOLLOWUP, **kwargs):
    options = dict(
        mode="rag",
        decision="local",
        semantic=False,
        rerank=False,
        generator="extract",
        save_history=False,
        limit=4,
    )
    options.update(kwargs)
    return Question(question=text, **options)


def _capture_parts(monkeypatch, question):
    captured = []
    original = qa.assemble

    def spy(q, parts, start):
        captured.append(copy.deepcopy(parts))
        return original(q, parts, start)

    monkeypatch.setattr(qa, "assemble", spy)
    result = workflow.answer(question, Recall(None))
    assert captured
    monkeypatch.setattr(qa, "assemble", original)
    return result, captured[-1]


def _formal(body):
    parts = body.get("subanswers") or [body]
    return {
        "status": body.get("status"),
        "answer": body.get("answer"),
        "claims": body.get("claims"),
        "citations": body.get("citations"),
        "contract": body.get("contract"),
        "subanswers": [
            {
                key: part.get(key)
                for key in (
                    "id",
                    "question",
                    "status",
                    "answer",
                    "claims",
                    "citation_ids",
                    "contract",
                )
            }
            for part in parts
        ],
    }


def test_contract_v1_shape_and_legacy_fallback():
    contract = subquestion_result.blank(
        status="answered",
        selected="rag",
        context_sources=["c.1"],
        chain_endpoint="QRS",
        source_revisions={"c.1": "rev-1"},
        entities=["PW"],
        intent="definition",
        chain_complete=True,
        paths=[{"from": "PW", "predicate": "p", "to": "QRS", "support": "c.1"}],
        target_entities=["PW"],
        depends_on=1,
    )
    assert contract["version"] == 1
    assert contract["context_sources"] == ["c.1"]
    assert contract["depends_on"] == ["1"]
    part = {"contract": contract, "trace": {}}
    assert subquestion_result.get(part) is contract
    assert subquestion_result.view(part)["chain_endpoint"] == "QRS"
    assert subquestion_result.revision_map(part) == {"c.1": "rev-1"}
    ensured = subquestion_result.ensure(
        {"status": "answered", "trace": {"context_sources": ["old.1"]}},
        context_sources=["new.1"],
    )
    assert ensured["version"] == 1
    assert ensured["context_sources"] == ["new.1"]

    legacy = {
        "status": "answered",
        "citations": [{"id": "p.1", "revision": "rev-p"}],
        "trace": {
            "selected": "sag",
            "context_sources": ["p.0"],
            "chain_endpoint": "PW",
            "entities": ["PW"],
            "intent": "definition",
            "chain": {"complete": True},
            "paths": [{"from": "A", "predicate": "x", "to": "B", "support": "p.1"}],
            "target_entities": ["PW"],
            "depends_on": 2,
        },
    }
    assert subquestion_result.get(legacy) is None
    view = subquestion_result.view(legacy)
    assert view["selected"] == "sag"
    assert view["context_sources"] == ["p.0"]
    assert view["chain_endpoint"] == "PW"
    assert view["chain_complete"] is True
    assert view["depends_on"] == ["2"]
    assert subquestion_result.revision_map(legacy) == {"p.1": "rev-p"}
    # A non-v1 contract also falls back to the legacy trace projection.
    assert subquestion_result.get({"contract": {"version": 2}}) is None
    assert subquestion_result.view(
        {"contract": {"version": 2}, "trace": {"entities": ["PW"]}}
    )["entities"] == ["PW"]


def test_trace_context_sources_tampering_preserves_formal_assembly(
    full_store, monkeypatch
):
    result, parts = _capture_parts(monkeypatch, _question())
    assert result["status"] == "answered"
    assert parts[1]["contract"]["context_sources"] == parts[0]["claims"][0]["citations"]
    original_assemble = qa.assemble
    baseline_parts = copy.deepcopy(parts)
    baseline = original_assemble(
        _question(), baseline_parts, time.perf_counter()
    )
    baseline_formal = _formal(baseline)
    assert baseline["status"] == "answered"

    ghost_pid = "synthetic-ghost.999"
    variants = []
    injected = copy.deepcopy(parts)
    injected[1]["trace"]["context_sources"] = [ghost_pid]
    variants.append(injected)
    removed = copy.deepcopy(parts)
    removed[1]["trace"].pop("context_sources", None)
    variants.append(removed)
    cleared = copy.deepcopy(parts)
    cleared[1]["trace"]["context_sources"] = []
    cleared[0]["trace"]["context_sources"] = [ghost_pid]
    variants.append(cleared)
    stripped = copy.deepcopy(parts)
    stripped[1]["trace"] = {}
    variants.append(stripped)
    no_trace = copy.deepcopy(parts)
    no_trace[1].pop("trace", None)
    variants.append(no_trace)

    for variant in variants:
        body = original_assemble(_question(), variant, time.perf_counter())
        assert _formal(body) == baseline_formal


def test_real_missing_dependency_and_cross_question_citation_rejected(
    full_store, monkeypatch
):
    _, parts = _capture_parts(monkeypatch, _question())

    missing = copy.deepcopy(parts)
    missing[1]["contract"]["context_sources"] = ["synthetic-ghost.999"]
    missing[1]["trace"]["context_sources"] = ["synthetic-ghost.999"]
    body = qa.assemble(_question(), missing, time.perf_counter())
    assert body["status"] == "partial"
    assert body["subanswers"][1]["status"] == "insufficient"
    assert not body["subanswers"][1]["claims"]
    assert body["subanswers"][1]["citation_ids"] == []
    assert "来源已更新或缺少可核对的直接出处" in body["subanswers"][1]["answer"]
    assert body["subanswers"][1]["contract"]["status"] == "insufficient"
    assert body["subanswers"][1]["contract"]["context_sources"] == []

    own_pid = parts[1]["claims"][0]["citations"][0]
    wrong = copy.deepcopy(parts)
    wrong[1]["contract"]["context_sources"] = [own_pid]
    wrong[1]["trace"]["context_sources"] = [own_pid]
    body = qa.assemble(_question(), wrong, time.perf_counter())
    assert body["status"] == "partial"
    assert body["subanswers"][1]["status"] == "insufficient"
    assert not body["subanswers"][1]["claims"]


def test_withdrawn_source_revision_still_rejected(full_store, monkeypatch):
    _, parts = _capture_parts(
        monkeypatch, _question("P波是什么？Holter 是什么检查？")
    )

    first_revision = next(iter(parts[0]["contract"]["source_revisions"].values()))
    with store.database(True) as db:
        store.retire(db, first_revision, "contract-test")
    body = qa.assemble(
        _question("P波是什么？Holter 是什么检查？"),
        copy.deepcopy(parts),
        time.perf_counter(),
    )
    assert body["status"] == "partial"
    assert body["subanswers"][0]["status"] == "insufficient"
    assert not body["subanswers"][0]["claims"]
    assert body["subanswers"][1]["status"] == "answered"
    assert all(
        card["revision"] != first_revision for card in body["citations"]
    )


def test_legacy_parts_without_contract_keep_trace_fallback(
    full_store, monkeypatch
):
    _, parts = _capture_parts(monkeypatch, _question())

    for part in parts:
        part.pop("contract", None)
    accepted = copy.deepcopy(parts)
    body = qa.assemble(_question(), accepted, time.perf_counter())
    assert body["status"] == "answered"

    rejected = copy.deepcopy(parts)
    rejected[1]["trace"]["context_sources"] = ["synthetic-ghost.999"]
    body = qa.assemble(_question(), rejected, time.perf_counter())
    assert body["status"] == "partial"
    assert body["subanswers"][1]["status"] == "insufficient"


def test_contract_chain_endpoint_and_entities_drive_inheritance():
    current = _question("它是什么？", mode="rag")
    current._plan = {}
    result = {
        "status": "answered",
        "answer": "",
        "claims": [{"text": "a", "citations": ["c.1"]}],
        "citations": [{"id": "c.1", "revision": "rev-1"}],
        "contract": subquestion_result.blank(
            status="answered",
            chain_endpoint="QRS",
            entities=["PW"],
            intent="comparison",
            source_revisions={"c.1": "rev-1"},
        ),
        "trace": {
            "chain_endpoint": "GHOST",
            "entities": ["GHOST"],
            "intent": "definition",
        },
    }
    previous, part = workflow._merge_part(
        [], ["它是什么？"], current, ["PW"], copy.deepcopy(result)
    )
    assert previous == ["QRS"]
    assert part["contract"]["chain_endpoint"] == "QRS"
    without_trace = copy.deepcopy(result)
    without_trace.pop("trace")
    previous, _ = workflow._merge_part(
        [], ["它是什么？"], current, ["PW"], without_trace
    )
    assert previous == ["QRS"]

    # Legacy part without contract still reads the old trace fields.
    legacy = copy.deepcopy(result)
    legacy.pop("contract")
    previous, _ = workflow._merge_part(
        [], ["它是什么？"], current, ["PW"], legacy
    )
    assert previous == ["GHOST"]

    catalogue = {"PW": {"name": "P波", "kind": "波形", "aliases": ["P波"]}}
    evidence = {
        "PW.1": {
            "entities": ["PW"],
            "kind": "definition",
            "relations": [],
            "summary": "P波",
        }
    }
    prior = {
        "id": 1,
        "status": "answered",
        "question": "P波是什么？",
        "claims": [{"text": "P波", "citations": ["PW.1"]}],
        "contract": subquestion_result.blank(
            status="answered", entities=["PW"]
        ),
        "trace": {"entities": ["GHOST"]},
    }
    plan = {
        "query": "它代表什么？",
        "targets": [],
        "intent": "definition",
        "mentions": [],
        "named_term": False,
        "ambiguous": False,
    }
    entity_roles.follow(plan, [prior], catalogue, evidence)
    assert plan.get("reference") == "PW"
    assert plan.get("context_sources") == ["PW.1"]
    assert plan.get("depends_on") == 1


def test_personal_history_uses_contract_when_trace_is_stripped(monkeypatch):
    captured = []

    class Cursor:
        rowcount = 1
        lastrowid = 7

    class FakeDB:
        def execute(self, sql, args):
            captured.append(args)
            return Cursor()

        def __enter__(self):
            return self

        def __exit__(self, *args):
            return False

    monkeypatch.setattr(store, "database", lambda *a, **k: FakeDB())
    monkeypatch.setattr(personal.dialogue, "topics", lambda db, turn: [])
    actor = SimpleNamespace(role="user", name="user-1", key="token-1")
    question = SimpleNamespace(
        save_history=True, reply_to=None, question="P波是什么？", context_entity=None
    )
    contract = subquestion_result.blank(
        status="answered", selected="rag", entities=["PW"]
    )
    result = {
        "status": "answered",
        "answer": "P波是心房除极。",
        "claims": [{"text": "P波是心房除极。", "citations": ["p.1"]}],
        "citations": [{"id": "p.1", "title": "P波", "publisher": "教材"}],
        "contract": contract,
        "trace": {},
    }
    personal.save(actor, question, {"rag": result}, "rag")
    stripped = json.loads(captured[-1][2])

    with_trace = copy.deepcopy(result)
    with_trace["trace"] = {
        "selected": "sag",
        "entities": ["GHOST"],
    }
    personal.save(actor, question, {"rag": with_trace}, "rag")
    with_trace_snapshot = json.loads(captured[-1][2])

    assert stripped == with_trace_snapshot
    assert stripped[0]["method"] == "rag"
    assert stripped[0]["parts"][0]["entities"] == ["PW"]

    legacy = copy.deepcopy(with_trace)
    legacy.pop("contract")
    personal.save(actor, question, {"rag": legacy}, "rag")
    legacy_snapshot = json.loads(captured[-1][2])
    assert legacy_snapshot[0]["method"] == "sag"
    assert legacy_snapshot[0]["parts"][0]["entities"] == ["GHOST"]


def test_plan_adapter_prefers_contract_entities_over_trace(full_store):
    with store.database() as db:
        catalogue = store.snapshot(db)[1]
    shadow = plan_adapter.build_shadow("P波是什么？", catalogue, ["P波是什么"])
    assert shadow["status"] == "ok"
    response = {
        "status": "answered",
        "claims": [{"text": "P波", "citations": ["p.1"]}],
        "subanswers": [
            {
                "status": "answered",
                "claims": [{"text": "P波", "citations": ["p.1"]}],
                "contract": subquestion_result.blank(
                    status="answered",
                    entities=["PW"],
                    target_entities=["PW"],
                ),
                "trace": {"entities": ["QRS"], "target_entities": ["QRS"]},
            }
        ],
    }
    report = plan_adapter.trace_shadow(shadow, response, catalogue)
    assert report["status"] == "ok"
    assert report["report"]["diffs"][0]["actual"] == ["PW"]
    assert report["legacy"][0]["entities"] == ["PW"]
    assert report["legacy"][0]["target_entities"] == ["PW"]

    legacy = copy.deepcopy(response)
    legacy["subanswers"][0].pop("contract")
    legacy["subanswers"][0]["trace"] = {
        "entities": ["PW"],
        "target_entities": ["PW"],
    }
    legacy_report = plan_adapter.trace_shadow(shadow, legacy, catalogue)
    assert legacy_report["status"] == "ok"
    assert legacy_report["report"]["diffs"][0]["actual"] == ["PW"]


def test_qualification_side_channel_ignores_public_trace(core_store, monkeypatch):
    question = "P波和QRS波群是什么？"
    baseline = workflow.answer(_question(question), Recall(None))
    reviewable = baseline["subanswers"][0]["claims"][0]["citations"][0]
    seen = []
    original = qa.subquestion_review_shadow

    def fake_shadow(db, query, question_text, candidates, **kwargs):
        return {
            "status": "ok",
            "mode": "shadow",
            "mapping": "forced",
            "target": "PW",
            "eligible_ids": [],
            "reviewable_ids": [reviewable],
            "reason_counts": {},
            "candidate_count": len(candidates),
            "candidate_budget": kwargs.get("budget"),
            "verdicts": [],
        }

    def wrapper(q, result, *, evidence, active_ids, qualification_shadows=None):
        seen.append(copy.deepcopy(qualification_shadows))
        # Public trace claims there are no reviewable candidates; the explicit
        # side channel must be the authoritative input.
        for part in result["subanswers"]:
            part["trace"]["qualification_shadow"] = {
                "status": "ok",
                "mode": "shadow",
                "reviewable_ids": [],
                "verdicts": [],
            }
        return original(
            q,
            result,
            evidence=evidence,
            active_ids=active_ids,
            qualification_shadows=qualification_shadows,
        )

    monkeypatch.setenv("HEARTQA_EVIDENCE_QUALIFY", "shadow")
    monkeypatch.setattr(qualification_adapter, "shadow_record", fake_shadow)
    monkeypatch.setenv("HEARTQA_SUBQUESTION_REVIEW", "shadow")
    monkeypatch.setattr(qa, "subquestion_review_shadow", wrapper)
    result = workflow.answer(_question(question), Recall(None))

    assert seen and isinstance(seen[-1], dict)
    assert seen[-1][1]["qualification_shadow"]["reviewable_ids"] == [reviewable]
    payload = result["trace"]["subquestion_review"]
    assert payload["reviewable_requests"] == 1
    part = payload["subanswers"][0]
    assert part["review"]["status"] == "not_called"
    assert part["review"]["reason"] == "no_decision"
    assert result["status"] == "answered"


def test_trace_redaction_and_three_shadows_match_default_json_and_stream(
    core_store, monkeypatch
):
    payload = {
        "question": "P波是什么？QRS波群是什么？",
        "mode": "rag",
        "decision": "local",
        "generator": "extract",
        "semantic": False,
        "save_history": False,
    }
    with TestClient(create_app()) as client:
        baseline = client.post("/api/qa", json=payload).json()
        assert baseline["status"] == "answered"
        assert all(part["contract"]["version"] == 1 for part in baseline["subanswers"])
        baseline_formal = _formal(baseline)

        monkeypatch.setenv("HEARTQA_PLAN_CONTRACT", "shadow")
        monkeypatch.setenv("HEARTQA_EVIDENCE_QUALIFY", "shadow")
        monkeypatch.setenv("HEARTQA_SUBQUESTION_REVIEW", "shadow")
        monkeypatch.setenv("HEARTQA_MODEL_LEDGER", "1")

        shadowed = client.post("/api/qa", json=payload).json()
        assert _formal(shadowed) == baseline_formal
        assert shadowed["trace"]["plan_contract"]["status"] == "ok"
        assert shadowed["trace"]["subquestion_review"]["status"] == "ok"
        assert shadowed["trace"]["model_budget"]["counts"]["attempts"] == 0

        response = client.post("/api/qa/stream", json=payload)
        assert response.status_code == 200
        lines = [line for line in response.iter_lines() if line]
        streamed = json.loads(lines[-1].removeprefix("data: "))["data"]
        assert _formal(streamed) == baseline_formal
        assert streamed["trace"]["plan_contract"]["status"] == "ok"
        assert streamed["trace"]["subquestion_review"]["status"] == "ok"
        attempts = {
            name: counts.get("attempts", 0)
            for name, counts in gateway.transport.report()["providers"].items()
        }
        assert not any(attempts.values()), attempts


@pytest.mark.parametrize("safety", ["urgent", "clinical"])
def test_safety_short_circuit_adds_no_knowledge_base_reads_or_model_calls(
    core_store, monkeypatch, safety
):
    question = (
        "我现在胸口剧痛怎么办？" if safety == "urgent" else "我该吃什么药？"
    )
    reads = []
    original_database = store.database
    original_snapshot = store.snapshot
    original_active_ids = store.active_ids

    def database(*args, **kwargs):
        reads.append("database")
        return original_database(*args, **kwargs)

    def snapshot(*args, **kwargs):
        reads.append("snapshot")
        return original_snapshot(*args, **kwargs)

    def active_ids(*args, **kwargs):
        reads.append("active_ids")
        return original_active_ids(*args, **kwargs)

    monkeypatch.setattr(store, "database", database)
    monkeypatch.setattr(store, "snapshot", snapshot)
    monkeypatch.setattr(store, "active_ids", active_ids)

    baseline = workflow.answer(_question(question), Recall(None))
    baseline_formal = _formal(baseline)
    assert baseline["status"] == safety
    assert reads == []

    monkeypatch.setenv("HEARTQA_PLAN_CONTRACT", "shadow")
    monkeypatch.setenv("HEARTQA_EVIDENCE_QUALIFY", "shadow")
    monkeypatch.setenv("HEARTQA_SUBQUESTION_REVIEW", "shadow")
    monkeypatch.setenv("HEARTQA_MODEL_LEDGER", "1")
    result = workflow.answer(_question(question), Recall(None))

    assert _formal(result) == baseline_formal
    assert result["status"] == safety
    assert reads == []
    assert [node["name"] for node in result["trace"]["nodes"]] == ["screen"]
    assert "projected_status" not in result["trace"]["subquestion_review"]
    assert result["contract"]["status"] == safety
    attempts = {
        name: counts.get("attempts", 0)
        for name, counts in gateway.transport.report()["providers"].items()
    }
    assert not any(attempts.values()), attempts