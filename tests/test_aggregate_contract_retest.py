"""Tests for the #26 offline paired aggregate-contract retest entry."""

from __future__ import annotations

import os

import pytest
from fastapi.testclient import TestClient

from benchmarks import aggregate_contract_retest as retest, eval_auth


@pytest.fixture
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("ECG_SEED_PROFILE", "full")
    monkeypatch.setenv("ECG_DB", str(tmp_path / "qa.sqlite3"))
    monkeypatch.setenv("ECG_DSH_TIMEOUT", "10")
    monkeypatch.delenv("NEO4J_URI", raising=False)
    monkeypatch.setenv("HEARTQA_EVAL_ADMIN_USER", "eval-admin")
    monkeypatch.setenv("HEARTQA_EVAL_ADMIN_PASSWORD", "eval-admin-password")
    from app.main import app

    with TestClient(app) as c:
        eval_auth.ensure_disposable_admin(c)
        yield c


def test_legacy_scorer_is_the_frozen_80c3faf_blob():
    assert retest.LEGACY_SOURCE.is_file()
    assert retest.sha256_lf(retest.LEGACY_SOURCE) == retest.LEGACY_SHA256
    legacy = retest.load_legacy_scorer()
    assert callable(legacy.check)
    assert legacy.DIGEST == "8f4e946447fba94ed69c2db405d1d5a205afd850505ccaabc614df69c4332fb4"


def test_isolated_offline_env_hides_credentials_and_restores_them(tmp_path, monkeypatch):
    monkeypatch.setenv("JEV_API_KEY", "not-a-real-key")
    monkeypatch.setenv("NEO4J_URI", "bolt://example.invalid:7687")
    monkeypatch.delenv("ECG_DB", raising=False)
    with retest.isolated_offline_env(tmp_path / "qa.sqlite3"):
        assert "JEV_API_KEY" not in os.environ
        assert "NEO4J_URI" not in os.environ
        assert os.environ["ECG_SEED_PROFILE"] == "full"
        assert os.environ["ECG_DB"].endswith("qa.sqlite3")
    assert os.environ["JEV_API_KEY"] == "not-a-real-key"
    assert os.environ["NEO4J_URI"] == "bolt://example.invalid:7687"
    assert "ECG_DB" not in os.environ


def test_paired_acceptance_validates_same_real_responses_with_both_scorers(client):
    result = retest.run_paired_acceptance(client)
    counts = result["counts"]
    assert result["verification"] == {"result": "PASS", "failures": []}
    assert result["verification"]["failures"] == []
    assert counts["samples"] == 43
    assert counts["original"] == 12
    assert counts["mutations"] == 31
    assert counts["paired_scorer_runs"] == 86
    # Every original real response passes the shared aggregate contract and
    # the candidate keeps the baseline ok count without raising.
    assert counts["originals_contract_ok"] == counts["original"]
    assert counts["originals_candidate_raised"] == 0
    assert counts["originals_candidate_ok"] == counts["originals_baseline_ok"]
    # The old rubric accepted or crashed on many mutated copies; the candidate
    # contract must reject all of them without raising.
    assert counts["mutations_baseline_ok"] > 0
    assert counts["mutations_baseline_raised"] > 0
    assert counts["mutations_candidate_ok"] == 0
    assert counts["mutations_candidate_raised"] == 0
    assert counts["candidate_raised"] == 0

    by_name = {item["name"]: item for item in result["items"]}
    assert "answer" in by_name["S4_append_conclusion"]["candidate"]["contract_failed_fields"]
    assert "claims" in by_name["S4_clear_top_claims"]["candidate"]["contract_failed_fields"]
    assert "claims" in by_name["HM1_clear_top_claims"]["candidate"]["contract_failed_fields"]
    assert "answer" in by_name["HM1_append_conclusion"]["candidate"]["contract_failed_fields"]
    # review:null and other scoring-field failures keep contract_ok=True and
    # are reported through scoring_failed_fields instead of raising.
    null_none = by_name["S4_review_null_none"]
    assert null_none["candidate"]["contract_ok"] is True
    assert "subanswers[0].trace.review" in null_none["candidate"]["scoring_failed_fields"]
    assert null_none["baseline"]["raised"].startswith("AttributeError")
    null_dsh = by_name["S4_review_null_dsh"]
    assert null_dsh["reviewer"] == "dsh"
    assert "subanswers[0].trace.review" in null_dsh["candidate"]["scoring_failed_fields"]
    assert result["controls"][0]["response_contract_ok"] is True
    assert result["controls"][0]["baseline"]["ok"] is True
    assert result["controls"][0]["candidate"]["ok"] is True


def test_default_output_dir_is_separate_from_frozen_archive():
    default_dir = retest._default_output_dir().resolve()
    assert default_dir != retest.RESULTS_DIR.resolve()
    assert default_dir.parent == retest.RESULTS_DIR.parent


def test_main_refuses_to_overwrite_existing_archive(tmp_path):
    (tmp_path / "retest.json").write_text("{}\n", encoding="utf-8")
    with pytest.raises(SystemExit, match="refusing to overwrite"):
        retest.main(["--output", str(tmp_path)])
    assert (tmp_path / "retest.json").read_text(encoding="utf-8") == "{}\n"


def test_default_executor_is_not_hardcoded_and_honors_env(monkeypatch):
    monkeypatch.delenv("ECG_RETEST_EXECUTOR", raising=False)
    monkeypatch.delenv("GITHUB_ACTOR", raising=False)
    assert "fix-48" not in retest._default_executor()
    monkeypatch.setenv("ECG_RETEST_EXECUTOR", "qa-reviewer")
    assert retest._default_executor() == "qa-reviewer"
    prov = retest.collect_provenance("python -m benchmarks.aggregate_contract_retest", executor="cli-user")
    assert prov["executor"] == "cli-user"
