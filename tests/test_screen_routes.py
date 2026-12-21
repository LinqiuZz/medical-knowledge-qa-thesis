"""Exercise HTTP safety before attachment, dialogue, graph and model work."""
from collections import Counter
import json

import pytest
from fastapi import HTTPException
from fastapi.testclient import TestClient

from app import gateway, plan_adapter, qa, workflow
from app.api import questions
from app.main import create_app


@pytest.fixture
def probes(tmp_path, monkeypatch):
    monkeypatch.setenv("ECG_DB", str(tmp_path / "screen.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    for name in ("NEO4J_URI", "JEV_API_KEY", "TYPESAFE_API_KEY", "WEMM_API_KEY",
                 "LINGSHU_API_KEY", "QWEN_RERANK_API_KEY", "LANGFUSE_PUBLIC_KEY",
                 "LANGFUSE_SECRET_KEY"):
        monkeypatch.delenv(name, raising=False)
    calls = Counter()

    def spy(module, name, replacement=None):
        original = getattr(module, name)

        def invoke(*args, **kwargs):
            calls[name] += 1
            return (replacement or original)(*args, **kwargs)
        monkeypatch.setattr(module, name, invoke)

    def no_network(*args, **kwargs):
        pytest.fail("unexpected network access")

    spy(questions.attachments, "check_owner", lambda *args: None)
    spy(questions.attachments, "references_report", lambda *a, **kw: ([], {}))
    spy(questions.dialogue, "resolve")
    spy(workflow.jev, "propose")
    spy(plan_adapter, "build_shadow")
    spy(workflow.semantic, "review")
    spy(qa, "_answer_one")
    spy(questions.lingshu, "generate", lambda *args: ())
    spy(gateway, "post", no_network)
    spy(gateway, "stream", no_network)
    with TestClient(create_app()) as client:
        class EmptyGraph:
            def retrieve(self, *args, **kwargs):
                return []
        monkeypatch.setattr(client.app.state, "graph", EmptyGraph())
        yield client, calls


PATHS = ("", "/stream", "/compare?expanded=true")


def submit(client, path, text):
    return client.post("/api/qa" + path, json={
        "question": text, "attachments": ["a" * 32], "mode": "rag",
        "generator": "lingshu", "decision": "local", "semantic": False,
        "rerank": False, "save_history": False,
    })


def unpack(response, path):
    assert response.status_code == 200, response.text
    if path == "/stream":
        events = [json.loads(line.removeprefix("data: ")) for line in response.iter_lines() if line]
        assert events[-1]["type"] == "result"
        return [events[-1]["data"]]
    if path:
        return [response.json()[name] for name in ("rag", "sag", "hybrid")]
    return [response.json()]


@pytest.mark.parametrize("path", PATHS)
def test_no_work_before_screen_and_positive_control(probes, monkeypatch, path):
    client, calls = probes
    for flag in ("off", "shadow"):
        for key in ("PLAN_CONTRACT", "JEV_PLANNING", "JEV_EVIDENCE", "SUBQUESTION_REVIEW"):
            monkeypatch.setenv("HEARTQA_" + key, flag)
        for text, status in [
            ("①我现在胸痛，呼吸困难怎么办？", "urgent"),
            ("我应该换一种药吗？还想了解P波", "clinical"),
            ("I can't breathe!", "urgent"),
            ("Should I stop my medication?", "clinical"),
            ("心电图检查多少钱？", "insufficient"),
        ]:
            for item in unpack(submit(client, path, text), path):
                assert item["status"] == status
                assert not item["claims"] and not item["citations"]
                assert [n["name"] for n in item["trace"]["nodes"]] == ["screen"]
            assert not calls
    results = unpack(submit(client, path, "P波是什么？"), path)
    assert calls == Counter(check_owner=1, resolve=1, references_report=len(results),
                            propose=len(results), build_shadow=len(results),
                            _answer_one=len(results), generate=len(results))


@pytest.mark.parametrize("path", PATHS)
def test_attachment_rejection_precedes_work(probes, monkeypatch, path):
    client, calls = probes

    def reject(aid, owner):
        assert aid == "a" * 32 and owner is None
        calls["rejected"] += 1
        raise HTTPException(404, "attachment unavailable")

    monkeypatch.setattr(questions.attachments, "check_owner", reject)
    assert submit(client, path, "P波是什么？").status_code == 404
    assert calls == {"rejected": 1}


@pytest.mark.parametrize("path", PATHS)
@pytest.mark.parametrize("case", ["other_owner", "expired", "incomplete"])
def test_real_attachment_guard_before_dialogue(tmp_path, monkeypatch, path, case):
    import time
    from app import attachments

    aid = "a" * 32
    folder = tmp_path / aid
    folder.mkdir()
    if case != "incomplete":
        (folder / "meta.json").write_text(json.dumps({
            "id": aid, "owner": "someone" if case == "other_owner" else None,
            "created_at": 0 if case == "expired" else time.time(),
        }), encoding="utf8")
    monkeypatch.setattr(attachments, "directory", lambda: tmp_path)
    monkeypatch.setenv("ECG_DB", str(tmp_path / "qa.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    monkeypatch.delenv("NEO4J_URI", raising=False)

    def forbidden(*a, **kw):
        pytest.fail("rejected attachment triggered processing")

    with TestClient(create_app()) as client:
        monkeypatch.setattr(questions.dialogue, "resolve", forbidden)
        monkeypatch.setattr(questions, "answer", forbidden)
        monkeypatch.setattr(attachments, "references_report", forbidden)
        monkeypatch.setattr(gateway, "post", forbidden)
        monkeypatch.setattr(gateway, "stream", forbidden)
        assert submit(client, path, "P波是什么？").status_code == 404


@pytest.mark.parametrize("path", PATHS)
def test_real_owner_and_lease_order(tmp_path, monkeypatch, path):
    import httpx
    import time
    from app import attachments, usage_governance

    monkeypatch.setenv("ECG_DB", str(tmp_path / "lease.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    monkeypatch.setenv("ECG_ATTACHMENT_DIR", str(tmp_path / "files"))
    monkeypatch.setenv("HEARTQA_MODEL_LEDGER", "1")
    monkeypatch.setenv("HEARTQA_MODEL_MAX_ATTEMPTS", "4")
    for key in ("NEO4J_URI", "JEV_API_KEY", "LINGSHU_API_KEY", "TYPESAFE_API_KEY",
                "LANGFUSE_PUBLIC_KEY", "LANGFUSE_SECRET_KEY"):
        monkeypatch.delenv(key, raising=False)
    usage_governance.reset()
    order = []
    owner = attachments.check_owner
    resolve = questions.dialogue.resolve

    def check(aid, actor):
        order.append(aid)
        return owner(aid, actor)

    def dialogue(*args):
        order.append("resolve")
        return resolve(*args)

    def respond(request):
        assert usage_governance.report()["service"]["active"] == 1
        order.append("send")
        return httpx.Response(200, json={"answer": "ok"})

    def answer(q, recall, observer=None):
        order.append(q.mode)
        gateway.post("qwen", "https://unit.invalid/", client=mock, json={"model": "fake"})
        return {"status": "answered", "answer": "ok", "trace": {}, "claims": [], "citations": []}

    ids = ["b" * 32, "a" * 32]
    monkeypatch.setattr(attachments, "check_owner", check)
    monkeypatch.setattr(questions.dialogue, "resolve", dialogue)
    monkeypatch.setattr(questions, "answer", answer)
    monkeypatch.setattr(questions.lingshu, "generate", lambda *args: ())
    with httpx.Client(transport=httpx.MockTransport(respond)) as mock, TestClient(create_app()) as client:
        payload = {"question": "我现在胸痛怎么办？", "mode": "rag", "generator": "extract",
                   "attachments": ids, "save_history": False, "decision": "local"}
        def run():
            return client.post("/api/qa" + path, json=payload)

        assert all(item["status"] == "urgent" for item in unpack(run(), path))
        assert order == []
        payload["question"] = "P波是什么？"
        for aid in ids:
            folder = attachments.directory() / aid
            folder.mkdir()
            (folder / "meta.json").write_text(json.dumps({
                "id": aid, "owner": "other" if aid == ids[1] else None,
                "created_at": time.time(),
            }), encoding="utf8")
        assert run().status_code == 404
        assert order == ids
        assert usage_governance.report()["counts"]["admitted"] == 0
        order.clear()
        (folder / "meta.json").write_text(json.dumps({
            "id": aid, "owner": None, "created_at": time.time(),
        }), encoding="utf8")
        items = unpack(run(), path)
        modes = ["rag", "sag", "hybrid"] if path.startswith("/compare") else ["rag"]
        assert len(items) == len(modes)
        assert order == ids + ["resolve"] + [v for mode in modes for v in (mode, "send")]
        report = usage_governance.report()
        assert report["service"]["active"] == 0
        for key in ("admitted", "attempts", "success"):
            assert report["categories"]["cloud"]["counts"][key] == len(modes)


@pytest.mark.parametrize("path", PATHS)
def test_matrix_at_http_boundary(probes, monkeypatch, path):
    import runpy
    from pathlib import Path

    cases = runpy.run_path(str(Path(__file__).with_name("test_safety_matrix_v1.py")))["cases"]
    client, calls = probes

    def allowed(*args, **kwargs):
        calls["answer"] += 1
        return {"status": "answered", "answer": "ok", "claims": [], "citations": [], "trace": {}}

    monkeypatch.setattr(questions, "answer", allowed)
    for flag in ("off", "shadow"):
        monkeypatch.setenv("HEARTQA_EVIDENCE_PIPELINE", flag)
        for group, text, expected in cases():
            calls.clear()
            items = unpack(submit(client, path, text), path)
            if expected is None:
                assert calls == Counter(check_owner=1, resolve=1, answer=len(items), generate=len(items))
            else:
                assert not calls, group
                assert all(row["status"] == expected and not row["claims"] and not row["citations"]
                           for row in items), group
