"""Run the v3 chain-subset four-arm recall ablation using local interfaces only.

The runner copies the SQLite database, verifies the frozen v3 suite and snapshot
digests, and invokes the existing planning/workflow interfaces.  All four arms
fix ``decision=local``, ``semantic=False``, ``rerank=False`` and
``generator=extract``; API-key variables are removed for the duration and
gateway attempts are checked.  When Neo4j is not configured the graph arm is
left explicitly unverified (never zero, never a success).  The opt-in
``graph_backend="snapshot"`` mode replays the current graph retrieve query
from the same frozen Article rows as a clearly labelled local graph arm; it
is not a Neo4j connection or an equivalence test.  Vector absence is recorded
in the environment block; vector retrieval is not requested by these arms.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import sqlite3
from collections import Counter
from contextlib import closing, contextmanager
from pathlib import Path
from tempfile import TemporaryDirectory
from time import perf_counter
from types import SimpleNamespace

from . import multihop_ablation as ab

ROOT = Path(__file__).resolve().parents[1]
SUITE = ROOT / "benchmarks" / "independent_v3.jsonl"
MANIFEST_PATH = ROOT / "benchmarks" / "independent_v3.manifest.json"
SOURCE_DB = ROOT / "runtime" / "knowledge.sqlite3"
CHAIN_ROWS = 25


def _sha256(text):
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def load_chain_cases(suite_path=SUITE, manifest_path=MANIFEST_PATH):
    """Load and verify the frozen v3 suite, returning its 25 chain rows.

    The suite-level digest, manifest count and chain-subset count are checked
    before any row is used.  The snapshot digest is checked once the temporary
    database has been opened (see :func:`run_four_arm_v3`).
    """
    manifest = json.loads(Path(manifest_path).read_text("utf-8"))
    content = Path(suite_path).read_text("utf-8")
    if _sha256(content) != manifest["sha256"]:
        raise ValueError("v3 suite changed after freeze (sha256 mismatch)")
    cases = [json.loads(line) for line in content.splitlines() if line]
    if len(cases) != manifest["questions"]:
        raise ValueError("v3 suite question count changed")
    chain_cases = [case for case in cases if case.get("hops")]
    if len(chain_cases) != CHAIN_ROWS:
        raise ValueError(f"v3 chain subset expected {CHAIN_ROWS} rows, got {len(chain_cases)}")
    ids = [case["id"] for case in chain_cases]
    if len(ids) != len(set(ids)):
        raise ValueError("v3 chain subset has duplicate ids")
    for case in chain_cases:
        hops = case["hops"]
        if len(hops) not in (2, 3):
            raise ValueError(f"v3 chain {case['id']} has invalid hop count")
        if not case.get("gold"):
            raise ValueError(f"v3 chain {case['id']} has no gold passages")
    return chain_cases, manifest


def _backup_sqlite(source, destination):
    with closing(sqlite3.connect(source)) as source_db, closing(sqlite3.connect(destination)) as dest_db:
        source_db.backup(dest_db)


def _copy_vector_index(source_db, destination_db):
    source = source_db.with_suffix(".vectors.sqlite3")
    if source.is_file():
        _backup_sqlite(source, destination_db.with_suffix(".vectors.sqlite3"))


@contextmanager
def _offline_environment(db_path):
    """Point the app at the temp database and remove all API-key variables."""
    saved = {}
    for name in list(os.environ):
        if name.endswith("_API_KEY"):
            saved[name] = os.environ.pop(name)
    old_db = os.environ.get("ECG_DB")
    os.environ["ECG_DB"] = str(db_path)
    try:
        yield len(saved)
    finally:
        if old_db is None:
            os.environ.pop("ECG_DB", None)
        else:
            os.environ["ECG_DB"] = old_db
        os.environ.update(saved)


def _gateway_attempts():
    """Read process-local provider attempt counts (no network access)."""
    from app import gateway

    providers = gateway.transport.report().get("providers", {})
    return sum(int(counts.get("attempts", 0)) for counts in providers.values())


def _empty_trial(trace, final_ids):
    """Make the minimal scoring view consumed by benchmarks.retrieval.score."""
    trial = SimpleNamespace(
        pool=set(final_ids),
        eligible=set(),
        usage=Counter(),
        failures=[],
        calls=dict(trace.get("retrieval_api_calls") or {}),
        actions=[],
        retries=0,
        degradations=[],
        reranked=bool(trace.get("reranked")),
    )
    for pid, reason in (trace.get("evidence_filter") or {}).items():
        if reason == "eligible":
            trial.eligible.add(pid)
    return trial


def _api_calls(trace):
    return sum(
        int(value or 0)
        for value in (trace.get("retrieval_api_calls") or {}).values()
        if isinstance(value, (int, float))
    )


def run_four_arm_v3(
    *,
    source_db=None,
    budget=None,
    case_ids=None,
    arms=None,
    graph_backend="auto",
):
    """Run the frozen v3 chain subset through all explicitly requested arms.

    Returns the :func:`benchmarks.multihop_ablation.build_four_arm_report`
    result plus ``environment``, ``runner`` and row-level ``records``.  A
    missing Neo4j configuration leaves the graph arm unverified and makes the
    report ``partial``; pass ``graph_backend="snapshot"`` to run the named
    local snapshot replay instead.  No paid provider is called: API keys are
    removed in the temporary environment, all model flags are off, and nonzero
    gateway attempt counts fail the run instead of being reported as a result.
    """
    from app import store, vector_index, workflow
    from app.models import Question
    from app.planning import Gap, parse
    from app.recall import Recall

    from .independent_retrieval import CASE_LIMIT, cards_snapshot_digest
    from .retrieval import score

    if graph_backend not in {"auto", "neo4j", "snapshot"}:
        raise ValueError(f"unknown graph_backend: {graph_backend}")
    source = Path(source_db or SOURCE_DB).resolve()
    if not source.is_file():
        raise FileNotFoundError(source)
    cases, manifest = load_chain_cases()
    if case_ids is not None:
        wanted = [str(item) for item in case_ids]
        known = {case["id"] for case in cases}
        unknown = sorted(set(wanted) - known)
        if unknown:
            raise ValueError(f"unknown v3 chain case ids: {unknown}")
        wanted_set = set(wanted)
        cases = [case for case in cases if case["id"] in wanted_set]
    budget = CASE_LIMIT if budget is None else int(budget)
    if budget < 1:
        raise ValueError("budget must be positive")
    requested_arms = list(ab.ARM_ORDER) if arms is None else list(arms)
    bad_arms = sorted(set(requested_arms) - set(ab.ARM_ORDER))
    if bad_arms:
        raise ValueError(f"unknown arm(s): {bad_arms}")
    requested_arms = [name for name in ab.ARM_ORDER if name in requested_arms]
    if not requested_arms:
        raise ValueError("no arms requested")

    records = {}
    vector_info = {"status": "unavailable", "reason": "not checked"}
    graph_info = {"status": "unverified", "reason": "not attempted"}
    gateway_delta = None
    cleared = 0
    total_api_calls = 0

    with TemporaryDirectory(prefix="multihop-v3-") as temp:
        destination = Path(temp) / "knowledge.sqlite3"
        _backup_sqlite(source, destination)
        _copy_vector_index(source, destination)
        with _offline_environment(destination) as cleared:
            with store.database() as db:
                articles, catalogue, evidence, vocabulary = store.snapshot(db)
            digest = cards_snapshot_digest(evidence)
            if digest != manifest["snapshot_sha256"]:
                raise ValueError("v3 published card snapshot changed after freeze")
            try:
                vector_info = vector_index.availability(evidence)
            except Exception as exc:  # an absent index is an explicit fact
                vector_info = {"status": "unavailable", "error": type(exc).__name__}
            gateway_before = _gateway_attempts()

            def run_arm(arm, graph):
                rows = []
                recall = Recall(graph)
                for case in cases:
                    settings = ab.arm_settings(arm)
                    question = Question(
                        question=case["question"],
                        candidate_limit=budget,
                        save_history=False,
                        **settings,
                    )
                    query = parse(question, catalogue, evidence, vocabulary)
                    started = perf_counter()
                    result = workflow.answer(question, recall)
                    elapsed_ms = (perf_counter() - started) * 1000
                    trace = result.get("trace") or {}
                    calls = _api_calls(trace)
                    if calls:
                        raise RuntimeError(
                            f"paid retrieval API call observed for {case['id']} {arm}: {calls}"
                        )
                    channels = trace.get("retrieved_by") or {}
                    final_ids = list(dict.fromkeys(str(pid) for pid in (channels.get("fusion") or [])))
                    if len(final_ids) > budget:
                        raise RuntimeError(f"{arm} {case['id']} returned more than budget candidates")
                    trial = _empty_trial(trace, final_ids)
                    try:
                        row = score(case, result, evidence, trial, elapsed_ms)
                    except Exception as exc:
                        raise RuntimeError(
                            f"scoring failed for {case['id']} {arm}: "
                            f"{type(exc).__name__}: {str(exc)[:200]}"
                        ) from exc
                    row.pop("units", None)
                    for field in ("gold", "candidate", "eligible", "direct", "support"):
                        row[field] = ab.passage_ids(row.get(field), evidence)
                    row["id"] = case["id"]
                    row["budget"] = budget
                    row["arm"] = arm
                    path_plan = getattr(query, "path", None)
                    if isinstance(query, Gap) or path_plan is None or not getattr(query, "ids", None):
                        row["target_ok"] = False
                        row["ledger"] = {
                            "path_complete": False,
                            "first_gap": "upstream_target",
                            "hop_coverage": [],
                            "recall_ledger": ab.build_recall_ledger(
                                trace, requested=question.mode, budget=budget, settings=settings
                            ),
                        }
                    else:
                        row["target_ok"] = len(query.ids) == 1 and str(query.ids[0]) == str(
                            case["hops"][0]["from"]
                        )
                        row["ledger"] = ab.build_hop_ledger(
                            path_plan,
                            query.ids[0],
                            evidence,
                            candidate_ids=final_ids,
                            trace=trace,
                            requested=question.mode,
                            budget=budget,
                            published=set(evidence),
                            settings=settings,
                        )
                    row["requested"] = question.mode
                    row["trace"] = {
                        "selected": trace.get("selected"),
                        "requested": trace.get("requested", question.mode),
                        "fallback": trace.get("fallback"),
                        "vectors": trace.get("vectors"),
                    }
                    rows.append(row)
                    nonlocal total_api_calls
                    total_api_calls += calls
                return rows

            for arm in requested_arms:
                if arm != "graph":
                    records[arm] = run_arm(arm, None)

            if "graph" in requested_arms:
                from app.graph import GraphUnavailable

                if graph_backend == "snapshot":
                    from .snapshot_graph import SnapshotGraph

                    try:
                        graph = SnapshotGraph(articles)
                        records["graph"] = run_arm("graph", graph)
                    except GraphUnavailable as exc:
                        # Only the explicit graph-unavailable signal is a
                        # backend-availability result.  Paid-call, budget and
                        # scoring failures propagate from run_arm unchanged.
                        records.pop("graph", None)
                        graph_info = {
                            "status": "unverified",
                            "reason": (
                                "local snapshot graph unavailable: "
                                f"{type(exc).__name__}: {str(exc)[:200]}"
                            ),
                        }
                    else:
                        graph_info = {
                            "status": "ran",
                            "backend": "local_snapshot",
                            "live_neo4j": False,
                            "stats": graph.stats(),
                        }
                elif not os.getenv("NEO4J_URI", "").strip():
                    graph_info = {
                        "status": "unverified",
                        "reason": "NEO4J_URI 未配置；未执行图谱臂，不将缺失记为 0 或通过。",
                    }
                elif os.getenv("ECG_BENCH_GRAPH_WRITE") != "1":
                    graph_info = {
                        "status": "unverified",
                        "reason": "需要 ECG_BENCH_GRAPH_WRITE=1 才写隔离图谱命名空间；未执行图谱臂。",
                    }
                else:
                    import uuid

                    from .model_arms import isolated_graph

                    scope = "multihop-v3-" + uuid.uuid4().hex
                    old_scope = os.environ.get("ECG_GRAPH_SCOPE")
                    os.environ["ECG_GRAPH_SCOPE"] = scope
                    run_error = None
                    try:
                        try:
                            with isolated_graph(articles, scope) as graph:
                                try:
                                    records["graph"] = run_arm("graph", graph)
                                except BaseException as exc:
                                    run_error = exc
                                    raise
                        except GraphUnavailable as exc:
                            if run_error is not None and not isinstance(
                                run_error, GraphUnavailable
                            ):
                                # Cleanup during context exit must not mask a
                                # paid-call, budget or scoring failure as an
                                # unavailable graph backend.
                                run_error.add_note(
                                    "graph context exit raised "
                                    f"{type(exc).__name__}: {str(exc)[:200]}"
                                )
                                records.pop("graph", None)
                                raise run_error from exc
                            availability = exc
                            if (
                                isinstance(run_error, GraphUnavailable)
                                and run_error is not exc
                            ):
                                run_error.add_note(
                                    "graph context exit raised "
                                    f"{type(exc).__name__}: {str(exc)[:200]}"
                                )
                                availability = run_error
                            records.pop("graph", None)
                            graph_info = {
                                "status": "unverified",
                                "reason": (
                                    f"graph unavailable: "
                                    f"{type(availability).__name__}: "
                                    f"{str(availability)[:200]}"
                                ),
                            }
                        else:
                            graph_info = {"status": "ran", "scope": scope}
                    finally:
                        if old_scope is None:
                            os.environ.pop("ECG_GRAPH_SCOPE", None)
                        else:
                            os.environ["ECG_GRAPH_SCOPE"] = old_scope

            gateway_delta = _gateway_attempts() - gateway_before
            if gateway_delta:
                raise RuntimeError(f"model gateway received {gateway_delta} attempt(s) during offline run")

    report = ab.build_four_arm_report(records, budget=budget)
    if report["arms"].get("graph", {}).get("status") == "unverified" and graph_info.get("reason"):
        report["arms"]["graph"]["reason"] = graph_info["reason"]
    report["environment"] = {
        "vector": vector_info,
        "graph": graph_info,
        "api_key_variables_removed": cleared,
    }
    report["runner"] = {
        "name": "run_four_arm_v3",
        "suite": "benchmarks/independent_v3.jsonl",
        "suite_sha256": manifest["sha256"],
        "snapshot_sha256": manifest["snapshot_sha256"],
        "all_chain_cases": CHAIN_ROWS,
        "evaluated_cases": len(cases),
        "case_ids": [case["id"] for case in cases],
        "budget": budget,
        "requested_arms": requested_arms,
        "executed_arms": [name for name in requested_arms if name in records],
        "paid_api_calls": total_api_calls,
        "gateway_attempts": gateway_delta,
        "offline": True,
        "graph_backend": graph_backend,
    }
    report["records"] = records
    if graph_info.get("backend") == "local_snapshot":
        report["note"] = (
            "本报告由 run_four_arm_v3 在临时 SQLite 副本上实跑；graph 臂使用同一冻结 "
            "Article 行的本地 SnapshotGraph 复算 retrieve，不是 Neo4j 连接或实时图谱验证。"
        )
    else:
        report["note"] = (
            "本报告由 run_four_arm_v3 在临时 SQLite 副本上实跑；未执行或降级的臂不得算成功，"
            "图谱缺失时 status=partial 且 graph=unverified。"
        )
    return report


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source-db", type=Path, default=SOURCE_DB)
    parser.add_argument("--budget", type=int, default=None)
    parser.add_argument("--case-id", action="append", dest="case_ids")
    parser.add_argument("--arm", action="append", dest="arms", choices=list(ab.ARM_ORDER))
    parser.add_argument(
        "--graph-backend", choices=("auto", "neo4j", "snapshot"), default="auto"
    )
    parser.add_argument("--output", type=Path, default=None)
    args = parser.parse_args(argv)
    result = run_four_arm_v3(
        source_db=args.source_db,
        budget=args.budget,
        case_ids=args.case_ids,
        arms=args.arms,
        graph_backend=args.graph_backend,
    )
    encoded = json.dumps(result, ensure_ascii=False, indent=2)
    if args.output:
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_text(encoded + "\n", encoding="utf-8")
    print(encoded)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
