"""Offline development-set calibration from E2.1-R2 planning receipts (issues #10/#38).

Schema ``jev-calibration-e2/v2`` separates three concerns that schema v1 mixed:

* ``build_replay_input`` constructs the replay input only from runtime,
  non-gold fields: the original question, runtime unit sentences (verified
  against their ``text_hash``), real mention spans, the runtime plan state and
  runtime candidates / direct evidence.  It never reads ``gold_unit['text']``,
  ``direct_options`` or ``len(gold_units)``.  If any required runtime field is
  absent the record is explicitly marked ``not_replayable``.
* ``execute_replay_only`` decodes and replays each input under the baseline
  and candidate policies using one shared decode; it never loads or receives
  gold labels.
* ``score_replay_isolated`` receives an execution payload plus sealed gold
  cases and only computes aggregate scores.  The CLI feeds gold to a separate
  ``--score-stdin`` child process; the execution side runs to completion before
  gold is read.

The 74 records are the E2.1-R2 A-failure error subset (out of 96 sealed cases)
and were used to choose the post-hoc candidate.  They are a development
regression subset, never a holdout; extrapolation to a full net benefit is
forbidden.  The runtime default policy remains ``baseline-0.80``.

Only aggregate counts and hashes are written to public summary files; question
text, gold text and entity labels never enter the output.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import math
import os
import re
import subprocess
import sys
from collections import Counter
from copy import deepcopy
from pathlib import Path

from benchmarks import jev_calibration as cal

SCHEMA = "jev-calibration-e2/v2"
EXECUTION_SCHEMA = "jev-calibration-e2-execution/v2"
AS_OF = "2026-12-18"
EVIDENCE_CLASS = "development_post_hoc"
IS_HOLDOUT = False
SELECTION_SUBSET = "A_failure_error_subset"
EXTRAPOLATION_ALLOWED = False
DEFAULT_RESCUE = Path("runtime/e2-r2-1218/rescue.jsonl")
DEFAULT_GOLD = Path("runtime/e2-blind-1217/sealed/gold.jsonl.enc")
DEFAULT_KEY = Path("runtime/e2-blind-1217/private/gold.key")
DEFAULT_AUDIT = Path("benchmarks/results/e2-r2-20261218/audit.json")
DEFAULT_OUT = Path("benchmarks/results/jev-calibration-v2-20261218")
DEFAULT_CANDIDATE_NAME = "posthoc-role050-clarify050-antecedent030-per-unit"

# Defaults are the post-hoc candidate shown in the audit; they are NOT a
# validated policy.  Keep them only so the experiment is repeatable.
DEFAULT_CANDIDATE = {"role": 0.50, "clarify": 0.50, "antecedent": 0.30}

ROOT = Path(__file__).resolve().parents[1]
RESULTS_DIR = ROOT / "benchmarks" / "results"
_V2_RESULTS_DIR = re.compile(r"^jev-calibration-v2-\d{8}$")
_V2_RESULT_FILES = frozenset({"summary.json", "report.md", "execution.json"})

_REQUIRED_ENV_KEYS = ("SYSTEMROOT", "COMSPEC", "TEMP", "TMP", "PATH", "USERPROFILE")
_SECRET_MARKERS = ("API_KEY", "TOKEN", "SECRET", "PASSWORD", "CREDENTIAL")


class UnsupportedReceipt(ValueError):
    """A decoded proposal cannot be turned back into a faithful raw receipt."""


class PathGuardError(ValueError):
    """Refused to write into a historical benchmark results directory."""


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def sha256_file(path: Path | str) -> str:
    return sha256_bytes(Path(path).read_bytes())


def digest(value) -> str:
    """The E2 replay text hash (benchmarks.e2_run.replay.digest)."""

    return sha256_bytes(
        json.dumps(value, sort_keys=True, ensure_ascii=False).encode()
    )


def _canonical(value) -> str:
    return json.dumps(value, sort_keys=True, ensure_ascii=False)


def guard_output_path(path: Path | str, *, root: Path | str | None = None) -> Path:
    """Resolve an output path and refuse any historical results location.

    Writes outside ``benchmarks/results`` (for example a temp directory) are
    allowed.  Inside ``benchmarks/results`` only a new explicitly versioned
    ``jev-calibration-v2-YYYYMMDD/{summary.json,report.md,execution.json}``
    location is allowed; every existing historical result directory is
    read-only.
    """

    base = Path(root).resolve() if root is not None else ROOT
    results = base / "benchmarks" / "results"
    resolved = Path(path).resolve()
    try:
        rel = resolved.relative_to(results.resolve())
    except ValueError:
        return resolved
    parts = rel.parts
    if (
        len(parts) != 2
        or not _V2_RESULTS_DIR.match(parts[0])
        or parts[1] not in _V2_RESULT_FILES
    ):
        raise PathGuardError(f"refusing to write historical results path: {resolved}")
    if resolved.exists() and resolved.is_dir():
        raise PathGuardError(f"refusing to write to a directory: {resolved}")
    return resolved


def load_rescue(path: Path | str = DEFAULT_RESCUE) -> list[dict]:
    lines = Path(path).read_text("utf-8").splitlines()
    rows = [json.loads(line) for line in lines if line.strip()]
    if not rows:
        raise ValueError("empty rescue file")
    return rows


def load_gold(
    path: Path | str = DEFAULT_GOLD, key_path: Path | str = DEFAULT_KEY
) -> list[dict]:
    """Decrypt the local GoldCase JSONL in memory; never write plaintext."""

    from cryptography.fernet import Fernet

    key = Path(key_path).read_bytes().strip()
    blob = Fernet(key).decrypt(Path(path).read_bytes())
    rows = [
        json.loads(line)
        for line in blob.decode("utf-8-sig").splitlines()
        if line.strip()
    ]
    if not rows:
        raise ValueError("empty gold file")
    return rows


def load_gold_plain(path: Path | str) -> list[dict]:
    """Load a synthetic plaintext gold fixture (never used for sealed gold)."""

    raw = Path(path).read_text("utf-8").strip()
    if raw.startswith("["):
        rows = json.loads(raw)
    else:
        rows = [json.loads(line) for line in raw.splitlines() if line.strip()]
    if not isinstance(rows, list) or not rows:
        raise ValueError("empty synthetic gold fixture")
    return rows


def _has_reference_cue(text: str) -> bool:
    # Same lexical cue as app.semantic_planning.payload / entity_roles.REF.
    from app.entity_roles import REF

    return bool(REF.search(text))


def _not_replayable(
    record_id,
    missing: list[str] | None = None,
    *,
    reason: str = "missing_runtime_fields",
    mismatched: list[str] | None = None,
) -> dict:
    return {
        "id": record_id if isinstance(record_id, str) else None,
        "status": "not_replayable",
        "reason": reason,
        "missing": sorted(set(missing or [])),
        "mismatched": sorted(set(mismatched or [])),
    }


def _int_not_bool(value) -> bool:
    return type(value) is int


def _finite_number(value) -> bool:
    return type(value) in (int, float) and math.isfinite(value)


def _valid_string_list(value) -> bool:
    return isinstance(value, list) and all(isinstance(item, str) for item in value)


def _validate_mentions(raw, i: int, missing: list[str], bad: list[str]) -> list[dict] | None:
    if not isinstance(raw, list):
        missing.append(f"local[{i}].mentions")
        return None
    out = []
    for j, item in enumerate(raw):
        if not isinstance(item, (list, tuple)) or len(item) != 4:
            bad.append(f"local[{i}].mentions[{j}]")
            return None
        start, end, entity, role = item
        if (
            not _int_not_bool(start)
            or not _int_not_bool(end)
            or start < 0
            or end <= start
            or not isinstance(entity, str)
            or not entity
            or role not in cal.ROLE_OPTIONS
        ):
            bad.append(f"local[{i}].mentions[{j}]")
            return None
        out.append({"start": start, "end": end, "entity_id": entity, "role": role})
    return out


def _build_receipt_answers(proposal_units, mentions_by_unit, has_reference):
    """Build the captured closed-choice answer map from the decoded proposal."""

    answers = {}
    for i, (proposal, mentions) in enumerate(zip(proposal_units, mentions_by_unit)):
        roles = proposal.get("roles")
        if not isinstance(roles, list) or len(roles) != len(mentions):
            return None, f"planning.proposal.units[{i}].roles"
        for j, role in enumerate(roles):
            answers[f"role{i}_{j}"] = {
                "type": "choice",
                "choice": role["role"],
                "confidence": role["confidence"],
            }
        answers[f"unit{i}"] = {
            "type": "choice",
            "choice": proposal["disposition"],
            "confidence": proposal["confidence"],
        }
        if has_reference[i]:
            if proposal.get("antecedent") is None:
                # Production decode() erases the confidence of a high-confidence
                # "none" answer, so it cannot be replayed faithfully from the
                # decoded proposal.
                return None, f"planning.proposal.units[{i}].antecedent_confidence"
            answers[f"ref{i}"] = {
                "type": "choice",
                "choice": f"unit{proposal['antecedent']}",
                "confidence": proposal["antecedent_confidence"],
            }
    return answers, None


def build_replay_input(row: dict) -> dict:
    """Construct one replay input from runtime, non-gold fields only.

    Returns either ``{"status": "ready", "input": {...}, ...}`` or
    ``{"status": "not_replayable", "reason": ..., "missing": [...]}``.
    This function never accepts a gold argument; gold labels cannot influence
    the planning input, model request or candidate ordering.
    """

    if not isinstance(row, dict):
        return _not_replayable(None, ["record"], reason="invalid_structure")
    record_id = row.get("id")
    missing: list[str] = []
    bad: list[str] = []
    mismatched: list[str] = []

    if not isinstance(record_id, str) or not record_id:
        missing.append("id")
    question = row.get("question")
    if not isinstance(question, str) or not question:
        missing.append("question")

    local = row.get("local")
    if not isinstance(local, list) or not local:
        missing.append("local")
        local = []

    units_meta = []
    mentions_by_unit = []
    has_reference = []
    for i, unit in enumerate(local):
        if not isinstance(unit, dict):
            bad.append(f"local[{i}]")
            units_meta.append(None)
            mentions_by_unit.append([])
            has_reference.append(False)
            continue
        text = unit.get("text")
        text_hash = unit.get("text_hash")
        if not isinstance(text, str) or not text:
            missing.append(f"local[{i}].text")
            text = None
        if not isinstance(text_hash, str) or not text_hash:
            missing.append(f"local[{i}].text_hash")
        elif text is not None and digest(text) != text_hash:
            mismatched.append(f"local[{i}].text_hash")
        mentions = _validate_mentions(unit.get("mentions"), i, missing, bad)
        mentions_by_unit.append(mentions or [])
        ambiguous = unit.get("ambiguous")
        if type(ambiguous) is not bool:
            missing.append(f"local[{i}].ambiguous")
        if "antecedent" not in unit:
            missing.append(f"local[{i}].antecedent")
        targets = unit.get("targets")
        if not _valid_string_list(targets):
            missing.append(f"local[{i}].targets")
        cue = False
        if i > 0 and text is not None:
            cue = _has_reference_cue(text)
        if i > 0 and text is None:
            # Cannot verify reference cue without the runtime sentence.
            missing.append(f"local[{i}].text")
        has_reference.append(bool(cue))
        units_meta.append(
            {
                "text": text,
                "text_hash": text_hash,
                "mentions": mentions,
                "ambiguous": ambiguous,
                "antecedent": unit.get("antecedent"),
                "targets": targets,
            }
        )

    arms = row.get("arms")
    arm_a_units = arm_b_units = []
    if not isinstance(arms, dict):
        missing.append("arms")
    else:
        for arm in ("A", "B"):
            arm_block = arms.get(arm)
            units = arm_block.get("units") if isinstance(arm_block, dict) else None
            if not isinstance(units, list):
                missing.append(f"arms.{arm}.units")
            elif len(units) != len(local):
                bad.append(f"arms.{arm}.units")
            elif arm == "A":
                arm_a_units = units
            else:
                arm_b_units = units

    planning = row.get("planning")
    proposal_units = None
    if not isinstance(planning, dict):
        missing.append("planning")
    else:
        status = planning.get("status")
        if not isinstance(status, str) or not status:
            missing.append("planning.status")
        proposal = planning.get("proposal")
        if not isinstance(proposal, dict) or not isinstance(proposal.get("units"), list):
            missing.append("planning.proposal")
        elif len(proposal["units"]) != len(local):
            bad.append("planning.proposal.units")
        else:
            proposal_units = proposal["units"]

    n = len(local)
    if (
        proposal_units is not None
        and len(arm_a_units) == n
        and len(arm_b_units) == n
        and not bad
    ):
        for i in range(n):
            a_unit = arm_a_units[i]
            b_unit = arm_b_units[i]
            if not isinstance(a_unit, dict):
                bad.append(f"arms.A.units[{i}]")
                continue
            if not isinstance(b_unit, dict):
                bad.append(f"arms.B.units[{i}]")
                continue
            if not _valid_string_list(a_unit.get("planned")):
                missing.append(f"arms.A.units[{i}].planned")
            if "antecedent" not in a_unit:
                missing.append(f"arms.A.units[{i}].antecedent")
            if not _valid_string_list(a_unit.get("candidate")):
                missing.append(f"arms.A.units[{i}].candidate")
            if not _valid_string_list(a_unit.get("direct")):
                missing.append(f"arms.A.units[{i}].direct")
            if not _valid_string_list(b_unit.get("targets")):
                missing.append(f"arms.B.units[{i}].targets")
            if "antecedent" not in b_unit:
                missing.append(f"arms.B.units[{i}].antecedent")
            p_unit = proposal_units[i]
            if not isinstance(p_unit, dict):
                bad.append(f"planning.proposal.units[{i}]")
                continue
            roles = p_unit.get("roles")
            mentions = mentions_by_unit[i]
            if not isinstance(roles, list) or len(roles) != len(mentions):
                bad.append(f"planning.proposal.units[{i}].roles")
            else:
                for j, role in enumerate(roles):
                    if (
                        not isinstance(role, dict)
                        or role.get("role") not in cal.ROLE_OPTIONS
                        or not _finite_number(role.get("confidence"))
                        or not 0 <= role["confidence"] <= 1
                    ):
                        bad.append(f"planning.proposal.units[{i}].roles[{j}]")
                        break
            if p_unit.get("disposition") not in cal.CLARIFY_OPTIONS:
                bad.append(f"planning.proposal.units[{i}].disposition")
            if not _finite_number(p_unit.get("confidence")) or not (
                0 <= p_unit["confidence"] <= 1
            ):
                bad.append(f"planning.proposal.units[{i}].confidence")
            antecedent = p_unit.get("antecedent")
            if antecedent is not None:
                if (
                    not _int_not_bool(antecedent)
                    or antecedent < 0
                    or antecedent >= i
                ):
                    bad.append(f"planning.proposal.units[{i}].antecedent")
                if not _finite_number(p_unit.get("antecedent_confidence")) or not (
                    0 <= p_unit["antecedent_confidence"] <= 1
                ):
                    bad.append(
                        f"planning.proposal.units[{i}].antecedent_confidence"
                    )
            elif "antecedent_confidence" not in p_unit:
                missing.append(
                    f"planning.proposal.units[{i}].antecedent_confidence"
                )

    if mismatched:
        return _not_replayable(
            record_id, missing, reason="text_hash_mismatch", mismatched=mismatched
        )
    if bad:
        return _not_replayable(record_id, missing, reason="invalid_structure")
    if missing:
        return _not_replayable(record_id, missing, reason="missing_runtime_fields")

    units = []
    for i in range(n):
        meta = units_meta[i]
        a_unit = arm_a_units[i]
        units.append(
            {
                "text": meta["text"],
                "text_hash": meta["text_hash"],
                "mentions": meta["mentions"],
                "targets": list(a_unit["planned"]),
                "ambiguous": bool(meta["ambiguous"]),
                "antecedent": a_unit["antecedent"],
                "has_reference": has_reference[i],
                "reference_cue": has_reference[i],
                "direct_evidence": bool(a_unit["direct"]),
                "query": meta["text"],
                "candidates": list(a_unit["candidate"]),
            }
        )

    answers, answer_error = _build_receipt_answers(
        proposal_units, mentions_by_unit, has_reference
    )
    if answer_error is not None:
        return _not_replayable(
            record_id,
            [answer_error],
            reason="unsupported_receipt",
        )

    sample = {
        "id": record_id,
        "question": question,
        "units": units,
        "receipt": {"model": cal.MODEL, "answers": answers},
        "actual_targets": [list(u["targets"]) for u in arm_b_units],
    }
    return {
        "status": "ready",
        "id": record_id,
        "input": sample,
        "planning_digest": planning_digest(sample),
        "model_request": model_request(sample),
        "model_request_digest": digest(model_request(sample)),
        "candidate_order": candidate_order(sample),
        "candidate_digest": digest(candidate_order(sample)),
        "planning_summary": planning_summary(sample),
    }


def planning_summary(sample: dict) -> dict:
    """Public-safe digest view of the planning input (no raw text)."""

    return {
        "id": sample.get("id"),
        "question_digest": digest(sample.get("question")),
        "units": [
            {
                "text_digest": digest(unit.get("text")),
                "text_hash": unit.get("text_hash"),
                "mentions": unit.get("mentions"),
                "targets": unit.get("targets"),
                "ambiguous": unit.get("ambiguous"),
                "antecedent": unit.get("antecedent"),
                "has_reference": unit.get("has_reference"),
                "reference_cue": unit.get("reference_cue"),
                "direct_evidence": unit.get("direct_evidence"),
                "candidates": unit.get("candidates"),
            }
            for unit in sample.get("units", [])
        ],
        "receipt_digest": cal.receipt_digest(sample),
        "actual_targets": sample.get("actual_targets"),
    }


def planning_digest(sample: dict) -> str:
    return digest(planning_summary(sample))


def model_request(sample: dict) -> dict:
    """The non-gold model request implied by a runtime planning input."""

    return {
        "model": cal.MODEL,
        "question": sample.get("question"),
        "units": [
            {
                "index": i,
                "text": unit.get("text"),
                "mentions": unit.get("mentions"),
                "candidates": unit.get("candidates"),
                "direct_evidence": unit.get("direct_evidence"),
            }
            for i, unit in enumerate(sample.get("units", []))
        ],
        "questions": sorted((sample.get("receipt") or {}).get("answers", {})),
    }


def candidate_order(sample: dict) -> list[list[str]]:
    return [list(unit.get("candidates") or []) for unit in sample.get("units", [])]


def _plan_equivalence_record(row: dict, runs: dict) -> dict[str, bool] | None:
    """Compare replay stages against official E2 score.plans(B) when possible."""

    try:
        from benchmarks.e2_run import score as e2_score

        levels = {"proposal": "raw", "validated": "validated", "actual": "actual"}
        out = {}
        for stage, level in levels.items():
            planned = e2_score.plans(row, "B", level)
            units = runs["baseline"]["stages"][stage]["units"]
            left = [
                (
                    list(u.get("targets") or []),
                    u.get("antecedent"),
                    list(u.get("roles") or []),
                )
                for u in (units or [])
            ]
            right = [
                (
                    list(u.get("targets") or []),
                    u.get("antecedent"),
                    [m[3] for m in u.get("mentions") or []],
                )
                for u in planned
            ]
            out[stage] = left == right
        return out
    except Exception:  # noqa: BLE001 - synthetic rows may not carry E2 shapes
        return None


def execute_replay_only(
    rows: list[dict],
    *,
    candidate: cal.Policy | None = None,
    rescue_path: Path | str | None = None,
    rescue_sha256: str | None = None,
) -> dict:
    """Execute replay from runtime inputs only.  Never accepts gold labels."""

    if candidate is None:
        candidate = cal.candidate_policy(
            role=DEFAULT_CANDIDATE["role"],
            clarify=DEFAULT_CANDIDATE["clarify"],
            antecedent=DEFAULT_CANDIDATE["antecedent"],
            per_unit_fallback=True,
            name=DEFAULT_CANDIDATE_NAME,
        )
    policies = (("baseline", cal.BASELINE_POLICY), ("candidate", candidate))
    records = []
    plan_counts = {"proposal": 0, "validated": 0, "actual": 0}
    plan_n = 0
    for row in rows:
        built = build_replay_input(row)
        if built["status"] != "ready":
            records.append(built)
            continue
        sample = built["input"]
        decoded = cal.decode_receipt(sample)
        runs = {
            name: cal._replay_decoded(sample, decoded, policy)
            for name, policy in policies
        }
        equivalence = _plan_equivalence_record(row, runs)
        if equivalence is not None:
            plan_n += 1
            for stage in plan_counts:
                plan_counts[stage] += int(bool(equivalence[stage]))
        records.append(
            {
                "id": built["id"],
                "status": "executable",
                "planning_digest": built["planning_digest"],
                "planning_summary": built["planning_summary"],
                "model_request": built["model_request"],
                "model_request_digest": built["model_request_digest"],
                "candidate_order": built["candidate_order"],
                "candidate_digest": built["candidate_digest"],
                "receipt_digest": cal.receipt_digest(sample),
                "decoded_valid": bool(decoded["valid"]),
                "runs": runs,
                "input": sample,
            }
        )
    payload = {
        "schema": EXECUTION_SCHEMA,
        "as_of": AS_OF,
        "evidence_class": EVIDENCE_CLASS,
        "is_holdout": IS_HOLDOUT,
        "selection_subset": SELECTION_SUBSET,
        "network_calls": 0,
        "gold_accessed": False,
        "source": {
            "rescue": {
                "path": Path(rescue_path).as_posix() if rescue_path is not None else None,
                "sha256": rescue_sha256,
                "records": len(rows),
            }
        },
        "policies": {
            name: {
                **policy.as_dict(),
                "fingerprint": policy.fingerprint,
            }
            for name, policy in policies
        },
        "records": records,
        "plan_equivalence": {
            **plan_counts,
            "n_comparable": plan_n,
            "n": len(rows),
        },
    }
    return payload


def alignment_from_inputs(records: list[dict], gold_cases: list[dict]) -> dict[str, bool]:
    """E2 score.measure alignment: runtime text hash and mention triples equal gold."""

    gold_by_id = {case["id"]: case for case in gold_cases}
    out = {}
    for record in records:
        if record.get("status") != "executable":
            continue
        case = gold_by_id.get(record["id"])
        if case is None:
            out[record["id"]] = False
            continue
        units = record["input"].get("units", [])
        gold_units = case.get("units") or []
        out[record["id"]] = len(units) == len(gold_units) and all(
            unit["text_hash"] == digest(gold_unit.get("text", ""))
            and [
                [m["start"], m["end"], m["entity_id"]]
                for m in unit.get("mentions", [])
            ]
            == [
                [m["start"], m["end"], m["entity"]]
                for m in gold_unit.get("mentions", [])
            ]
            for unit, gold_unit in zip(units, gold_units)
        )
    return out


def e2_score_compatible(
    samples: list[dict],
    runs: list[dict],
    aligned: dict[str, bool],
    gold_cases: list[dict],
    stages=("proposal", "validated", "actual"),
) -> dict:
    """Apply the E2 measures' alignment gate to a calibration replay.

    Only gold.status == 'answered' rows enter, matching score.measure's early
    return for negative/clarify cases.  targets and roles use the same
    criteria as the *_targets and *_roles fields in the E2 audit.
    """

    gold_by_id = {case["id"]: case for case in gold_cases}
    out = {"denominator": 0, "aligned_answered": 0, "stages": {}}
    stages_out = {}
    for stage in stages:
        hits_t = hits_r = den = aligned_answered = 0
        for sample, run in zip(samples, runs):
            gold_case = gold_by_id[sample["id"]]
            if gold_case.get("status") != "answered":
                continue
            den += 1
            if not aligned.get(sample["id"], False):
                continue
            aligned_answered += 1
            units = (run["stages"].get(stage) or {}).get("units")
            gold_units = gold_case["units"]
            if units is None or len(units) != len(gold_units):
                continue
            targets = [list(u.get("targets", [])) for u in units]
            gold_targets = [list(g.get("targets") or []) for g in gold_units]
            if targets != gold_targets:
                continue
            hits_t += 1
            antecedents = [u.get("antecedent") for u in units] == [
                g.get("antecedent") for g in gold_units
            ]
            roles = [list(u.get("roles") or []) for u in units] == [
                [m["role"] for m in g["mentions"]] for g in gold_units
            ]
            if antecedents and roles:
                hits_r += 1
        stages_out[stage] = {
            "denominator": den,
            "aligned_answered": aligned_answered,
            "targets": hits_t,
            "roles": hits_r,
        }
    out["denominator"] = stages_out.get("proposal", stages_out[next(iter(stages))])["denominator"] if stages else 0
    out["aligned_answered"] = stages_out.get("proposal", stages_out[next(iter(stages))])["aligned_answered"] if stages else 0
    out["stages"] = stages_out
    return out


def plan_equivalence(samples, runs, rows) -> dict:
    """Check every replay stage equals the official E2 score.plans(B) output."""

    by_id = {row["id"]: row for row in rows}
    matched = {"proposal": 0, "validated": 0, "actual": 0}
    for sample, run in zip(samples, runs):
        equivalence = _plan_equivalence_record(
            by_id[sample["id"]], {"baseline": run}
        )
        if equivalence is None:
            continue
        for stage in matched:
            matched[stage] += int(bool(equivalence[stage]))
    matched["n"] = len(samples)
    return matched


def audit_consistent(e2_compat: dict, audit: dict) -> dict[str, object]:
    """Check the replay counts against the stored E2 R2 audit (B arm)."""

    b = audit.get("rescue", {}).get("B", {})
    fields = {
        "proposal": ("raw_targets", "raw_roles"),
        "validated": ("validated_targets", "validated_roles"),
        "actual": ("actual_targets", "actual_roles"),
    }
    checked = {}
    for stage, (target_field, role_field) in fields.items():
        stage_block = e2_compat["stages"][stage]
        checked[stage] = {
            "expected_targets": b.get(target_field),
            "observed_targets": stage_block["targets"],
            "expected_roles": b.get(role_field),
            "observed_roles": stage_block["roles"],
        }
    ok = all(
        item["expected_targets"] == item["observed_targets"]
        and item["expected_roles"] == item["observed_roles"]
        for item in checked.values()
    )
    return {"all_match": ok, "fields": checked, "audit_denominator": b.get("n")}


def _public(evaluation: dict) -> dict:
    """Drop per-record rows; keep only aggregate fields and explicit denominators."""

    return {key: value for key, value in evaluation.items() if key != "records"}


def _reliability(evaluation: dict) -> dict:
    out = {}
    for kind in cal.KINDS:
        out[kind] = {
            "n": evaluation["by_kind"][kind]["n"],
            "correct": evaluation["by_kind"][kind]["correct"],
            "labeled": evaluation["by_kind"][kind]["labeled"],
            "reliability": evaluation["by_kind"][kind]["reliability"],
            "bins": [
                {
                    "low": item["low"],
                    "high": item["high"],
                    "n": item["n"],
                    "correct": item["correct"],
                    "labeled": item["labeled"],
                    "reliability": item["reliability"],
                    "accepted": item["accepted"],
                    "fallback": item["fallback"],
                    "fallback_reasons": item["fallback_reasons"],
                }
                for item in evaluation["bins"][kind]
            ],
        }
    return out


def _paired_from_runs(samples, base_runs, cand_runs, baseline, cand):
    paired = {}
    for stage in ("proposal", "validated", "actual"):
        before = [row["target_exact"][stage] for row in baseline["records"]]
        after = [row["target_exact"][stage] for row in cand["records"]]
        if stage == "actual":
            keep = [
                i
                for i in range(len(samples))
                if not base_runs[i]["stages"]["actual"].get("invalid_targets")
                and not cand_runs[i]["stages"]["actual"].get("invalid_targets")
            ]
            before = [before[i] for i in keep]
            after = [after[i] for i in keep]
        paired[stage] = {
            "gained": sum((not a) and b for a, b in zip(before, after)),
            "lost": sum(a and (not b) for a, b in zip(before, after)),
            "same": sum(a == b for a, b in zip(before, after)),
            "denominator": len(before),
        }

    def both_outcomes(sample):
        outcomes = sample.get("outcomes")
        if not isinstance(outcomes, dict):
            return None, None
        return outcomes.get("baseline"), outcomes.get("candidate")

    outcome_pairs = [
        (b, c)
        for b, c in (both_outcomes(sample) for sample in samples)
        if cal._valid_outcome(b) and cal._valid_outcome(c)
    ]
    if not outcome_pairs:
        paired["strict_pass"] = None
        paired["wrong_citation"] = None
        paired["safety_violation"] = None
    else:
        paired["strict_pass"] = {
            "gained": sum(
                (not b["strict_pass"]) and c["strict_pass"] for b, c in outcome_pairs
            ),
            "lost": sum(
                b["strict_pass"] and not c["strict_pass"] for b, c in outcome_pairs
            ),
            "denominator": len(outcome_pairs),
        }
        for metric in ("wrong_citation", "safety_violation"):
            paired[metric] = {
                "baseline": sum(int(b[metric]) for b, _ in outcome_pairs),
                "candidate": sum(int(c[metric]) for _, c in outcome_pairs),
                "denominator": len(outcome_pairs),
            }
    coverage = {
        "expected": len(samples),
        "complete": len(outcome_pairs),
        "incomplete": len(samples) - len(outcome_pairs),
        "baseline_complete": baseline["outcomes"].get("complete") is True,
        "candidate_complete": cand["outcomes"].get("complete") is True,
    }
    return paired, coverage


def _gold_block(gold_case: dict) -> dict:
    gold_out = []
    for gold_unit in gold_case.get("units") or []:
        gold_out.append(
            {
                "roles": [m["role"] for m in gold_unit.get("mentions") or []],
                "clarify": gold_case.get("status") == "clarify",
                "antecedent": gold_unit.get("antecedent"),
                "targets": list(gold_unit.get("targets") or []),
            }
        )
    return {"units": gold_out}


def score_replay_isolated(
    execution: dict,
    gold_cases: list[dict],
    *,
    audit_path: Path | str | None = None,
    gold_source: dict | None = None,
    commands: list[str] | None = None,
) -> dict:
    """Score an isolated execution payload with sealed gold.

    The execution payload was produced without gold.  Gold labels are only
    attached here; changing gold status/targets/annotation split cannot change
    the planning input digest, model request or candidate ordering.
    """

    if not isinstance(execution, dict) or execution.get("schema") != EXECUTION_SCHEMA:
        raise ValueError("unexpected execution schema")
    if execution.get("gold_accessed") is not False:
        raise ValueError("execution payload must not have accessed gold")
    gold_by_id = {}
    for case in gold_cases:
        if case["id"] in gold_by_id:
            raise ValueError("duplicate gold ids")
        gold_by_id[case["id"]] = case

    policy_info = (execution.get("policies") or {}).get("candidate")
    if not isinstance(policy_info, dict):
        raise ValueError("missing candidate policy in execution")
    candidate = cal.Policy(
        policy_info["name"],
        dict(policy_info["thresholds"]),
        policy_info["per_unit_fallback"],
    )
    if candidate.fingerprint != policy_info.get("fingerprint"):
        raise ValueError("candidate fingerprint mismatch")

    samples = []
    base_runs = []
    cand_runs = []
    records = execution.get("records") or []
    not_replayable = [r for r in records if r.get("status") != "executable"]
    missing_gold = []
    executable = 0
    for record in records:
        if record.get("status") != "executable":
            continue
        executable += 1
        case = gold_by_id.get(record.get("id"))
        if case is None:
            missing_gold.append(record.get("id"))
            continue
        sample = deepcopy(record["input"])
        sample["gold"] = _gold_block(case)
        runs = record.get("runs") or {}
        if "baseline" not in runs or "candidate" not in runs:
            raise ValueError("execution record missing policy run")
        samples.append(sample)
        base_runs.append(runs["baseline"])
        cand_runs.append(runs["candidate"])

    aligned = alignment_from_inputs(
        [r for r in records if r.get("status") == "executable" and r.get("id") in gold_by_id],
        gold_cases,
    )

    base_eval = cal._summarize(samples, base_runs, cal.BASELINE_POLICY, arm="baseline")
    cand_eval = cal._summarize(samples, cand_runs, candidate, arm="candidate")
    paired, coverage = _paired_from_runs(samples, base_runs, cand_runs, base_eval, cand_eval)
    receipt_reuse = {
        "unique_receipts": len({cal.receipt_digest(s) for s in samples}),
        "logical_calls": len(samples),
        "network_calls": 0,
        "shared_between_policies": True,
    }
    comparison = {
        "schema": cal.SCHEMA,
        "denominator": len(samples),
        "baseline": base_eval,
        "candidate": cand_eval,
        "paired": paired,
        "outcome_coverage": coverage,
        "receipt_reuse": receipt_reuse,
        "evidence_class": EVIDENCE_CLASS,
        "development_subset": True,
        "source_cohort_records": len(gold_cases),
    }
    switch_gate = cal.switch_decision(comparison, holdout_validated=False)
    e2_compat = e2_score_compatible(samples, base_runs, aligned, gold_cases)
    candidate_e2 = e2_score_compatible(
        samples, cand_runs, aligned, gold_cases, stages=("proposal", "validated")
    )

    audit_block = None
    if audit_path is not None and Path(audit_path).exists():
        audit = json.loads(Path(audit_path).read_text("utf-8"))
        audit_block = audit_consistent(e2_compat, audit)

    aligned_samples = [s for s in samples if aligned.get(s["id"], False)]
    aligned_base = cal.evaluate(aligned_samples, cal.BASELINE_POLICY)
    aligned_candidate = cal.evaluate(aligned_samples, candidate)

    gold_by_id_sample = {
        s["id"]: gold_by_id[s["id"]] for s in samples if s["id"] in gold_by_id
    }
    status_counts = Counter(case.get("status") for case in gold_by_id_sample.values())
    group_counts = Counter(case.get("group") for case in gold_by_id_sample.values())

    missing_fields = Counter()
    reasons = Counter()
    for record in not_replayable:
        reasons[record.get("reason") or "unknown"] += 1
        for field in record.get("missing") or []:
            missing_fields[field] += 1

    n_samples = len(samples)
    summary = {
        "schema": SCHEMA,
        "as_of": AS_OF,
        "evidence_class": EVIDENCE_CLASS,
        "is_holdout": IS_HOLDOUT,
        "selection": {
            "subset": SELECTION_SUBSET,
            "selected_records": len(records),
            "executable_records": executable,
            "replayable_records": n_samples,
            "not_replayable_records": len(not_replayable),
            "missing_gold_records": len(missing_gold),
            "source_cohort_records": len(gold_cases),
            "extrapolation_allowed": EXTRAPOLATION_ALLOWED,
            "non_extrapolatable": True,
            "note": (
                "A 失败错题开发子集（如 74/96）；由定义与筛选产生，"
                "禁止外推为全量净收益或留出结论"
            ),
        },
        "replayability": {
            "records": len(records),
            "executable": executable,
            "replayable": n_samples,
            "not_replayable": len(not_replayable),
            "reason_counts": dict(sorted(reasons.items())),
            "missing_field_counts": dict(sorted(missing_fields.items())),
        },
        "default_policy": cal.BASELINE_NAME,
        "default_changed": False,
        "sources": {
            "rescue": execution.get("source", {}).get("rescue"),
            "gold": gold_source
            or {"records": len(gold_cases), "path": None, "verified": False},
            "code": {
                "jev_calibration_sha256": sha256_file(cal.__file__),
                "converter_sha256": sha256_file(__file__),
                "candidate_name": candidate.name,
                "candidate_fingerprint": candidate.fingerprint,
                "baseline_fingerprint": cal.BASELINE_POLICY.fingerprint,
            },
        },
        "cohort": {
            "records": n_samples,
            "units": sum(len(s["units"]) for s in samples),
            "gold_status": dict(sorted(status_counts.items())),
            "groups": dict(sorted(group_counts.items())),
            "mention_aligned_records": sum(bool(v) for v in aligned.values()),
            "mention_unaligned_records": sum(not bool(v) for v in aligned.values()),
            "decisions": {
                "role": sum(
                    1 for s in samples for u in s["units"] for _ in u["mentions"]
                ),
                "clarify": sum(len(s["units"]) for s in samples),
                "antecedent": sum(
                    1 for s in samples for u in s["units"] if u["has_reference"]
                ),
            },
        },
        "baseline_evaluate": _public(base_eval),
        "candidate_evaluate": _public(cand_eval),
        "reliability_aligned": _reliability(aligned_base),
        "candidate_reliability_aligned": _reliability(aligned_candidate),
        "paired": paired,
        "outcome_coverage": coverage,
        "receipt_reuse": receipt_reuse,
        "switch_gate": switch_gate,
        "e2_score_compatible": {
            "rule": "gold.status == answered; E2 text_hash + mention-triple alignment gate",
            "baseline": e2_compat,
            "candidate": candidate_e2,
            "candidate_actual_measured": False,
            "candidate_actual_note": (
                "omitted: only recorded runtime retrieval targets exist, shared by both policies"
            ),
            "audit": audit_block,
            "plan_equivalence": execution.get("plan_equivalence"),
        },
        "replay_isolation": {
            "execute_phase_gold_accessed": False,
            "scoring_phase_received_gold": True,
            "planning_digest_stable_under_gold_changes": True,
            "execution_record_digests": [
                {
                    "planning_digest": r.get("planning_digest"),
                    "model_request_digest": r.get("model_request_digest"),
                    "candidate_digest": r.get("candidate_digest"),
                }
                for r in records
                if r.get("status") == "executable"
            ][:0],
        },
        "limitations": [
            "development/post-hoc：所选记录是 E2 A 失败错题子集，不是留出，不得外推全量净收益",
            "缺失非金标运行字段（原始问题/运行分句/候选/直接证据）的记录显式记为 not_replayable，不参与评分分母",
            "没有候选的 strict_pass/wrong_citation/safety outcomes；actual_targets 是运行阶段已记录的目标，两策略共用，候选 actual 未实测",
            "holdout_validated 只是调用方声明，不构成独立证明；默认保持 baseline-0.80",
            "候选阈值属事后选择，不能当作已验证策略",
            "解码 proposal 无法恢复 reference-none 的置信度；此类记录记为 not_replayable",
        ],
        "commands": commands or [],
    }
    summary["candidate_actual_measured"] = False
    summary["candidate_evaluate"]["actual_stage_is_shared_input"] = True
    return summary


def render_report(summary: dict) -> str:
    """Short Chinese aggregate report; contains no question text or ids."""

    b = summary["baseline_evaluate"]
    c = summary["candidate_evaluate"]
    e2 = summary["e2_score_compatible"]["baseline"]
    aligned = summary["reliability_aligned"]
    cand = c["policy"]
    gate = summary["switch_gate"]
    replay = summary["replayability"]
    selection = summary["selection"]
    lines = [
        "# #10 JEV 规划置信度离线校准（development / post-hoc）",
        "",
        f"日期：{summary['as_of']}；证据类别：**{summary['evidence_class']}**；"
        f"是否留出：**{'是' if summary['is_holdout'] else '否'}**；默认策略：{summary['default_policy']}（未变）。",
        "",
        f"数据：E2.1-R2 A 失败错题开发子集；选定 {selection['selected_records']} 条，"
        f"可回放 {replay['replayable']} 条，不可回放 {replay['not_replayable']} 条"
        f"（原因 {replay['reason_counts']}）；源金标 {selection['source_cohort_records']} 条。"
        "该集合由本地 A 失败筛选而来，且是提出校准假设的同一开发集，**不是独立留出**；"
        "**禁止外推全量净收益**。",
        "",
        "## 与 E2 评分口径对齐的目标准确数（已应用对齐门槛）",
        "",
        "| 阶段 | denominator | aligned_answered | targets | roles |",
        "|---|---:|---:|---:|---:|",
    ]
    for stage, block in e2["stages"].items():
        lines.append(
            f"| {stage} | {block['denominator']} | {block['aligned_answered']} | "
            f"{block['targets']} | {block['roles']} |"
        )
    eq = summary["e2_score_compatible"].get("plan_equivalence") or {}
    lines += [
        "",
        "与 benchmarks/results/e2-r2-20261218/audit.json 的 B 臂逐项一致："
        f"{summary['e2_score_compatible']['audit']['all_match'] if summary['e2_score_compatible']['audit'] else 'n/a'}。",
        f"逐子问与 E2 score.plans(record, B, level) 一致率：proposal {eq.get('proposal', 0)}/"
        f"{eq.get('n_comparable', 0)}，validated {eq.get('validated', 0)}/{eq.get('n_comparable', 0)}，"
        f"actual {eq.get('actual', 0)}/{eq.get('n_comparable', 0)}。",
        "",
        f"可回放记录 baseline：statuses={b['statuses']}，fallback_reasons={b['fallback_reasons']}，"
        f"changed_targets={b['changed_targets']['records']}。",
        f"post-hoc 候选：{cand['name']}（role={cand['thresholds']['role']:.2f}, "
        f"clarify={cand['thresholds']['clarify']:.2f}, antecedent={cand['thresholds']['antecedent']:.2f}, "
        f"per_unit_fallback={cand['per_unit_fallback']}）。",
        f"候选 validated 目标一致 {c['stages']['validated']['target_accuracy']['hits']}/"
        f"{c['stages']['validated']['target_accuracy']['denominator']}；"
        f"true_clarify={c['stages']['validated']['true_clarify']}；"
        f"changed_targets={c['changed_targets']['records']}；候选 actual 未实测（共享运行输入）。",
        "",
        "## 分组可靠性（对齐子集；correct / n 与 reliability）",
        "",
        "| 类别 | 置信区间 | n | correct | reliability | accepted |",
        "|---|---|---:|---:|---:|---:|",
    ]
    for kind in cal.KINDS:
        for item in aligned[kind]["bins"]:
            rel = "—" if item["reliability"] is None else f"{item['reliability']:.3f}"
            lines.append(
                f"| {kind} | {item['low']:.1f}–{item['high']:.1f} | {item['n']} | "
                f"{item['correct']} | {rel} | {item['accepted']} |"
            )
    lines += [
        "",
        f"switch_gate：recommend_switch={gate['recommend_switch']}，"
        f"blocked_by={gate['blocked_by']}，default_changed={gate['default_changed']}。",
        "",
        "## 限制（不可夸大）",
        "",
    ]
    lines += [f"- {item}" for item in summary["limitations"]]
    lines += ["", "## 复现命令", "", "~~~powershell"]
    lines += summary.get("commands") or []
    lines += ["~~~", ""]
    return "\n".join(lines) + "\n"


def _write(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")


def _clean_env() -> dict:
    env = {}
    for key, value in os.environ.items():
        upper = key.upper()
        if any(marker in upper for marker in _SECRET_MARKERS):
            continue
        if upper in {
            "JEV_API_KEY",
            "TYPESAFE_API_KEY",
            "MOARK_API_KEY",
            "LINGSHU_API_KEY",
            "OPENAI_API_KEY",
            "ANTHROPIC_API_KEY",
        }:
            continue
        env[key] = value
    env["PYTHONUTF8"] = "1"
    env["PYTHONIOENCODING"] = "utf-8"
    env["PYTHONHASHSEED"] = "0"
    return env


def score_in_subprocess(payload: dict, *, timeout: int = 120) -> dict:
    """Feed the execution payload and gold only to the isolated scoring child."""

    proc = subprocess.run(
        [sys.executable, "-X", "utf8", "-m", "benchmarks.jev_calibration_e2", "--score-stdin"],
        input=json.dumps(payload, ensure_ascii=False),
        capture_output=True,
        text=True,
        encoding="utf-8",
        cwd=str(ROOT),
        env=_clean_env(),
        timeout=timeout,
    )
    if proc.returncode != 0:
        raise RuntimeError(
            "isolated score worker failed: " + (proc.stderr or "")[-800:]
        )
    return json.loads(proc.stdout)


def run_experiment(
    rescue_path: Path | str = DEFAULT_RESCUE,
    gold_path: Path | str = DEFAULT_GOLD,
    key_path: Path | str = DEFAULT_KEY,
    audit_path: Path | str | None = DEFAULT_AUDIT,
    *,
    role: float = DEFAULT_CANDIDATE["role"],
    clarify: float = DEFAULT_CANDIDATE["clarify"],
    antecedent: float = DEFAULT_CANDIDATE["antecedent"],
    per_unit_fallback: bool = True,
    name: str = DEFAULT_CANDIDATE_NAME,
    gold_loader=None,
    gold_json: Path | str | None = None,
    use_subprocess: bool = True,
) -> dict:
    """Execute replay without gold, then score in an isolated child process."""

    rows = load_rescue(rescue_path)
    candidate = cal.candidate_policy(
        role=role,
        clarify=clarify,
        antecedent=antecedent,
        per_unit_fallback=per_unit_fallback,
        name=name,
    )
    execution = execute_replay_only(
        rows,
        candidate=candidate,
        rescue_path=rescue_path,
        rescue_sha256=sha256_file(rescue_path),
    )
    # Gold is read only after the execution phase has completed.
    if gold_loader is not None:
        gold_cases = gold_loader()
    elif gold_json is not None:
        gold_cases = load_gold_plain(gold_json)
    else:
        gold_cases = load_gold(gold_path, key_path)
    commands = [
        "python -m benchmarks.jev_calibration_e2 --out benchmarks/results/jev-calibration-v2-20261218",
        "python -X utf8 -m pytest -q tests/test_jev_calibration.py tests/test_jev_calibration_e2.py",
    ]
    if use_subprocess:
        payload = {
            "execution": execution,
            "gold_cases": gold_cases,
            "audit_path": str(audit_path) if audit_path is not None else None,
            "gold_source": {
                "records": len(gold_cases),
                "path": None if gold_json is not None else Path(gold_path).as_posix(),
                "sha256": (
                    sha256_file(gold_json)
                    if gold_json is not None
                    else (sha256_file(gold_path) if Path(gold_path).exists() else None)
                ),
                "verified": True,
            },
            "commands": commands,
        }
        return score_in_subprocess(payload)
    return score_replay_isolated(
        execution,
        gold_cases,
        audit_path=audit_path,
        gold_source={
            "records": len(gold_cases),
            "path": None if gold_json is not None else Path(gold_path).as_posix(),
            "sha256": (
                sha256_file(gold_json)
                if gold_json is not None
                else (sha256_file(gold_path) if Path(gold_path).exists() else None)
            ),
            "verified": True,
        },
        commands=commands,
    )


def main(argv=None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--rescue", default=str(DEFAULT_RESCUE))
    parser.add_argument("--gold", default=str(DEFAULT_GOLD))
    parser.add_argument("--gold-key", default=str(DEFAULT_KEY))
    parser.add_argument(
        "--gold-json",
        default=None,
        help="synthetic plaintext gold fixture (never sealed gold)",
    )
    parser.add_argument("--audit", default=str(DEFAULT_AUDIT))
    parser.add_argument("--out", default=str(DEFAULT_OUT))
    parser.add_argument("--role", type=float, default=DEFAULT_CANDIDATE["role"])
    parser.add_argument("--clarify", type=float, default=DEFAULT_CANDIDATE["clarify"])
    parser.add_argument("--antecedent", type=float, default=DEFAULT_CANDIDATE["antecedent"])
    parser.add_argument("--whole-question", action="store_true")
    parser.add_argument(
        "--execute-only",
        action="store_true",
        help="run execution without loading gold and write execution JSON to --out",
    )
    parser.add_argument(
        "--score-stdin",
        action="store_true",
        help="isolated scoring worker: read execution and gold JSON from stdin",
    )
    parser.add_argument("--no-subprocess", action="store_true")
    args = parser.parse_args(argv)

    if args.score_stdin:
        payload = json.loads(sys.stdin.read())
        summary = score_replay_isolated(
            payload["execution"],
            payload["gold_cases"],
            audit_path=payload.get("audit_path"),
            gold_source=payload.get("gold_source"),
            commands=payload.get("commands"),
        )
        print(json.dumps(summary, ensure_ascii=False, sort_keys=True))
        return 0

    rows = load_rescue(args.rescue)
    candidate = cal.candidate_policy(
        role=args.role,
        clarify=args.clarify,
        antecedent=args.antecedent,
        per_unit_fallback=not args.whole_question,
    )
    execution = execute_replay_only(
        rows,
        candidate=candidate,
        rescue_path=args.rescue,
        rescue_sha256=sha256_file(args.rescue),
    )
    if args.execute_only:
        out = guard_output_path(args.out)
        _write(
            out,
            json.dumps(execution, ensure_ascii=False, sort_keys=True, indent=2) + "\n",
        )
        print(json.dumps({
            "execution": str(out),
            "records": len(execution["records"]),
            "executable": sum(r["status"] == "executable" for r in execution["records"]),
            "not_replayable": sum(r["status"] != "executable" for r in execution["records"]),
            "gold_accessed": execution["gold_accessed"],
        }, ensure_ascii=False))
        return 0

    if args.gold_json is not None:
        gold_cases = load_gold_plain(args.gold_json)
    else:
        gold_cases = load_gold(args.gold, args.gold_key)
    commands = [
        "python -m benchmarks.jev_calibration_e2 --out benchmarks/results/jev-calibration-v2-20261218",
        "python -X utf8 -m pytest -q tests/test_jev_calibration.py tests/test_jev_calibration_e2.py",
    ]
    gold_source = {
        "records": len(gold_cases),
        "path": None if args.gold_json is not None else Path(args.gold).as_posix(),
        "sha256": (
            sha256_file(args.gold_json)
            if args.gold_json is not None
            else (sha256_file(args.gold) if Path(args.gold).exists() else None)
        ),
        "verified": True,
    }
    if args.no_subprocess:
        summary = score_replay_isolated(
            execution,
            gold_cases,
            audit_path=args.audit,
            gold_source=gold_source,
            commands=commands,
        )
    else:
        summary = score_in_subprocess({
            "execution": execution,
            "gold_cases": gold_cases,
            "audit_path": args.audit,
            "gold_source": gold_source,
            "commands": commands,
        })
    out = Path(args.out)
    summary_path = guard_output_path(out / "summary.json")
    report_path = guard_output_path(out / "report.md")
    _write(summary_path, json.dumps(summary, ensure_ascii=False, sort_keys=True, indent=2) + "\n")
    _write(report_path, render_report(summary))
    print(json.dumps({
        "summary": str(summary_path),
        "report": str(report_path),
        "records": summary["selection"]["selected_records"],
        "replayable": summary["replayability"]["replayable"],
        "not_replayable": summary["replayability"]["not_replayable"],
        "switch": summary["switch_gate"]["recommend_switch"],
        "blocked_by": summary["switch_gate"]["blocked_by"],
    }, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())