import asyncio
import json
import sqlite3
from contextvars import ContextVar
from types import SimpleNamespace

import httpx
import pytest

from app.api import questions
from app.graph import GraphUnavailable
from app.models import Question


def response(monkeypatch, events):
    monkeypatch.setattr(questions, "_events", events)
    request = SimpleNamespace(headers={}, app=SimpleNamespace(state=SimpleNamespace(graph=None)))
    return questions.stream(Question(question="P波是什么"), request, None)


@pytest.mark.parametrize("fault", [GraphUnavailable, sqlite3.Error, httpx.HTTPError])
def test_stream_error_frame(monkeypatch, fault):
    def events(*args):
        yield {"type": "stage"}
        raise fault("private")

    async def run():
        return [json.loads(line[6:]) async for line in response(monkeypatch, events).body_iterator]

    stage, error = asyncio.run(run())
    assert stage["type"] == "stage" and error["type"] == "error"
    assert error["status"] == 500 and "private" not in str(error)


def test_close_enters_original_context(monkeypatch):
    closed = []
    marker = ContextVar("marker")

    def events(*args):
        token = marker.set(1)
        try:
            yield {"type": "stage"}
            assert False, "disconnected consumer must not advance generation"
        finally:
            marker.reset(token)
            closed.append(True)

    async def run():
        iterator = response(monkeypatch, events).body_iterator
        await anext(iterator)
        await iterator.aclose()

    asyncio.run(run())
    assert closed == [True]


def test_disconnect_while_sending_body(monkeypatch):
    closed = []

    def events(*args):
        try:
            yield {"type": "stage"}
        finally:
            closed.append(True)

    async def disconnect(message):
        if message["type"] == "http.response.body":
            raise OSError("disconnect")

    with pytest.raises(OSError):
        asyncio.run(response(monkeypatch, events).stream_response(disconnect))
    assert closed == [True]
