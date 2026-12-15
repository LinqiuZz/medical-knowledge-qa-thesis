import pytest
from fastapi.testclient import TestClient

from app.focus import requested_detail
from app.main import app


@pytest.fixture
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("ECG_DB", str(tmp_path / "qa.sqlite3"))
    monkeypatch.delenv("NEO4J_URI", raising=False)
    with TestClient(app) as c:
        yield c


@pytest.mark.parametrize(
    "question,detail",
    [
        ("Holter 记录仪的防水等级是多少？", "防水等级"),
        ("QT 间期正常上限是多少？", "正常上限"),
        ("心电图的英文缩写是什么？", "英文缩写"),
        ("请介绍 QT 间期的测量范围。", "测量范围"),
        ("SR 表示什么？", None),
        ("请解释 QT 间期的含义。", None),
    ],
)
def test_requested_detail_patterns(question, detail):
    assert requested_detail(question) == detail


def test_attribute_question_without_de_is_refused(client):
    for question in ("QT 间期正常上限是多少？", "心电图的英文缩写是什么？"):
        body = (
            client.post("/api/qa", json={"question": question, "mode": "rag"})
            .raise_for_status()
            .json()
        )
        assert body["status"] == "insufficient"
        assert body["trace"].get("gap") == "attribute"
        assert not body["claims"] and not body["citations"]


def test_measurement_range_question_still_answered(client):
    body = (
        client.post(
            "/api/qa", json={"question": "请介绍 QT 间期的测量范围。", "mode": "rag"}
        )
        .raise_for_status()
        .json()
    )
    assert body["status"] == "answered"
    assert [c["source"] for c in body["citations"]] == ["liberty"]


def test_ambiguous_comparison_asks_for_two_names(client):
    body = (
        client.post(
            "/api/qa", json={"question": "十二导联和导联有什么区别？", "mode": "rag"}
        )
        .raise_for_status()
        .json()
    )
    assert body["status"] == "clarify" and not body["citations"]


@pytest.mark.parametrize(
    "question", ["窦性心律包含哪些波形？", "心电伪差和哪些检查相关？"]
)
def test_missing_relation_is_refused(client, question):
    body = (
        client.post("/api/qa", json={"question": question, "mode": "rag"})
        .raise_for_status()
        .json()
    )
    assert body["status"] == "insufficient" and not body["citations"]
