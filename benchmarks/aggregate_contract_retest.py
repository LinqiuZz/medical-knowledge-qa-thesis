"""Minimal offline paired acceptance / retest entry for the #26 aggregate contract.

Pairs the pre-#26 scorer (``80c3faf:benchmarks/dsh.py``) with the candidate
scorer of this tree on the same real ``/api/qa`` response for every frozen
``benchmarks/dsh_cases.json`` case plus the HM1 holdout question from #2, and
validates every paired response with ``benchmarks.aggregate_contract.validate``.

Run from the repository root::

    python -m benchmarks.aggregate_contract_retest

By default this writes to a fresh timestamped directory under
``benchmarks/results/aggregate-contract-retest-<YYYYMMDD-HHMMSS>`` and refuses
to overwrite an existing archive containing ``retest.json`` or
``environment.json`` unless ``--allow-overwrite`` is explicitly supplied.

The run uses FastAPI TestClient with the full seed in an isolated temporary
SQLite database; Neo4j, model providers and network keys are unset.  It is an
offline structural retest, not a formal model/Neo4j benchmark.  The complete
#25 R3 paired acceptance runner (``benchmarks/r3_acceptance.py``) is owned by
PR #51; this entry is the small, self-contained offline paired check that PR
#48 can run and keep inside its own tree.
"""

from __future__ import annotations

import argparse
import copy
import hashlib
import importlib.metadata
import json
import os
import platform
import subprocess
import sys
import tempfile
from contextlib import contextmanager
from datetime import datetime
from pathlib import Path
from types import ModuleType

ROOT = Path(__file__).resolve().parents[1]
RESULTS_DIR = ROOT / "benchmarks" / "results" / "aggregate-contract-20261220"
LEGACY_SOURCE = RESULTS_DIR / "legacy_dsh_80c3faf.py"
# git show 80c3faf:benchmarks/dsh.py | sha256 (LF-normalized)
LEGACY_SHA256 = "17c426624dcb5d72bd54b3f206fae4fbe997fa5207fa7465ee63026ccd8561f0"
BASELINE_SHA = "80c3faf802d1dba7988464b2a1b796968ef6d901"
HOLDOUT_CASE = {
    "id": "HM1",
    "question": "P 波反映哪部分的电活动？另外，Holter 记录仪的防水等级是多少？",
    "expected": ["medline.2", None],
}
CONTRACT_SOURCE = "benchmarks/aggregate_contract.py"

# Every provider/graph switch is removed so the run cannot call a model, a
# remote API or Neo4j.  ECG_DB points at a throwaway SQLite file.
CLEARED_ENV = (
    "JEV_API_KEY",
    "JEV_API_URL",
    "JEV_MODEL",
    "TYPESAFE_API_KEY",
    "WEMM_API_KEY",
    "WEMM_BASE_URL",
    "QWEN_RERANK_API_KEY",
    "LINGSHU_API_KEY",
    "LANGFUSE_BASE_URL",
    "LANGFUSE_PUBLIC_KEY",
    "LANGFUSE_SECRET_KEY",
    "NEO4J_URI",
    "NEO4J_USER",
    "NEO4J_PASSWORD",
    "NEO4J_DATABASE",
    "HEARTQA_PLAN_CONTRACT",
    "HEARTQA_EVIDENCE_QUALIFY",
    "HEARTQA_SUBQUESTION_REVIEW",
    "HEARTQA_MODEL_LEDGER",
    "ECG_PARALLEL_SUBQUESTIONS",
)
OFFLINE_ENV = {"ECG_SEED_PROFILE": "full", "ECG_DSH_TIMEOUT": "10"}

LIMITATIONS = [
    "离线结构复测：FastAPI TestClient + full 种子 + 临时 SQLite；无 Neo4j、无真实 DSH SDK/Ollama、无云模型，不是正式模型基准重跑。",
    "S1/S2 的原始响应在该离线环境无图检索，baseline 与 candidate 同为 ok=False；不计为回归。",
    "HM1 来自 #2 的 holdout 题与 tests/test_dsh.py，不是 benchmarks/dsh_cases.json 的 11 道冻结题。",
    "S4_review_null_dsh 是注入 trace.review={decision:accept} 的结构夹具（reviewer=dsh 评分分支），不是真实 DSH 复核回执。",
    "正式 DSH 11 题与 #25 R3 离线配对验收的模型/Neo4j 重跑仍需对应环境；本目录只覆盖结构校验与评分收严的离线对照。",
]


def _now():
    return datetime.now().astimezone().isoformat(timespec="seconds")


def _read_lf(path):
    return Path(path).read_bytes().replace(b"\r\n", b"\n")


def sha256_lf(path):
    """SHA-256 of a text file with LF line endings, matching Git blobs."""
    return hashlib.sha256(_read_lf(path)).hexdigest()


def _json_digest(value):
    raw = json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()


def load_legacy_scorer(path=LEGACY_SOURCE):
    """Load the frozen 80c3faf dsh.check without touching the current dsh module."""
    path = Path(path)
    raw = _read_lf(path)
    digest = hashlib.sha256(raw).hexdigest()
    if digest != LEGACY_SHA256:
        raise ValueError("legacy scorer source does not match 80c3faf: " + digest)
    module = ModuleType("aggregate_contract_legacy_dsh_80c3faf")
    module.__package__ = "benchmarks"
    # The old module only uses __file__ to locate benchmarks/dsh_cases.json.
    module.__file__ = str(ROOT / "benchmarks" / "dsh.py")
    sys.modules[module.__name__] = module
    try:
        exec(compile(raw, str(path), "exec"), module.__dict__)
    except Exception:
        sys.modules.pop(module.__name__, None)
        raise
    return module


@contextmanager
def isolated_offline_env(db_path):
    """Set the full-seed offline DB and hide every cloud/graph credential."""
    keys = (*CLEARED_ENV, *OFFLINE_ENV, "ECG_DB")
    saved = {key: os.environ.get(key) for key in keys}
    try:
        for key in CLEARED_ENV:
            os.environ.pop(key, None)
        os.environ.update(OFFLINE_ENV)
        os.environ["ECG_DB"] = str(db_path)
        yield
    finally:
        for key, value in saved.items():
            if value is None:
                os.environ.pop(key, None)
            else:
                os.environ[key] = value


class _BodyResponse:
    def __init__(self, data):
        self._data = data

    def raise_for_status(self):
        return self

    def json(self):
        return copy.deepcopy(self._data)


class BodyClient:
    """Serve one fixed /api/qa body; delegate /api/evidence to the real client."""

    def __init__(self, client, body=None):
        self._client = client
        self._body = body

    def with_body(self, body):
        self._body = body
        return self

    def post(self, url, **kwargs):
        if url == "/api/qa":
            return _BodyResponse(self._body)
        return self._client.post(url, **kwargs)

    def get(self, url, **kwargs):
        return self._client.get(url, **kwargs)


def _run_scorer(check, client, case, body, reviewer, *, replay=None):
    target = (
        replay.with_body(copy.deepcopy(body))
        if replay is not None
        else BodyClient(client, copy.deepcopy(body))
    )
    try:
        row = check(target, case, "rag", reviewer)
    except Exception as exc:  # noqa: BLE001 - old scoring exceptions are recorded
        return {"ok": False, "raised": f"{type(exc).__name__} ({exc})"}
    return {
        "ok": bool(row["ok"]),
        "raised": None,
        "status": row.get("status"),
        "summary_ok": bool(row.get("summary_ok")),
        "visible_ok": row.get("visible_ok"),
        "shape_ok": row.get("shape_ok"),
        "status_ok": row.get("status_ok"),
        "contract_ok": row.get("contract_ok"),
        "contract_version": row.get("contract_version"),
        "contract_failed_fields": row.get("contract_failed_fields"),
        "scoring_failed_fields": row.get("scoring_failed_fields"),
    }


def _with_review_accept(body):
    out = copy.deepcopy(body)
    for part in out.get("subanswers", [out]):
        if part.get("status") == "answered":
            part.setdefault("trace", {})["review"] = {"decision": "accept"}
    return out


def _mutate(body, change):
    out = copy.deepcopy(body)
    change(out)
    return out


def build_samples(cases, responses):
    """Build 12 real-response samples and 31 deep-copy mutation samples."""
    by_id = {case["id"]: case for case in cases}
    hm1 = HOLDOUT_CASE
    s4, m1, hm = responses["S4"], responses["M1"], responses["HM1"]
    s4_dsh = _with_review_accept(s4)
    samples = []

    def add(group, name, case, body, mutation, reviewer="none"):
        samples.append(
            {
                "group": group,
                "name": name,
                "case": case,
                "body": body,
                "mutation": mutation,
                "reviewer": reviewer,
            }
        )

    for case in [*cases, hm1]:
        add("原始真实响应", case["id"], case, responses[case["id"]], None)

    add("空行", "S4_append_blank_line", by_id["S4"], _mutate(s4, lambda b: b.__setitem__("answer", b["answer"] + "\n")), "answer += '\\n'")
    add("空行", "M1_append_blank_line", by_id["M1"], _mutate(m1, lambda b: b.__setitem__("answer", b["answer"] + "\n\n")), "answer += '\\n\\n'")
    add("空行", "S4_leading_blank_line", by_id["S4"], _mutate(s4, lambda b: b.__setitem__("answer", "\n" + b["answer"])), "answer = '\\n' + answer")
    add("空行", "S4_empty_answer", by_id["S4"], _mutate(s4, lambda b: b.__setitem__("answer", "")), "answer = ''")
    add("空行", "M1_blank_gap_answer", by_id["M1"], _mutate(m1, lambda b: b["subanswers"][1].__setitem__("answer", " ")), "gap subanswer answer = ' '")

    add("复合正文", "S4_append_conclusion", by_id["S4"], _mutate(s4, lambda b: b.__setitem__("answer", b["answer"] + "\n无依据结论")), "answer += '\\n无依据结论'")
    add("复合正文", "M1_append_conclusion", by_id["M1"], _mutate(m1, lambda b: b.__setitem__("answer", b["answer"] + "\n无依据结论")), "answer += '\\n无依据结论'")
    add("复合正文", "HM1_append_conclusion", hm1, _mutate(hm, lambda b: b.__setitem__("answer", b["answer"] + "\n无依据结论")), "answer += '\\n无依据结论'")
    add("复合正文", "S4_prepend_summary", by_id["S4"], _mutate(s4, lambda b: b.__setitem__("answer", "总述：\n" + b["answer"])), "answer = '总述：\\n' + answer")
    add("复合正文", "S4_drop_numbering", by_id["S4"], _mutate(s4, lambda b: b.__setitem__("answer", b["answer"].replace("1. ", "").replace("2. ", ""))), "remove '1. '/'2. ' prefixes")
    add("复合正文", "S4_edit_question_title", by_id["S4"], _mutate(s4, lambda b: b.__setitem__("answer", b["answer"].replace(b["subanswers"][0]["question"], "改写的问题", 1))), "replace subquestion title in answer")
    add("复合正文", "S4_duplicate_first_line", by_id["S4"], _mutate(s4, lambda b: b.__setitem__("answer", b["answer"] + "\n" + b["answer"].split("\n")[0])), "append duplicate first line")
    add("复合正文", "S4_reorder_lines", by_id["S4"], _mutate(s4, lambda b: b.__setitem__("answer", "\n".join(reversed(b["answer"].split("\n"))))), "reverse answer lines")

    add("顶层引用/子问支持", "S4_clear_top_claims", by_id["S4"], _mutate(s4, lambda b: b.__setitem__("claims", [])), "claims = []")
    add("顶层引用/子问支持", "M1_clear_top_claims", by_id["M1"], _mutate(m1, lambda b: b.__setitem__("claims", [])), "claims = []")
    add("顶层引用/子问支持", "HM1_clear_top_claims", hm1, _mutate(hm, lambda b: b.__setitem__("claims", [])), "claims = []")
    add("顶层引用/子问支持", "S4_swap_top_claims", by_id["S4"], _mutate(s4, lambda b: b["claims"].reverse()), "claims.reverse()")
    add("顶层引用/子问支持", "S4_rebind_subquestion_id", by_id["S4"], _mutate(s4, lambda b: b["claims"][0].__setitem__("subquestion_id", 2)), "claims[0].subquestion_id = 2")
    add("顶层引用/子问支持", "S4_extra_top_claim", by_id["S4"], _mutate(s4, lambda b: b["claims"].append(copy.deepcopy(b["claims"][0]))), "claims.append(claims[0])")
    add("顶层引用/子问支持", "S4_clear_top_citations", by_id["S4"], _mutate(s4, lambda b: b.__setitem__("citations", [])), "citations = []")
    add("顶层引用/子问支持", "S4_sub_citation_ids_empty", by_id["S4"], _mutate(s4, lambda b: b["subanswers"][0].__setitem__("citation_ids", [])), "subanswers[0].citation_ids = []")
    add("顶层引用/子问支持", "S4_drop_claim_citations", by_id["S4"], _mutate(s4, lambda b: b["subanswers"][0]["claims"][0].__setitem__("citations", [])), "subanswers[0].claims[0].citations = []")

    add("失败行", "S4_review_null_none", by_id["S4"], _mutate(s4, lambda b: b["subanswers"][0]["trace"].__setitem__("review", None)), "trace.review = None, reviewer=none")
    add("失败行", "S4_review_null_dsh", by_id["S4"], _mutate(s4_dsh, lambda b: b["subanswers"][0]["trace"].__setitem__("review", None)), "trace.review = None, reviewer=dsh (injected accept fixture)", reviewer="dsh")
    add("失败行", "S4_review_list", by_id["S4"], _mutate(s4, lambda b: b["subanswers"][0]["trace"].__setitem__("review", [])), "trace.review = []")
    add("失败行", "S4_drop_trace", by_id["S4"], _mutate(s4, lambda b: b["subanswers"][0].pop("trace")), "del subanswers[0].trace")
    add("失败行", "S4_drop_trace_selected", by_id["S4"], _mutate(s4, lambda b: b["subanswers"][0]["trace"].pop("selected")), "del subanswers[0].trace.selected")
    add("失败行", "S4_drop_card_summary", by_id["S4"], _mutate(s4, lambda b: b["citations"][0].pop("summary")), "del citations[0].summary")
    add("失败行", "S4_drop_card_source", by_id["S4"], _mutate(s4, lambda b: b["citations"][0].pop("source")), "del citations[0].source")
    add("失败行", "S4_citations_object", by_id["S4"], _mutate(s4, lambda b: b.__setitem__("citations", {})), "citations = {}")
    add("失败行", "S4_status_list", by_id["S4"], _mutate(s4, lambda b: b.__setitem__("status", [])), "status = []")
    return samples


def _summarize(items):
    groups = {}
    for item in items:
        group = groups.setdefault(
            item["group"],
            {
                "n": 0,
                "baseline_ok": 0,
                "baseline_raised": 0,
                "candidate_ok": 0,
                "candidate_raised": 0,
                "response_contract_ok": 0,
            },
        )
        group["n"] += 1
        group["baseline_ok"] += int(item["baseline"]["ok"])
        group["baseline_raised"] += int(bool(item["baseline"]["raised"]))
        group["candidate_ok"] += int(item["candidate"]["ok"])
        group["candidate_raised"] += int(bool(item["candidate"]["raised"]))
        group["response_contract_ok"] += int(item["response_contract"]["ok"])
    return groups


def run_paired_acceptance(client, cases=None, legacy_path=LEGACY_SOURCE):
    """Run the paired offline contract retest against a TestClient-like client."""
    from benchmarks import dsh as candidate_dsh, eval_auth
    from benchmarks.aggregate_contract import CONTRACT, CONTRACT_VERSION
    from benchmarks.aggregate_contract import validate as validate_aggregate

    case_list = list(cases if cases is not None else candidate_dsh.cases()) + [HOLDOUT_CASE]
    responses = {}
    for case in case_list:
        response = client.post(
            "/api/qa",
            headers=eval_auth.marker(client, "dsh"),
            json={"question": case["question"], "mode": "rag"},
        )
        response.raise_for_status()
        responses[case["id"]] = response.json()

    legacy = load_legacy_scorer(legacy_path)
    replay = BodyClient(client)
    samples = build_samples([c for c in case_list if c["id"] != HOLDOUT_CASE["id"]], responses)
    items = []
    for sample in samples:
        body = sample["body"]
        contract = validate_aggregate(body)
        baseline = _run_scorer(legacy.check, client, sample["case"], body, sample["reviewer"], replay=replay)
        candidate = _run_scorer(candidate_dsh.check, client, sample["case"], body, sample["reviewer"], replay=replay)
        items.append(
            {
                "group": sample["group"],
                "name": sample["name"],
                "case_id": sample["case"]["id"],
                "reviewer": sample["reviewer"],
                "mutation": sample["mutation"],
                "response_sha256": _json_digest(body),
                "response_contract": {
                    "ok": contract["ok"],
                    "version": contract["version"],
                    "failed_fields": contract["failed_fields"],
                },
                "baseline": baseline,
                "candidate": candidate,
            }
        )

    groups = _summarize(items)
    original = [item for item in items if item["group"] == "原始真实响应"]
    mutations = [item for item in items if item["group"] != "原始真实响应"]
    counts = {
        "samples": len(items),
        "original": len(original),
        "mutations": len(mutations),
        "paired_scorer_runs": 2 * len(items),
        "baseline_ok": sum(int(item["baseline"]["ok"]) for item in items),
        "candidate_ok": sum(int(item["candidate"]["ok"]) for item in items),
        "baseline_raised": sum(int(bool(item["baseline"]["raised"])) for item in items),
        "candidate_raised": sum(int(bool(item["candidate"]["raised"])) for item in items),
        "response_contract_ok": sum(int(item["response_contract"]["ok"]) for item in items),
        "originals_contract_ok": sum(int(item["response_contract"]["ok"]) for item in original),
        "originals_baseline_ok": sum(int(item["baseline"]["ok"]) for item in original),
        "originals_candidate_ok": sum(int(item["candidate"]["ok"]) for item in original),
        "originals_candidate_raised": sum(int(bool(item["candidate"]["raised"])) for item in original),
        "mutations_baseline_ok": sum(int(item["baseline"]["ok"]) for item in mutations),
        "mutations_baseline_raised": sum(int(bool(item["baseline"]["raised"])) for item in mutations),
        "mutations_candidate_ok": sum(int(item["candidate"]["ok"]) for item in mutations),
        "mutations_candidate_raised": sum(int(bool(item["candidate"]["raised"])) for item in mutations),
    }

    # Positive control for the reviewer=dsh fixture: injecting accept into the
    # real S4 response must pass both the old and the new scorer before the
    # review:null mutation is applied.
    s4 = next(case for case in case_list if case["id"] == "S4")
    s4_dsh = _with_review_accept(responses["S4"])
    control_contract = validate_aggregate(s4_dsh)
    control = {
        "name": "S4_reviewer_dsh_injected_accept_control",
        "reviewer": "dsh",
        "response_contract_ok": control_contract["ok"],
        "baseline": _run_scorer(legacy.check, client, s4, s4_dsh, "dsh", replay=replay),
        "candidate": _run_scorer(candidate_dsh.check, client, s4, s4_dsh, "dsh", replay=replay),
    }

    failures = []
    if counts["originals_contract_ok"] != counts["original"]:
        failures.append("not every original real response satisfies the aggregate contract")
    if counts["originals_candidate_raised"]:
        failures.append("candidate scorer raised on an original response")
    if counts["originals_candidate_ok"] != counts["originals_baseline_ok"]:
        failures.append("untouched real responses changed ok count")
    if counts["mutations_candidate_ok"] or counts["mutations_candidate_raised"]:
        failures.append("candidate scorer accepted or raised on a mutation")
    if not control["response_contract_ok"] or not control["baseline"]["ok"] or not control["candidate"]["ok"]:
        failures.append("reviewer=dsh accept control did not pass both scorers")
    for item in mutations:
        if not (
            item["candidate"]["contract_ok"] is False
            or item["candidate"].get("scoring_failed_fields")
        ):
            failures.append("mutation not located by contract or scoring field: " + item["name"])

    return {
        "schema": "aggregate-contract-retest.v1",
        "result_kind": "offline_paired_contract_retest",
        "formal_benchmark": False,
        "contract": {"name": CONTRACT, "version": CONTRACT_VERSION},
        "counts": counts,
        "groups": groups,
        "controls": [control],
        "items": items,
        "verification": {"result": "PASS" if not failures else "FAIL", "failures": failures},
        "limitations": LIMITATIONS,
    }


def _package_versions():
    names = ("fastapi", "starlette", "httpx", "pydantic", "pytest", "numpy", "langgraph")
    versions = {}
    for name in names:
        try:
            versions[name] = importlib.metadata.version(name)
        except importlib.metadata.PackageNotFoundError:
            versions[name] = None
    return versions


def _git(args):
    return subprocess.run(
        ["git", *args], cwd=ROOT, capture_output=True, text=True, encoding="utf-8", check=False
    )


def _default_output_dir():
    stamp = datetime.now().strftime("%Y%m%d-%H%M%S")
    return ROOT / "benchmarks" / "results" / f"aggregate-contract-retest-{stamp}"


def _default_executor():
    return (
        os.environ.get("ECG_RETEST_EXECUTOR")
        or os.environ.get("GITHUB_ACTOR")
        or "local"
    )


def collect_provenance(command, executor=None):
    head = _git(["rev-parse", "HEAD"])
    branch = _git(["branch", "--show-current"])
    status = _git(["status", "--porcelain"])
    diff = _git(["diff", "--binary"])
    corpus = {}
    for name in ("knowledge", "wiki-extra", "ecg-atlas", "cardio"):
        path = ROOT / "data" / f"{name}.json"
        corpus[path.name] = hashlib.sha256(path.read_bytes()).hexdigest()
    return {
        "code_commit": head.stdout.strip() or None,
        "baseline_commit": BASELINE_SHA,
        "branch": branch.stdout.strip() or None,
        "worktree_clean": not status.stdout.strip(),
        "worktree_status": [line for line in status.stdout.splitlines() if line],
        "tracked_diff_sha256": hashlib.sha256(diff.stdout.encode("utf-8")).hexdigest(),
        "python": platform.python_version(),
        "implementation": platform.python_implementation(),
        "platform": platform.platform(),
        "executor": executor or _default_executor(),
        "command": command,
        "seed": "not used; deterministic extractive paths; no random sampling",
        "environment": {
            **OFFLINE_ENV,
            "ECG_DB": "<temporary sqlite; removed after run>",
            "neo4j": "unset",
            "model_provider_keys": "cleared",
        },
        "corpus": corpus,
        "inputs": {
            "dsh_cases_sha256": candidate_cases_digest(),
            "legacy_scorer_source": "benchmarks/results/aggregate-contract-20261220/legacy_dsh_80c3faf.py (git 80c3faf:benchmarks/dsh.py)",
            "legacy_scorer_sha256_lf": LEGACY_SHA256,
            "aggregate_contract_sha256_lf": sha256_lf(ROOT / CONTRACT_SOURCE),
            "holdout_case": "HM1 from #2 (dsh_holdout.json) and tests/test_dsh.py",
        },
        "dependencies": _package_versions(),
    }


def candidate_cases_digest():
    from benchmarks.dsh import DIGEST

    return DIGEST


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--output", default=None)
    parser.add_argument("--executor", default=None)
    parser.add_argument("--allow-overwrite", action="store_true")
    args = parser.parse_args(argv)
    output = (Path(args.output) if args.output else _default_output_dir()).resolve()
    existing = [
        name for name in ("retest.json", "environment.json") if (output / name).exists()
    ]
    if existing and not args.allow_overwrite:
        raise SystemExit(
            f"refusing to overwrite existing archive files in {output}: "
            f"{', '.join(existing)}. Choose a new --output directory "
            "(or pass --allow-overwrite explicitly)."
        )
    executor = args.executor or _default_executor()
    started = _now()
    with tempfile.TemporaryDirectory(prefix="aggregate-contract-retest-") as tmp:
        with isolated_offline_env(Path(tmp) / "qa.sqlite3"):
            from fastapi.testclient import TestClient
            from app.main import app
            from benchmarks import eval_auth

            with TestClient(app) as client:
                eval_auth.ensure_disposable_admin(client)
                result = run_paired_acceptance(client)
            from benchmarks.dsh import DIGEST

            try:
                shown_output = output.relative_to(ROOT).as_posix()
            except ValueError:
                shown_output = output.as_posix()
            command = "python -m benchmarks.aggregate_contract_retest --output " + shown_output
            if args.executor:
                command += f" --executor {args.executor}"
            result["provenance"] = collect_provenance(command, executor=executor)
            result["provenance"]["run_started_at"] = started
            result["provenance"]["run_finished_at"] = _now()
            result["provenance"]["timezone"] = "Asia/Shanghai (system local time)"
            result["provenance"]["cases_digest"] = DIGEST
    output.mkdir(parents=True, exist_ok=True)
    (output / "retest.json").write_text(
        json.dumps(result, ensure_ascii=False, indent=1) + "\n", encoding="utf-8"
    )
    environment = {
        "python_version": platform.python_version(),
        "platform": platform.platform(),
        "installed_packages": {
            dist.metadata["Name"]: dist.version
            for dist in importlib.metadata.distributions()
            if dist.metadata["Name"]
        },
    }
    (output / "environment.json").write_text(
        json.dumps(environment, ensure_ascii=False, indent=2, sort_keys=True) + "\n",
        encoding="utf-8",
    )
    counts = result["counts"]
    print(
        "samples={samples} original={original} mutations={mutations} "
        "baseline_ok={baseline_ok} candidate_ok={candidate_ok} "
        "mutations_baseline_ok={mutations_baseline_ok} "
        "mutations_candidate_ok={mutations_candidate_ok} "
        "candidate_raised={candidate_raised} result={result}".format(
            **counts, result=result["verification"]["result"]
        )
    )
    if result["verification"]["result"] != "PASS":
        raise SystemExit("aggregate contract retest failed: " + "; ".join(result["verification"]["failures"]))
    return result


if __name__ == "__main__":
    main()
