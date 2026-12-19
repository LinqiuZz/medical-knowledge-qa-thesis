"""Issue #40: request-level retrieval snapshot benchmark (offline, temp DB).

The pre-registered protocol is docs/RETRIEVAL-SNAPSHOT.md.  Run from the
repository root:

    python -m benchmarks.retrieval_snapshot run --output <file.json>
    python -m benchmarks.retrieval_snapshot compare --before <base.json> \
        --after <after.json> --output <comparison.json>

The runner uses an in-process FastAPI TestClient on a fresh temporary SQLite
database (ECG_SEED_PROFILE=full). No provider credentials, Neo4j, Ollama or
network model are used. Timing and counters are recorded per request.
"""

from __future__ import annotations

import argparse
import gc
import hashlib
import json
import os
import platform
import random
import re
import subprocess
import sqlite3
import sys
import tempfile
from contextlib import contextmanager
from datetime import UTC, datetime
from pathlib import Path
from statistics import median
from time import perf_counter

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

# Fixed, pre-registered question material (docs/RETRIEVAL-SNAPSHOT.md).
SECTIONS = (
    "P波是什么？",
    "QRS波群是什么？",
    "窦性心律是什么？",
    "Holter是什么检查？",
    "心电图记录什么信号？",
    "导联是什么？",
    "PR间期是什么？",
    "T波是什么？",
)
SUBQUESTIONS = (1, 2, 4, 8)
TEMPERATURES = ("cold", "warm")
SCHEDULES = ("serial", "parallel")
SHADOW_ENVS = (
    "HEARTQA_EVIDENCE_QUALIFY",
    "HEARTQA_PLAN_CONTRACT",
    "HEARTQA_SUBQUESTION_REVIEW",
)
PARALLEL_ENV = "ECG_PARALLEL_SUBQUESTIONS"
SNAPSHOT_ENV = "HEARTQA_REQUEST_SNAPSHOT"
SEED = 30703
DEFAULT_ROUNDS = 24
DEFAULT_WARMUP = 3

# Every environment variable the runner changes is restored afterwards.
TOUCHED_ENV = (
    "ECG_DB",
    "ECG_SEED_PROFILE",
    "NEO4J_URI",
    "WEMM_API_KEY",
    "JEV_API_KEY",
    "TYPESAFE_API_KEY",
    "QWEN_API_KEY",
    "LANGFUSE_PUBLIC_KEY",
    "LANGFUSE_SECRET_KEY",
    "HEARTQA_MODEL_LEDGER",
    "HEARTQA_JEV_EVIDENCE",
    "HEARTQA_JEV_PLANNING",
    SNAPSHOT_ENV,
    PARALLEL_ENV,
    *SHADOW_ENVS,
)

PAYLOAD = {
    "mode": "rag",
    "decision": "local",
    "generator": "extract",
    "semantic": False,
    "rerank": False,
    "reviewer": "none",
    "candidate_limit": 16,
    "limit": 8,
    "save_history": False,
}

QUALITY_FILES = ("benchmarks/compound-v2.json", "benchmarks/workflow-v3.json")

# Natural business retry (no monkeypatch): mode=auto/local first chooses rag,
# gets an insufficient gap, then retries with sag.  The compound variant puts
# that question last so one request exercises both cross-subquestion reuse and
# a retry.  These scenarios are supplementary and separate from the frozen
# 32-cell latency matrix.
RETRY_QUESTION = "心肌梗死的表现是什么？"
RETRY_COMPOUND_QUESTION = "".join(SECTIONS[:3]) + RETRY_QUESTION
STAGE_PASSES = ("top", "nested")
STAGE_ORDER = (
    "screen",
    "plan",
    "prepare",
    "retrieve",
    "retry",
    "recall",
    "qualification",
    "collect",
    "assemble",
    "batch",
)
RETRY_SCENARIOS = (
    {
        "scenario": "single_serial",
        "question": RETRY_QUESTION,
        "schedule": "serial",
        "shadow": False,
    },
    {
        "scenario": "single_serial_shadow",
        "question": RETRY_QUESTION,
        "schedule": "serial",
        "shadow": True,
    },
    {
        "scenario": "compound_serial",
        "question": RETRY_COMPOUND_QUESTION,
        "schedule": "serial",
        "shadow": False,
    },
    {
        "scenario": "compound_serial_shadow",
        "question": RETRY_COMPOUND_QUESTION,
        "schedule": "serial",
        "shadow": True,
    },
    {
        "scenario": "compound_parallel",
        "question": RETRY_COMPOUND_QUESTION,
        "schedule": "parallel",
        "shadow": False,
    },
    {
        "scenario": "compound_parallel_shadow",
        "question": RETRY_COMPOUND_QUESTION,
        "schedule": "parallel",
        "shadow": True,
    },
)

PLAN_KEYS = (
    "requested",
    "selected",
    "decision",
    "generator",
    "entities",
    "intent",
    "steps",
    "reused",
    "roles",
    "planner",
    "target_entities",
    "candidate_entities",
    "selected_ids",
)
CANDIDATE_KEYS = (
    "retrieved_by",
    "final_candidates",
    "recall_ledger",
    "evidence_filter",
    "filter",
    "candidates",
    "paths",
)


def percentile(values, fraction):
    """Linear-interpolation percentile (same meaning as numpy default)."""
    ordered = sorted(values)
    if not ordered:
        raise ValueError("empty sample")
    if len(ordered) == 1:
        return float(ordered[0])
    position = (len(ordered) - 1) * fraction
    low = int(position)
    high = min(low + 1, len(ordered) - 1)
    return ordered[low] + (ordered[high] - ordered[low]) * (position - low)


def _json_bytes(obj):
    return json.dumps(
        obj, ensure_ascii=False, sort_keys=True, separators=(",", ":")
    ).encode("utf-8")


def fingerprint(obj):
    return hashlib.sha256(_json_bytes(obj)).hexdigest()


def load_quality_cases():
    seen, cases = set(), []
    for name in QUALITY_FILES:
        data = json.loads((ROOT / name).read_text(encoding="utf-8"))
        for case in data["cases"]:
            question = case["question"]
            if question not in seen:
                seen.add(question)
                cases.append(case)
    return cases


def candidate_tokens(evidence):
    """Content-addressed, run-independent names for candidate ids."""
    tokens = {}
    for pid, card in evidence.items():
        text = "\0".join(
            str(card.get(key, ""))
            for key in ("source", "url", "section", "summary", "excerpt")
        )
        tokens[pid] = hashlib.sha256(text.encode("utf-8")).hexdigest()[:16]
    return tokens


def normalize_body(body, tokens):
    """Replace random revision-derived ids and volatile duration fields."""
    pattern = re.compile(
        "|".join(re.escape(pid) for pid in sorted(tokens, key=len, reverse=True))
    )

    def walk(node):
        if isinstance(node, dict):
            return {
                pattern.sub(lambda match: tokens[match.group(0)], key): walk(value)
                for key, value in node.items()
                if key != "revision" and not key.endswith("_ms")
            }
        if isinstance(node, list):
            return [walk(value) for value in node]
        if isinstance(node, str):
            return pattern.sub(lambda match: tokens[match.group(0)], node)
        return node

    return walk(body)


def quality_facets(body):
    parts = body.get("subanswers") or [body]
    trace = lambda part: part.get("trace") or {}
    return {
        "status": {
            "status": body.get("status"),
            "sub_statuses": [part.get("status") for part in parts],
            "sub_questions": [part.get("question") for part in parts],
            "sub_count": len(body.get("subanswers") or []),
        },
        "plan": [
            {key: trace(part).get(key) for key in PLAN_KEYS if key in trace(part)}
            for part in parts
        ],
        "candidate_ownership": [
            {key: trace(part).get(key) for key in CANDIDATE_KEYS if key in trace(part)}
            for part in parts
        ],
        "answers": {
            "answer": body.get("answer"),
            "claims": body.get("claims"),
            "sub_answers": [part.get("answer") for part in parts],
            "sub_claims": [part.get("claims") for part in parts],
        },
        "citations": {
            "citations": body.get("citations"),
            "sub_citation_ids": [part.get("citation_ids") for part in parts],
        },
        "usage": {
            "retrieval_api_calls": (body.get("trace") or {}).get("retrieval_api_calls"),
            "sub_retrieval_api_calls": [
                trace(part).get("retrieval_api_calls") for part in parts
            ],
            "model_budget": (body.get("trace") or {}).get("model_budget"),
            "recall_budget": [
                (trace(part).get("recall_ledger") or {}).get("budget")
                for part in parts
            ],
            "candidate_budget": [
                (trace(part).get("candidates") or {}).get("budget")
                for part in parts
            ],
        },
    }


def quality_record(body, tokens):
    normalized = normalize_body(body, tokens)
    facets = quality_facets(normalized)
    return {
        "digest": fingerprint(normalized),
        "facet_digests": {name: fingerprint(value) for name, value in facets.items()},
        "facets": facets,
        "normalized": normalized,
    }


def cell_key(cell):
    return (
        cell["subquestions"],
        cell["temperature"],
        cell["schedule"],
        cell["shadow"],
    )


DEFAULT_CELLS = [
    {
        "subquestions": n,
        "temperature": temperature,
        "schedule": schedule,
        "shadow": shadow,
    }
    for n in SUBQUESTIONS
    for temperature in TEMPERATURES
    for schedule in SCHEDULES
    for shadow in (False, True)
]


def summarize_samples(samples):
    grouped = {}
    for sample in samples:
        grouped.setdefault(cell_key(sample), []).append(sample)
    rows = []
    for key in sorted(grouped):
        group = grouped[key]
        values = [sample["ms"] for sample in group]
        counter = {}
        for name in group[0]["counters"]:
            numbers = [sample["counters"].get(name, 0) for sample in group]
            counter[name] = {
                "mean": round(sum(numbers) / len(numbers), 3),
                "median": round(median(numbers), 3),
            }
        stages = {}
        for name in group[0]["stages"]:
            times = [sample["stages"].get(name, {}).get("elapsed_ms", 0.0) for sample in group]
            stages[name] = {
                "p50_ms": round(percentile(times, 0.5), 3),
                "p95_ms": round(percentile(times, 0.95), 3),
            }
        statuses = {}
        for sample in group:
            statuses[sample["status"]] = statuses.get(sample["status"], 0) + 1
        rows.append(
            {
                "cell": "-".join(str(part) for part in key),
                "subquestions": key[0],
                "temperature": key[1],
                "schedule": key[2],
                "shadow": key[3],
                "n": len(group),
                "p50_ms": round(percentile(values, 0.5), 3),
                "p95_ms": round(percentile(values, 0.95), 3),
                "mean_ms": round(sum(values) / len(values), 3),
                "min_ms": min(values),
                "max_ms": max(values),
                "statuses": statuses,
                "counters": counter,
                "stages": stages,
            }
        )
    return rows


def _mean_counter(samples, name):
    if not samples:
        return None
    return round(sum(s["counters"].get(name, 0) for s in samples) / len(samples), 3)


def _mean_time(samples):
    return round(sum(s["ms"] for s in samples) / len(samples), 3)


def _select(samples, **criteria):
    return [sample for sample in samples if all(sample[k] == value for k, value in criteria.items())]


def compare_runs(before, after):
    for field in ("rounds", "seed", "warmup_requests", "corpus_sha256", "cases_sha256"):
        if before["manifest"].get(field) != after["manifest"].get(field):
            raise ValueError("manifest mismatch: " + field)
    result = {"manifest_fields_checked": ["rounds", "seed", "warmup_requests", "corpus_sha256", "cases_sha256"]}
    before_samples = before["samples"]
    after_samples = after["samples"]

    primary_b = _select(before_samples, temperature="warm", schedule="serial", shadow=False)
    primary_a = _select(after_samples, temperature="warm", schedule="serial", shadow=False)
    p95_b = percentile([sample["ms"] for sample in primary_b], 0.95)
    p95_a = percentile([sample["ms"] for sample in primary_a], 0.95)
    result["primary"] = {
        "slice": "warm + serial + shadow off, pooled over 1/2/4/8 subquestions",
        "n_before": len(primary_b),
        "n_after": len(primary_a),
        "before_p95_ms": round(p95_b, 3),
        "after_p95_ms": round(p95_a, 3),
        "before_p50_ms": round(percentile([s["ms"] for s in primary_b], 0.5), 3),
        "after_p50_ms": round(percentile([s["ms"] for s in primary_a], 0.5), 3),
        "p95_reduction": round(1 - p95_a / p95_b, 4),
    }
    counter_names = (
        "snapshot_reads",
        "snapshot_loads",
        "snapshot_cache_hits",
        "active_checks",
        "epoch_probes",
        "view_reloads",
        "connection_opens",
        "database_blocks",
        "statements",
        "select_statements",
        "vm_steps",
        "fts_queries",
        "withdrawn_scans",
        "alias_index_builds",
        "vector_digest_hashes",
    )
    counter_rows = {}
    for name in counter_names:
        before_value = _mean_counter(primary_b, name)
        after_value = _mean_counter(primary_a, name)
        row = {"before": before_value, "after": after_value}
        if before_value:
            row["reduction"] = round(1 - (after_value or 0) / before_value, 4)
        counter_rows[name] = row
    result["primary_counters"] = counter_rows
    state_before = sum(
        (s["counters"].get("snapshot_reads", 0) + s["counters"].get("active_checks", 0))
        for s in primary_b
    ) / len(primary_b)
    state_after = sum(
        (s["counters"].get("snapshot_reads", 0) + s["counters"].get("active_checks", 0))
        for s in primary_a
    ) / len(primary_a)
    result["primary_state_reads"] = {
        "before_mean": round(state_before, 3),
        "after_mean": round(state_after, 3),
        "reduction": round(1 - state_after / state_before, 4) if state_before else None,
    }
    result["primary_read_connections"] = {
        "before_mean": _mean_counter(primary_b, "connection_opens"),
        "after_mean": _mean_counter(primary_a, "connection_opens"),
        "reduction": counter_rows["connection_opens"].get("reduction"),
    }

    cell_rows = []
    for n in SUBQUESTIONS:
        for temperature in TEMPERATURES:
            for schedule in SCHEDULES:
                for shadow in (False, True):
                    b = _select(before_samples, subquestions=n, temperature=temperature, schedule=schedule, shadow=shadow)
                    a = _select(after_samples, subquestions=n, temperature=temperature, schedule=schedule, shadow=shadow)
                    pb = percentile([s["ms"] for s in b], 0.95)
                    pa = percentile([s["ms"] for s in a], 0.95)
                    cell_rows.append(
                        {
                            "subquestions": n,
                            "temperature": temperature,
                            "schedule": schedule,
                            "shadow": shadow,
                            "n": len(b),
                            "before_p50_ms": round(percentile([s["ms"] for s in b], 0.5), 3),
                            "after_p50_ms": round(percentile([s["ms"] for s in a], 0.5), 3),
                            "before_p95_ms": round(pb, 3),
                            "after_p95_ms": round(pa, 3),
                            "p95_reduction": round(1 - pa / pb, 4),
                            "before_connection_opens": _mean_counter(b, "connection_opens"),
                            "after_connection_opens": _mean_counter(a, "connection_opens"),
                            "before_snapshot_reads": _mean_counter(b, "snapshot_reads"),
                            "after_snapshot_reads": _mean_counter(a, "snapshot_reads"),
                            "before_active_checks": _mean_counter(b, "active_checks"),
                            "after_active_checks": _mean_counter(a, "active_checks"),
                            "before_vm_steps": _mean_counter(b, "vm_steps"),
                            "after_vm_steps": _mean_counter(a, "vm_steps"),
                        }
                    )
    result["cells"] = cell_rows

    shadow_rows = []
    for temperature in TEMPERATURES:
        for schedule in SCHEDULES:
            for n in SUBQUESTIONS:
                off_b = _select(before_samples, subquestions=n, temperature=temperature, schedule=schedule, shadow=False)
                on_b = _select(before_samples, subquestions=n, temperature=temperature, schedule=schedule, shadow=True)
                off_a = _select(after_samples, subquestions=n, temperature=temperature, schedule=schedule, shadow=False)
                on_a = _select(after_samples, subquestions=n, temperature=temperature, schedule=schedule, shadow=True)
                pb_off = percentile([s["ms"] for s in off_b], 0.95)
                pb_on = percentile([s["ms"] for s in on_b], 0.95)
                pa_off = percentile([s["ms"] for s in off_a], 0.95)
                pa_on = percentile([s["ms"] for s in on_a], 0.95)
                shadow_rows.append(
                    {
                        "temperature": temperature,
                        "schedule": schedule,
                        "subquestions": n,
                        "before_off_p95_ms": round(pb_off, 3),
                        "before_on_p95_ms": round(pb_on, 3),
                        "before_overhead": round(pb_on / pb_off - 1, 4),
                        "after_off_p95_ms": round(pa_off, 3),
                        "after_on_p95_ms": round(pa_on, 3),
                        "after_overhead": round(pa_on / pa_off - 1, 4),
                    }
                )
    result["shadow_pairs"] = shadow_rows
    for label, samples in (("before", before_samples), ("after", after_samples)):
        off = _select(samples, temperature="warm", schedule="serial", shadow=False)
        on = _select(samples, temperature="warm", schedule="serial", shadow=True)
        poff = percentile([s["ms"] for s in off], 0.95)
        pon = percentile([s["ms"] for s in on], 0.95)
        result["shadow_primary_" + label] = {
            "off_p95_ms": round(poff, 3),
            "on_p95_ms": round(pon, 3),
            "overhead": round(pon / poff - 1, 4),
        }

    quality_before = {case["question"]: case for case in before.get("quality", {}).get("cases", [])}
    quality_after = {case["question"]: case for case in after.get("quality", {}).get("cases", [])}
    shared = sorted(set(quality_before) & set(quality_after))
    differing = [
        question
        for question in shared
        if quality_before[question]["digest"] != quality_after[question]["digest"]
    ]
    facet_different = {}
    facet_names = ("status", "plan", "candidate_ownership", "answers", "citations", "usage")
    for name in facet_names:
        facet_different[name] = [
            question
            for question in shared
            if quality_before[question]["facet_digests"].get(name)
            != quality_after[question]["facet_digests"].get(name)
        ]
    result["quality"] = {
        "before_cases": len(quality_before),
        "after_cases": len(quality_after),
        "shared": len(shared),
        "missing_before": sorted(set(quality_after) - set(quality_before)),
        "missing_after": sorted(set(quality_before) - set(quality_after)),
        "digest_equal": len(shared) - len(differing),
        "digest_different": differing,
        "facet_different": facet_different,
    }
    result["targets"] = {
        "p95_reduction_target": 0.30,
        "p95_met": result["primary"]["p95_reduction"] >= 0.30,
        "duplicate_read_reduction_target": 0.70,
        "duplicate_read_met": (result["primary_read_connections"]["reduction"] or 0) >= 0.70,
        "shadow_overhead_ceiling": 0.20,
        "shadow_met": result["shadow_primary_after"]["overhead"] <= 0.20,
    }
    return result


def _set_modes(shadow, parallel):
    for name in SHADOW_ENVS:
        os.environ[name] = "shadow" if shadow else ""
    os.environ[PARALLEL_ENV] = "1" if parallel else ""


def _request_payload(n):
    payload = dict(PAYLOAD)
    payload["question"] = "".join(SECTIONS[:n])
    return payload


def _clear_derived_caches():
    """Clear process-level derivation caches for the cold condition."""
    from app import sag2, store, textbooks, vector_index

    cleared = []
    for module in (sag2, vector_index, textbooks):
        for name, value in vars(module).items():
            clearer = getattr(value, "cache_clear", None)
            if callable(clearer):
                clearer()
                cleared.append(module.__name__ + "." + name)
    store._last_snapshot = None
    cleared.append("app.store._last_snapshot")
    return cleared


def _measure(client, n, shadow, parallel, peaks=None, hierarchy=False, memory=False):
    from app import db_trace

    _set_modes(shadow, parallel)
    payload = _request_payload(n)
    with db_trace.collect(peaks=peaks, hierarchy=hierarchy) as collector:
        if memory:
            import tracemalloc

            tracemalloc.reset_peak()
            baseline_current, _ = tracemalloc.get_traced_memory()
        started = perf_counter()
        response = client.post("/api/qa", json=payload)
        body = response.json()
        elapsed_ms = (perf_counter() - started) * 1000.0
        if memory:
            current_bytes, peak_bytes = tracemalloc.get_traced_memory()
        summary = collector.summary()
    if response.status_code != 200:
        raise RuntimeError("QA request failed: %s %s" % (response.status_code, body))
    parts = body.get("subanswers") or []
    if n > 1 and len(parts) != n:
        raise RuntimeError("split changed: wanted %s subanswers, got %s" % (n, len(parts)))
    record = {
        "subquestions": n,
        "temperature": None,
        "schedule": "parallel" if parallel else "serial",
        "shadow": bool(shadow),
        "ms": round(elapsed_ms, 3),
        "status": body.get("status"),
        "sub_statuses": [part.get("status") for part in parts],
        "counters": summary["counters"],
        "stages": summary["stages"],
    }
    if peaks or hierarchy:
        record["stage_events"] = summary["stage_events"]
    if memory:
        record["whole_request_peak_bytes"] = peak_bytes
        record["whole_request_peak_delta_bytes"] = max(0, peak_bytes - baseline_current)
        record["whole_request_current_delta_bytes"] = current_bytes - baseline_current
    return record


def _git_value(*args):
    try:
        return subprocess.run(
            ["git", "-C", str(ROOT), *args],
            capture_output=True, text=True, check=True, timeout=30,
        ).stdout.strip()
    except Exception:
        return None


def _file_sha(path):
    try:
        return hashlib.sha256(Path(path).read_bytes()).hexdigest()
    except OSError:
        return None


def _tree_sha():
    digest = hashlib.sha256()
    for path in sorted((ROOT / "data").rglob("*")):
        if path.is_file():
            digest.update(path.relative_to(ROOT).as_posix().encode("utf-8"))
            digest.update(b"\0")
            digest.update(hashlib.sha256(path.read_bytes()).digest())
    return digest.hexdigest()


def run(rounds=DEFAULT_ROUNDS, warmup=DEFAULT_WARMUP, seed=SEED, request_snapshot=None, quality=True):
    if rounds < 2:
        raise ValueError("need at least two rounds")
    if warmup < 1:
        raise ValueError("warmup must be positive")
    saved_env = {name: os.environ.get(name) for name in TOUCHED_ENV}
    handle = tempfile.NamedTemporaryFile(prefix="heartqa40-", suffix=".sqlite3", delete=False)
    handle.close()
    temp_path = Path(handle.name)
    try:
        os.environ["ECG_DB"] = str(temp_path)
        os.environ["ECG_SEED_PROFILE"] = "full"
        for name in (
            "NEO4J_URI", "WEMM_API_KEY", "JEV_API_KEY", "TYPESAFE_API_KEY",
            "QWEN_API_KEY", "LANGFUSE_PUBLIC_KEY", "LANGFUSE_SECRET_KEY",
            "HEARTQA_MODEL_LEDGER", "HEARTQA_JEV_EVIDENCE", "HEARTQA_JEV_PLANNING",
        ):
            os.environ.pop(name, None)
        for name in SHADOW_ENVS:
            os.environ.pop(name, None)
        os.environ[PARALLEL_ENV] = ""
        if request_snapshot is None:
            os.environ.pop(SNAPSHOT_ENV, None)
        else:
            os.environ[SNAPSHOT_ENV] = str(request_snapshot)

        from fastapi.testclient import TestClient
        from app import db_trace, source_contract, store
        from app.main import app

        def version_state():
            connection = sqlite3.connect(str(store.path()), timeout=10)
            try:
                connection.row_factory = sqlite3.Row
                reader = getattr(store, "publication_epoch", None)
                epoch = reader(connection) if reader else None
                digest = source_contract.publication_digest(connection)
                active = connection.execute(
                    "SELECT count(*) FROM revision WHERE state='published'"
                ).fetchone()[0]
                return {"epoch": epoch, "digest": digest, "published": active}
            finally:
                connection.close()

        samples = []
        cleared_targets = []
        with TestClient(app) as client:
            state_before = version_state()
            for _ in range(2):
                _measure(client, 1, False, False)
            rng = random.Random(seed)
            cold_cells = [cell for cell in DEFAULT_CELLS if cell["temperature"] == "cold"]
            warm_cells = [cell for cell in DEFAULT_CELLS if cell["temperature"] == "warm"]
            for cycle in range(rounds):
                chosen = list(cold_cells)
                rng.shuffle(chosen)
                for cell in chosen:
                    _set_modes(cell["shadow"], cell["schedule"] == "parallel")
                    cleared_targets = _clear_derived_caches()
                    gc.collect()
                    record = _measure(client, cell["subquestions"], cell["shadow"], cell["schedule"] == "parallel")
                    record["temperature"] = "cold"
                    record["round"] = cycle + 1
                    samples.append(record)
            for cell in warm_cells:
                _set_modes(cell["shadow"], cell["schedule"] == "parallel")
                for _ in range(warmup):
                    _measure(client, cell["subquestions"], cell["shadow"], cell["schedule"] == "parallel")
            for cycle in range(rounds):
                chosen = list(warm_cells)
                rng.shuffle(chosen)
                for cell in chosen:
                    gc.collect()
                    record = _measure(client, cell["subquestions"], cell["shadow"], cell["schedule"] == "parallel")
                    record["temperature"] = "warm"
                    record["round"] = cycle + 1
                    samples.append(record)
            state_after = version_state()
            if state_before != state_after:
                raise RuntimeError("publication state changed during measurement")
            for sample in samples:
                sample["publication_digest"] = state_before["digest"]
                sample["publication_epoch"] = state_before["epoch"]
            memory_probe = []
            import tracemalloc

            _set_modes(False, False)
            for n in (1, 8):
                for _ in range(warmup):
                    _measure(client, n, False, False)
                for _ in range(5):
                    tracemalloc.start()
                    response = client.post("/api/qa", json=_request_payload(n))
                    body = response.json()
                    current_bytes, peak_bytes = tracemalloc.get_traced_memory()
                    tracemalloc.stop()
                    if response.status_code != 200:
                        raise RuntimeError("memory probe failed")
                    memory_probe.append(
                        {
                            "subquestions": n,
                            "current_bytes": current_bytes,
                            "peak_bytes": peak_bytes,
                            "status": body.get("status"),
                        }
                    )
            quality_cases = []
            if quality:
                _set_modes(False, False)
                with store.database() as db:
                    evidence = store.snapshot(db)[2]
                tokens = candidate_tokens(evidence)
                for case in load_quality_cases():
                    payload = dict(PAYLOAD)
                    payload["question"] = case["question"]
                    payload["limit"] = 4
                    if case.get("context_entity"):
                        payload["context_entity"] = case["context_entity"]
                    response = client.post("/api/qa", json=payload)
                    if response.status_code != 200:
                        raise RuntimeError("quality case failed: %s" % case["question"])
                    record = quality_record(response.json(), tokens)
                    record["id"] = case.get("id")
                    record["question"] = case["question"]
                    quality_cases.append(record)
        cases = load_quality_cases()
        manifest = {
            "format": "heartqa.retrieval_snapshot.v1",
            "created_utc": datetime.now(UTC).isoformat(),
            "python": platform.python_version(),
            "platform": platform.platform(),
            "machine": platform.machine(),
            "logical_cpus": os.cpu_count(),
            "git_commit": _git_value("rev-parse", "HEAD"),
            "git_status_porcelain": _git_value("status", "--porcelain"),
            "rounds": rounds,
            "warmup_requests": warmup,
            "seed": seed,
            "subquestions": list(SUBQUESTIONS),
            "temperatures": list(TEMPERATURES),
            "schedules": list(SCHEDULES),
            "shadow": [False, True],
            "payload": dict(PAYLOAD, question="first N of SECTIONS joined"),
            "sections": list(SECTIONS),
            "corpus_sha256": _tree_sha(),
            "cases_sha256": fingerprint([case["question"] for case in cases]),
            "quality_cases": len(cases),
            "protocol_sha256": _file_sha(ROOT / "docs" / "RETRIEVAL-SNAPSHOT.md"),
            "script_sha256": _file_sha(Path(__file__)),
            "request_snapshot_env": request_snapshot,
            "shadow_env_value": "shadow",
            "parallel_env": PARALLEL_ENV,
            "transport": "in-process FastAPI TestClient, no network/model providers",
            "seed_profile": "full",
            "memory_probe_method": "tracemalloc around one warm, serial, shadow-off request; 5 samples for N=1 and N=8",
            "state_before": state_before,
            "state_after": state_after,
            "cold_clears": cleared_targets,
        }
        return {
            "manifest": manifest,
            "summary": summarize_samples(samples),
            "samples": samples,
            "memory_probe": memory_probe,
            "quality": {"tokens_sha256": fingerprint(tokens) if quality else None, "cases": quality_cases},
        }
    finally:
        for name, value in saved_env.items():
            if value is None:
                os.environ.pop(name, None)
            else:
                os.environ[name] = value
        for suffix in ("", "-wal", "-shm"):
            candidate = Path(str(temp_path) + suffix)
            try:
                candidate.unlink()
            except FileNotFoundError:
                pass


@contextmanager
def _isolated_environment(request_snapshot=None):
    """Temporary SQLite database and restored environment for one arm."""
    saved_env = {name: os.environ.get(name) for name in TOUCHED_ENV}
    handle = tempfile.NamedTemporaryFile(prefix="heartqa40-", suffix=".sqlite3", delete=False)
    handle.close()
    temp_path = Path(handle.name)
    try:
        os.environ["ECG_DB"] = str(temp_path)
        os.environ["ECG_SEED_PROFILE"] = "full"
        for name in (
            "NEO4J_URI", "WEMM_API_KEY", "JEV_API_KEY", "TYPESAFE_API_KEY",
            "QWEN_API_KEY", "LANGFUSE_PUBLIC_KEY", "LANGFUSE_SECRET_KEY",
            "HEARTQA_MODEL_LEDGER", "HEARTQA_JEV_EVIDENCE", "HEARTQA_JEV_PLANNING",
        ):
            os.environ.pop(name, None)
        for name in SHADOW_ENVS:
            os.environ.pop(name, None)
        os.environ[PARALLEL_ENV] = ""
        if request_snapshot is None:
            os.environ.pop(SNAPSHOT_ENV, None)
        else:
            os.environ[SNAPSHOT_ENV] = str(request_snapshot)
        yield temp_path
    finally:
        for name, value in saved_env.items():
            if value is None:
                os.environ.pop(name, None)
            else:
                os.environ[name] = value
        for suffix in ("", "-wal", "-shm"):
            candidate = Path(str(temp_path) + suffix)
            try:
                candidate.unlink()
            except FileNotFoundError:
                pass


def _version_state(store, source_contract):
    connection = sqlite3.connect(str(store.path()), timeout=10)
    try:
        connection.row_factory = sqlite3.Row
        reader = getattr(store, "publication_epoch", None)
        epoch = reader(connection) if reader else None
        digest = source_contract.publication_digest(connection)
        active = connection.execute(
            "SELECT count(*) FROM revision WHERE state='published'"
        ).fetchone()[0]
        return {"epoch": epoch, "digest": digest, "published": active}
    finally:
        connection.close()


def _average(values):
    return round(sum(values) / len(values), 3) if values else None


def _counter_means(rows):
    names = sorted({name for row in rows for name in row})
    result = {}
    for name in names:
        numbers = [row.get(name, 0) for row in rows]
        if any(numbers):
            result[name] = round(sum(numbers) / len(numbers), 3)
    return result


def _stage_sort_key(stage):
    if stage in STAGE_ORDER:
        return (STAGE_ORDER.index(stage), stage)
    return (len(STAGE_ORDER), stage)


def _sample_stage_totals(sample):
    """Sum one sample's stage occurrences by name for slice aggregation."""
    totals = {}
    for event in sample.get("stage_events", []):
        name = event["stage"]
        row = totals.setdefault(
            name,
            {
                "occurrences": 0,
                "elapsed_ms": 0.0,
                "peaks": [],
                "own": {},
                "subtree": {},
                "observed_epochs": set(),
            },
        )
        row["occurrences"] += 1
        row["elapsed_ms"] += event.get("elapsed_ms") or 0.0
        if event.get("peak_delta_bytes") is not None:
            row["peaks"].append(int(event["peak_delta_bytes"]))
        for field in ("own", "subtree"):
            target = row[field]
            for key, value in (event.get(field) or {}).items():
                target[key] = target.get(key, 0) + value
        row["observed_epochs"].update(event.get("observed_epochs") or [])
    return totals


def _stage_metrics(present, request_epochs):
    occurrences = [item["occurrences"] for item in present]
    elapsed = [item["elapsed_ms"] for item in present]
    peaks = [max(item["peaks"]) for item in present if item["peaks"]]
    return {
        "occurrences_mean": _average(occurrences),
        "elapsed_ms_mean": _average(elapsed),
        "elapsed_ms_median": round(median(elapsed), 3) if elapsed else None,
        "elapsed_ms_p95": round(percentile(elapsed, 0.95), 3) if elapsed else None,
        "peak_delta_bytes_n": len(peaks),
        "peak_delta_bytes_median": round(median(peaks), 3) if peaks else None,
        "peak_delta_bytes_p95": round(percentile(peaks, 0.95), 3) if peaks else None,
        "peak_delta_bytes_max": max(peaks) if peaks else None,
        "own": _counter_means([item["own"] for item in present]),
        "subtree": _counter_means([item["subtree"] for item in present]),
        "observed_epochs": sorted(
            {epoch for item in present for epoch in item["observed_epochs"]}
        ),
        "request_epochs": request_epochs,
    }


def summarize_stage_samples(samples):
    """Aggregate stage events per pass/temperature/shadow slice and stage."""
    grouped = {}
    for sample in samples:
        key = (
            sample.get("pass", "top"),
            sample["temperature"],
            bool(sample["shadow"]),
        )
        grouped.setdefault(key, []).append(sample)
    rows = []
    for key in sorted(
        grouped,
        key=lambda item: (
            STAGE_PASSES.index(item[0]) if item[0] in STAGE_PASSES else 99,
            TEMPERATURES.index(item[1]) if item[1] in TEMPERATURES else 99,
            item[2],
        ),
    ):
        group = grouped[key]
        per_sample = [_sample_stage_totals(sample) for sample in group]
        request_epochs = sorted(
            {sample["publication_epoch"] for sample in group if sample.get("publication_epoch") is not None}
        )
        stages = sorted(
            {name for totals in per_sample for name in totals}, key=_stage_sort_key
        )
        for stage in stages:
            present = [totals[stage] for totals in per_sample if stage in totals]
            row = {
                "pass": key[0],
                "temperature": key[1],
                "shadow": key[2],
                "stage": stage,
                "n": len(group),
                "n_present": len(present),
            }
            row.update(_stage_metrics(present, request_epochs))
            rows.append(row)
    return rows


def summarize_retry_samples(samples):
    """Aggregate the forced-retry scenarios, including per-stage subtree work."""
    order = {item["scenario"]: index for index, item in enumerate(RETRY_SCENARIOS)}
    grouped = {}
    for sample in samples:
        grouped.setdefault(sample["scenario"], []).append(sample)
    rows = []
    for scenario in sorted(grouped, key=lambda name: (order.get(name, 99), name)):
        group = grouped[scenario]
        per_sample = [_sample_stage_totals(sample) for sample in group]
        request_epochs = sorted(
            {sample["publication_epoch"] for sample in group if sample.get("publication_epoch") is not None}
        )
        stages = {}
        for stage in sorted(
            {name for totals in per_sample for name in totals}, key=_stage_sort_key
        ):
            present = [totals[stage] for totals in per_sample if stage in totals]
            detail = {"n": len(group), "n_present": len(present)}
            detail.update(_stage_metrics(present, request_epochs))
            stages[stage] = detail
        times = [sample["ms"] for sample in group]
        statuses = {}
        for sample in group:
            statuses[sample["status"]] = statuses.get(sample["status"], 0) + 1
        attempts = next(
            (sample["attempts"] for sample in group if sample.get("attempts")), None
        )
        rows.append(
            {
                "scenario": scenario,
                "n": len(group),
                "statuses": statuses,
                "ms": {
                    "p50": round(percentile(times, 0.5), 3),
                    "p95": round(percentile(times, 0.95), 3),
                    "mean": _average(times),
                    "min": min(times),
                    "max": max(times),
                },
                "attempts": attempts,
                "counters": _counter_means([sample["counters"] for sample in group]),
                "stages": stages,
                "request_epochs": request_epochs,
            }
        )
    return rows


def _stage_brief(row):
    if row is None:
        return None
    fields = (
        "n",
        "n_present",
        "occurrences_mean",
        "elapsed_ms_mean",
        "elapsed_ms_median",
        "elapsed_ms_p95",
        "peak_delta_bytes_n",
        "peak_delta_bytes_median",
        "peak_delta_bytes_p95",
        "peak_delta_bytes_max",
        "own",
        "subtree",
        "observed_epochs",
        "request_epochs",
    )
    return {field: row.get(field) for field in fields}


def _retry_brief(row):
    if row is None:
        return None
    fields = ("n", "statuses", "ms", "attempts", "counters", "stages", "request_epochs")
    return {field: row.get(field) for field in fields}


def _check_manifest(before, after, fields):
    checked = []
    for field in fields:
        checked.append(field)
        if before["manifest"].get(field) != after["manifest"].get(field):
            raise ValueError("manifest mismatch: " + field)
    return checked


def _version_summary(run):
    manifest = run["manifest"]
    return {
        "state_before": manifest.get("state_before"),
        "state_after": manifest.get("state_after"),
        "request_snapshot_env": manifest.get("request_snapshot_env"),
    }


def compare_stage_runs(before, after):
    """Compare the supplementary per-stage accounting of two arms."""
    checked = _check_manifest(
        before,
        after,
        (
            "rounds",
            "seed",
            "warmup_requests",
            "corpus_sha256",
            "cases_sha256",
            "subquestions",
            "temperatures",
            "shadows",
            "passes",
            "sections",
        ),
    )
    before_rows = {
        (row["pass"], row["temperature"], row["shadow"], row["stage"]): row
        for row in before["summary"]
    }
    after_rows = {
        (row["pass"], row["temperature"], row["shadow"], row["stage"]): row
        for row in after["summary"]
    }
    rows = []
    for key in sorted(
        set(before_rows) | set(after_rows),
        key=lambda item: (
            STAGE_PASSES.index(item[0]) if item[0] in STAGE_PASSES else 99,
            TEMPERATURES.index(item[1]) if item[1] in TEMPERATURES else 99,
            item[2],
            _stage_sort_key(item[3]),
        ),
    ):
        b = before_rows.get(key)
        a = after_rows.get(key)
        row = {
            "pass": key[0],
            "temperature": key[1],
            "shadow": key[2],
            "stage": key[3],
            "before": _stage_brief(b),
            "after": _stage_brief(a),
        }
        if b and a:
            if b["elapsed_ms_mean"]:
                row["elapsed_ms_reduction"] = round(
                    1 - a["elapsed_ms_mean"] / b["elapsed_ms_mean"], 4
                )
            if b["peak_delta_bytes_median"] and a["peak_delta_bytes_median"] is not None:
                row["peak_delta_reduction"] = round(
                    1 - a["peak_delta_bytes_median"] / b["peak_delta_bytes_median"], 4
                )
            reductions = {}
            for name in sorted(set(b["own"]) | set(a["own"])):
                before_value = b["own"].get(name, 0)
                after_value = a["own"].get(name, 0)
                if before_value:
                    reductions[name] = round(1 - after_value / before_value, 4)
            if reductions:
                row["own_reduction"] = reductions
        rows.append(row)
    return {
        "manifest_fields_checked": checked,
        "versions": {"before": _version_summary(before), "after": _version_summary(after)},
        "rows": rows,
    }


def compare_retry_runs(before, after):
    """Compare forced-retry scenarios and the cross-subquestion increment."""
    checked = _check_manifest(
        before,
        after,
        (
            "rounds",
            "seed",
            "warmup_requests",
            "corpus_sha256",
            "cases_sha256",
            "scenarios",
            "sections",
            "payload",
        ),
    )
    before_rows = {row["scenario"]: row for row in before["summary"]}
    after_rows = {row["scenario"]: row for row in after["summary"]}
    order = {item["scenario"]: index for index, item in enumerate(RETRY_SCENARIOS)}
    scenarios = {}
    for key in sorted(set(before_rows) | set(after_rows), key=lambda name: (order.get(name, 99), name)):
        b = before_rows.get(key)
        a = after_rows.get(key)
        counters = {}
        for name in sorted(
            set((b or {}).get("counters", {})) | set((a or {}).get("counters", {}))
        ):
            before_value = (b or {}).get("counters", {}).get(name, 0)
            after_value = (a or {}).get("counters", {}).get(name, 0)
            row = {"before": before_value, "after": after_value}
            if before_value:
                row["reduction"] = round(1 - after_value / before_value, 4)
            counters[name] = row
        stages = {}
        for stage in sorted(
            set((b or {}).get("stages", {})) | set((a or {}).get("stages", {})),
            key=_stage_sort_key,
        ):
            stages[stage] = {
                "before": _stage_brief((b or {}).get("stages", {}).get(stage)),
                "after": _stage_brief((a or {}).get("stages", {}).get(stage)),
            }
        scenarios[key] = {
            "before": _retry_brief(b),
            "after": _retry_brief(a),
            "counters": counters,
            "stages": stages,
        }
    cross = {}
    for arm, rows_ in (("before", before_rows), ("after", after_rows)):
        single = rows_.get("single_serial")
        compound = rows_.get("compound_serial")
        if not single or not compound:
            continue
        deltas = {}
        for name in sorted(set(single.get("counters", {})) | set(compound.get("counters", {}))):
            deltas[name] = round(
                compound.get("counters", {}).get(name, 0)
                - single.get("counters", {}).get(name, 0),
                3,
            )
        stage_deltas = {}
        for stage in sorted(
            set(single.get("stages", {})) | set(compound.get("stages", {})),
            key=_stage_sort_key,
        ):
            single_stage = single.get("stages", {}).get(stage)
            compound_stage = compound.get("stages", {}).get(stage)
            stage_deltas[stage] = {
                "occurrences_mean_delta": round(
                    ((compound_stage or {}).get("occurrences_mean") or 0)
                    - ((single_stage or {}).get("occurrences_mean") or 0),
                    3,
                ),
                "subtree": {
                    name: round(
                        ((compound_stage or {}).get("subtree", {}).get(name, 0))
                        - ((single_stage or {}).get("subtree", {}).get(name, 0)),
                        3,
                    )
                    for name in sorted(
                        set((single_stage or {}).get("subtree", {}))
                        | set((compound_stage or {}).get("subtree", {}))
                    )
                },
            }
        cross[arm] = {
            "comparison": "compound_serial - single_serial (extra 3 subquestions)",
            "counters": deltas,
            "stages": stage_deltas,
        }
    return {
        "manifest_fields_checked": checked,
        "versions": {"before": _version_summary(before), "after": _version_summary(after)},
        "scenarios": scenarios,
        "cross_subquestion": cross,
    }


def run_stages(
    rounds=3,
    warmup=1,
    seed=SEED,
    request_snapshot=None,
    passes=STAGE_PASSES,
    subquestions=SUBQUESTIONS,
    shadows=(False, True),
):
    """Supplementary per-stage accounting pass (separate from the frozen matrix).

    Each sampled request runs inside db_trace.collect(peaks=<pass>,
    hierarchy=True) with tracemalloc tracing.  Stage elapsed times therefore
    include tracemalloc/hook cost and are not the frozen latency numbers.
    """
    if rounds < 1:
        raise ValueError("need at least one round")
    if warmup < 1:
        raise ValueError("warmup must be positive")
    passes = tuple(passes)
    for name in passes:
        if name not in STAGE_PASSES:
            raise ValueError("unknown stage pass: %s" % name)
    subquestions = tuple(subquestions)
    shadows = tuple(bool(item) for item in shadows)
    cells = [
        {"subquestions": n, "shadow": shadow}
        for n in subquestions
        for shadow in shadows
    ]
    with _isolated_environment(request_snapshot) as temp_path:
        from fastapi.testclient import TestClient
        from app import source_contract, store
        from app.main import app

        samples = []
        cleared_targets = []
        with TestClient(app) as client:
            state_before = _version_state(store, source_contract)
            for _ in range(2):
                _measure(client, 1, False, False)
            import tracemalloc

            tracemalloc.start()
            try:
                for pass_name in passes:
                    rng = random.Random(seed)
                    for cycle in range(rounds):
                        chosen = list(cells)
                        rng.shuffle(chosen)
                        for cell in chosen:
                            _set_modes(cell["shadow"], False)
                            cleared_targets = _clear_derived_caches()
                            gc.collect()
                            record = _measure(
                                client,
                                cell["subquestions"],
                                cell["shadow"],
                                False,
                                peaks=pass_name,
                                hierarchy=True,
                                memory=True,
                            )
                            record.update(
                                **{
                                    "pass": pass_name,
                                    "temperature": "cold",
                                    "round": cycle + 1,
                                }
                            )
                            samples.append(record)
                    for cell in cells:
                        _set_modes(cell["shadow"], False)
                        for _ in range(warmup):
                            _measure(client, cell["subquestions"], cell["shadow"], False)
                    for cycle in range(rounds):
                        chosen = list(cells)
                        rng.shuffle(chosen)
                        for cell in chosen:
                            gc.collect()
                            record = _measure(
                                client,
                                cell["subquestions"],
                                cell["shadow"],
                                False,
                                peaks=pass_name,
                                hierarchy=True,
                                memory=True,
                            )
                            record.update(
                                **{
                                    "pass": pass_name,
                                    "temperature": "warm",
                                    "round": cycle + 1,
                                }
                            )
                            samples.append(record)
            finally:
                tracemalloc.stop()
            state_after = _version_state(store, source_contract)
            if state_before != state_after:
                raise RuntimeError("publication state changed during stage accounting")
            for sample in samples:
                sample["publication_digest"] = state_before["digest"]
                sample["publication_epoch"] = state_before["epoch"]
        cases = load_quality_cases()
        manifest = {
            "format": "heartqa.retrieval_stage_accounting.v1",
            "created_utc": datetime.now(UTC).isoformat(),
            "python": platform.python_version(),
            "platform": platform.platform(),
            "machine": platform.machine(),
            "logical_cpus": os.cpu_count(),
            "git_commit": _git_value("rev-parse", "HEAD"),
            "git_status_porcelain": _git_value("status", "--porcelain"),
            "rounds": rounds,
            "warmup_requests": warmup,
            "seed": seed,
            "subquestions": list(subquestions),
            "temperatures": list(TEMPERATURES),
            "shadows": list(shadows),
            "schedules": ["serial"],
            "passes": list(passes),
            "payload": dict(PAYLOAD, question="first N of SECTIONS joined"),
            "sections": list(SECTIONS),
            "corpus_sha256": _tree_sha(),
            "cases_sha256": fingerprint([case["question"] for case in cases]),
            "protocol_sha256": _file_sha(ROOT / "docs" / "RETRIEVAL-SNAPSHOT.md"),
            "script_sha256": _file_sha(Path(__file__)),
            "request_snapshot_env": request_snapshot,
            "stage_accounting_method": (
                "db_trace.collect(peaks=<pass>, hierarchy=True); tracemalloc starts "
                "after the two global warm-ups. top pass resets the peak at "
                "top-level stage entry; nested pass resets at child stage entry; "
                "both report peak_bytes - current_at_entry. Top-level peak fields "
                "are null in the nested pass and child fields are null in the top "
                "pass. Stage elapsed/counters are instrumented and are not the "
                "frozen 32-cell latency numbers."
            ),
            "state_before": state_before,
            "state_after": state_after,
            "cold_clears": cleared_targets,
        }
        return {
            "manifest": manifest,
            "summary": summarize_stage_samples(samples),
            "samples": samples,
        }


def _retry_attempt_evidence(body, question):
    trace = body.get("trace") or {}
    parts = body.get("subanswers") or []
    evidence = []
    if trace.get("attempts"):
        evidence.append(
            {
                "where": "top",
                "modes": [item.get("mode") for item in trace["attempts"]],
                "statuses": [item.get("status") for item in trace["attempts"]],
            }
        )
    for index, part in enumerate(parts, 1):
        attempts = (part.get("trace") or {}).get("attempts") or []
        if attempts:
            evidence.append(
                {
                    "where": "subanswer[%d]" % index,
                    "modes": [item.get("mode") for item in attempts],
                    "statuses": [item.get("status") for item in attempts],
                }
            )
    if not evidence:
        raise RuntimeError("natural business retry was not triggered for %r" % question)
    for item in evidence:
        if item["modes"] != ["rag", "sag"]:
            raise RuntimeError(
                "unexpected retry attempts %r for %r" % (item["modes"], question)
            )
    return evidence


def run_retry(rounds=5, warmup=2, seed=SEED, request_snapshot=None, scenarios=None):
    """Supplementary forced-retry accounting (new, separate from old results).

    mode=auto + decision=local + generator=extract makes the real business
    path choose rag, observe an insufficient gap, and retry with sag.  No
    monkeypatch or injected failure is used.  Samples are warm and keep the
    frozen post-to-json timing boundary; they are not part of the 32-cell
    latency matrix.
    """
    if rounds < 1:
        raise ValueError("need at least one round")
    if warmup < 1:
        raise ValueError("warmup must be positive")
    available = {item["scenario"]: item for item in RETRY_SCENARIOS}
    if scenarios is None:
        chosen_scenarios = list(RETRY_SCENARIOS)
    else:
        chosen_scenarios = []
        for name in scenarios:
            if name not in available:
                raise ValueError("unknown retry scenario: %s" % name)
            chosen_scenarios.append(available[name])
    if not chosen_scenarios:
        raise ValueError("need at least one retry scenario")
    with _isolated_environment(request_snapshot) as temp_path:
        from fastapi.testclient import TestClient
        from app import db_trace, source_contract, store
        from app.main import app

        with TestClient(app) as client:
            state_before = _version_state(store, source_contract)

            def measure(scenario, round_number):
                shadow = scenario["shadow"]
                parallel = scenario["schedule"] == "parallel"
                _set_modes(shadow, parallel)
                payload = dict(PAYLOAD)
                payload["mode"] = "auto"
                payload["question"] = scenario["question"]
                with db_trace.collect(hierarchy=True) as collector:
                    started = perf_counter()
                    response = client.post("/api/qa", json=payload)
                    body = response.json()
                    elapsed_ms = (perf_counter() - started) * 1000.0
                    summary = collector.summary()
                if response.status_code != 200:
                    raise RuntimeError(
                        "retry request failed: %s %s" % (response.status_code, body)
                    )
                parts = body.get("subanswers") or []
                evidence = _retry_attempt_evidence(body, scenario["question"])
                return {
                    "scenario": scenario["scenario"],
                    "question": scenario["question"],
                    "schedule": scenario["schedule"],
                    "shadow": bool(shadow),
                    "round": round_number,
                    "ms": round(elapsed_ms, 3),
                    "status": body.get("status"),
                    "sub_statuses": [part.get("status") for part in parts],
                    "attempts": evidence,
                    "counters": summary["counters"],
                    "stages": summary["stages"],
                    "stage_events": summary["stage_events"],
                    "publication_digest": state_before["digest"],
                    "publication_epoch": state_before["epoch"],
                }

            for _ in range(2):
                _measure(client, 1, False, False)
            for scenario in chosen_scenarios:
                for _ in range(warmup):
                    measure(scenario, 0)
            rng = random.Random(seed)
            samples = []
            for cycle in range(rounds):
                chosen = list(chosen_scenarios)
                rng.shuffle(chosen)
                for scenario in chosen:
                    samples.append(measure(scenario, cycle + 1))
            state_after = _version_state(store, source_contract)
            if state_before != state_after:
                raise RuntimeError("publication state changed during retry accounting")
        manifest = {
            "format": "heartqa.retrieval_retry.v1",
            "created_utc": datetime.now(UTC).isoformat(),
            "python": platform.python_version(),
            "platform": platform.platform(),
            "machine": platform.machine(),
            "logical_cpus": os.cpu_count(),
            "git_commit": _git_value("rev-parse", "HEAD"),
            "git_status_porcelain": _git_value("status", "--porcelain"),
            "rounds": rounds,
            "warmup_requests": warmup,
            "seed": seed,
            "scenarios": [
                {
                    "scenario": item["scenario"],
                    "question": item["question"],
                    "schedule": item["schedule"],
                    "shadow": item["shadow"],
                }
                for item in chosen_scenarios
            ],
            "payload": dict(
                PAYLOAD,
                mode="auto",
                question="natural rag->sag retry question; compound adds three earlier subquestions",
            ),
            "sections": list(SECTIONS),
            "corpus_sha256": _tree_sha(),
            "cases_sha256": fingerprint([case["question"] for case in load_quality_cases()]),
            "protocol_sha256": _file_sha(ROOT / "docs" / "RETRIEVAL-SNAPSHOT.md"),
            "script_sha256": _file_sha(Path(__file__)),
            "request_snapshot_env": request_snapshot,
            "timing_method": (
                "ms from before client.post() to after response.json() (same boundary "
                "as the frozen protocol); warm caches, per-scenario warm-ups, scenario "
                "order shuffled per round with the fixed seed; supplementary only."
            ),
            "state_before": state_before,
            "state_after": state_after,
        }
        return {
            "manifest": manifest,
            "summary": summarize_retry_samples(samples),
            "samples": samples,
        }


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    run_parser = commands.add_parser("run")
    run_parser.add_argument("--output", required=True, type=Path)
    run_parser.add_argument("--rounds", type=int, default=DEFAULT_ROUNDS)
    run_parser.add_argument("--warmup", type=int, default=DEFAULT_WARMUP)
    run_parser.add_argument("--seed", type=int, default=SEED)
    run_parser.add_argument("--request-snapshot", choices=["0", "1"], default=None)
    run_parser.add_argument("--no-quality", action="store_true")
    compare_parser = commands.add_parser("compare")
    compare_parser.add_argument("--before", required=True, type=Path)
    compare_parser.add_argument("--after", required=True, type=Path)
    compare_parser.add_argument("--output", required=True, type=Path)
    stages_parser = commands.add_parser("stages")
    stages_parser.add_argument("--output", required=True, type=Path)
    stages_parser.add_argument("--rounds", type=int, default=3)
    stages_parser.add_argument("--warmup", type=int, default=1)
    stages_parser.add_argument("--seed", type=int, default=SEED)
    stages_parser.add_argument("--request-snapshot", choices=["0", "1"], default=None)
    retry_parser = commands.add_parser("retry")
    retry_parser.add_argument("--output", required=True, type=Path)
    retry_parser.add_argument("--rounds", type=int, default=5)
    retry_parser.add_argument("--warmup", type=int, default=2)
    retry_parser.add_argument("--seed", type=int, default=SEED)
    retry_parser.add_argument("--request-snapshot", choices=["0", "1"], default=None)
    retry_parser.add_argument("--scenarios", default=None)
    compare_stages_parser = commands.add_parser("compare-stages")
    compare_stages_parser.add_argument("--before", required=True, type=Path)
    compare_stages_parser.add_argument("--after", required=True, type=Path)
    compare_stages_parser.add_argument("--output", required=True, type=Path)
    compare_retry_parser = commands.add_parser("compare-retry")
    compare_retry_parser.add_argument("--before", required=True, type=Path)
    compare_retry_parser.add_argument("--after", required=True, type=Path)
    compare_retry_parser.add_argument("--output", required=True, type=Path)
    args = parser.parse_args(argv)
    if args.command == "run":
        result = run(
            rounds=args.rounds,
            warmup=args.warmup,
            seed=args.seed,
            request_snapshot=args.request_snapshot,
            quality=not args.no_quality,
        )
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_text(
            json.dumps(result, ensure_ascii=False, sort_keys=True), encoding="utf-8"
        )
        print(json.dumps({
            "output": str(args.output),
            "samples": len(result["samples"]),
            "quality_cases": len(result["quality"]["cases"]),
            "git_commit": result["manifest"]["git_commit"],
            "state": result["manifest"]["state_after"],
        }, ensure_ascii=False))
    elif args.command == "compare":
        before = json.loads(args.before.read_text(encoding="utf-8"))
        after = json.loads(args.after.read_text(encoding="utf-8"))
        comparison = compare_runs(before, after)
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_text(
            json.dumps(comparison, ensure_ascii=False, sort_keys=True, indent=1),
            encoding="utf-8",
        )
        print(json.dumps({
            "primary": comparison["primary"],
            "targets": comparison["targets"],
            "quality": comparison["quality"],
            "shadow_primary_after": comparison["shadow_primary_after"],
            "shadow_primary_before": comparison["shadow_primary_before"],
        }, ensure_ascii=False))
    elif args.command == "stages":
        result = run_stages(
            rounds=args.rounds,
            warmup=args.warmup,
            seed=args.seed,
            request_snapshot=args.request_snapshot,
        )
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_text(
            json.dumps(result, ensure_ascii=False, sort_keys=True), encoding="utf-8"
        )
        print(json.dumps({
            "output": str(args.output),
            "samples": len(result["samples"]),
            "passes": result["manifest"]["passes"],
            "git_commit": result["manifest"]["git_commit"],
            "state": result["manifest"]["state_after"],
        }, ensure_ascii=False))
    elif args.command == "retry":
        scenarios = None
        if args.scenarios:
            scenarios = [item.strip() for item in args.scenarios.split(",") if item.strip()]
        result = run_retry(
            rounds=args.rounds,
            warmup=args.warmup,
            seed=args.seed,
            request_snapshot=args.request_snapshot,
            scenarios=scenarios,
        )
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_text(
            json.dumps(result, ensure_ascii=False, sort_keys=True), encoding="utf-8"
        )
        print(json.dumps({
            "output": str(args.output),
            "samples": len(result["samples"]),
            "scenarios": [row["scenario"] for row in result["summary"]],
            "git_commit": result["manifest"]["git_commit"],
            "state": result["manifest"]["state_after"],
        }, ensure_ascii=False))
    elif args.command == "compare-stages":
        before = json.loads(args.before.read_text(encoding="utf-8"))
        after = json.loads(args.after.read_text(encoding="utf-8"))
        comparison = compare_stage_runs(before, after)
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_text(
            json.dumps(comparison, ensure_ascii=False, sort_keys=True, indent=1),
            encoding="utf-8",
        )
        print(json.dumps({
            "output": str(args.output),
            "rows": len(comparison["rows"]),
            "versions": comparison["versions"],
        }, ensure_ascii=False))
    elif args.command == "compare-retry":
        before = json.loads(args.before.read_text(encoding="utf-8"))
        after = json.loads(args.after.read_text(encoding="utf-8"))
        comparison = compare_retry_runs(before, after)
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_text(
            json.dumps(comparison, ensure_ascii=False, sort_keys=True, indent=1),
            encoding="utf-8",
        )
        print(json.dumps({
            "output": str(args.output),
            "scenarios": sorted(comparison["scenarios"]),
            "versions": comparison["versions"],
        }, ensure_ascii=False))


if __name__ == "__main__":
    main()
