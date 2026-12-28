"""Task-sheet acceptance via the public API, with an optional real Neo4j server."""

import json
import os
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient

from app import auth
from app.main import app
from benchmarks import acceptance, eval_auth


@pytest.fixture(scope="module")
def reader(tmp_path_factory):
    with pytest.MonkeyPatch.context() as env:
        env.setenv("ECG_DB", str(tmp_path_factory.mktemp("modules") / "test.db"))
        env.setenv("ECG_GRAPH_SCOPE", "modules-" + uuid4().hex)
        env.setenv("ECG_SEED_PROFILE", "full")
        env.delenv("ECG_MODEL_DIR", raising=False)
        if os.getenv("ECG_TEST_BOLT"):
            env.setenv("NEO4J_URI", os.environ["ECG_TEST_BOLT"])
        else:
            env.delenv("NEO4J_URI", raising=False)
        env.setenv("HEARTQA_EVAL_ADMIN_USER", "eval-admin")
        env.setenv("HEARTQA_EVAL_ADMIN_PASSWORD", "eval-admin-password")
        with TestClient(app) as client:
            eval_auth.ensure_disposable_admin(client)
            yield client


def test_all_suites_with_visible_text_and_direct_evidence(reader):
    for options in ({}, {"audit": True}, {"modules": True}, {"challenge": True}):
        arms = acceptance.evaluate(reader, bool(os.getenv("ECG_TEST_BOLT")), **options)
        for name, arm in arms.items():
            failures = [case for case in arm["cases"] if not case["ok"]]
            assert not failures, (name, failures)
            assert not arm["summary"]["unscored_gaps"]


def test_visible_terms_and_default_explanations(reader):
    for entry in reader.get("/api/wiki").json():
        key = entry["id"]
        names = reader.get("/api/wiki", params={"q": key.lower()}).json()
        assert key in {n["id"] for n in names}
        wiki = reader.get("/api/wiki/" + key).json()
        assert wiki["sections"]
        if os.getenv("ECG_TEST_BOLT"):
            graph = reader.get("/api/graph/" + key).json()
            assert graph["versions"] == wiki["versions"]
            assert {e["support"] for e in graph["edges"]} == {
                rel["citation"] for rel in wiki["relations"]
            }
        for mode in ("rag", "sag") if os.getenv("ECG_TEST_BOLT") else ("rag",):
            result = reader.post(
                "/api/qa",
                json={
                    "question": entry["name"] + "是什么意思？",
                    "mode": mode,
                    "context_entity": key,
                },
            ).json()
            assert result["status"] == "answered", (entry, mode, result)
            assert result["claims"][0]["citations"][0] in {
                s["citation"] for s in wiki["sections"]
            }
    for word in ("qrs 波群", "ＱＲＳ", "QRS complex"):
        assert reader.get("/api/wiki/" + word).json()["id"] == "QRS"


@pytest.mark.parametrize("bad", [True, False, "0", None, 1e90])
def test_wave_rejects_coercion_and_float32_overflow(reader, bad):
    wave = reader.get("/api/samples/ptbxl-00009").json()["wave"]
    wave["values"][1][4] = bad
    res = reader.post("/api/ecg/analyze", json=wave)
    assert res.status_code == 422
    assert "第 2 导联的第 5 个采样点" in res.json()["detail"]
    assert len(res.content) < 500


def test_all_bundled_waves_and_invalid_shapes(reader):
    samples = reader.get("/api/samples").json()
    assert len(samples) == 3
    for sample in samples:
        data = reader.get("/api/samples/" + sample["id"]).json()
        wave = data["wave"]
        assert reader.post("/api/ecg/analyze", json=wave).json() == data["inference"]
        for label in data["inference"]["candidates"]:
            assert reader.get(label["wiki_url"]).json()["id"] == label["entity"]
    for change in [
        {"unit": "V"},
        {"sampling_hz": 500},
        {"leads": wave["leads"][::-1]},
        {"values": wave["values"][:-1]},
    ]:
        assert (
            reader.post("/api/ecg/analyze", json={**wave, **change}).status_code == 422
        )
    wave["values"][0][0] = float("nan")
    response = reader.post(
        "/api/ecg/analyze",
        content=json.dumps(wave),
        headers={"Content-Type": "application/json"},
    )
    assert response.status_code == 422 and len(response.content) < 500


def test_archived_history_and_privileges(reader):
    source = "/api/admin/sources?withdrawn=true"
    assert reader.get(source).status_code == 401
    code = uuid4().hex
    auth.set_admin("maintainer", code)
    token = reader.post(
        "/api/auth/login", json={"username": "maintainer", "password": code}
    ).json()["access_token"]
    headers = {"Authorization": "Bearer " + token}
    assert reader.get(source, headers=headers).json() == []
    published = reader.get("/api/wiki/ECG").json()["citations"][0]
    original = reader.get(
        "/api/revisions/" + published["revision"], headers=headers
    ).json()
    article = original["article"]
    article["source"] = "archivecheck"

    def publish():
        rid = reader.post(
            "/api/revisions", headers=headers, json={"article": article}
        ).json()["revision"]
        path = "/api/revisions/" + rid
        assert reader.post(path + "/publish").status_code == 401
        assert (
            reader.post(
                path + "/review",
                headers=headers,
                json={"decision": "approved", "note": "验收"},
            ).status_code
            == 200
        )
        assert reader.post(path + "/publish", headers=headers).status_code == 200
        return path

    first = publish()
    assert reader.post(first + "/withdraw", headers=headers).status_code == 200
    archived = reader.get(source, headers=headers).json()
    assert len(archived) == 1 and archived[0]["source"] == "archivecheck"
    second = publish()
    assert reader.get(source, headers=headers).json() == []
    assert reader.post(second + "/withdraw", headers=headers).status_code == 200
    assert [e["version"] for e in reader.get(source, headers=headers).json()] == [2]
    assert (
        len(reader.get("/api/sources/archivecheck/history", headers=headers).json())
        == 2
    )
