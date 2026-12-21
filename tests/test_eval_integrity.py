"""Tests for the offline four-task evaluation integrity audit (issue #38)."""

from __future__ import annotations

import ast
import json
import sys
from pathlib import Path

import pytest

from benchmarks import eval_integrity as ei

ROOT = Path(__file__).resolve().parents[1]


def test_module_imports_only_stdlib():
    tree = ast.parse((ROOT / "benchmarks" / "eval_integrity.py").read_text("utf-8"))
    modules = set()
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            for alias in node.names:
                modules.add(alias.name.split(".")[0])
        elif isinstance(node, ast.ImportFrom):
            if node.module:
                modules.add(node.module.split(".")[0])
        elif isinstance(node, ast.Call):
            if isinstance(node.func, ast.Name) and node.func.id == "__import__":
                pytest.fail("eval_integrity must not use dynamic imports")
    assert modules
    assert modules <= set(sys.stdlib_module_names) | {"__future__"}


def test_canonical_and_near_duplicate_threshold():
    assert ei.canonical_text("请介绍一下 ＱＴｃ。") == ei.canonical_text("请介绍一下 QTc")
    assert ei.is_near_duplicate("甲的作用是什么", "甲的核心作用是什么") is True
    assert ei.is_near_duplicate("甲的作用是什么", "乙的禁忌有哪些") is False
    assert ei.is_near_duplicate("第1题怎么做", "第2题怎么做") is True
    assert ei.template_similarity("甲的作用是什么", "甲的核心作用是什么") >= 0.80
    assert ei.template_text("第12题") == "第#题"


def test_overlap_five_dimensions_intercept_synthetic_leakage():
    train_items = [
        {
            "sample_id": "TR-1",
            "question": "甲的作用是什么",
            "evidence_passages": {"srcA:1"},
            "source_families": {"srcA"},
        },
        {
            "sample_id": "TR-2",
            "question": "乙的禁忌有哪些",
            "evidence_passages": {"srcB:5"},
            "source_families": {"srcB"},
        },
    ]
    eval_items = [
        # exact duplicate question + same evidence/source
        {
            "sample_id": "NEW-1",
            "question": "甲的作用是什么",
            "evidence_passages": {"srcA:1"},
            "source_families": {"srcA"},
            "scored": True,
        },
        # near-duplicate template only
        {
            "sample_id": "NEW-2",
            "question": "甲的核心作用是什么",
            "evidence_passages": {"srcC:3"},
            "source_families": {"srcC"},
            "scored": True,
        },
        # same source family, different passage
        {
            "sample_id": "NEW-3",
            "question": "丙完全不同的问题",
            "evidence_passages": {"srcA:9"},
            "source_families": {"srcA"},
            "scored": True,
        },
        # no overlap control
        {
            "sample_id": "NEW-4",
            "question": "丁没有任何关联",
            "evidence_passages": {"srcZ:1"},
            "source_families": {"srcZ"},
            "scored": True,
        },
        # KB-retrievable but not labeled training passage; source shared
        {
            "sample_id": "NEW-5",
            "question": "戊的检查要点是什么",
            "evidence_passages": {"srcB:2"},
            "source_families": {"srcB"},
            "scored": True,
        },
        # unscored boundary record counts in text/id denominators only
        {
            "sample_id": "NEW-6",
            "question": "边界题不评分",
            "evidence_passages": set(),
            "source_families": set(),
            "scored": False,
        },
    ]
    out = ei._overlap_block(
        eval_items,
        train_items,
        kb_passages={"srcA:1", "srcB:2", "srcB:5"},
        kb_sources={"srcA", "srcB"},
    )
    assert out["records_total"] == 6
    assert out["scored_records"] == 5
    assert out["sample_id"]["denominator"] == 6
    assert out["sample_id"]["flagged"] == 0
    assert out["canonical_question"]["flagged"] == 1
    assert out["canonical_question"]["overlap_ids_sha256"] == ei._sha256_text("NEW-1")
    assert out["template_near_dup"]["threshold"] == 0.80
    assert out["template_near_dup"]["flagged"] == 1
    assert out["template_near_dup"]["overlap_ids_sha256"] == ei._sha256_text("NEW-2")

    evidence = out["evidence_passage"]
    assert evidence["denominator"] == 5
    assert evidence["flagged"] == 1
    assert evidence["unique_eval_passages"] == 5
    assert evidence["labeled_training"]["items_any_overlap"] == 1
    assert evidence["labeled_training"]["unique_overlap"] == 1
    assert evidence["kb_retrievable"]["items_any_overlap"] == 2
    assert evidence["kb_retrievable"]["unique_overlap"] == 2
    assert evidence["passage_refs_total"] == 5
    assert evidence["passage_refs_overlap"] == 1

    source = out["source_family"]
    assert source["denominator"] == 5
    assert source["flagged"] == 3
    assert source["labeled_training"]["items_any_overlap"] == 3
    assert source["labeled_training"]["overlap_source_families"] == ["srcA", "srcB"]
    assert source["kb_retrievable"]["items_any_overlap"] == 3

    # No-overlap control is never flagged by any dimension.
    control = eval_items[3]
    assert control["sample_id"] not in {"TR-1", "TR-2"}
    assert ei.canonical_text(control["question"]) not in {
        ei.canonical_text(item["question"]) for item in train_items
    }


def test_guard_refuses_historical_results_and_allows_new_namespace(tmp_path):
    with pytest.raises(ei.PathGuardError):
        ei.guard_output_path(
            tmp_path / "benchmarks" / "results" / "atlas" / "audit.json",
            root=tmp_path,
        )
    with pytest.raises(ei.PathGuardError):
        ei.guard_output_path(
            tmp_path
            / "benchmarks"
            / "results"
            / "jev-calibration-20261218"
            / "summary.json",
            root=tmp_path,
        )
    with pytest.raises(ei.PathGuardError):
        ei.guard_output_path(
            tmp_path
            / "benchmarks"
            / "results"
            / "eval-integrity-20261218"
            / "eval_manifests.json",
            root=tmp_path,
        )
    with pytest.raises(ei.PathGuardError):
        ei.guard_output_path(
            tmp_path / "benchmarks" / "results" / "audit.json", root=tmp_path
        )
    allowed_audit = ei.guard_output_path(
        tmp_path
        / "benchmarks"
        / "results"
        / "eval-integrity-20261218"
        / "audit.json",
        root=tmp_path,
    )
    allowed_report = ei.guard_output_path(
        tmp_path
        / "benchmarks"
        / "results"
        / "eval-integrity-20261218"
        / "report.md",
        root=tmp_path,
    )
    assert allowed_audit.name == "audit.json"
    assert allowed_report.name == "report.md"
    manifest = ei.guard_output_path(
        tmp_path / "benchmarks" / "manifests" / "eval_manifests.json", root=tmp_path
    )
    assert manifest.name == "eval_manifests.json"
    with pytest.raises(ei.PathGuardError):
        ei.guard_output_path(
            ROOT / "benchmarks" / "results" / "jev-calibration-20261218" / "summary.json"
        )


def test_jev_missing_raw_materials_marked_unverified():
    task = ei.build_jev_inventory(ROOT)
    assert task["status"] == "unverified_missing_raw_artifacts"
    assert task["inventory"]["evaluation"]["records"] == 74
    assert task["inventory"]["evaluation"]["is_holdout"] is False
    assert task["inventory"]["training_or_tuning"]["raw_record_digest_available"] is False
    for missing in task["inventory"]["missing_raw_materials"]:
        assert missing["present"] is False
    overlap = task["eval_sets"]["jev-calibration-20261218"]["overlap"]
    assert overlap["status"] == "unverified"
    for dim in ei.DIMENSIONS:
        block = overlap["dimensions"][dim]
        assert block["status"] == "unverified"
        assert block["denominator"] == 74
        assert block["flagged"] is None


def test_recompute_matches_committed_artifacts_and_has_no_text(tmp_path):
    out_dir = tmp_path / "eval-integrity-20261218"
    manifest_out = tmp_path / "eval_manifests.json"
    audit_path, report_path, manifest_path = ei.write_audit(
        out_dir, manifest_out, root=ROOT
    )
    committed_audit = (
        ROOT / "benchmarks" / "results" / "eval-integrity-20261218" / "audit.json"
    )
    committed_report = (
        ROOT / "benchmarks" / "results" / "eval-integrity-20261218" / "report.md"
    )
    committed_manifest = ROOT / "benchmarks" / "manifests" / "eval_manifests.json"
    assert audit_path.read_bytes() == committed_audit.read_bytes()
    assert report_path.read_bytes() == committed_report.read_bytes()
    assert manifest_path.read_bytes() == committed_manifest.read_bytes()

    audit = json.loads(audit_path.read_text("utf-8"))
    assert audit["schema"] == "eval-integrity/v1"
    assert audit["script_version"] == ei.SCRIPT_VERSION
    assert audit["script_sha256"] == ei.sha256_file(ROOT / "benchmarks" / "eval_integrity.py")
    assert audit["pre_registered_dimensions"] == list(ei.DIMENSIONS)
    report = report_path.read_text("utf-8")
    assert audit["script_version"] in report
    assert audit["script_sha256"] in report
    assert "python -m benchmarks.eval_integrity" in report
    assert "纠偏报告" in report
    assert "开发回归" in report

    manifest = json.loads(manifest_path.read_text("utf-8"))
    assert manifest["schema"] == "eval-manifests/v1"
    assert manifest["grouped_holdout"]["status"] == "pending_new_untouched_collection"
    assert manifest["grouped_holdout"]["pre_registered"] is True
    assert len(manifest["grouped_holdout"]["gates"]) == 5
    ids = {dataset["id"] for dataset in manifest["datasets"]}
    assert "jev:jev-calibration-20261218" in ids
    assert "passage:passage-heldout" in ids
    assert "lora:qa-lora-evaluation" in ids
    for dataset in manifest["datasets"]:
        if dataset["role"] == "evaluation":
            assert dataset["touched"] is True
            assert dataset["can_claim_independence"] is False
    jev_entry = next(
        d for d in manifest["datasets"] if d["id"] == "jev:jev-calibration-20261218"
    )
    assert jev_entry["verification_status"] == "unverified_missing_raw_artifacts"

    # Public artifacts contain no question, gold or answer text from public data.
    combined = "\n".join(
        [
            audit_path.read_text("utf-8"),
            report,
            manifest_path.read_text("utf-8"),
        ]
    )
    sensitive = []
    for name in (
        "atlas-cases.json",
        "atlas-holdout.json",
        "architecture-probes.json",
        "passage-heldout.json",
        "cardio-heldout.json",
    ):
        rows = json.loads((ROOT / "benchmarks" / name).read_text("utf-8"))
        for row in rows:
            sensitive.append(str(row[1]))
    knowledge = json.loads((ROOT / "data" / "knowledge.json").read_text("utf-8"))
    for article in knowledge:
        for passage in article["passages"]:
            sensitive.append(passage["summary"])
            if passage.get("excerpt"):
                sensitive.append(passage["excerpt"])
    evaluation = json.loads(
        (ROOT / "artifacts" / "qa-lora" / "evaluation.json").read_text("utf-8")
    )
    skip_status = {"insufficient", "clarify", "clinical", "urgent"}
    for row in evaluation["base"]:
        sensitive.append(row["question"])
        if row["expected"] not in skip_status:
            sensitive.append(row["expected"])
    for text in sensitive:
        text = str(text).strip()
        if len(text) >= 4 and text not in skip_status:
            assert text not in combined, f"leaked text of length {len(text)}"


def test_committed_audit_reports_expected_intersections_and_unverified():
    audit = json.loads(
        (
            ROOT
            / "benchmarks"
            / "results"
            / "eval-integrity-20261218"
            / "audit.json"
        ).read_text("utf-8")
    )
    router = audit["tasks"]["router"]
    assert router["inventory"]["training"]["labeled_questions"] == 80
    assert router["inventory"]["training"]["samples_two_budgets"] == 192
    holdout = router["eval_sets"]["atlas-holdout"]["overlap"]
    assert holdout["canonical_question"]["flagged"] == 24
    assert holdout["source_family"]["flagged"] == 24
    assert router["eval_sets"]["atlas-cases"]["overlap"]["canonical_question"]["flagged"] == 40
    assert router["eval_sets"]["architecture-probes"]["overlap"]["canonical_question"]["flagged"] == 16
    cardio = router["eval_sets"]["cardio-heldout"]["overlap"]
    assert cardio["canonical_question"]["flagged"] == 0
    assert cardio["evidence_passage"]["labeled_training"]["items_any_overlap"] == 0
    assert cardio["source_family"]["labeled_training"]["items_any_overlap"] == 0

    passage = audit["tasks"]["passage_scoring"]
    assert passage["inventory"]["training"]["labeled_questions"] == 38
    assert passage["inventory"]["training"]["labeled_pairs"] == 1938
    assert passage["inventory"]["training"]["scorer_training"]["matches_computed"] is True
    ph = passage["eval_sets"]["passage-heldout"]["overlap"]
    assert ph["canonical_question"]["flagged"] == 0
    assert ph["evidence_passage"]["labeled_training"]["items_any_overlap"] == 29
    assert ph["evidence_passage"]["labeled_training"]["unique_overlap"] == 25
    assert ph["evidence_passage"]["unique_eval_passages"] == 42
    assert ph["source_family"]["labeled_training"]["items_any_overlap"] == 36
    assert ph["evidence_passage"]["kb_retrievable"]["unique_overlap"] == 32

    lora = audit["tasks"]["lora_qa"]
    assert lora["inventory"]["training"]["labeled_rows"] == 159
    assert lora["inventory"]["training"]["matches_reported_training_examples"] is True
    lo = lora["eval_sets"]["qa-lora-evaluation"]["overlap"]
    assert lo["evidence_passage"]["flagged"] == 12
    assert lo["source_family"]["flagged"] == 12
    assert lo["expected_targets"]["answerable_records"] == 7
    assert lo["expected_targets"]["answerable_records_all_targets_in_training"] == 7
    assert lora["inventory"]["evaluation_summary"]["evidence_summary_drift"][
        "unique_unmatched_summary_texts"
    ] == 1
    assert lora["inventory"]["evaluation_summary"]["evidence_summary_drift"][
        "rows_base_with_drift"
    ] == 4

    jev = audit["tasks"]["jev_calibration"]
    assert jev["status"] == "unverified_missing_raw_artifacts"
    reasons = {item["task"]: item["reason"] for item in audit["verification"]["unverified"]}
    assert reasons["jev_calibration"] == "missing_raw_record_digest"
    assert reasons["router"] == "observations_not_committed"
    assert reasons["lora_qa"] == "external_base_weights_not_in_repo"