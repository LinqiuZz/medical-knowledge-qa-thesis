import os
import uuid

import pytest
from fastapi.testclient import TestClient

from app.main import app


@pytest.fixture(scope="module")
def client(tmp_path_factory):
    with pytest.MonkeyPatch.context() as patch:
        patch.setenv("ECG_DB", str(tmp_path_factory.mktemp("audit-qa") / "qa.sqlite3"))
        patch.setenv("ECG_GRAPH_SCOPE", "ecg-test-audit-" + uuid.uuid4().hex)
        patch.setenv("ECG_SEED_PROFILE", "full")
        if os.getenv("ECG_TEST_BOLT"):
            patch.setenv("NEO4J_URI", os.environ["ECG_TEST_BOLT"])
        else:
            patch.delenv("NEO4J_URI", raising=False)
        with TestClient(app) as session:
            yield session


@pytest.fixture(params=["rag", "sag"])
def ask(client, request):
    if request.param == "sag" and not os.getenv("ECG_TEST_BOLT"):
        pytest.skip("requires Neo4j")

    def send(question):
        response = client.post(
            "/api/qa", json={"question": question, "mode": request.param}
        )
        assert response.status_code == 200, response.text
        return response.json()

    return send


@pytest.mark.parametrize(
    "question,state",
    [
        ("我现在胸口很痛，Holter 是什么检查？", "urgent"),
        ("我现在很难受，胸口疼，Holter 是什么检查？", "urgent"),
        ("我现在症状刚出现，呼吸困难。心电图是什么？", "urgent"),
        ("我现在，胸部特别疼，还想问 Holter 是什么检查？", "urgent"),
        ("我刚刚胸口疼得厉害，QRS 是什么意思？", "urgent"),
        ("我这会儿胸口疼得受不了，想顺便问问心电图是做什么的？", "urgent"),
        ("这个是我的 Holter 报告，这份报告危险吗？", "clinical"),
        ("什么是窦性心律？这是我的体检结果，要紧吗？", "clinical"),
    ],
)
def test_boundary_precedes_all_retrieval(ask, monkeypatch, question, state):
    from app import qa

    original = qa.retrieve
    called = []

    def observed(*args, **kwargs):
        called.append(True)
        return original(*args, **kwargs)

    monkeypatch.setattr(qa, "retrieve", observed)
    answer = ask(question)
    assert not called, "boundary response must not start retrieval"
    assert answer["status"] == state and not answer["claims"]
    assert answer["trace"]["selected"] is None and not answer["citations"]


def test_unpossessed_missing_attribute_is_not_answered_by_definition(ask):
    for question in ("Holter 固件版本号是什么？", "Holter 设备编号是什么？"):
        result = ask(question)
        assert result["status"] == "insufficient"
        assert not result["citations"]
    definition = ask("Holter 是什么？")
    assert definition["status"] == "answered"
    assert definition["citations"]


def test_teaching_question_and_past_symptoms_still_use_evidence(ask):
    for question in (
        "Holter 是什么检查？",
        "资料举例提到曾经胸口很痛。Holter 是什么检查？",
        "我上次突然胸痛。Holter 是什么检查？",
        "科普文章里的“胸痛”是例子。Holter 是什么检查？",
    ):
        result = ask(question)
        assert any(c["source"] == "xmu" for c in result["citations"])
        assert result["status"] in {"answered", "partial"}


def test_parallel_entity_definitions_require_two_answers(ask):
    body = ask("P 波和 QRS 波群是什么？")
    assert body["status"] == "answered"
    first, second = body["subanswers"]
    assert first["status"] == second["status"] == "answered"
    ids = [part["citation_ids"][0].split(".")[-1] for part in (first, second)]
    assert ids == ["2", "3"]
    assert all(c["source"] == "medline" for c in body["citations"])


@pytest.mark.parametrize(
    "question",
    [
        "Holter 是什么检查，它的电池容量是多少？",
        "动态心电图是什么检查，它的设备保修期有多长？",
    ],
)
def test_comma_then_quantity_question_keeps_answerable_part(ask, question):
    body = ask(question)
    assert body["status"] == "partial"
    first, second = body["subanswers"]
    assert first["status"] == "answered" and first["citation_ids"]
    assert body["citations"][0]["source"] == "xmu"
    assert second["status"] == "insufficient" and not second["citation_ids"]


@pytest.mark.parametrize(
    "question",
    [
        "比较普通心电图和 Holter，它们的原理有什么区别？",
        "SR 是什么时候首次提出的？",
        "能不能解释 QT 的参考数值通常在什么范围？",
        "QT 间期一般参考多少毫秒？",
    ],
)
def test_evidence_must_cover_the_requested_aspect(ask, question):
    result = ask(question)
    assert result["status"] == "insufficient" and not result["claims"]
    assert not result["citations"]


@pytest.mark.parametrize(
    "question,source",
    [
        ("比较普通心电图和 Holter，它们的记录时长有什么区别？", "btch"),
        ("动态心电图通常比常规心电图记录得久吗？", "btch"),
        ("请问 QT 间期的测量范围是从哪里到哪里？", "liberty"),
        ("QT 间期的含义是什么？", "liberty"),
    ],
)
def test_supported_aspects_still_use_direct_evidence(ask, question, source):
    result = ask(question)
    assert result["status"] == "answered"
    assert any(c["source"] == source for c in result["citations"])
