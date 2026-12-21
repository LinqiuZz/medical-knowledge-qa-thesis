"""Issue #35 gap probe for the local main snapshot.

Only simulated gateways/transports and temporary SQLite/attachment directories are
used. No real provider endpoint is contacted. Output is desensitized: synthetic
markers only, no credentials or private data.
"""

from __future__ import annotations

import base64
import contextlib
import io
import json
import os
import platform
import re
import shutil
import sys
import tempfile
import traceback
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

import httpx
from fastapi.testclient import TestClient

from app import attachments, embeddings, gateway, lingshu, observability
from app.main import app

MARKER = "SYNTHETIC-ATTACHMENT-MARKER-7C1D"
REJECT_MARKER = "REJECTED-SECRET-9F3A"
LINGSHU_ENDPOINT = "https://api.moark.com/v1/chat/completions"
WEMM_ENDPOINT = "https://wemm.invalid/v1/embeddings"

# Synthetic 8x8 PNG generated in memory so the probe carries no external fixture.
def _png_bytes() -> bytes:
    from PIL import Image

    buffer = io.BytesIO()
    Image.new("RGB", (8, 8), (200, 32, 32)).save(buffer, "PNG")
    return buffer.getvalue()


ENV_KEYS = (
    "ECG_DB",
    "ECG_ATTACHMENT_DIR",
    "ECG_SEED_PROFILE",
    "WEMM_API_KEY",
    "WEMM_DIMENSIONS",
    "WEMM_BASE_URL",
    "WEMM_EMBEDDING_MODEL",
    "LINGSHU_API_KEY",
    "JEV_API_KEY",
    "TYPESAFE_API_KEY",
    "NEO4J_URI",
    "NEO4J_PASSWORD",
    "QWEN_RERANK_API_KEY",
    "LANGFUSE_BASE_URL",
    "HEARTQA_MODEL_LEDGER",
    "HEARTQA_JEV_PLANNING",
    "HEARTQA_JEV_EVIDENCE",
    "HEARTQA_PLAN_CONTRACT",
    "HEARTQA_GUEST_PER_MINUTE",
)


@contextlib.contextmanager
def sandbox(extra=None):
    """Isolate SQLite/attachments and clear all real provider credentials."""
    saved = {key: os.environ.get(key) for key in ENV_KEYS}
    temp = Path(tempfile.mkdtemp(prefix="issue35-probe-"))
    try:
        for key in ENV_KEYS:
            os.environ.pop(key, None)
        os.environ.update(
            {
                "ECG_DB": str(temp / "probe.sqlite3"),
                "ECG_ATTACHMENT_DIR": str(temp / "attachments"),
                "ECG_SEED_PROFILE": "core",
                "HEARTQA_GUEST_PER_MINUTE": "100000",
            }
        )
        if extra:
            os.environ.update(extra)
        with TestClient(app) as client:
            yield client, temp
    finally:
        for key, value in saved.items():
            if value is None:
                os.environ.pop(key, None)
            else:
                os.environ[key] = value
        shutil.rmtree(temp, ignore_errors=True)


class FakeStreamResponse:
    """Minimal response surface used by gateway.stream / lingshu._decode."""

    def __init__(self, lines=None, *, status=200, body=None, exc_after=None, exc_at_start=None):
        self.lines = list(lines or [])
        self.status = status
        self.body = body if body is not None else "".join(line + "\n\n" for line in self.lines)
        self.exc_after = exc_after
        self.exc_at_start = exc_at_start

    def raise_for_status(self):
        if self.status >= 400:
            request = httpx.Request("POST", LINGSHU_ENDPOINT)
            raise httpx.HTTPStatusError(
                f"HTTP {self.status}",
                request=request,
                response=httpx.Response(self.status, request=request, text="synthetic error"),
            )
        return None

    def iter_lines(self):
        if self.exc_at_start is not None:
            raise self.exc_at_start
        for line in self.lines:
            yield line
        if self.exc_after is not None:
            raise self.exc_after


class FakeContext:
    def __init__(self, response):
        self.response = response

    def __enter__(self):
        return self.response

    def __exit__(self, *exc):
        return False


def chunk(content=None, finish=None, usage=None, reasoning=None, empty_choices=False, delta_missing=False):
    if empty_choices:
        frame = {"choices": []}
        if usage is not None:
            frame["usage"] = usage
        return frame
    row = {}
    delta = {}
    if content is not None:
        delta["content"] = content
    if reasoning is not None:
        delta["reasoning_content"] = reasoning
    if not delta_missing:
        row["delta"] = delta
    if finish is not None:
        row["finish_reason"] = finish
    frame = {"choices": [row]}
    if usage is not None:
        frame["usage"] = usage
    return frame


def lines_from(frames, done=True, raw_extra=()):
    lines = []
    for frame in frames:
        if isinstance(frame, str):
            lines.append("data: " + frame)
        else:
            lines.append("data: " + json.dumps(frame, ensure_ascii=False))
    for extra in raw_extra:
        lines.append(extra)
    if done:
        lines.append("data: [DONE]")
    return lines


def sse_response(frames, done=True, status=200):
    return FakeStreamResponse(lines_from(frames, done), status=status)


def parse_payload_safe(payload):
    if isinstance(payload, dict):
        text = json.dumps(payload, ensure_ascii=False)
        return text
    return str(payload)


def summarize_wemm(payload):
    inputs = payload.get("input") if isinstance(payload, dict) else None
    kinds = []
    marker = False
    image_chars = 0
    text_chars = 0
    if isinstance(inputs, list):
        for item in inputs:
            if not isinstance(item, dict):
                kinds.append("invalid")
                continue
            if "text" in item:
                kinds.append("text")
                value = str(item["text"])
                text_chars += len(value)
                marker = marker or MARKER in value
            if "image" in item:
                kinds.append("image")
                value = str(item["image"])
                image_chars += len(value)
    return {
        "provider": "wemm",
        "url": WEMM_ENDPOINT,
        "model": payload.get("model") if isinstance(payload, dict) else None,
        "input_kinds": kinds,
        "input_count": len(inputs) if isinstance(inputs, list) else None,
        "text_chars": text_chars,
        "image_data_chars": image_chars,
        "synthetic_marker_present": marker,
        "json_chars": len(parse_payload_safe(payload)),
    }


def summarize_lingshu(payload):
    messages = payload.get("messages") if isinstance(payload, dict) else None
    system = ""
    user = ""
    if isinstance(messages, list):
        for message in messages:
            if not isinstance(message, dict):
                continue
            if message.get("role") == "system":
                system = str(message.get("content") or "")
            elif message.get("role") == "user":
                user = message.get("content")
    label = "other"
    has_image = False
    user_kinds = []
    user_chars = 0
    marker = False
    if isinstance(user, list):
        user_kinds = [part.get("type") for part in user if isinstance(part, dict)]
        has_image = "image_url" in user_kinds
        serialized = json.dumps(user, ensure_ascii=False)
        user_chars = len(serialized)
        marker = MARKER in serialized
        if "附件节选" in serialized or has_image:
            label = "visual"
    else:
        text = str(user or "")
        user_kinds = ["text"]
        user_chars = len(text)
        marker = MARKER in text
        if "可选依据" in text:
            label = "grounded"
        elif "附件节选" in text:
            label = "visual"
    return {
        "provider": "lingshu",
        "url": LINGSHU_ENDPOINT,
        "purpose_label": label,
        "model": payload.get("model") if isinstance(payload, dict) else None,
        "stream": payload.get("stream") if isinstance(payload, dict) else None,
        "max_tokens": payload.get("max_tokens") if isinstance(payload, dict) else None,
        "system_chars": len(system),
        "user_kinds": user_kinds,
        "user_chars": user_chars,
        "has_image": has_image,
        "synthetic_marker_present": marker,
        "json_chars": len(parse_payload_safe(payload)),
    }


@contextlib.contextmanager
def capture_providers(post_handler=None, stream_handler=None):
    calls = []
    original_post = httpx.post
    original_stream = httpx.stream

    def fake_post(url, **options):
        payload = options.get("json")
        url_text = str(url)
        if "/embeddings" in url_text:
            record = summarize_wemm(payload)
        else:
            record = {
                "provider": "other",
                "url": url_text,
                "json_chars": len(parse_payload_safe(payload)),
            }
        calls.append(record)
        if post_handler is None:
            raise AssertionError("unexpected httpx.post during probe: " + url_text)
        return post_handler(url_text, payload, options)

    def fake_stream(method, url, **options):
        payload = options.get("json")
        calls.append(summarize_lingshu(payload))
        if stream_handler is None:
            raise AssertionError("unexpected httpx.stream during probe: " + str(url))
        return FakeContext(stream_handler(str(url), payload, options))

    httpx.post = fake_post
    httpx.stream = fake_stream
    try:
        yield calls
    finally:
        httpx.post = original_post
        httpx.stream = original_stream


def good_wemm_post(url, payload, options):
    inputs = payload.get("input", []) if isinstance(payload, dict) else []
    dimensions = int(os.getenv("WEMM_DIMENSIONS", "2"))
    data = [
        {"index": index, "embedding": [1.0 if i == 0 else 0.0 for i in range(dimensions)]}
        for index in range(len(inputs))
    ]
    return httpx.Response(200, request=httpx.Request("POST", url), json={"data": data})


def generic_lingshu_valid(url, payload, options):
    """Return a schema-valid response for both visual and grounded prompts."""
    messages = payload.get("messages", []) if isinstance(payload, dict) else []
    user = messages[1].get("content") if len(messages) > 1 else ""
    if isinstance(user, str):
        try:
            parsed = json.loads(user)
        except ValueError:
            parsed = {}
        if isinstance(parsed, dict) and isinstance(parsed.get("可选依据"), list) and parsed["可选依据"]:
            phrase = str(parsed["可选依据"][0]).split("\n")[0]
            return sse_response([chunk(content=phrase), chunk(finish="stop")])
    return sse_response([chunk(content="合成观察。"), chunk(finish="stop")])


def stream_events(client, payload, headers=None):
    response = client.post("/api/qa/stream", json=payload, headers=headers)
    events = []
    if response.status_code == 200:
        for line in response.text.splitlines():
            if line.startswith("data: "):
                events.append(json.loads(line[6:]))
    return response.status_code, events


def json_answer(client, payload, headers=None):
    response = client.post("/api/qa", json=payload, headers=headers)
    body = response.json() if response.headers.get("content-type", "").startswith("application/json") else {}
    return response.status_code, body


def summarize_events(status, events):
    result = events[-1].get("data") if events and events[-1].get("type") == "result" else None
    return {
        "http_status": status,
        "event_types": [event.get("type") for event in events],
        "stages": [event.get("stage") for event in events if event.get("type") == "stage"],
        "deltas": [
            {
                "section": event.get("section"),
                "text": str(event.get("text", ""))[:160],
                "chars": len(str(event.get("text", ""))),
            }
            for event in events
            if event.get("type") == "delta"
        ],
        "resets": [event.get("section") for event in events if event.get("type") == "reset"],
        "errors": [event for event in events if event.get("type") == "error"],
        "result_present": result is not None,
        "final_status": result.get("status") if result else None,
    }


def core_result_view(result):
    if not isinstance(result, dict):
        return None
    trace = result.get("trace") or {}
    lingshu_trace = dict(trace.get("lingshu") or {})
    lingshu_trace.pop("elapsed_ms", None)
    return {
        "status": result.get("status"),
        "answer": result.get("answer"),
        "material_answer": result.get("material_answer"),
        "claims": [
            {"text": claim.get("text"), "citations": claim.get("citations")}
            for claim in result.get("claims") or []
        ],
        "citation_ids": [card.get("id") for card in result.get("citations") or []],
        "generator": trace.get("generator"),
        "lingshu": lingshu_trace,
        "reference_ids": [item.get("id") for item in result.get("references") or []],
        "has_material": "material_answer" in result,
    }


def resource_snapshot():
    report = gateway.transport.report()
    return {
        "capacity": report["concurrency"],
        "available_slots": getattr(gateway.transport.slots, "_value", None),
        "providers": report["providers"],
    }


def probe_consent():
    """A. Four authorization states and actual external transfer scope/counts."""
    out = {"states": {}, "api_surface": {}, "notes": []}
    extra = {
        "WEMM_API_KEY": "probe-key",
        "WEMM_DIMENSIONS": "2",
        "WEMM_BASE_URL": "https://wemm.invalid/v1",
        "LINGSHU_API_KEY": "probe-key",
    }
    with sandbox(extra) as (client, _temp):
        # API surface: look for any consent / revoke / authorization concepts.
        openapi = client.get("/openapi.json").json()
        path_names = sorted(openapi.get("paths", {}))
        out["api_surface"] = {
            "attachment_paths": [p for p in path_names if "attachment" in p],
            "consent_paths": [p for p in path_names if re.search(r"consent|authorize|permission|revoke", p, re.I)],
            "question_schema_fields": sorted(
                openapi.get("components", {})
                .get("schemas", {})
                .get("Question", {})
                .get("properties", {})
                .keys()
            ),
            "attachment_query_params": sorted(
                {
                    param.get("name")
                    for method in openapi.get("paths", {}).get("/api/attachments", {}).values()
                    if isinstance(method, dict)
                    for param in method.get("parameters", [])
                }
            ),
        }

        text_content = f"合成附件 {MARKER} 仅供缺口验证。P波反映心房电活动。"
        image = _png_bytes()

        def valid_handler(url, payload, options):
            return generic_lingshu_valid(url, payload, options)

        with capture_providers(good_wemm_post, valid_handler) as calls:
            # State 1: unauthorized (no consent exists). Default upload is semantic=True.
            text_meta = client.post(
                "/api/attachments",
                files={"file": ("synthetic-note.txt", text_content.encode("utf-8"), "text/plain")},
            ).json()
            image_meta = client.post(
                "/api/attachments",
                files={"file": ("synthetic-red.png", image, "image/png")},
            ).json()
            upload_calls = [dict(call) for call in calls]
            calls.clear()
            status_stream, events = stream_events(
                client,
                {
                    "question": "P波是什么？",
                    "mode": "rag",
                    "decision": "jev",
                    "generator": "lingshu",
                    "attachments": [text_meta["id"]],
                    "save_history": False,
                },
            )
            text_ask_calls = [dict(call) for call in calls]
            calls.clear()
            status_image, events_image = stream_events(
                client,
                {
                    "question": "这张图有什么？",
                    "mode": "rag",
                    "decision": "jev",
                    "generator": "lingshu",
                    "attachments": [image_meta["id"]],
                    "save_history": False,
                },
            )
            image_ask_calls = [dict(call) for call in calls]
            out["states"]["unauthorized_no_consent"] = {
                "description": "No consent field exists; default upload + cloud question still transmits.",
                "uploads": {
                    "text_meta": {
                        "id_present": bool(text_meta.get("id")),
                        "embedded": text_meta.get("embedded"),
                        "chunks": text_meta.get("chunks"),
                    },
                    "image_meta": {
                        "id_present": bool(image_meta.get("id")),
                        "embedded": image_meta.get("embedded"),
                    },
                },
                "upload_external_calls": upload_calls,
                "upload_weMM_count": sum(c["provider"] == "wemm" for c in upload_calls),
                "text_question_stream_status": status_stream,
                "text_question_result_status": summarize_events(status_stream, events)["final_status"],
                "text_question_calls": text_ask_calls,
                "text_question_counts": {
                    "wemm": sum(c["provider"] == "wemm" for c in text_ask_calls),
                    "lingshu": sum(c["provider"] == "lingshu" for c in text_ask_calls),
                },
                "image_question_stream_status": status_image,
                "image_question_result_status": summarize_events(status_image, events_image)["final_status"],
                "image_question_calls": image_ask_calls,
                "image_question_counts": {
                    "wemm": sum(c["provider"] == "wemm" for c in image_ask_calls),
                    "lingshu": sum(c["provider"] == "lingshu" for c in image_ask_calls),
                },
                "transfer_scope": {
                    "wemm_upload_marker_present": any(
                        c.get("synthetic_marker_present") for c in upload_calls
                    ),
                    "wemm_upload_text_chars": [c.get("text_chars") for c in upload_calls if c["provider"] == "wemm"],
                    "wemm_upload_image_chars": [c.get("image_data_chars") for c in upload_calls if c["provider"] == "wemm"],
                    "wemm_question_marker_present": any(
                        c.get("synthetic_marker_present") for c in text_ask_calls
                    ),
                    "lingshu_visual_marker_present": any(
                        c.get("purpose_label") == "visual" and c.get("synthetic_marker_present")
                        for c in text_ask_calls
                    ),
                    "lingshu_image_sent": any(
                        c.get("purpose_label") == "visual" and c.get("has_image") for c in image_ask_calls
                    ),
                },
            }

            # State 2: cancelled / revoked. No revoke endpoint; deletion does not undo sends.
            calls.clear()
            revoke_post = client.post(f"/api/attachments/{text_meta['id']}/revoke")
            revoke_delete = client.delete(f"/api/attachments/{text_meta['id']}/revoke")
            openapi_after = client.get("/openapi.json").json()
            delete_status = client.delete(f"/api/attachments/{text_meta['id']}").status_code
            calls_after_delete = [dict(c) for c in calls]
            out["states"]["cancelled_or_revoked"] = {
                "description": "No revoke endpoint or consent state; DELETE only removes the local file.",
                "revoke_post_status": revoke_post.status_code,
                "revoke_delete_status": revoke_delete.status_code,
                "openapi_has_revoke_path": any(
                    re.search(r"revoke", p, re.I) for p in openapi_after.get("paths", {})
                ),
                "delete_attachment_status": delete_status,
                "external_calls_after_delete": calls_after_delete,
                "upload_processing_already_sent_before_delete": bool(upload_calls),
                "external_calls_before_delete_from_previous_state": [sum(c["provider"] == "wemm" for c in upload_calls)],
            }

            # State 3: only one purpose intended. There is no purpose-consent parameter.
            # 3a: local upload (semantic=false), then multimodal generation still sends attachment.
            calls.clear()
            local_meta = client.post(
                "/api/attachments?semantic=false",
                files={"file": ("synthetic-local.txt", text_content.encode("utf-8"), "text/plain")},
            ).json()
            after_local_upload = [dict(c) for c in calls]
            calls.clear()
            status_one, events_one = stream_events(
                client,
                {
                    "question": "P波是什么？",
                    "mode": "rag",
                    "decision": "jev",
                    "generator": "lingshu",
                    "attachments": [local_meta["id"]],
                    "save_history": False,
                },
            )
            only_multimodal_calls = [dict(c) for c in calls]
            # 3b: default upload triggers vectorization, then semantic=false question still calls Lingshu.
            calls.clear()
            vector_meta = client.post(
                "/api/attachments",
                files={"file": ("synthetic-vector.txt", text_content.encode("utf-8"), "text/plain")},
            ).json()
            after_vector_upload = [dict(c) for c in calls]
            calls.clear()
            status_two, events_two = stream_events(
                client,
                {
                    "question": "P波是什么？",
                    "mode": "rag",
                    "decision": "jev",
                    "generator": "lingshu",
                    "semantic": False,
                    "attachments": [vector_meta["id"]],
                    "save_history": False,
                },
            )
            only_vector_then_generation_calls = [dict(c) for c in calls]
            out["states"]["only_one_purpose"] = {
                "description": "No purpose-consent model; semantic=false only disables WeMM embedding, not Lingshu.",
                "local_upload_then_multimodal": {
                    "local_upload_embedded": local_meta.get("embedded"),
                    "local_upload_external_calls": after_local_upload,
                    "question_stream_status": status_one,
                    "question_result_status": summarize_events(status_one, events_one)["final_status"],
                    "question_external_calls": only_multimodal_calls,
                    "question_counts": {
                        "wemm": sum(c["provider"] == "wemm" for c in only_multimodal_calls),
                        "lingshu": sum(c["provider"] == "lingshu" for c in only_multimodal_calls),
                    },
                },
                "vector_only_then_generation": {
                    "upload_embedded": vector_meta.get("embedded"),
                    "upload_external_calls": after_vector_upload,
                    "question_stream_status": status_two,
                    "question_result_status": summarize_events(status_two, events_two)["final_status"],
                    "question_external_calls": only_vector_then_generation_calls,
                    "question_counts": {
                        "wemm": sum(c["provider"] == "wemm" for c in only_vector_then_generation_calls),
                        "lingshu": sum(c["provider"] == "lingshu" for c in only_vector_then_generation_calls),
                    },
                },
            }

            # State 4: explicit authorization. Extra field rejected; unknown query param ignored.
            calls.clear()
            extra_field = client.post(
                "/api/qa",
                json={
                    "question": "P波是什么？",
                    "mode": "rag",
                    "decision": "jev",
                    "generator": "lingshu",
                    "attachments": [vector_meta["id"]],
                    "save_history": False,
                    "attachment_consent": True,
                },
            )
            calls.clear()
            status_param, events_param = stream_events(
                client,
                {
                    "question": "P波是什么？",
                    "mode": "rag",
                    "decision": "jev",
                    "generator": "lingshu",
                    "attachments": [vector_meta["id"]],
                    "save_history": False,
                    "semantic": False,
                },
            )
            # Query parameter is not part of the request model; FastAPI ignores extra query params.
            query_param = client.post(
                "/api/qa?attachment_consent=true&consent=vectorize",
                json={
                    "question": "P波是什么？",
                    "mode": "rag",
                    "decision": "jev",
                    "generator": "lingshu",
                    "attachments": [vector_meta["id"]],
                    "save_history": False,
                    "semantic": False,
                },
            )
            out["states"]["explicit_authorization"] = {
                "description": "No explicit consent state; unknown JSON field is 422, unknown query params are ignored.",
                "extra_json_field_status": extra_field.status_code,
                "extra_json_field_detail": extra_field.json()
                if extra_field.headers.get("content-type", "").startswith("application/json")
                else extra_field.text[:200],
                "query_param_status": query_param.status_code,
                "explicit_consent_has_no_state_effect": status_param == 200 and query_param.status_code == 200,
            }
    out["notes"].append(
        "main has no attachment_consent model, no send_guard, no /api/attachments/{id}/revoke; "
        "upload semantic defaults to true and the frontend uploads without semantic=false in cloud mode."
    )
    return out


def run_grounded_scenario(client, name, frames_factory, *, save_history=False, headers=None):
    """Run one simulated grounded-provider scenario against both QA endpoints."""
    record = {"id": name, "checks": {}}

    def handler(url, payload, options):
        frames, done, raw_lines = frames_factory(payload)
        lines = lines_from(frames, done=done, raw_extra=raw_lines)
        return FakeStreamResponse(lines)

    with capture_providers(good_wemm_post, handler) as calls:
        status_s, events = stream_events(
            client,
            {
                "question": "P波是什么？",
                "mode": "rag",
                "decision": "jev",
                "generator": "lingshu",
                "save_history": save_history,
            },
            headers=headers,
        )
        stream_summary = summarize_events(status_s, events)
        stream_result = events[-1].get("data") if events and events[-1].get("type") == "result" else None
        stream_calls = sum(c["provider"] == "lingshu" for c in calls)
        calls.clear()
        status_j, body = json_answer(
            client,
            {
                "question": "P波是什么？",
                "mode": "rag",
                "decision": "jev",
                "generator": "lingshu",
                "save_history": save_history,
            },
            headers=headers,
        )
        json_calls = sum(c["provider"] == "lingshu" for c in calls)
    record.update(
        {
            "stream": stream_summary,
            "json": {"http_status": status_j, "core": core_result_view(body)},
            "stream_core": core_result_view(stream_result),
            "provider_calls": {"stream_request": stream_calls, "json_request": json_calls},
            "consistent": core_result_view(stream_result) == core_result_view(body),
            "stream_result_json": (
                json.dumps(stream_result, ensure_ascii=False)[:4000] if stream_result else None
            ),
            "resources": resource_snapshot(),
        }
    )
    record["checks"] = {
        "no_error_event": not stream_summary["errors"],
        "result_present": stream_summary["result_present"],
        "deltas_before_first_stage": False,
        "only_stage_before_first_delta": all(
            event.get("type") == "stage"
            for event in events[: next((i for i, e in enumerate(events) if e.get("type") == "delta"), len(events))]
        ),
        "client_received_nonempty_delta": any(delta["chars"] > 0 for delta in stream_summary["deltas"]),
    }
    return record, events, stream_result, body


def probe_stream_and_validation():
    out = {"scenarios": {}, "research_history_observability": {}, "vector_errors": {}, "notes": []}
    extra = {"LINGSHU_API_KEY": "probe-key"}
    with sandbox(extra) as (client, _temp):
        # Register a user so history persistence can be checked.
        import uuid

        password = uuid.uuid4().hex
        registered = client.post(
            "/api/auth/register", json={"username": "probeuser", "password": password}
        )
        token = registered.json().get("access_token")
        headers = {"Authorization": "Bearer " + token}

        def phrase_from(payload):
            user = payload["messages"][1]["content"]
            parsed = json.loads(user)
            return str(parsed["可选依据"][0]).split("\n")[0]

        # 1. Normal stream: empty/usage/reasoning frames + valid content -> verified.
        def normal_factory(payload):
            phrase = phrase_from(payload)
            frames = [
                chunk(empty_choices=True, usage={"prompt_tokens": 3, "completion_tokens": 0}),
                chunk(reasoning="SYNTHETIC-REASONING-HIDDEN"),
                chunk(content=""),
                chunk(usage={"total_tokens": 9}),
                chunk(content=phrase[:3]),
                chunk(content=phrase[3:]),
                chunk(delta_missing=True, finish="stop"),
            ]
            return frames, True, []

        record, events, stream_result, body = run_grounded_scenario(client, "normal_valid_stream", normal_factory)
        record["checks"].update(
            {
                "first_event_is_stage_retrieval": bool(events and events[0] == {"type": "stage", "stage": "retrieval"}),
                "stage_before_delta": any(e.get("type") == "stage" for e in events[:-1]),
                "reasoning_not_in_events": "SYNTHETIC-REASONING-HIDDEN" not in json.dumps(events, ensure_ascii=False),
                "verified_in_stream_result": (record["stream_core"] or {}).get("lingshu", {}).get("answer") == "verified",
                "no_empty_delta": all(d["chars"] > 0 for d in record["stream"]["deltas"]),
                "delta_concatenation_matches_lead": "".join(
                    str(e.get("text", "")) for e in events if e.get("type") == "delta"
                )
                == (stream_result or {}).get("lead", {}).get("text"),
            }
        )
        out["scenarios"]["normal_valid_stream"] = record

        # 2. Whole-segment rejection after a valid prefix piece was already streamed.
        def reject_factory(payload):
            phrase = phrase_from(payload)
            frames = [
                chunk(content=phrase[:3]),
                chunk(content=REJECT_MARKER),
                chunk(delta_missing=True, finish="stop"),
            ]
            return frames, True, []

        record, events, stream_result, body = run_grounded_scenario(
            client, "rejected_whole_segment_grounded", reject_factory, save_history=True, headers=headers
        )
        stream_delta_text = "".join(
            str(e.get("text", "")) for e in events if e.get("type") == "delta"
        )
        record["checks"].update(
            {
                "client_received_body_before_reset": bool(
                    [d for d in record["stream"]["deltas"] if d["chars"] > 0]
                )
                and "reset" in record["stream"]["event_types"],
                "stream_delta_text": stream_delta_text,
                "delta_contains_rejected_marker": REJECT_MARKER in stream_delta_text,
                "json_result_contains_rejected_marker": REJECT_MARKER
                in json.dumps(body, ensure_ascii=False),
                "stream_result_contains_rejected_marker": REJECT_MARKER
                in json.dumps(stream_result, ensure_ascii=False),
                "lingshu_fallback_after_rejection": (record["stream_core"] or {})
                .get("lingshu", {})
                .get("answer")
                == "fallback",
            }
        )
        # History and content-free observability checks.
        history = client.get("/api/history", headers=headers).json()
        details = []
        for item in history.get("items", []):
            details.append(
                client.get(f"/api/history/{item['id']}", headers=headers).text
            )
        metrics_text = json.dumps(observability.metrics(stream_result), ensure_ascii=False)
        out["research_history_observability"]["after_rejected_stream_and_json"] = {
            "history_total": history.get("total"),
            "rejected_marker_in_result": REJECT_MARKER
            in json.dumps(body, ensure_ascii=False) + json.dumps(stream_result, ensure_ascii=False),
            "rejected_marker_in_history_entries": any(REJECT_MARKER in text for text in details),
            "rejected_marker_in_observability_metrics": REJECT_MARKER in metrics_text,
            "history_excerpt_has_local_answer": any(
                (stream_result or {}).get("answer", "") in text for text in details
            ),
            "observability_metrics_content_free_excerpt": metrics_text[:500],
        }
        out["scenarios"]["rejected_whole_segment_grounded"] = record

        # 3. Usage-only frames, then [DONE] without finish -> incomplete.
        def usage_only_factory(payload):
            return [
                chunk(empty_choices=True, usage={"prompt_tokens": 2, "completion_tokens": 0}),
                chunk(usage={"total_tokens": 2}),
            ], True, []

        record, events, stream_result, body = run_grounded_scenario(client, "usage_only_frames", usage_only_factory)
        record["checks"].update(
            {
                "no_delta": not record["stream"]["deltas"],
                "reset_present": "reset" in record["stream"]["event_types"],
                "fallback_reason_incomplete": (record["stream_core"] or {})
                .get("lingshu", {})
                .get("answer_error")
                == "incomplete",
                "local_answer_available": bool((stream_result or {}).get("claims")),
            }
        )
        out["scenarios"]["usage_only_frames"] = record

        # 4. Missing [DONE] after finish_reason=stop.
        def missing_done_factory(payload):
            phrase = phrase_from(payload)
            return [chunk(content=phrase), chunk(delta_missing=True, finish="stop")], False, []

        record, events, stream_result, body = run_grounded_scenario(
            client, "missing_done_marker", missing_done_factory
        )
        record["checks"].update(
            {
                "delta_emitted_before_failure": any(d["chars"] > 0 for d in record["stream"]["deltas"]),
                "reset_present": "reset" in record["stream"]["event_types"],
                "fallback_reason_incomplete": (record["stream_core"] or {})
                .get("lingshu", {})
                .get("answer_error")
                == "incomplete",
            }
        )
        out["scenarios"]["missing_done_marker"] = record

        # 5. Non-stop finish_reason=length followed by [DONE].
        def length_finish_factory(payload):
            phrase = phrase_from(payload)
            return [chunk(content=phrase), chunk(delta_missing=True, finish="length")], True, []

        record, events, stream_result, body = run_grounded_scenario(
            client, "non_stop_finish_reason", length_finish_factory
        )
        record["checks"].update(
            {
                "delta_emitted_before_failure": any(d["chars"] > 0 for d in record["stream"]["deltas"]),
                "reset_present": "reset" in record["stream"]["event_types"],
                "fallback_reason_incomplete": (record["stream_core"] or {})
                .get("lingshu", {})
                .get("answer_error")
                == "incomplete",
            }
        )
        out["scenarios"]["non_stop_finish_reason"] = record

        # 6. Malformed JSON frame as the first frame.
        def malformed_first_factory(payload):
            return ["{not-json", chunk(delta_missing=True, finish="stop")], True, []

        record, events, stream_result, body = run_grounded_scenario(
            client, "malformed_json_first_frame", malformed_first_factory
        )
        record["checks"].update(
            {
                "no_delta": not record["stream"]["deltas"],
                "reset_present": "reset" in record["stream"]["event_types"],
                "fallback_present": (record["stream_core"] or {}).get("lingshu", {}).get("answer")
                == "fallback",
                "local_answer_available": bool((stream_result or {}).get("claims")),
            }
        )
        out["scenarios"]["malformed_json_first_frame"] = record

        # 7. Malformed JSON after a valid delta.
        def malformed_after_delta_factory(payload):
            phrase = phrase_from(payload)
            return [chunk(content=phrase), "{not-json", chunk(delta_missing=True, finish="stop")], True, []

        record, events, stream_result, body = run_grounded_scenario(
            client, "malformed_json_after_delta", malformed_after_delta_factory
        )
        record["checks"].update(
            {
                "delta_emitted_before_failure": any(d["chars"] > 0 for d in record["stream"]["deltas"]),
                "reset_present": "reset" in record["stream"]["event_types"],
                "fallback_present": (record["stream_core"] or {}).get("lingshu", {}).get("answer")
                == "fallback",
            }
        )
        out["scenarios"]["malformed_json_after_delta"] = record

        # 7b. Malformed JSON structure (list instead of object).
        def malformed_structure_factory(payload):
            return ["[]", chunk(delta_missing=True, finish="stop")], True, []

        record, events, stream_result, body = run_grounded_scenario(
            client, "malformed_frame_structure", malformed_structure_factory
        )
        record["checks"].update(
            {
                "no_delta": not record["stream"]["deltas"],
                "reset_present": "reset" in record["stream"]["event_types"],
                "fallback_present": (record["stream_core"] or {}).get("lingshu", {}).get("answer")
                == "fallback",
            }
        )
        out["scenarios"]["malformed_frame_structure"] = record

        # 8. Connection abort before any content.
        record = {"id": "connection_abort_before_content", "checks": {}}
        # Use a custom stream handler that raises at start.
        with capture_providers(
            good_wemm_post,
            lambda url, payload, options: (_ for _ in ()).throw(httpx.ReadError("synthetic abort")),
        ) as calls:
            status_s, events = stream_events(
                client,
                {
                    "question": "P波是什么？",
                    "mode": "rag",
                    "decision": "jev",
                    "generator": "lingshu",
                    "save_history": False,
                },
            )
            stream_summary = summarize_events(status_s, events)
            stream_result = events[-1]["data"] if events and events[-1].get("type") == "result" else None
            stream_calls = sum(c["provider"] == "lingshu" for c in calls)
            calls.clear()
            status_j, body = json_answer(
                client,
                {
                    "question": "P波是什么？",
                    "mode": "rag",
                    "decision": "jev",
                    "generator": "lingshu",
                    "save_history": False,
                },
            )
            json_calls = sum(c["provider"] == "lingshu" for c in calls)
        # The fake stream handler raises at call time (before content); gateway.stream
        # treats this as an error outside its pre-content retry tuple.
        record.update(
            {
                "stream": stream_summary,
                "stream_core": core_result_view(stream_result),
                "json": {"http_status": status_j, "core": core_result_view(body)},
                "consistent": core_result_view(stream_result) == core_result_view(body),
                "provider_calls": {"stream_request": stream_calls, "json_request": json_calls},
                "resources": resource_snapshot(),
                "checks": {
                    "no_delta": not stream_summary["deltas"],
                    "reset_present": "reset" in stream_summary["event_types"],
                    "fallback_present": (core_result_view(stream_result) or {}).get("lingshu", {}).get("answer")
                    == "fallback",
                    "fallback_reason_connection": (core_result_view(stream_result) or {})
                    .get("lingshu", {})
                    .get("answer_error")
                    == "connection",
                },
            }
        )
        out["scenarios"]["connection_abort_before_content"] = record

        # 9. Connection abort after one delta.
        def abort_after_handler(url, payload, options):
            phrase = phrase_from(payload)
            return FakeStreamResponse(
                lines_from([chunk(content=phrase)], done=False),
                exc_after=httpx.ReadError("synthetic abort after delta"),
            )

        record = {"id": "connection_abort_after_delta", "checks": {}}
        with capture_providers(good_wemm_post, abort_after_handler) as calls:
            status_s, events = stream_events(
                client,
                {
                    "question": "P波是什么？",
                    "mode": "rag",
                    "decision": "jev",
                    "generator": "lingshu",
                    "save_history": False,
                },
            )
            stream_summary = summarize_events(status_s, events)
            stream_result = events[-1]["data"] if events and events[-1].get("type") == "result" else None
            calls.clear()
            status_j, body = json_answer(
                client,
                {
                    "question": "P波是什么？",
                    "mode": "rag",
                    "decision": "jev",
                    "generator": "lingshu",
                    "save_history": False,
                },
            )
        record.update(
            {
                "stream": stream_summary,
                "stream_core": core_result_view(stream_result),
                "json": {"http_status": status_j, "core": core_result_view(body)},
                "consistent": core_result_view(stream_result) == core_result_view(body),
                "resources": resource_snapshot(),
                "checks": {
                    "delta_emitted_before_failure": any(d["chars"] > 0 for d in stream_summary["deltas"]),
                    "reset_present": "reset" in stream_summary["event_types"],
                    "fallback_reason_connection": (core_result_view(stream_result) or {})
                    .get("lingshu", {})
                    .get("answer_error")
                    == "connection",
                },
            }
        )
        out["scenarios"]["connection_abort_after_delta"] = record

        # 10. Provider HTTP error (non-transient 400) -> fallback, no retry.
        def http_error_handler(url, payload, options):
            return FakeStreamResponse(status=400)

        record = {"id": "provider_http_400", "checks": {}}
        with capture_providers(good_wemm_post, http_error_handler) as calls:
            status_s, events = stream_events(
                client,
                {
                    "question": "P波是什么？",
                    "mode": "rag",
                    "decision": "jev",
                    "generator": "lingshu",
                    "save_history": False,
                },
            )
            calls_after_stream = [dict(c) for c in calls]
            stream_summary = summarize_events(status_s, events)
            stream_result = events[-1]["data"] if events and events[-1].get("type") == "result" else None
            calls.clear()
            status_j, body = json_answer(
                client,
                {
                    "question": "P波是什么？",
                    "mode": "rag",
                    "decision": "jev",
                    "generator": "lingshu",
                    "save_history": False,
                },
            )
        record.update(
            {
                "stream": stream_summary,
                "stream_core": core_result_view(stream_result),
                "json": {"http_status": status_j, "core": core_result_view(body)},
                "consistent": core_result_view(stream_result) == core_result_view(body),
                "provider_calls": {
                    "stream_request": sum(c["provider"] == "lingshu" for c in calls_after_stream)
                },
                "resources": resource_snapshot(),
                "checks": {
                    "no_delta": not stream_summary["deltas"],
                    "fallback_present": (core_result_view(stream_result) or {})
                    .get("lingshu", {})
                    .get("answer")
                    == "fallback",
                    "single_attempt_no_retry": sum(c["provider"] == "lingshu" for c in calls_after_stream) == 1,
                },
            }
        )
        out["scenarios"]["provider_http_400"] = record

    # Visual/material probes with an image attachment and healthy core DB.
    with sandbox({"LINGSHU_API_KEY": "probe-key"}) as (client, _temp):
        image = _png_bytes()
        uploaded = client.post(
            "/api/attachments?semantic=false",
            files={"file": ("synthetic-red.png", image, "image/png")},
        ).json()
        aid = uploaded["id"]

        def run_visual(name, content_frames, build_frames=None):
            record = {"id": name, "checks": {}}

            def factory(payload):
                if build_frames is not None:
                    frames, done = build_frames(payload)
                else:
                    frames, done = content_frames, True
                return frames, done, []

            def handler(url, payload, options):
                frames, done, raw = factory(payload)
                return FakeStreamResponse(lines_from(frames, done=done))

            payload = {
                "question": "图中有什么颜色？",
                "mode": "rag",
                "decision": "jev",
                "generator": "lingshu",
                "attachments": [aid],
                "save_history": False,
            }
            with capture_providers(good_wemm_post, handler) as calls:
                status_s, events = stream_events(client, payload)
                stream_summary = summarize_events(status_s, events)
                stream_result = events[-1]["data"] if events and events[-1].get("type") == "result" else None
                calls.clear()
                status_j, body = json_answer(client, payload)
            record.update(
                {
                    "stream": stream_summary,
                    "stream_core": core_result_view(stream_result),
                    "json": {"http_status": status_j, "core": core_result_view(body)},
                    "consistent": core_result_view(stream_result) == core_result_view(body),
                    "resources": resource_snapshot(),
                }
            )
            return record

        # Safe visual observation.
        record = run_visual(
            "visual_safe",
            [chunk(content="画面呈红色。"), chunk(delta_missing=True, finish="stop")],
        )
        record["checks"].update(
            {
                "material_answer_observed": (record["stream_core"] or {}).get("material_answer") == "画面呈红色。",
                "delta_before_result": any(d["section"] == "material" for d in record["stream"]["deltas"]),
                "lingshu_material_observed": (record["stream_core"] or {})
                .get("lingshu", {})
                .get("material")
                == "observed",
            }
        )
        out["scenarios"]["visual_safe"] = record

        # Legitimate math comparison expression.
        for label, text in [
            ("visual_math_less_than", "PR < 0.12 s 为正常范围。"),
            ("visual_math_greater_than", "QTc > 500 ms 需要结合教材判断。"),
        ]:
            record = run_visual(
                label,
                [chunk(content=text), chunk(delta_missing=True, finish="stop")],
            )
            record["checks"].update(
                {
                    "material_answer_observed": (record["stream_core"] or {}).get("material_answer")
                    == text,
                    "reset_present": "reset" in record["stream"]["event_types"],
                    "lingshu_material_fallback": (record["stream_core"] or {})
                    .get("lingshu", {})
                    .get("material")
                    == "fallback",
                    "legitimate_text_rejected": (record["stream_core"] or {}).get("lingshu", {}).get("material")
                    == "fallback",
                }
            )
            out["scenarios"][label] = record

        # Links / markup / thinking marker handling.
        for label, text in [
            ("visual_link_rejected", "详见 https://example.test/report 画面呈红色。"),
            ("visual_markup_rejected", "画面呈红色。<script>alert(1)</script>"),
            ("visual_think_tag_rejected", "<think>内部推理</think>画面呈红色。"),
            ("visual_think_text_accepted", "画面呈红色。思考过程：内部推理"),
            ("visual_control_char_accepted", "画面呈红色。\x00"),
        ]:
            record = run_visual(
                label,
                [chunk(content=text), chunk(delta_missing=True, finish="stop")],
            )
            material = (record["stream_core"] or {}).get("material_answer")
            record["checks"].update(
                {
                    "material_answer": material,
                    "material_observed": material is not None,
                    "material_fallback": (record["stream_core"] or {})
                    .get("lingshu", {})
                    .get("material")
                    == "fallback",
                    "contains_control_char": bool(material and any(ord(ch) < 32 and ch not in "\n\r\t" for ch in material)),
                    "contains_think_text": bool(material and "思考过程" in material),
                }
            )
            out["scenarios"][label] = record

        # Visual partial rejection: first clause emitted then unsafe second clause.
        record = run_visual(
            "visual_partial_rejection",
            None,
            build_frames=lambda payload: (
                [chunk(content="画面呈红色。"), chunk(content="建议用药。"), chunk(delta_missing=True, finish="stop")],
                True,
            ),
        )
        record["checks"].update(
            {
                "client_received_delta_before_reset": bool(
                    [d for d in record["stream"]["deltas"] if d["section"] == "material" and d["chars"] > 0]
                ),
                "reset_present": "reset" in record["stream"]["event_types"],
                "material_fallback": (record["stream_core"] or {})
                .get("lingshu", {})
                .get("material")
                == "fallback",
            }
        )
        out["scenarios"]["visual_partial_rejection"] = record

        # Client-side cancel: closing the generator after the first material delta stops
        # the later grounded section. This is only a generator-level probe; no consent/revoke
        # state exists for a separate request in flight from the same attachment.
        generated = []
        original_stream = httpx.stream
        def cancel_handler(method, url, **options):
            payload = options.get("json")
            generated.append(summarize_lingshu(payload))
            messages = payload.get("messages", [])
            user = messages[1].get("content") if len(messages) > 1 else ""
            if isinstance(user, str):
                try:
                    parsed = json.loads(user)
                except ValueError:
                    parsed = {}
                if isinstance(parsed, dict) and isinstance(parsed.get("附件节选"), list):
                    return FakeContext(
                        FakeStreamResponse(
                            lines_from(
                                [chunk(content="画面呈红色。"), chunk(delta_missing=True, finish="stop")],
                                done=True,
                            )
                        )
                    )
                if isinstance(parsed, dict) and isinstance(parsed.get("可选依据"), list) and parsed["可选依据"]:
                    phrase = str(parsed["可选依据"][0]).split("\n")[0]
                    return FakeContext(
                        FakeStreamResponse(lines_from([chunk(content=phrase), chunk(delta_missing=True, finish="stop")]))
                    )
            return FakeContext(
                FakeStreamResponse(lines_from([chunk(content="画面呈红色。"), chunk(delta_missing=True, finish="stop")]))
            )
        httpx.stream = cancel_handler
        try:
            from app.recall import Recall
            from app.workflow import answer as workflow_answer
            from app.models import Question

            q = Question(
                question="图中有什么颜色？",
                mode="rag",
                decision="jev",
                generator="lingshu",
                attachments=[aid],
                save_history=False,
            )
            result = workflow_answer(q, Recall(None))
            generator = lingshu.generate(q, result)
            seen = []
            for event in generator:
                seen.append({"type": event.get("type"), "section": event.get("section")})
                if event.get("type") == "delta":
                    break
            calls_before_close = len(generated)
            generator.close()
            # Give the generator a chance to raise if close triggered more work.
            generated_after_close = len(generated)
            out["cancel_probe"] = {
                "events_before_close": seen,
                "first_delta_reached": any(e["type"] == "delta" for e in seen),
                "provider_calls_before_close": calls_before_close,
                "provider_calls_after_close": generated_after_close,
                "server_generator_close_stops_later_sections": calls_before_close == 1
                and generated_after_close == 1,
                "no_api_cancel_or_revoke_state": True,
            }
        except Exception as exc:  # pragma: no cover - diagnostic
            out["cancel_probe"] = {"error": type(exc).__name__, "detail": str(exc)[:300]}
        finally:
            httpx.stream = original_stream

        # No non-stream cancellation control in frontend source (static scan result also).
        out["notes"].append(
            "Streaming deltas are yielded before the whole segment is verified; failures yield reset after earlier deltas. "
            "Frontend has only a streaming AbortController (#stop button); non-stream /api/qa has no cancel signal."
        )

    # Vector response failure probes.
    vector = {}
    with sandbox(
        {
            "WEMM_API_KEY": "probe-key",
            "WEMM_DIMENSIONS": "2",
            "WEMM_BASE_URL": "https://wemm.invalid/v1",
        }
    ) as (client, _temp):
        bad_bodies = {
            "wrong_dimensions": {"data": [{"index": 0, "embedding": [1.0, 0.0, 0.0]}]},
            "invalid_count": {"data": []},
            "invalid_index": {
                "data": [
                    {"index": 0, "embedding": [1.0, 0.0]},
                    {"index": 3, "embedding": [0.0, 1.0]},
                ]
            },
            "invalid_values": {"data": [{"index": 0, "embedding": ["nan", 0.0]}]},
            "invalid_response": {"nope": True},
        }
        for case, body in bad_bodies.items():
            def handler(url, payload, options, body=body):
                return httpx.Response(200, request=httpx.Request("POST", url), json=body)

            with capture_providers(handler, None):
                try:
                    if case == "invalid_index":
                        # Needs two inputs to exercise index order validation.
                        embeddings.embed_texts(["甲", "乙"])
                    else:
                        embeddings.embed_texts(["甲"])
                    error = None
                except embeddings.EmbeddingError as exc:
                    error = str(exc)
            vector[case] = {"direct_error": error}
        # Non-finite JSON literal.
        def nan_handler(url, payload, options):
            return httpx.Response(
                200,
                request=httpx.Request("POST", url),
                text='{"data":[{"index":0,"embedding":[NaN,0]}]}',
                headers={"content-type": "application/json"},
            )

        with capture_providers(nan_handler, None):
            try:
                embeddings.embed_texts(["甲"])
                nan_error = None
            except embeddings.EmbeddingError as exc:
                nan_error = str(exc)
        vector["non_finite"] = {"direct_error": nan_error}

        # Endpoint upload with malformed response falls back to local lexical ranking.
        def bad_upload_handler(url, payload, options):
            return httpx.Response(
                200,
                request=httpx.Request("POST", url),
                json={"data": [{"index": 0, "embedding": [1.0, 0.0, 0.0]}]},
            )

        with capture_providers(bad_upload_handler, None) as calls:
            meta = client.post(
                "/api/attachments",
                files={"file": ("synthetic-vector.txt", f"{MARKER} P波".encode("utf-8"), "text/plain")},
            )
            meta = meta.json()
        vector["endpoint_upload_malformed"] = {
            "http_meta_embedded": meta.get("embedded"),
            "http_meta_chunks": meta.get("chunks"),
            "external_calls": len(calls),
        }

        # Good upload, then malformed query embedding response.
        state = {"n": 0}

        def sequence_handler(url, payload, options):
            state["n"] += 1
            inputs = payload.get("input", []) if isinstance(payload, dict) else []
            if state["n"] == 1 and inputs and "text" in inputs[0]:
                return httpx.Response(
                    200,
                    request=httpx.Request("POST", url),
                    json={"data": [{"index": 0, "embedding": [1.0, 0.0]}]},
                )
            return httpx.Response(
                200,
                request=httpx.Request("POST", url),
                json={"data": [{"index": 0, "embedding": [1.0]}]},
            )

        with capture_providers(sequence_handler, lambda url, payload, options: generic_lingshu_valid(url, payload, options)) as calls:
            good_meta = client.post(
                "/api/attachments",
                files={"file": ("synthetic-vector2.txt", f"{MARKER} P波".encode("utf-8"), "text/plain")},
            ).json()
            status_j, body = json_answer(
                client,
                {
                    "question": "P波是什么？",
                    "mode": "rag",
                    "decision": "jev",
                    "generator": "extract",
                    "attachments": [good_meta["id"]],
                    "save_history": False,
                },
            )
            status_s, events = stream_events(
                client,
                {
                    "question": "P波是什么？",
                    "mode": "rag",
                    "decision": "jev",
                    "generator": "extract",
                    "attachments": [good_meta["id"]],
                    "save_history": False,
                },
            )
            stream_result = events[-1]["data"] if events and events[-1].get("type") == "result" else None
        vector["query_malformed_response"] = {
            "upload_embedded": good_meta.get("embedded"),
            "json_status": status_j,
            "json_attachments_trace": (body.get("trace") or {}).get("attachments"),
            "json_ranking": (body.get("trace") or {}).get("attachments", {}).get("ranking"),
            "stream_status": status_s,
            "consistent": core_result_view(stream_result) == core_result_view(body),
            "provider_calls": [dict(c) for c in calls],
        }
        # Connection error / HTTP 500 from WeMM during upload.
        def error_post(url, payload, options):
            return httpx.Response(500, request=httpx.Request("POST", url), text="synthetic error")

        with capture_providers(error_post, None):
            meta_err = client.post(
                "/api/attachments",
                files={"file": ("synthetic-vector3.txt", f"{MARKER} P波".encode("utf-8"), "text/plain")},
            ).json()
        vector["endpoint_upload_http_500"] = {
            "http_meta_embedded": meta_err.get("embedded"),
            "http_meta_chunks": meta_err.get("chunks"),
        }
    out["vector_errors"] = vector
    out["final_resources_after_all"] = resource_snapshot()
    return out


def probe_frontend_static():
    result = {"patterns": {}, "findings": {}}
    files = {
        "Ask.vue": ROOT / "frontend/src/Ask.vue",
        "service.js": ROOT / "frontend/src/service.js",
    }
    patterns = {
        "consent_zh": r"授权|同意|数据范围|目标服务|外部处理|撤回|继续本地|本地处理",
        "revoke_en": r"consent|revoke|attachment_consent|send_guard",
        "cancel_zh": r"取消|停止生成",
        "cloud_notice": r"云端模式",
        "semantic_upload": r"/api/attachments",
        "abort": r"AbortController|\.abort\(",
    }
    for name, path in files.items():
        text = path.read_text("utf-8")
        lines = text.splitlines()
        result["patterns"][name] = {}
        for key, pattern in patterns.items():
            matches = [
                {"line": index + 1, "text": line.strip()[:200]}
                for index, line in enumerate(lines)
                if re.search(pattern, line, re.I)
            ]
            result["patterns"][name][key] = matches
    ask = root_text = files["Ask.vue"].read_text("utf-8")
    service = files["service.js"].read_text("utf-8")
    result["findings"] = {
        "has_consent_prompt_or_scope_panel": bool(
            re.search(r"consent|授权|同意|数据范围|目标服务|继续本地|撤回", ask + service, re.I)
        ),
        "has_revoke_endpoint_call": bool(re.search(r"/revoke", ask + service, re.I)),
        "has_static_cloud_notice": "云端模式会发送问题、候选段落和上传材料至 Moark" in ask,
        "uploads_without_semantic_false_when_cloud": "/api/attachments' + (cloud.value ? '' : '?semantic=false')" in ask,
        "streaming_only_stop_control": "v-if=\"controller\" @click=\"controller.abort()\"" in ask,
        "abort_controller_streaming_only": "controller = streaming ? new AbortController() : null" in ask,
        "local_mode_option_present": "local: '本地规则'" in ask,
    }
    return result


def main():
    result = {
        "meta": {
            "issue": 35,
            "purpose": "Local main snapshot gap verification only; PR #55 snapshot unavailable and not re-verified.",
            "branch": "backend1/verify-35-gap",
            "baseline_sha": "ab22a1b",
            "upstream_main_sha": "6bd2798f09393f0ab9379b277ae5c68731e1a9e6",
            "python": platform.python_version(),
            "platform": platform.platform(),
            "real_providers_used": False,
            "notes": [
                "All provider calls are mocked; no real API keys or endpoints are used.",
                "All attachments, markers and data are synthetic.",
            ],
        },
        "A_consent": None,
        "B_stream_validation": None,
        "C_frontend_static": None,
    }
    try:
        result["A_consent"] = probe_consent()
    except Exception:
        result["A_consent"] = {"error": traceback.format_exc()}
    try:
        result["B_stream_validation"] = probe_stream_and_validation()
    except Exception:
        result["B_stream_validation"] = {"error": traceback.format_exc()}
    try:
        result["C_frontend_static"] = probe_frontend_static()
    except Exception:
        result["C_frontend_static"] = {"error": traceback.format_exc()}

    out_path = Path(__file__).with_name("results.json")
    out_path.write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
    print("wrote", out_path)
    # Compact console summary for reproducibility logs.
    a = result.get("A_consent") or {}
    if "states" in a:
        print("A states:", list(a["states"].keys()))
        print("A attachment_paths:", a["api_surface"].get("attachment_paths"))
        print("A consent_paths:", a["api_surface"].get("consent_paths"))
    b = result.get("B_stream_validation") or {}
    print("B scenarios:", list((b.get("scenarios") or {}).keys()))
    print("B vector cases:", list((b.get("vector_errors") or {}).keys()))
    print("B cancel:", b.get("cancel_probe"))
    print("C findings:", (result.get("C_frontend_static") or {}).get("findings"))


if __name__ == "__main__":
    main()