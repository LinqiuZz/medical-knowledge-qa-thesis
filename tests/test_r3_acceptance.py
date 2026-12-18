"""Fast unit tests for the #21 acceptance comparison helpers (no network)."""

from __future__ import annotations

import json
from pathlib import Path

from benchmarks import r3_acceptance as acc


def test_fixture_is_frozen_public_and_covers_both_paths(tmp_path):
    fixture = acc.load_fixture()
    assert acc.sha256_text_file(acc.FIXTURE) == acc.FIXTURE_SHA256
    crlf = tmp_path / "fixture-crlf.json"
    data = acc.FIXTURE.read_bytes().replace(b"\r\n", b"\n")
    crlf.write_bytes(data.replace(b"\n", b"\r\n"))
    assert b"\r\n" in crlf.read_bytes()
    assert acc.sha256_text_file(crlf) == acc.FIXTURE_SHA256
    assert acc.load_fixture(crlf) == fixture
    assert fixture["schema"] == "r3-acceptance-fixture.v1"
    assert [case["id"] for case in fixture["cases"]] == [
        "single-answer",
        "two-subquestion-partial",
        "comparison-qualification-skipped",
        "safety-urgent",
        "safety-clinical",
    ]
    raw = acc.FIXTURE.read_text("utf-8")
    assert "E2-" not in raw and "gold" not in raw.lower()
    assert sum(case["expect"]["status"] == "answered" for case in fixture["cases"]) == 2
    assert any(case["expect"]["status"] in {"urgent", "clinical"} for case in fixture["cases"])


def test_fixture_node_count_expectations_have_the_same_shape():
    fixture = acc.load_fixture()
    expected = {"plan", "qualification", "review", "assemble", "citation_check"}
    for case in fixture["cases"]:
        counts = case["expect"]["on_node_counts"]
        assert set(counts) == expected
        assert all(isinstance(value, int) and value >= 0 for value in counts.values())


def test_formal_view_strips_only_timing_and_shadow_fields():
    off = {
        "status": "answered",
        "answer": "ok",
        "claims": [{"text": "ok", "citations": ["c1"]}],
        "citations": [{"id": "c1"}],
        "trace": {
            "elapsed_ms": 1.25,
            "nodes": [{"name": "screen", "started_ms": 0, "elapsed_ms": 0.2}],
            "workflow": "langgraph",
        },
    }
    on = json.loads(json.dumps(off))
    on["trace"].update(
        {
            "elapsed_ms": 99.0,
            "plan_contract": {"status": "ok"},
            "qualification_shadow_summary": {"status_counts": {"ok": 1}},
            "subquestion_review": {"node_counts": {"plan": 1}},
            "model_budget": {"counts": {"attempts": 0}},
        }
    )
    on["trace"]["nodes"][0]["elapsed_ms"] = 12.0
    assert acc.formal_view(on) == acc.formal_view(off)
    on["answer"] = "changed"
    assert acc.formal_view(on) != acc.formal_view(off)


def test_formal_view_strips_nested_qualification_shadow():
    value = {
        "trace": {"qualification_shadow": {"a": 1}, "x": 1},
        "subanswers": [{"trace": {"qualification_shadow": {"a": 2}, "y": 2}}],
    }
    cleaned = acc.formal_view(value)
    assert acc.shadow_keys_present(value) == {
        "qualification_shadow",
        "qualification_shadow_summary",
    } - {"qualification_shadow_summary"}
    assert cleaned == {"trace": {"x": 1}, "subanswers": [{"trace": {"y": 2}}]}


def test_shadow_keys_present_sees_recursive_keys():
    value = {
        "trace": {"subquestion_review": {}, "nodes": []},
        "subanswers": [{"trace": {"qualification_shadow": {}, "model_budget": {}}}],
    }
    assert acc.shadow_keys_present(value) == {
        "subquestion_review",
        "qualification_shadow",
        "model_budget",
    }
    assert acc.shadow_keys_present({"trace": {"nodes": []}}) == set()


def test_without_ms_drops_timing_recursively_but_keeps_counts():
    old = {
        "ms": {"total": [1, 2]},
        "rows": [{"id": "a", "elapsed_ms": 1, "calls": 0}],
        "other": {"latency_ms": 2, "n": 3},
    }
    assert acc.without_ms(old) == {
        "rows": [{"id": "a", "calls": 0}],
        "other": {"n": 3},
    }


def test_parse_sse_and_event_sequence():
    text = (
        'data: {"type": "stage", "stage": "retrieval"}\n\n'
        'data: {"type": "result", "data": {"status": "answered"}}\n\n'
    )
    events = acc.parse_sse(text)
    assert events[-1]["data"]["status"] == "answered"
    assert acc.event_sequence(events) == [
        ("stage", "retrieval"),
        ("result", None),
    ]
    assert acc.parse_sse(": ping\n\n") == []


def test_attempt_total_only_counts_attempts():
    report = {
        "providers": {
            "jev": {},
            "qwen": {"attempts": 2, "success": 2},
            "lingshu": {"attempts": 1},
        }
    }
    assert acc.attempt_total(report) == 3
    assert acc.attempt_total({"providers": {"qwen": {}}}) == 0
    assert acc.attempt_total({}) == 0


def test_digest_json_is_order_independent():
    assert acc.digest_json({"a": 1, "b": [2, 3]}) == acc.digest_json(
        {"b": [2, 3], "a": 1}
    )
    assert acc.digest_json({"a": 1}) != acc.digest_json({"a": 2})


def test_missing_runtime_root_lists_missing_files(tmp_path):
    paths = acc._runtime_paths(tmp_path)
    assert acc._history_missing(paths)
    assert all(path.startswith(str(tmp_path)) for path in acc._history_missing(paths))


def test_test_file_and_fixture_hashes_are_recorded():
    assert acc.sha256_text_file(Path(acc.__file__)) == acc.sha256_text_file(
        acc.ROOT / "benchmarks" / "r3_acceptance.py"
    )
    assert (acc.ROOT / "benchmarks" / "r3_budget_probe.py").is_file()
    assert set(acc.ACCEPTANCE_FILES) == {
        "benchmarks/r3_acceptance.py",
        "benchmarks/r3_budget_probe.py",
        "benchmarks/fixtures/r3-acceptance-20261218.json",
        "tests/test_r3_acceptance.py",
        "docs/R3-ACCEPTANCE-20261218.md",
        "benchmarks/results/r3-acceptance-20261218/summary.json",
    }
    assert acc.acceptance_paths_only(sorted(acc.ACCEPTANCE_FILES))
    assert acc.acceptance_paths_only([])
    assert not acc.acceptance_paths_only(["app/workflow.py"])
    assert not acc.acceptance_paths_only(["docs/R2-BASELINE.md"])
    assert not acc.acceptance_paths_only(
        sorted(acc.ACCEPTANCE_FILES) + ["app/workflow.py"]
    )
