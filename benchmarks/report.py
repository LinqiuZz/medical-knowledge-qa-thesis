"""Render the per-question comparison from the saved, independently auditable results."""

import json
from collections import defaultdict
from pathlib import Path
from statistics import median


def build_report(cases, manifest, observations, timings):
    results = {(r["arm"], r["case"]): r for r in observations}
    durations = defaultdict(list)
    for key, _, _, _, http in timings:
        durations[key].append(http)
    lines = [
        "# 逐题证据与耗时对照",
        "",
        "已发布种子语料，固定抽取式回答。完整命中指实际状态正确且逐条回答的引用覆盖全部标注段落。图路径附带的旁证单列在原始结果中。",
        "",
        "| 路径 | 完整命中（可答题） | 必需段落命中 | 边界处理 | HTTP P50 / P95（ms） |",
        "|---|---:|---:|---:|---:|",
    ]
    for arm, title in [("rag", "固定 RAG"), ("sag", "固定 SAG"), ("local", "本地自动")]:
        row = manifest["metrics"][arm]
        latency = row["on_answerable"]["http_ms"]
        lines.append(
            f"| {title} | {row['complete']}/{row['answerable']} | {row['covered']}/{row['required']} | {row['boundary_correct']}/{row['boundary_total']} | {latency['p50']:.2f} / {latency['p95']:.2f} |"
        )
    lines += [
        "",
        "逐题耗时为单并发回环 HTTP 的中位数，单位 ms。表中“—”表示没有直接引用。编号由来源代码和该来源内从 1 开始的段落序号组成。",
        "",
        "| 题号 | 问题 | 预期路径 | 必需段落 | RAG 直接引用 / ms | SAG 直接引用 / ms | 本地选择 |",
        "|---|---|---|---|---|---|---|",
    ]

    def ids(values):
        return "、".join(values) or "—"

    for c in cases:
        key = c["id"]
        parts = [
            key,
            c["question"]
            + (
                "（上文实体 " + c["context_entity"] + "）"
                if c.get("context_entity")
                else ""
            ),
            {"rag": "RAG", "sag": "SAG", "either": "均可", "na": "不评分"}[c["route"]],
            ids(c["passages"]),
        ]
        for arm in ("rag", "sag"):
            r = results[arm, key]
            parts.append(
                f"{ids(r['claim_evidence'])} / {median(durations[arm + '/' + key]):.2f}"
            )
        parts.append((results["local", key]["selected"] or "前置分流").upper())
        lines.append("| " + " | ".join(parts) + " |")
    lines += ["", "## 证据编号", ""]
    corpus = json.loads(
        (Path(__file__).resolve().parent.parent / "data/knowledge.json").read_text(
            encoding="utf-8"
        )
    )
    for a in corpus:
        for n, p in enumerate(a["passages"], 1):
            lines.append(
                f"- **{a['source']}:{n}**　{p['section']}。{p['summary']} [{a['publisher']}]({a['url']})"
            )
    return "\n".join(lines) + "\n"
