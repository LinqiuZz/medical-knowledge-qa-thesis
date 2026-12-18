"""A--F component ablation on the frozen independent 100-question suite.

The six arms are cumulative.  Every arm uses the same questions, corpus,
candidate budget and extractive generator; only the retrieval/planning
components change.  The runner makes a private SQLite copy, copies the
content-addressed vector index, and uses a unique Neo4j scope that is
deleted before it exits.  Provider counters come from the application
gateway, not from a reconstructed estimate.
"""

import argparse
import hashlib
import json
import os
import sqlite3
import tempfile
import uuid
from collections import Counter
from contextlib import contextmanager, nullcontext
from datetime import UTC, datetime
from pathlib import Path
from time import perf_counter
from unittest.mock import patch

from app import (
    decision,
    embeddings,
    gateway,
    recall,
    rerank,
    store,
    vector_index,
    workflow,
)
from app.graph import KnowledgeGraph
from app.models import Question
from app.recall import Recall

from .independent_retrieval import (
    cards_snapshot_digest,
    copy_database,
    load_suite,
)
from .retrieval import ROOT, score, summary

HERE = Path(__file__).resolve().parent
SOURCE_DB = ROOT / "runtime" / "knowledge.sqlite3"
DEFAULT_OUTPUT = (
    ROOT
    / "benchmarks"
    / "results"
    / "retrieval-optimization"
    / "model-arms"
    / "af.json"
)
CANDIDATE_LIMIT = 4
KEYS = (
    "attempts",
    "retries",
    "failed",
    "elapsed_ms",
    "input_tokens",
    "output_tokens",
)
ORIGINAL_ROUTE = recall.route


ARM_SETTINGS = {
    "A": {
        "label": "A local rules + BM25",
        "mode": "rag",
        "decision": "local",
        "semantic": False,
        "rerank": False,
        "endpoint_lookup": False,
        "relation_lookup": False,
        "route_map": {"rag": "rag", "sag": "rag", "hybrid": "rag"},
    },
    "B": {
        "label": "B JEV + BM25",
        "mode": "auto",
        "decision": "jev",
        "semantic": False,
        "rerank": False,
        "endpoint_lookup": False,
        "relation_lookup": False,
        "route_map": {"rag": "rag", "sag": "rag", "hybrid": "rag"},
    },
    "C": {
        "label": "C JEV + BM25 + WeMM",
        "mode": "auto",
        "decision": "jev",
        "semantic": True,
        "rerank": False,
        "endpoint_lookup": False,
        "relation_lookup": False,
        "route_map": {"rag": "rag", "sag": "rag", "hybrid": "rag"},
    },
    "D": {
        "label": "D + Neo4j graph fusion",
        "mode": "auto",
        "decision": "jev",
        "semantic": True,
        "rerank": False,
        "endpoint_lookup": True,
        "relation_lookup": True,
        "route_map": {"rag": "rag", "sag": "sag", "hybrid": "fusion"},
    },
    "E": {
        "label": "E + SAG2 expansion",
        "mode": "auto",
        "decision": "jev",
        "semantic": True,
        "rerank": False,
        "endpoint_lookup": True,
        "relation_lookup": True,
        "route_map": {"rag": "rag", "sag": "sag", "hybrid": "hybrid"},
    },
    "F": {
        "label": "F + on-demand Qwen rerank",
        "mode": "auto",
        "decision": "jev",
        "semantic": True,
        "rerank": "jev",
        "endpoint_lookup": True,
        "relation_lookup": True,
        "route_map": {"rag": "rag", "sag": "sag", "hybrid": "hybrid"},
    },
}


class TraceTrial:
    """The small subset of Trial fields used by ``benchmarks.retrieval.score``."""

    def __init__(self):
        self.pool = set()
        self.eligible = set()
        self.calls = Counter()
        self.usage = Counter()
        self.actions = []
        self.retries = 0
        self.failures = 0
        self.degradations = []
        self.case = None


def code_digest():
    files = [
        *sorted((ROOT / "app").glob("*.py")),
        Path(__file__),
        HERE / "independent_retrieval.py",
        HERE / "retrieval.py",
    ]
    digest = hashlib.sha256()
    for path in files:
        digest.update(path.read_bytes())
    return digest.hexdigest()


def model_info():
    jev = decision._jev_settings()
    return {
        "jev": jev[2] if jev else None,
        "jev_provider": (
            "moark"
            if os.getenv("JEV_API_KEY", "").strip()
            else ("typesafe" if os.getenv("TYPESAFE_API_KEY", "").strip() else None)
        ),
        "wemm": embeddings.model() if embeddings.enabled() else None,
        "wemm_dimensions": embeddings.dimensions() if embeddings.enabled() else None,
        "qwen": rerank.MODEL if rerank.enabled() else None,
        "neo4j": bool(os.getenv("NEO4J_URI", "").strip()),
    }


def require_settings(arms, models):
    missing = []
    if any(arm != "A" for arm in arms) and not models["jev"]:
        missing.append("JEV_API_KEY or TYPESAFE_API_KEY")
    if any(arm in {"C", "D", "E", "F"} for arm in arms) and not models["wemm"]:
        missing.append("WEMM_API_KEY")
    if any(arm in {"D", "E", "F"} for arm in arms) and not models["neo4j"]:
        missing.append("NEO4J_URI")
    if "F" in arms and not models["qwen"]:
        missing.append("QWEN_RERANK_API_KEY")
    if missing:
        raise SystemExit("Missing required settings: " + ", ".join(missing))


def copy_vector_index(source_db, destination_db):
    source = source_db.with_suffix(".vectors.sqlite3")
    if not source.is_file():
        return None
    destination = destination_db.with_suffix(".vectors.sqlite3")
    with sqlite3.connect(source) as source_index, sqlite3.connect(
        destination
    ) as destination_index:
        source_index.backup(destination_index)
    return destination


@contextmanager
def isolated_environment(source_db, workdir):
    destination = Path(workdir) / "independent100.sqlite3"
    copy_database(source_db, destination)
    copy_vector_index(source_db, destination)
    saved = {
        key: os.environ.get(key)
        for key in ("ECG_DB", "ECG_GRAPH_SCOPE", "ECG_BENCH_GRAPH_WRITE")
    }
    scope = "model-arms-" + uuid.uuid4().hex
    os.environ["ECG_DB"] = str(destination)
    os.environ["ECG_GRAPH_SCOPE"] = scope
    os.environ["ECG_BENCH_GRAPH_WRITE"] = "1"
    try:
        yield destination, scope
    finally:
        for key, value in saved.items():
            if value is None:
                os.environ.pop(key, None)
            else:
                os.environ[key] = value


@contextmanager
def isolated_graph(articles, scope):
    graph = KnowledgeGraph()
    graph.scope = scope
    primary = None
    try:
        graph.sync(articles)
        yield graph
    except BaseException as exc:
        primary = exc
        raise
    finally:
        cleanup_error = None
        close_error = None
        try:
            graph.run(
                lambda tx: tx.run(
                    "MATCH (n:ECGEdu) WHERE n.key STARTS WITH $prefix DETACH DELETE n",
                    prefix=scope + "/",
                ).consume(),
                True,
            )
        except Exception as exc:
            cleanup_error = exc
        finally:
            try:
                graph.close()
            except Exception as exc:
                close_error = exc
        if primary is not None:
            for stage, err in (("cleanup", cleanup_error), ("close", close_error)):
                if err is not None and hasattr(primary, "add_note"):
                    primary.add_note(
                        f"isolated_graph {stage} failed for scope {scope}: "
                        f"{type(err).__name__}: {err}"
                    )
        elif cleanup_error is not None:
            if close_error is not None and hasattr(cleanup_error, "add_note"):
                cleanup_error.add_note(
                    f"isolated_graph close failed for scope {scope}: "
                    f"{type(close_error).__name__}: {close_error}"
                )
            raise cleanup_error
        elif close_error is not None:
            raise close_error


def mapped_route(mapping):
    def wrapper(q, anchors, intent, client=None, *, steps=0):
        result = dict(ORIGINAL_ROUTE(q, anchors, intent, client, steps=steps))
        planned = result.get("mode")
        result["planned_mode"] = planned
        if planned in mapping:
            result["mode"] = mapping[planned]
            if result["mode"] != planned:
                result["mapped_from"] = planned
        backup = result.get("backup")
        if backup in mapping:
            result["planned_backup"] = backup
            result["backup"] = mapping[backup]
            if result["backup"] == result["mode"]:
                result["backup"] = "stop"
        return result

    return wrapper


def gateway_snapshot():
    return {
        name: dict(counts)
        for name, counts in gateway.transport.report()["providers"].items()
    }


def gateway_delta(before, after):
    delta = {}
    for name, counts in after.items():
        previous = before.get(name, {})
        difference = {
            key: counts.get(key, 0) - previous.get(key, 0) for key in KEYS
        }
        if any(difference.values()):
            delta[name] = difference
    return delta


def compact_decision(decision_row):
    return {
        key: decision_row.get(key)
        for key in (
            "mode",
            "planned_mode",
            "mapped_from",
            "backup",
            "planned_backup",
            "provider",
            "reason",
            "calls",
            "model",
            "model_choice",
            "confidence",
        )
        if key in decision_row
    }


def build_trial(result, arm, delta, case_id):
    trial = TraceTrial()
    trial.case = case_id
    parts = result.get("subanswers") or [result]
    actions = []
    degradations = []
    route_mapping = []
    planner_providers = []
    selected_modes = []
    planned_modes = []
    trace_api_calls = Counter()
    compact_parts = []

    for index, part in enumerate(parts, 1):
        trace = part.get("trace") or {}
        single_filter = trace.get("filter") or {}
        for candidate in single_filter.get("candidates") or []:
            identifier = candidate.get("id")
            if identifier:
                trial.pool.add(identifier)
                if candidate.get("eligible"):
                    trial.eligible.add(identifier)
        decision_row = trace.get("decision") or {}
        if decision_row.get("mapped_from"):
            route_mapping.append(
                {"part": index, "from": decision_row["mapped_from"], "to": decision_row.get("mode")}
            )
        if trace.get("selected"):
            selected_modes.append(trace["selected"])
        if decision_row.get("planned_mode"):
            planned_modes.append(decision_row["planned_mode"])
        if trace.get("planner"):
            planner_providers.append(trace["planner"].get("provider"))
        if arm != "A" and decision_row.get("provider") not in (None, "jev"):
            reason = decision_row.get("reason")
            if reason != "explicit_mode":
                degradations.append(f"route_provider:{decision_row.get('provider')}:{reason}")
        if trace.get("fallback"):
            degradations.append(f"fallback:{trace['fallback']}")
        vectors = trace.get("vectors") or {}
        if (
            arm in {"C", "D", "E", "F"}
            and trace.get("selected") != "sag"
            and vectors
            and vectors.get("status") != "ready"
        ):
            degradations.append(f"vectors:{vectors.get('status')}")
        gate = trace.get("rerank_decision") or {}
        if arm == "F" and gate:
            if gate.get("status") != "ready":
                degradations.append(f"rerank_gate:{gate.get('status')}")
            elif gate.get("choice") == "rerank":
                rank = trace.get("rerank") or {}
                if rank.get("status") != "ready":
                    degradations.append(f"qwen:{rank.get('status')}")
        if trace.get("retrieval_api_calls"):
            trace_api_calls.update(trace["retrieval_api_calls"])
        actions.append(
            {
                "part": index,
                "selected": trace.get("selected"),
                "decision": compact_decision(decision_row),
                "intent": trace.get("intent"),
                "entities": trace.get("entities"),
            }
        )
        direct = sorted(
            {
                pid
                for claim in part.get("claims", [])
                for pid in claim.get("citations", [])
            }
        )
        compact_parts.append(
            {
                "part": index,
                "question": part.get("question"),
                "status": part.get("status"),
                "intent": trace.get("intent"),
                "entities": trace.get("entities"),
                "target_entities": trace.get("target_entities"),
                "roles": trace.get("roles"),
                "depends_on": trace.get("depends_on"),
                "reference": trace.get("reference"),
                "context_sources": trace.get("context_sources"),
                "selected": trace.get("selected"),
                "decision": compact_decision(decision_row),
                "planner": trace.get("planner"),
                "context_chain": trace.get("context_chain"),
                "chain_endpoint": trace.get("chain_endpoint"),
                "chain": trace.get("chain"),
                "expansion": trace.get("expansion"),
                "fusion": trace.get("fusion"),
                "fallback": trace.get("fallback"),
                "gap": trace.get("gap"),
                "focus_definition": trace.get("focus_definition"),
                "retrieved_by": trace.get("retrieved_by"),
                "evidence_filter": trace.get("evidence_filter"),
                "selected_ids": trace.get("selected_ids"),
                "filter": single_filter,
                "candidates": trace.get("candidates"),
                "direct": direct,
                "claims": len(part.get("claims", [])),
                "rerank_decision": gate or None,
                "rerank": trace.get("rerank"),
                "vectors": vectors or None,
            }
        )

    calls = Counter({name: counts["attempts"] for name, counts in delta.items()})
    retries = sum(counts["retries"] for counts in delta.values())
    failures = sum(counts["failed"] for counts in delta.values())
    tokens = {
        name: counts["input_tokens"] + counts["output_tokens"]
        for name, counts in delta.items()
    }
    provider_elapsed = {
        name: counts["elapsed_ms"] for name, counts in delta.items()
    }
    trial.calls = calls
    trial.actions = actions
    trial.retries = retries
    trial.failures = failures
    trial.degradations = degradations
    extras = {
        "parts": compact_parts,
        "selected_modes": selected_modes,
        "planned_modes": planned_modes,
        "route_mapping": route_mapping,
        "planner_providers": planner_providers,
        "trace_api_calls": dict(trace_api_calls),
        "provider_calls": {name: counts["attempts"] for name, counts in delta.items()},
        "provider_retries": {
            name: counts["retries"] for name, counts in delta.items()
        },
        "provider_failures": {
            name: counts["failed"] for name, counts in delta.items()
        },
        "provider_tokens": tokens,
        "provider_elapsed_ms": provider_elapsed,
        "tokens": tokens,
        "failures": failures,
    }
    return trial, extras


def verify_snapshot(revisions, catalogue, evidence, manifest):
    expected = {
        "published_sources": len(revisions),
        "published_passages": len(evidence),
        "published_entities": len(catalogue),
    }
    if expected != manifest["corpus"]:
        raise ValueError("Published corpus counts changed since freeze")
    if cards_snapshot_digest(evidence) != manifest["snapshot_sha256"]:
        raise ValueError("Published corpus content changed since freeze")
    return expected


def case_question(case, settings):
    return Question(
        question=case["question"],
        mode=settings["mode"],
        decision=settings["decision"],
        semantic=settings["semantic"],
        rerank=settings["rerank"],
        endpoint_lookup=settings["endpoint_lookup"],
        relation_lookup=settings["relation_lookup"],
        generator="extract",
        reviewer="none",
        save_history=False,
        candidate_limit=CANDIDATE_LIMIT,
    )


def group_metrics(rows):
    return {
        group: summary([row for row in rows if row.get("group") == group])
        for group in sorted({row.get("group") for row in rows} - {None})
    }


def aggregate(rows):
    providers = Counter()
    retries = 0
    failures = 0
    tokens = Counter()
    elapsed = Counter()
    route_mapping = Counter()
    degradations = Counter()
    modes = Counter()
    planners = Counter()
    for row in rows:
        providers.update(row.get("provider_calls", {}))
        for name, value in row.get("provider_retries", {}).items():
            retries += value
        for name, value in row.get("provider_failures", {}).items():
            failures += value
        tokens.update(row.get("provider_tokens", {}))
        elapsed.update(row.get("provider_elapsed_ms", {}))
        for item in row.get("route_mapping", []):
            route_mapping[f"{item['from']}->{item['to']}"] += 1
        for item in row.get("degradations", []):
            degradations[item] += 1
        for item in row.get("selected_modes", []):
            modes[item] += 1
        for item in row.get("planner_providers", []):
            planners[str(item)] += 1
    return {
        "provider_calls": dict(providers),
        "provider_retries": retries,
        "provider_failures": failures,
        "provider_tokens": dict(tokens),
        "provider_elapsed_ms": dict(elapsed),
        "route_mapping": dict(route_mapping),
        "degradations": dict(degradations),
        "selected_modes": dict(modes),
        "planner_providers": dict(planners),
    }


def finish_arm(report, arm, cases):
    record = report["arms"][arm]
    rows = record["rows"]
    done = {row["id"] for row in rows}
    expected = {case["id"] for case in cases}
    if done == expected:
        record["status"] = (
            "degraded"
            if any(row.get("degradations") for row in rows)
            else "complete"
        )
    else:
        record["status"] = "failed" if record.get("errors") else "partial"
    record["metrics"] = summary(rows) if rows else {}
    record["groups"] = group_metrics(rows)
    record["aggregate"] = aggregate(rows)
    record["completed"] = sorted(done)
    record["missing"] = sorted(expected - done)
    return record


def checkpoint(path, report):
    temporary = path.with_suffix(path.suffix + ".tmp")
    temporary.write_text(
        json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf8"
    )
    temporary.replace(path)


def run_case(arm, case, evidence, graph, settings, report, output):
    question = case_question(case, settings)
    before = gateway_snapshot()
    started = perf_counter()
    result = workflow.answer(question, Recall(graph))
    elapsed = (perf_counter() - started) * 1000
    after = gateway_snapshot()
    delta = gateway_delta(before, after)
    trial, extras = build_trial(result, arm, delta, case["id"])
    row = score(case, result, evidence, trial, elapsed)
    row.update(extras)
    row.update(
        arm=arm,
        group=case["group"],
        question=case["question"],
    )
    record = report["arms"][arm]
    record["rows"].append(row)
    finish_arm(report, arm, report["cases"])
    checkpoint(output, report)
    return row


def run_arm(arm, cases, evidence, graph, report, output):
    settings = ARM_SETTINGS[arm]
    record = report["arms"].setdefault(
        arm,
        {
            "label": settings["label"],
            "settings": {key: value for key, value in settings.items() if key != "label"},
            "rows": [],
            "errors": [],
        },
    )
    done = {row["id"] for row in record["rows"]}
    todo = [case for case in cases if case["id"] not in done]
    if not todo:
        finish_arm(report, arm, cases)
        checkpoint(output, report)
        return
    print(f"[{arm}] {len(done)}/{len(cases)} already complete", flush=True)
    try:
        with patch.object(recall, "route", mapped_route(settings["route_map"])):
            for position, case in enumerate(todo, 1):
                row = run_case(
                    arm, case, evidence, graph, settings, report, output
                )
                if position % 10 == 0 or position == len(todo):
                    print(
                        f"[{arm}] {len(done) + position}/{len(cases)} "
                        f"{case['id']} ok={row['ok']} status={row['status']}",
                        flush=True,
                    )
    except Exception as exc:  # keep completed paid rows; never persist secrets
        record["errors"].append(
            {
                "case": getattr(exc, "case", None),
                "reason": type(exc).__name__,
                "completed": len(record["rows"]),
            }
        )
        record["status"] = "failed"
        finish_arm(report, arm, cases)
        checkpoint(output, report)
        print(f"[{arm}] failed: {type(exc).__name__}", flush=True)
    else:
        finish_arm(report, arm, cases)
        checkpoint(output, report)


def selected_cases(ids, limit):
    cases, manifest = load_suite()
    if ids:
        wanted = {item.strip() for item in ids.split(",") if item.strip()}
        cases = [case for case in cases if case["id"] in wanted]
        missing = wanted - {case["id"] for case in cases}
        if missing:
            raise SystemExit("Unknown case ids: " + ", ".join(sorted(missing)))
    if limit:
        cases = cases[:limit]
    if not cases:
        raise SystemExit("No cases selected")
    return cases, manifest


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--arms", nargs="+", choices=list(ARM_SETTINGS), default=list(ARM_SETTINGS))
    parser.add_argument("--ids", default="", help="comma-separated case ids")
    parser.add_argument("--limit", type=int, default=None)
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT)
    parser.add_argument("--source-db", type=Path, default=SOURCE_DB)
    parser.add_argument("--force", action="store_true")
    parser.add_argument("--build-vectors", action="store_true")
    args = parser.parse_args()

    cases, manifest = selected_cases(args.ids, args.limit)
    models = model_info()
    require_settings(args.arms, models)
    settings = {
        arm: {key: value for key, value in ARM_SETTINGS[arm].items() if key != "label"}
        for arm in args.arms
    }
    digest = code_digest()
    args.output.parent.mkdir(parents=True, exist_ok=True)
    expected_total = len(cases)
    if args.output.exists() and not args.force:
        report = json.loads(args.output.read_text("utf8"))
        if (
            report.get("code_sha256") != digest
            or report.get("suite_sha256") != manifest["sha256"]
            or report.get("snapshot_sha256") != manifest["snapshot_sha256"]
            or report.get("models") != models
            or report.get("settings") != settings
            or report.get("expected_total") != expected_total
            or report.get("case_ids") != [case["id"] for case in cases]
        ):
            raise SystemExit(
                "Existing output has different code/models/settings; use --force or a new --output"
            )
    else:
        report = {
            "suite": manifest["suite"],
            "suite_sha256": manifest["sha256"],
            "snapshot_sha256": manifest["snapshot_sha256"],
            "frozen_at": manifest["frozen_at"],
            "candidate_limit": CANDIDATE_LIMIT,
            "generator": "extract",
            "models": models,
            "code_sha256": digest,
            "source_db": str(args.source_db),
            "settings": settings,
            "cases": cases,
            "case_ids": [case["id"] for case in cases],
            "expected_total": expected_total,
            "started_at": datetime.now(UTC).isoformat(),
            "arms": {},
            "notes": [
                "A uses explicit mode=rag and decision=local; B-F use mode=auto and decision=jev.",
                "B and C mask JEV graph/hybrid route choices to BM25-only rag; D maps hybrid to graph fusion without SAG2; E and F keep hybrid (SAG2).",
                "F sets rerank=jev, so Qwen runs only when the JEV gate chooses rerank.",
                "The copied SQLite database and the copied content-addressed WeMM index are used; the formal runtime database is never written.",
                "Each arm uses a unique Neo4j scope and deletes exactly that scope afterwards.",
                "No Lingshu generation is used; answers are extractive.",
            ],
        }

    with tempfile.TemporaryDirectory(prefix="model-arms-") as workdir:
        with isolated_environment(args.source_db, workdir):
            with store.database() as database:
                revisions, catalogue, evidence, _vocabulary = store.snapshot(database)
            corpus = verify_snapshot(revisions, catalogue, evidence, manifest)
            coverage = vector_index.coverage(evidence)
            if args.build_vectors and coverage["indexed"] != coverage["total"]:
                vector_index.build(workers=4)
                with store.database() as database:
                    revisions, catalogue, evidence, _vocabulary = store.snapshot(database)
                coverage = vector_index.coverage(evidence)
            report["corpus"] = corpus
            report["vector_index"] = coverage
            report["graph_scope"] = os.environ["ECG_GRAPH_SCOPE"]
            if coverage["indexed"] != coverage["total"]:
                report["notes"].append(
                    "WeMM index coverage is partial: "
                    f"{coverage['indexed']}/{coverage['total']}."
                )

            needs_graph = any(arm in {"D", "E", "F"} for arm in args.arms)
            graph_context = (
                isolated_graph(revisions, os.environ["ECG_GRAPH_SCOPE"])
                if needs_graph
                else nullcontext(None)
            )
            with graph_context as graph:
                for arm in args.arms:
                    run_arm(arm, cases, evidence, graph, report, args.output)
                for arm in args.arms:
                    finish_arm(report, arm, cases)
                report["finished_at"] = datetime.now(UTC).isoformat()
                report["graph_available"] = bool(needs_graph)
                planner_total = Counter()
                for arm in args.arms:
                    planner_total.update(
                        report["arms"][arm]
                        .get("aggregate", {})
                        .get("planner_providers", {})
                    )
                report["planner_providers"] = dict(planner_total)
                if planner_total.get("local"):
                    report["notes"].append(
                        "The separate multi-unit role planner (app.jev.propose) "
                        "reported provider=local; TYPESAFE_API_KEY is not configured. "
                        "The five JEV arms still used the real configured JEV route."
                    )
                report["notes"] = list(dict.fromkeys(report["notes"]))
                checkpoint(args.output, report)
    print("models", json.dumps(models, ensure_ascii=False))
    for arm in args.arms:
        record = report["arms"][arm]
        print(arm, record.get("status"), record.get("metrics"))


if __name__ == "__main__":
    main()
