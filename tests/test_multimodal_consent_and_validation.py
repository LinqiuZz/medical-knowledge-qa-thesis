"""Issue #35: explicit attachment consent, buffered output validation, and stream edge cases.

All provider traffic in this module is intercepted by mock transports; no real
supplier or external network is ever contacted.
"""

from __future__ import annotations

import io
import json
import uuid
from contextlib import contextmanager, nullcontext
from types import SimpleNamespace

import httpx
import pytest
from fastapi.testclient import TestClient
from PIL import Image

from app import attachments, embeddings, gateway, lingshu, observability
from app.main import app


def _png_bytes(color: str = "red", size: tuple[int, int] = (32, 32)) -> bytes:
    buf = io.BytesIO()
    Image.new("RGB", size, color).save(buf, "PNG")
    return buf.getvalue()


def _sse(frames: list[dict | str], *, done: bool = True) -> str:
    lines = []
    for frame in frames:
        if isinstance(frame, str):
            lines.append(frame)
        else:
            lines.append("data: " + json.dumps(frame, ensure_ascii=False))
    if done:
        lines.append("data: [DONE]")
    return "\n\n".join(lines) + "\n\n"


@pytest.fixture
def isolated_client(tmp_path, monkeypatch):
    attachments.reset_runtime_state()
    for key in (
        "JEV_API_KEY",
        "TYPESAFE_API_KEY",
        "LINGSHU_API_KEY",
        "WEMM_API_KEY",
        "QWEN_RERANK_API_KEY",
        "NEO4J_URI",
        "LANGFUSE_BASE_URL",
    ):
        monkeypatch.delenv(key, raising=False)
    monkeypatch.setenv("ECG_DB", str(tmp_path / "qa.sqlite3"))
    monkeypatch.setenv("ECG_SEED_PROFILE", "core")
    monkeypatch.setenv("ECG_ATTACHMENT_DIR", str(tmp_path / "attachments"))
    monkeypatch.setenv("WEMM_DIMENSIONS", "2")
    with TestClient(app) as client:
        yield client


def _stream_events(client: TestClient, payload: dict, headers: dict | None = None):
    response = client.post("/api/qa/stream", json=payload, headers=headers)
    response.raise_for_status()
    return [
        json.loads(line[6:])
        for line in response.iter_lines()
        if line.startswith("data: ")
    ]


class MockGatewayRecorder:
    """Intercepts httpx.post (WeMM) and httpx.stream (Lingshu) without real IO."""

    def __init__(self, monkeypatch, *, lingshu_text="图中标注 PR 间期 < 0.12 s。"):
        self.wemm_calls: list[dict] = []
        self.lingshu_calls: list[dict] = []
        self.lingshu_text = lingshu_text
        self.wemm_handler = None
        self.lingshu_handler = None
        monkeypatch.setenv("WEMM_API_KEY", "mock-wemm-key")
        monkeypatch.setenv("LINGSHU_API_KEY", "mock-lingshu-key")
        monkeypatch.setattr(httpx, "post", self._post)
        monkeypatch.setattr(httpx, "stream", self._stream)

    def _post(self, url, **kwargs):
        self.wemm_calls.append({"url": url, "json": kwargs.get("json")})
        if self.wemm_handler is not None:
            return self.wemm_handler(url, kwargs)
        inputs = kwargs["json"]["input"]
        data = [
            {
                "index": idx,
                "embedding": [1.0, 0.0] if idx % 2 == 0 else [0.0, 1.0],
            }
            for idx, _ in enumerate(inputs)
        ]
        return httpx.Response(
            200,
            request=httpx.Request("POST", url),
            json={
                "data": data,
                "usage": {"prompt_tokens": len(inputs) * 4, "total_tokens": len(inputs) * 4},
            },
        )

    @contextmanager
    def _stream(self, method, url, **kwargs):
        self.lingshu_calls.append({"url": url, "json": kwargs.get("json")})
        if self.lingshu_handler is not None:
            yield self.lingshu_handler(url, kwargs)
            return
        body = _sse(
            [
                {"choices": [{"delta": {"content": self.lingshu_text}}]},
                {"choices": [{"delta": {}, "finish_reason": "stop"}]},
                {"choices": [], "usage": {"prompt_tokens": 12, "completion_tokens": 8}},
            ]
        )
        yield httpx.Response(
            200,
            request=httpx.Request(method, url),
            text=body,
        )


def _upload_sample_files(client: TestClient, headers: dict | None = None):
    doc = client.post(
        "/api/attachments",
        headers=headers,
        files={"file": ("note.txt", "合成教学记录：心电导联标定 10 mm/mV。".encode(), "text/plain")},
    ).json()
    img = client.post(
        "/api/attachments",
        headers=headers,
        files={"file": ("sample.png", _png_bytes("blue"), "image/png")},
    ).json()
    return doc, img


def test_health_discloses_attachment_processing_policy(isolated_client, monkeypatch):
    monkeypatch.setenv("WEMM_API_KEY", "mock")
    monkeypatch.setenv("LINGSHU_API_KEY", "mock")
    health = isolated_client.get("/health").json()
    policy = health["attachment_processing"]
    assert policy["default_mode"] == "local"
    assert set(policy["purposes"]) == {"embedding", "multimodal"}
    for purpose in policy["purposes"].values():
        assert purpose["enabled"] is True
        assert purpose["target_service"]
        assert purpose["model"]
        assert purpose["purpose"]
        assert purpose["data_scope"]
        assert "mock" not in json.dumps(purpose, ensure_ascii=False)


def test_default_upload_stays_local_even_with_semantic_param(isolated_client, monkeypatch):
    recorder = MockGatewayRecorder(monkeypatch)
    r1 = isolated_client.post(
        "/api/attachments",
        files={"file": ("a.txt", "本地默认解析测试".encode(), "text/plain")},
    ).json()
    r2 = isolated_client.post(
        "/api/attachments?semantic=true",
        files={"file": ("b.txt", "未授权不外传测试".encode(), "text/plain")},
    ).json()
    assert r1["embedded"] is False and r1["processing_mode"] == "local"
    assert r2["embedded"] is False and r2["processing_mode"] == "local"
    assert recorder.wemm_calls == []
    assert recorder.lingshu_calls == []


def test_four_consent_states_and_transfer_scope(isolated_client, monkeypatch):
    recorder = MockGatewayRecorder(monkeypatch)
    doc, img = _upload_sample_files(isolated_client)
    base_payload = {
        "question": "附件中的教学标注是什么？",
        "mode": "rag",
        "decision": "local",
        "generator": "lingshu",
        "attachments": [doc["id"], img["id"]],
        "save_history": False,
    }

    # 1. 未授权（省略 attachment_consent 或 status=local）-> 0 WeMM, 0 Lingshu
    res_unauth = isolated_client.post("/api/qa", json=base_payload).json()
    assert recorder.wemm_calls == []
    assert recorder.lingshu_calls == []
    assert res_unauth["trace"]["attachments"]["ranking"] == "local-text"
    assert res_unauth["trace"]["attachments"]["consent"]["status"] == "local"
    assert res_unauth["trace"]["lingshu"]["material"] == "local_only"
    assert "material_answer" not in res_unauth

    # 2. 取消（即使布尔值为 True，status=cancelled 也必须 fail-closed）-> 0 WeMM, 0 Lingshu
    res_cancel = isolated_client.post(
        "/api/qa",
        json={
            **base_payload,
            "attachment_consent": {
                "status": "cancelled",
                "embedding": True,
                "multimodal": True,
                "attachment_ids": [doc["id"], img["id"]],
            },
        },
    ).json()
    assert recorder.wemm_calls == []
    assert recorder.lingshu_calls == []
    assert res_cancel["trace"]["attachments"]["consent"]["status"] == "cancelled"
    assert res_cancel["trace"]["lingshu"]["material"] == "cancelled"
    assert "material_answer" not in res_cancel

    # 3a. 仅同意一类用途：仅向量化（且仅限定 doc）
    res_embed_only = isolated_client.post(
        "/api/qa",
        json={
            **base_payload,
            "attachment_consent": {
                "status": "granted",
                "embedding": True,
                "multimodal": False,
                "attachment_ids": [doc["id"]],
            },
        },
    ).json()
    assert len(recorder.wemm_calls) == 2  # 1 doc chunk batch + 1 query
    sent_inputs = [item for call in recorder.wemm_calls for item in call["json"]["input"]]
    assert all("image" not in item for item in sent_inputs)
    assert any("合成教学记录" in item.get("text", "") for item in sent_inputs)
    assert recorder.lingshu_calls == []
    assert res_embed_only["trace"]["attachments"]["ranking"] == "wemm-embedding"
    assert res_embed_only["trace"]["lingshu"]["material"] == "local_only"
    assert "material_answer" not in res_embed_only

    # 3b. 仅同意一类用途：仅多模态（且仅限定 img）
    recorder.wemm_calls.clear()
    recorder.lingshu_calls.clear()
    res_mm_only = isolated_client.post(
        "/api/qa",
        json={
            **base_payload,
            "attachment_consent": {
                "status": "granted",
                "embedding": False,
                "multimodal": True,
                "attachment_ids": [img["id"]],
            },
        },
    ).json()
    assert recorder.wemm_calls == []
    assert len(recorder.lingshu_calls) == 1
    user_parts = recorder.lingshu_calls[0]["json"]["messages"][1]["content"]
    assert sum(1 for p in user_parts if p["type"] == "image_url") == 1
    text_payload = json.loads(next(p["text"] for p in user_parts if p["type"] == "text"))
    assert text_payload["附件节选"] == []  # doc was NOT in consented attachment_ids
    assert res_mm_only["material_answer"] == "图中标注 PR 间期 < 0.12 s。"
    assert res_mm_only["trace"]["attachments"]["ranking"] == "local-text"

    # 4. 明确授权两类用途（doc + img）：doc 向量已缓存复用，img 补向量 + query，Lingshu 同时含图和文
    recorder.wemm_calls.clear()
    recorder.lingshu_calls.clear()
    res_both = isolated_client.post(
        "/api/qa",
        json={
            **base_payload,
            "attachment_consent": {
                "status": "granted",
                "embedding": True,
                "multimodal": True,
                "attachment_ids": [doc["id"], img["id"]],
            },
        },
    ).json()
    assert len(recorder.wemm_calls) == 2  # 1 image embed + 1 query (doc vectors reused)
    assert len(recorder.lingshu_calls) == 1
    user_parts = recorder.lingshu_calls[0]["json"]["messages"][1]["content"]
    assert sum(1 for p in user_parts if p["type"] == "image_url") == 1
    text_payload = json.loads(next(p["text"] for p in user_parts if p["type"] == "text"))
    assert len(text_payload["附件节选"]) == 1
    assert res_both["trace"]["attachments"]["ranking"] == "wemm-embedding"
    assert res_both["material_answer"] == "图中标注 PR 间期 < 0.12 s。"

    # 5. 撤销附件授权后，即使再次提交 granted，也不得发起新外部请求，且缓存向量被清除
    recorder.wemm_calls.clear()
    recorder.lingshu_calls.clear()
    revoked_doc = isolated_client.post(f"/api/attachments/{doc['id']}/revoke").json()
    revoked_img = isolated_client.post(f"/api/attachments/{img['id']}/revoke").json()
    assert revoked_doc["revoked"] is True and revoked_doc["embedded"] is False
    assert revoked_img["revoked"] is True and revoked_img["embedded"] is False

    res_revoked = isolated_client.post(
        "/api/qa",
        json={
            **base_payload,
            "attachment_consent": {
                "status": "granted",
                "embedding": True,
                "multimodal": True,
                "attachment_ids": [doc["id"], img["id"]],
            },
        },
    ).json()
    assert recorder.wemm_calls == []
    assert recorder.lingshu_calls == []
    assert res_revoked["trace"]["attachments"]["consent"]["status"] == "revoked"
    assert res_revoked["trace"]["lingshu"]["material"] == "revoked"
    assert "material_answer" not in res_revoked


def test_granted_without_attachment_scope_fails_closed(isolated_client, monkeypatch):
    recorder = MockGatewayRecorder(monkeypatch)
    doc, img = _upload_sample_files(isolated_client)
    result = isolated_client.post(
        "/api/qa",
        json={
            "question": "附件中的教学图片是什么颜色？",
            "mode": "rag",
            "decision": "local",
            "generator": "lingshu",
            "attachments": [doc["id"], img["id"]],
            "attachment_consent": {
                "status": "granted",
                "embedding": True,
                "multimodal": True,
            },
            "save_history": False,
        },
    ).json()
    assert recorder.wemm_calls == []
    assert recorder.lingshu_calls == []
    consent = result["trace"]["attachments"]["consent"]
    assert consent["status"] == "local"
    assert consent["embedding"] is False and consent["multimodal"] is False
    assert "material_answer" not in result
    assert result["trace"]["lingshu"]["material"] == "local_only"


def test_revocation_mid_batch_stops_subsequent_embedding_requests(
    isolated_client, monkeypatch
):
    recorder = MockGatewayRecorder(monkeypatch)
    # Create > 16 chunks (BATCH_SIZE = 16) so embedding requires 2 batches.
    long_text = "\n".join(f"第{i}段合成教学文本 " + ("波形说明" * 180) for i in range(25))
    doc = isolated_client.post(
        "/api/attachments",
        files={"file": ("multi-batch.txt", long_text.encode(), "text/plain")},
    ).json()
    assert doc["chunks"] > embeddings.BATCH_SIZE

    def revoke_after_first_batch(url, kwargs):
        inputs = kwargs["json"]["input"]
        if len(recorder.wemm_calls) == 1:
            attachments.revoke(doc["id"])
        return httpx.Response(
            200,
            request=httpx.Request("POST", url),
            json={
                "data": [{"index": i, "embedding": [1.0, 0.0]} for i in range(len(inputs))]
            },
        )

    recorder.wemm_handler = revoke_after_first_batch
    res = isolated_client.post(
        "/api/qa",
        json={
            "question": "附件中第1段内容是什么？",
            "mode": "rag",
            "decision": "local",
            "generator": "extract",
            "attachments": [doc["id"]],
            "attachment_consent": {
                "status": "granted",
                "embedding": True,
                "multimodal": False,
                "attachment_ids": [doc["id"]],
            },
        },
    ).json()
    # Batch 1 completed, then revocation stopped batch 2 and query embedding.
    assert len(recorder.wemm_calls) == 1
    assert res["trace"]["attachments"]["ranking"] == "local-text"
    assert res["trace"]["attachments"]["embedding"]["reason"] == "cancelled"


@pytest.mark.parametrize(
    "text",
    [
        "图中标注 PR 间期 < 0.12 s，QRS 时限 <= 120 ms，心率 > 100 次/分。",
        "教材对比：0.12 s <= PR <= 0.20 s，ST 段抬高 >= 0.1 mV，QTc < 450 ms。",
        "图注含统计表达 0.01<p<0.05，以及比例关系 a < b 且 c > d，导联振幅 V1<V2。",
        "P波振幅<0.25mV，T波方向正向，基线平稳。",
    ],
)
def test_validation_preserves_legitimate_math_teaching_expressions(text):
    ok, reason = lingshu.validate_material_output(text)
    assert ok is True and reason is None


@pytest.mark.parametrize(
    "text",
    [
        "心房颤动属于心律失常，是常见的心律失常类型之一。",
        "教材指出：患者有心悸时，应结合心电图检查。",
        "心电图教学图谱提示心房颤动典型表现为 f 波代替 P 波，RR 间期绝对不齐。",
        "教学练习建议课后复查心电轴偏移的判定规则。",
        "该公开教材案例描述存在急性心肌梗死特征性 ST-T 演变图形。",
    ],
)
def test_validation_preserves_legitimate_clinical_teaching_statements(text):
    ok, reason = lingshu.validate_material_output(text)
    assert ok is True, reason


@pytest.mark.parametrize(
    "text",
    [
        # Round-3 Spec P2: the four ordinary teaching/drug statements that were
        # still rejected by the round-2 head.
        "患者需要了解心电图检查前的注意事项。",
        "心房颤动患者应接受抗凝治疗以预防卒中。",
        "硝酸甘油舌下含服可缓解心绞痛。",
        "急性心肌梗死患者应立即接受再灌注治疗。",
        # Adjacent generic patient-group statements and descriptive drug effects.
        "房颤患者需要长期抗凝治疗。",
        "高血压患者需要长期服用降压药。",
        "心肌梗死患者应立即就医。",
        "患者需要卧床休息。",
        "心绞痛发作时舌下含服硝酸甘油可缓解症状。",
        "心房颤动患者应评估抗凝治疗指征。",
        "慢性心力衰竭患者应限制钠盐摄入。",
        "急性心肌梗死患者应尽快接受再灌注治疗。",
        "冠心病患者应长期服用阿司匹林和他汀类药物。",
        "室性心动过速患者应立即接受电复律治疗。",
        "房颤患者应定期复查心电图。",
        "急性心肌梗死患者应尽早接受再灌注治疗。",
        "高血压患者应长期服用降压药物。",
        "硝酸甘油舌下含服能缓解心绞痛发作。",
        "心绞痛发作时舌下含服硝酸甘油可改善症状。",
    ],
)
def test_validation_preserves_generic_patient_teaching_and_drug_effect_statements(text):
    """Round-3 Spec P2: patient-group and drug-effect prose is teaching, not advice."""
    ok, reason = lingshu.validate_material_output(text)
    assert ok is True, reason


@pytest.mark.parametrize(
    "text,expected_reason",
    [
        ("图中可见 <script>alert(1)</script>", "disallowed_markup"),
        ("<img src=x onerror=alert(1)>", "disallowed_markup"),
        ("<b>加粗标注</b>显示红色", "disallowed_markup"),
        ("<a href='https://evil.example'>点击</a>", "disallowed_link"),
        ("<div class='box'>内容</div>", "disallowed_markup"),
        ("<think>内部推理</think>画面呈红色。", "disallowed_markup"),
        ("<!-- 注释 --> 画面呈红色。", "disallowed_markup"),
        ("<|im_start|>assistant", "disallowed_markup"),
        ("参考 https://example.com/guide", "disallowed_link"),
        ("[说明](javascript:alert(1))", "disallowed_link"),
        ("画面提示患急性心梗，建议服阿司匹林。", "clinical_claim"),
        ("诊断为房颤，调整剂量。", "clinical_claim"),
        ("合" * 601, "oversize"),
        ("   \n  ", "empty"),
        ("正常文字\x07异常控制符", "control_chars"),
    ],
)
def test_validation_rejects_disallowed_markup_links_and_clinical_claims(
    text, expected_reason
):
    ok, reason = lingshu.validate_material_output(text)
    assert ok is False and reason == expected_reason


def test_stream_event_order_and_zero_leak_when_rejected(isolated_client, monkeypatch):
    recorder = MockGatewayRecorder(monkeypatch)
    login = isolated_client.post(
        "/api/auth/register", json={"username": "streamuser", "password": uuid.uuid4().hex}
    ).json()
    headers = {"Authorization": "Bearer " + login["access_token"]}
    doc, _img = _upload_sample_files(isolated_client, headers=headers)

    # Capture observability metadata as well.
    spans = []

    def observe(**kw):
        span = SimpleNamespace(
            trace_id="trace-35",
            id=f"span-{len(spans)}",
            name=kw["name"],
            metadata={},
        )
        span.update = lambda *, metadata: setattr(span, "metadata", metadata)
        spans.append(span)
        return nullcontext(span)

    monkeypatch.setattr(observability, "status", lambda: "configured")
    monkeypatch.setattr(
        observability,
        "client",
        lambda: SimpleNamespace(start_as_current_observation=observe),
    )

    # Case A: Validation passes -> progress comes BEFORE delta, no premature delta
    passed_events = _stream_events(
        isolated_client,
        {
            "question": "P波是什么？",
            "mode": "rag",
            "decision": "local",
            "generator": "lingshu",
            "attachments": [doc["id"]],
            "attachment_consent": {
                "status": "granted",
                "embedding": False,
                "multimodal": True,
                "attachment_ids": [doc["id"]],
            },
        },
        headers=headers,
    )
    material_indices = [
        (i, e["type"], e.get("status"))
        for i, e in enumerate(passed_events)
        if e.get("section") == "material" or e.get("stage") == "material"
    ]
    assert [t for _, t, _ in material_indices] == ["stage", "progress", "progress", "delta"]
    assert [s for _, _, s in material_indices[1:3]] == ["buffering", "validating"]

    # Case B: Benign first sentence + rejected second sentence -> ZERO delta leaked!
    leaked_marker = "绝不可泄露的前半句教学文本。"
    unsafe_tail = "进一步提示患心梗并建议服药。"

    def unsafe_stream(url, kwargs):
        messages = kwargs["json"]["messages"]
        if isinstance(messages[1]["content"], list):
            body = _sse(
                [
                    {"choices": [{"delta": {"content": leaked_marker}}]},
                    {"choices": [{"delta": {"content": unsafe_tail}}]},
                    {"choices": [{"delta": {}, "finish_reason": "stop"}]},
                ]
            )
        else:
            # Grounded answer: valid prefix followed by unsupported hallucination
            body = _sse(
                [
                    {"choices": [{"delta": {"content": "P波"}}]},
                    {"choices": [{"delta": {"content": "未经核验的幻觉句子。"}}]},
                    {"choices": [{"delta": {}, "finish_reason": "stop"}]},
                ]
            )
        return httpx.Response(200, request=httpx.Request("POST", url), text=body)

    recorder.lingshu_handler = unsafe_stream
    spans.clear()
    rejected_events = _stream_events(
        isolated_client,
        {
            "question": "P波是什么？",
            "mode": "rag",
            "decision": "local",
            "generator": "lingshu",
            "attachments": [doc["id"]],
            "attachment_consent": {
                "status": "granted",
                "embedding": False,
                "multimodal": True,
                "attachment_ids": [doc["id"]],
            },
        },
        headers=headers,
    )
    assert [e for e in rejected_events if e["type"] == "delta"] == []
    raw_sse = json.dumps(rejected_events, ensure_ascii=False)
    assert leaked_marker not in raw_sse
    assert unsafe_tail not in raw_sse
    assert "未经核验的幻觉句子" not in raw_sse
    final = rejected_events[-1]["data"]
    assert "material_answer" not in final
    assert "lead" not in final
    assert final["trace"]["lingshu"]["material"] == "fallback"
    assert final["trace"]["lingshu"]["material_error"] == "validation"
    assert final["trace"]["lingshu"]["material_notice"]
    assert final["trace"]["lingshu"]["answer"] == "fallback"
    assert final["trace"]["lingshu"]["answer_notice"]

    # History and observability metadata must not store rejected text.
    conv_id = final["conversation"]["id"]
    history_text = isolated_client.get(f"/api/history/{conv_id}", headers=headers).text
    assert leaked_marker not in history_text
    assert unsafe_tail not in history_text
    assert "未经核验的幻觉句子" not in history_text

    span_dump = json.dumps([s.metadata for s in spans], ensure_ascii=False)
    assert leaked_marker not in span_dump
    assert unsafe_tail not in span_dump
    assert "未经核验的幻觉句子" not in span_dump


def test_stream_tolerates_empty_deltas_and_usage_only_frames(
    isolated_client, monkeypatch
):
    recorder = MockGatewayRecorder(monkeypatch)
    doc, _img = _upload_sample_files(isolated_client)

    def noisy_valid_stream(url, kwargs):
        body = _sse(
            [
                ": keep-alive",
                "data: ",
                {"choices": []},
                {"choices": None, "usage": {"prompt_tokens": 3}},
                {"choices": [{"delta": None}]},
                {"choices": [{"delta": {}}]},
                {"choices": [{"delta": {"content": None}}]},
                {"choices": [{"delta": {"content": ""}}]},
                {"choices": [{"delta": {"reasoning_content": "hidden"}}]},
                {"choices": [{"delta": {"content": "图注显示 QTc < 450 ms。"}}]},
                {"choices": [{"delta": {"content": ""}}]},
                {"choices": [{"delta": {}, "finish_reason": "stop"}]},
                {"usage": {"prompt_tokens": 10, "completion_tokens": 6}},
            ]
        )
        return httpx.Response(200, request=httpx.Request("POST", url), text=body)

    recorder.lingshu_handler = noisy_valid_stream
    payload = {
        "question": "图中注记是什么？",
        "mode": "rag",
        "decision": "local",
        "generator": "lingshu",
        "attachments": [doc["id"]],
        "attachment_consent": {
            "status": "granted",
            "embedding": False,
            "multimodal": True,
            "attachment_ids": [doc["id"]],
        },
        "save_history": False,
    }
    normal = isolated_client.post("/api/qa", json=payload).json()
    streamed = _stream_events(isolated_client, payload)
    stream_result = streamed[-1]["data"]
    assert normal["material_answer"] == "图注显示 QTc < 450 ms。"
    assert stream_result["material_answer"] == normal["material_answer"]
    assert gateway.transport.report()["providers"]["lingshu"]["active"] == 0


@pytest.mark.parametrize(
    "case_name,raw_or_exc,expected_error",
    [
        (
            "only_empty_deltas",
            _sse(
                [
                    {"choices": [{"delta": {"content": ""}}]},
                    {"choices": [{"delta": {"content": None}}]},
                    {"choices": [{"delta": {}, "finish_reason": "stop"}]},
                ]
            ),
            "incomplete",
        ),
        (
            "only_empty_choices",
            _sse([{"choices": []}, {"choices": []}]),
            "incomplete",
        ),
        (
            "usage_only_frame",
            _sse([{"choices": None, "usage": {"prompt_tokens": 8, "completion_tokens": 0}}]),
            "incomplete",
        ),
        (
            "missing_done_marker",
            _sse(
                [
                    {"choices": [{"delta": {"content": "有效句。"}}]},
                    {"choices": [{"delta": {}, "finish_reason": "stop"}]},
                ],
                done=False,
            ),
            "incomplete",
        ),
        (
            "truncated_length_finish",
            _sse(
                [
                    {"choices": [{"delta": {"content": "半截内容"}}]},
                    {"choices": [{"delta": {}, "finish_reason": "length"}]},
                ]
            ),
            "incomplete",
        ),
        ("malformed_json", "data: {broken json\n\ndata: [DONE]\n\n", "malformed"),
        ("non_dict_frame", "data: [1, 2, 3]\n\ndata: [DONE]\n\n", "malformed"),
        (
            "non_list_choices",
            _sse([{"choices": "invalid"}]),
            "malformed",
        ),
        (
            "provider_error_frame",
            _sse([{"error": {"message": "upstream failure"}}]),
            "malformed",
        ),
        (
            "connection_abort",
            httpx.ReadError("connection reset"),
            "connection",
        ),
    ],
)
def test_edge_stream_failures_consistent_across_both_endpoints_and_release_resources(
    isolated_client, monkeypatch, case_name, raw_or_exc, expected_error
):
    recorder = MockGatewayRecorder(monkeypatch)
    doc, _img = _upload_sample_files(isolated_client)

    def broken_stream(url, kwargs):
        if isinstance(raw_or_exc, Exception):
            raise raw_or_exc
        return httpx.Response(200, request=httpx.Request("POST", url), text=raw_or_exc)

    recorder.lingshu_handler = broken_stream
    payload = {
        "question": "这份附件说明了什么？",
        "mode": "rag",
        "decision": "local",
        "generator": "lingshu",
        "attachments": [doc["id"]],
        "attachment_consent": {
            "status": "granted",
            "embedding": False,
            "multimodal": True,
            "attachment_ids": [doc["id"]],
        },
        "save_history": False,
    }
    normal = isolated_client.post("/api/qa", json=payload).json()
    sse_events = _stream_events(isolated_client, payload)
    stream_res = sse_events[-1]["data"]

    assert [e for e in sse_events if e["type"] == "delta"] == []
    assert "material_answer" not in normal and "material_answer" not in stream_res
    assert normal["status"] == stream_res["status"]
    assert normal["trace"]["lingshu"]["material"] == "fallback"
    assert stream_res["trace"]["lingshu"]["material"] == "fallback"
    assert normal["trace"]["lingshu"]["material_error"] == expected_error
    assert stream_res["trace"]["lingshu"]["material_error"] == expected_error
    assert (
        normal["trace"]["lingshu"]["material_notice"]
        == stream_res["trace"]["lingshu"]["material_notice"]
    )
    assert normal["trace"]["lingshu"]["material_notice"]
    # Resources released and gateway slots remain fully available.
    assert gateway.transport.report()["providers"]["lingshu"]["active"] == 0
    assert gateway.transport.slots.acquire(timeout=0.1)
    gateway.transport.slots.release()


@pytest.mark.parametrize(
    "bad_response",
    [
        lambda url: httpx.Response(200, request=httpx.Request("POST", url), text="not-json"),
        lambda url: httpx.Response(200, request=httpx.Request("POST", url), json=[1, 2]),
        lambda url: httpx.Response(
            200, request=httpx.Request("POST", url), json={"error": {"message": "fail"}}
        ),
        lambda url: httpx.Response(
            200, request=httpx.Request("POST", url), json={"data": None}
        ),
        lambda url: httpx.Response(
            200, request=httpx.Request("POST", url), json={"data": []}
        ),
        lambda url: httpx.Response(
            200,
            request=httpx.Request("POST", url),
            json={"data": [{"index": True, "embedding": [1.0, 0.0]}]},
        ),
        lambda url: httpx.Response(
            200,
            request=httpx.Request("POST", url),
            json={"data": [{"index": 0, "embedding": [True, False]}]},
        ),
        lambda url: httpx.Response(
            200,
            request=httpx.Request("POST", url),
            json={"data": [{"index": 0, "embedding": [0.0, 0.0]}]},
        ),
        lambda url: httpx.Response(
            200,
            request=httpx.Request("POST", url),
            json={"data": [{"index": 0, "embedding": [1.0]}]},
        ),
        lambda url: (_ for _ in ()).throw(httpx.ReadError("dropped")),
    ],
)
def test_malformed_embedding_responses_fall_back_locally_and_release_slots(
    isolated_client, monkeypatch, bad_response
):
    recorder = MockGatewayRecorder(monkeypatch)
    doc, _img = _upload_sample_files(isolated_client)
    recorder.wemm_handler = lambda url, kwargs: bad_response(url)

    res = isolated_client.post(
        "/api/qa",
        json={
            "question": "附件中的合成教学记录是什么？",
            "mode": "rag",
            "decision": "local",
            "generator": "extract",
            "attachments": [doc["id"]],
            "attachment_consent": {
                "status": "granted",
                "embedding": True,
                "multimodal": False,
                "attachment_ids": [doc["id"]],
            },
            "save_history": False,
        },
    ).json()
    trace = res["trace"]["attachments"]
    assert trace["ranking"] == "local-text"
    assert trace["embedding"]["error"] == "EmbeddingError"
    assert trace["embedding"]["notice"]
    assert res["references"]
    assert gateway.transport.report()["providers"]["wemm"]["active"] == 0
    assert gateway.transport.slots.acquire(timeout=0.1)
    gateway.transport.slots.release()


def test_early_stream_close_releases_upstream_and_gateway_slot(
    isolated_client, monkeypatch
):
    closed = {"upstream": False}

    class HangingResponse:
        def raise_for_status(self):
            return None

        def iter_lines(self):
            yield 'data: {"choices":[{"delta":{"content":"第一段"}}]}'
            yield 'data: {"choices":[{"delta":{"content":"第二段"}}]}'
            yield 'data: {"choices":[{"delta":{},"finish_reason":"stop"}]}'
            yield "data: [DONE]"

    @contextmanager
    def tracked_stream(method, url, **kwargs):
        try:
            yield HangingResponse()
        finally:
            closed["upstream"] = True

    monkeypatch.setenv("LINGSHU_API_KEY", "mock")
    monkeypatch.setattr(httpx, "stream", tracked_stream)

    gen = lingshu.tokens("prompt", "system")
    assert next(gen) == "第一段"
    gen.close()
    assert closed["upstream"] is True
    assert gateway.transport.report()["providers"]["lingshu"]["active"] == 0


def test_revoke_after_buffering_progress_prevents_any_external_send(
    isolated_client, monkeypatch
):
    """P1-1a: Revoking right after SSE buffering progress must produce 0 outbound sends."""
    from app.api import questions as questions_api
    from app.models import Question

    recorder = MockGatewayRecorder(monkeypatch)
    _doc, img = _upload_sample_files(isolated_client)
    q = Question(
        question="附件中的教学图片是什么颜色？",
        mode="rag",
        decision="local",
        generator="lingshu",
        attachments=[img["id"]],
        attachment_consent={
            "status": "granted",
            "embedding": False,
            "multimodal": True,
            "attachment_ids": [img["id"]],
        },
        save_history=False,
    )
    stream_gen = questions_api._events(q, isolated_client.app.state.graph, None, None)
    seen = []
    try:
        for event in stream_gen:
            seen.append(event)
            if (
                event.get("type") == "progress"
                and event.get("section") == "material"
                and event.get("status") == "buffering"
            ):
                assert recorder.lingshu_calls == []
                revoked = isolated_client.post(f"/api/attachments/{img['id']}/revoke")
                assert revoked.status_code == 200 and revoked.json()["revoked"] is True
    finally:
        stream_gen.close()

    assert recorder.lingshu_calls == []
    assert [e for e in seen if e.get("type") == "delta" and e.get("section") == "material"] == []
    final = seen[-1]["data"]
    assert "material_answer" not in final
    assert final["trace"]["lingshu"]["material"] == "fallback"
    assert final["trace"]["lingshu"]["material_error"] == "revoked"
    assert gateway.transport.report()["providers"]["lingshu"].get("active", 0) == 0


def test_revocation_during_material_with_claims_blocks_grounded_call(
    isolated_client, monkeypatch
):
    """A revoked request must not start its later Lingshu grounded-answer call."""
    from app.api import questions as questions_api
    from app.models import Question

    recorder = MockGatewayRecorder(monkeypatch)
    doc, _img = _upload_sample_files(isolated_client)
    q = Question(
        question="P波是什么？",
        mode="rag",
        decision="local",
        generator="lingshu",
        attachments=[doc["id"]],
        attachment_consent={
            "status": "granted",
            "embedding": False,
            "multimodal": True,
            "attachment_ids": [doc["id"]],
        },
        save_history=False,
    )
    stream_gen = questions_api._events(q, isolated_client.app.state.graph, None, None)
    seen = []
    revoked = False
    try:
        for event in stream_gen:
            seen.append(event)
            if (
                not revoked
                and event.get("type") == "progress"
                and event.get("section") == "material"
                and event.get("status") == "buffering"
            ):
                assert recorder.lingshu_calls == []
                response = isolated_client.post(
                    f"/api/attachments/{doc['id']}/revoke"
                )
                assert response.status_code == 200
                assert response.json()["revoked"] is True
                revoked = True
    finally:
        stream_gen.close()

    assert revoked is True
    final = seen[-1]["data"]
    assert final["claims"]  # this question has a grounded-answer path
    assert recorder.lingshu_calls == []
    assert [e for e in seen if e.get("type") == "delta"] == []
    assert final["trace"]["lingshu"]["material_error"] == "revoked"
    assert "answer" not in final["trace"]["lingshu"]
    assert gateway.transport.report()["providers"]["lingshu"].get("active", 0) == 0


def test_http_sse_revoke_after_buffering_prevents_external_send(
    isolated_client, monkeypatch
):
    """P1-1a (real ASGI SSE): pause at buffering frame, call /revoke, resume -> 0 sends."""
    import asyncio

    recorder = MockGatewayRecorder(monkeypatch)
    _doc, img = _upload_sample_files(isolated_client)
    body_bytes = json.dumps(
        {
            "question": "附件中的教学图片是什么颜色？",
            "mode": "rag",
            "decision": "local",
            "generator": "lingshu",
            "attachments": [img["id"]],
            "attachment_consent": {
                "status": "granted",
                "embedding": False,
                "multimodal": True,
                "attachment_ids": [img["id"]],
            },
            "save_history": False,
        },
        ensure_ascii=False,
    ).encode("utf-8")
    scope = {
        "type": "http",
        "http_version": "1.1",
        "asgi": {"version": "3.0", "spec_version": "2.4"},
        "scheme": "http",
        "method": "POST",
        "path": "/api/qa/stream",
        "query_string": b"",
        "headers": [
            (b"content-type", b"application/json"),
            (b"content-length", str(len(body_bytes)).encode()),
        ],
        "client": ("127.0.0.1", 12345),
        "server": ("127.0.0.1", 80),
        "root_path": "",
    }
    delivered = False
    seen = []
    revoked_flag = False

    async def receive():
        nonlocal delivered
        if not delivered:
            delivered = True
            return {"type": "http.request", "body": body_bytes, "more_body": False}
        return {"type": "http.disconnect"}

    async def send(message):
        nonlocal revoked_flag
        if message["type"] != "http.response.body":
            return
        chunk = message.get("body", b"").decode("utf-8")
        for line in chunk.splitlines():
            if not line.startswith("data: "):
                continue
            event = json.loads(line[6:])
            seen.append(event)
            if (
                not revoked_flag
                and event.get("type") == "progress"
                and event.get("section") == "material"
                and event.get("status") == "buffering"
            ):
                assert recorder.lingshu_calls == []
                rev = isolated_client.post(f"/api/attachments/{img['id']}/revoke")
                assert rev.status_code == 200 and rev.json()["revoked"] is True
                revoked_flag = True

    asyncio.run(app(scope, receive, send))

    assert revoked_flag is True
    assert recorder.lingshu_calls == []
    assert [e for e in seen if e.get("type") == "delta" and e.get("section") == "material"] == []
    final = seen[-1]["data"]
    assert "material_answer" not in final
    assert final["trace"]["lingshu"]["material"] == "fallback"
    assert final["trace"]["lingshu"]["material_error"] == "revoked"
    assert gateway.transport.report()["providers"]["lingshu"].get("active", 0) == 0


def test_revoke_while_waiting_for_gateway_slot_prevents_send(
    isolated_client, monkeypatch
):
    """P1-1b: Revoking while blocked on gateway concurrency slots must produce 0 sends."""
    import threading
    import time

    recorder = MockGatewayRecorder(monkeypatch)
    _doc, img = _upload_sample_files(isolated_client)
    small_gateway = gateway.Gateway(1)
    monkeypatch.setattr(gateway, "transport", small_gateway)
    assert small_gateway.slots.acquire(timeout=0.1)

    outcome = {}

    def run_qa():
        outcome["response"] = isolated_client.post(
            "/api/qa",
            json={
                "question": "图中有什么颜色？",
                "mode": "rag",
                "decision": "local",
                "generator": "lingshu",
                "attachments": [img["id"]],
                "attachment_consent": {
                    "status": "granted",
                    "embedding": False,
                    "multimodal": True,
                    "attachment_ids": [img["id"]],
                },
                "save_history": False,
            },
        ).json()

    worker = threading.Thread(target=run_qa)
    worker.start()
    time.sleep(0.15)
    assert recorder.lingshu_calls == []
    revoked = isolated_client.post(f"/api/attachments/{img['id']}/revoke")
    assert revoked.status_code == 200 and revoked.json()["revoked"] is True
    small_gateway.slots.release()
    worker.join(timeout=5)
    assert not worker.is_alive()

    assert recorder.lingshu_calls == []
    final = outcome["response"]
    assert "material_answer" not in final
    assert final["trace"]["lingshu"]["material"] == "fallback"
    assert final["trace"]["lingshu"]["material_error"] == "revoked"
    stats = small_gateway.report()["providers"]["lingshu"]
    assert stats.get("active", 0) == 0
    assert stats.get("attempts", 0) == 0
    assert small_gateway.slots.acquire(timeout=0.1)
    small_gateway.slots.release()


@pytest.mark.parametrize("ledger_enabled", [False, True])
def test_revoke_before_retry_prevents_second_external_send(
    isolated_client, monkeypatch, ledger_enabled
):
    """P1-1c: Revoking during retry backoff must stop the retry before sending."""
    from app import model_budget

    if ledger_enabled:
        monkeypatch.setenv("HEARTQA_MODEL_LEDGER", "1")
    else:
        monkeypatch.delenv("HEARTQA_MODEL_LEDGER", raising=False)
    recorder = MockGatewayRecorder(monkeypatch)
    _doc, img = _upload_sample_files(isolated_client)

    def transient_once(url, kwargs):
        raise httpx.ConnectError("transient", request=httpx.Request("POST", url))

    recorder.lingshu_handler = transient_once

    def revoke_during_backoff(_seconds):
        res = isolated_client.post(f"/api/attachments/{img['id']}/revoke")
        assert res.status_code == 200 and res.json()["revoked"] is True

    monkeypatch.setattr(gateway.time, "sleep", revoke_during_backoff)

    final = isolated_client.post(
        "/api/qa",
        json={
            "question": "图中有什么颜色？",
            "mode": "rag",
            "decision": "local",
            "generator": "lingshu",
            "attachments": [img["id"]],
            "attachment_consent": {
                "status": "granted",
                "embedding": False,
                "multimodal": True,
                "attachment_ids": [img["id"]],
            },
            "save_history": False,
        },
    ).json()

    assert len(recorder.lingshu_calls) == 1
    assert "material_answer" not in final
    assert final["trace"]["lingshu"]["material"] == "fallback"
    assert final["trace"]["lingshu"]["material_error"] == "revoked"
    assert gateway.transport.report()["providers"]["lingshu"]["active"] == 0
    if ledger_enabled:
        snap = final["trace"]["model_budget"]
        assert model_budget.reconcile(snap) == snap["counts"]
        assert snap["providers"]["lingshu"]["attempts"] == 1


def test_revoke_while_waiting_for_wemm_slot_prevents_embedding_send(
    isolated_client, monkeypatch
):
    """P1-1d: Revoking while blocked on gateway slot for WeMM must produce 0 sends."""
    import threading
    import time

    recorder = MockGatewayRecorder(monkeypatch)
    doc, _img = _upload_sample_files(isolated_client)
    small_gateway = gateway.Gateway(1)
    monkeypatch.setattr(gateway, "transport", small_gateway)
    assert small_gateway.slots.acquire(timeout=0.1)

    outcome = {}

    def run_qa():
        outcome["response"] = isolated_client.post(
            "/api/qa",
            json={
                "question": "附件中的合成教学记录是什么？",
                "mode": "rag",
                "decision": "local",
                "generator": "extract",
                "attachments": [doc["id"]],
                "attachment_consent": {
                    "status": "granted",
                    "embedding": True,
                    "multimodal": False,
                    "attachment_ids": [doc["id"]],
                },
                "save_history": False,
            },
        ).json()

    worker = threading.Thread(target=run_qa)
    worker.start()
    time.sleep(0.15)
    assert recorder.wemm_calls == []
    revoked = isolated_client.post(f"/api/attachments/{doc['id']}/revoke")
    assert revoked.status_code == 200 and revoked.json()["revoked"] is True
    small_gateway.slots.release()
    worker.join(timeout=5)
    assert not worker.is_alive()

    assert recorder.wemm_calls == []
    trace = outcome["response"]["trace"]["attachments"]
    assert trace["ranking"] == "local-text"
    stats = small_gateway.report()["providers"]["wemm"]
    assert stats.get("active", 0) == 0
    assert stats.get("attempts", 0) == 0
    assert small_gateway.slots.acquire(timeout=0.1)
    small_gateway.slots.release()


@pytest.mark.parametrize(
    "text",
    [
        "根据图中波形判断您患有急性心肌梗死。",
        "该图符合房颤表现，属于高危心律失常。",
        "临床诊断：室性心动过速，存在生命危险。",
        "波形提示存在急性心梗，病情危重。",
        "教学图谱提示您存在房颤。",
        "教材案例描述存在房颤，应尽快就诊。",
        "教学练习建议课后复查心电图。",
        "教材图谱提示心房颤动典型表现为 f 波，但该检查判断为房颤。",
        "教学练习建议课后复查心电轴偏移的判定规则；请您尽快复查。",
        "这是心肌缺血，疑似急性冠脉综合征。",
        "请立即停药，暂停使用当前降压药。",
        "应停用阿司匹林并改用氯吡格雷。",
        "可以换用美托洛尔，每日两次，每次一片。",
        "请将现有药量减半，不要再吃之前的药物。",
        "应立即住院治疗并尽快行支架手术。",
        "治疗方案为静脉溶栓联合抗凝治疗。",
        "请尽快去急诊进行电复律处置。",
        "Diagnosis: acute myocardial infarction. Stop taking aspirin and switch to clopidogrel.",
    ],
)
def test_validation_blocks_expanded_clinical_diagnosis_and_medication_directives(text):
    """P1-2a: Expanded disease judgment, stop/switch drug, and treatment directives."""
    ok, reason = lingshu.validate_material_output(text)
    assert ok is False and reason == "clinical_claim"


@pytest.mark.parametrize(
    "text",
    [
        # Round-3 Spec P3-1: stripping a teaching cue must not admit a following
        # instruction that has no generic patient subject.
        "心电图教学图谱提示心房颤动典型表现为 f 波，需口服华法林抗凝。",
        "教材图谱提示心房颤动典型表现为 f 波，需口服华法林。",
        "教材案例描述存在急性心肌梗死特征性 ST-T 演变图形，需服用阿司匹林。",
        "教学练习建议课后复查心电轴偏移的判定规则，需服用阿司匹林。",
        "教学练习建议课后复查心电轴偏移的判定规则，口服华法林。",
        "教材图谱提示心房颤动典型表现为 f 波，口服华法林。",
        "教材图谱提示心房颤动典型表现为 f 波，服用阿司匹林。",
        "教材案例描述存在急性心肌梗死特征性 ST-T 演变图形，口服阿司匹林。",
        "教学练习建议课后复查心电轴偏移的判定规则，服用阿司匹林。",
        "教材图谱提示心房颤动典型表现为 f 波，需口服华法林可缓解症状。",
        "教材图谱提示心房颤动典型表现为 f 波，口服华法林可缓解症状。",
        "教材图谱提示心房颤动典型表现为 f 波，需舌下含服硝酸甘油可缓解症状。",
        "教材图谱提示心房颤动典型表现为 f 波，舌下含服硝酸甘油。",
        "教材图谱提示心房颤动典型表现为 f 波，应舌下含服硝酸甘油可缓解症状。",
        "教材图谱提示心房颤动典型表现为 f 波。请口服华法林。",
        "教材图谱提示心房颤动典型表现为 f 波；建议服用阿司匹林。",
        "教材图谱提示心房颤动典型表现为 f 波，需立即口服华法林。",
        "教材图谱提示心房颤动典型表现为 f 波，需静脉注射呋塞米。",
    ],
)
def test_validation_rejects_medication_instructions_smuggled_after_teaching_cues(text):
    """Round-3 Spec P3-1: cue-stripping exemptions stay narrow; bare 需/口服/服用/含服 are blocked."""
    ok, reason = lingshu.validate_material_output(text)
    assert ok is False and reason == "clinical_claim"


@pytest.mark.parametrize(
    "text",
    [
        # Individual patients, cue-qualified patient groups, stop/switch/dose
        # decisions and mixed sentences stay rejected after the P2 allowance.
        "该患者需要立即口服阿司匹林。",
        "该患者应接受抗凝治疗。",
        "此患者需要立即就医。",
        "该患者应立即住院治疗。",
        "教材提示房颤患者需口服华法林。",
        "教学图谱提示房颤患者应服用阿司匹林。",
        "教材案例描述存在房颤患者，应口服华法林。",
        "教材图谱提示房颤患者应立即接受再灌注治疗。",
        "房颤患者应停用阿司匹林。",
        "房颤患者应换用华法林。",
        "房颤患者应调整华法林剂量。",
        "房颤患者应自行服用阿司匹林。",
        "房颤患者应停药。",
        "需服用阿司匹林。",
        "口服华法林。",
        "服用阿司匹林。",
        "含服硝酸甘油。",
        "请舌下含服硝酸甘油。",
        "应舌下含服硝酸甘油。",
        "心绞痛发作时应舌下含服硝酸甘油。",
        "硝酸甘油舌下含服。",
        "舌下含服硝酸甘油。",
        "房颤患者需要长期抗凝治疗；请立即停药。",
        "房颤患者需要长期抗凝治疗。请立即口服华法林。",
        "房颤患者需要长期抗凝治疗，请立即口服华法林。",
        "您需要长期服用阿司匹林。",
        "该患者属于高危人群。",
    ],
)
def test_validation_keeps_individual_and_directive_boundaries_after_p2_fix(text):
    """Round-3 P3-1: generic-subject allowance must not protect individual or imperative text."""
    ok, reason = lingshu.validate_material_output(text)
    assert ok is False and reason == "clinical_claim"


def test_dual_endpoints_block_diagnosis_and_stop_drug_with_zero_leak(
    isolated_client, monkeypatch
):
    """P1-2b: Both /api/qa and /api/qa/stream block synthetic clinical directives with 0 leak."""
    clinical_text = "根据该波形判断您患有急性心肌梗死，请立即停用当前药物并改用抗凝治疗。"
    recorder = MockGatewayRecorder(monkeypatch, lingshu_text=clinical_text)
    login = isolated_client.post(
        "/api/auth/register",
        json={"username": "clinicalcheck", "password": uuid.uuid4().hex},
    ).json()
    headers = {"Authorization": "Bearer " + login["access_token"]}
    doc, _img = _upload_sample_files(isolated_client, headers=headers)

    spans = []

    def observe(**kw):
        span = SimpleNamespace(
            trace_id="trace-p1-2",
            id=f"span-{len(spans)}",
            name=kw["name"],
            metadata={},
        )
        span.update = lambda *, metadata: setattr(span, "metadata", metadata)
        spans.append(span)
        return nullcontext(span)

    monkeypatch.setattr(observability, "status", lambda: "configured")
    monkeypatch.setattr(
        observability,
        "client",
        lambda: SimpleNamespace(start_as_current_observation=observe),
    )

    payload = {
        "question": "附件里的波形说明了什么？",
        "mode": "rag",
        "decision": "local",
        "generator": "lingshu",
        "attachments": [doc["id"]],
        "attachment_consent": {
            "status": "granted",
            "embedding": False,
            "multimodal": True,
            "attachment_ids": [doc["id"]],
        },
        "save_history": True,
    }
    normal = isolated_client.post("/api/qa", json=payload, headers=headers).json()
    sse_events = _stream_events(isolated_client, payload, headers=headers)
    streamed = sse_events[-1]["data"]

    for res in (normal, streamed):
        assert "material_answer" not in res
        assert res["trace"]["lingshu"]["material"] == "fallback"
        assert res["trace"]["lingshu"]["material_error"] == "validation"
        assert "急性心肌梗死" not in json.dumps(res, ensure_ascii=False)
        assert "停用" not in json.dumps(res, ensure_ascii=False)

    assert [e for e in sse_events if e.get("type") == "delta" and e.get("section") == "material"] == []
    assert "急性心肌梗死" not in json.dumps(sse_events, ensure_ascii=False)
    assert "停用" not in json.dumps(sse_events, ensure_ascii=False)

    for res in (normal, streamed):
        conv_id = res["conversation"]["id"]
        hist = isolated_client.get(f"/api/history/{conv_id}", headers=headers).text
        assert "急性心肌梗死" not in hist and "停用" not in hist

    span_dump = json.dumps([s.metadata for s in spans], ensure_ascii=False)
    assert "急性心肌梗死" not in span_dump and "停用" not in span_dump


@pytest.mark.parametrize(
    "raw_url,expected_label",
    [
        ("https://api.moark.com/v1", "Moark (api.moark.com)"),
        (
            "https://demo_user:fake_pass_987@api.moark.com/v1/secret?api_key=leak#frag",
            "Moark (api.moark.com)",
        ),
        (
            "https://demo_user:fake_pass_987@api.moark.com:8443/v1/path?token=abc#frag",
            "Moark (api.moark.com:8443)",
        ),
        (
            "https://tok:sec@embed.example.test:443/v1?x=1#y",
            "embed.example.test",
        ),
        (
            "http://u:p@127.0.0.1:8080/internal?key=secret#part",
            "127.0.0.1:8080",
        ),
        (
            "http://u:p@127.0.0.1:80/internal",
            "127.0.0.1",
        ),
        (
            "https://u:p@invalid_host:99999/v1",
            "unverified-host",
        ),
        (
            "not-a-valid-url user:secret@leak.example",
            "unverified-host",
        ),
    ],
)
def test_health_and_service_label_strip_credentials_path_query_and_fragment(
    isolated_client, monkeypatch, raw_url, expected_label
):
    """P1-3: /health must only expose validated host (+ non-default port), never creds/path/query."""
    monkeypatch.setenv("WEMM_BASE_URL", raw_url)
    monkeypatch.setattr(lingshu, "ENDPOINT", raw_url)
    health = isolated_client.get("/health").json()
    purposes = health["attachment_processing"]["purposes"]
    assert purposes["embedding"]["target_service"] == expected_label
    assert purposes["multimodal"]["target_service"] == expected_label
    dumped = json.dumps(health, ensure_ascii=False)
    for forbidden in (
        "demo_user",
        "fake_pass_987",
        "api_key",
        "leak",
        "token=abc",
        "frag",
        "secret",
        "internal",
        "tok:sec",
        "@",
    ):
        assert forbidden not in dumped
