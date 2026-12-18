import json
import uuid
from datetime import UTC, datetime
from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient

from app import auth, board
from app.main import app


@pytest.fixture
def client(tmp_path, monkeypatch):
    for key in (
        "JEV_API_KEY",
        "LINGSHU_API_KEY",
        "WEMM_API_KEY",
        "LANGFUSE_BASE_URL",
        "NEO4J_URI",
    ):
        monkeypatch.delenv(key, raising=False)
    monkeypatch.setenv("ECG_DB", str(tmp_path / "test.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    monkeypatch.setenv("ECG_ATTACHMENT_DIR", str(tmp_path / "files"))
    with TestClient(app) as c:
        yield c


@pytest.fixture
def admin(client):
    password = "admin-evaluation-password"
    auth.set_admin("evaluator", password)
    response = client.post(
        "/api/auth/login",
        json={"username": "evaluator", "password": password},
    )
    return {"Authorization": "Bearer " + response.json()["access_token"]}


def _question():
    return {
        "id": "N01",
        "question": "从心房颤动查其所属类别是什么？",
        "hops": 2,
        "status": "answered",
        "complete": True,
        "coverage": 1.0,
        "precision": 1.0,
        "actual": ["a:1", "b:1"],
        "missing": [],
        "extra": [],
        "chain_complete": True,
        "integrity": True,
        "selected": "rag",
        "generator": "extract",
        "parts": 1,
        "nodes": 5,
        "ms": [30.0, 32.0],
        "retrieval_ms": [5.0, 6.0],
    }


def _report():
    summary = {
        "total": 1,
        "complete": 1,
        "complete_rate": 1.0,
        "answered": 1,
        "status": {"answered": 1},
        "evidence_recall": 1.0,
        "citation_precision": 1.0,
        "chain_complete": 1,
        "integrity_failures": 0,
        "by_hops": {
            "2": {"total": 1, "complete": 1, "evidence_recall": 1.0},
            "3": {"total": 0, "complete": 0, "evidence_recall": None},
        },
        "request_ms": {"n": 2, "p50": 31.0, "p95": 32.0},
        "retrieval_ms": {"n": 2, "p50": 5.5, "p95": 6.0},
    }
    return {
        "dataset": {
            "name": "heartqa-independent-test",
            "label": "独立多跳测试",
            "question_count": 1,
            "digest": "a" * 64,
        },
        "generated_at": "2026-12-16T04:00:00+00:00",
        "rounds": 2,
        "settings": {
            "candidate_limit": 16,
            "limit": 4,
            "scorer": "rules",
            "generator": "extract",
        },
        "arms": {
            "bm25": {
                "label": "BM25（RAG）",
                "mode": "rag",
                "semantic": False,
                "summary": summary,
                "questions": [_question()],
            }
        },
        "missing": [],
    }


def test_admin_evaluation_permissions(client):
    assert client.get("/api/admin/evaluation/dashboard").status_code == 401
    assert client.get("/api/admin/evaluation/report").status_code == 401
    assert client.get("/api/admin/evaluation/export.csv").status_code == 401
    created = client.post(
        "/api/auth/register",
        json={"username": "reader", "password": uuid.uuid4().hex},
    )
    assert created.status_code == 201
    headers = {"Authorization": "Bearer " + created.json()["access_token"]}
    for path in (
        "/api/admin/evaluation/dashboard",
        "/api/admin/evaluation/report",
        "/api/admin/evaluation/export.csv",
    ):
        assert client.get(path, headers=headers).status_code == 403


def test_admin_evaluation_dashboard_and_exports(client, admin, monkeypatch, tmp_path):
    report = tmp_path / "run.json"
    history = tmp_path / "history.json"
    report.write_text(json.dumps(_report(), ensure_ascii=False), encoding="utf-8")
    history.write_text(
        json.dumps(
            [
                {
                    "generated_at": "2026-12-16T04:00:00+00:00",
                    "dataset": _report()["dataset"],
                    "rounds": 2,
                    "arms": {
                        "bm25": {
                            "label": "BM25",
                            "summary": _report()["arms"]["bm25"]["summary"],
                        }
                    },
                }
            ],
            ensure_ascii=False,
        ),
        encoding="utf-8",
    )
    monkeypatch.setattr(board, "REPORT", report)
    monkeypatch.setattr(board, "HISTORY", history)
    monkeypatch.setattr(board.observability, "status", lambda: "disabled")

    response = client.get("/api/admin/evaluation/dashboard", headers=admin)
    assert response.status_code == 200
    data = response.json()
    assert data["offline"]["report"]["latest"]["dataset"]["label"] == "独立多跳测试"
    assert data["offline"]["report"]["history"]
    assert data["online"]["available"] is False
    assert "question" not in data["online"]

    payload = client.get("/api/admin/evaluation/report", headers=admin)
    assert payload.status_code == 200
    assert payload.json()["arms"]["bm25"]["questions"][0]["id"] == "N01"
    assert "attachment" in payload.headers["content-disposition"]

    table = client.get("/api/admin/evaluation/export.csv", headers=admin)
    assert table.status_code == 200
    text = table.content.decode("utf-8-sig")
    assert text.startswith("题号,跳数,检索方案")
    assert "N01,2,BM25（RAG）,answered,是,1.0000,1.0000" in text
    assert "attachment" in table.headers["content-disposition"]


def test_admin_evaluation_without_report(client, admin, monkeypatch, tmp_path):
    monkeypatch.setattr(board, "REPORT", tmp_path / "missing.json")
    monkeypatch.setattr(board, "HISTORY", tmp_path / "history.json")
    monkeypatch.setattr(board.observability, "status", lambda: "disabled")
    data = client.get("/api/admin/evaluation/dashboard", headers=admin).json()
    assert data["offline"]["report"] == {
        "available": False,
        "latest": None,
        "history": [],
    }
    assert client.get("/api/admin/evaluation/report", headers=admin).status_code == 404
    assert (
        client.get("/api/admin/evaluation/export.csv", headers=admin).status_code == 404
    )


def test_online_aggregation_excludes_benchmarks_without_content(
    monkeypatch,
):
    def row(trace_id, meta):
        return SimpleNamespace(
            trace_id=trace_id,
            start_time=datetime(2026, 12, 16, 4, 0, tzinfo=UTC),
            metadata=meta,
        )

    node = {
        "name": "retrieve",
        "label": "检索与生成",
        "index": 4,
        "elapsed_ms": 100.0,
        "status": "answered",
        "selected": "hybrid",
        "generator": "extract",
    }
    rows = [
        row("unmarked", {"status": "answered", "elapsed_ms": 99000}),
        row("unknown", {"source": "dev", "status": "insufficient"}),
        row(
            "online",
            {
                "source": "online",
                "status": "answered",
                "elapsed_ms": 120.5,
                "citations": 1,
                "parts": [
                    {
                        "selected": "hybrid",
                        "decision": "local",
                        "reason": "explicit_mode",
                        "vector_status": "ready",
                        "generator": "extract",
                        "fallback": False,
                    }
                ],
                "nodes": [
                    {"name": "screen", "label": "安全边界", "elapsed_ms": 1.0, "status": "ok"},
                    node,
                ],
            },
        ),
        row(
            "benchmark",
            {
                "source": "benchmark",
                "status": "answered",
                "elapsed_ms": 20.0,
                "parts": [{"selected": "rag"}],
            },
        ),
        row(
            "failed",
            {
                "source": "online",
                "status": "insufficient",
                "elapsed_ms": 80.0,
                "citations": 0,
                "parts": [
                    {
                        "selected": "hybrid",
                        "decision": "local",
                        "vector_status": "unavailable",
                        "generator": "extract",
                        "fallback": True,
                    }
                ],
                "nodes": [
                    {
                        "name": "retrieve",
                        "label": "检索与生成",
                        "elapsed_ms": 70.0,
                        "status": "error",
                    }
                ],
            },
        ),
    ]
    monkeypatch.setattr(board.observability, "status", lambda: "configured")
    monkeypatch.setenv("LANGFUSE_BASE_URL", "http://127.0.0.1:3000")
    monkeypatch.setattr(board, "_observations", lambda: rows)
    online = board._online()
    assert online["available"] and online["total"] == 2
    assert online["synthetic_excluded"] == 1
    assert online["sampled"] == 5
    assert online["unmarked"] == online["other_excluded"] == 1
    assert online["latency"]["p95"] == 120.5
    assert {row["trace_id"] for row in online["recent"]} == {"online", "failed"}
    assert online["status_counts"] == {"answered": 1, "insufficient": 1}
    assert online["routes"] == {"hybrid": 2}
    assert online["decisions"] == {"local": 2}
    assert online["vectors"] == {"ready": 1, "unavailable": 1}
    assert online["fallback"] == 1
    assert online["nodes_total"] == 3
    assert online["traces_with_nodes"] == 2
    assert {item["name"]: item["count"] for item in online["nodes"]} == {
        "screen": 1,
        "retrieve": 2,
    }
    assert online["failed"][0]["trace_id"] == "failed"
    assert "question" not in str(online)


def test_score_limit_does_not_include_overflow(monkeypatch):
    page = SimpleNamespace(
        data=[SimpleNamespace(name="complete",value=n,data_type="NUMERIC") for n in (1, 1, 0)],
        meta=SimpleNamespace(cursor=None),
    )
    api = SimpleNamespace(scores=SimpleNamespace(get_many=lambda **kwargs: page))
    monkeypatch.setattr(board.observability, "status", lambda: "configured")
    monkeypatch.setattr(board.observability, "client", lambda: SimpleNamespace(api=api))
    monkeypatch.setattr(board, "MAX_SCORES", 2)
    sample = board._scores()
    assert sample["truncated"] and sample["sampled"] == 2
    assert sample["scores"][0]["avg"] == 1
    page.data.pop()
    assert not board._scores()["truncated"]
