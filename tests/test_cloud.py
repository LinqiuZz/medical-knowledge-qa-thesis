"""Cloud contracts, isolation and fallbacks. All provider IO is replaced in this suite."""

import json
import uuid

import httpx
import pytest
from fastapi.testclient import TestClient

from app import decision, embeddings, lingshu, store, vector_index
from app.main import app
from app.models import Question


@pytest.fixture
def client(tmp_path, monkeypatch):
    for key in (
        "JEV_API_KEY",
        "TYPESAFE_API_KEY",
        "LINGSHU_API_KEY",
        "WEMM_API_KEY",
        "QWEN_RERANK_API_KEY",
        "NEO4J_URI",
    ):
        monkeypatch.delenv(key, raising=False)
    monkeypatch.setenv("ECG_DB", str(tmp_path / "test.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    monkeypatch.setenv("ECG_ATTACHMENT_DIR", str(tmp_path / "files"))
    with TestClient(app) as c:
        yield c


def events(client, question="P波是什么？", headers=None, **kw):
    r = client.post(
        "/api/qa/stream", json={"question": question, **kw}, headers=headers
    )
    r.raise_for_status()
    return [
        json.loads(line[6:]) for line in r.iter_lines() if line.startswith("data: ")
    ]


def test_cloud_text_rerank_respects_opt_out_and_boundaries(client, monkeypatch):
    from app import rerank

    calls = []
    monkeypatch.setenv("QWEN_RERANK_API_KEY", "test")

    def rank(question, ids, evidence):
        assert all(pid in evidence for pid in ids)
        calls.append(question)
        return ids, {"status": "ready", "model": rerank.MODEL, "elapsed_ms": 2}

    monkeypatch.setattr(rerank, "rank", rank)
    payload = {"question": "P波是什么？", "save_history": False, "generator": "extract"}
    for extra in ({"decision": "local"}, {"decision": "trained"}, {"rerank": False},
                  {"semantic": False}, {"question": "我现在胸痛呼吸困难怎么办？"}):
        client.post("/api/qa", json={**payload, **extra}).raise_for_status()
    assert not calls
    item = client.post("/api/qa", json={**payload, "rerank": True}).raise_for_status().json()
    assert len(calls) == 1 and item["trace"]["rerank"]["status"] == "ready"
    assert any(n.get("rerank_status") == "ready" for n in item["trace"]["nodes"])


def test_default_jev_hybrid_and_offline(monkeypatch):
    monkeypatch.setenv("JEV_API_KEY", "test")
    q = Question(question="QTc 校正的原始间期终点所在的波形反映什么？")
    assert q.decision == "jev"

    def choose(req):
        payload = json.loads(req.content)
        assert set(payload["questions"]["route"]["criteria"]) == {
            "rag",
            "sag",
            "hybrid",
        }
        return httpx.Response(
            200,
            json={
                "answers": {
                    "route": {"type": "choice", "choice": "hybrid", "confidence": 0.91}
                }
            },
        )

    with httpx.Client(transport=httpx.MockTransport(choose)) as remote:
        result = decision.route(q, ["QTC"], "chain", remote, steps=2)
        assert (result["provider"], result["mode"]) == ("jev", "hybrid")

    def offline(req):
        raise httpx.ConnectError("offline")

    with httpx.Client(transport=httpx.MockTransport(offline)) as remote:
        result = decision.route(
            Question(question="P波是什么？"), ["PW"], "definition", remote
        )
        assert result["provider"] == "trained" and result["reason"] == "jev_unavailable"
        assert decision.route(q, ["QTC"], "chain", remote)["mode"] == "hybrid"


def test_stream_verified_once_and_private(client, monkeypatch):
    login = client.post(
        "/api/auth/register", json={"username": "tester", "password": uuid.uuid4().hex}
    ).json()
    headers = {"Authorization": "Bearer " + login["access_token"]}

    def stream(prompt, instruction):
        phrase = json.loads(prompt)["可选依据"][0]
        yield phrase[:2]
        yield phrase[2:]

    monkeypatch.setenv("LINGSHU_API_KEY", "test")
    monkeypatch.setattr(lingshu, "tokens", stream)
    rows = events(client, headers=headers)
    result = rows[-1]["data"]
    assert result["trace"]["generator"] == "lingshu_verified"
    assert (
        "".join(x["text"] for x in rows if x["type"] == "delta")
        == result["lead"]["text"]
    )
    assert result["lead"]["citations"] == result["claims"][0]["citations"]
    assert client.get("/api/history", headers=headers).json()["total"] == 1
    assert client.get("/api/history").status_code == 401


def test_reject_unsupported_and_disconnected(client, monkeypatch):
    monkeypatch.setenv("LINGSHU_API_KEY", "test")

    def invalid(*args):
        yield "无依据的答案"

    monkeypatch.setattr(lingshu, "tokens", invalid)
    rows = events(client)
    assert "无依据的答案" not in str(rows)
    assert rows[-1]["data"]["trace"]["lingshu"]["answer"] == "fallback"

    def disconnect(*args):
        raise httpx.ReadTimeout("test")

    monkeypatch.setattr(lingshu, "tokens", disconnect)
    final = events(client)[-1]["data"]
    assert final["trace"]["generator"] == "extract" and final["claims"]


def test_stream_revision_change(client, monkeypatch):
    monkeypatch.setenv("LINGSHU_API_KEY", "test")

    def retire(prompt, instruction):
        with store.database(True) as db:
            db.execute("UPDATE revision SET state='withdrawn' WHERE state='published'")
        yield json.loads(prompt)["可选依据"][0]

    monkeypatch.setattr(lingshu, "tokens", retire)
    rows = events(client)
    assert rows[-1]["type"] == "error" and rows[-1]["status"] == 409
    assert all(x["type"] != "result" for x in rows)


def test_local_and_safety_skip_providers(client, monkeypatch):
    def forbidden(*a, **kwargs):
        pytest.fail("provider contacted")

    for name in ["LINGSHU_API_KEY", "WEMM_API_KEY", "JEV_API_KEY"]:
        monkeypatch.setenv(name, "test")
    monkeypatch.setattr(httpx, "post", forbidden)
    monkeypatch.setattr(lingshu, "tokens", forbidden)
    monkeypatch.setattr(embeddings, "embed_texts", forbidden)
    f = client.post(
        "/api/attachments?semantic=false",
        files={"file": ("note.txt", b"demo", "text/plain")},
    ).json()
    for question, expected in [
        ("我现在胸痛不缓解", "urgent"),
        ("我应该吃什么药", "clinical"),
    ]:
        assert (
            events(client, question, attachments=[f["id"]])[-1]["data"]["status"]
            == expected
        )
    for mode in ("local", "trained"):
        assert Question(question="P波是什么？", decision=mode).generator == "extract"
        result = events(
            client,
            decision=mode,
            generator="extract",
            semantic=False,
            attachments=[f["id"]],
        )[-1]["data"]
        assert result["trace"]["decision"]["provider"] == mode


def test_vector_reuse_refresh_filter_and_outage(client, monkeypatch):
    monkeypatch.setenv("WEMM_API_KEY", "test")
    monkeypatch.setenv("WEMM_DIMENSIONS", "2")
    calls = []

    def embed(texts):
        calls.extend(texts)
        return [[1, 0] if "P" in text else [0, 1] for text in texts]

    monkeypatch.setattr(embeddings, "embed_texts", embed)
    cards = vector_index.active()
    vector_index.build()
    assert vector_index.coverage(cards)["indexed"] == len(cards)
    calls.clear()
    vector_index.build()
    assert not calls
    ids, report = vector_index.search("P波", cards, 3)
    assert len(ids) == 3 and report["status"] == "ready"
    subset = {k: c for k, c in cards.items() if k != ids[0]}
    assert ids[0] not in vector_index.search("P波", subset, 100)[0]

    def fail(*args):
        raise embeddings.EmbeddingError("offline")

    monkeypatch.setattr(embeddings, "embed_texts", fail)
    item = events(client, mode="rag", semantic=True)[-1]["data"]
    assert item["trace"]["vectors"]["status"] == "unavailable" and item["claims"]
    monkeypatch.setenv("WEMM_EMBEDDING_MODEL", "another-model")
    assert vector_index.coverage(cards)["indexed"] == 0


def test_no_reasoning_content(monkeypatch):
    def fake(*args, **kw):
        chunks = [
            {"choices": []},
            {"choices": [{"delta": {"reasoning_content": "secret"}}]},
            {"choices": [{"delta": {"content": "有效"}}]},
            {"choices": [{"delta": {}, "finish_reason": "stop"}]},
        ]
        from contextlib import nullcontext

        return nullcontext(
            httpx.Response(
                200,
                request=httpx.Request("POST", "https://example.org"),
                text="".join("data: " + json.dumps(x) + "\n\n" for x in chunks)
                + "data: [DONE]\n\n",
            )
        )

    monkeypatch.setattr(httpx, "stream", fake)
    assert list(lingshu.tokens("test", "test")) == ["有效"]


def test_vision_sse_and_history_privacy(client, monkeypatch):
    import io

    from PIL import Image

    login = client.post(
        "/api/auth/register", json={"username": "owner", "password": uuid.uuid4().hex}
    ).json()
    headers = {"Authorization": "Bearer " + login["access_token"]}
    with io.BytesIO() as stream:
        Image.new("RGB", (64, 64), "red").save(stream, "PNG")
        aid = client.post(
            "/api/attachments?semantic=false",
            headers=headers,
            files={"file": ("red.png", stream.getvalue(), "image/png")},
        ).json()["id"]
    monkeypatch.setenv("LINGSHU_API_KEY", "mock")

    def image_answer(content, instruction):
        assert content[0]["image_url"]["url"].startswith("data:image/jpeg;base64,")
        yield "画面呈红色。"

    monkeypatch.setattr(lingshu, "tokens", image_answer)
    unconsented = {"question": "图中有什么颜色？", "attachments": [aid]}
    assert client.post("/api/qa/stream", json=unconsented).status_code == 404
    local_data = events(client, headers=headers, **unconsented)[-1]["data"]
    assert "material_answer" not in local_data
    assert local_data["trace"]["lingshu"]["material"] == "local_only"

    request = {
        "question": "图中有什么颜色？",
        "attachments": [aid],
        "attachment_consent": {
            "status": "granted",
            "embedding": False,
            "multimodal": True,
            "attachment_ids": [aid],
        },
    }
    data = events(client, headers=headers, **request)[-1]["data"]
    assert data["material_answer"] == "画面呈红色。" and not data["claims"]
    saved = client.get(
        "/api/history/" + str(data["conversation"]["id"]), headers=headers
    ).text
    assert "画面呈红色" not in saved and aid not in saved


def test_langfuse_metadata_excludes_content(client, monkeypatch):
    from contextlib import nullcontext
    from types import SimpleNamespace

    from app import observability

    monkeypatch.setenv("LANGFUSE_BASE_URL", "https://remote.example:3000")
    assert observability.status() == "invalid_local_url"
    created = []
    root = {}

    def observe(**kw):
        span = SimpleNamespace(
            trace_id="test",
            id=f"span-{len(created)}",
            name=kw["name"],
            metadata={},
        )

        def update(*, metadata):
            span.metadata = metadata

        span.update = update
        created.append((kw, span))
        if kw["name"] == "heartqa.qa":
            root["span"] = span
        return nullcontext(span)

    monkeypatch.setattr(observability, "status", lambda: "configured")
    monkeypatch.setattr(
        observability,
        "client",
        lambda: SimpleNamespace(start_as_current_observation=observe),
    )
    r = events(client)[-1]["data"]
    nodes = [kw for kw, _ in created if kw["name"].startswith("node.")]
    children = [span for kw, span in created if kw["name"].startswith("node.")]
    metadata = [span.metadata for _, span in created]
    span = root["span"]
    assert r["trace"]["langfuse"] == "test"
    assert span.metadata["citations"] >= 1
    assert {item["label"] for item in span.metadata["nodes"]} >= {
        "安全边界",
        "问题拆解",
        "检索与生成",
    }
    assert nodes and all(
        kw["trace_context"]["parent_span_id"] == span.id for kw in nodes
    )
    assert all(kw["trace_context"]["trace_id"] == "test" for kw in nodes)
    assert all("elapsed_ms" in item.metadata for item in children)
    assert "P波" not in str(metadata) and r["answer"] not in str(metadata)


def test_langfuse_transport_failure_does_not_break_answer(client, monkeypatch):
    from types import SimpleNamespace

    from app import observability

    def observe(**kw):
        raise RuntimeError("collector down")

    monkeypatch.setattr(observability, "status", lambda: "configured")
    monkeypatch.setattr(
        observability,
        "client",
        lambda: SimpleNamespace(start_as_current_observation=observe),
    )
    r = events(client)[-1]["data"]
    assert r["answer"]
    assert r["trace"]["langfuse"] == "unavailable"


def test_langfuse_node_failure_keeps_answer_and_root_metrics(client, monkeypatch):
    from contextlib import nullcontext
    from types import SimpleNamespace

    from app import observability

    span = SimpleNamespace(trace_id="test", id="root", metadata={})
    span.update = lambda *, metadata: setattr(span, "metadata", metadata)

    def observe(**kw):
        if "trace_context" in kw:
            raise RuntimeError("child spans unavailable")
        return nullcontext(span)

    monkeypatch.setattr(observability, "status", lambda: "configured")
    monkeypatch.setattr(
        observability,
        "client",
        lambda: SimpleNamespace(start_as_current_observation=observe),
    )
    r = events(client)[-1]["data"]
    assert r["answer"]
    assert r["trace"]["langfuse"] == "test"
    assert span.metadata["nodes"]


@pytest.mark.parametrize("outcome", ["observed", "fallback"])
def test_langfuse_material_status_is_independent_of_evidence(outcome):
    from app.observability import metrics

    row = {
        "status": "insufficient",
        "citations": [],
        "material_answer": "private text",
        "trace": {
            "decision": {"provider": "local"},
            "lingshu": {"material": outcome, "answer": "private text"},
        },
    }
    data = metrics(row)
    assert data["status"] == "insufficient" and data["material_status"] == outcome
    assert "answer_status" not in data and "private text" not in str(data)


def test_moark_choice_is_not_overridden_by_chain_or_confidence(monkeypatch):
    monkeypatch.setenv("JEV_API_KEY", "test")
    q = Question(question="QTc 校正的原始间期终点所在的波形反映什么？")
    for confidence in (0.0, 0.69, 0.94):

        def respond(req, score=confidence):
            return httpx.Response(
                200,
                json={
                    "answers": {
                        "route": {
                            "type": "choice",
                            "choice": "rag",
                            "confidence": score,
                        }
                    }
                },
            )

        with httpx.Client(transport=httpx.MockTransport(respond)) as transport:
            d = decision.route(q, ["QTC"], "chain", transport, steps=2)
            assert (
                d["mode"] == "rag"
                and d["provider"] == "jev"
                and d["reason"] == "choice"
                and d["model_choice"] == "rag"
            )


def test_reading_semantic_scoped_and_publication_check(client, monkeypatch):
    from app import textbooks

    records = {
        "1": {
            "rowid": 1,
            "book": "a",
            "chapter": "cha",
            "seq": 1,
            "anchor": "x",
            "heading": "Topic",
            "body": "original",
        },
        "2": {
            "rowid": 2,
            "book": "b",
            "chapter": "chb",
            "seq": 2,
            "anchor": "y",
            "heading": "Other",
            "body": "other",
        },
    }
    def scoped_cards(db, book="", chapter=""):
        return {
            key: row for key, row in records.items()
            if (not book or row["book"] == book) and (not chapter or row["chapter"] == chapter)
        }

    monkeypatch.setattr(vector_index, "reading_cards", scoped_cards)
    monkeypatch.setenv("WEMM_API_KEY", "test")
    monkeypatch.setenv("WEMM_DIMENSIONS", "2")
    monkeypatch.setattr(embeddings, "reading_batch", lambda texts: [[1, 0], [0, 1]])
    vector_index.build(reading=True)
    assert vector_index.coverage(records, True)["indexed"] == 2
    assert vector_index.coverage(vector_index.active())["indexed"] == 0
    monkeypatch.setattr(embeddings, "embed_texts", lambda texts: [[0, 1]])
    response = client.get("/api/textbooks/search?q=查阅&semantic=true&limit=1").json()
    assert response["total"] == 2 and response["items"][0]["body"] == "other"
    filtered = client.get(
        "/api/textbooks/search?q=查阅&semantic=true&chapter=cha"
    ).json()
    assert filtered["total"] == 1 and filtered["items"][0]["book"] == "a"
    monkeypatch.setattr(textbooks, "search", lambda *a: {"items": [], "total": 0})

    def retire(texts):
        with store.database(True) as db:
            db.execute("UPDATE revision SET state='withdrawn' WHERE state='published'")
        return [[0, 1]]

    monkeypatch.setattr(embeddings, "embed_texts", retire)
    changed = client.get("/api/textbooks/search?q=查阅&semantic=true").json()
    assert changed["vectors"]["status"] == "updated" and not changed["items"]


def test_query_timeout_distinct_from_bulk(monkeypatch):
    monkeypatch.setenv("WEMM_API_KEY", "test")
    waits = []

    def timeout(*args, **kwargs):
        waits.append(kwargs["timeout"].read)
        raise httpx.ReadTimeout("test")

    monkeypatch.setattr(httpx, "post", timeout)
    for texts in (["问题"], ["资料1", "资料2"]):
        with pytest.raises(embeddings.EmbeddingError):
            embeddings.embed_texts(texts)
    assert waits == [8, 60]
