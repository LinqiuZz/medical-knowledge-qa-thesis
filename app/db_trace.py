"""Opt-in read accounting used by the issue #40 snapshot benchmark.

Instrumentation is dormant unless a collector is installed with
``db_trace.collect()``.  Production calls only pay one ContextVar lookup per
hook; no SQL, answers or traces change when the collector is absent.

A collector is shared by every worker thread a request copies its context to.
Counters are attributed to the current ``db_trace.stage(name)`` name; stage
elapsed times can overlap when stages nest (for example recall inside retrieve).

Supplementary stage accounting is opt-in as well:

* ``collect(hierarchy=True)`` records one event per stage occurrence with the
  counters attributed to the stage itself and to its nested subtree; the frozen
  ``summary()["stages"]`` view keeps its original innermost-stage attribution.
* ``collect(peaks="top"|"nested")`` wraps stage occurrences with tracemalloc.
  "top" resets the peak at top-level stage entry; "nested" resets it at child
  stage entry.  The two are separate passes because a global tracemalloc peak
  reset in a child would otherwise hide the parent stage peak.
* ``observe_version(epoch)`` records the publication epoch a stage confirmed.
"""

from __future__ import annotations

from contextlib import contextmanager
from contextvars import ContextVar
from threading import Lock
from time import perf_counter

_CURRENT = ContextVar("heartqa_db_trace", default=None)
_STAGE = ContextVar("heartqa_db_trace_stage", default="request")
# Immutable ancestry tuple; frame dictionaries are shared and updated under the
# collector lock so copy_context() workers can attribute counts to an ancestor.
_STAGE_STACK = ContextVar("heartqa_db_trace_stage_stack", default=())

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

    def __init__(self, peaks=None, hierarchy=False):
        if peaks not in (None, "off", "top", "nested"):
            raise ValueError("peaks must be None, off, top or nested")
        self._lock = Lock()
        self._totals = {}
        self._stages = {}
        self._stage_ms = {}
        self._peaks = None if peaks in (None, "off") else peaks
        self._hierarchy = bool(hierarchy)
        self._events = []
        self._next_seq = 0

    def count(self, name, n=1):
        stage = _STAGE.get()
        with self._lock:
            self._totals[name] = self._totals.get(name, 0) + n
            bucket = self._stages.setdefault(stage, {})
            bucket[name] = bucket.get(name, 0) + n
            if self._hierarchy:
                frames = _STAGE_STACK.get()
                for frame in frames:
                    subtree = frame["subtree"]
                    subtree[name] = subtree.get(name, 0) + n
                if frames:
                    own = frames[-1]["own"]
                    own[name] = own.get(name, 0) + n

    def add_time(self, stage, milliseconds):
        with self._lock:
            self._stage_ms[stage] = self._stage_ms.get(stage, 0.0) + milliseconds

    def observe_version(self, epoch):
        """Record the publication epoch the current stage just read/confirmed."""
        if epoch is None:
            return
        with self._lock:
            frames = _STAGE_STACK.get()
            if frames:
                frames[-1]["observed_epochs"].add(int(epoch))

    def _tracks_peaks(self, depth):
        if self._peaks == "top":
            return depth == 0
        if self._peaks == "nested":
            return depth > 0
        return False

    def _start_frame(self, name, depth, base_current=None):
        with self._lock:
            seq = self._next_seq
            self._next_seq += 1
        return {
            "stage": name,
            "depth": depth,
            "seq": seq,
            "elapsed_ms": None,
            "peak_bytes": None,
            "peak_delta_bytes": None,
            "current_bytes": None,
            "base_current": base_current,
            "own": {},
            "subtree": {},
            "observed_epochs": set(),
        }

    def _finish_frame(self, frame, elapsed_ms):
        with self._lock:
            frame["elapsed_ms"] = round(elapsed_ms, 3)
            self._events.append(frame)

    def _event_summary(self, frame):
        return {
            "stage": frame["stage"],
            "depth": frame["depth"],
            "seq": frame["seq"],
            "elapsed_ms": frame["elapsed_ms"],
            "peak_bytes": frame["peak_bytes"],
            "peak_delta_bytes": frame["peak_delta_bytes"],
            "current_bytes": frame["current_bytes"],
            "own": {key: value for key, value in sorted(frame["own"].items()) if value},
            "subtree": {
                key: value for key, value in sorted(frame["subtree"].items()) if value
            },
            "observed_epochs": sorted(frame["observed_epochs"]),
        }

    def summary(self):
        with self._lock:
            stages = {}
            for name in sorted(set(self._stages) | set(self._stage_ms)):
                stages[name] = {
                    **self._stages.get(name, {}),
                    "elapsed_ms": round(self._stage_ms.get(name, 0.0), 3),
                }
            events = [
                self._event_summary(frame)
                for frame in sorted(self._events, key=lambda item: item["seq"])
            ]
            return {
                "counters": {key: self._totals.get(key, 0) for key in COUNTERS},
                "stages": stages,
                "stage_events": events,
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


def observe_version(epoch):
    """Note the publication epoch used in the current stage, if any."""
    collector = _CURRENT.get()
    if collector is not None:
        collector.observe_version(epoch)


@contextmanager
def collect(peaks=None, hierarchy=False):
    """Install a collector for the current request context and return it."""
    collector = Collector(peaks=peaks, hierarchy=hierarchy)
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
    frames = _STAGE_STACK.get()
    depth = len(frames)
    track = collector._tracks_peaks(depth)
    frame = None
    stack_token = None
    base_current = None
    if track:
        import tracemalloc

        if tracemalloc.is_tracing():
            base_current, _ = tracemalloc.get_traced_memory()
            tracemalloc.reset_peak()
        else:
            track = False
    if collector._hierarchy or track:
        frame = collector._start_frame(name, depth, base_current)
        stack_token = _STAGE_STACK.set(frames + (frame,))
    try:
        yield
    finally:
        elapsed_ms = (perf_counter() - started) * 1000
        collector.add_time(name, elapsed_ms)
        if track:
            import tracemalloc

            current, peak = tracemalloc.get_traced_memory()
            with collector._lock:
                frame["peak_bytes"] = peak
                frame["peak_delta_bytes"] = max(0, peak - base_current)
                frame["current_bytes"] = current
        if frame is not None:
            collector._finish_frame(frame, elapsed_ms)
            _STAGE_STACK.reset(stack_token)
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
