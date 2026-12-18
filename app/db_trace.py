"""Opt-in read accounting used by the issue #40 snapshot benchmark.

Instrumentation is dormant unless a collector is installed with
``db_trace.collect()``.  Production calls only pay one ContextVar lookup per
hook; no SQL, answers or traces change when the collector is absent.

A collector is shared by every worker thread a request copies its context to.
Counters are attributed to the current ``db_trace.stage(name)`` name; stage
elapsed times can overlap when stages nest (for example recall inside retrieve).
"""

from __future__ import annotations

from contextlib import contextmanager
from contextvars import ContextVar
from threading import Lock
from time import perf_counter

_CURRENT = ContextVar("heartqa_db_trace", default=None)
_STAGE = ContextVar("heartqa_db_trace_stage", default="request")

COUNTERS = (
    "connection_opens",
    "write_connection_opens",
    "database_blocks",
    "statements",
    "select_statements",
    "vm_steps",
    "snapshot_reads",
    "snapshot_loads",
    "snapshot_cache_hits",
    "active_checks",
    "epoch_probes",
    "view_reloads",
    "fts_queries",
    "fts_cache_hits",
    "withdrawn_scans",
    "withdrawn_cache_hits",
    "alias_index_builds",
    "vector_digest_hashes",
)

VM_STEP = 200


class Collector:
    """Thread-safe counter set for one benchmark request."""

    def __init__(self):
        self._lock = Lock()
        self._totals = {}
        self._stages = {}
        self._stage_ms = {}

    def count(self, name, n=1):
        stage = _STAGE.get()
        with self._lock:
            self._totals[name] = self._totals.get(name, 0) + n
            bucket = self._stages.setdefault(stage, {})
            bucket[name] = bucket.get(name, 0) + n

    def add_time(self, stage, milliseconds):
        with self._lock:
            self._stage_ms[stage] = self._stage_ms.get(stage, 0.0) + milliseconds

    def summary(self):
        with self._lock:
            stages = {}
            for name in sorted(set(self._stages) | set(self._stage_ms)):
                stages[name] = {
                    **self._stages.get(name, {}),
                    "elapsed_ms": round(self._stage_ms.get(name, 0.0), 3),
                }
            return {
                "counters": {key: self._totals.get(key, 0) for key in COUNTERS},
                "stages": stages,
            }

    def on_statement(self, sql):
        self.count("statements")
        if sql.lstrip().upper().startswith("SELECT"):
            self.count("select_statements")

    def on_progress(self):
        self.count("vm_steps", VM_STEP)
        return 0


def active():
    return _CURRENT.get()


def count(name, n=1):
    collector = _CURRENT.get()
    if collector is not None:
        collector.count(name, n)


@contextmanager
def collect():
    """Install a collector for the current request context and return it."""
    collector = Collector()
    token = _CURRENT.set(collector)
    try:
        yield collector
    finally:
        _CURRENT.reset(token)


@contextmanager
def stage(name):
    """Attribute the enclosed database work to a named benchmark stage."""
    collector = _CURRENT.get()
    if collector is None:
        yield
        return
    token = _STAGE.set(name)
    started = perf_counter()
    try:
        yield
    finally:
        collector.add_time(name, (perf_counter() - started) * 1000)
        _STAGE.reset(token)


def attach(con, write=False):
    """Attach statement/VM counters to a freshly opened SQLite connection."""
    collector = _CURRENT.get()
    if collector is None:
        return
    collector.count("connection_opens")
    if write:
        collector.count("write_connection_opens")
    con.set_trace_callback(collector.on_statement)
    con.set_progress_handler(collector.on_progress, VM_STEP)
