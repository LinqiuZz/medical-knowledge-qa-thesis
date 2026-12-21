"""Directed property evidence must survive definition fallback at both HTTP routes."""
import json

import pytest
from fastapi.testclient import TestClient

from app import gateway
from app.main import create_app


@pytest.fixture
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("ECG_DB", str(tmp_path / "flow.sqlite3"))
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


CASES = (
    ("右心房负责向全身供血吗？", None),
    ("左心房向全身泵血吗？", None),
    ("右心室负责向全身供血吗？", None),
    ("右心房承担向周身泵血的功能吗？", None),
    ("右心房会把血泵往全身吗？", None),
    ("右心房是向全身送血的心腔吗？", None),
    # A-01: subject-verb-object and alternative directional orders must be refused.
    ("右心房泵血到全身吗？", None),
    ("右心房泵血至全身吗？", None),
    ("右心房送血到全身吗？", None),
    ("右心房送血至全身吗？", None),
    ("右心房泵血向全身吗？", None),
    ("右心房向全身输血吗？", None),
    ("右心房负责泵血到全身吗？", None),
    ("右心房输血给全身吗？", None),
    ("右心房把血泵到全身吗？", None),
    ("左心室向全身供血吗？", "体循环泵血"),
    ("左心室会把血泵往全身吗？", "体循环泵血"),
    ("左心室泵血到全身吗？", "体循环泵血"),
    ("右心房有什么作用？", "接收回流血液"),
)


@pytest.mark.parametrize("suffix", ["", "/stream"])
def test_bound_flow_definition(client, monkeypatch, suffix):
    for text, proof in CASES:
        for flag in ("off", "shadow"):
            monkeypatch.setenv("HEARTQA_EVIDENCE_PIPELINE", flag)
            response = client.post("/api/qa" + suffix, json={
                "question": text, "semantic": False, "decision": "local", "mode": "rag",
                "generator": "extract", "candidate_limit": 16, "save_history": False, "rerank": False,
            })
            assert response.status_code == 200
            if suffix:
                events = [json.loads(line.removeprefix("data: ")) for line in response.iter_lines() if line]
                assert events[-1]["type"] == "result"
                row = events[-1]["data"]
            else:
                row = response.json()
            if proof:
                assert row["status"] == "answered" and proof in row["answer"], text
                assert all(proof in card["summary"] for card in row["citations"])
                assert {cid for claim in row["claims"] for cid in claim["citations"]} == {
                    c["id"] for c in row["citations"]} != set()
            else:
                assert row["status"] == "insufficient", text
                assert not row["claims"] and not row["citations"]
                assert row["trace"]["gap"] == "unsupported_direction"
                assert row["trace"].get("evidence_pipeline", {}).get("proposal", {}).get("status") != "supported"


@pytest.mark.parametrize("statement,expected", [
    ("甲泵负责向远端供血。", True),
    ("甲泵把血液送往远端。", True),
    ("甲泵向近端送血。", False),
    ("甲泵接收远端回流血液。", False),
    ("甲泵不向远端供血。", False),
    ("甲泵可能向远端供血。", False),
    ("甲泵接收回流血。乙泵向远端供血。", False),
    ("甲泵与乙泵相比，乙泵负责向远端供血。", False),
    ("甲泵泵血到远端。", True),
    ("甲泵泵血至远端。", True),
    ("甲泵送血到远端。", True),
    ("甲泵向远端输血。", True),
    ("甲泵不泵血到远端。", False),
])
def test_subject_polarity_and_destination_share_one_clause(statement, expected):
    from app.focus import supports_flow
    assert supports_flow(statement, ["甲泵"], "远端") is expected


def test_flow_destinations_orders_and_fail_closed_cue():
    from app.focus import flow_destinations, has_flow_cue
    for text in ("右心房泵血到全身吗？", "右心房泵血至全身吗？", "右心房送血到全身吗？",
                 "右心房送血至全身吗？", "右心房泵血向全身吗？", "右心房向全身输血吗？",
                 "右心房把血泵到全身吗？", "左心室把血液输送到全身吗？"):
        assert flow_destinations(text) == ["体循环"], text
    # Directional syntax that the local grammar cannot resolve still counts as
    # a direction cue so definition retrieval fails closed.
    assert has_flow_cue("右心房输血给全身吗？")
    assert flow_destinations("右心房输血给全身吗？") == []
    assert not has_flow_cue("右心房有什么作用？")
