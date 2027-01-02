"""Tests for the E2.1-R2 development calibration converter (issues #10, #38).

Unit fixtures are synthetic and strictly separate non-gold runtime inputs from
gold scoring labels.  Historical runtime artefacts are never required.
"""

from __future__ import annotations

import json
from copy import deepcopy
from pathlib import Path

import pytest

from benchmarks import jev_calibration as cal
from benchmarks import jev_calibration_e2 as e2

ROOT = Path(__file__).resolve().parents[1]


def _gold_unit(text, entity="E1", role="target", targets=None, direct_options=None):
    return {
        "text": text,
        "mentions": [
            {"start": 0, "end": 1, "surface": "占", "entity": entity, "role": role}
        ],
        "antecedent": None,
        "targets": list(targets) if targets is not None else [entity],
        "direct_options": (
            list(direct_options) if direct_options is not None else [["答案" * 4]]
        ),
    }


def one_unit_case():
    text = "甲的作用是什么"
    gold = {
        "id": "T-one",
        "group": "background",
        "status": "answered",
        "units": [_gold_unit(text)],
    }
    row = {
        "id": "T-one",
        "question": text,
        "local": [
            {
                "text": text,
                "text_hash": e2.digest(text),
                "mentions": [[0, 1, "E1", "target"]],
                "targets": [],
                "ambiguous": False,
                "antecedent": None,
            }
        ],
        "arms": {
            "A": {
                "units": [
                    {
                        "planned": ["E1"],
                        "antecedent": None,
                        "candidate": ["srcA.2", "srcA.1"],
                        "eligible": ["srcA.1"],
                        "direct": ["srcA.1"],
                    }
                ]
            },
            "B": {"units": [{"targets": ["E1"], "antecedent": None}]},
        },
        "planning": {
            "status": "accepted",
            "proposal": {
                "units": [
                    {
                        "index": 0,
                        "roles": [{"index": 0, "role": "target", "confidence": 0.95}],
                        "disposition": "resolve",
                        "confidence": 0.95,
                        "antecedent": None,
                        "antecedent_confidence": None,
                    }
                ]
            },
        },
    }
    return row, gold


def reference_case():
    """Unit 1 needs the locally resolved antecedent; raw local is never enough."""

    first, second = "甲的作用是什么", "前者的禁忌是什么"
    gold = {
        "id": "T-ref",
        "group": "reference",
        "status": "answered",
        "units": [
            _gold_unit(first, targets=["E1"]),
            _gold_unit(second, targets=["E1"]),
        ],
    }
    gold["units"][1]["antecedent"] = 0
    row = {
        "id": "T-ref",
        "question": f"{first}？{second}？",
        "local": [
            {
                "text": first,
                "text_hash": e2.digest(first),
                "mentions": [[0, 1, "E1", "target"]],
                "targets": [],
                "ambiguous": False,
                "antecedent": None,
            },
            {
                "text": second,
                "text_hash": e2.digest(second),
                "mentions": [[0, 1, "E1", "target"]],
                "targets": [],
                "ambiguous": False,
                "antecedent": None,
            },
        ],
        "arms": {
            "A": {
                "units": [
                    {
                        "planned": ["E1"],
                        "antecedent": None,
                        "candidate": ["srcA.1", "srcB.1"],
                        "eligible": ["srcA.1"],
                        "direct": ["srcA.1"],
                    },
                    {
                        "planned": ["E1"],
                        "antecedent": 0,
                        "candidate": ["srcC.2", "srcC.1"],
                        "eligible": ["srcC.1"],
                        "direct": ["srcC.1"],
                    },
                ]
            },
            "B": {
                "units": [
                    {"targets": ["E1"], "antecedent": None},
                    {"targets": ["E1"], "antecedent": 0},
                ]
            },
        },
        "planning": {
            "status": "accepted",
            "proposal": {
                "units": [
                    {
                        "index": 0,
                        "roles": [{"index": 0, "role": "target", "confidence": 0.95}],
                        "disposition": "resolve",
                        "confidence": 0.95,
                        "antecedent": None,
                        "antecedent_confidence": None,
                    },
                    {
                        "index": 1,
                        "roles": [{"index": 0, "role": "target", "confidence": 0.75}],
                        "disposition": "resolve",
                        "confidence": 0.90,
                        "antecedent": 0,
                        "antecedent_confidence": 0.77,
                    },
                ]
            },
        },
    }
    return row, gold


def clarify_case():
    text = "该问需要澄清吗"
    gold = {
        "id": "T-clarify",
        "group": "ambiguous",
        "status": "clarify",
        "units": [_gold_unit(text, targets=[], direct_options=[])],
    }
    row, _ = one_unit_case()
    row["id"] = gold["id"]
    row["question"] = text
    row["local"][0]["text"] = text
    row["local"][0]["text_hash"] = e2.digest(text)
    row["local"][0]["targets"] = ["E1"]
    row["arms"]["A"]["units"][0]["planned"] = ["E1"]
    row["arms"]["A"]["units"][0]["direct"] = []
    row["arms"]["B"]["units"][0]["targets"] = ["E1"]
    return row, gold


def test_build_sample_uses_arm_a_planned_targets_and_reconstructed_receipt():
    row, gold = one_unit_case()
    sample = e2.build_sample(row, gold)
    assert sample["id"] == "T-one"
    assert sample["units"][0]["targets"] == ["E1"]
    assert sample["units"][0]["antecedent"] is None
    assert sample["units"][0]["direct_evidence"] is True
    assert sample["candidate_order"] == [["srcA.2", "srcA.1"]]
    assert sample["gold"]["units"][0]["targets"] == ["E1"]
    assert sample["receipt"]["model"] == cal.MODEL
    assert sample["receipt"]["answers"]["role0_0"]["choice"] == "target"
    assert sample["receipt"]["answers"]["unit0"]["choice"] == "resolve"
    assert "ref0" not in sample["receipt"]["answers"]
    assert sample["actual_targets"] == [["E1"]]


def test_reference_uses_arm_a_resolved_antecedent_and_ref_confidence():
    row, gold = reference_case()
    sample = e2.build_sample(row, gold)
    assert sample["units"][0]["has_reference"] is False
    assert sample["units"][1]["has_reference"] is True
    assert sample["units"][1]["reference_cue"] is True
    assert sample["units"][1]["antecedent"] == 0
    assert sample["units"][1]["targets"] == ["E1"]
    assert sample["receipt"]["answers"]["ref1"] == {
        "type": "choice",
        "choice": "unit0",
        "confidence": 0.77,
    }
    assert sample["gold"]["units"][1]["antecedent"] == 0
    assert "ref0" not in sample["receipt"]["answers"]


def test_reference_none_cannot_be_silently_reconstructed():
    row, gold = reference_case()
    row["planning"]["proposal"]["units"][1]["antecedent"] = None
    row["planning"]["proposal"]["units"][1]["antecedent_confidence"] = None
    with pytest.raises(e2.NotReplayable) as exc_info:
        e2.build_sample(row, gold)
    assert "unrecoverable_reference_none_confidence" in exc_info.value.reasons


@pytest.mark.parametrize(
    ("question", "texts"),
    [
        ("ＱＴ间期是什么？", ["QT间期是什么"]),
        ("ＱＴ间期是什么？ＰＲ间期是什么？", ["QT间期是什么", "PR间期是什么"]),
    ],
)
def test_recovers_normalized_runtime_units_and_rejects_a_hash_mismatch(question, texts):
    catalogue = {
        key: {"name": f"{key}间期", "aliases": [f"{key}间期"], "kind": "间期"}
        for key in ("QT", "PR")
    }
    row = {"id": "synthetic", "local": [{"text_hash": e2.digest(text)} for text in texts]}
    case = {"id": row["id"], "question": question}
    assert e2._extract_runtime_unit_texts(
        row, public_case=case, runtime_catalogue=catalogue
    ) == (texts, question, [])
    row["local"][0]["text_hash"] = e2.digest("过期文本")
    assert e2._extract_runtime_unit_texts(
        row, public_case=case, runtime_catalogue=catalogue
    ) == (None, question, ["unit_text_hash_mismatch"])


def test_missing_runtime_text_or_evidence_marked_not_replayable_never_reads_gold():
    row, gold = one_unit_case()
    legacy_row = deepcopy(row)
    del legacy_row["question"]
    del legacy_row["local"][0]["text"]
    del legacy_row["arms"]["A"]["units"][0]["candidate"]
    del legacy_row["arms"]["A"]["units"][0]["eligible"]
    del legacy_row["arms"]["A"]["units"][0]["direct"]

    with pytest.raises(e2.NotReplayable) as exc_info:
        e2.build_sample(legacy_row, gold)
    assert set(exc_info.value.reasons) == {
        "missing_runtime_unit_text",
        "missing_runtime_direct_evidence",
    }

    batch = e2.prepare_replay_batch([legacy_row, row])
    assert batch["replayable_count"] == 1
    assert batch["not_replayable_count"] == 1
    assert batch["not_replayable"][0]["id"] == "T-one"
    assert batch["not_replayable"][0]["status"] == "not_replayable"
    assert set(batch["not_replayable"][0]["reasons"]) == {
        "missing_runtime_unit_text",
        "missing_runtime_direct_evidence",
    }


def test_clarify_status_maps_to_every_unit_in_case():
    row, gold = clarify_case()
    sample = e2.build_sample(row, gold)
    assert sample["gold"]["units"][0]["clarify"] is True
    assert sample["gold"]["units"][0]["targets"] == []


def test_alignment_requires_text_hash_and_mention_triple():
    row, gold = one_unit_case()
    assert e2.alignment([row], [gold])["T-one"] is True
    bad = deepcopy(row)
    bad["local"][0]["mentions"][0][2] = "E2"
    assert e2.alignment([bad], [gold])["T-one"] is False
    bad2 = deepcopy(row)
    bad2["local"][0]["text_hash"] = "0" * 64
    assert e2.alignment([bad2], [gold])["T-one"] is False


def test_e2_score_compatible_matches_baseline_and_requires_alignment():
    row, gold = one_unit_case()
    sample = e2.build_sample(row, gold)
    run = cal.replay(sample, cal.BASELINE_POLICY)
    aligned = e2.alignment([row], [gold])
    out = e2.e2_score_compatible([sample], [run], aligned, [gold])
    assert out["denominator"] == 1
    assert out["aligned_answered"] == 1
    assert out["stages"]["validated"]["targets"] == 1
    assert out["stages"]["validated"]["roles"] == 1

    dropped = e2.e2_score_compatible([sample], [run], {"T-one": False}, [gold])
    assert dropped["denominator"] == 1
    assert dropped["aligned_answered"] == 0
    assert dropped["stages"]["validated"]["targets"] == 0


def test_e2_score_compatible_excludes_clarify_from_official_denominator():
    row, gold = clarify_case()
    sample = e2.build_sample(row, gold)
    run = cal.replay(sample, cal.BASELINE_POLICY)
    aligned = e2.alignment([row], [gold])
    out = e2.e2_score_compatible([sample], [run], aligned, [gold])
    assert out["denominator"] == 0
    assert out["stages"]["proposal"]["targets"] == 0


def test_audit_consistent_flags_count_mismatch():
    row, gold = one_unit_case()
    sample = e2.build_sample(row, gold)
    run = cal.replay(sample, cal.BASELINE_POLICY)
    compat = e2.e2_score_compatible([sample], [run], {"T-one": True}, [gold])
    audit = {
        "rescue": {
            "B": {
                "n": 1,
                "raw_targets": 1,
                "raw_roles": 1,
                "validated_targets": 1,
                "validated_roles": 1,
                "actual_targets": 1,
                "actual_roles": 1,
            }
        }
    }
    assert e2.audit_consistent(compat, audit)["all_match"] is True
    audit["rescue"]["B"]["validated_targets"] = 0
    assert e2.audit_consistent(compat, audit)["all_match"] is False


@pytest.mark.skipif(
    not (
        (ROOT / e2.DEFAULT_RESCUE).exists()
        and (ROOT / e2.DEFAULT_GOLD).exists()
        and (ROOT / e2.DEFAULT_KEY).exists()
    ),
    reason="local E2.1-R2 runtime artefacts are not available",
)
def test_real_development_set_never_leaks_gold_text_or_extrapolates():
    summary = e2.run_experiment(
        ROOT / e2.DEFAULT_RESCUE,
        ROOT / e2.DEFAULT_GOLD,
        ROOT / e2.DEFAULT_KEY,
        ROOT / e2.DEFAULT_AUDIT,
    )
    assert summary["schema"] == "jev-calibration-e2/v2"
    assert summary["evidence_class"] == "development_post_hoc"
    assert summary["is_holdout"] is False
    assert summary["default_changed"] is False
    assert summary["gold_leakage_removed"] is True
    assert summary["full_dataset_net_gain_allowed"] is False
    assert "error_subset_only" in summary["switch_gate"]["blocked_by"]

    # The aggregate must not leak any gold unit text.
    blob = json.dumps(summary, ensure_ascii=False)
    gold = e2.load_gold(ROOT / e2.DEFAULT_GOLD, ROOT / e2.DEFAULT_KEY)
    for case in gold:
        for unit in case["units"]:
            assert unit["text"] not in blob


def _write_encrypted_synthetic_fixture(tmp_path: Path):
    """Write synthetic rescue.jsonl + Fernet-encrypted gold.jsonl.enc + gold.key."""
    from cryptography.fernet import Fernet

    row1, gold1 = one_unit_case()
    row2, gold2 = reference_case()
    row1["validated"] = deepcopy(row1["local"])
    row1["validated"][0]["targets"] = ["E1"]
    row2["validated"] = deepcopy(row2["local"])
    row2["validated"][0]["targets"] = ["E1"]
    row2["validated"][1]["targets"] = ["E1"]
    row2["validated"][1]["antecedent"] = 0
    rows = [row1, row2]
    golds = [gold1, gold2]

    rescue_path = tmp_path / "rescue.jsonl"
    rescue_path.write_text(
        "\n".join(json.dumps(r, ensure_ascii=False) for r in rows) + "\n",
        encoding="utf-8",
    )
    key = Fernet.generate_key()
    key_path = tmp_path / "gold.key"
    key_path.write_bytes(key)
    gold_plain = (
        "\n".join(json.dumps(g, ensure_ascii=False) for g in golds) + "\n"
    ).encode("utf-8")
    gold_path = tmp_path / "gold.jsonl.enc"
    gold_path.write_bytes(Fernet(key).encrypt(gold_plain))
    return rescue_path, gold_path, key_path, rows, golds


def test_default_run_experiment_isolates_scoring_process_and_never_loads_gold_in_main(
    tmp_path, monkeypatch
):
    """Default run_experiment() must run Phase 1 gold-free in main process and
    Phase 2 in an isolated --score-stdin subprocess without ever reading gold
    or re-replaying in the main process.
    """

    import subprocess as _subprocess

    rescue_path, gold_path, key_path, _rows, golds = _write_encrypted_synthetic_fixture(
        tmp_path
    )
    forbidden = {gold_path.resolve(), key_path.resolve()}
    call_order: list[str] = []

    def _forbid_load_gold(*_a, **_kw):
        raise AssertionError("main process must never call load_gold()")

    def _forbid_replay(*_a, **_kw):
        raise AssertionError("main process must not call cal.compare/evaluate after Phase 1")

    orig_read_bytes = Path.read_bytes
    orig_read_text = Path.read_text

    def _guarded_read_bytes(self, *a, **kw):
        if self.resolve() in forbidden:
            raise PermissionError(f"main process must not read {self}")
        return orig_read_bytes(self, *a, **kw)

    def _guarded_read_text(self, *a, **kw):
        if self.resolve() in forbidden:
            raise PermissionError(f"main process must not read {self}")
        return orig_read_text(self, *a, **kw)

    orig_exec = e2.execute_replay_only
    orig_subproc_run = _subprocess.run

    def _spy_exec(*a, **kw):
        out = orig_exec(*a, **kw)
        call_order.append("execute_replay_only")
        return out

    def _spy_subproc_run(cmd, *a, **kw):
        assert "--score-stdin" in cmd
        call_order.append("score_subprocess")
        return orig_subproc_run(cmd, *a, **kw)

    monkeypatch.setattr(e2, "load_gold", _forbid_load_gold)
    monkeypatch.setattr(cal, "compare", _forbid_replay)
    monkeypatch.setattr(cal, "evaluate", _forbid_replay)
    monkeypatch.setattr(Path, "read_bytes", _guarded_read_bytes)
    monkeypatch.setattr(Path, "read_text", _guarded_read_text)
    monkeypatch.setattr(e2, "execute_replay_only", _spy_exec)
    monkeypatch.setattr(e2.subprocess, "run", _spy_subproc_run)

    summary = e2.run_experiment(
        rescue_path,
        gold_path,
        key_path,
        audit_path=None,
    )

    assert call_order == ["execute_replay_only", "score_subprocess"]
    assert summary["isolated_scoring"] is True
    assert summary["isolated_process"] is True
    assert summary["cohort"]["records"] == 2
    assert summary["e2_score_compatible"]["baseline"]["stages"]["validated"]["targets"] == 2
    blob = json.dumps(summary, ensure_ascii=False)
    for case in golds:
        for unit in case["units"]:
            assert unit["text"] not in blob


def test_default_cli_main_succeeds_when_gold_is_unreadable_to_main_process(tmp_path):
    """End-to-end proof: even when opening/reading gold_path or key_path raises
    PermissionError in the main process, the default CLI succeeds by delegating
    Phase 2 scoring to an isolated --score-stdin child process.
    """

    import subprocess as _subprocess
    import sys

    rescue_path, gold_path, key_path, _rows, _golds = _write_encrypted_synthetic_fixture(
        tmp_path
    )
    out_dir = tmp_path / "out-isolated"
    runner = tmp_path / "run_guarded_main.py"
    runner.write_text(
        "\n".join(
            [
                "import builtins, io, sys",
                "from pathlib import Path",
                f"sys.path.insert(0, {str(ROOT)!r})",
                f"FORBIDDEN = {{Path({str(gold_path)!r}).resolve(), Path({str(key_path)!r}).resolve()}}",
                "def _check(p):",
                "    try:",
                "        rp = Path(p).resolve()",
                "    except Exception:",
                "        return",
                "    if rp in FORBIDDEN:",
                "        raise PermissionError(f'gold unreadable in main process: {rp}')",
                "_orig_open = builtins.open",
                "def _guarded_open(file, *a, **kw):",
                "    _check(file)",
                "    return _orig_open(file, *a, **kw)",
                "builtins.open = _guarded_open",
                "io.open = _guarded_open",
                "_orig_p_open = Path.open",
                "def _guarded_p_open(self, *a, **kw):",
                "    _check(self)",
                "    return _orig_p_open(self, *a, **kw)",
                "Path.open = _guarded_p_open",
                "_orig_rb = Path.read_bytes",
                "def _guarded_rb(self, *a, **kw):",
                "    _check(self)",
                "    return _orig_rb(self, *a, **kw)",
                "Path.read_bytes = _guarded_rb",
                "from benchmarks import jev_calibration_e2 as e2",
                "raise SystemExit(e2.main(sys.argv[1:]))",
            ]
        ),
        encoding="utf-8",
    )

    proc = _subprocess.run(
        [
            sys.executable,
            str(runner),
            "--rescue",
            str(rescue_path),
            "--gold",
            str(gold_path),
            "--gold-key",
            str(key_path),
            "--audit",
            str(tmp_path / "no-audit.json"),
            "--out",
            str(out_dir),
        ],
        cwd=str(ROOT),
        capture_output=True,
        text=True,
        encoding="utf-8",
        check=False,
    )
    assert proc.returncode == 0, f"stderr={proc.stderr}\nstdout={proc.stdout}"
    summary = json.loads((out_dir / "summary.json").read_text("utf-8"))
    assert summary["isolated_scoring"] is True
    assert summary["isolated_process"] is True
    assert summary["cohort"]["records"] == 2
    assert (out_dir / "report.md").is_file()


def test_phase2_scoring_never_replays_after_loading_gold(tmp_path, monkeypatch):
    """Phase 2 scoring must consume Phase-1 runs without calling cal.replay/compare/evaluate."""

    rescue_path, gold_path, key_path, rows, _golds = _write_encrypted_synthetic_fixture(
        tmp_path
    )
    batch = e2.prepare_replay_batch(rows)
    candidate = cal.candidate_policy(role=0.50, clarify=0.50, antecedent=0.30, per_unit_fallback=True)
    execution = e2.execute_replay_only(
        batch["replayable"], candidate, not_replayable=batch["not_replayable"]
    )

    def _forbid(*_a, **_kw):
        raise AssertionError("Phase 2 scoring must never re-replay receipts")

    monkeypatch.setattr(cal, "replay", _forbid)
    monkeypatch.setattr(cal, "_replay_decoded", _forbid)
    monkeypatch.setattr(cal, "decode_receipt", _forbid)
    monkeypatch.setattr(cal, "compare", _forbid)
    monkeypatch.setattr(cal, "evaluate", _forbid)

    summary = e2._score_replay_payload(
        {
            "mode": "summary",
            "execution": execution,
            "rows": rows,
            "rescue_path": str(rescue_path),
            "gold_path": str(gold_path),
            "key_path": str(key_path),
            "audit_path": None,
            "is_error_subset": True,
            "full_cohort_size": 96,
        }
    )
    assert summary["isolated_scoring"] is True
    assert summary["cohort"]["records"] == 2
    assert summary["e2_score_compatible"]["baseline"]["stages"]["validated"]["targets"] == 2


def test_jev_calibration_e2_main_refuses_historical_output_dir(tmp_path):
    """CLI --out targeting a read-only historical results directory must be rejected."""

    rescue_path, gold_path, key_path, _rows, _golds = _write_encrypted_synthetic_fixture(
        tmp_path
    )
    hist_dir = tmp_path / "benchmarks" / "results" / "jev-calibration-20261218"
    hist_dir.mkdir(parents=True, exist_ok=True)
    sentinel = hist_dir / "summary.json"
    sentinel.write_text("KEEP_HISTORICAL", encoding="utf-8")

    with pytest.raises(ValueError, match="read-only historical"):
        e2.main(
            [
                "--rescue",
                str(rescue_path),
                "--gold",
                str(gold_path),
                "--gold-key",
                str(key_path),
                "--audit",
                str(tmp_path / "no-audit.json"),
                "--out",
                str(hist_dir),
            ]
        )
    assert sentinel.read_text("utf-8") == "KEEP_HISTORICAL"


def test_archived_arm_b_is_not_a_candidate_retrieval_observation():
    row, gold = one_unit_case()
    scored = e2.build_sample(row, gold)
    clean = {key: value for key, value in scored.items() if key != "gold"}
    candidate = cal.candidate_policy(role=.60)
    run = e2.execute_replay_only([clean], candidate)
    base, trial = run["baseline_runs"], run["candidate_runs"]
    report = e2._build_comparison_from_runs([scored], base, trial, candidate)
    assert report["baseline"]["stages"]["actual"]["measured_denominator"] == 1
    assert report["candidate"]["stages"]["actual"]["denominator"] == 0
    assert report["paired"]["actual"]["denominator"] == 0
    compat = e2.e2_score_compatible([scored], trial, {row["id"]: True}, [gold])
    assert compat["stages"]["actual"] == dict(denominator=0, aligned_answered=0, targets=0, roles=0)


def test_isolated_score_refuses_mixed_policy_or_legacy_execution():
    row, gold = one_unit_case()
    sample = e2.build_sample(row, gold)
    del sample["gold"]
    execution = e2.execute_replay_only([sample], cal.candidate_policy(role=.6))

    def score(data):
        return e2._score_replay_payload(dict(execution=data, gold_cases=[gold]))

    with pytest.raises(ValueError, match="re-execute"):
        score(dict(execution, script_version="jev-calibration-e2/v2"))
    with pytest.raises(ValueError, match="unpaired"):
        score(dict(execution, candidate_runs=execution["baseline_runs"]))
    mixed = deepcopy(execution)
    mixed["candidate_runs"][0]["stages"]["actual"] = execution["baseline_runs"][0]["stages"]["actual"]
    with pytest.raises(ValueError, match="actual measurement"):
        score(mixed)
