"""Read-only admin evaluation dashboard data over local reports and Langfuse."""

import csv
import io
import json
import math
import os
import re
import statistics
from collections import Counter, defaultdict
from datetime import UTC, datetime
from pathlib import Path

from . import observability

ROOT = Path(__file__).resolve().parents[1]
REPORT = ROOT / "benchmarks" / "results" / "independent-v2" / "run.json"
HISTORY = REPORT.with_name("history.json")
MAX_OBSERVATIONS = 2000
MAX_SCORES = 5000
EXPORT_KEYS = (
    "dataset",
    "generated_at",
    "rounds",
    "settings",
    "arms",
    "missing",
    "langfuse",
)


def _timing(values):
    values = [value for value in values if isinstance(value, (int, float))]
    if not values:
        return {"n": 0, "avg": None, "p50": None, "p95": None}
    ordered = sorted(values)
    return {
        "n": len(ordered),
        "avg": round(statistics.fmean(ordered), 3),
        "p50": round(statistics.median(ordered), 3),
        "p95": round(ordered[math.ceil(0.95 * len(ordered)) - 1], 3),
    }


def _observations():
    client = observability.client()
    rows = []
    cursor = None
    while len(rows) < MAX_OBSERVATIONS:
        page = client.api.observations.get_many(
            name="heartqa.qa",
            environment="heartqa",
            is_root_observation=True,
            fields="core,basic,metadata",
            expand_metadata=True,
            limit=100,
            cursor=cursor,
        )
        rows.extend(page.data)
        cursor = getattr(page.meta, "cursor", None)
        if not cursor:
            break
    return rows[:MAX_OBSERVATIONS]


def _online():
    state = observability.status()
    if state != "configured":
        return {
            "available": False,
            "status": state,
            "langfuse_url": None,
            "project": "heartqa",
            "total": 0,
        }
    try:
        rows = _observations()
    except Exception:  # noqa: BLE001 - a collector outage must not hide the local report
        return {
            "available": False,
            "status": "unreachable",
            "langfuse_url": os.getenv("LANGFUSE_BASE_URL"),
            "project": "heartqa",
            "total": 0,
        }
    online = []
    synthetic = 0
    unmarked = 0
    other = 0
    for row in rows:
        meta = row.metadata or {}
        source = meta.get("source") if isinstance(meta, dict) else None
        if source == "benchmark":
            synthetic += 1
        elif source == "online":
            online.append((row, meta))
        elif not source:
            unmarked += 1
        else:
            other += 1
    status = Counter()
    citations = []
    elapsed = []
    routes = Counter()
    decisions = Counter()
    generators = Counter()
    vectors = Counter()
    generations = Counter()
    node_stats = defaultdict(lambda: {"count": 0, "elapsed": [], "status": Counter()})
    nodes_total = 0
    with_nodes = 0
    fallback = 0
    failed = []
    recent = []
    for row, meta in online:
        status[meta.get("status") or "unknown"] += 1
        citations.append(meta.get("citations") or 0)
        elapsed.append(meta.get("elapsed_ms"))
        parts = meta.get("parts") or []
        nodes = meta.get("nodes") or []
        modes = []
        for part in parts:
            selected = part.get("selected") or "unknown"
            routes[selected] += 1
            modes.append(selected)
            decisions[part.get("decision") or "unknown"] += 1
            generators[part.get("generator") or "unknown"] += 1
            vectors[part.get("vector_status") or "not_used"] += 1
            fallback += int(bool(part.get("fallback")))
        for key in ("material_status", "answer_status"):
            if meta.get(key):
                generations[f"{key}:{meta[key]}"] += 1
        if nodes:
            with_nodes += 1
        nodes_total += len(nodes)
        errors = 0
        for node in nodes:
            name = node.get("name") or "unknown"
            entry = node_stats[name]
            entry["label"] = node.get("label") or name
            entry["count"] += 1
            entry["elapsed"].append(node.get("elapsed_ms"))
            entry["status"][node.get("status") or "unknown"] += 1
            errors += int(node.get("status") == "error")
        item = {
            "trace_id": row.trace_id,
            "started_at": row.start_time.isoformat() if row.start_time else None,
            "status": meta.get("status"),
            "elapsed_ms": meta.get("elapsed_ms"),
            "citations": meta.get("citations"),
            "selected": modes,
            "nodes": len(nodes),
            "node_errors": errors,
            "fallback": any(part.get("fallback") for part in parts),
        }
        recent.append(item)
        if meta.get("status") != "answered":
            failed.append(item)
    recent.sort(key=lambda item: item["started_at"] or "", reverse=True)
    failed.sort(key=lambda item: item["started_at"] or "", reverse=True)
    total = len(online)
    node_rows = []
    for name, entry in node_stats.items():
        node_rows.append(
            {
                "name": name,
                "label": entry["label"],
                "count": entry["count"],
                "status": dict(entry["status"]),
                **_timing(entry["elapsed"]),
            }
        )
    return {
        "available": True,
        "status": "configured",
        "langfuse_url": os.getenv("LANGFUSE_BASE_URL"),
        "project": "heartqa",
        "sampled": len(rows),
        "synthetic_excluded": synthetic,
        "unmarked": unmarked,
        "other_excluded": other,
        "truncated": len(rows) >= MAX_OBSERVATIONS,
        "total": total,
        "status_counts": dict(status),
        "answer_rate": round(status.get("answered", 0) / total, 4) if total else None,
        "citations": _timing(citations),
        "latency": _timing(elapsed),
        "routes": dict(routes),
        "decisions": dict(decisions),
        "generators": dict(generators),
        "vectors": dict(vectors),
        "generations": dict(generations),
        "fallback": fallback,
        "traces_with_nodes": with_nodes,
        "nodes_total": nodes_total,
        "nodes": node_rows,
        "recent": recent[:12],
        "failed": failed[:12],
        "privacy": "仅导出结果编码、路由和耗时，不导出问题、回答、附件或引用正文。",
    }


def _scores():
    if observability.status() != "configured":
        return {"available": False, "status": observability.status(), "scores": []}
    try:
        client = observability.client()
        rows = []
        cursor = None
        while len(rows) < MAX_SCORES:
            page = client.api.scores.get_many(
                environment="offline-eval", fields="details", limit=100, cursor=cursor
            )
            rows.extend(page.data)
            cursor = getattr(page.meta, "cursor", None)
            if not cursor:
                break
    except Exception:  # noqa: BLE001
        return {"available": False, "status": "unreachable", "scores": []}
    truncated = len(rows) > MAX_SCORES or bool(cursor)
    rows = rows[:MAX_SCORES]
    grouped = defaultdict(list)
    for score in rows:
        if not isinstance(score.value, (int, float)) or not math.isfinite(score.value):
            continue
        metadata = getattr(score, "metadata", None)
        fields = ("run_id", "dataset_digest", "arm")
        batch = tuple(metadata.get(k) for k in fields) if isinstance(metadata, dict) else ()
        if not batch or not all(
            isinstance(x, str) and re.fullmatch(r"[\w.:-]{1,128}", x) for x in batch
        ):
            batch = ("", "", "")
        grouped[(*batch, score.name)].append((score.value, score.data_type))
    result = []
    for (run_id, digest, arm, name), values in sorted(grouped.items(), reverse=True):
        result.append(
            {
                "name": name,
                "group": (
                    ("independent" if name.startswith("independent_") else "replay")
                    if run_id else "legacy"
                ),
                "run_id": run_id,
                "dataset_digest": digest,
                "arm": arm,
                "types": sorted({kind for _, kind in values}),
                **_timing([value for value, _ in values]),
            }
        )
    return {
        "available": True, "status": "configured", "scores": result,
        "sampled": len(rows), "truncated": truncated,
    }


def _history():
    if not HISTORY.exists():
        return []
    try:
        rows = json.loads(HISTORY.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return []
    return rows if isinstance(rows, list) else []


def report():
    if not REPORT.exists():
        return {"available": False, "latest": None, "history": _history()}
    try:
        data = json.loads(REPORT.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {"available": False, "latest": None, "history": _history()}
    latest = {key: data[key] for key in EXPORT_KEYS if key in data}
    return {"available": True, "latest": latest, "history": _history()}


def dashboard():
    return {
        "generated_at": datetime.now(UTC).isoformat(),
        "online": _online(),
        "offline": {"report": report(), "scores": _scores()},
        "privacy": "看板不读取用户问题、回答正文、附件、提示词或引用全文。",
    }


def report_json():
    if not REPORT.exists():
        raise FileNotFoundError(REPORT)
    return REPORT.read_bytes()


def csv_bytes():
    if not REPORT.exists():
        raise FileNotFoundError(REPORT)
    data = json.loads(REPORT.read_text(encoding="utf-8"))
    stream = io.StringIO()
    writer = csv.writer(stream, lineterminator="\n")
    writer.writerow(
        [
            "题号",
            "跳数",
            "检索方案",
            "状态",
            "完整回答",
            "证据覆盖率",
            "引用精确率",
            "请求P50毫秒",
            "检索P50毫秒",
            "缺失证据",
            "额外引用",
            "链路完整",
            "引用校验",
        ]
    )
    for arm in data["arms"].values():
        for row in arm["questions"]:
            retrieval = [x for x in row["retrieval_ms"] if x is not None]
            writer.writerow(
                [
                    row["id"],
                    row["hops"],
                    arm["label"],
                    row["status"],
                    "是" if row["complete"] else "否",
                    f"{row['coverage']:.4f}",
                    f"{row['precision']:.4f}",
                    f"{statistics.median(row['ms']):.2f}",
                    f"{statistics.median(retrieval):.2f}" if retrieval else "",
                    " ".join(row["missing"]),
                    " ".join(row["extra"]),
                    "是" if row["chain_complete"] else "否",
                    "通过" if row["integrity"] else "失败",
                ]
            )
    return ("\ufeff" + stream.getvalue()).encode("utf-8")
