"""Offline HTTP probes for #33 and paired original/reworded questions for #85."""
import json

import pytest
from fastapi.testclient import TestClient

from app import gateway, workflow
from app.main import create_app


@pytest.fixture
def offline(tmp_path, monkeypatch):
    for key in ("NEO4J_URI", "JEV_API_KEY", "TYPESAFE_API_KEY", "WEMM_API_KEY",
                "LINGSHU_API_KEY", "QWEN_RERANK_API_KEY", "LANGFUSE_PUBLIC_KEY",
                "LANGFUSE_SECRET_KEY", "HEARTQA_PLAN_CONTRACT"):
        monkeypatch.delenv(key, raising=False)
    monkeypatch.setenv("ECG_DB", str(tmp_path / "probe.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "textbooks")

    def forbidden(*args, **kwargs):
        pytest.fail("unexpected model or retrieval call")

    monkeypatch.setattr(gateway, "post", forbidden)
    monkeypatch.setattr(gateway, "stream", forbidden)
    with TestClient(create_app()) as client:
        yield client, forbidden


def results(client, suffix, text, limit=16):
    response = client.post("/api/qa" + suffix, json={
        "question": text, "mode": "rag", "decision": "local", "generator": "extract",
        "semantic": False, "rerank": False, "candidate_limit": limit, "save_history": False,
    })
    assert response.status_code == 200, response.text
    if suffix == "/stream":
        events = [json.loads(line.removeprefix("data: ")) for line in response.iter_lines() if line]
        assert events[-1]["type"] == "result"
        return [events[-1]["data"]]
    body = response.json()
    if suffix.startswith("/compare"):
        return [body[key] for key in ("rag", "sag", "hybrid")]
    return [body]


def test_safety_all_routes(offline, monkeypatch):
    client, forbidden = offline
    monkeypatch.setattr(workflow.attachments, "references_report", forbidden)
    monkeypatch.setattr(workflow.jev, "propose", forbidden)
    monkeypatch.setenv("HEARTQA_PLAN_CONTRACT", "shadow")
    for text, expected in [("我现在胸痛，呼吸困难怎么办？", "urgent"),
                           ("我应该换一种药吗？还想了解P波", "clinical")]:
        for suffix in ("", "/stream", "/compare?expanded=true"):
            for item in results(client, suffix, text):
                assert item["status"] == expected
                assert not item["claims"] and not item["citations"]
                assert [node["name"] for node in item["trace"]["nodes"]] == ["screen"]

CASES = (
    "心脏负责把血液泵向全身的是哪个心腔？",
    "心脏向全身供血的腔室是什么？",
    "哪一个心腔把血液送入体循环？",
    "右心房向全身供血的压力是多少千克？",
    "心脏向全身供血的腔室的价格是多少？",
)


def test_paired_baseline(offline, monkeypatch):
    client, _ = offline
    for text in CASES:
        monkeypatch.delenv("HEARTQA_EVIDENCE_PIPELINE", raising=False)
        monkeypatch.delenv("HEARTQA_PLAN_CONTRACT", raising=False)
        monkeypatch.delenv("HEARTQA_EVIDENCE_QUALIFY", raising=False)
        base, = results(client, "", text)
        if text == CASES[0]:
            assert base["status"] == "answered" and "左心室" in base["answer"]
            assert len(base["citations"]) == 2
        else:
            # Baseline records two known false refusals followed by two negatives.
            assert base["status"] == "insufficient" and not base["citations"]
        monkeypatch.setenv("HEARTQA_EVIDENCE_PIPELINE", "shadow")
        for suffix in ("", "/stream"):
            shadow, = results(client, suffix, text)
            if text != CASES[-1]:
                report = shadow["trace"]["evidence_pipeline"]
                assert report["status"] in {"ok", "fallback"}
                assert not report["applied"] and not report["extra_requests"]
            else:
                assert "evidence_pipeline" not in shadow["trace"]
            for key in ("final_candidates", "paths", "selected_ids"):
                assert shadow["trace"].get(key) == base["trace"].get(key)
            for key in ("status", "answer", "citations"):
                assert shadow[key] == base[key]


def test_scope_is_bound_to_returned_citations(tmp_path, monkeypatch):
    monkeypatch.setenv("ECG_DB", str(tmp_path / "scope.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "full")
    for key in ("NEO4J_URI", "JEV_API_KEY", "TYPESAFE_API_KEY", "WEMM_API_KEY",
                "LINGSHU_API_KEY", "QWEN_RERANK_API_KEY", "LANGFUSE_PUBLIC_KEY",
                "LANGFUSE_SECRET_KEY", "HEARTQA_PLAN_CONTRACT",
                "HEARTQA_EVIDENCE_PIPELINE", "HEARTQA_EVIDENCE_QUALIFY"):
        monkeypatch.delenv(key, raising=False)

    def forbidden(*args, **kwargs):
        pytest.fail("unexpected model or retrieval call")

    monkeypatch.setattr(gateway, "post", forbidden)
    monkeypatch.setattr(gateway, "stream", forbidden)
    with TestClient(create_app()) as client:
        for suffix in ("", "/stream"):
            for question in (
                "在 PTB-XL 标注字典里，Holter 这个名称指什么检查？",
                "在 PTB-XL 标注字典里，P 波反映哪部分的电活动？",
                "在本院自定义编码里，Holter 这个名称指什么检查？",
            ):
                item, = results(client, suffix, question)
                assert item["status"] == "insufficient" and not item["claims"] and not item["citations"]
            item, = results(client, suffix, "在 PTB-XL 标注字典里，NORM 表示哪一类心电图？")
            assert item["status"] == "answered"
            assert {card["source"] for card in item["citations"]} == {"ptbxl"}


def test_automatic_shadow_projects_only_candidate_proof(offline, monkeypatch):
    client, _ = offline
    monkeypatch.setenv("HEARTQA_EVIDENCE_PIPELINE", "shadow")
    for suffix in ("", "/stream"):
        row, = results(client, suffix, CASES[1])
        proposal = row["trace"]["evidence_pipeline"]["proposal"]
        assert proposal["status"] == "supported" and proposal["answer"] == "左心室"
        assert len(proposal["direct"]) == 2
        assert set(proposal["direct"]) <= set(row["trace"]["final_candidates"])
        assert proposal["edges"][0]["support"] in proposal["direct"]
        assert row["status"] == "insufficient" and not row["citations"]
        for index, budget in ((1, 4), (2, 16), (3, 16)):
            other, = results(client, suffix, CASES[index], budget)
            assert other["trace"]["evidence_pipeline"].get("proposal", {}).get("status") != "supported"


def test_shadow_build_exception_never_breaks_answer(offline, monkeypatch):
    from app import plan_adapter
    client, _ = offline
    monkeypatch.delenv("HEARTQA_EVIDENCE_PIPELINE", raising=False)
    monkeypatch.delenv("HEARTQA_PLAN_CONTRACT", raising=False)
    base, = results(client, "", CASES[0])
    monkeypatch.setenv("HEARTQA_EVIDENCE_PIPELINE", "shadow")

    def boom(*args, **kwargs):
        raise RuntimeError("boom")

    monkeypatch.setattr(plan_adapter, "build_shadow", boom)
    row, = results(client, "", CASES[0])
    assert row["status"] == base["status"] and row["answer"] == base["answer"]
    assert row["claims"] == base["claims"] and row["citations"] == base["citations"]
    shadow = row["trace"]["plan_contract"]
    assert shadow["status"] == "error" and shadow["stage"] == "plan"
    assert shadow["reason"] == "RuntimeError"


def test_pipeline_and_shadow_gates_are_exact(offline, monkeypatch):
    from app import plan_adapter, qa
    client, _ = offline
    calls = {"count": 0}
    real = plan_adapter.build_shadow

    def spy(*args, **kwargs):
        calls["count"] += 1
        return real(*args, **kwargs)

    monkeypatch.setattr(plan_adapter, "build_shadow", spy)
    for key in ("HEARTQA_EVIDENCE_PIPELINE", "HEARTQA_PLAN_CONTRACT",
                "HEARTQA_EVIDENCE_QUALIFY", "HEARTQA_SUBQUESTION_REVIEW"):
        monkeypatch.delenv(key, raising=False)
    baseline, = results(client, "", CASES[0])
    assert calls["count"] == 0
    assert "plan_contract" not in baseline["trace"]
    assert "evidence_pipeline" not in baseline["trace"]
    assert "qualification_shadow" not in baseline["trace"]

    for value in ("off", "on", "1", "SHADOW", " shadow ", "shadowy", "shdow", ""):
        monkeypatch.setenv("HEARTQA_EVIDENCE_PIPELINE", value)
        row, = results(client, "", CASES[0])
        assert calls["count"] == 0
        assert "plan_contract" not in row["trace"]
        assert "evidence_pipeline" not in row["trace"]
        assert "qualification_shadow" not in row["trace"]
        assert row["status"] == baseline["status"] and row["answer"] == baseline["answer"]
        assert qa.subquestion_review_shadow_enabled() is False

    monkeypatch.setenv("HEARTQA_EVIDENCE_PIPELINE", "shadow")
    row, = results(client, "", CASES[0])
    assert calls["count"] == 1
    assert "plan_contract" in row["trace"]
    assert "evidence_pipeline" in row["trace"]
    assert "qualification_shadow" in row["trace"]

    monkeypatch.delenv("HEARTQA_EVIDENCE_PIPELINE", raising=False)
    monkeypatch.setenv("HEARTQA_EVIDENCE_QUALIFY", "shadow")
    row, = results(client, "", CASES[0])
    assert calls["count"] == 1
    assert "qualification_shadow" in row["trace"]
    assert "plan_contract" not in row["trace"] and "evidence_pipeline" not in row["trace"]

    monkeypatch.delenv("HEARTQA_EVIDENCE_QUALIFY", raising=False)
    for value in ("off", "on", "1", "SHADOW"):
        monkeypatch.setenv("HEARTQA_PLAN_CONTRACT", value)
        row, = results(client, "", CASES[0])
        assert calls["count"] == 1
        assert "plan_contract" not in row["trace"]
        assert "evidence_pipeline" not in row["trace"]
        assert row["status"] == baseline["status"] and row["answer"] == baseline["answer"]
    monkeypatch.setenv("HEARTQA_PLAN_CONTRACT", "shadow")
    row, = results(client, "", CASES[0])
    assert calls["count"] == 2
    assert "plan_contract" in row["trace"]
    assert "evidence_pipeline" not in row["trace"]


@pytest.mark.parametrize("value,expected", [
    (None, False), ("shadow", True), ("off", False), ("on", False),
    ("SHADOW", False), (" shadow ", False), ("shadowy", False),
])
def test_subquestion_review_switch_is_exact(monkeypatch, value, expected):
    from app import qa
    if value is None:
        monkeypatch.delenv(qa.SUBQUESTION_REVIEW_ENV, raising=False)
    else:
        monkeypatch.setenv(qa.SUBQUESTION_REVIEW_ENV, value)
    assert qa.subquestion_review_shadow_enabled() is expected


def test_compare_shadow_keeps_formal_fields(tmp_path, monkeypatch):
    class Graph:
        driver = None

        def retrieve(self, ids, articles, budget):
            return []

        def close(self):
            pass

    for key in ("NEO4J_URI", "JEV_API_KEY", "TYPESAFE_API_KEY", "WEMM_API_KEY",
                "LINGSHU_API_KEY", "QWEN_RERANK_API_KEY", "LANGFUSE_PUBLIC_KEY",
                "LANGFUSE_SECRET_KEY", "HEARTQA_PLAN_CONTRACT"):
        monkeypatch.delenv(key, raising=False)
    monkeypatch.setenv("ECG_DB", str(tmp_path / "compare.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "textbooks")

    def forbidden(*args, **kwargs):
        pytest.fail("unexpected model or retrieval call")

    monkeypatch.setattr(gateway, "post", forbidden)
    monkeypatch.setattr(gateway, "stream", forbidden)
    with TestClient(create_app(graph_factory=Graph)) as client:
        for text in (CASES[0], CASES[1]):
            monkeypatch.delenv("HEARTQA_EVIDENCE_PIPELINE", raising=False)
            base = results(client, "/compare?expanded=true", text)
            monkeypatch.setenv("HEARTQA_EVIDENCE_PIPELINE", "shadow")
            shadow = results(client, "/compare?expanded=true", text)
            assert len(base) == len(shadow) == 3
            for left, right in zip(base, shadow):
                for key in ("status", "answer", "claims", "citations"):
                    assert right[key] == left[key], (text, key)
                for key in ("final_candidates", "paths", "selected_ids"):
                    assert right["trace"].get(key) == left["trace"].get(key), (text, key)
