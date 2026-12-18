"""Offline development-set calibration from E2.1-R2 planning receipts (issue #10).

This is an offline, post-hoc analysis of the local E2.1-R2 rescue receipts
(74 failed E2 items, 2026-12-18).  It is a DEVELOPMENT set, not a
holdout: the same items motivated the calibration question and were selected
because the local baseline failed them.  Nothing here changes a runtime
default; the default remains baseline-0.80.

The converter produces jev-calibration/v1 samples consumed by
benchmarks.jev_calibration.  Only aggregate counts and hashes are written;
question text, gold text and entity labels never enter the output.

Run from the repository root (the runtime artefacts are private and are not
committed):

    python -m benchmarks.jev_calibration_e2 --out benchmarks/results/jev-calibration-20261218
"""

from __future__ import annotations

import argparse
import hashlib
import json
from collections import Counter
from pathlib import Path

from benchmarks import jev_calibration as cal

SCHEMA = "jev-calibration-e2/v1"
AS_OF = "2026-12-18"
EVIDENCE_CLASS = "development_post_hoc"
IS_HOLDOUT = False
DEFAULT_RESCUE = Path("runtime/e2-r2-1218/rescue.jsonl")
DEFAULT_GOLD = Path("runtime/e2-blind-1217/sealed/gold.jsonl.enc")
DEFAULT_KEY = Path("runtime/e2-blind-1217/private/gold.key")
DEFAULT_AUDIT = Path("benchmarks/results/e2-r2-20261218/audit.json")
DEFAULT_OUT = Path("benchmarks/results/jev-calibration-20261218")
DEFAULT_CANDIDATE_NAME = "posthoc-role050-clarify050-antecedent030-per-unit"

# Defaults are the post-hoc candidate shown in the audit; they are NOT a
# validated policy.  Keep them only so the experiment is repeatable.
DEFAULT_CANDIDATE = {"role": 0.50, "clarify": 0.50, "antecedent": 0.30}


class UnsupportedReceipt(ValueError):
    """A decoded proposal cannot be turned back into a faithful raw receipt."""


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def sha256_file(path: Path | str) -> str:
    return sha256_bytes(Path(path).read_bytes())


def digest(value) -> str:
    """The E2 replay text hash (benchmarks.e2_run.replay.digest)."""

    return sha256_bytes(
        json.dumps(value, sort_keys=True, ensure_ascii=False).encode()
    )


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


def _has_reference_cue(text: str) -> bool:
    # Same lexical cue as app.semantic_planning.payload / entity_roles.REF.
    from app.entity_roles import REF

    return bool(REF.search(text))


def _unit_targets(path_arms: dict) -> list[list[str]]:
    return [list(unit["targets"]) for unit in path_arms["units"]]


def build_sample(row: dict, gold_case: dict) -> dict:
    """Convert one E2.1-R2 rescue row plus its GoldCase into a v1 sample.

    The local plan used for replay must be the locally resolved plan: E2 stores
    the workflow's final local targets in arms.A.units[*].planned and its
    antecedent in arms.A.units[*].antecedent.  The raw local shape predates
    reference inheritance and loses 8 of the 74 reference cases if used.
    """

    if row.get("id") != gold_case.get("id"):
        raise ValueError("gold id mismatch")
    local = row.get("local") or []
    gold_units = gold_case.get("units") or []
    try:
        proposal_units = row["planning"]["proposal"]["units"]
    except (KeyError, TypeError) as exc:
        raise ValueError("missing decoded planning proposal") from exc
    if not (len(local) == len(gold_units) == len(proposal_units)):
        raise ValueError("unit count mismatch")
    arm_a = row["arms"]["A"]["units"]
    arm_b = row["arms"]["B"]["units"]
    if not (len(arm_a) == len(arm_b) == len(local)):
        raise ValueError("arm unit count mismatch")

    units = []
    gold_out = []
    for i, (local_unit, gold_unit) in enumerate(zip(local, gold_units)):
        has_reference = i > 0 and _has_reference_cue(gold_unit["text"])
        units.append({
            "mentions": [
                {"start": m[0], "end": m[1], "entity_id": m[2], "role": m[3]}
                for m in local_unit["mentions"]
            ],
            "targets": list(arm_a[i]["planned"]),
            "ambiguous": bool(local_unit["ambiguous"]),
            "antecedent": arm_a[i]["antecedent"],
            "has_reference": has_reference,
            "reference_cue": has_reference,
            "direct_evidence": bool(gold_unit.get("direct_options")),
            "query": gold_unit["text"],
            "candidates": [],
        })
        gold_out.append({
            "roles": [m["role"] for m in gold_unit["mentions"]],
            "clarify": gold_case.get("status") == "clarify",
            "antecedent": gold_unit.get("antecedent"),
            "targets": list(gold_unit.get("targets") or []),
        })

    answers = {}
    for i, (local_unit, proposal) in enumerate(zip(local, proposal_units)):
        roles = proposal.get("roles") or []
        if len(roles) != len(local_unit["mentions"]):
            raise ValueError("proposal role count mismatch")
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
        if units[i]["has_reference"]:
            if proposal.get("antecedent") is None:
                # Production decode() erases the confidence of a
                # high-confidence "none" answer, so it cannot be replayed
                # faithfully from the decoded proposal.  This dataset has no
                # such case (12/12 references resolve).
                raise UnsupportedReceipt(
                    "reference none confidence is not recoverable from proposal"
                )
            answers[f"ref{i}"] = {
                "type": "choice",
                "choice": f"unit{proposal['antecedent']}",
                "confidence": proposal["antecedent_confidence"],
            }

    return {
        "id": row["id"],
        "group": gold_case.get("group"),
        "units": units,
        "gold": {"units": gold_out},
        "receipt": {"model": cal.MODEL, "answers": answers},
        "actual_targets": _unit_targets({"units": arm_b}),
    }


def build_samples(rows: list[dict], gold_cases: list[dict]) -> list[dict]:
    gold_by_id = {case["id"]: case for case in gold_cases}
    if len(gold_by_id) != len(gold_cases):
        raise ValueError("duplicate gold ids")
    samples = []
    for row in rows:
        gold_case = gold_by_id.get(row["id"])
        if gold_case is None:
            raise ValueError("missing gold case for rescue row")
        samples.append(build_sample(row, gold_case))
    if len(samples) != len(rows):
        raise ValueError("sample count mismatch")
    return samples


def alignment(rows: list[dict], gold_cases: list[dict]) -> dict[str, bool]:
    """E2 score.measure alignment: text hash and mention triples equal gold."""

    gold_by_id = {case["id"]: case for case in gold_cases}
    out = {}
    for row in rows:
        gold_units = gold_by_id[row["id"]]["units"]
        local = row["local"]
        out[row["id"]] = len(local) == len(gold_units) and all(
            unit["text_hash"] == digest(gold_unit["text"])
            and [[m[0], m[1], m[2]] for m in unit["mentions"]]
            == [
                [m["start"], m["end"], m["entity"]]
                for m in gold_unit["mentions"]
            ]
            for unit, gold_unit in zip(local, gold_units)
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
            if gold_case["status"] != "answered":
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
    out["denominator"] = stages_out["proposal"]["denominator"]
    out["aligned_answered"] = stages_out["proposal"]["aligned_answered"]
    out["stages"] = stages_out
    return out


def plan_equivalence(samples, runs, rows) -> dict:
    """Check every replay stage equals the official E2 score.plans(B) output."""

    from benchmarks.e2_run import score as e2_score

    by_id = {row["id"]: row for row in rows}
    matched = {"proposal": 0, "validated": 0, "actual": 0}
    levels = {"proposal": "raw", "validated": "validated", "actual": "actual"}
    for sample, run in zip(samples, runs):
        for stage, level in levels.items():
            planned = e2_score.plans(by_id[sample["id"]], "B", level)
            units = run["stages"][stage]["units"]
            left = [
                (list(u.get("targets") or []), u.get("antecedent"), list(u.get("roles") or []))
                for u in units
            ]
            right = [
                (
                    list(u.get("targets") or []),
                    u.get("antecedent"),
                    [m[3] for m in u.get("mentions") or []],
                )
                for u in planned
            ]
            matched[stage] += int(left == right)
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


def make_summary(
    rows: list[dict],
    gold_cases: list[dict],
    samples: list[dict],
    aligned: dict[str, bool],
    comparison: dict,
    baseline_runs: list[dict],
    candidate_runs: list[dict],
    candidate: cal.Policy,
    *,
    rescue_path: Path | str = DEFAULT_RESCUE,
    gold_path: Path | str = DEFAULT_GOLD,
    audit_path: Path | str | None = DEFAULT_AUDIT,
    commands: list[str] | None = None,
) -> dict:
    """Aggregate-only, deterministic summary.  Contains no question text or ids."""

    from benchmarks import jev_calibration as cal_module

    gold_by_id = {case["id"]: case for case in gold_cases}
    e2_compat = e2_score_compatible(samples, baseline_runs, aligned, gold_cases)
    plan_equivalence_counts = plan_equivalence(samples, baseline_runs, rows)
    # No candidate actual outcome exists: the B-arm actual targets are shared by
    # both replays and must not be reported as a candidate measurement.
    candidate_e2 = e2_score_compatible(
        samples, candidate_runs, aligned, gold_cases, stages=("proposal", "validated")
    )

    audit_block = None
    if audit_path is not None and Path(audit_path).exists():
        audit = json.loads(Path(audit_path).read_text("utf-8"))
        audit_block = audit_consistent(e2_compat, audit)

    # Aligned subset is the reliability view that matches E2's mention rule.
    aligned_samples = [s for s in samples if aligned.get(s["id"], False)]
    aligned_base = cal.evaluate(aligned_samples, cal.BASELINE_POLICY)
    aligned_candidate = cal.evaluate(aligned_samples, candidate)

    status_counts = Counter(gold_by_id[s["id"]]["status"] for s in samples)
    group_counts = Counter(gold_by_id[s["id"]]["group"] for s in samples)

    summary = {
        "schema": SCHEMA,
        "as_of": AS_OF,
        "evidence_class": EVIDENCE_CLASS,
        "is_holdout": IS_HOLDOUT,
        "default_policy": cal.BASELINE_NAME,
        "default_changed": False,
        "sources": {
            "rescue": {
                "path": Path(rescue_path).as_posix(),
                "sha256": sha256_file(rescue_path),
                "records": len(rows),
            },
            "gold": {
                "ciphertext_sha256": sha256_file(gold_path),
                "records": len(gold_cases),
            },
            "code": {
                "jev_calibration_sha256": sha256_file(cal_module.__file__),
                "converter_sha256": sha256_file(__file__),
                "candidate_name": candidate.name,
                "candidate_fingerprint": candidate.fingerprint,
                "baseline_fingerprint": cal.BASELINE_POLICY.fingerprint,
            },
        },
        "cohort": {
            "records": len(samples),
            "units": sum(len(s["units"]) for s in samples),
            "gold_status": dict(sorted(status_counts.items())),
            "groups": dict(sorted(group_counts.items())),
            "mention_aligned_records": sum(bool(v) for v in aligned.values()),
            "mention_unaligned_records": sum(not bool(v) for v in aligned.values()),
            "decisions": {
                "role": sum(1 for s in samples for u in s["units"] for _ in u["mentions"]),
                "clarify": sum(len(s["units"]) for s in samples),
                "antecedent": sum(
                    1 for s in samples for u in s["units"] if u["has_reference"]
                ),
            },
        },
        "baseline_evaluate_74": _public(cal.evaluate(samples, cal.BASELINE_POLICY)),
        "candidate_evaluate_74": _public(comparison["candidate"]),
        "reliability_aligned_70": _reliability(aligned_base),
        "candidate_reliability_aligned_70": _reliability(aligned_candidate),
        "paired": comparison["paired"],
        "outcome_coverage": comparison["outcome_coverage"],
        "receipt_reuse": comparison["receipt_reuse"],
        "switch_gate": cal.switch_decision(comparison, holdout_validated=False),
        "e2_score_compatible": {
            "rule": "gold.status == answered; E2 text_hash + mention-triple alignment gate",
            "baseline": e2_compat,
            "candidate": candidate_e2,
            "candidate_actual_measured": False,
            "candidate_actual_note": "omitted: only recorded B-arm actual targets exist, shared by both policies",
            "audit": audit_block,
            "plan_equivalence": plan_equivalence_counts,
        },
        "limitations": [
            "development/post-hoc：74 条是促成校准的 E2 A 失败子集，不是留出",
            "没有候选的 strict_pass/wrong_citation/safety outcomes；actual_targets 是已记录的 B 臂目标，两策略共用，候选 actual 未实测",
            "holdout_validated 只是调用方声明，不构成独立证明",
            "候选阈值属事后选择，不能当作已验证策略",
            "reliability_aligned_70 是描述性子集；74 条中 4 条 mention 未与金标对齐",
            "解码 proposal 无法恢复 reference-none 的置信度",
        ],
        "commands": commands or [],
    }
    summary["candidate_actual_measured"] = False
    summary["candidate_evaluate_74"]["actual_stage_is_shared_input"] = True
    return summary


def render_report(summary: dict) -> str:
    """Short Chinese aggregate report; contains no question text or ids."""

    b = summary["baseline_evaluate_74"]
    c = summary["candidate_evaluate_74"]
    e2 = summary["e2_score_compatible"]["baseline"]
    aligned = summary["reliability_aligned_70"]
    cand = c["policy"]
    gate = summary["switch_gate"]
    lines = [
        "# #10 JEV 规划置信度离线校准（development / post-hoc）",
        "",
        f"日期：{summary['as_of']}；证据类别：**{summary['evidence_class']}**；"
        f"是否留出：**{'是' if summary['is_holdout'] else '否'}**；默认策略：{summary['default_policy']}（未变）。",
        "",
        "数据：runtime/e2-r2-1218/rescue.jsonl 的 E2.1-R2 失败题开发集；"
        f"{summary['cohort']['records']} 题 / {summary['cohort']['units']} 子问；"
        f"金标状态 {summary['cohort']['gold_status']}；"
        f"mention 对齐 {summary['cohort']['mention_aligned_records']}/74。"
        "该集合由本地 A 失败筛选而来，且是提出校准假设的同一开发集，**不是独立留出**。",
        "",
        "## 与 E2 评分口径对齐的目标准确数（69 道 answered，已应用对齐门槛）",
        "",
        "| 阶段 | targets | roles |",
        "|---|---:|---:|",
        f"| proposal | {e2['stages']['proposal']['targets']} | {e2['stages']['proposal']['roles']} |",
        f"| validated | {e2['stages']['validated']['targets']} | {e2['stages']['validated']['roles']} |",
        f"| actual | {e2['stages']['actual']['targets']} | {e2['stages']['actual']['roles']} |",
        "",
        "与 benchmarks/results/e2-r2-20261218/audit.json 的 B 臂逐项一致："
        f"{summary['e2_score_compatible']['audit']['all_match'] if summary['e2_score_compatible']['audit'] else 'n/a'}。",
        "逐子问与 E2 score.plans(record, B, level) 一致率：proposal "
        f"{summary['e2_score_compatible']['plan_equivalence']['proposal']}/74，validated "
        f"{summary['e2_score_compatible']['plan_equivalence']['validated']}/74，actual "
        f"{summary['e2_score_compatible']['plan_equivalence']['actual']}/74。",
        "",
        "全 74 题模块回放 baseline："
        f"statuses={b['statuses']}，fallback_reasons={b['fallback_reasons']}，"
        f"changed_targets={b['changed_targets']['records']}。",
        f"post-hoc 候选：{cand['name']}（role={cand['thresholds']['role']:.2f}, "
        f"clarify={cand['thresholds']['clarify']:.2f}, antecedent={cand['thresholds']['antecedent']:.2f}, "
        f"per_unit_fallback={cand['per_unit_fallback']}）。",
        f"候选 validated 目标一致 {c['stages']['validated']['target_accuracy']['hits']}/"
        f"{c['stages']['validated']['target_accuracy']['denominator']}（模块全74口径）；"
        "评分对齐口径（69 answered）validated 目标 "
        f"{e2['stages']['validated']['targets']}→"
        f"{summary['e2_score_compatible']['candidate']['stages']['validated']['targets']}；"
        f"paired validated={summary['paired']['validated']}；"
        f"true_clarify={c['stages']['validated']['true_clarify']}；"
        f"changed_targets={c['changed_targets']['records']}；候选 actual 未实测（共享 B 臂输入）。",
        "",
        "## 分组可靠性（对齐 70 题；correct / n 与 reliability）",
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
) -> dict:
    rows = load_rescue(rescue_path)
    gold_cases = load_gold(gold_path, key_path)
    samples = build_samples(rows, gold_cases)
    aligned = alignment(rows, gold_cases)
    candidate = cal.candidate_policy(
        role=role,
        clarify=clarify,
        antecedent=antecedent,
        per_unit_fallback=per_unit_fallback,
        name=name,
    )
    comparison = cal.compare(samples, candidate)
    baseline_runs = [cal.replay(sample, cal.BASELINE_POLICY) for sample in samples]
    candidate_runs = [cal.replay(sample, candidate) for sample in samples]
    commands = [
        "python -m benchmarks.jev_calibration_e2 --out benchmarks/results/jev-calibration-20261218",
        "python -m pytest -q tests/test_jev_calibration.py tests/test_jev_calibration_e2.py",
    ]
    summary = make_summary(
        rows,
        gold_cases,
        samples,
        aligned,
        comparison,
        baseline_runs,
        candidate_runs,
        candidate,
        rescue_path=rescue_path,
        gold_path=gold_path,
        audit_path=audit_path,
        commands=commands,
    )
    return summary


def main(argv=None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--rescue", default=str(DEFAULT_RESCUE))
    parser.add_argument("--gold", default=str(DEFAULT_GOLD))
    parser.add_argument("--gold-key", default=str(DEFAULT_KEY))
    parser.add_argument("--audit", default=str(DEFAULT_AUDIT))
    parser.add_argument("--out", default=str(DEFAULT_OUT))
    parser.add_argument("--role", type=float, default=DEFAULT_CANDIDATE["role"])
    parser.add_argument("--clarify", type=float, default=DEFAULT_CANDIDATE["clarify"])
    parser.add_argument("--antecedent", type=float, default=DEFAULT_CANDIDATE["antecedent"])
    parser.add_argument("--whole-question", action="store_true")
    args = parser.parse_args(argv)

    summary = run_experiment(
        args.rescue,
        args.gold,
        args.gold_key,
        args.audit,
        role=args.role,
        clarify=args.clarify,
        antecedent=args.antecedent,
        per_unit_fallback=not args.whole_question,
    )
    out = Path(args.out)
    summary_path = out / "summary.json"
    report_path = out / "report.md"
    _write(summary_path, json.dumps(summary, ensure_ascii=False, sort_keys=True, indent=2) + "\n")
    _write(report_path, render_report(summary))
    print(json.dumps({
        "summary": str(summary_path),
        "report": str(report_path),
        "records": summary["cohort"]["records"],
        "baseline_validated_targets": summary["e2_score_compatible"]["baseline"]["stages"]["validated"]["targets"],
        "candidate_validated_targets": summary["e2_score_compatible"]["candidate"]["stages"]["validated"]["targets"],
        "switch": summary["switch_gate"]["recommend_switch"],
        "blocked_by": summary["switch_gate"]["blocked_by"],
    }, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
