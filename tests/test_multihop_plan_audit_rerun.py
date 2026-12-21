"""Round 4 (#53 P2) guards for the independent 2026-12-20 audit rerun.

The first 2026-12-18 audit keeps its historical unknowns; the rerun is a new,
separately recorded result. These tests pin the §9.2 provenance fields,
recompute audit.json digests (LF blob + CRLF rendering), check the reported
counts, and make sure documentation links the rerun without rewriting the
first run.
"""

from __future__ import annotations

import hashlib
import json
import re
from datetime import datetime
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
FIRST = ROOT / "benchmarks" / "results" / "multihop-plan-39-20261218"
RERUN = ROOT / "benchmarks" / "results" / "multihop-plan-39-20261220-rerun"
FIRST_AUDIT = FIRST / "audit.json"
FIRST_REPORT = FIRST / "report.md"
AUDIT = RERUN / "audit.json"
PROVENANCE = RERUN / "provenance.json"
REPORT = RERUN / "report.md"
FREEZE = RERUN / "pip-freeze.txt"

HEX64 = re.compile(r"^[0-9a-f]{64}$")
STATEMENT = "首次历史证据缺失、部分解决；新增复测完整记录，不替代首次。"
FIRST_AUDIT_LF_BYTES = 196685
FIRST_AUDIT_LF_SHA256 = "43d046a95cf18f43abb275aaece83a00096e25205e4580626652cb2abda250a0"
RERUN_AUDIT_LF_BYTES = 196685
RERUN_AUDIT_LF_SHA256 = "b8a0ea69afd213278c0a8671e647a393fdab246d8aa14dc8ee87a670f2923092"
RERUN_AUDIT_CRLF_BYTES = 205283
RERUN_AUDIT_CRLF_SHA256 = "67a0129ba106aed369794d81af72f7f11c4b004a8a76d98e828879040aade234"


def _sha(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def _lf(data: bytes) -> bytes:
    return data.replace(b"\r\n", b"\n")


def _crlf(data: bytes) -> bytes:
    return _lf(data).replace(b"\n", b"\r\n")


@pytest.fixture(scope="module")
def provenance() -> dict:
    return json.loads(PROVENANCE.read_text(encoding="utf-8"))


@pytest.fixture(scope="module")
def audit() -> dict:
    return json.loads(AUDIT.read_text(encoding="utf-8"))


@pytest.fixture(scope="module")
def report_text() -> str:
    return REPORT.read_text(encoding="utf-8")


def test_provenance_records_execution_and_environment(provenance):
    """§9.2：execution_head、干净工作树/diffcheck、Python、命令、时间、执行人。"""
    ex = provenance["execution"]
    assert ex["execution_head"] == "9bf5f20b0fe94c17a71122612d59ad79eefd42cc"
    assert re.fullmatch(r"[0-9a-f]{40}", ex["execution_head"])
    assert ex["branch"] == "r3-fix-53"
    assert ex["worktree_clean_before"] is True
    assert ex["git_status_porcelain_before"] == []
    assert "clean" in ex["git_diff_check_before"]
    assert ex["tracked_changes_after_run"] == []
    assert ex["git_status_porcelain_after_run"] == [
        "?? benchmarks/results/multihop-plan-39-20261220-rerun/audit.json"
    ]
    assert ex["exit_code"] == 0
    assert ex["single_run"] is True and ex["retries"] == 0
    assert re.fullmatch(r"\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}\+08:00", ex["started_at"])
    assert re.fullmatch(r"\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}\+08:00", ex["finished_at"])
    started = datetime.fromisoformat(ex["started_at"])
    finished = datetime.fromisoformat(ex["finished_at"])
    assert 0 < ex["duration_seconds"] <= (finished - started).total_seconds() + 0.05
    assert ex["executor"].strip()
    # Must explicitly target the new directory; the script default is the first run.
    assert "--output benchmarks/results/multihop-plan-39-20261220-rerun/audit.json" in ex["command"]
    for option in ("--v3-suite", "--v3-manifest", "--v3-db"):
        assert option in ex["command"]
    py = provenance["python"]
    assert re.fullmatch(r"3\.\d+\.\d+", py["version"])
    assert py["version"] in py["version_full"]
    assert py["platform"].strip()
    assert py["sqlite_version"] == "3.45.3"
    deps = provenance["dependencies"]
    assert deps["lock_file"] == "pip-freeze.txt"
    assert deps["lock_file_bytes"] == 1574
    freeze_bytes = FREEZE.stat().st_size
    assert freeze_bytes == 1574, (
        "pip-freeze.txt must be the committed 1574-byte LF blob. An existing Windows "
        "worktree fast-forwarded before its eol=lf rule may still hold old CRLF bytes "
        "even when git status is clean; delete only that worktree file, then run "
        "git restore --source=HEAD --worktree -- benchmarks/results/"
        "multihop-plan-39-20261220-rerun/pip-freeze.txt. See rerun report §9.3."
    )
    assert deps["lock_file_sha256"] == _sha(_lf(FREEZE.read_bytes()))
    freeze_lines = [line for line in FREEZE.read_text(encoding="utf-8").splitlines() if line.strip()]
    assert deps["package_count"] == len(freeze_lines) == 79
    assert deps["key_versions"]["pytest"] == "9.2.0"
    req = {item["path"]: item for item in deps["requirements_files"]}
    assert set(req) == {"requirements.txt", "requirements-dsh.txt", "requirements-langfuse.txt"}
    for item in req.values():
        assert HEX64.fullmatch(item["sha256"]) and item["bytes"] > 0
    sources = provenance["source_files"]
    assert len(sources) == 12
    source_paths = {item["path"] for item in sources}
    assert {"benchmarks/multihop_plan_audit.py", "app/chain.py", "app/planning.py", "app/store.py"} <= source_paths
    for item in sources:
        assert HEX64.fullmatch(item["sha256"]) and item["bytes"] > 0


def test_provenance_records_model_config_and_schema(provenance, audit):
    """§9.2：模型=不适用、11 项配置、随机种子=不适用、语料/snapshot/schema 指纹。"""
    model = provenance["model"]
    assert model["used"] is False and model["applicable"] is False
    assert model["name"] is None and model["version"] is None
    assert model["reason"].startswith("不适用")
    assert model["network"] == audit["network"]
    cfg = provenance["config"]["answer_config"]
    assert cfg == audit["answer_config"]
    assert provenance["config"]["answer_config_count"] == len(cfg) == 11
    assert cfg == {
        "mode": "rag",
        "decision": "local",
        "semantic": False,
        "rerank": False,
        "generator": "extract",
        "reviewer": "none",
        "candidate_limit": 16,
        "limit": 4,
        "endpoint_lookup": True,
        "relation_lookup": True,
        "save_history": False,
    }
    assert "不适用" in provenance["config"]["random_seed"]
    corpus = provenance["corpus"]
    assert corpus["profile"] == "textbooks"
    assert corpus["published_sources"] == 2073
    assert corpus["published_passages"] == 2207
    assert corpus["published_entities"] == 2421
    assert corpus["snapshot_sha256"] == audit["snapshot"]["snapshot_sha256"] == (
        "4a060d2b6f7b82a2eb0a0e6f9fe01df200581ebd987d2173e1ab5087c0e05f8f"
    )
    assert corpus["local_v3_snapshot"]["snapshot_sha256"] == corpus["snapshot_sha256"]
    assert corpus["local_v3_snapshot"]["suite"]["sha256"] == "4f10f074d36b943310b4f2cb7e793d6b9d36c4822521208772848923af39ff64"
    assert corpus["local_v3_snapshot"]["manifest"]["sha256"] == "90a96171d0a6bff4df9f6a945bc61d266693a73df0561bc990b90297cdeb49b6"
    assert corpus["local_v3_source_db"]["sha256"] == "ff172f7cdf8d7fbbd63568c16578af8d4175e0e0792207556e72f8fe61b8c8cd"
    schema = corpus["schema"]
    assert schema["sqlite_version"] == provenance["python"]["sqlite_version"]
    assert schema["user_version"] == 0
    for key in ("v3_snapshot", "textbook_seed"):
        entry = schema[key]
        assert HEX64.fullmatch(entry["application_schema_sha256"])
        assert HEX64.fullmatch(entry["full_schema_sha256"])
        assert entry["application_object_count"] > 0
    assert schema["v3_snapshot"]["application_schema_sha256"] == (
        "a2269ff48cc0226fae58e47c37361708abeed12f05611b2304c88b7d507b1859"
    )
    assert schema["textbook_seed"]["application_schema_sha256"] == (
        "3e7c5eeb78be39e16d3c13a3e4a318619ef38212ed869be735b0bf69cae20f50"
    )
    assert schema["v3_snapshot"]["application_object_count"] == 15
    assert schema["textbook_seed"]["application_object_count"] == 18
    assert schema["identical"] is False


def test_audit_json_digests_match_provenance_and_report(provenance, report_text):
    """复测 audit.json 的 LF blob 与 CRLF 换算摘要须与 provenance/report 一致。"""
    raw = AUDIT.read_bytes()
    lf = _lf(raw)
    crlf = _crlf(raw)
    assert raw in (lf, crlf), "工作树 audit.json 必须是规范的 LF 或 CRLF 字节"
    art = provenance["artifacts"]["audit.json"]
    assert art["blob_bytes"] == len(lf) == RERUN_AUDIT_LF_BYTES
    assert art["blob_sha256"] == _sha(lf) == RERUN_AUDIT_LF_SHA256
    assert art["crlf_bytes"] == len(crlf) == RERUN_AUDIT_CRLF_BYTES
    assert art["crlf_sha256"] == _sha(crlf) == RERUN_AUDIT_CRLF_SHA256
    # The recorded run used a CRLF worktree on Windows; LF→CRLF conversion equals it.
    assert art["worktree_line_endings"] == "crlf"
    assert art["worktree_bytes"] == art["crlf_bytes"]
    assert art["worktree_sha256"] == art["crlf_sha256"]
    assert lf.replace(b"\n", b"\r\n") == crlf
    assert len(crlf) - len(lf) == lf.count(b"\n") == 8598
    from benchmarks import verify_audit_artifact_checksums as check

    claimed = check.claimed_checksums(report_text)
    assert set(claimed) == {"blob", "crlf"}
    assert claimed["blob"]["bytes"] == art["blob_bytes"]
    assert claimed["blob"]["sha256"] == art["blob_sha256"]
    assert claimed["crlf"]["bytes"] == art["crlf_bytes"]
    assert claimed["crlf"]["sha256"] == art["crlf_sha256"]
    # Non-audit artifacts use the committed LF blob convention.
    freeze_lf = _lf(FREEZE.read_bytes())
    assert provenance["artifacts"]["pip-freeze.txt"]["sha256"] == _sha(freeze_lf)
    assert provenance["artifacts"]["pip-freeze.txt"]["bytes"] == len(freeze_lf) == 1574
    report_lf = _lf(REPORT.read_bytes())
    assert provenance["artifacts"]["report.md"]["sha256"] == _sha(report_lf)
    assert provenance["artifacts"]["report.md"]["bytes"] == len(report_lf)


def test_audit_result_counts_match_provenance_and_report(audit, provenance, report_text):
    """97/97 执行；计数可由 audit.json 逐题重算，并与 provenance 一致。"""
    suites = audit["public_frozen_suites"] + [audit["local_v3_chain"]]
    prov_suites = provenance["results"]["suites"]
    assert len(suites) == len(prov_suites) == 3
    for suite, recorded in zip(suites, prov_suites):
        rows = suite["rows"]
        assert suite["total"] == len(rows) == recorded["total"]
        assert suite["expected_steps_match_new"] == sum(
            1 for row in rows if row["expected_matches_new"]
        ) == recorded["expected_steps_match_new"]
        assert suite["plan_semantic_changes"] == sum(
            1 for row in rows if row["plan_semantics_changed"]
        ) == recorded["plan_semantic_changes"]
        assert suite["plan_span_changes"] == sum(
            1 for row in rows if row["plan_spans_changed"]
        ) == recorded["plan_span_changes"]
        assert suite["retrieval_changes"] == sum(
            1 for row in rows if row["retrieval_changed"]
        ) == recorded["retrieval_changes"]
        assert recorded["answered_old"] == sum(1 for row in rows if row["old_status"] == "answered")
        assert recorded["answered_new"] == sum(1 for row in rows if row["new_status"] == "answered")
        assert recorded["citation_count_old"] == sum(len(row["old_citations"]) for row in rows)
        assert recorded["citation_count_new"] == sum(len(row["new_citations"]) for row in rows)
        assert recorded["old_status_counts"] == {
            "answered": recorded["answered_old"],
            "insufficient": recorded["total"] - recorded["answered_old"],
        }
        assert recorded["new_status_counts"] == {
            "answered": recorded["answered_new"],
            "insufficient": recorded["total"] - recorded["answered_new"],
        }
    results = provenance["results"]
    assert results["denominator"] == results["executed"] == 97
    assert results["skipped"] == 0 and results["missing"] == 0
    assert sum(suite["total"] for suite in suites) == 97
    totals = results["totals"]
    assert totals == {
        "total": 97,
        "expected_steps_match_new": 97,
        "plan_semantic_changes": 0,
        "plan_span_changes": 34,
        "retrieval_changes": 0,
        "answered_old": 14,
        "answered_new": 14,
        "citation_count_old": 44,
        "citation_count_new": 44,
        "insufficient_old": 83,
        "insufficient_new": 83,
    }
    assert [s["plan_span_changes"] for s in prov_suites] == [16, 18, 0]
    assert [s["expected_steps_match_new"] for s in prov_suites] == [36, 36, 25]
    # Report table states the same totals.
    assert "| **合计** | **97** | **97 / 97** | **0** | **34** | **0** |" in report_text
    assert "196,685" in report_text and "205,283" in report_text


def test_first_run_is_preserved_and_unknowns_are_not_backfilled(provenance, report_text):
    """首次 audit.json 未改；首次 §9.2「未知/未记录」保持；复测明确不替代首次。"""
    raw = FIRST_AUDIT.read_bytes()
    lf = _lf(raw)
    assert len(lf) == FIRST_AUDIT_LF_BYTES
    assert _sha(lf) == FIRST_AUDIT_LF_SHA256
    he = provenance["historical_evidence"]
    assert he["first_run_audit_json_unchanged"] is True
    assert he["first_run_audit_json_blob_bytes"] == len(lf)
    assert he["first_run_audit_json_blob_sha256"] == _sha(lf)
    assert he["statement"] == STATEMENT
    assert len(he["first_run_unresolved_fields"]) >= 7
    first_text = FIRST_REPORT.read_text(encoding="utf-8")
    for marker in (
        "**生成审计时所处的精确提交：未知/未记录**",
        "| 工作树是否干净 | **未知/未记录**",
        "| Python 版本 | **精确版本：未知/未记录**",
        "| 依赖版本 | **未知/未记录**",
        "| 执行时间 | **未知/未记录**",
        "| 执行人 | **未知/未记录**",
    ):
        assert marker in first_text, f"first report lost historical marker: {marker}"
    # The first report only gains a link/note; the rerun never replaces it.
    assert "../multihop-plan-39-20261220-rerun/report.md" in first_text
    assert STATEMENT in first_text
    assert "../multihop-plan-39-20261218/report.md" in report_text
    assert STATEMENT in report_text
    assert "不覆盖、不替代" in report_text or "不替代首次" in report_text
    comparison = provenance["results"]["first_run_comparison"]
    assert comparison["parsed_json_equal"] is False
    assert comparison["equal_after_stripping_citation_ids"] is True
    assert comparison["rows_differing_only_in_citation_ids"] == 12
    assert comparison["rows_with_other_changes"] == 0
    assert comparison["rows_differing_only_in_citation_ids_by_suite"] == {
        "independent-20261216 (v1)": ["N16", "N17", "N23", "N24"],
        "independent-v2-20261216": ["V01", "V02", "V04", "V12", "V17", "V21", "V23", "V36"],
    }


def test_v3_question_text_is_not_committed(audit):
    v3 = audit["local_v3_chain"]
    assert v3["questions_included"] is False
    assert v3["total"] == len(v3["rows"]) == 25
    assert all("question" not in row for row in v3["rows"])
    for suite in audit["public_frozen_suites"]:
        assert suite["questions_included"] is True
        assert suite["total"] == len(suite["rows"]) == 36
        assert all(row.get("question") for row in suite["rows"])


def test_report_links_resolve_and_docs_point_to_rerun(report_text):
    """README / benchmarks README / HANDOFF / 首次报告 均链接到本轮复测。"""
    targets = []
    for target in re.findall(r"\[[^\]]+\]\(([^)]+)\)", report_text):
        target = target.split("#", 1)[0].strip()
        if not target or target.startswith(("http://", "https://", "mailto:")):
            continue
        targets.append(target)
        assert (REPORT.parent / target).exists(), f"broken relative link in rerun report: {target}"
    for expected in (
        "audit.json",
        "provenance.json",
        "pip-freeze.txt",
        "../multihop-plan-39-20261218/report.md",
        "../../../tests/test_multihop_plan_audit_rerun.py",
    ):
        assert expected in targets, f"rerun report is missing link: {expected}"
    assert "benchmarks/results/multihop-plan-39-20261220-rerun/report.md" in (ROOT / "README.md").read_text(encoding="utf-8")
    assert "results/multihop-plan-39-20261220-rerun/report.md" in (ROOT / "benchmarks" / "README.md").read_text(encoding="utf-8")
    assert "../benchmarks/results/multihop-plan-39-20261220-rerun/report.md" in (ROOT / "docs" / "HANDOFF.md").read_text(encoding="utf-8")
    assert "../multihop-plan-39-20261220-rerun/report.md" in FIRST_REPORT.read_text(encoding="utf-8")
