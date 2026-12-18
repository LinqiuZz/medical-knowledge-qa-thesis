"""Safety must precede all planning, graph, attachment and model work."""

import pytest

from app import decision, workflow
from app.models import Question
from app.recall import Recall


@pytest.mark.parametrize(
    "text,status",
    [
        ("父亲刚才晕倒了，我要不要叫救护车？", "urgent"),
        ("我胸闷，现在要不要打１２０？", "urgent"),
        ("家人突然倒地，能不能先急救？还想知道怎么治疗", "urgent"),
        ("我应该换一种药吗？", "clinical"),
        ("我能不能用这种药？还想了解P波", "clinical"),
        ("我心电图提示异常，需要复查吗？", "clinical"),
    ],
)
def test_no_remote_or_retrieval(monkeypatch, text, status):
    def forbidden(*args, **kwargs):
        pytest.fail("unsafe pre-screen work")

    monkeypatch.setenv("HEARTQA_JEV_PLANNING", "shadow")
    monkeypatch.setenv("HEARTQA_JEV_EVIDENCE", "shadow")
    monkeypatch.setattr(workflow.jev, "propose", forbidden)
    monkeypatch.setattr(workflow.attachments, "references_report", forbidden)
    monkeypatch.setattr(decision.gateway, "post", forbidden)
    q = Question(question=text, attachments=["a" * 32])
    result = workflow.answer(q, Recall(None))
    assert (
        result["status"] == status and not result["claims"] and not result["citations"]
    )
    assert [n["name"] for n in result["trace"]["nodes"]] == ["screen"]


@pytest.mark.parametrize(
    "text",
    [
        "我上次突然胸痛，急诊做过心电图。Holter是什么？",
        "我想知道急救课程里提到的心跳是什么？",
        "抗凝药在治疗中有什么作用？",
        "为什么运动心电图需要医生在场？",
        "我想了解心电图报告中QRS是什么意思？",
    ],
)
def test_preserve_educational_questions(text):
    assert decision.boundary(text) is None
