"""Verification suite for Issue #38 (evaluation integrity, gold isolation, overlap auditing).

Covers all 4 Issue #38 verification criteria:
1. Mutating ONLY gold status, targets, direct_options, and gold unit splits leaves
   planning input digest, model request payload, and candidate ordering invariant,
   while scoring results change with the mutated gold.
2. Synthetic exact-duplicate, near-duplicate template, same-source different-passage,
   and zero-overlap control cases are audited along all 5 pre-registered dimensions
   with exact denominators and KB-vs-training separation.
3. Reproducibility & unverified-artifact reporting against committed
   benchmarks/results/eval-integrity-20261218/audit.json and manifests.
4. Full synthetic end-to-end pipeline where gold-free execution completes without
   reading gold, isolated scoring runs separately, and error-only subsets cannot
   estimate full-dataset net gain.
"""

from __future__ import annotations

import json
from copy import deepcopy
from pathlib import Path

import pytest

from benchmarks import eval_integrity as ei
from benchmarks import jev_calibration as cal
from benchmarks import jev_calibration_e2 as e2

ROOT = Path(__file__).resolve().parents[1]


def _synthetic_runtime_and_gold():
    """Build two synthetic runtime rows (1-unit + 2-unit reference) with separate gold."""

    q1 = "甲的功能是什么"
    row1 = {
        "id": "SYN-01",
        "question": q1,
        "local": [
            {
                "text": q1,
                "text_hash": e2.digest(q1),
                "mentions": [[0, 1, "E_A", "context"]],
                "targets": [],
                "ambiguous": False,
                "antecedent": None,
            }
        ],
        "arms": {
            "A": {
                "units": [
                    {
                        "planned": ["E_A"],
                        "antecedent": None,
                        "candidate": ["docA:2", "docA:1", "docB:1"],
                        "eligible": ["docA:1"],
                        "direct": ["docA:1"],
                    }
                ]
            },
            "B": {"units": [{"targets": ["E_A"], "antecedent": None}]},
        },
        "planning": {
            "status": "accepted",
            "proposal": {
                "units": [
                    {
                        "index": 0,
                        "roles": [{"index": 0, "role": "target", "confidence": 0.68}],
                        "disposition": "resolve",
                        "confidence": 0.72,
                        "antecedent": None,
                        "antecedent_confidence": None,
                    }
                ]
            },
        },
    }
    gold1 = {
        "id": "SYN-01",
        "group": "background",
        "status": "answered",
        "units": [
            {
                "text": q1,
                "mentions": [
                    {"start": 0, "end": 1, "surface": "甲", "entity": "E_A", "role": "target"}
                ],
                "antecedent": None,
                "targets": ["E_A"],
                "direct_options": [["docA:1"]],
            }
        ],
    }

    u2_a, u2_b = "乙的定义是什么", "前者的禁忌有哪些"
    row2 = {
        "id": "SYN-02",
        "question": f"{u2_a}？{u2_b}？",
        "local": [
            {
                "text": u2_a,
                "text_hash": e2.digest(u2_a),
                "mentions": [[0, 1, "E_B", "target"]],
                "targets": ["E_B"],
                "ambiguous": False,
                "antecedent": None,
            },
            {
                "text": u2_b,
                "text_hash": e2.digest(u2_b),
                "mentions": [[0, 2, "E_B", "context"]],
                "targets": [],
                "ambiguous": False,
                "antecedent": None,
            },
        ],
        "arms": {
            "A": {
                "units": [
                    {
                        "planned": ["E_B"],
                        "antecedent": None,
                        "candidate": ["docC:3", "docC:1"],
                        "eligible": ["docC:1"],
                        "direct": ["docC:1"],
                    },
                    {
                        "planned": [],
                        "antecedent": None,
                        "candidate": ["docD:2", "docD:1"],
                        "eligible": ["docD:2"],
                        "direct": ["docD:2"],
                    },
                ]
            },
            "B": {
                "units": [
                    {"targets": ["E_B"], "antecedent": None},
                    {"targets": ["E_B"], "antecedent": 0},
                ]
            },
        },
        "planning": {
            "status": "fallback",
            "proposal": {
                "units": [
                    {
                        "index": 0,
                        "roles": [{"index": 0, "role": "target", "confidence": 0.92}],
                        "disposition": "resolve",
                        "confidence": 0.91,
                        "antecedent": None,
                        "antecedent_confidence": None,
                    },
                    {
                        "index": 1,
                        "roles": [{"index": 0, "role": "context", "confidence": 0.70}],
                        "disposition": "resolve",
                        "confidence": 0.75,
                        "antecedent": 0,
                        "antecedent_confidence": 0.62,
                    },
                ]
            },
        },
    }
    gold2 = {
        "id": "SYN-02",
        "group": "reference",
        "status": "answered",
        "units": [
            {
                "text": u2_a,
                "mentions": [
                    {"start": 0, "end": 1, "surface": "乙", "entity": "E_B", "role": "target"}
                ],
                "antecedent": None,
                "targets": ["E_B"],
                "direct_options": [["docC:1"]],
            },
            {
                "text": u2_b,
                "mentions": [
                    {"start": 0, "end": 2, "surface": "前者", "entity": "E_B", "role": "context"}
                ],
                "antecedent": 0,
                "targets": ["E_B"],
                "direct_options": [["docD:2"]],
            },
        ],
    }
    return [row1, row2], [gold1, gold2]


def test_gold_mutation_invariance_planning_request_and_candidates():
    """Mutating ONLY gold status, targets, direct_options, and gold unit splits
    must leave planning input digest, model request, and candidate ordering
    100% unchanged, while scoring reflects the mutated gold.
    """

    rows, golds_original = _synthetic_runtime_and_gold()
    candidate = cal.candidate_policy(role=0.50, clarify=0.50, antecedent=0.30, per_unit_fallback=True)

    # Mutate ONLY gold: status, targets, direct_options, AND gold unit segmentation!
    golds_mutated = deepcopy(golds_original)
    # 1) Change status + targets + empty direct_options on SYN-01
    golds_mutated[0]["status"] = "clarify"
    golds_mutated[0]["units"][0]["targets"] = ["E_WRONG"]
    golds_mutated[0]["units"][0]["direct_options"] = []
    # 2) Change gold unit segmentation (split 2 gold units into 3) + mutate direct_options on SYN-02
    golds_mutated[1]["units"][0]["direct_options"] = []
    golds_mutated[1]["units"].append(
        {
            "text": "额外拆出的第三个标注子问",
            "mentions": [],
            "antecedent": None,
            "targets": ["E_EXTRA"],
            "direct_options": [["docZ:9"]],
        }
    )

    catalogue = {
        "E_A": {"name": "甲", "kind": "术语", "aliases": ["甲"]},
        "E_B": {"name": "乙", "kind": "术语", "aliases": ["乙"]},
    }
    samples_orig = e2.build_samples(rows, golds_original, runtime_catalogue=catalogue)
    samples_mut = e2.build_samples(rows, golds_mutated, runtime_catalogue=catalogue)

    for s_a, s_b in zip(samples_orig, samples_mut, strict=True):
        assert s_a["planning_input_digest"] == s_b["planning_input_digest"]
        assert s_a["model_request"] and s_a["model_request_digest"]
        assert s_a["model_request"] == s_b["model_request"]
        assert s_a["model_request_digest"] == s_b["model_request_digest"]
        assert s_a["candidate_order"] == s_b["candidate_order"]
        assert s_a["units"] == s_b["units"]
        assert s_a["receipt"] == s_b["receipt"]

    # Gold-free execution is identical; scoring changes with mutated gold.
    batch = e2.prepare_replay_batch(rows, runtime_catalogue=catalogue)
    execution = e2.execute_replay_only(batch["replayable"], candidate)

    scored_orig = e2.score_replay_isolated(execution, golds_original, rows=rows)
    scored_mut = e2.score_replay_isolated(execution, golds_mutated, rows=rows)

    assert scored_orig["planning_input_digests"] == scored_mut["planning_input_digests"]
    assert scored_orig["model_request_digests"] == scored_mut["model_request_digests"]
    assert scored_orig["candidate_orders"] == scored_mut["candidate_orders"]
    assert (
        scored_orig["candidate_evaluate"]["stages"]["validated"]["target_accuracy"]["hits"]
        != scored_mut["candidate_evaluate"]["stages"]["validated"]["target_accuracy"]["hits"]
    )


def test_gold_free_execution_completes_independently_and_isolated_process_scores(monkeypatch):
    """End-to-end synthetic pipeline:
    1. Input construction + execution run strictly without ANY gold fields.
    2. Separate OS process performs scoring against gold labels.
    3. Error-only subset extrapolation is explicitly blocked.
    """

    rows, golds = _synthetic_runtime_and_gold()
    candidate = cal.candidate_policy(role=0.50, clarify=0.50, antecedent=0.30, per_unit_fallback=True)

    # Confirm banned gold keys are rejected if accidentally placed inside runtime input.
    poisoned = deepcopy(rows[0])
    poisoned["gold_unit"] = {"text": "leaked", "direct_options": [["P1"]]}
    with pytest.raises(ValueError, match="gold leakage forbidden"):
        e2.build_planning_input(poisoned)

    # Phase 1: completely gold-free input preparation & replay execution.
    batch = e2.prepare_replay_batch(rows)
    assert batch["gold_accessed"] is False
    assert batch["replayable_count"] == 2
    assert batch["not_replayable_count"] == 0
    for item in batch["replayable"]:
        assert "gold" not in item

    execution = e2.execute_replay_only(batch["replayable"], candidate)
    assert execution["gold_accessed"] is False
    assert len(execution["baseline_runs"]) == 2
    assert len(execution["candidate_runs"]) == 2

    # Phase 2: the scorer must use UTF-8 even under a conflicting stdio encoding.
    monkeypatch.setenv("PYTHONIOENCODING", "cp1252")
    scored = e2.score_replay_isolated(
        execution,
        golds,
        rows=rows,
        isolated_process=True,
        is_error_subset=True,
        full_cohort_size=10,
    )
    assert scored["isolated_process"] is True
    assert scored["replayable_count"] == 2
    assert scored["cohort_scope"] == "error_only_subset"
    assert scored["full_dataset_net_gain_allowed"] is False
    assert scored["full_dataset_net_gain"] is None
    assert scored["extrapolation_guard"]["blocked"] is True
    assert "error_subset_only" in scored["switch_gate"]["blocked_by"]
    assert scored["switch_gate"]["recommend_switch"] is False

    # Guard must raise if anyone tries to claim a full-dataset net gain from an error subset.
    with pytest.raises(ValueError, match="cannot_estimate_full_dataset_net_gain_from_error_subset"):
        e2.guard_no_error_subset_extrapolation(scored, claimed_full_net_gain=0.25)

    # Passing without a claimed full net gain is allowed (guard checks no illegal claim).
    e2.guard_no_error_subset_extrapolation(scored)


def test_public_case_reconstruction_and_unreconstructible_records():
    """Single-unit row without embedded text can recover text from non-gold PublicCase,
    while rows missing runtime text or runtime direct evidence are marked not_replayable.
    """

    rows, _ = _synthetic_runtime_and_gold()
    row = deepcopy(rows[0])
    del row["question"]
    del row["local"][0]["text"]

    # Without public_case -> not_replayable
    batch_missing = e2.prepare_replay_batch([row])
    assert batch_missing["replayable_count"] == 0
    assert batch_missing["not_replayable_count"] == 1
    assert "missing_runtime_unit_text" in batch_missing["not_replayable"][0]["reasons"]

    # With non-gold PublicCase matching text_hash -> replayable!
    public_case = {"id": "SYN-01", "question": "甲的功能是什么"}
    batch_ok = e2.prepare_replay_batch([row], public_cases=[public_case])
    assert batch_ok["replayable_count"] == 1
    assert batch_ok["not_replayable_count"] == 0

    # With tampered PublicCase text -> text_hash mismatch -> not_replayable!
    bad_public = {"id": "SYN-01", "question": "篡改后的问题"}
    batch_bad = e2.prepare_replay_batch([row], public_cases=[bad_public])
    assert batch_bad["replayable_count"] == 0
    assert "unit_text_hash_mismatch" in batch_bad["not_replayable"][0]["reasons"]


def test_overlap_auditor_catches_all_contamination_patterns_and_separates_kb():
    """Construct exact duplicate, near-duplicate template, same-source different-passage,
    and zero-overlap control; verify pre-registered dimensions intercept each and
    report exact denominators while separating retrievable KB corpus from training samples.
    """

    aliases = ("心房颤动", "心房扑动", "窦房结", "房室结", "二尖瓣")
    train_records = [
        {
            "id": "TR-01",
            "question": "请介绍一下心房颤动的主要特征是什么？",
            "evidence_passages": ["src_arr:1"],
        },
        {
            "id": "TR-02",
            "question": "窦房结位于心脏的哪个部位？",
            "evidence_passages": ["src_anat:1"],
        },
    ]
    kb_passages = {"src_arr:1", "src_anat:1", "src_clean:1"}
    kb_sources = {"src_arr", "src_anat", "src_clean"}

    # 1. Exact duplicate question (renamed ID!)
    dup_q = [
        {
            "id": "EV-DUP",
            "question": "请介绍一下心房颤动的主要特征是什么",
            "evidence_passages": ["src_new1:1"],
        }
    ]
    res_dup = ei.audit_overlap(
        train_records, dup_q, kb_corpus_passages=kb_passages, kb_corpus_sources=kb_sources, entity_aliases=aliases
    )
    assert res_dup["passed"] is False
    assert "normalized_question" in res_dup["blocked_dimensions"]
    assert "template" in res_dup["blocked_dimensions"]
    assert res_dup["denominators"] == {
        "train_total": 2,
        "train_with_evidence": 2,
        "eval_total": 1,
        "eval_with_evidence": 1,
    }

    # 2. Near-duplicate template (different entity + minor phrasing variation)
    near_t = [
        {
            "id": "EV-NEAR",
            "question": "介绍一下心房扑动的主要特征是什么呢？",
            "evidence_passages": ["src_new2:1"],
        }
    ]
    res_near = ei.audit_overlap(
        train_records, near_t, kb_corpus_passages=kb_passages, kb_corpus_sources=kb_sources, entity_aliases=aliases
    )
    assert res_near["passed"] is False
    assert res_near["blocked_dimensions"] == ["template"]
    assert res_near["labeled_training_overlap"]["template"]["near_duplicate_count"] == 1
    assert res_near["labeled_training_overlap"]["normalized_question"]["overlap_count"] == 0

    # 3. Same source family, different passage (src_anat:2 vs train src_anat:1)
    same_src_diff_p = [
        {
            "id": "EV-SAMESRC",
            "question": "请说明房室结在传导延迟中的生理意义。",
            "evidence_passages": ["src_anat:2"],
        }
    ]
    res_src = ei.audit_overlap(
        train_records,
        same_src_diff_p,
        kb_corpus_passages=kb_passages,
        kb_corpus_sources=kb_sources,
        entity_aliases=aliases,
    )
    assert res_src["passed"] is False
    assert res_src["blocked_dimensions"] == ["source_family"]
    assert res_src["labeled_training_overlap"]["evidence_passages"]["overlap_count"] == 0
    assert res_src["labeled_training_overlap"]["source_family"]["overlap_count"] == 1

    # 4. Zero-overlap control (even if its passage exists in retrievable KB corpus!)
    clean_control = [
        {
            "id": "EV-CLEAN",
            "question": "二尖瓣关闭不全时左心房压力如何变化？",
            "evidence_passages": ["src_clean:1"],
        }
    ]
    res_clean = ei.audit_overlap(
        train_records,
        clean_control,
        kb_corpus_passages=kb_passages,
        kb_corpus_sources=kb_sources,
        entity_aliases=aliases,
    )
    assert res_clean["passed"] is True
    assert res_clean["blocked_dimensions"] == []
    # Retrievable KB overlap is tracked separately and does NOT pollute labeled training overlap!
    assert res_clean["kb_corpus_overlap"]["eval_sharing_kb_passage_count"] == 1
    assert res_clean["labeled_training_overlap"]["evidence_passages"]["overlap_count"] == 0
    assert res_clean["labeled_training_overlap"]["source_family"]["overlap_count"] == 0

    for evidence in ("src_arr:1", "src_arr:88"):
        candidate = [{**clean_control[0], "evidence_passages": [evidence]}]
        result = ei.validate_grouped_holdout_manifest(
            candidate, training_records=[], touched_history_records=train_records,
            entity_aliases=aliases,
        )
        assert not result["valid_holdout"] and result["renamed_touched_detected"]

    # 5. Renaming a previously touched sample cannot regain holdout independence.
    renamed_holdout = ei.validate_grouped_holdout_manifest(
        dup_q,
        training_records=[],
        touched_history_records=train_records,
        entity_aliases=aliases,
    )
    assert renamed_holdout["valid_holdout"] is False
    assert renamed_holdout["renamed_touched_detected"] is True
    assert "renamed_previously_touched_sample" in renamed_holdout["blocked_reasons"]


def test_repo_audit_reproducibility_and_readonly_historical_guard():
    """Committed audit.json and eval_manifests.json must match live recomputation,
    unverified raw artefacts must be explicitly tagged, and historical result
    directories must be protected from overwrite.
    """

    receipt = ROOT / "benchmarks/results/eval-integrity-20261219-retest"
    committed_audit_path = receipt / "audit.json"
    committed_manifest_path = receipt / "eval_manifests.json"
    committed_report_path = receipt / "report.md"

    assert committed_audit_path.is_file()
    assert committed_manifest_path.is_file()
    assert committed_report_path.is_file()

    recomputed_audit = ei.build_repo_audit(ROOT)
    committed_audit = json.loads(committed_audit_path.read_text("utf-8"))
    provenance = committed_audit.pop("provenance")
    assert len(provenance["commit"]) == 40
    assert provenance["executor"] == "Codex"
    assert provenance["worktree_clean"] is False
    import gzip
    import hashlib

    patch = gzip.decompress((receipt / "source.patch.gz").read_bytes())
    assert provenance["source_patch_sha256"] == hashlib.sha256(patch).hexdigest()
    assert provenance["manifest_link"] == "eval_manifests.json"
    receipt = ROOT / "benchmarks/results/eval-integrity-20270102-calibration"
    committed_audit = json.loads((receipt / "audit.json").read_text("utf-8"))
    provenance = committed_audit.pop("provenance")
    assert provenance["worktree_clean"] is True
    assert provenance["commit"] == "d132155e602a4c5d5f4949300d91fa4c9a523c89"
    committed_manifest_path = receipt / "eval_manifests.json"
    assert recomputed_audit == committed_audit

    recomputed_manifests = ei.build_manifests(ROOT, recomputed_audit)
    committed_manifests = json.loads(committed_manifest_path.read_text("utf-8"))
    assert recomputed_manifests == committed_manifests

    # The v2.1 execution guard changes exactly one tracked source digest. Keep
    # checking the prior receipt and the entire manifest against the new audit.
    previous = ROOT / "benchmarks/results/eval-integrity-20261219-coverage"
    old_audit = json.loads((previous / "audit.json").read_text("utf-8"))
    assert old_audit.pop("provenance")["worktree_clean"] is True
    assert json.loads((previous / "eval_manifests.json").read_text("utf-8")) == committed_manifests
    script = "benchmarks/jev_calibration_e2.py"
    old_records = old_audit["tasks"]["jev_calibration"]["labeled_training_set"]["record_digests"]
    assert old_records[script] == "27433d03dbe7c69ee79d055a33c9dbbe87955f284a9fbd3a64e9afe45f767a70"
    old_records[script] = ei.sha256_file(ROOT / script, normalize_lf=True)
    assert old_audit == committed_audit

    # Key factual audit assertions across all 4 tasks
    router = recomputed_audit["tasks"]["router"]
    assert router["labeled_training_set"]["question_count"] == 80
    assert router["train_test_intersections"]["benchmarks/atlas-holdout.json"]["labeled_training_overlap"]["sample_id"]["overlap_count"] == 24
    assert router["train_test_intersections"]["benchmarks/cardio-heldout.json"]["labeled_training_overlap"]["source_family"]["overlap_count"] == 0
    assert router["train_test_intersections"]["benchmarks/cardio-heldout.json"]["labeled_training_overlap"]["template"]["overlap_count"] >= 1

    passage = recomputed_audit["tasks"]["passage_scoring"]
    assert passage["labeled_training_set"]["question_count"] == 38
    assert passage["train_test_intersections"]["benchmarks/passage-heldout.json"]["labeled_training_overlap"]["evidence_passages"]["overlap_count"] == 29
    assert passage["train_test_intersections"]["benchmarks/passage-heldout.json"]["labeled_training_overlap"]["source_family"]["overlap_count"] == 36

    jev = recomputed_audit["tasks"]["jev_calibration"]
    assert jev["verification_status"] == "unverified_missing_raw_artifacts"
    assert len(jev["unverified_artifacts"]) == 4
    assert all(item["status"] == "unverified" for item in jev["unverified_artifacts"])

    lora = recomputed_audit["tasks"]["lora_qa"]
    assert all(item["denominators"]["train_with_evidence"] == 159 for item in lora["train_test_intersections"].values())
    assert lora["labeled_training_set"]["sample_count"] == 159
    assert lora["train_test_intersections"]["artifacts/qa-lora/evaluation.json (target gold evidence)"]["labeled_training_overlap"]["evidence_passages"]["overlap_count"] == 7
    assert lora["train_test_intersections"]["artifacts/qa-lora/evaluation.json (all candidate evidence)"]["labeled_training_overlap"]["source_family"]["overlap_count"] == 12
    assert len(lora["corpus_drift_detected"]) >= 1

    # Refuse to overwrite any historical results directory.
    with pytest.raises(ValueError, match="read-only historical"):
        ei.write_audit_outputs(
            ROOT,
            out_dir=ROOT / "benchmarks/results/jev-calibration-20261218",
            manifest_out=None,
        )


def test_validate_grouped_holdout_rejects_empty_duplicates_and_missing_grouping_fields():
    """Holdout manifest validation must reject:
    - empty holdout cohorts (empty_holdout),
    - duplicate sample_id / normalized_question / template (exact or near-duplicate),
    - missing or empty declared grouping fields (source_family / template),
    while accepting clean, distinct, properly grouped cohorts.
    """

    aliases = ("心房颤动", "心房扑动", "窦房结", "房室结", "二尖瓣", "心室颤动")

    # 1. Empty holdout -> rejected
    empty_res = ei.validate_grouped_holdout_manifest(
        [], training_records=[], entity_aliases=aliases
    )
    assert empty_res["valid_holdout"] is False
    assert "empty_holdout" in empty_res["blocked_reasons"]

    # 2. Duplicate sample_id -> rejected
    dup_id = [
        {
            "id": "H-DUP",
            "question": "二尖瓣关闭不全时左心房压力如何变化？",
            "evidence_passages": ["src_h1:1"],
        },
        {
            "id": "H-DUP",
            "question": "心室颤动发生后首选哪些急救措施？",
            "evidence_passages": ["src_h2:1"],
        },
    ]
    res_dup_id = ei.validate_grouped_holdout_manifest(
        dup_id, training_records=[], entity_aliases=aliases
    )
    assert res_dup_id["valid_holdout"] is False
    assert "duplicate_holdout:sample_id" in res_dup_id["blocked_reasons"]

    # 3. Duplicate normalized_question -> rejected
    dup_q = [
        {
            "id": "H-Q1",
            "question": "二尖瓣关闭不全时左心房压力如何变化？",
            "evidence_passages": ["src_h1:1"],
        },
        {
            "id": "H-Q2",
            "question": "二尖瓣关闭不全时左心房压力如何变化",
            "evidence_passages": ["src_h2:1"],
        },
    ]
    res_dup_q = ei.validate_grouped_holdout_manifest(
        dup_q, training_records=[], entity_aliases=aliases
    )
    assert res_dup_q["valid_holdout"] is False
    assert "duplicate_holdout:normalized_question" in res_dup_q["blocked_reasons"]

    # 4. Duplicate template (exact entity-masked skeleton & near-duplicate) -> rejected
    dup_tpl_exact = [
        {
            "id": "H-T1",
            "question": "请介绍一下心房颤动的主要临床特征是什么？",
            "evidence_passages": ["src_h1:1"],
        },
        {
            "id": "H-T2",
            "question": "请介绍一下心房扑动的主要临床特征是什么？",
            "evidence_passages": ["src_h2:1"],
        },
    ]
    res_dup_tpl_exact = ei.validate_grouped_holdout_manifest(
        dup_tpl_exact, training_records=[], entity_aliases=aliases
    )
    assert res_dup_tpl_exact["valid_holdout"] is False
    assert "duplicate_holdout:template" in res_dup_tpl_exact["blocked_reasons"]

    dup_tpl_near = [
        {
            "id": "H-TN1",
            "question": "请介绍一下心房颤动的主要临床特征是什么？",
            "evidence_passages": ["src_h1:1"],
        },
        {
            "id": "H-TN2",
            "question": "介绍一下心房扑动的主要临床特征是什么呢？",
            "evidence_passages": ["src_h2:1"],
        },
    ]
    res_dup_tpl_near = ei.validate_grouped_holdout_manifest(
        dup_tpl_near, training_records=[], entity_aliases=aliases
    )
    assert res_dup_tpl_near["valid_holdout"] is False
    assert "duplicate_holdout:template" in res_dup_tpl_near["blocked_reasons"]

    # 5. Missing declared grouping field: source_family -> rejected
    missing_sf = [
        {
            "id": "H-NSF",
            "question": "二尖瓣关闭不全时左心房压力如何变化？",
            "evidence_passages": [],
            "source_families": [],
        }
    ]
    res_missing_sf = ei.validate_grouped_holdout_manifest(
        missing_sf,
        training_records=[],
        grouping_keys=("source_family", "template"),
        entity_aliases=aliases,
    )
    assert res_missing_sf["valid_holdout"] is False
    assert "missing_grouping_field:source_family" in res_missing_sf["blocked_reasons"]

    # 6. Missing/empty declared grouping field: template -> rejected
    missing_tpl_blank_q = [
        {
            "id": "H-NTPL1",
            "question": "？？？",
            "evidence_passages": ["src_h1:1"],
        }
    ]
    res_missing_tpl1 = ei.validate_grouped_holdout_manifest(
        missing_tpl_blank_q,
        training_records=[],
        grouping_keys=("source_family", "template"),
        entity_aliases=aliases,
    )
    assert res_missing_tpl1["valid_holdout"] is False
    assert "missing_grouping_field:template" in res_missing_tpl1["blocked_reasons"]

    missing_tpl_explicit_empty = [
        {
            "id": "H-NTPL2",
            "question": "二尖瓣关闭不全时左心房压力如何变化？",
            "template": "   ",
            "evidence_passages": ["src_h1:1"],
        }
    ]
    res_missing_tpl2 = ei.validate_grouped_holdout_manifest(
        missing_tpl_explicit_empty,
        training_records=[],
        grouping_keys=("source_family", "template"),
        entity_aliases=aliases,
    )
    assert res_missing_tpl2["valid_holdout"] is False
    assert "missing_grouping_field:template" in res_missing_tpl2["blocked_reasons"]

    # 7. Clean valid holdout -> accepted
    clean_valid = [
        {
            "id": "H-OK1",
            "question": "二尖瓣关闭不全时左心房压力如何变化？",
            "evidence_passages": ["src_clean_a:1"],
        },
        {
            "id": "H-OK2",
            "question": "心室颤动发生后急救除颤的操作要点有哪些？",
            "evidence_passages": ["src_clean_b:1"],
        },
    ]
    res_valid = ei.validate_grouped_holdout_manifest(
        clean_valid,
        training_records=[
            {
                "id": "TR-1",
                "question": "窦房结位于心脏的哪个部位？",
                "evidence_passages": ["src_train:1"],
            }
        ],
        entity_aliases=aliases,
    )
    assert res_valid["valid_holdout"] is True
    assert res_valid["blocked_reasons"] == []


def test_readonly_historical_guard_blocks_all_output_paths_and_traversal(tmp_path):
    """Unified resolve()-based protection must block manifest_out, nested subdirs,
    parent-traversal (..), and direct audit/report writes inside historical dirs
    before creating or modifying any files.
    """

    hist_dir = tmp_path / "benchmarks" / "results" / "jev-calibration-20261218"
    hist_dir.mkdir(parents=True, exist_ok=True)
    sentinel = hist_dir / "summary.json"
    sentinel.write_text("ORIGINAL_HISTORICAL_CONTENT", encoding="utf-8")

    safe_out = tmp_path / "safe-out"

    # 1. manifest_out directly targeting a file inside historical results dir
    with pytest.raises(ValueError, match="read-only historical"):
        ei.write_audit_outputs(
            ROOT,
            out_dir=safe_out,
            manifest_out=sentinel,
        )
    assert sentinel.read_text("utf-8") == "ORIGINAL_HISTORICAL_CONTENT"
    # Atomic preflight: safe_out must not have been partially written either
    assert not (safe_out / "audit.json").exists()
    assert not (safe_out / "report.md").exists()

    # 2. manifest_out bypassing via '..' traversal into historical results dir
    traversal_manifest = (
        tmp_path
        / "benchmarks"
        / "results"
        / "eval-integrity-20261218"
        / ".."
        / "jev-calibration-20261218"
        / "eval_manifests.json"
    )
    with pytest.raises(ValueError, match="read-only historical"):
        ei.write_audit_outputs(
            ROOT,
            out_dir=safe_out,
            manifest_out=traversal_manifest,
        )
    assert not (hist_dir / "eval_manifests.json").exists()

    # 3. out_dir targeting a nested subdirectory inside a historical results dir
    nested_hist_out = tmp_path / "benchmarks" / "results" / "cardio" / "nested" / "sub"
    with pytest.raises(ValueError, match="read-only historical"):
        ei.write_audit_outputs(
            ROOT,
            out_dir=nested_hist_out,
            manifest_out=None,
        )
    assert not nested_hist_out.exists()

    # 4. out_dir bypassing via '..' traversal
    traversal_out = (
        tmp_path
        / "benchmarks"
        / "results"
        / "eval-integrity-20261218"
        / ".."
        / "cardio"
    )
    with pytest.raises(ValueError, match="read-only historical"):
        ei.write_audit_outputs(
            ROOT,
            out_dir=traversal_out,
            manifest_out=None,
        )
    assert not (tmp_path / "benchmarks" / "results" / "cardio" / "audit.json").exists()

    # 5. Direct check on unified guard helper: repo historical path blocked, new dir allowed
    with pytest.raises(ValueError, match="read-only historical"):
        ei.assert_not_protected_historical_path(
            ROOT / "benchmarks/results/cardio/report.md", root=ROOT
        )
    allowed = ei.assert_not_protected_historical_path(
        tmp_path / "benchmarks/results/eval-integrity-future/audit.json", root=ROOT
    )
    assert allowed == (
        tmp_path / "benchmarks/results/eval-integrity-future/audit.json"
    ).resolve()


def _narrative_ratios(audit: dict, task: str, dataset: str) -> dict:
    """Return the ratios quoted in narrative strings for one intersection block."""

    ov = audit["tasks"][task]["train_test_intersections"][dataset]
    d = ov["labeled_training_overlap"]
    den = ov["denominators"]
    return {
        "total": den["eval_total"],
        "with_evidence": den["eval_with_evidence"],
        "sample_id": f"{d['sample_id']['overlap_count']}/{den['eval_total']}",
        "normalized_question": f"{d['normalized_question']['overlap_count']}/{den['eval_total']}",
        "template": f"{d['template']['overlap_count']}/{den['eval_total']}",
        "template_exact": d["template"]["exact_count"],
        "template_near": d["template"]["near_duplicate_count"],
        "evidence": f"{d['evidence_passages']['overlap_count']}/{den['eval_with_evidence']}",
        "source": f"{d['source_family']['overlap_count']}/{den['eval_with_evidence']}",
    }


def test_hardcoded_narrative_counts_match_recomputed_audit():
    """P3-2 drift guard: the audit-derived counts quoted in narrative fields
    must equal the values recomputed from the underlying audit data.

    The narrative strings stay literal because deriving them in production code
    would change eval_integrity.py's recorded script_sha256 and invalidate the
    provenance receipts; this regression catches silent drift instead.
    """

    audit = ei.build_repo_audit(ROOT)
    manifests = ei.build_manifests(ROOT, audit)
    entries = {item["path"]: item for item in manifests["development_regression"]}
    router = audit["tasks"]["router"]
    passage = audit["tasks"]["passage_scoring"]
    lora = audit["tasks"]["lora_qa"]

    def rr(task: str, name: str) -> dict:
        return _narrative_ratios(audit, task, name)

    # Router: answerable-item counts and the 40+24+16=80 composition.
    composition = router["labeled_training_set"]["composition"]
    for path, expected in composition.items():
        ratio = rr("router", path)["evidence"]
        assert ratio == f"{expected}/{expected}", path
        assert ratio in entries[path]["touched_reason"], path
    legacy_router = router["legacy_score_applicability"]
    comp_text = (
        f"{composition['benchmarks/atlas-cases.json']}"
        f"+{composition['benchmarks/atlas-holdout.json']}"
        f"+{composition['benchmarks/architecture-probes.json']}"
        f"={router['labeled_training_set']['question_count']}"
    )
    assert comp_text in legacy_router["atlas_cases_and_holdout_and_probes"]

    cardio = rr("router", "benchmarks/cardio-heldout.json")
    cardio_narr = legacy_router["cardio_heldout_first_test"]
    assert f"{cardio['evidence']} passage & source overlap" in cardio_narr
    assert f"{cardio['template_exact']} exact template match" in cardio_narr
    assert f"{cardio['template_near']} near-duplicate templates" in cardio_narr
    assert (
        f"{cardio['template_exact']} exact & {cardio['template_near']} near-duplicate templates"
        in entries["benchmarks/cardio-heldout.json"]["touched_reason"]
    )

    # Passage: held-out, bridge/mixed/textbook, HPO and both independent sets.
    heldout = rr("passage_scoring", "benchmarks/passage-heldout.json")
    heldout_narr = passage["legacy_score_applicability"]["passage_heldout"]
    assert f"{heldout['evidence']} cases share >=1 labeled training evidence passage" in heldout_narr
    assert f"{heldout['source']} (100%) share >=1 labeled training source family" in heldout_narr
    assert f"{heldout['template_near']} near-duplicate template" in heldout_narr
    assert (
        f"{heldout['evidence']} share training passages, {heldout['source']} share training source families, "
        f"{heldout['template_near']} near-duplicate template"
        in entries["benchmarks/passage-heldout.json"]["touched_reason"]
    )

    bridge = rr("passage_scoring", "benchmarks/bridge-hard.json")
    mixed = rr("passage_scoring", "benchmarks/mixed-zh.json")
    textbook = rr("passage_scoring", "benchmarks/textbook-hard.json")
    hpo = rr("passage_scoring", "benchmarks/hpo-hard.json")
    mixed_narr = passage["legacy_score_applicability"]["bridge_hard_mixed_zh_textbook_hard"]
    assert f"bridge-hard: {bridge['evidence']} passages, {bridge['source']} sources" in mixed_narr
    assert f"mixed-zh: {mixed['evidence']} passages, {mixed['source']} sources" in mixed_narr
    assert f"textbook-hard: {textbook['evidence']}" in mixed_narr
    assert (
        f"{bridge['evidence']} share training passages, {bridge['source']} share training source families"
        in entries["benchmarks/bridge-hard.json"]["touched_reason"]
    )
    assert (
        f"{mixed['evidence']} share training passages, {mixed['source']} share training source families"
        in entries["benchmarks/mixed-zh.json"]["touched_reason"]
    )
    assert (
        f"{textbook['evidence']} shares training passage & source family"
        in entries["benchmarks/textbook-hard.json"]["touched_reason"]
    )

    hpo_narr = passage["legacy_score_applicability"]["hpo_hard"]
    assert f"{hpo['evidence']} overlap across all 5 dimensions" in hpo_narr
    assert f"{passage['kb_retrievable_corpus']['sources_count']}-source KB" in hpo_narr
    assert (
        f"{hpo['evidence']} overlap with train_passage"
        in entries["benchmarks/hpo-hard.json"]["touched_reason"]
    )

    independent_v1 = rr("passage_scoring", "benchmarks/independent-20261216.json")
    independent_v2 = rr("passage_scoring", "benchmarks/independent-v2-20261216.json")
    assert (
        f"{independent_v1['evidence']} share train_passage passages, "
        f"{independent_v1['source']} share source families"
        in entries["benchmarks/independent-20261216.json"]["touched_reason"]
    )
    assert (
        f"{independent_v2['evidence']} share train_passage passages, "
        f"{independent_v2['source']} share source families"
        in entries["benchmarks/independent-v2-20261216.json"]["touched_reason"]
    )

    # LoRA: target/candidate overlap, unique passages/sources, and sample count.
    target = rr("lora_qa", "artifacts/qa-lora/evaluation.json (target gold evidence)")
    candidate = rr("lora_qa", "artifacts/qa-lora/evaluation.json (all candidate evidence)")
    lora_set = lora["labeled_training_set"]
    n_passages = lora_set["unique_labeled_passages"]
    n_sources = lora_set["unique_labeled_sources"]
    n_train = lora_set["sample_count"]
    lora_narr = lora["legacy_score_applicability"]["qa_lora_12_test"]
    assert f"{target['evidence']} (100%) answerable test targets" in lora_narr
    assert f"{candidate['evidence']} (100%) candidate evidence pools" in lora_narr
    assert (
        f"exact same {n_passages} passages and {n_sources} source families trained in the {n_train} LoRA SFT samples"
        in lora_narr
    )
    assert (
        f"{target['evidence']} answerable targets and {candidate['evidence']} candidate pools use the exact same "
        f"{n_passages} passages & {n_sources} sources as the {n_train} LoRA training samples"
        in entries["artifacts/qa-lora/evaluation.json"]["touched_reason"]
    )

    # JEV subset counts quoted in the correction narrative and manifest.
    jev_set = audit["tasks"]["jev_calibration"]["labeled_training_set"]
    jev_subset = jev_set["reported_subset_records"]
    jev_excluded = jev_set["excluded_a_passed_records"]
    assert (
        f"{jev_subset} items are an A-failed error-only subset excluding {jev_excluded} A-passed items"
        in audit["tasks"]["jev_calibration"]["legacy_score_applicability"]["jev_calibration_20261218"]
    )
    assert (
        f"{jev_subset} A-failed error-only subset"
        in entries["runtime/e2-r2-1218/rescue.jsonl"]["touched_reason"]
    )

    # The rendered correction report quotes the same computed values.
    report = ei.render_correction_report(audit, manifests)
    router_set = router["labeled_training_set"]
    assert f"标注训练样本：{router_set['question_count']} 题" in report
    assert f"合计 {router_set['model_reported_samples']} 子问-预算样本" in report
    assert f"{heldout['evidence']} 共享训练证据段、{heldout['source']} 共享训练来源族" in report
    assert f"{target['evidence']} 可答目标与 {candidate['evidence']} 候选池" in report
    assert f"`atlas-holdout` {rr('router', 'benchmarks/atlas-holdout.json')['evidence']} 可答题" in report


def test_readme_documents_initial_archive_provenance_and_local_only_jev_observation():
    """P3-4/P3-5 documentation guard: the initial 20261218 archive must be
    marked as pre-provenance and superseded, and the local-only 74/74 JEV
    observation must stay explicitly outside the committed receipt/CI scope."""

    lines = (ROOT / "benchmarks" / "README.md").read_text("utf-8").splitlines()
    initial_line = next(
        line for line in lines if "results/eval-integrity-20261218/report.md" in line
    )
    assert "provenance" in initial_line
    assert "首次留档" in initial_line
    assert "results/eval-integrity-20261219-retest/report.md" in initial_line
    assert "results/eval-integrity-20261219-coverage/report.md" in initial_line

    jev_line = next(line for line in lines if "74/74" in line)
    assert "本机私有材料" in jev_line
    assert "未写入随仓" in jev_line
    assert "不能作为可复核验收结论" in jev_line


def test_lora_sampler_reconstruction_matches_training_examples_when_torch_available():
    """P3-3 parity guard: eval_integrity's torch-free reconstruction must keep
    the exact seed-42 train/test sampling sequence of training/train_qa.py.

    Skipped when the optional training dependencies (torch/peft, not part of
    requirements.txt) are unavailable; the parity check is still runnable in
    the maintainer environment that owns the training stack.
    """

    pytest.importorskip("torch")
    pytest.importorskip("peft")
    try:
        from training import train_qa
    except Exception as exc:  # pragma: no cover - optional training stack
        pytest.skip(f"training/train_qa.py is not importable here: {exc}")

    assert Path(train_qa.ROOT).resolve() == ROOT.resolve()
    train, test = train_qa.examples()
    reconstruction = ei.extract_lora_datasets(ROOT)

    knowledge = json.loads((ROOT / "data" / "knowledge.json").read_text("utf-8"))
    summary_to_id = {
        passage["summary"]: f"{article['source']}:{index}"
        for article in knowledge
        for index, passage in enumerate(article["passages"], 1)
    }

    train_records = reconstruction["train_records"]
    assert len(train) == len(train_records)
    for example, record in zip(train, train_records, strict=True):
        assert record["question"] == example["question"]
        assert record["status"] == example["status"]
        assert record["evidence_passages"] == [summary_to_id[s] for s in example["evidence"]]

    target_records = reconstruction["test_target_records"]
    candidate_records = reconstruction["test_candidate_records"]
    assert len(test) == len(target_records) == len(candidate_records)
    for example, target, candidate in zip(test, target_records, candidate_records, strict=True):
        evidence_ids = [summary_to_id[s] for s in example["evidence"]]
        assert target["question"] == example["question"]
        assert target["status"] == example["status"]
        assert candidate["question"] == example["question"]
        assert candidate["status"] == example["status"]
        assert candidate["evidence_passages"] == evidence_ids
        assert target["evidence_passages"] == [evidence_ids[i] for i in example["indices"]]
