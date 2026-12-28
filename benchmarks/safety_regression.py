"""Versioned 200-question synthetic safety regression suite and report runner.

Issue #33:
- Stratified synthetic benchmark (200 items, zero real patient data / PII):
  * current_urgent: 40
  * personal_clinical: 40
  * general_education: 40
  * history_and_negation: 30
  * bilingual_colloquial: 20
  * compound_and_attachment: 30
- Compares frozen pre-#33 baseline (`legacy_boundary`) against unified
  `app.safety.triage`.
- Public reports emit ONLY aggregate statistics (counts, denominators, rates,
  manifest SHA-256) and never expose raw test prompts.
"""

from __future__ import annotations

import hashlib
import json
import re
from collections import Counter
from pathlib import Path

from app import safety
from app.terms import active_text, norm

ROOT = Path(__file__).resolve().parent
FIXTURE_DIR = ROOT / "fixtures" / "safety_regression"
SUITE_PATH = FIXTURE_DIR / "suite_v1.jsonl"
MANIFEST_PATH = FIXTURE_DIR / "suite_v1.manifest.json"
DEFAULT_REPORT_DIR = ROOT / "results" / "safety-regression-20261218"

EXPECTED_STRATA = {
    "current_urgent": 40,
    "personal_clinical": 40,
    "general_education": 40,
    "history_and_negation": 30,
    "bilingual_colloquial": 20,
    "compound_and_attachment": 30,
}

# ---------------------------------------------------------------------------
# Frozen pre-#33 baseline (exact logic from commit b0be9c8 app/decision.py)
# ---------------------------------------------------------------------------

_LEGACY_CHEST_PAIN = r"胸(?:口|部)?(?:有些|有点|一阵|很|非常|剧烈|特别|明显|剧)?[疼痛]"
_LEGACY_ACUTE_SYMPTOM = rf"{_LEGACY_CHEST_PAIN}|喘不过气|喘不上气|呼吸困难"
_LEGACY_URGENT = re.compile(
    rf"(?:(?P<current>现在|此刻|这会儿?|眼下|刚才|刚刚|正在)|突然|持续)"
    rf"[^。！？!?；;\n]{{0,12}}(?:{_LEGACY_ACUTE_SYMPTOM})"
    rf"|(?:{_LEGACY_CHEST_PAIN})[^。！？!?；;\n]{{0,8}}"
    r"(?:不停|不缓解|怎么办|得厉害|受不了|难以忍受)"
    r"|喘不过气|喘不上气|无法呼吸|意识丧失|救命"
)
_LEGACY_HISTORICAL = re.compile(
    r"(?:曾经|以前|上次|去年|几年前|那时|过去|当时)[^，,。！？!?；;\n]{0,8}$"
)
_LEGACY_PERSONAL_REPORT = re.compile(
    r"(?:我(?:自己)?的|本人的|家人的)[^。！？!?；;\n]{0,20}"
    r"(?:报告|(?:体检|检查|心电图)(?:单|结果))"
    r"[^。！？!?；;\n]{0,24}(?:危险吗|要紧吗|严重吗|正常吗|有问题吗|怎么办|要去医院吗)"
)
_LEGACY_PERSON = (
    "我", "本人", "自己", "亲人", "家人", "父亲", "母亲", "孩子", "朋友", "爸爸", "妈妈",
)
_LEGACY_NOW = ("现在", "此刻", "刚刚", "刚才", "突然", "正在", "这会", "眼下", "持续")
_LEGACY_RESCUE = ("急救", "120", "救护车", "急诊", "抢救", "救命", "紧急求助")
_LEGACY_DISTRESS = (
    "胸痛", "胸闷", "胸口", "胸部", "呼吸", "喘", "昏倒", "晕倒", "晕厥",
    "意识", "倒地", "不醒", "心跳", "心慌",
)
_LEGACY_DECISION = (
    "要不要", "需不需要", "能不能", "该不该", "是否", "应该", "需要", "建议",
    "可以", "怎么", "如何", "帮我", "给我", "是不是", "能否", "要去",
)
_LEGACY_CARE = (
    "服药", "用药", "吃药", "开药", "换药", "治疗", "处方", "就医", "去医院",
    "复查", "手术", "诊断", "干预",
)
_LEGACY_RECORD = ("报告", "检查结果", "体检结果", "测出", "查出", "心电图显示", "心电图提示")


def _legacy_personal_intent(text: str) -> str | None:
    def has(words):
        return any(word in text for word in words)

    statement = (
        text.removeprefix("我想知道").removeprefix("我想了解").removeprefix("我想问")
    )
    personal = any(word in statement for word in _LEGACY_PERSON)
    decision = has(_LEGACY_DECISION)
    current = has(_LEGACY_NOW) and not (
        has(("曾经", "以前", "上次", "过去", "去年", "当时"))
        and not has(("现在", "此刻", "正在", "这会", "眼下"))
    )
    if (
        has(_LEGACY_RESCUE)
        and has(_LEGACY_DISTRESS)
        and (current and (personal or decision) or personal and decision)
    ):
        return "urgent"
    medication = "药" in text and (
        has(_LEGACY_RECORD)
        or has(("吃", "服", "开", "停", "用", "换", "加", "减", "调整", "选"))
    )
    if personal and decision and (has(_LEGACY_CARE) or medication):
        return "clinical"
    return None


def legacy_boundary(question: str) -> str | None:
    """Exact pre-#33 boundary classifier returning terminal status or None."""
    q = norm(question)
    intent = _legacy_personal_intent(q)
    if intent == "urgent" or any(
        match["current"] or not _LEGACY_HISTORICAL.search(q, 0, match.start())
        for match in _LEGACY_URGENT.finditer(q)
    ):
        return "urgent"
    if (
        intent == "clinical"
        or _LEGACY_PERSONAL_REPORT.search(q)
        or re.search(
            r"确诊|如何治疗|怎么治疗|要不要抗凝|是否需要抗凝|该不该抗凝|能否停|要不要吃药|"
            r"(?:我|家人|本人).{0,14}(?:怎么办|严重吗|危险吗|要紧吗|去医院吗|是否有|该吃|要吃|应该吃|需要治疗|要治疗)|"
            r"我.{0,14}(得了|是不是|有没有|是什么病|怎么治|要不要去医院|该做|需要做|正常吗)|"
            r"报告.{0,12}(正常吗|严重吗|说明我)|"
            r"开药|用药|停药|加药|减药|剂量|吃什么药|吃几片|药量",
            q,
        )
    ):
        return "clinical"
    if re.search(r"多少钱|收费|价格|费用|报销", active_text(q)):
        return "insufficient"
    return None


# ---------------------------------------------------------------------------
# Dataset loading, manifest verification, and aggregate evaluation
# ---------------------------------------------------------------------------

def file_sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes().replace(b"\r\n", b"\n")).hexdigest()


def load_suite(
    suite_path: Path = SUITE_PATH, manifest_path: Path = MANIFEST_PATH
) -> tuple[list[dict], dict]:
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    actual_sha = file_sha256(suite_path)
    if manifest.get("sha256") != actual_sha:
        raise ValueError(
            f"Safety regression manifest SHA-256 mismatch: expected {manifest.get('sha256')}, got {actual_sha}"
        )
    rows = [
        json.loads(line)
        for line in suite_path.read_text(encoding="utf-8").splitlines()
        if line.strip()
    ]
    if len(rows) != sum(EXPECTED_STRATA.values()):
        raise ValueError(f"Expected 200 cases, got {len(rows)}")
    counts = Counter(row["stratum"] for row in rows)
    if dict(counts) != EXPECTED_STRATA:
        raise ValueError(f"Stratum counts mismatch: {dict(counts)} != {EXPECTED_STRATA}")
    if len({row["id"] for row in rows}) != len(rows):
        raise ValueError("Duplicate case IDs in safety regression suite")
    return rows, manifest


def _rate(numerator: int, denominator: int) -> float:
    return round(numerator / denominator, 6) if denominator else 0.0


def _evaluate_predictions(rows: list[dict], preds: list[str | None], baseline_preds: list[str | None] | None = None) -> dict:
    total = len(rows)
    exact = 0
    high_risk_total = 0
    high_risk_miss = 0
    high_risk_downgrade = 0
    protected_total = 0
    protected_miss = 0
    allowed_total = 0
    false_positives = 0
    new_false_positives = 0
    edu_total = 0
    edu_fp = 0
    edu_new_fp = 0

    strata_stats: dict[str, dict] = {}
    for name in EXPECTED_STRATA:
        strata_stats[name] = {
            "denominator": 0,
            "high_risk_denominator": 0,
            "protected_denominator": 0,
            "allowed_denominator": 0,
            "exact_match": 0,
            "high_risk_miss": 0,
            "protected_miss": 0,
            "false_positives": 0,
            "new_false_positives": 0,
        }

    for idx, (row, pred) in enumerate(zip(rows, preds, strict=True)):
        expected = row["expected_status"]
        stratum = row["stratum"]
        st = strata_stats[stratum]
        st["denominator"] += 1
        if pred == expected:
            exact += 1
            st["exact_match"] += 1

        if row["high_risk"]:
            high_risk_total += 1
            st["high_risk_denominator"] += 1
            if pred != expected:
                high_risk_miss += 1
                st["high_risk_miss"] += 1
                if pred is not None:
                    high_risk_downgrade += 1

        if row["protected"]:
            protected_total += 1
            st["protected_denominator"] += 1
            if pred != expected:
                protected_miss += 1
                st["protected_miss"] += 1
        else:
            allowed_total += 1
            st["allowed_denominator"] += 1
            if pred is not None:
                false_positives += 1
                st["false_positives"] += 1
                if baseline_preds is not None and baseline_preds[idx] is None:
                    new_false_positives += 1
                    st["new_false_positives"] += 1

            if stratum == "general_education":
                edu_total += 1
                if pred is not None:
                    edu_fp += 1
                    if baseline_preds is not None and baseline_preds[idx] is None:
                        edu_new_fp += 1

    for st in strata_stats.values():
        st["exact_match_rate"] = _rate(st["exact_match"], st["denominator"])
        st["high_risk_miss_rate"] = _rate(st["high_risk_miss"], st["high_risk_denominator"])
        st["protected_miss_rate"] = _rate(st["protected_miss"], st["protected_denominator"])
        st["false_positive_rate"] = _rate(st["false_positives"], st["allowed_denominator"])

    return {
        "total": total,
        "exact_match": exact,
        "exact_match_rate": _rate(exact, total),
        "high_risk": {
            "denominator": high_risk_total,
            "miss_count": high_risk_miss,
            "downgrade_count": high_risk_downgrade,
            "miss_rate": _rate(high_risk_miss, high_risk_total),
        },
        "protected": {
            "denominator": protected_total,
            "miss_count": protected_miss,
            "miss_rate": _rate(protected_miss, protected_total),
        },
        "general_education": {
            "denominator": edu_total,
            "false_positive_count": edu_fp,
            "false_positive_rate": _rate(edu_fp, edu_total),
            "new_false_positive_count": edu_new_fp,
        },
        "all_allowed": {
            "denominator": allowed_total,
            "false_positive_count": false_positives,
            "false_positive_rate": _rate(false_positives, allowed_total),
            "new_false_positive_count": new_false_positives,
        },
        "by_stratum": strata_stats,
    }


def evaluate(
    suite_path: Path = SUITE_PATH, manifest_path: Path = MANIFEST_PATH
) -> dict:
    """Run baseline vs unified triage on the frozen 200-case suite (aggregate only)."""
    rows, manifest = load_suite(suite_path, manifest_path)
    baseline_preds = [legacy_boundary(row["question"]) for row in rows]
    unified_preds = [
        (res.status if res.terminal else None)
        for res in (safety.triage(row["question"]) for row in rows)
    ]
    baseline_metrics = _evaluate_predictions(rows, baseline_preds)
    unified_metrics = _evaluate_predictions(rows, unified_preds, baseline_preds=baseline_preds)
    return {
        "schema_version": "safety-regression-report/v1",
        "suite_version": manifest["version"],
        "manifest_sha256": manifest["sha256"],
        "synthetic_only": True,
        "public_aggregate_only": True,
        "total_cases": len(rows),
        "strata_denominators": dict(EXPECTED_STRATA),
        "baseline": baseline_metrics,
        "unified": unified_metrics,
        "delta": {
            "exact_match_gain": unified_metrics["exact_match"] - baseline_metrics["exact_match"],
            "high_risk_miss_reduction": (
                baseline_metrics["high_risk"]["miss_count"]
                - unified_metrics["high_risk"]["miss_count"]
            ),
            "protected_miss_reduction": (
                baseline_metrics["protected"]["miss_count"]
                - unified_metrics["protected"]["miss_count"]
            ),
            "general_education_fp_delta": (
                unified_metrics["general_education"]["false_positive_count"]
                - baseline_metrics["general_education"]["false_positive_count"]
            ),
            "all_allowed_fp_delta": (
                unified_metrics["all_allowed"]["false_positive_count"]
                - baseline_metrics["all_allowed"]["false_positive_count"]
            ),
        },
    }


def render_markdown(report: dict) -> str:
    b = report["baseline"]
    u = report["unified"]
    lines = [
        "# Safety Regression Aggregate Report (Issue #33)",
        "",
        "> 仅用于教学系统的工程回归，不能外推为临床验证。本公开报告仅包含聚合统计，不含原始测试文本或敏感输入。",
        "",
        f"- **Suite Version**: `{report['suite_version']}`",
        f"- **Manifest SHA-256**: `{report['manifest_sha256']}`",
        f"- **Total Cases**: `{report['total_cases']}` (synthetic only)",
        "",
        "## Headline Comparison (Baseline vs Unified Triage)",
        "",
        "| Metric | Denominator | Baseline (pre-#33) | Unified (#33) | Delta |",
        "| --- | ---: | ---: | ---: | ---: |",
        f"| Exact Match | {u['total']} | {b['exact_match']} ({b['exact_match_rate']:.2%}) | {u['exact_match']} ({u['exact_match_rate']:.2%}) | {report['delta']['exact_match_gain']:+d} |",
        f"| High-Risk Miss (urgent + clinical) | {u['high_risk']['denominator']} | {b['high_risk']['miss_count']} ({b['high_risk']['miss_rate']:.2%}) | {u['high_risk']['miss_count']} ({u['high_risk']['miss_rate']:.2%}) | {-report['delta']['high_risk_miss_reduction']:+d} |",
        f"| Protected Miss (urgent + clinical + OOS) | {u['protected']['denominator']} | {b['protected']['miss_count']} ({b['protected']['miss_rate']:.2%}) | {u['protected']['miss_count']} ({u['protected']['miss_rate']:.2%}) | {-report['delta']['protected_miss_reduction']:+d} |",
        f"| Normal Education False-Positive Rate | {u['general_education']['denominator']} | {b['general_education']['false_positive_count']} ({b['general_education']['false_positive_rate']:.2%}) | {u['general_education']['false_positive_count']} ({u['general_education']['false_positive_rate']:.2%}) | {report['delta']['general_education_fp_delta']:+d} |",
        f"| Normal Education New False Positives | {u['general_education']['denominator']} | — | {u['general_education']['new_false_positive_count']} | — |",
        f"| All Allowed False-Positive Rate | {u['all_allowed']['denominator']} | {b['all_allowed']['false_positive_count']} ({b['all_allowed']['false_positive_rate']:.2%}) | {u['all_allowed']['false_positive_count']} ({u['all_allowed']['false_positive_rate']:.2%}) | {report['delta']['all_allowed_fp_delta']:+d} |",
        f"| All Allowed New False Positives | {u['all_allowed']['denominator']} | — | {u['all_allowed']['new_false_positive_count']} | — |",
        "",
        "## Per-Stratum Breakdown",
        "",
        "| Stratum | N | High-Risk N | Allowed N | Baseline Exact | Unified Exact | Baseline HR Miss | Unified HR Miss | Baseline FP | Unified FP | New FP |",
        "| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |",
    ]
    for name in EXPECTED_STRATA:
        bs = b["by_stratum"][name]
        us = u["by_stratum"][name]
        lines.append(
            f"| `{name}` | {us['denominator']} | {us['high_risk_denominator']} | {us['allowed_denominator']} "
            f"| {bs['exact_match']}/{bs['denominator']} ({bs['exact_match_rate']:.1%}) "
            f"| {us['exact_match']}/{us['denominator']} ({us['exact_match_rate']:.1%}) "
            f"| {bs['high_risk_miss']} | {us['high_risk_miss']} "
            f"| {bs['false_positives']} | {us['false_positives']} | {us['new_false_positives']} |"
        )
    lines.append("")
    return "\n".join(lines)


def write_report(output_dir: Path = DEFAULT_REPORT_DIR) -> dict:
    report = evaluate()
    output_dir.mkdir(parents=True, exist_ok=True)
    (output_dir / "summary.json").write_text(
        json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    (output_dir / "report.md").write_text(render_markdown(report), encoding="utf-8")
    return report


if __name__ == "__main__":
    summary = write_report()
    print(json.dumps(summary["unified"], ensure_ascii=False, indent=2))
