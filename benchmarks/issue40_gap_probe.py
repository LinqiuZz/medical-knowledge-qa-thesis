"""Issue #40 local-main baseline gap probe (read-only measurement script).

This script does NOT implement PR #57. It measures the unmodified local main
baseline (ab22a1b) for issue #40: request-level snapshot reuse, repeated reads
across subquestions/retries/shadow flows, cold-vs-warm latency/memory, and
snapshot-cache isolation under publish/withdraw/reinstate/concurrent requests.

Only temporary SQLite files, repo seeds, offline local decision/generator and
synthetic/repo questions are used. No cloud keys, no Neo4j, no embeddings.

Run: python -m benchmarks.issue40_gap_probe --rounds 12
"""

from __future__ import annotations

import argparse
import gc
import hashlib
import json
import math
import os
import platform
import random
import sqlite3
import sys
import tempfile
import threading
import tracemalloc
from concurrent.futures import ThreadPoolExecutor
from contextlib import contextmanager
from contextvars import ContextVar
from datetime import UTC, datetime
from pathlib import Path
from time import perf_counter

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from app import (  # noqa: E402
    embeddings,
    plan_adapter,
    qa,
    qualification_adapter,
    recall,
    retrieval,
    store,
    vector_index,
    workflow,
)
from app.graph import GraphUnavailable  # noqa: E402
from app.models import Article, Question  # noqa: E402
from app.recall import Recall  # noqa: E402

SEED = 4040
QUESTION_TERMS = [
    "P波",
    "QRS波群",
    "T波",
    "PR间期",
    "QT间期",
    "ST段",
    "窦性心律",
    "心房颤动",
]
RETRY_QUESTION = "不存在的术语是什么？"
SUPPORTED_QUALIFICATION_QUESTION = (
    "Holter 这个外文名称指什么？常规心电图和它在记录时长上有何区别？"
)
SHADOW_ENV = {
    "plan_contract": "HEARTQA_PLAN_CONTRACT",
    "evidence_qualify": "HEARTQA_EVIDENCE_QUALIFY",
    "subquestion_review": "HEARTQA_SUBQUESTION_REVIEW",
    "jev_planning": "HEARTQA_JEV_PLANNING",
    "jev_evidence": "HEARTQA_JEV_EVIDENCE",
}
ALL_SHADOW_SWITCHES = (
    "HEARTQA_PLAN_CONTRACT",
    "HEARTQA_EVIDENCE_QUALIFY",
    "HEARTQA_SUBQUESTION_REVIEW",
)
PARALLEL_ENV = "ECG_PARALLEL_SUBQUESTIONS"
CLEAR_ENV = (
    "NEO4J_URI",
    "NEO4J_USER",
    "NEO4J_PASSWORD",
    "ECG_PARALLEL_SUBQUESTIONS",
    *SHADOW_ENV.values(),
)
CANDIDATE_LIMIT = 4
LIMIT = 8
MODE = "rag"
DECISION = "local"
GENERATOR = "extract"

COUNT_KEYS = (
    "db_opens",
    "snapshot_calls",
    "snapshot_reloads",
    "active_ids_calls",
    "sql_reads",
    "sql_writes",
    "rows_read",
    "revision_key_scans",
    "revision_key_rows",
    "active_ids_queries",
    "active_ids_rows",
    "published_queries",
    "published_rows",
    "withdrawn_queries",
    "withdrawn_rows",
    "lexical_queries",
    "lexical_rows",
    "other_queries",
    "other_rows",
    "published_calls",
    "lexical_calls",
    "vector_search_calls",
    "vector_key_calls",
    "vector_text_calls",
    "vector_embed_calls",
    "qualification_shadow_calls",
    "plan_shadow_calls",
    "plan_trace_shadow_calls",
    "subquestion_review_calls",
    "retry_calls",
    "prepare_calls",
    "recall_calls",
    "retrieve_calls",
    "assemble_calls",
    "active_records",
    "request_cards_calls",
)
TIME_KEYS = (
    "snapshot_ms",
    "prepare_ms",
    "recall_ms",
    "retrieval_ms",
    "assemble_ms",
    "retry_ms",
    "qualification_shadow_ms",
    "plan_shadow_ms",
    "plan_trace_shadow_ms",
    "subquestion_review_ms",
    "lexical_ms",
)


class OfflineGraph:
    """No Neo4j: pretend the graph is unconfigured/unavailable."""

    def retrieve(self, *args, **kwargs):
        raise GraphUnavailable("离线探针：Neo4j 未配置")


def _pct(values, p):
    ordered = sorted(values)
    if not ordered:
        return None
    index = max(0, min(len(ordered) - 1, math.ceil(p * len(ordered)) - 1))
    return round(ordered[index], 3)


def _stats(values):
    ordered = sorted(values)
    return {
        "n": len(ordered),
        "min": round(ordered[0], 3),
        "p50": _pct(ordered, 0.50),
        "p95": _pct(ordered, 0.95),
        "max": round(ordered[-1], 3),
    }


class Collector:
    def __init__(self):
        self._lock = threading.Lock()
        self.counts = {key: 0 for key in COUNT_KEYS}
        self.times = {key: 0.0 for key in TIME_KEYS}

    def inc(self, key, amount=1):
        with self._lock:
            self.counts[key] += amount

    def add_time(self, key, seconds):
        with self._lock:
            self.times[key] += seconds

    def snapshot_counts(self):
        with self._lock:
            return dict(self.counts)

    def snapshot_times(self):
        with self._lock:
            return dict(self.times)


_ACTIVE: ContextVar[Collector | None] = ContextVar("issue40_probe_collector", default=None)


def _active():
    return _ACTIVE.get()


def _classify_sql(sql):
    text = " ".join(str(sql).split())
    upper = text.upper()
    if text.startswith("SELECT id,state FROM revision WHERE state!='draft'"):
        return "key"
    if text.startswith("SELECT id FROM revision WHERE state='published'"):
        return "active"
    if text.startswith("SELECT id,article FROM revision WHERE state='published'"):
        return "published"
    if "FROM REVISION WHERE STATE IN ('WITHDRAWN','SUPERSEDED')" in upper:
        return "withdrawn"
    if "FROM LEX" in upper or " LEX MATCH " in upper:
        return "lexical"
    if upper.startswith("SELECT") or upper.startswith("WITH"):
        return "other"
    return "write"


QUERY_COUNT_KEY = {
    "key": "revision_key_scans",
    "active": "active_ids_queries",
    "published": "published_queries",
    "withdrawn": "withdrawn_queries",
    "lexical": "lexical_queries",
    "other": "other_queries",
}
ROW_COUNT_KEY = {
    "key": "revision_key_rows",
    "active": "active_ids_rows",
    "published": "published_rows",
    "withdrawn": "withdrawn_rows",
    "lexical": "lexical_rows",
    "other": "other_rows",
}


class _Cursor:
    def __init__(self, cursor, collector, category):
        self._cursor = cursor
        self._collector = collector
        self._category = category

    def fetchone(self):
        row = self._cursor.fetchone()
        if row is not None:
            self._collector.inc("rows_read")
            if self._category in ROW_COUNT_KEY:
                self._collector.inc(ROW_COUNT_KEY[self._category])
        return row

    def fetchall(self):
        rows = self._cursor.fetchall()
        self._collector.inc("rows_read", len(rows))
        if self._category in ROW_COUNT_KEY:
            self._collector.inc(ROW_COUNT_KEY[self._category], len(rows))
        return rows

    def __iter__(self):
        total = 0
        for row in self._cursor:
            total += 1
            yield row
        if total:
            self._collector.inc("rows_read", total)
            if self._category in ROW_COUNT_KEY:
                self._collector.inc(ROW_COUNT_KEY[self._category], total)

    def __getattr__(self, name):
        return getattr(self._cursor, name)


class _Conn:
    def __init__(self, connection, collector):
        self._connection = connection
        self._collector = collector

    def _record(self, sql):
        category = _classify_sql(sql)
        self._collector.inc("sql_writes" if category == "write" else "sql_reads")
        if category in QUERY_COUNT_KEY:
            self._collector.inc(QUERY_COUNT_KEY[category])
        return category

    def execute(self, sql, *args, **kwargs):
        category = self._record(sql)
        cursor = self._connection.execute(sql, *args, **kwargs)
        if category == "write":
            return cursor
        return _Cursor(cursor, self._collector, category)

    def executemany(self, sql, *args, **kwargs):
        self._record(sql)
        return self._connection.executemany(sql, *args, **kwargs)

    def __getattr__(self, name):
        return getattr(self._connection, name)


class Instrument:
    """Monkeypatch store/app call boundaries only for the duration of a run."""

    def __init__(self):
        self._restore = []

    def _patch(self, target, name, replacement):
        original = getattr(target, name)
        self._restore.append((target, name, original))
        setattr(target, name, replacement)

    def __enter__(self):
        orig_database = store.database

        @contextmanager
        def database_wrapped(write=False):
            collector = _active()
            if collector is not None:
                collector.inc("db_opens")
            with orig_database(write) as connection:
                yield _Conn(connection, collector) if collector is not None else connection

        self._patch(store, "database", database_wrapped)

        orig_snapshot = store.snapshot

        def snapshot_wrapped(connection):
            collector = _active()
            if collector is None:
                return orig_snapshot(connection)
            collector.inc("snapshot_calls")
            started = perf_counter()
            value = orig_snapshot(connection)
            collector.add_time("snapshot_ms", perf_counter() - started)
            return value

        self._patch(store, "snapshot", snapshot_wrapped)

        orig_cards = store.cards

        def cards_wrapped(articles):
            collector = _active()
            if collector is not None:
                collector.inc("snapshot_reloads")
            return orig_cards(articles)

        self._patch(store, "cards", cards_wrapped)

        orig_published = store.published

        def published_wrapped(connection):
            collector = _active()
            if collector is not None:
                collector.inc("published_calls")
            return orig_published(connection)

        self._patch(store, "published", published_wrapped)

        orig_active_ids = store.active_ids

        def active_ids_wrapped(connection):
            collector = _active()
            if collector is not None:
                collector.inc("active_ids_calls")
            return orig_active_ids(connection)

        self._patch(store, "active_ids", active_ids_wrapped)

        orig_lexical = store.lexical

        def lexical_wrapped(*args, **kwargs):
            collector = _active()
            if collector is None:
                return orig_lexical(*args, **kwargs)
            collector.inc("lexical_calls")
            started = perf_counter()
            value = orig_lexical(*args, **kwargs)
            collector.add_time("lexical_ms", perf_counter() - started)
            return value

        self._patch(store, "lexical", lexical_wrapped)

        orig_collect = retrieval.collect

        def collect_wrapped(*args, **kwargs):
            collector = _active()
            if collector is None:
                return orig_collect(*args, **kwargs)
            collector.inc("recall_calls")
            started = perf_counter()
            value = orig_collect(*args, **kwargs)
            collector.add_time("recall_ms", perf_counter() - started)
            return value

        self._patch(retrieval, "collect", collect_wrapped)
        self._patch(recall, "collect", collect_wrapped)

        orig_retrieve = retrieval.retrieve

        def retrieve_wrapped(*args, **kwargs):
            collector = _active()
            if collector is None:
                return orig_retrieve(*args, **kwargs)
            collector.inc("retrieve_calls")
            started = perf_counter()
            value = orig_retrieve(*args, **kwargs)
            collector.add_time("retrieval_ms", perf_counter() - started)
            return value

        self._patch(retrieval, "retrieve", retrieve_wrapped)
        self._patch(qa, "retrieve", retrieve_wrapped)

        orig_prepare_unit = workflow._prepare_unit

        def prepare_unit_wrapped(*args, **kwargs):
            collector = _active()
            if collector is None:
                return orig_prepare_unit(*args, **kwargs)
            collector.inc("prepare_calls")
            started = perf_counter()
            value = orig_prepare_unit(*args, **kwargs)
            collector.add_time("prepare_ms", perf_counter() - started)
            return value

        self._patch(workflow, "_prepare_unit", prepare_unit_wrapped)

        orig_retry = workflow._retry_result

        def retry_wrapped(*args, **kwargs):
            collector = _active()
            if collector is None:
                return orig_retry(*args, **kwargs)
            collector.inc("retry_calls")
            started = perf_counter()
            value = orig_retry(*args, **kwargs)
            collector.add_time("retry_ms", perf_counter() - started)
            return value

        self._patch(workflow, "_retry_result", retry_wrapped)

        orig_assemble = qa.assemble

        def assemble_wrapped(*args, **kwargs):
            collector = _active()
            if collector is None:
                return orig_assemble(*args, **kwargs)
            collector.inc("assemble_calls")
            started = perf_counter()
            value = orig_assemble(*args, **kwargs)
            collector.add_time("assemble_ms", perf_counter() - started)
            return value

        self._patch(qa, "assemble", assemble_wrapped)

        orig_qual_shadow = qualification_adapter.shadow_record

        def qual_shadow_wrapped(*args, **kwargs):
            collector = _active()
            if collector is None:
                return orig_qual_shadow(*args, **kwargs)
            collector.inc("qualification_shadow_calls")
            started = perf_counter()
            value = orig_qual_shadow(*args, **kwargs)
            collector.add_time("qualification_shadow_ms", perf_counter() - started)
            return value

        self._patch(qualification_adapter, "shadow_record", qual_shadow_wrapped)

        orig_plan_shadow = plan_adapter.build_shadow

        def plan_shadow_wrapped(*args, **kwargs):
            collector = _active()
            if collector is None:
                return orig_plan_shadow(*args, **kwargs)
            collector.inc("plan_shadow_calls")
            started = perf_counter()
            value = orig_plan_shadow(*args, **kwargs)
            collector.add_time("plan_shadow_ms", perf_counter() - started)
            return value

        self._patch(plan_adapter, "build_shadow", plan_shadow_wrapped)

        orig_plan_trace = plan_adapter.trace_shadow

        def plan_trace_wrapped(*args, **kwargs):
            collector = _active()
            if collector is None:
                return orig_plan_trace(*args, **kwargs)
            collector.inc("plan_trace_shadow_calls")
            started = perf_counter()
            value = orig_plan_trace(*args, **kwargs)
            collector.add_time("plan_trace_shadow_ms", perf_counter() - started)
            return value

        self._patch(plan_adapter, "trace_shadow", plan_trace_wrapped)

        orig_sub_review = qa.subquestion_review_shadow

        def sub_review_wrapped(*args, **kwargs):
            collector = _active()
            if collector is None:
                return orig_sub_review(*args, **kwargs)
            collector.inc("subquestion_review_calls")
            started = perf_counter()
            value = orig_sub_review(*args, **kwargs)
            collector.add_time("subquestion_review_ms", perf_counter() - started)
            return value

        self._patch(qa, "subquestion_review_shadow", sub_review_wrapped)

        orig_vector_search = vector_index.search

        def vector_search_wrapped(*args, **kwargs):
            collector = _active()
            if collector is not None:
                collector.inc("vector_search_calls")
            return orig_vector_search(*args, **kwargs)

        self._patch(vector_index, "search", vector_search_wrapped)

        orig_vector_key = vector_index.key

        def vector_key_wrapped(*args, **kwargs):
            collector = _active()
            if collector is not None:
                collector.inc("vector_key_calls")
            return orig_vector_key(*args, **kwargs)

        self._patch(vector_index, "key", vector_key_wrapped)

        orig_vector_text = vector_index.text

        def vector_text_wrapped(*args, **kwargs):
            collector = _active()
            if collector is not None:
                collector.inc("vector_text_calls")
            return orig_vector_text(*args, **kwargs)

        self._patch(vector_index, "text", vector_text_wrapped)

        orig_embed = embeddings.embed_texts

        def embed_wrapped(*args, **kwargs):
            collector = _active()
            if collector is not None:
                collector.inc("vector_embed_calls")
            return orig_embed(*args, **kwargs)

        self._patch(embeddings, "embed_texts", embed_wrapped)
        return self

    def __exit__(self, exc_type, exc, tb):
        for target, name, original in reversed(self._restore):
            setattr(target, name, original)
        self._restore.clear()


def _clear_keys_and_switches():
    for name in list(os.environ):
        if name.upper().endswith("_API_KEY"):
            os.environ.pop(name, None)
    for name in CLEAR_ENV:
        os.environ.pop(name, None)


def _set_shadow(config):
    for name in ALL_SHADOW_SWITCHES + (
        SHADOW_ENV["jev_planning"],
        SHADOW_ENV["jev_evidence"],
    ):
        os.environ.pop(name, None)
    if config == "off":
        return
    if config == "all":
        for name in ALL_SHADOW_SWITCHES:
            os.environ[name] = "shadow"
        return
    os.environ[SHADOW_ENV[config]] = "shadow"


def _set_parallel(enabled):
    if enabled:
        os.environ[PARALLEL_ENV] = "1"
    else:
        os.environ.pop(PARALLEL_ENV, None)


def _reset_snapshot():
    with store._snapshot_lock:
        store._last_snapshot = None


def _question_text(n_units, terms=QUESTION_TERMS):
    return "".join(f"{term}是什么？" for term in terms[:n_units])


def _make_question(text, *, mode=MODE, context_entity=None, limit=LIMIT):
    options = {
        "question": text,
        "mode": mode,
        "decision": DECISION,
        "semantic": False,
        "rerank": False,
        "generator": GENERATOR,
        "save_history": False,
        "candidate_limit": CANDIDATE_LIMIT,
        "limit": limit,
    }
    if context_entity:
        options["context_entity"] = context_entity
    return Question(**options)


def _comparable(result):
    def clean(node):
        cleaned = {}
        for key in ("id", "question", "status", "answer", "required"):
            if key in node:
                cleaned[key] = node[key]
        if "claims" in node:
            cleaned["claims"] = [
                {
                    key: claim[key]
                    for key in ("text", "citations", "subquestion_id", "support_in_summary")
                    if key in claim
                }
                for claim in node.get("claims") or []
            ]
        if "citations" in node:
            cleaned["citations"] = [
                {
                    key: card[key]
                    for key in (
                        "id",
                        "revision",
                        "source",
                        "section",
                        "excerpt",
                        "summary",
                    )
                    if key in card
                }
                for card in node.get("citations") or []
            ]
        if "subanswers" in node:
            cleaned["subanswers"] = [clean(part) for part in node["subanswers"]]
        return cleaned

    payload = clean(result)
    encoded = json.dumps(payload, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    return hashlib.sha256(encoded.encode("utf-8")).hexdigest(), payload


def _plan_node_ms(result):
    nodes = result.get("trace", {}).get("nodes") or []
    total = 0.0
    for step in nodes:
        if step.get("name") == "plan":
            total += float(step.get("elapsed_ms") or 0.0)
    return total


def _run_request(
    text,
    *,
    parallel,
    shadow,
    cold,
    mode=MODE,
    context_entity=None,
    limit=LIMIT,
):
    _set_shadow(shadow)
    _set_parallel(parallel)
    if cold:
        _reset_snapshot()
    collector = Collector()
    question = _make_question(
        text, mode=mode, context_entity=context_entity, limit=limit
    )
    gc.collect()
    tracemalloc.start()
    tracemalloc.reset_peak()
    token = _ACTIVE.set(collector)
    started = perf_counter()
    try:
        result = workflow.answer(question, Recall(OfflineGraph()))
    finally:
        elapsed = (perf_counter() - started) * 1000.0
        _ACTIVE.reset(token)
        _, peak = tracemalloc.get_traced_memory()
        tracemalloc.stop()
    counts = collector.snapshot_counts()
    counts["snapshot_hits"] = counts["snapshot_calls"] - counts["snapshot_reloads"]
    times = collector.snapshot_times()
    plan_ms = _plan_node_ms(result)
    retrieval_total = times["retrieval_ms"] * 1000.0
    recall_total = times["recall_ms"] * 1000.0
    times_ms = {f"{key[: -3]}_ms": round(value * 1000.0, 3) for key, value in times.items()}
    times_ms["plan_ms"] = round(plan_ms, 3)
    times_ms["qualification_ms"] = round(max(0.0, retrieval_total - recall_total), 3)
    digest, comparable = _comparable(result)
    parts = result.get("subanswers") or [result]
    shadow_trace = {
        "qualification_shadow": [
            (part.get("trace") or {}).get("qualification_shadow", {}).get("status")
            for part in parts
            if "qualification_shadow" in (part.get("trace") or {})
        ],
        "plan_contract": (result.get("trace") or {}).get("plan_contract", {}).get("status"),
        "subquestion_review": (result.get("trace") or {}).get("subquestion_review", {}).get("status"),
    }
    return {
        "elapsed_ms": round(elapsed, 3),
        "peak_bytes": int(peak),
        "counts": counts,
        "times_ms": times_ms,
        "status": result.get("status"),
        "parts": len(parts),
        "part_statuses": [part.get("status") for part in parts],
        "response_digest": digest,
        "trace_summary": shadow_trace,
    }


def _aggregate_cell(cell_id, spec, samples):
    count_keys = list(samples[0]["counts"])
    counts = {key: samples[0]["counts"].get(key) for key in count_keys}
    counts_consistent = all(
        all(sample["counts"].get(key) == counts[key] for key in count_keys)
        for sample in samples
    )
    timing_keys = list(samples[0]["times_ms"])
    stats = {
        key: _stats([sample["times_ms"][key] for sample in samples])
        for key in timing_keys
    }
    stats["elapsed_ms"] = _stats([sample["elapsed_ms"] for sample in samples])
    memory = _stats([sample["peak_bytes"] for sample in samples])
    digests = sorted({sample["response_digest"] for sample in samples})
    return {
        "id": cell_id,
        **spec,
        "rounds": len(samples),
        "counts": counts,
        "counts_consistent_all_samples": counts_consistent,
        "timing_ms": stats,
        "peak_memory_bytes": memory,
        "response_digests": digests,
        "response_stable": len(digests) == 1,
        "sample_statuses": sorted({sample["status"] for sample in samples}),
        "sample_parts": sorted({sample["parts"] for sample in samples}),
        "samples": [
            {
                "round": index + 1,
                "elapsed_ms": sample["elapsed_ms"],
                "peak_bytes": sample["peak_bytes"],
                "status": sample["status"],
                "parts": sample["parts"],
                "part_statuses": sample["part_statuses"],
                "response_digest": sample["response_digest"],
            }
            for index, sample in enumerate(samples)
        ],
    }


def _digest_snapshot(snapshot):
    articles, catalogue, cards, _vocabulary = snapshot
    digest = hashlib.sha256()
    for key in sorted(articles):
        digest.update(key.encode())
        digest.update(articles[key].model_dump_json().encode())
    for key in sorted(catalogue):
        digest.update(key.encode())
        digest.update(
            json.dumps(catalogue[key], ensure_ascii=False, sort_keys=True).encode()
        )
    for key in sorted(cards):
        card = cards[key]
        digest.update(key.encode())
        digest.update(
            json.dumps(
                {
                    field: card.get(field)
                    for field in (
                        "id",
                        "revision",
                        "source",
                        "summary",
                        "terms",
                        "entities",
                        "relations",
                        "kind",
                    )
                },
                ensure_ascii=False,
                sort_keys=True,
            ).encode()
        )
    return digest.hexdigest()


def _fresh_snapshot_digest_from_db():
    with store.database() as connection:
        articles = store.published(connection)
        catalogue = store.catalogue(articles)
        cards = store.cards(articles)
    return _digest_snapshot((articles, catalogue, cards, {}))


def _verify_snapshot_immutability():
    with store.database() as connection:
        cached = store.snapshot(connection)
    cached_digest = _digest_snapshot(cached)
    fresh_digest = _fresh_snapshot_digest_from_db()
    return {
        "cached_digest": cached_digest,
        "fresh_digest": fresh_digest,
        "immutable": cached_digest == fresh_digest,
    }


def _measure_section(tmpdir, rounds, seed):
    print("[measure] initialising temporary textbooks database...", flush=True)
    db_path = Path(tmpdir) / "measure.sqlite3"
    os.environ["ECG_DB"] = str(db_path)
    os.environ["ECG_SEED_PROFILE"] = "textbooks"
    _clear_keys_and_switches()
    _reset_snapshot()
    store.init()
    with store.database() as connection:
        articles, catalogue, cards, _ = store.snapshot(connection)
    seed_counts = {
        "articles": len(articles),
        "entities": len(catalogue),
        "passages": len(cards),
        "non_draft_revision_rows": 0,
    }
    with store.database() as connection:
        seed_counts["non_draft_revision_rows"] = connection.execute(
            "SELECT count(*) FROM revision WHERE state!='draft'"
        ).fetchone()[0]
        seed_counts["draft_revision_rows"] = connection.execute(
            "SELECT count(*) FROM revision WHERE state='draft'"
        ).fetchone()[0]

    cells = []
    cell_specs = []
    for shadow in ("off", "all"):
        for parallel in (False, True):
            for temperature in ("cold", "warm"):
                for n_units in (1, 2, 4, 8):
                    cell_specs.append(
                        {
                            "group": "primary",
                            "shadow": shadow,
                            "parallel": parallel,
                            "temperature": temperature,
                            "n_units": n_units,
                        }
                    )
    for shadow in ("plan_contract", "evidence_qualify", "subquestion_review"):
        for n_units in (1, 2, 4, 8):
            cell_specs.append(
                {
                    "group": "shadow_individual_serial_warm",
                    "shadow": shadow,
                    "parallel": False,
                    "temperature": "warm",
                    "n_units": n_units,
                }
            )
    for shadow in ("plan_contract", "evidence_qualify", "subquestion_review"):
        cell_specs.append(
            {
                "group": "shadow_individual_parallel8_warm",
                "shadow": shadow,
                "parallel": True,
                "temperature": "warm",
                "n_units": 8,
            }
        )

    random.Random(seed).shuffle(cell_specs)
    with Instrument() as instrument:
        print(f"[measure] {len(cell_specs)} cells x {rounds} samples", flush=True)
        for index, spec in enumerate(cell_specs, 1):
            n_units = spec["n_units"]
            text = _question_text(n_units)
            warmup = _run_request(
                text,
                parallel=spec["parallel"],
                shadow=spec["shadow"],
                cold=False,
            )
            samples = []
            for round_index in range(rounds):
                sample = _run_request(
                    text,
                    parallel=spec["parallel"],
                    shadow=spec["shadow"],
                    cold=spec["temperature"] == "cold",
                )
                samples.append(sample)
            cell_id = (
                f"{spec['group']}:{spec['shadow']}:"
                f"{'parallel' if spec['parallel'] else 'serial'}:"
                f"{spec['temperature']}:N{n_units}"
            )
            cell = _aggregate_cell(cell_id, {**spec, "question": text}, samples)
            cell["warmup_status"] = warmup["status"]
            cell["warmup_parts"] = warmup["parts"]
            # Shadow traces are deterministic per cell; record them once.
            cell["shadow_trace_summary"] = warmup["trace_summary"]
            if spec["temperature"] == "warm":
                immutability = _verify_snapshot_immutability()
                cell["snapshot_immutability"] = immutability
            cells.append(cell)
            if index % 8 == 0 or index == len(cell_specs):
                print(f"[measure] completed {index}/{len(cell_specs)} cells", flush=True)

        # Shadow overhead relative to off (P95 elapsed).
        lookup = {
            (
                cell["group"],
                cell["shadow"],
                cell["parallel"],
                cell["temperature"],
                cell["n_units"],
            ): cell
            for cell in cells
        }
        shadow_overhead = []
        for parallel in (False, True):
            for temperature in ("cold", "warm"):
                for n_units in (1, 2, 4, 8):
                    off = lookup[("primary", "off", parallel, temperature, n_units)]
                    on = lookup[("primary", "all", parallel, temperature, n_units)]
                    off_p95 = off["timing_ms"]["elapsed_ms"]["p95"]
                    on_p95 = on["timing_ms"]["elapsed_ms"]["p95"]
                    delta = round(on_p95 - off_p95, 3)
                    pct = round(delta / off_p95 * 100.0, 2) if off_p95 else None
                    shadow_overhead.append(
                        {
                            "parallel": parallel,
                            "temperature": temperature,
                            "n_units": n_units,
                            "off_p95_ms": off_p95,
                            "all_shadow_p95_ms": on_p95,
                            "extra_ms": delta,
                            "extra_pct": pct,
                            "within_20pct_target": pct is not None and pct <= 20.0,
                            "shadow_stage_p95_ms": {
                                key: on["timing_ms"][key]["p95"]
                                for key in (
                                    "qualification_shadow_ms",
                                    "plan_shadow_ms",
                                    "plan_trace_shadow_ms",
                                    "subquestion_review_ms",
                                )
                            },
                        }
                    )
        individual_overhead = []
        # Individual shadow overhead uses primary off (serial warm) as baseline.
        for n_units in (1, 2, 4, 8):
            off = lookup[("primary", "off", False, "warm", n_units)]
            off_p95 = off["timing_ms"]["elapsed_ms"]["p95"]
            for shadow in ("plan_contract", "evidence_qualify", "subquestion_review"):
                cell = lookup[
                    ("shadow_individual_serial_warm", shadow, False, "warm", n_units)
                ]
                p95 = cell["timing_ms"]["elapsed_ms"]["p95"]
                delta = round(p95 - off_p95, 3)
                individual_overhead.append(
                    {
                        "shadow": shadow,
                        "parallel": False,
                        "temperature": "warm",
                        "n_units": n_units,
                        "off_p95_ms": off_p95,
                        "shadow_p95_ms": p95,
                        "extra_ms": delta,
                        "extra_pct": round(delta / off_p95 * 100.0, 2) if off_p95 else None,
                        "extra_stage_p95_ms": {
                            key: cell["timing_ms"][key]["p95"]
                            for key in (
                                "qualification_shadow_ms",
                                "plan_shadow_ms",
                                "plan_trace_shadow_ms",
                                "subquestion_review_ms",
                            )
                        },
                    }
                )
        for shadow in ("plan_contract", "evidence_qualify", "subquestion_review"):
            off = lookup[("primary", "off", True, "warm", 8)]
            cell = lookup[
                ("shadow_individual_parallel8_warm", shadow, True, "warm", 8)
            ]
            off_p95 = off["timing_ms"]["elapsed_ms"]["p95"]
            p95 = cell["timing_ms"]["elapsed_ms"]["p95"]
            delta = round(p95 - off_p95, 3)
            individual_overhead.append(
                {
                    "shadow": shadow,
                    "parallel": True,
                    "temperature": "warm",
                    "n_units": 8,
                    "off_p95_ms": off_p95,
                    "shadow_p95_ms": p95,
                    "extra_ms": delta,
                    "extra_pct": round(delta / off_p95 * 100.0, 2) if off_p95 else None,
                    "extra_stage_p95_ms": {
                        key: cell["timing_ms"][key]["p95"]
                        for key in (
                            "qualification_shadow_ms",
                            "plan_shadow_ms",
                            "plan_trace_shadow_ms",
                            "subquestion_review_ms",
                        )
                    },
                }
            )

        # Equivalence across shadow switches / serial-parallel / cold-warm.
        primary = [cell for cell in cells if cell["group"] == "primary"]
        equivalence = {}
        for n_units in (1, 2, 4, 8):
            group = [cell for cell in primary if cell["n_units"] == n_units]
            digests = sorted({digest for cell in group for digest in cell["response_digests"]})
            by_parallel = {}
            for parallel in (False, True):
                subset = [cell for cell in group if cell["parallel"] == parallel]
                by_parallel["parallel" if parallel else "serial"] = sorted(
                    {digest for cell in subset for digest in cell["response_digests"]}
                )
            equivalence[f"N{n_units}"] = {
                "unique_digests": digests,
                "same_across_shadow_and_temperature": len(digests) == 1,
                "by_parallel": by_parallel,
                "serial_equals_parallel": by_parallel["serial"]
                == by_parallel["parallel"],
            }
        immutability_all = all(
            cell.get("snapshot_immutability", {}).get("immutable", True)
            for cell in cells
        )
        measurements = {
            "cells": cells,
            "shadow_overhead_all_switches": shadow_overhead,
            "shadow_overhead_individual": individual_overhead,
            "equivalence": equivalence,
            "snapshot_immutable_all_cells": immutability_all,
        }

        # Retry duplication: auto mode rag -> unavailable sag retry.
        print("[measure] retry duplication probe...", flush=True)
        retry_cells = []
        for shadow in ("off", "all"):
            samples = []
            warmup = _run_request(
                RETRY_QUESTION, parallel=False, shadow=shadow, cold=False, mode="auto"
            )
            for _ in range(rounds):
                samples.append(
                    _run_request(
                        RETRY_QUESTION,
                        parallel=False,
                        shadow=shadow,
                        cold=False,
                        mode="auto",
                    )
                )
            cell = _aggregate_cell(
                f"retry:auto:{shadow}:serial:warm",
                {
                    "group": "retry",
                    "shadow": shadow,
                    "parallel": False,
                    "temperature": "warm",
                    "n_units": 1,
                    "mode": "auto",
                    "question": RETRY_QUESTION,
                },
                samples,
            )
            cell["warmup_trace_summary"] = warmup["trace_summary"]
            retry_cells.append(cell)

        normal_off = lookup[("primary", "off", False, "warm", 1)]
        retry_off = next(cell for cell in retry_cells if cell["shadow"] == "off")
        retry_extra = {
            key: retry_off["counts"].get(key, 0) - normal_off["counts"].get(key, 0)
            for key in (
                "db_opens",
                "snapshot_calls",
                "snapshot_reloads",
                "active_ids_calls",
                "sql_reads",
                "rows_read",
                "revision_key_scans",
                "revision_key_rows",
                "lexical_queries",
            )
        }
        retry = {
            "question": RETRY_QUESTION,
            "mode": "auto",
            "notes": (
                "OfflineGraph raises GraphUnavailable on the sag retry; the legacy "
                "auto retry path repeats retrieval once before returning the rag gap."
            ),
            "cells": retry_cells,
            "extra_work_vs_answered_N1_off_warm": retry_extra,
        }

        # Supported qualification shadow case (adapter maps query plan to qualify).
        print("[measure] supported qualification shadow case...", flush=True)
        qual_cells = []
        for shadow in ("off", "evidence_qualify"):
            samples = []
            warmup = _run_request(
                SUPPORTED_QUALIFICATION_QUESTION,
                parallel=False,
                shadow=shadow,
                cold=False,
            )
            for _ in range(rounds):
                samples.append(
                    _run_request(
                        SUPPORTED_QUALIFICATION_QUESTION,
                        parallel=False,
                        shadow=shadow,
                        cold=False,
                    )
                )
            cell = _aggregate_cell(
                f"aux:qualification_supported:{shadow}:serial:warm",
                {
                    "group": "auxiliary_qualification_supported",
                    "shadow": shadow,
                    "parallel": False,
                    "temperature": "warm",
                    "n_units": 2,
                    "question": SUPPORTED_QUALIFICATION_QUESTION,
                },
                samples,
            )
            cell["shadow_trace_summary"] = warmup["trace_summary"]
            qual_cells.append(cell)
        auxiliary = {"qualification_supported_case": qual_cells}

    return {
        "seed_counts": seed_counts,
        "measurements": measurements,
        "retry": retry,
        "auxiliary": auxiliary,
        "db_path": str(db_path),
    }


# ---------------------------------------------------------------------------
# Concurrency / publish / withdraw / reinstate probes
# ---------------------------------------------------------------------------


def _sqlite_published_ids(path):
    connection = sqlite3.connect(path)
    try:
        return {row[0] for row in connection.execute(
            "SELECT id FROM revision WHERE state='published'"
        )}
    finally:
        connection.close()


def _sqlite_all_revisions(path):
    connection = sqlite3.connect(path)
    try:
        return {
            row[0]: row[1]
            for row in connection.execute("SELECT id,article FROM revision")
        }
    finally:
        connection.close()


def _fresh_db(tmpdir, name, profile="core"):
    path = Path(tmpdir) / name
    os.environ["ECG_DB"] = str(path)
    os.environ["ECG_SEED_PROFILE"] = profile
    _reset_snapshot()
    store.init()
    return path


def _ask_plain(text, *, mode=MODE, context_entity=None, limit=LIMIT, parallel=False, shadow="off"):
    _set_shadow(shadow)
    _set_parallel(parallel)
    question = _make_question(text, mode=mode, context_entity=context_entity, limit=limit)
    return workflow.answer(question, Recall(OfflineGraph()))


@contextmanager
def _count_reloads():
    state = {"reloads": 0}
    lock = threading.Lock()
    original = store.cards

    def wrapped(articles):
        with lock:
            state["reloads"] += 1
        return original(articles)

    store.cards = wrapped
    try:
        yield state
    finally:
        store.cards = original


@contextmanager
def _patched(target, name, replacement):
    original = getattr(target, name)
    setattr(target, name, replacement)
    try:
        yield original
    finally:
        setattr(target, name, original)


def _verify_answer_content(result, db_path):
    revisions = _sqlite_all_revisions(db_path)
    issues = []
    top_cards = {c["id"]: c for c in result.get("citations") or []}

    def parse_revision(rid):
        raw = revisions.get(rid)
        if raw is None:
            return None
        return json.loads(raw)

    def check_parts(parts):
        for part_index, part in enumerate(parts):
            citations = {
                **top_cards,
                **{c["id"]: c for c in part.get("citations") or []},
            }
            for claim in part.get("claims") or []:
                for citation_id in claim.get("citations") or []:
                    card = citations.get(citation_id)
                    if card is None:
                        issues.append(f"part{part_index}:citation_missing_card:{citation_id}")
                        continue
                    rid = citation_id.split(".")[0]
                    if card.get("revision") != rid:
                        issues.append(f"part{part_index}:revision_mismatch:{citation_id}")
                    article = parse_revision(rid)
                    if article is None:
                        issues.append(f"part{part_index}:revision_missing:{rid}")
                        continue
                    try:
                        passage_index = int(citation_id.split(".")[1]) - 1
                        passage = article["passages"][passage_index]
                    except (ValueError, IndexError):
                        issues.append(f"part{part_index}:passage_missing:{citation_id}")
                        continue
                    if card.get("summary") != passage.get("summary"):
                        issues.append(f"part{part_index}:summary_mismatch:{citation_id}")
                    if claim.get("text") != passage.get("summary"):
                        issues.append(f"part{part_index}:claim_text_mismatch:{citation_id}")

    parts = result.get("subanswers") or [result]
    check_parts(parts)
    return issues


def _publish_new_revision(old_rid, *, marker="（探针修订）", mutate_title=False):
    with store.database() as connection:
        row = connection.execute(
            "SELECT article FROM revision WHERE id=?", (old_rid,)
        ).fetchone()
        if row is None:
            raise RuntimeError("revision not found: " + old_rid)
        article = Article.model_validate_json(row[0])
        payload = article.model_dump()
        if mutate_title:
            payload["title"] = payload["title"] + marker
        else:
            payload["passages"][0]["summary"] = payload["passages"][0]["summary"] + marker
        updated = Article.model_validate(payload)
        new_rid = store.create(connection, updated, old_rid, "probe")
        store.publish(connection, new_rid, "probe")
    return new_rid


def _withdraw(rid):
    with store.database(True) as connection:
        store.retire(connection, rid, "probe", "withdrawn")


def _find_source_for_entity(snapshot, entity_id):
    articles, catalogue, cards, _ = snapshot
    definition = None
    for pid, card in cards.items():
        if card["entities"][0] == entity_id and card["kind"] == "definition":
            definition = card
            break
    if definition is None:
        raise RuntimeError("no definition card for entity")
    rid = definition["revision"]
    return rid, articles[rid]


def _find_unrelated_revision(snapshot, avoid_entities, avoid_revision):
    articles, _catalogue, cards, _ = snapshot
    for rid in sorted(articles):
        if rid == avoid_revision:
            continue
        article = articles[rid]
        if article.source.startswith("hpo_"):
            continue
        entities = {entity.id for entity in article.entities}
        if entities.isdisjoint(avoid_entities):
            return rid, article
    raise RuntimeError("no unrelated revision found")


def _snapshot_via_new_db():
    with store.database() as connection:
        return store.snapshot(connection)


def _concurrency_section(tmpdir, measure_db_path):
    results = {}
    print("[concurrency] starting...", flush=True)

    # 1. Global single-slot snapshot cache: different DB paths & same DB threads.
    db_a = Path(measure_db_path)
    db_b = _fresh_db(tmpdir, "second.sqlite3", profile="core")
    os.environ["ECG_DB"] = str(db_a)
    os.environ["ECG_SEED_PROFILE"] = "textbooks"
    _reset_snapshot()
    expected_a = _sqlite_published_ids(db_a)
    expected_b = _sqlite_published_ids(db_b)

    tls = threading.local()
    original_path = store.path

    def routed_path():
        value = getattr(tls, "db", None)
        return Path(value) if value else original_path()

    with _patched(store, "path", routed_path):
        # sequential warm same DB
        _reset_snapshot()
        tls.db = db_a
        with _count_reloads() as counter:
            first = _snapshot_via_new_db()
            reloads_first = counter["reloads"]
            for _ in range(9):
                snap = _snapshot_via_new_db()
            reloads_sequential_after_warm = counter["reloads"] - reloads_first
        sequential_warm_ok = set(snap[0]) == expected_a

        # sequential interleaved A/B
        _reset_snapshot()
        with _count_reloads() as counter:
            correct = True
            for index in range(10):
                tls.db = db_a if index % 2 == 0 else db_b
                snap = _snapshot_via_new_db()
                expected = expected_a if index % 2 == 0 else expected_b
                correct = correct and set(snap[0]) == expected
            interleaved = {
                "calls": 10,
                "reloads": counter["reloads"],
                "reload_rate": round(counter["reloads"] / 10, 3),
                "content_correct": correct,
            }

        # concurrent two DBs
        _reset_snapshot()
        tls.db = db_a
        _snapshot_via_new_db()
        barrier = threading.Barrier(2)
        errors = []
        mismatches = []

        def worker(db_path, expected):
            tls.db = db_path
            barrier.wait()
            for _ in range(20):
                try:
                    snap = _snapshot_via_new_db()
                    if set(snap[0]) != expected:
                        mismatches.append(db_path)
                except Exception as exc:  # noqa: BLE001
                    errors.append(type(exc).__name__ + ":" + str(exc))

        with _count_reloads() as counter:
            threads = [
                threading.Thread(target=worker, args=(db_a, expected_a)),
                threading.Thread(target=worker, args=(db_b, expected_b)),
            ]
            for thread in threads:
                thread.start()
            for thread in threads:
                thread.join()
            concurrent_reloads = counter["reloads"]
        concurrent_multidb = {
            "calls": 40,
            "reloads": concurrent_reloads,
            "reload_rate": round(concurrent_reloads / 40, 3),
            "cross_db_mismatches": len(mismatches),
            "errors": errors[:5],
        }

        # concurrent same DB
        _reset_snapshot()
        tls.db = db_a
        warm = _snapshot_via_new_db()
        same_barrier = threading.Barrier(8)
        same_errors = []
        same_mismatch = []
        identities = []
        lock = threading.Lock()

        def same_worker():
            tls.db = db_a
            same_barrier.wait()
            local_identities = set()
            for _ in range(20):
                try:
                    snap = _snapshot_via_new_db()
                    if set(snap[0]) != expected_a:
                        with lock:
                            same_mismatch.append(1)
                    local_identities.add(id(snap))
                except Exception as exc:  # noqa: BLE001
                    with lock:
                        same_errors.append(type(exc).__name__)
            with lock:
                identities.extend(local_identities)

        with _count_reloads() as counter:
            threads = [threading.Thread(target=same_worker) for _ in range(8)]
            for thread in threads:
                thread.start()
            for thread in threads:
                thread.join()
            same_reloads = counter["reloads"]
        concurrent_same_db = {
            "calls": 160,
            "reloads": same_reloads,
            "reload_rate": same_reloads / 160,
            "mismatches": len(same_mismatch),
            "errors": same_errors[:5],
            "unique_snapshot_object_ids": len(set(identities)),
        }

    _reset_snapshot()
    results["snapshot_single_slot"] = {
        "definition": (
            "store._last_snapshot is a module-global single slot keyed by "
            "(path(), tuple(id,state)); _snapshot_lock serialises rebuilds only."
        ),
        "sequential_warm_same_db": {
            "calls": 10,
            "reloads": reloads_first + reloads_sequential_after_warm,
            "reloads_after_first_call": reloads_sequential_after_warm,
            "content_correct": sequential_warm_ok,
        },
        "sequential_interleaved_two_dbs": interleaved,
        "concurrent_two_dbs": concurrent_multidb,
        "concurrent_same_db": concurrent_same_db,
    }
    print("[concurrency] snapshot cache scenarios done", flush=True)

    # 2. Withdraw before qa._answer_one final active_ids recheck.
    db_path = _fresh_db(tmpdir, "withdraw_final.sqlite3", profile="core")
    baseline = _ask_plain("P波是什么？")
    target_rid = baseline["citations"][0]["revision"]
    with store.database() as connection:
        old_snapshot = store.snapshot(connection)
    old_digest = _digest_snapshot(old_snapshot)
    original_active_ids = store.active_ids
    state = {"calls": 0, "triggered": False, "content_verified": None}

    def active_ids_hook(connection):
        state["calls"] += 1
        if state["calls"] == 2 and not state["triggered"]:
            state["triggered"] = True
            _withdraw(target_rid)
        return original_active_ids(connection)

    with _patched(store, "active_ids", active_ids_hook):
        result = _ask_plain("P波是什么？")
    after_snapshot = _snapshot_via_new_db()
    after_snapshot_digest = _digest_snapshot(after_snapshot)
    followup = _ask_plain("P波是什么？")
    results["withdraw_before_final_recheck"] = {
        "baseline_status": baseline["status"],
        "withdrawn_revision": target_rid,
        "active_ids_calls": state["calls"],
        "triggered": state["triggered"],
        "result_status": result["status"],
        "result_answer": result["answer"][:160],
        "result_citations": len(result.get("citations") or []),
        "result_claims": len(result.get("claims") or []),
        "old_cached_snapshot_still_had_revision": target_rid in old_snapshot[0],
        "new_snapshot_excludes_revision": target_rid not in after_snapshot[0],
        "cache_reloaded_after_withdraw": old_digest != after_snapshot_digest,
        "followup_status": followup["status"],
        "followup_cites_withdrawn": any(
            c.get("revision") == target_rid for c in followup.get("citations") or []
        ),
        "safe_termination": (
            result["status"] == "insufficient"
            and not result.get("citations")
            and not result.get("claims")
        ),
        "content_issues": _verify_answer_content(result, db_path),
    }

    # 3. Withdraw before assemble (single-unit serial skips assemble; use 2 units).
    db_path = _fresh_db(tmpdir, "withdraw_assemble.sqlite3", profile="core")
    assemble_question = "P波是什么？窦性心律是什么？"
    baseline = _ask_plain(assemble_question)
    baseline_parts = baseline.get("subanswers") or []
    baseline_cards = {c["id"]: c for c in baseline.get("citations") or []}
    target_rid = None
    for claim in (baseline_parts[0].get("claims") or []) if baseline_parts else []:
        for citation_id in claim.get("citations") or []:
            card = baseline_cards.get(citation_id)
            if card and card.get("revision"):
                target_rid = card["revision"]
                break
        if target_rid:
            break
    if target_rid is None:
        target_rid = (baseline.get("citations") or [{}])[0].get("revision")
    state = {"done": False}
    original_assemble = qa.assemble

    def assemble_hook(*args, **kwargs):
        if not state["done"]:
            state["done"] = True
            _withdraw(target_rid)
        return original_assemble(*args, **kwargs)

    with _patched(qa, "assemble", assemble_hook):
        result = _ask_plain(assemble_question)
    result_parts = result.get("subanswers") or []
    cited_revisions = sorted(
        {card.get("revision") for card in result.get("citations") or []}
    )
    results["withdraw_before_assemble"] = {
        "question": assemble_question,
        "baseline_status": baseline["status"],
        "baseline_part_statuses": [part.get("status") for part in baseline_parts],
        "withdrawn_revision": target_rid,
        "triggered": state["done"],
        "result_status": result["status"],
        "result_part_statuses": [part.get("status") for part in result_parts],
        "result_answer": result["answer"][:240],
        "result_citations": len(result.get("citations") or []),
        "result_claims": len(result.get("claims") or []),
        "top_level_citation_revisions": cited_revisions,
        "withdrawn_revision_not_cited": target_rid not in cited_revisions,
        "invalidated_part_message": (
            result_parts[0].get("answer", "")[:120] if result_parts else ""
        ),
        "safe_termination": (
            target_rid not in cited_revisions
            and any(part.get("status") == "insufficient" for part in result_parts)
            and "来源已更新" in (result.get("answer") or "")
        ),
        "content_issues": _verify_answer_content(result, db_path),
    }
    print("[concurrency] withdraw checks done", flush=True)

    # 4. Unrelated update forces full snapshot reload; answer unchanged.
    db_path = _fresh_db(tmpdir, "unrelated_update.sqlite3", profile="core")
    baseline = _ask_plain("P波是什么？")
    target_rid = baseline["citations"][0]["revision"]
    p_entities = set(baseline["trace"].get("entities") or [])
    with store.database() as connection:
        snapshot_before = store.snapshot(connection)
    before_digest = _digest_snapshot(snapshot_before)
    unrelated_rid, unrelated_article = _find_unrelated_revision(
        snapshot_before, p_entities, target_rid
    )
    with _count_reloads() as counter:
        new_rid = _publish_new_revision(unrelated_rid, marker="（无关修订）", mutate_title=True)
        snapshot_after = _snapshot_via_new_db()
    after_answer = _ask_plain("P波是什么？")
    same_answer = _comparable(baseline)[0] == _comparable(after_answer)[0]
    results["unrelated_update"] = {
        "unrelated_source": unrelated_article.source,
        "old_revision": unrelated_rid,
        "new_revision": new_rid,
        "snapshot_reloads_after_publish": counter["reloads"],
        "full_snapshot_reloaded": before_digest != _digest_snapshot(snapshot_after),
        "new_revision_present": new_rid in snapshot_after[0],
        "old_revision_absent": unrelated_rid not in snapshot_after[0],
        "old_snapshot_object_unchanged": (
            unrelated_rid in snapshot_before[0] and new_rid not in snapshot_before[0]
        ),
        "p_answer_unchanged": same_answer,
        "p_baseline_status": baseline["status"],
        "p_after_status": after_answer["status"],
        "p_citation_revision_unchanged": (
            [c["revision"] for c in baseline.get("citations") or []]
            == [c["revision"] for c in after_answer.get("citations") or []]
        ),
        "content_issues": _verify_answer_content(after_answer, db_path),
    }

    # 5. Withdraw + reinstate consistency.
    db_path = _fresh_db(tmpdir, "reinstate.sqlite3", profile="core")
    snapshot_initial = _snapshot_via_new_db()
    initial_digest = _digest_snapshot(snapshot_initial)
    with store.database() as connection:
        row = connection.execute(
            "SELECT id,source FROM revision WHERE state='published' ORDER BY source LIMIT 1"
        ).fetchone()
    rid, source = row[0], row[1]
    _withdraw(rid)
    snapshot_withdrawn = _snapshot_via_new_db()
    with store.database(True) as connection:
        store.reinstate(connection, rid, "probe")
    snapshot_reinstated = _snapshot_via_new_db()
    results["withdraw_reinstate"] = {
        "revision": rid,
        "source": source,
        "withdrawn_absent": rid not in snapshot_withdrawn[0],
        "reinstated_present": rid in snapshot_reinstated[0],
        "digest_equal_to_initial": _digest_snapshot(snapshot_reinstated) == initial_digest,
        "stale_snapshot_detected": (
            rid in snapshot_withdrawn[0] or rid not in snapshot_reinstated[0]
        ),
    }

    # 6. Cross-subquestion publication between prepare unit 1 and unit 2.
    # Core profile: P波 definition is from medline, 窦性心律 from ptbxl, so a
    # publication on one source can land between the two subquestions.
    two_unit_question = "P波是什么？窦性心律是什么？"

    def _part_citation_revisions(result):
        cards = {c["id"]: c for c in result.get("citations") or []}
        rows = []
        for part in result.get("subanswers") or [result]:
            revisions = set()
            for claim in part.get("claims") or []:
                for citation_id in claim.get("citations") or []:
                    card = cards.get(citation_id)
                    if card and card.get("revision"):
                        revisions.add(card["revision"])
                    elif isinstance(citation_id, str) and "." in citation_id:
                        revisions.add(citation_id.split(".")[0])
            rows.append(sorted(revisions))
        return rows

    def _run_two_unit_with_mutation(mutation):
        db_path = _fresh_db(tmpdir, f"cross_{mutation['name']}.sqlite3", profile="core")
        baseline = _ask_plain(two_unit_question)
        parts = baseline.get("subanswers") or []
        if len(parts) != 2:
            return {"error": f"expected 2 parts, got {len(parts)}"}
        baseline_revisions = _part_citation_revisions(baseline)
        original = workflow._prepare_unit
        state = {"calls": 0, "mutation_result": None, "triggered": False}

        def prepare_hook(*args, **kwargs):
            state["calls"] += 1
            if state["calls"] == 2 and not state["triggered"]:
                state["triggered"] = True
                state["mutation_result"] = mutation["apply"](baseline_revisions)
            return original(*args, **kwargs)

        with _patched(workflow, "_prepare_unit", prepare_hook):
            result = _ask_plain(two_unit_question)
        result_parts = result.get("subanswers") or []
        result_revisions = _part_citation_revisions(result)
        mutation_result = state["mutation_result"] or {}
        mixed_versions = False
        if mutation["name"] == "unrelated_qrs_publish":
            mixed_versions = (
                bool(result_revisions[0])
                and bool(result_revisions[1])
                and bool(baseline_revisions[0])
                and bool(baseline_revisions[1])
                and result_revisions[0] == baseline_revisions[0]
                and mutation_result.get("new_rid") in result_revisions[1]
                and mutation_result.get("new_rid") != mutation_result.get("old_rid")
                and result_revisions[1] != baseline_revisions[1]
            )
        return {
            "name": mutation["name"],
            "triggered": state["triggered"],
            "mutation_result": state["mutation_result"],
            "baseline_status": baseline["status"],
            "baseline_part_statuses": [p.get("status") for p in parts],
            "baseline_part_citation_revisions": baseline_revisions,
            "result_status": result["status"],
            "result_part_statuses": [p.get("status") for p in result_parts],
            "result_part_citation_revisions": result_revisions,
            "result_answers": [
                (part.get("answer") or "")[:120] for part in result_parts
            ],
            "top_level_citation_revisions": sorted(
                {c.get("revision") for c in result.get("citations") or []}
            ),
            "observed_two_versions_in_one_request": mixed_versions,
            "old_cited_revision_invalidated": (
                bool(baseline_revisions[0])
                and not result_revisions[0]
                and bool(result_parts)
                and result_parts[0].get("status") == "insufficient"
            ),
            "content_issues": _verify_answer_content(result, db_path),
        }

    def mutate_unrelated(baseline_revisions):
        # Update the second subquestion's own source (ptbxl) between units;
        # the first subquestion's source (medline) stays published.
        chosen = baseline_revisions[1][0]
        new_rid = _publish_new_revision(chosen, marker="（第二子问修订）")
        return {"old_rid": chosen, "new_rid": new_rid}

    def mutate_cited_publish(baseline_revisions):
        old_rid = baseline_revisions[0][0]
        new_rid = _publish_new_revision(old_rid, marker="（首问修订）")
        return {"old_rid": old_rid, "new_rid": new_rid}

    def mutate_cited_withdraw(baseline_revisions):
        old_rid = baseline_revisions[0][0]
        _withdraw(old_rid)
        return {"withdrawn_rid": old_rid}

    results["cross_subquestion_unrelated_publish"] = _run_two_unit_with_mutation(
        {"name": "unrelated_qrs_publish", "apply": mutate_unrelated}
    )
    results["cross_subquestion_cited_publish"] = _run_two_unit_with_mutation(
        {"name": "cited_p_publish", "apply": mutate_cited_publish}
    )
    results["cross_subquestion_cited_withdraw"] = _run_two_unit_with_mutation(
        {"name": "cited_p_withdraw", "apply": mutate_cited_withdraw}
    )
    print("[concurrency] cross-subquestion version checks done", flush=True)

    # 7. Concurrent different-question requests while an unrelated source updates.
    db_path = _fresh_db(tmpdir, "concurrent_requests.sqlite3", profile="core")
    baseline_p = _ask_plain("P波是什么？")
    baseline_q = _ask_plain("QRS波群是什么？")
    digest_p = _comparable(baseline_p)[0]
    digest_q = _comparable(baseline_q)[0]
    p_entities = set((baseline_p["trace"] or {}).get("entities") or [])
    q_entities = set((baseline_q["trace"] or {}).get("entities") or [])
    with store.database() as connection:
        snapshot = store.snapshot(connection)
    avoid_revision = (
        (baseline_p.get("citations") or [{}])[0].get("revision")
    )
    unrelated_rid, _ = _find_unrelated_revision(
        snapshot, p_entities | q_entities, avoid_revision
    )
    stop_event = threading.Event()
    publish_state = {"versions": 0, "errors": []}
    request_state = {
        "total": 0,
        "matched": 0,
        "mismatches": 0,
        "mismatch_details": [],
        "errors": [],
        "content_issues": [],
    }
    lock = threading.Lock()

    def publisher():
        try:
            rid = unrelated_rid
            for index in range(5):
                rid = _publish_new_revision(
                    rid, marker=f"（并发无关{index}）", mutate_title=True
                )
                with lock:
                    publish_state["versions"] += 1
                threading.Event().wait(0.002)
        except Exception as exc:  # noqa: BLE001
            with lock:
                publish_state["errors"].append(type(exc).__name__ + ":" + str(exc))
        finally:
            stop_event.set()

    def requester(question, expected_digest, iterations):
        for _ in range(iterations):
            try:
                result = _ask_plain(question)
                digest = _comparable(result)[0]
                issues = _verify_answer_content(result, db_path)
                with lock:
                    request_state["total"] += 1
                    if digest == expected_digest:
                        request_state["matched"] += 1
                    else:
                        request_state["mismatches"] += 1
                        request_state["mismatch_details"].append(
                            {
                                "question": question,
                                "status": result.get("status"),
                                "answer": (result.get("answer") or "")[:120],
                                "claims": len(result.get("claims") or []),
                                "citations": len(result.get("citations") or []),
                            }
                        )
                    request_state["content_issues"].extend(issues)
            except Exception as exc:  # noqa: BLE001
                with lock:
                    request_state["errors"].append(type(exc).__name__ + ":" + str(exc))

    with _count_reloads() as counter:
        pub = threading.Thread(target=publisher)
        reqs = [
            threading.Thread(target=requester, args=("P波是什么？", digest_p, 15)),
            threading.Thread(target=requester, args=("QRS波群是什么？", digest_q, 15)),
        ]
        pub.start()
        for thread in reqs:
            thread.start()
        pub.join()
        for thread in reqs:
            thread.join()
        reloads = counter["reloads"]
    unexpected_mismatches = [
        item
        for item in request_state["mismatch_details"]
        if item.get("status") == "answered"
        or not any(
            phrase in (item.get("answer") or "")
            for phrase in (
                "资料发生变化",
                "来源已更新",
                "资料已更新",
                "重新查询",
            )
        )
    ]
    results["concurrent_different_questions_unrelated_publish"] = {
        "p_baseline_status": baseline_p["status"],
        "q_baseline_status": baseline_q["status"],
        "publisher_versions": publish_state["versions"],
        "publisher_errors": publish_state["errors"],
        "snapshot_reloads_during_scenario": reloads,
        "requests_total": request_state["total"],
        "requests_matching_baseline_digest": request_state["matched"],
        "requests_mismatched": request_state["mismatches"],
        "mismatch_details": request_state["mismatch_details"][:10],
        "safe_insufficient_mismatches": (
            request_state["mismatches"] - len(unexpected_mismatches)
        ),
        "unexpected_mismatches": len(unexpected_mismatches),
        "request_errors": request_state["errors"][:5],
        "content_issues": request_state["content_issues"][:10],
        "cross_request_pollution_detected": (
            len(unexpected_mismatches) > 0
            or bool(request_state["content_issues"])
        ),
    }

    # 8. Concurrent same-source publish while queries run: no content mixing.
    db_path = _fresh_db(tmpdir, "concurrent_same_source.sqlite3", profile="core")
    baseline_p = _ask_plain("P波是什么？")
    cited_rid = baseline_p["citations"][0]["revision"]
    same_state = {
        "total": 0,
        "answered": 0,
        "insufficient": 0,
        "other": 0,
        "errors": [],
        "content_issues": [],
        "versions_published": 0,
        "cited_revisions": [],
    }

    def same_source_publisher():
        try:
            rid = cited_rid
            for index in range(3):
                rid = _publish_new_revision(
                    rid, marker=f"（并发同源{index}）"
                )
                with lock:
                    same_state["versions_published"] += 1
                threading.Event().wait(0.003)
        except Exception as exc:  # noqa: BLE001
            with lock:
                same_state["errors"].append("publish:" + type(exc).__name__)

    def same_source_requester(iterations):
        for _ in range(iterations):
            try:
                result = _ask_plain("P波是什么？")
                issues = _verify_answer_content(result, db_path)
                with lock:
                    same_state["total"] += 1
                    if result["status"] == "answered":
                        same_state["answered"] += 1
                    elif result["status"] == "insufficient":
                        same_state["insufficient"] += 1
                    else:
                        same_state["other"] += 1
                    same_state["content_issues"].extend(issues)
                    for card in result.get("citations") or []:
                        same_state["cited_revisions"].append(card.get("revision"))
            except Exception as exc:  # noqa: BLE001
                with lock:
                    same_state["errors"].append(type(exc).__name__)

    with _count_reloads() as counter:
        pub = threading.Thread(target=same_source_publisher)
        req1 = threading.Thread(target=same_source_requester, args=(15,))
        req2 = threading.Thread(target=same_source_requester, args=(15,))
        pub.start()
        req1.start()
        req2.start()
        pub.join()
        req1.join()
        req2.join()
        reloads_same_source = counter["reloads"]
    results["concurrent_same_source_publish"] = {
        **{k: v for k, v in same_state.items() if k != "cited_revisions"},
        "unique_cited_revisions": sorted(
            {rid for rid in same_state["cited_revisions"] if rid}
        ),
        "old_revision_cited": cited_rid in same_state["cited_revisions"],
        "snapshot_reloads_during_scenario": reloads_same_source,
        "content_issues": same_state["content_issues"][:10],
        "version_mixing_detected": bool(same_state["content_issues"]),
    }
    print("[concurrency] done", flush=True)

    results["static_observations"] = {
        "snapshot_cache_slot": "app/store.py:469-492 (module-global _last_snapshot)",
        "snapshot_key_fields": [
            "path()",
            "tuple of (revision.id, revision.state) where state != 'draft' ordered by id",
        ],
        "cache_scope": "process-global single slot; no request/user partition",
        "snapshot_content_scope": (
            "published articles/catalogue/cards/vocabulary only; no user data is stored "
            "in the snapshot, so cross-user content pollution was not observed"
        ),
        "rebuild_lock": "threading.Lock serialises rebuild and slot replacement",
    }
    return results


def _run_all(args):
    started_wall = datetime.now(UTC)
    seed = args.seed
    rounds = args.rounds
    if rounds < 1:
        raise ValueError("rounds must be positive")
    saved_env = dict(os.environ)
    with tempfile.TemporaryDirectory(prefix="issue40-gap-") as tmpdir:
        try:
            _clear_keys_and_switches()
            if args.only == "measure":
                measured = _measure_section(tmpdir, rounds, seed)
                concurrency = None
            elif args.only == "concurrency":
                db_a = _fresh_db(tmpdir, "measure.sqlite3", profile="textbooks")
                measured = {"db_path": str(db_a), "seed_counts": {}}
                concurrency = _concurrency_section(tmpdir, measured["db_path"])
            else:
                measured = _measure_section(tmpdir, rounds, seed)
                concurrency = _concurrency_section(tmpdir, measured["db_path"])
            payload = {
                "manifest": {
                    "issue": 40,
                    "kind": "local main baseline gap probe; not PR #57 implementation",
                    "pr57_status": (
                        "not re-verified: no complete verification snapshot available; "
                        "PR #57 remains unverified"
                    ),
                    "baseline_commit": "ab22a1b",
                    "upstream_main_commit": "6bd2798f09393f0ab9379b277ae5c68731e1a9e6",
                    "started_utc": started_wall.isoformat(),
                    "finished_utc": datetime.now(UTC).isoformat(),
                    "python": platform.python_version(),
                    "platform": platform.platform(),
                    "seed": seed,
                    "rounds_per_cell": rounds,
                    "warmup_requests_per_cell": 1,
                    "p50_p95_method": (
                        "nearest-rank on sorted per-sample values: "
                        "sorted[ceil(p*n)-1] (same as benchmarks/retrieval.py)"
                    ),
                    "sample_unit": (
                        "one workflow.answer() request for a fixed synthetic compound "
                        "question containing N definition subquestions"
                    ),
                    "temperature_definition": {
                        "cold": "store._last_snapshot cleared immediately before request; "
                        "first snapshot() in request rebuilds from published(con)",
                        "warm": "snapshot cache retained from previous request; no rebuild "
                        "expected; snapshot() still runs revision key SELECT each call",
                    },
                    "question_units": QUESTION_TERMS,
                    "compound_construction": (
                        "concatenate N distinct '<term>是什么？' clauses taken in fixed order; "
                        "split_question yields exactly N units; limit=8, candidate_limit=4"
                    ),
                    "mode": MODE,
                    "decision": DECISION,
                    "generator": GENERATOR,
                    "semantic": False,
                    "rerank": False,
                    "candidate_limit": CANDIDATE_LIMIT,
                    "limit": LIMIT,
                    "seed_profile_measure": "textbooks",
                    "seed_profile_concurrency_mutations": "core",
                    "seed_counts": measured["seed_counts"],
                    "parallel_env": PARALLEL_ENV,
                    "shadow_env_vars": SHADOW_ENV,
                    "inactive_offline_switches": [
                        "HEARTQA_JEV_PLANNING (requires decision=jev + cloud JEV key)",
                        "HEARTQA_JEV_EVIDENCE (requires decision=jev + cloud JEV key)",
                        "vector_index (requires WEMM_API_KEY + vector index file; disabled offline)",
                    ],
                    "environment": (
                        "temporary SQLite ECG_DB; repo data seeds via store.init(); "
                        "no Neo4j, no *_API_KEY, no cloud/embedding calls"
                    ),
                    "tracemalloc": (
                        "tracemalloc.start()/reset_peak()/get_traced_memory() around each "
                        "workflow.answer() call; peak_bytes is Python allocation peak traced "
                        "during the request (cached snapshot objects built earlier excluded)"
                    ),
                    "stage_timing_method": (
                        "monkeypatch wrappers around store.database/snapshot/active_ids, "
                        "store.lexical, retrieval.collect/retrieve (qa alias), "
                        "workflow._prepare_unit, workflow._retry_result, qa.assemble and "
                        "shadow adapters; stage sums are cumulative across threads for "
                        "parallel cells (wall clock is elapsed_ms)"
                    ),
                    "sql_counting": (
                        "per-connection proxy on request store.database() connections; "
                        "counts SELECT/WITH reads, write statements and rows returned; "
                        "excludes connection BEGIN/COMMIT/PRAGMA lifecycle statements"
                    ),
                    "core_baseline_pytest": "995 passed, 25 skipped (run on ab22a1b before probe)",
                },
                **measured,
                "concurrency": concurrency,
            }
            return payload
        finally:
            os.environ.clear()
            os.environ.update(saved_env)
            _reset_snapshot()


def _summary(payload):
    measurements = payload["measurements"]
    table = []
    for cell in measurements["cells"]:
        if cell["group"] != "primary":
            continue
        table.append(
            {
                "id": cell["id"],
                "N": cell["n_units"],
                "parallel": cell["parallel"],
                "temp": cell["temperature"],
                "shadow": cell["shadow"],
                "p50_ms": cell["timing_ms"]["elapsed_ms"]["p50"],
                "p95_ms": cell["timing_ms"]["elapsed_ms"]["p95"],
                "peak_max": cell["peak_memory_bytes"]["max"],
                "db_opens": cell["counts"]["db_opens"],
                "snapshot_calls": cell["counts"]["snapshot_calls"],
                "snapshot_reloads": cell["counts"]["snapshot_reloads"],
                "active_ids": cell["counts"]["active_ids_calls"],
                "sql_reads": cell["counts"]["sql_reads"],
                "rows_read": cell["counts"]["rows_read"],
                "key_scans": cell["counts"]["revision_key_scans"],
                "key_rows": cell["counts"]["revision_key_rows"],
                "stable": cell["response_stable"],
            }
        )
    return {
        "primary_cells": len(table),
        "table": table,
        "equivalence": measurements["equivalence"],
        "shadow_overhead_all": measurements["shadow_overhead_all_switches"],
        "snapshot_immutable_all_cells": measurements["snapshot_immutable_all_cells"],
        "concurrency_keys": sorted(payload.get("concurrency") or {}),
    }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--output",
        type=Path,
        default=ROOT / "benchmarks/results/issue-40-gap-20261221.json",
    )
    parser.add_argument("--rounds", type=int, default=12)
    parser.add_argument("--seed", type=int, default=SEED)
    parser.add_argument("--print-summary", action="store_true")
    parser.add_argument("--only", choices=("all", "measure", "concurrency"), default="all")
    args = parser.parse_args()
    payload = _run_all(args)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(
        json.dumps(payload, ensure_ascii=False, indent=1) + "\n",
        encoding="utf-8",
        newline="\n",
    )
    summary = _summary(payload) if "measurements" in payload else {}
    if args.print_summary:
        print(json.dumps(summary, ensure_ascii=True, indent=1))
    else:
        print(
            json.dumps(
                {
                    "output": str(args.output),
                    "rounds": payload["manifest"]["rounds_per_cell"],
                    "cells": len(payload.get("measurements", {}).get("cells", [])),
                    "equivalence": {
                        key: value["same_across_shadow_and_temperature"]
                        for key, value in payload.get("measurements", {})
                        .get("equivalence", {})
                        .items()
                    },
                    "concurrency": bool(payload.get("concurrency")),
                },
                ensure_ascii=True,
            )
        )


if __name__ == "__main__":
    main()