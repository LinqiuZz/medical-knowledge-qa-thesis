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


def _measure(client, n, shadow, parallel):
    from app import db_trace

    _set_modes(shadow, parallel)
    payload = _request_payload(n)
    with db_trace.collect() as collector:
        started = perf_counter()
        response = client.post("/api/qa", json=payload)
        elapsed_ms = (perf_counter() - started) * 1000.0
        body = response.json()
        summary = collector.summary()
    if response.status_code != 200:
        raise RuntimeError("QA request failed: %s %s" % (response.status_code, body))
    parts = body.get("subanswers") or []
    if n > 1 and len(parts) != n:
        raise RuntimeError("split changed: wanted %s subanswers, got %s" % (n, len(parts)))
    return {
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
    else:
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


if __name__ == "__main__":
    main()
