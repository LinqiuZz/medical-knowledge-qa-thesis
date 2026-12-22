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
    # Legitimate summaries must not be over-rejected (A-01 balance).
    ("甲泵的主要功能是向远端供血。", True),
    ("甲泵的主要作用为向远端泵血。", True),
    ("甲泵承担着向远端供血的任务。", True),
    ("甲泵通过向远端泵血维持循环。", True),
    ("甲泵向远端供血而不是接收回流。", True),
    ("甲泵是向远端泵血的心腔，不是接收回流的腔室。", True),
    ("甲泵负责把血液泵到远端。", True),
    ("甲泵不是向远端供血。", False),
    ("甲泵未向远端供血。", False),
    ("甲泵没有向远端供血。", False),
    ("甲泵与乙泵相比负责向远端供血。", False),
    # N1: trailing negation of the same clause's flow assertion is not support.
    ("甲泵向远端供血并非事实。", False),
    ("甲泵向远端供血并不成立。", False),
    ("甲泵向远端供血的说法错误。", False),
    ("甲泵向远端供血不是事实。", False),
    ("甲泵向远端供血不成立。", False),
    ("甲泵向远端供血不对。", False),
    ("甲泵向远端供血有误。", False),
    ("甲泵向远端供血并非如此。", False),
    ("甲泵向远端供血是不可能的。", False),
    # Genuine contrast remains positive for the asserted direction only.
    ("甲泵向远端供血而不是向近端供血。", True),
    ("甲泵向近端供血而不是向远端供血。", False),
    ("甲泵向远端供血，不是向近端供血。", True),
    # Question and hypothetical tone are not affirmative evidence.
    ("甲泵向远端供血吗？", False),
    ("甲泵向远端供血吗", False),
    ("甲泵向远端供血呢？", False),
    ("甲泵是否向远端供血。", False),
    ("甲泵是不是向远端供血。", False),
    ("甲泵能不能向远端供血。", False),
    ("甲泵会不会向远端供血。", False),
    ("甲泵也许会向远端供血。", False),
    ("甲泵大概向远端供血。", False),
    ("甲泵似乎向远端供血。", False),
    ("甲泵向远端供血的说法只是推测。", False),
    ("甲泵向远端供血只是假设。", False),
    # P1: indirect questions, question words and quoted questions are not evidence.
    ("甲泵向远端供血的部位有哪些", False),
    ("甲泵向远端供血的方式如何", False),
    ("甲泵向远端供血是什么机制", False),
    ("甲泵向远端供血是什么原因", False),
    ("甲泵向远端供血与否", False),
    ("甲泵向远端供血与否尚不明确。", False),
    ("甲泵“向远端供血吗”", False),
    ("甲泵“向远端供血吗”的说法。", False),
    ("甲泵向远端供血吗”", False),
    ("甲泵，向远端供血吗？", False),
    # P1 positive controls: nominal phrases and plain assertions remain evidence.
    ("甲泵向远端供血的原因主要是收缩。", True),
    ("甲泵的主要功能是向远端供血。", True),
    ("甲泵通过向远端泵血维持循环。", True),
    # P2: missing trailing negation complements and comma-separated negation.
    ("甲泵向远端供血并不存在。", False),
    ("甲泵向远端供血不存在。", False),
    ("甲泵向远端供血未必成立。", False),
    ("甲泵向远端供血不一定成立。", False),
    ("甲泵向远端供血的说法不实。", False),
    ("甲泵向远端供血是假的。", False),
    ("甲泵向远端供血是谎言。", False),
    ("甲泵向远端供血，并非事实。", False),
    ("甲泵向远端供血，但并不成立。", False),
    ("甲泵向远端供血，该说法错误。", False),
    # P3 boundary: 不能否定/不能否认/不可否认 contain 能否/可否 but are not
    # questions, and they are reserved modal hedging rather than direct support.
    ("甲泵向远端供血不能否定。", False),
    ("甲泵向远端供血不能否认。", False),
    ("甲泵向远端供血不可否认。", False),
    # P4: 可能机制/可能原因 are nominal phrases, not modal hypotheses.
    ("甲泵向远端供血的可能机制是收缩。", True),
    ("甲泵向远端供血的可能原因是收缩。", True),
    ("甲泵向远端供血的可能路径是主动脉。", True),
    ("甲泵向远端供血的可能来源是心脏。", True),
    ("甲泵可能向远端供血。", False),
    ("甲泵可能会向远端供血。", False),
    # P5: 并非向<other destination> is a destination contrast, not negation.
    ("甲泵向远端供血并非向近端供血。", True),
    # P6: 不是A，而是B asserts B and excludes A.
    ("甲泵不是向近端供血，而是向远端供血。", True),
    ("甲泵不是向近端供血而是向远端供血。", True),
    ("甲泵不是接收回流，而是向远端供血。", True),
    ("甲泵不是向远端供血，而是向近端供血。", False),
])
def test_subject_polarity_and_destination_share_one_clause(statement, expected):
    from app.focus import supports_flow
    assert supports_flow(statement, ["甲泵"], "远端") is expected


@pytest.mark.parametrize("statement", [
    "甲泵向远端供血而不是向近端供血。",
    "甲泵向远端供血，不是向近端供血。",
    "甲泵向远端供血并非向近端供血。",
    "甲泵不是向近端供血，而是向远端供血。",
    "甲泵不是向近端供血而是向远端供血。",
])
def test_contrast_refuses_only_the_excluded_destination(statement):
    from app.focus import supports_flow
    assert supports_flow(statement, ["甲泵"], "远端")
    assert not supports_flow(statement, ["甲泵"], "近端")


def test_reserved_modality_is_not_question_cue_or_affirmative_support():
    from app.focus import _FLOW_QUESTION_CUE, _FLOW_RESERVED_TONE, supports_flow
    for statement in (
        "甲泵向远端供血不能否定。",
        "甲泵向远端供血不能否认。",
        "甲泵向远端供血不可否认。",
    ):
        assert supports_flow(statement, ["甲泵"], "远端") is False
        assert not _FLOW_QUESTION_CUE.search(statement)
        assert _FLOW_RESERVED_TONE.search(statement)


def test_contrast_refuses_excluded_destination_in_reverse_order():
    from app.focus import supports_flow
    assert not supports_flow("甲泵向近端供血而不是向远端供血。", ["甲泵"], "远端")
    assert supports_flow("甲泵向近端供血而不是向远端供血。", ["甲泵"], "近端")
    assert not supports_flow("甲泵不是向远端供血，而是向近端供血。", ["甲泵"], "远端")
    assert supports_flow("甲泵不是向远端供血，而是向近端供血。", ["甲泵"], "近端")


def test_supports_flow_accepts_through_phrase_without_other_subject():
    from app.focus import supports_flow
    assert supports_flow("冠状动脉是为心肌输送血液的血管。", ["冠状动脉"], "心肌")
    assert not supports_flow("冠状动脉由另一血管向心肌供血。", ["冠状动脉"], "心肌")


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
