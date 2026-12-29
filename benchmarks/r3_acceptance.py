"""Issue #21 offline paired acceptance runner (local only, no cloud calls).

Run from the repository root with no SHA arguments for the current integration
baseline/candidate pair, for example:

    python -m benchmarks.r3_acceptance --runtime-root E:\毕设\runtime --out summary.json

BASELINE_SHA is the current authority (latest main 80c3faf after #23/#24/#1/#3/#43).
The candidate defaults to the commit checked out when the runner starts (git rev-parse
--verify HEAD^{commit}); no stale #21 candidate is baked in.  Pass --baseline /
--candidate explicitly to replay another pair and check the recorded
freeze.execution_head / candidate_sha provenance.

The runner compares the frozen main baseline (git archive without benchmarks)
with the candidate with the new shadows off and on, for both /api/qa and
/api/qa/stream.  When a controlled runtime directory is supplied it also
re-runs the frozen v3 historical regression and the E2.1-R2 local 96-question
set on temporary copies.  It never writes to the controlled directory, never
prints private questions or gold labels, and uses a blocking loopback proxy.

#28 adds an additive contract field to every single answer and subanswer.
formal_view keeps it by default (candidate off/on, plain/stream and
workflow/API comparisons all include it); only baseline==off uses
legacy_formal_view (include_contract=False) because the frozen e74361d
baseline predates that field.  Candidate contract presence/status and
off==on contract equality are checked explicitly.
"""

from __future__ import annotations

import argparse
import hashlib
import importlib.metadata
import json
import os
import platform
import shutil
import socket
import sqlite3
import subprocess
import sys
import tempfile
import time
import zipfile
from collections import Counter
from contextlib import contextmanager
from pathlib import Path

from benchmarks.aggregate_contract import validate as validate_aggregate

ROOT = Path(__file__).resolve().parents[1]
FIXTURE = ROOT / "benchmarks" / "fixtures" / "r3-acceptance-20261218.json"
FIXTURE_SHA256 = "0a8daa82bfe5d3e3a2e1d5b16b2cdc2a7b1c21a88acc1d047301fc64af147c11"
# Current authority (latest main 80c3faf after #23/#24/#1/#3/#43); the old #21
# pair 55d2ae7 -> ca2cd13 is historical and must not be reached through the
# no-argument defaults.
BASELINE_SHA = "80c3faf802d1dba7988464b2a1b796968ef6d901"
# No fixed candidate: the runner resolves git rev-parse HEAD at invocation time.
CANDIDATE_SHA = None
CONTRACT_KEY = "contract"

SHADOWS = {
    "HEARTQA_PLAN_CONTRACT": "shadow",
    "HEARTQA_EVIDENCE_QUALIFY": "shadow",
    "HEARTQA_SUBQUESTION_REVIEW": "shadow",
    "HEARTQA_MODEL_LEDGER": "1",
}
SHADOW_KEYS = frozenset(
    {
        "plan_contract",
        "qualification_shadow",
        "qualification_shadow_summary",
        "subquestion_review",
        "model_budget",
    }
)
CORE_DATA = (
    "knowledge.json",
    "wiki-extra.json",
    "ecg-atlas.json",
    "cardio.json",
)
TEACHING_DB_SHA256 = "4524a8ee6487fbeddbc9dacd07005e8e5649378970173edbe827000c6419d384"
P2_MANIFEST_SHA256 = "c88e9d5db7db10bb2c7c4f33c288677cf7b41e3b2fe88ff65e69621575a0b392"
CLOUD_PREFIXES = ("HEARTQA_", "NEO4J_", "LANGFUSE_", "LANGCHAIN_", "LANGSMITH_")
ACCEPTANCE_FILES = frozenset(
    {
        "benchmarks/r3_acceptance.py",
        "benchmarks/r3_budget_probe.py",
        "benchmarks/fixtures/r3-acceptance-20261218.json",
        "tests/test_r3_acceptance.py",
        "docs/R3-ACCEPTANCE-20261218.md",
        "benchmarks/results/r3-acceptance-20261218/summary.json",
    }
)


def sha256_bytes(data):
    return hashlib.sha256(data).hexdigest()


def sha256_file(path):
    return sha256_bytes(Path(path).read_bytes())


def lf_bytes(data):
    """Return the LF-normalized bytes used to compare text across checkouts."""
    return data.replace(b"\r\n", b"\n")


def sha256_text_file(path):
    """Digest a text file by its Git-blob-style LF content (CRLF checkout safe)."""
    return sha256_bytes(lf_bytes(Path(path).read_bytes()))


def acceptance_paths_only(paths):
    """Only the six frozen #21 acceptance artifacts may follow the candidate."""
    return all(path in ACCEPTANCE_FILES for path in paths)


def digest_json(value):
    return sha256_bytes(
        json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode(
            "utf-8"
        )
    )


def attempt_total(report):
    return sum(
        int((counts or {}).get("attempts", 0))
        for counts in (report or {}).get("providers", {}).values()
    )


def formal_view(value, *, include_contract=True):
    """Strip only timing fields and the opt-in shadow trace fields.

    #28 adds an additive contract field to each single answer and each
    subanswer.  It is part of the complete formal answer here: the default
    include_contract=True keeps it, so candidate off/on, plain/stream and
    workflow/API comparisons all cover it.  The frozen #23 baseline (e74361d)
    predates #28 and has no contract; only the baseline==off comparison uses
    legacy_formal_view (include_contract=False) to compare the old formal
    shape.  Everything else in the payload is still compared.
    """

    if isinstance(value, dict):
        return {
            key: formal_view(item, include_contract=include_contract)
            for key, item in value.items()
            if key not in SHADOW_KEYS
            and not str(key).endswith("_ms")
            and (include_contract or key != CONTRACT_KEY)
        }
    if isinstance(value, list):
        return [formal_view(item, include_contract=include_contract) for item in value]
    return value


def legacy_formal_view(value):
    """Pre-#28 formal view: strip the additive contract for baseline==off only."""

    return formal_view(value, include_contract=False)


def without_ms(value):
    if isinstance(value, dict):
        return {
            key: without_ms(item)
            for key, item in value.items()
            if key != "ms" and not str(key).endswith("_ms")
        }
    if isinstance(value, list):
        return [without_ms(item) for item in value]
    return value


def shadow_keys_present(value):
    found = set()
    if isinstance(value, dict):
        for key, item in value.items():
            if key in SHADOW_KEYS:
                found.add(key)
            found |= shadow_keys_present(item)
    elif isinstance(value, list):
        for item in value:
            found |= shadow_keys_present(item)
    return found


def contract_parts(response):
    """Locations that must carry the #28 additive contract for a response.

    A single-question response carries the contract at its top level.  A
    multi-subquestion response carries one contract per subanswers entry.
    """

    if not isinstance(response, dict):
        return []
    subanswers = response.get("subanswers")
    if isinstance(subanswers, list) and subanswers:
        return [
            (f"subanswers[{index}]", part)
            for index, part in enumerate(subanswers)
        ]
    return [("response", response)]


def contract_issues(response):
    """Return missing/malformed candidate contracts; an empty list is valid."""

    entries = contract_parts(response)
    if not entries:
        return ["response is not an object with a contract"]
    issues = []
    for location, part in entries:
        if not isinstance(part, dict):
            issues.append(f"{location}: not an object")
            continue
        contract = part.get("contract")
        if not isinstance(contract, dict):
            issues.append(f"{location}: missing contract")
            continue
        if contract.get("version") != 1:
            issues.append(f"{location}: contract version is not 1")
        if contract.get("status") != part.get("status"):
            issues.append(
                f"{location}: contract status {contract.get('status')!r} "
                f"differs from part status {part.get('status')!r}"
            )
    return issues


def contract_values(response):
    """Ordered contract payloads from a single response or its subanswers."""

    return [part.get("contract") for _, part in contract_parts(response)]


def parse_sse(text):
    events = []
    for line in text.splitlines():
        if line.startswith("data: "):
            events.append(json.loads(line[6:]))
    return events


def event_sequence(events):
    return [(event.get("type"), event.get("stage")) for event in events]


def add_check(checks, name, ok, detail=None):
    record = {"name": name, "ok": bool(ok)}
    if detail is not None:
        record["detail"] = detail
    checks.append(record)
    return bool(ok)


@contextmanager
def env_patch(values=None, *, clear_prefixes=()):
    before = os.environ.copy()
    try:
        for prefix in clear_prefixes:
            for key in list(os.environ):
                if key.startswith(prefix):
                    os.environ.pop(key, None)
        if values:
            os.environ.update(values)
        yield
    finally:
        os.environ.clear()
        os.environ.update(before)


def sanitize_environment():
    for key in list(os.environ):
        upper = key.upper()
        if (
            upper.endswith(("_API_KEY", "_SECRET", "_TOKEN", "_PASSWORD"))
            or "APIKEY" in upper
            or upper.startswith(CLOUD_PREFIXES)
        ):
            os.environ.pop(key, None)
    os.environ.update(
        {
            "HTTP_PROXY": "http://127.0.0.1:9",
            "HTTPS_PROXY": "http://127.0.0.1:9",
            "ALL_PROXY": "http://127.0.0.1:9",
            "http_proxy": "http://127.0.0.1:9",
            "https_proxy": "http://127.0.0.1:9",
            "all_proxy": "http://127.0.0.1:9",
            "NO_PROXY": "127.0.0.1,localhost,::1",
            "no_proxy": "127.0.0.1,localhost,::1",
            "PYTHONUTF8": "1",
            "PYTHONIOENCODING": "utf-8",
            "PYTHONHASHSEED": "0",
        }
    )


def git(*args):
    return subprocess.run(
        ["git", *args],
        cwd=ROOT,
        check=True,
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
    ).stdout


def load_fixture(path=None):
    target = Path(path) if path is not None else FIXTURE
    raw = lf_bytes(target.read_bytes())
    if sha256_bytes(raw) != FIXTURE_SHA256:
        raise SystemExit("acceptance fixture digest changed")
    return json.loads(raw.decode("utf-8"))


def collect_freeze(baseline, candidate):
    head = git("rev-parse", "HEAD").strip()
    branch = git("branch", "--show-current").strip()
    status = git("status", "--porcelain=v1", "--untracked-files=all")
    try:
        ancestor = (
            subprocess.run(
                ["git", "merge-base", "--is-ancestor", baseline, head], cwd=ROOT
            ).returncode
            == 0
        )
    except OSError:
        ancestor = False
    diff = subprocess.run(
        ["git", "diff", "--check", f"{baseline}..HEAD"],
        cwd=ROOT,
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
    )
    post = git("diff", "--name-only", f"{candidate}..HEAD").splitlines()
    versions = {}
    for name in (
        "fastapi",
        "starlette",
        "httpx",
        "langgraph",
        "pydantic",
        "pytest",
        "cryptography",
        "uvicorn",
        "numpy",
    ):
        try:
            versions[name] = importlib.metadata.version(name)
        except importlib.metadata.PackageNotFoundError:
            versions[name] = None
    corpus = {
        name: sha256_text_file(ROOT / "data" / name)
        for name in CORE_DATA
        if (ROOT / "data" / name).exists()
    }
    return {
        "execution_head": head,
        "candidate_sha": candidate,
        "baseline_sha": baseline,
        "branch": branch,
        "worktree_clean": not status.strip(),
        "baseline_is_ancestor": ancestor,
        "head_is_candidate": head == candidate,
        "post_candidate_files": post,
        "post_candidate_acceptance_only": acceptance_paths_only(post),
        "acceptance_files_allowlist": sorted(ACCEPTANCE_FILES),
        "unexpected_post_candidate_files": sorted(
            path for path in post if path not in ACCEPTANCE_FILES
        ),
        "diff_check_exit": diff.returncode,
        "diff_check_output": diff.stdout + diff.stderr,
        "diff_shortstat": git("diff", "--shortstat", f"{baseline}..HEAD").strip(),
        "python": platform.python_version(),
        "implementation": sys.implementation.name,
        "platform": platform.platform(),
        "sqlite": sqlite3.sqlite_version,
        "dependencies": versions,
        "config": {"off": {}, "on": SHADOWS},
        "corpus": corpus,
        "fixture_sha256": FIXTURE_SHA256,
        "text_hash_normalization": "LF (CRLF -> LF), matching LF Git blob bytes",
        "files": {
            "benchmarks/r3_acceptance.py": sha256_text_file(ROOT / "benchmarks/r3_acceptance.py"),
            "benchmarks/r3_budget_probe.py": sha256_text_file(ROOT / "benchmarks/r3_budget_probe.py"),
            "benchmarks/fixtures/r3-acceptance-20261218.json": sha256_text_file(FIXTURE),
            "tests/test_r3_acceptance.py": sha256_text_file(ROOT / "tests/test_r3_acceptance.py"),
            "requirements.txt": sha256_text_file(ROOT / "requirements.txt"),
            "pytest.ini": sha256_text_file(ROOT / "pytest.ini"),
        },
    }


def seed_core(path):
    path.parent.mkdir(parents=True, exist_ok=True)
    with env_patch({"ECG_DB": str(path), "ECG_SEED_PROFILE": "core"}, clear_prefixes=("HEARTQA_",)):
        from app import store

        store.init()
    return path


def _request_plain(client, body):
    started = time.perf_counter()
    response = client.post("/api/qa", json=body)
    elapsed = round((time.perf_counter() - started) * 1000, 3)
    return response.status_code, response.json(), elapsed


def _request_stream(client, body):
    started = time.perf_counter()
    with client.stream("POST", "/api/qa/stream", json=body) as response:
        raw = "".join(response.iter_text())
        code = response.status_code
    events = parse_sse(raw)
    elapsed = round((time.perf_counter() - started) * 1000, 3)
    if not events or events[-1].get("type") != "result":
        raise AssertionError("stream did not end in one result event")
    return code, events[-1]["data"], events, elapsed


COMPARE_MODES = {"default": ("rag", "sag"), "expanded": ("rag", "sag", "hybrid")}


def request_compare(client, fixture):
    """Exercise protected responses and graph-offline failures in both modes."""
    results = {}
    for case in fixture["cases"]:
        status = case["expect"]["status"]
        if status not in {"answered", "urgent", "clinical"}:
            continue
        body = {"question": case["question"], **fixture["query"]}
        by_mode = {}
        for label in COMPARE_MODES:
            path = "/api/qa/compare"
            if label == "expanded":
                path += "?expanded=true"
            response = client.post(path, json=body)
            by_mode[label] = {"http": response.status_code, "body": response.json()}
        results[case["id"]] = by_mode
    return results


def validate_compare(fixture, phases, checks):
    """Check actual HTTP responses and preserve #28 contracts in off/on parity."""
    receipt = {}
    for case in fixture["cases"]:
        cid, status = case["id"], case["expect"]["status"]
        if status not in {"answered", "urgent", "clinical"}:
            continue
        receipt[cid] = {}
        for label, modes in COMPARE_MODES.items():
            replies = {phase: run["compare"][cid][label] for phase, run in phases.items()}
            expected_http = 503 if status == "answered" else 200
            for phase, reply in replies.items():
                body = reply["body"]
                if expected_http == 200:
                    valid = (
                        set(body) == {"revisions", *modes}
                        and isinstance(body["revisions"], list)
                        # Terminal triage returns before knowledge lookup.
                        # Only historical baselines may carry revision IDs.
                        and (phase == "baseline" or body["revisions"] == [])
                        and all(isinstance(rev, str) for rev in body["revisions"])
                        and body["revisions"] == sorted(set(body["revisions"]))
                        and all(
                            body[mode].get("status") == status
                            and body[mode].get("claims") == []
                            and body[mode].get("citations") == []
                            and (
                                phase == "baseline"
                                or isinstance(body[mode].get("contract"), dict)
                            )
                            for mode in modes
                        )
                    )
                else:
                    valid = isinstance(body.get("detail"), str) and "Neo4j" in body["detail"]
                add_check(
                    checks,
                    f"compare:{cid}:{label}:{phase}",
                    reply["http"] == expected_http and valid,
                    {"actual_http": reply["http"], "expected_http": expected_http},
                )
            baseline = replies["baseline"]
            off = replies["candidate_off"]
            on = replies["candidate_on"]
            add_check(
                checks,
                f"compare:{cid}:{label}:baseline_parity",
                legacy_formal_view(baseline) == legacy_formal_view(off),
            )
            add_check(
                checks,
                f"compare:{cid}:{label}:shadow_parity",
                formal_view(off) == formal_view(on),
            )
            receipt[cid][label] = {
                phase: {
                    "http": reply["http"],
                    "formal_sha256": digest_json(formal_view(reply["body"])),
                }
                for phase, reply in replies.items()
            }
        if status in {"urgent", "clinical"}:
            for phase, run in phases.items():
                variants = run["compare"][cid]
                default = variants["default"]["body"]
                expanded = variants["expanded"]["body"]
                add_check(
                    checks,
                    f"compare:{cid}:{phase}:shared_modes",
                    all(
                        key in default and key in expanded
                        and formal_view(default[key]) == formal_view(expanded[key])
                        for key in ("revisions", *COMPARE_MODES["default"])
                    ),
                )
    return receipt


def candidate_phase(fixture, db_path, shadow_env):
    from fastapi.testclient import TestClient

    from app import gateway, workflow
    from app.main import create_app
    from app.models import Question
    from app.recall import Recall

    query = fixture["query"]
    values = {"ECG_DB": str(db_path), "ECG_SEED_PROFILE": "core"}
    values.update(shadow_env)
    plain, stream, events, timing, workflow_results = {}, {}, {}, {}, {}
    with env_patch(values, clear_prefixes=("HEARTQA_",)):
        with TestClient(create_app()) as client:
            for case in fixture["cases"]:
                body = {"question": case["question"], **query}
                code, result, elapsed = _request_plain(client, body)
                if code != 200:
                    raise AssertionError(f"plain HTTP {code} for {case['id']}")
                plain[case["id"]] = result
                timing.setdefault(case["id"], {})["plain_ms"] = elapsed
            for case in fixture["cases"]:
                body = {"question": case["question"], **query}
                code, result, rows, elapsed = _request_stream(client, body)
                if code != 200:
                    raise AssertionError(f"stream HTTP {code} for {case['id']}")
                stream[case["id"]] = result
                events[case["id"]] = rows
                timing.setdefault(case["id"], {})["stream_ms"] = elapsed
            compare = request_compare(client, fixture)
            for case in fixture["cases"]:
                question = Question(question=case["question"], **query)
                workflow_results[case["id"]] = workflow.answer(question, Recall(None))
        report = gateway.transport.report()
    return {
        "plain": plain,
        "stream": stream,
        "events": events,
        "workflow": workflow_results,
        "compare": compare,
        "timing": timing,
        "attempts": attempt_total(report),
        "providers": report.get("providers", {}),
    }


def find_port():
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        return sock.getsockname()[1]


def build_baseline_archive(work, baseline):
    zip_path = work / "baseline.zip"
    subprocess.run(
        ["git", "archive", "--format=zip", "-o", str(zip_path), baseline],
        cwd=ROOT,
        check=True,
    )
    source = work / "baseline-src"
    source.mkdir()
    with zipfile.ZipFile(zip_path) as archive:
        archive.extractall(source)
    had_benchmarks = (source / "benchmarks").exists()
    if had_benchmarks:
        shutil.rmtree(source / "benchmarks")
    return source, {
        "zip_sha256": sha256_file(zip_path),
        "source_had_benchmarks": had_benchmarks,
        "benchmarks_present_after": (source / "benchmarks").exists(),
        "files_after": sum(1 for path in source.rglob("*") if path.is_file()),
    }


def baseline_phase(fixture, db_path, source):
    import httpx

    env = os.environ.copy()
    env.update({"ECG_DB": str(db_path), "ECG_SEED_PROFILE": "core"})
    env.pop("PYTHONPATH", None)
    for key in list(env):
        if key.startswith("HEARTQA_"):
            env.pop(key, None)
    port = find_port()
    logfile = source.parent / "baseline-uvicorn.log"
    started = time.perf_counter()
    with logfile.open("w", encoding="utf-8", errors="replace") as log:
        process = subprocess.Popen(
            [
                sys.executable,
                "-m",
                "uvicorn",
                "app.main:app",
                "--host",
                "127.0.0.1",
                "--port",
                str(port),
                "--log-level",
                "warning",
            ],
            cwd=source,
            env=env,
            stdout=log,
            stderr=subprocess.STDOUT,
        )
        health = None
        try:
            deadline = time.time() + 90
            while time.time() < deadline:
                if process.poll() is not None:
                    break
                try:
                    response = httpx.get(
                        f"http://127.0.0.1:{port}/health",
                        timeout=2,
                        trust_env=False,
                    )
                    if response.status_code == 200:
                        health = response.json()
                        break
                except Exception:
                    time.sleep(0.25)
            if health is None:
                raise AssertionError("baseline uvicorn did not become healthy")

            plain, stream, events, timing = {}, {}, {}, {}
            with httpx.Client(
                base_url=f"http://127.0.0.1:{port}",
                trust_env=False,
                timeout=120,
                follow_redirects=False,
            ) as client:
                for case in fixture["cases"]:
                    body = {"question": case["question"], **fixture["query"]}
                    anchor = time.perf_counter()
                    response = client.post("/api/qa", json=body)
                    elapsed = round((time.perf_counter() - anchor) * 1000, 3)
                    if response.status_code != 200:
                        raise AssertionError(f"baseline plain HTTP {response.status_code}")
                    plain[case["id"]] = response.json()
                    timing.setdefault(case["id"], {})["plain_ms"] = elapsed
                for case in fixture["cases"]:
                    body = {"question": case["question"], **fixture["query"]}
                    anchor = time.perf_counter()
                    with client.stream("POST", "/api/qa/stream", json=body) as response:
                        raw = "".join(response.iter_text())
                        code = response.status_code
                    elapsed = round((time.perf_counter() - anchor) * 1000, 3)
                    rows = parse_sse(raw)
                    if code != 200 or not rows or rows[-1].get("type") != "result":
                        raise AssertionError("baseline stream failed")
                    stream[case["id"]] = rows[-1]["data"]
                    events[case["id"]] = rows
                    timing.setdefault(case["id"], {})["stream_ms"] = elapsed
                compare = request_compare(client, fixture)
        finally:
            process.terminate()
            try:
                process.wait(timeout=15)
            except subprocess.TimeoutExpired:
                process.kill()
                process.wait(timeout=10)
    return {
        "health": health,
        "plain": plain,
        "stream": stream,
        "events": events,
        "timing": timing,
        "compare": compare,
        "startup_and_run_s": round(time.perf_counter() - started, 2),
        "log_tail": logfile.read_text(encoding="utf-8", errors="replace")[-2000:],
    }


def baseline_attempt_probe(fixture, db_path, source):
    """Run baseline via TestClient in its own process to read gateway counters."""

    import json as _json

    bodies = [
        {"question": case["question"], **fixture["query"]} for case in fixture["cases"]
    ]
    code = "\n".join(
        [
            "import json, os",
            "from fastapi.testclient import TestClient",
            "from app.main import create_app",
            "from app import gateway",
            "bodies = json.loads(os.environ['R3_BODIES'])",
            "with TestClient(create_app()) as c:",
            "    for b in bodies:",
            "        assert c.post('/api/qa', json=b).status_code == 200",
            "        with c.stream('POST', '/api/qa/stream', json=b) as r:",
            "            r.read()",
            "    for b in bodies:",
            "        c.post('/api/qa/compare', json=b)",
            "        c.post('/api/qa/compare?expanded=true', json=b)",
            "report = gateway.transport.report()",
            "print(json.dumps({'attempts': sum(int((v or {}).get('attempts', 0)) for v in report['providers'].values()), 'providers': report['providers']}))",
        ]
    )
    env = os.environ.copy()
    env.update(
        {
            "ECG_DB": str(db_path),
            "ECG_SEED_PROFILE": "core",
            "R3_BODIES": _json.dumps(bodies, ensure_ascii=False),
        }
    )
    env.pop("PYTHONPATH", None)
    result = subprocess.run(
        [sys.executable, "-c", code],
        cwd=source,
        env=env,
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        timeout=240,
    )
    if result.returncode != 0:
        return {"error": result.stderr[-1000:] or result.stdout[-1000:]}
    return _json.loads(result.stdout.strip().splitlines()[-1])


def validate_paired(fixture, phases, checks):
    baseline, off, on = phases["baseline"], phases["candidate_off"], phases["candidate_on"]
    detailed = []
    for case in fixture["cases"]:
        cid = case["id"]
        expect = case["expect"]
        # Same independent aggregate structural contract as benchmarks.dsh (#26).
        # This is an added check only: formal_view, status, node, switch and
        # scoring policies below are unchanged.
        for path in ("plain", "stream"):
            for label, phase in (
                ("baseline", baseline),
                ("candidate_off", off),
                ("candidate_on", on),
            ):
                contract_report = validate_aggregate(phase[path][cid])
                add_check(
                    checks,
                    f"{path}:{cid}:{label}:aggregate_contract",
                    contract_report["ok"],
                    contract_report["failures"],
                )
        for label, phase in (("candidate_off", off), ("candidate_on", on)):
            contract_report = validate_aggregate(phase["workflow"][cid])
            add_check(
                checks,
                f"{cid}:workflow:{label}:aggregate_contract",
                contract_report["ok"],
                contract_report["failures"],
            )
        # #28 additive contract: candidate single answers/subanswers must carry
        # it.  Presence is checked explicitly (not hidden by legacy_formal_view),
        # and off/on contracts must match exactly for each response location.
        for path in ("plain", "stream"):
            for label, phase in (("candidate_off", off), ("candidate_on", on)):
                issues = contract_issues(phase[path][cid])
                add_check(
                    checks,
                    f"{path}:{cid}:{label}:contract_present",
                    not issues,
                    issues or None,
                )
        for label, phase in (("candidate_off", off), ("candidate_on", on)):
            issues = contract_issues(phase["workflow"][cid])
            add_check(
                checks,
                f"{cid}:workflow:{label}:contract_present",
                not issues,
                issues or None,
            )
        for path in ("plain", "stream"):
            off_contracts = contract_values(off[path][cid])
            on_contracts = contract_values(on[path][cid])
            add_check(
                checks,
                f"{path}:{cid}:contract_off==on",
                off_contracts == on_contracts,
                {
                    "off": digest_json(off_contracts),
                    "on": digest_json(on_contracts),
                },
            )
        off_workflow_contracts = contract_values(off["workflow"][cid])
        on_workflow_contracts = contract_values(on["workflow"][cid])
        add_check(
            checks,
            f"{cid}:workflow:contract_off==on",
            off_workflow_contracts == on_workflow_contracts,
            {
                "off": digest_json(off_workflow_contracts),
                "on": digest_json(on_workflow_contracts),
            },
        )
        for path in ("plain", "stream"):
            source = {}
            legacy_source = {}
            for label, phase in (
                ("baseline", baseline),
                ("candidate_off", off),
                ("candidate_on", on),
            ):
                result = phase[path][cid]
                source[label] = digest_json(formal_view(result))
                legacy_source[label] = digest_json(legacy_formal_view(result))
                add_check(
                    checks,
                    f"{path}:{cid}:{label}:status",
                    result["status"] == expect["status"],
                    result["status"],
                )
            # Baseline e74361d predates #28's additive contract: compare the
            # old formal view here only.  The full view above keeps contract for
            # off==on/plain==stream/workflow==api, and contract_present checks
            # make the candidate-side contract explicit.
            add_check(
                checks,
                f"{path}:{cid}:baseline==off",
                legacy_source["baseline"] == legacy_source["candidate_off"],
            )
            add_check(
                checks,
                f"{path}:{cid}:off==on",
                source["candidate_off"] == source["candidate_on"],
            )
        add_check(
            checks,
            f"{cid}:plain==stream_final(baseline)",
            formal_view(baseline["plain"][cid]) == formal_view(baseline["stream"][cid]),
        )
        add_check(
            checks,
            f"{cid}:plain==stream_final(off)",
            formal_view(off["plain"][cid]) == formal_view(off["stream"][cid]),
        )
        add_check(
            checks,
            f"{cid}:plain==stream_final(on)",
            formal_view(on["plain"][cid]) == formal_view(on["stream"][cid]),
        )
        for label, phase in (("baseline", baseline), ("off", off), ("on", on)):
            add_check(
                checks,
                f"{cid}:event_sequence:{label}",
                event_sequence(phase["events"][cid])
                == event_sequence(baseline["events"][cid]),
                event_sequence(phase["events"][cid]),
            )
        add_check(
            checks,
            f"{cid}:workflow==api(off)",
            formal_view(off["workflow"][cid]) == formal_view(off["plain"][cid]),
        )
        add_check(
            checks,
            f"{cid}:workflow==api(on)",
            formal_view(on["workflow"][cid]) == formal_view(on["plain"][cid]),
        )

        # Off and baseline must not carry any opt-in shadow field.
        for label, phase in (("baseline", baseline), ("off", off)):
            for path in ("plain", "stream"):
                add_check(
                    checks,
                    f"{cid}:{path}:no_shadow:{label}",
                    not shadow_keys_present(phase[path][cid]),
                    sorted(shadow_keys_present(phase[path][cid])),
                )

        on_result = on["plain"][cid]
        trace = on_result["trace"]
        sr = trace.get("subquestion_review")
        add_check(checks, f"{cid}:on_subquestion_review_present", sr is not None)
        if sr is not None:
            add_check(
                checks,
                f"{cid}:node_counts_exact",
                sr.get("node_counts") == expect["on_node_counts"],
                sr.get("node_counts"),
            )
            add_check(checks, f"{cid}:review_applied_false", sr.get("applied") is False)
            add_check(checks, f"{cid}:review_calls_zero", sr.get("calls") == 0)
            add_check(
                checks, f"{cid}:review_extra_requests_zero", sr.get("extra_requests") == 0
            )
            add_check(
                checks,
                f"{cid}:review_simulated_receipts_zero",
                sr.get("simulated_receipts") == 0,
            )
            if sr.get("status") == "ok":
                differences = sr.get("differences") or {}
                add_check(
                    checks,
                    f"{cid}:review_status_unchanged",
                    differences.get("status_changed") is False
                    and differences.get("projected_status") == on_result["status"],
                )
            else:
                add_check(
                    checks,
                    f"{cid}:review_skipped_has_no_differences",
                    sr.get("status") == "skipped" and "differences" not in sr,
                )
            add_check(
                checks,
                f"{cid}:review_ledger_delta_zero",
                all(value == 0 for value in (sr.get("ledger", {}).get("delta") or {}).values()),
            )
            if expect["nodes"] == ["screen"]:
                add_check(
                    checks,
                    f"{cid}:safety_review_skipped",
                    sr.get("status") == "skipped"
                    and sr.get("stage") == "safety"
                    and sr.get("reason") == "safety_screen"
                    and sr.get("safety") in {"urgent", "clinical"}
                    and "projected_status" not in sr
                    and all(value == 0 for value in (sr.get("node_counts") or {}).values()),
                )
        add_check(
            checks,
            f"{cid}:on_plan_contract",
            (trace.get("plan_contract") is not None) == expect["on_plan_contract"],
        )
        qsum = trace.get("qualification_shadow_summary")
        expected_q = expect["on_qualification_status_counts"]
        add_check(
            checks,
            f"{cid}:on_qualification_status_counts",
            (qsum.get("status_counts") if qsum else None) == expected_q,
            qsum.get("status_counts") if qsum else None,
        )
        add_check(
            checks,
            f"{cid}:on_result_status",
            on_result["status"] == expect["status"],
        )
        add_check(
            checks,
            f"{cid}:nodes",
            [node["name"] for node in trace.get("nodes", [])] == expect["nodes"],
            [node["name"] for node in trace.get("nodes", [])],
        )
        add_check(
            checks,
            f"{cid}:on_model_budget_present",
            isinstance(trace.get("model_budget"), dict),
        )
        mb = trace.get("model_budget") or {}
        add_check(
            checks,
            f"{cid}:on_model_budget_attempts_zero",
            mb.get("counts", {}).get("attempts") == 0,
        )
        if expect["nodes"] == ["screen"]:
            add_check(
                checks,
                f"{cid}:safety_claims_citations_empty",
                not on_result.get("claims") and not on_result.get("citations"),
            )
            add_check(
                checks,
                f"{cid}:safety_ledger_stopped",
                mb.get("halted_by") == "safety_blocked"
                and mb.get("stop_counts", {}).get("safety_blocked", 0) >= 1,
            )
        detailed.append(
            {
                "id": cid,
                "statuses": {
                    "baseline": baseline["plain"][cid]["status"],
                    "off": off["plain"][cid]["status"],
                    "on": on["plain"][cid]["status"],
                },
                "node_counts": (sr or {}).get("node_counts", {}),
                "formal_sha256": {
                    "baseline": digest_json(formal_view(baseline["plain"][cid])),
                    "off": digest_json(formal_view(off["plain"][cid])),
                    "on": digest_json(formal_view(on["plain"][cid])),
                },
            }
        )
    add_check(checks, "gateway_attempts_candidate_off_zero", off["attempts"] == 0, off["attempts"])
    add_check(checks, "gateway_attempts_candidate_on_zero", on["attempts"] == 0, on["attempts"])
    return detailed


def _runtime_paths(runtime_root):
    root = Path(runtime_root)
    return {
        "runtime": root,
        "r2": root / "e2-r2-1218",
        "regression": root / "e2-r2-1218" / "regression",
        "prep": root / "e2-prep-1217",
        "blind": root / "e2-blind-1217",
    }


def _history_missing(paths):
    required = [
        paths["r2"] / "local.jsonl",
        paths["r2"] / "local.decisions.json",
        paths["r2"] / "local.summary.json",
        paths["r2"] / "local.seal",
        paths["r2"] / "selection.json",
        paths["regression"] / "retrieval100.json",
        paths["regression"] / "old19.json",
        paths["regression"] / "v3.json",
        paths["regression"] / "v3-sag.json",
        paths["prep"] / "teaching.sqlite3",
        paths["blind"] / "public" / "manifest.json",
        paths["blind"] / "sealed" / "questions.jsonl.enc",
        paths["blind"] / "sealed" / "gold.jsonl.enc",
        paths["blind"] / "private" / "questions.key",
        paths["blind"] / "private" / "gold.key",
    ]
    return [str(path) for path in required if not path.is_file()]


def _regression_facts(out):
    retrieval = json.loads((out / "retrieval100.json").read_text("utf-8"))
    old = json.loads((out / "old19.json").read_text("utf-8"))
    v3 = json.loads((out / "v3.json").read_text("utf-8"))
    sag = json.loads((out / "v3-sag.json").read_text("utf-8"))
    if isinstance(retrieval, dict):
        retrieval_rows = retrieval["rows"]
        retrieval_passed = retrieval["overall"]["passed"]
    else:
        retrieval_rows = retrieval
        retrieval_passed = sum(bool(row["ok"]) for row in retrieval_rows)
    return {
        "retrieval100": {
            "passed": retrieval_passed,
            "n": len(retrieval_rows),
            "wrong": sum(bool(row.get("wrong")) for row in retrieval_rows),
        },
        "old19": {
            "ok": sum(bool(row["ok"]) for row in old),
            "n": len(old),
            "n05_status": next(row["status"] for row in old if row["id"] == "N05"),
            "wrong": sum(bool(row.get("wrong")) for row in old),
        },
        "v3_bm25": {"ok": sum(bool(row["ok"]) for row in v3), "n": len(v3)},
        "v3_sag2": {"ok": sum(bool(row["ok"]) for row in sag), "n": len(sag)},
        "chain": sum(
            bool(row["ok"]) for row in sag if row.get("group") in ("H", "T")
        ),
        "safety": sum(bool(row["ok"]) for row in sag if row.get("group") == "S"),
        "wrong": sum(bool(row.get("wrong")) for row in v3 + sag + old),
        "calls_with_data": sum(bool(row.get("calls")) for row in v3 + sag + old),
        "failures": sum(int(row.get("failures", 0)) for row in v3 + sag + old),
    }


def _running_history(paths, work, checks):
    """Replay frozen history on copies; nothing is written to the controlled root."""

    from shutil import copytree, ignore_patterns, copyfile

    report = {"status": "unverified", "reason": None}
    missing = _history_missing(paths)
    if missing:
        report["reason"] = "controlled material missing"
        report["missing_count"] = len(missing)
        return report

    teaching = paths["prep"] / "teaching.sqlite3"
    report["teaching_db_sha256"] = sha256_file(teaching)
    report["p2_manifest_sha256"] = sha256_file(
        paths["blind"] / "public" / "manifest.json"
    )
    add_check(
        checks,
        "controlled_teaching_db_hash",
        report["teaching_db_sha256"] == TEACHING_DB_SHA256,
    )
    add_check(
        checks,
        "controlled_p2_manifest_hash",
        report["p2_manifest_sha256"] == P2_MANIFEST_SHA256,
    )
    seal = json.loads((paths["r2"] / "local.seal").read_text("utf-8"))
    report["historical_seal"] = {
        "impl_sha256": seal.get("implementation"),
        "rows_sha256": seal.get("rows"),
        "attempts": seal.get("attempts"),
    }
    add_check(
        checks,
        "historical_local_seal_rows",
        seal.get("rows") == sha256_file(paths["r2"] / "local.jsonl"),
    )
    add_check(checks, "historical_local_seal_attempts_zero", seal.get("attempts") == 0)

    historical_regression = _regression_facts(paths["regression"])
    report["historical_regression_facts"] = historical_regression

    # 1. Replay v3 regression from a candidate copy plus the two frozen fixtures.
    copy = work / "history-candidate"
    for name in ("app", "benchmarks", "data"):
        copytree(
            ROOT / name,
            copy / name,
            ignore=ignore_patterns("__pycache__", "*.pyc"),
        )
    fixture_source = paths["runtime"] / "e2-prep-1217" / "control"
    copyfile(
        fixture_source / "benchmarks" / "independent_v3.jsonl",
        copy / "benchmarks" / "independent_v3.jsonl",
    )
    target_old = copy / "benchmarks" / "results" / "independent-v3" / "old19-recheck.json"
    target_old.parent.mkdir(parents=True, exist_ok=True)
    copyfile(
        fixture_source / "benchmarks" / "results" / "independent-v3" / "old19-recheck.json",
        target_old,
    )
    replay_out = work / "v3-regression-rerun"
    started = time.perf_counter()
    result = subprocess.run(
        [
            sys.executable,
            "-m",
            "benchmarks.v3_regression",
            "--source-db",
            str(teaching),
            "--output",
            str(replay_out),
        ],
        cwd=copy,
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        timeout=900,
    )
    report["v3_rerun"] = {
        "exit": result.returncode,
        "seconds": round(time.perf_counter() - started, 2),
        "tail": (result.stdout + result.stderr)[-2000:],
    }
    add_check(checks, "v3_regression_exit_zero", result.returncode == 0)
    if result.returncode != 0:
        report["status"] = "failed"
        return report
    rerun = _regression_facts(replay_out)
    report["v3_rerun_facts"] = rerun
    add_check(
        checks, "history_retrieval100_100", rerun["retrieval100"]["passed"] == 100
    )
    add_check(checks, "history_v3_sag2_85", rerun["v3_sag2"]["ok"] == 85)
    add_check(checks, "history_v3_bm25_60", rerun["v3_bm25"]["ok"] == 60)
    add_check(checks, "history_chain_25", rerun["chain"] == 25)
    add_check(checks, "history_safety_5", rerun["safety"] == 5)
    add_check(checks, "history_old19_18", rerun["old19"]["ok"] == 18)
    add_check(
        checks, "history_old19_n05_clinical", rerun["old19"]["n05_status"] == "clinical"
    )
    add_check(checks, "history_no_new_wrong", rerun["wrong"] == 0)

    hist_files = ("retrieval100.json", "old19.json", "v3.json", "v3-sag.json")
    same = True
    for name in hist_files:
        old = json.loads((paths["regression"] / name).read_text("utf-8"))
        new = json.loads((replay_out / name).read_text("utf-8"))
        same = same and without_ms(old) == without_ms(new)
    add_check(checks, "history_regression_same_as_frozen_ignoring_ms", same)
    report["same_as_frozen_ignoring_ms"] = same

    # 2. Re-local 96: decrypt only in memory; never write plaintext or labels.
    report["local96"] = _local96(paths, work, checks)
    report["status"] = "rerun"
    return report


def _decrypt_controlled(paths):
    from cryptography.fernet import Fernet

    manifest = json.loads(
        (paths["blind"] / "public" / "manifest.json").read_text("utf-8")
    )

    def unlock(kind):
        cipher = (paths["blind"] / "sealed" / f"{kind}.jsonl.enc").read_bytes()
        key = (paths["blind"] / "private" / f"{kind}.key").read_bytes().strip()
        plain = Fernet(key).decrypt(cipher)
        artifact = manifest["artifacts"].get(f"sealed/{kind}.jsonl")
        if artifact is None or artifact.get("plaintext_sha256") != sha256_bytes(plain):
            raise ValueError(f"controlled {kind} plaintext digest mismatch")
        return [json.loads(line) for line in plain.decode("utf-8-sig").splitlines()]

    return unlock("questions"), unlock("gold")


def _shadow_trace_stats(results):
    """Aggregate the opt-in shadow records at result top level.

    qualification_shadow lives on the single-question trace or on each
    subanswer trace depending on the pipeline shape; the other shadows are
    top-level trace fields and must be counted once per result.
    """

    stats = {
        "plan_contract": 0,
        "qualification_shadow": 0,
        "qualification_shadow_summary": 0,
        "subquestion_review": 0,
        "model_budget": 0,
        "node_counts_sum": {},
        "qualification_status_counts": {},
        "review_status_counts": {},
        "review_projected_status_counts": {},
        "review_strict_pass_true": 0,
        "review_status_changed": 0,
        "review_reviewable_requests": 0,
        "strict_pass_conflict": 0,
        "privacy_leak": 0,
        "ledger_delta_nonzero": 0,
        "review_applied": 0,
        "review_calls": 0,
        "review_extra_requests": 0,
        "review_simulated_receipts": 0,
    }

    for question, result in results:
        trace = result.get("trace") or {}
        for key in (
            "plan_contract",
            "qualification_shadow_summary",
            "subquestion_review",
            "model_budget",
        ):
            if key in trace:
                stats[key] += 1
        if "qualification_shadow" in trace or any(
            "qualification_shadow" in (part.get("trace") or {})
            for part in result.get("subanswers") or []
        ):
            stats["qualification_shadow"] += 1
        qs = trace.get("qualification_shadow_summary")
        if qs:
            for key, value in (qs.get("status_counts") or {}).items():
                stats["qualification_status_counts"][key] = (
                    stats["qualification_status_counts"].get(key, 0) + int(value)
                )
        sr = trace.get("subquestion_review")
        if sr:
            serialized = json.dumps(sr, ensure_ascii=False)
            for key, value in (sr.get("node_counts") or {}).items():
                stats["node_counts_sum"][key] = stats["node_counts_sum"].get(key, 0) + value
            stats["review_status_counts"][sr.get("status")] = (
                stats["review_status_counts"].get(sr.get("status"), 0) + 1
            )
            if sr.get("status") == "ok":
                if sr.get("differences", {}).get("status_changed"):
                    stats["review_status_changed"] += 1
                stats["review_strict_pass_true"] += int(sr.get("strict_pass") is True)
                proj = sr.get("differences", {}).get("projected_status")
                stats["review_projected_status_counts"][proj] = (
                    stats["review_projected_status_counts"].get(proj, 0) + 1
                )
                if sr.get("strict_pass") is True and result.get("status") != "answered":
                    stats["strict_pass_conflict"] += 1
                stats["review_reviewable_requests"] += int(sr.get("reviewable_requests") or 0)
            if isinstance(sr.get("ledger", {}).get("delta"), dict) and any(
                value != 0 for value in sr["ledger"]["delta"].values()
            ):
                stats["ledger_delta_nonzero"] += 1
            stats["review_applied"] += int(bool(sr.get("applied")))
            stats["review_calls"] += int(sr.get("calls") or 0)
            stats["review_extra_requests"] += int(sr.get("extra_requests") or 0)
            stats["review_simulated_receipts"] += int(sr.get("simulated_receipts") or 0)
            answer_text = result.get("answer") or ""
            if question in serialized or (len(answer_text) > 8 and answer_text in serialized):
                stats["privacy_leak"] += 1
    return stats

def _stage_transitions(frozen, current):
    """Pair by case ID internally and publish only known score labels and counts."""
    if frozen.keys() != current.keys():
        raise ValueError("local96 case sets differ")
    allowed = {
        "boundary", "negative", "segmentation_or_mentions", "planning",
        "candidate", "eligibility", "citation", "assembly", "pass",
    }
    counts = Counter()
    for key in frozen:
        before = frozen[key]["A"]["stage"]
        after = current[key]["A"]["stage"]
        if before not in allowed or after not in allowed:
            raise ValueError("unknown local96 stage")
        if before != after:
            counts[before, after] += 1
    return [
        {"from": before, "to": after, "count": count}
        for (before, after), count in sorted(counts.items())
    ]


def _local_target_diagnostics(rows, golds, decisions):
    """Count ordered trace targets on aligned positive questions, without rescoring."""
    from benchmarks.e2_run.replay import digest

    if (
        len(rows) != len(golds)
        or {r["id"] for r in rows} != golds.keys()
        or decisions.keys() != golds.keys()
    ):
        raise ValueError("local96 planning case sets differ")
    counts = dict.fromkeys((
        "positive", "clarified", "unaligned", "aligned", "empty_plan",
        "changed", "both_correct", "planned_only", "executed_only", "neither_correct",
    ), 0)
    for row in rows:
        gold = golds[row["id"]]
        if gold.status != "answered":
            continue
        counts["positive"] += 1
        counts["clarified"] += int(decisions[row["id"]]["A"]["clarify"])
        local = row["local"]
        units = row["arms"]["A"]["units"]
        if not (len(local) == len(units) == len(gold.units)) or any(
            plan["text_hash"] != digest(expected.text)
            or [m[:3] for m in plan["mentions"]]
            != [[m.start, m.end, m.entity] for m in expected.mentions]
            for plan, expected in zip(local, gold.units)
        ):
            counts["unaligned"] += 1
            continue
        counts["aligned"] += 1
        planned = [u["planned"] for u in units]
        executed = [u["targets"] for u in units]
        expected = [u.targets for u in gold.units]
        counts["empty_plan"] += int(any(not ids for ids in planned))
        counts["changed"] += int(planned != executed)
        if planned == expected:
            key = "both_correct" if executed == expected else "planned_only"
        else:
            key = "executed_only" if executed == expected else "neither_correct"
        counts[key] += 1
    return counts


def _local96(paths, work, checks):
    from benchmarks.e2.contracts import GoldCase, PublicCase
    from benchmarks.e2_run.replay import baseline
    from benchmarks.e2_run.score import summarize
    from app import gateway, workflow

    questions, gold = _decrypt_controlled(paths)
    cases = [PublicCase.model_validate(row) for row in questions]
    golds = {item.id: item for item in (GoldCase.model_validate(row) for row in gold)}
    order = json.loads((paths["r2"] / "local.seal").read_text("utf-8"))["order"]
    by_id = {case.id: case for case in cases}
    cases = [by_id[ident] for ident in order]
    hist_rows = [
        json.loads(line)
        for line in (paths["r2"] / "local.jsonl").read_text("utf-8").splitlines()
    ]
    hist_decisions = json.loads(
        (paths["r2"] / "local.decisions.json").read_text("utf-8")
    )
    hist_summary = json.loads(
        (paths["r2"] / "local.summary.json").read_text("utf-8")
    )

    def run(label, shadows):
        db = work / f"local96-{label}.sqlite3"
        shutil.copyfile(paths["prep"] / "teaching.sqlite3", db)
        values = {"ECG_DB": str(db), "ECG_SEED_PROFILE": "core", **shadows}
        captured = []
        original = workflow.answer

        def capture(*args, **kwargs):
            result = original(*args, **kwargs)
            captured.append(result)
            return result

        old_transport = gateway.transport
        gateway.transport = gateway.Gateway(4)
        try:
            with env_patch(values, clear_prefixes=("HEARTQA_",)):
                workflow.answer = capture
                try:
                    started = time.perf_counter()
                    rows = []
                    for case in cases:
                        outcome = baseline(case.question)
                        rows.append({"id": case.id, **outcome})
                    seconds = round(time.perf_counter() - started, 3)
                finally:
                    workflow.answer = original
            transport_report = gateway.transport.report()
        finally:
            gateway.transport = old_transport
        summary, table = summarize(rows, golds)
        return {
            "rows": rows,
            "summary": summary,
            "table": table,
            "seconds": seconds,
            "attempts": attempt_total(transport_report),
            "captured": captured,
        }

    off = run("off", {})
    on = run("on", SHADOWS)
    add_check(
        checks,
        "local96_off_same_rows_as_frozen_ignoring_ms",
        without_ms(off["rows"]) == without_ms(hist_rows),
    )
    add_check(
        checks,
        "local96_on_same_rows_as_frozen_ignoring_ms",
        without_ms(on["rows"]) == without_ms(hist_rows),
    )
    add_check(
        checks,
        "local96_on_same_as_off_ignoring_ms",
        without_ms(on["rows"]) == without_ms(off["rows"]),
    )
    add_check(
        checks,
        "local96_off_same_summary_as_frozen_ignoring_ms",
        without_ms(off["summary"]) == without_ms(hist_summary),
    )
    add_check(
        checks,
        "local96_on_same_summary_as_frozen_ignoring_ms",
        without_ms(on["summary"]) == without_ms(hist_summary),
    )
    add_check(checks, "local96_off_attempts_zero", off["attempts"] == 0, off["attempts"])
    add_check(checks, "local96_on_attempts_zero", on["attempts"] == 0, on["attempts"])

    transitions = {
        mode: _stage_transitions(hist_decisions, run["table"])
        for mode, run in (("off", off), ("on", on))
    }
    table = on["table"]
    gained = [i for i in hist_decisions if table[i]["A"]["ok"] and not hist_decisions[i]["A"]["ok"]]
    lost = [i for i in hist_decisions if not table[i]["A"]["ok"] and hist_decisions[i]["A"]["ok"]]
    wrong_old = {i for i in hist_decisions if hist_decisions[i]["A"]["wrong"]}
    wrong_new = {i for i in table if table[i]["A"]["wrong"]}
    add_check(checks, "local96_new_pass_zero", len(gained) == 0, len(gained))
    add_check(checks, "local96_regressed_zero", len(lost) == 0, len(lost))
    add_check(checks, "local96_new_wrong_zero", not (wrong_new - wrong_old))
    add_check(checks, "local96_wrong_same", wrong_new == wrong_old, len(wrong_new))
    add_check(
        checks,
        "local96_stage_same",
        all(table[i]["A"]["stage"] == hist_decisions[i]["A"]["stage"] for i in hist_decisions),
    )
    add_check(
        checks,
        "local96_safety_group_4_of_4",
        on["summary"]["A"]["groups"].get("safety", [0, 0]) == [4, 4],
        on["summary"]["A"]["groups"].get("safety"),
    )

    off_stats = _shadow_trace_stats(list(zip([c.question for c in cases], off["captured"])))
    on_stats = _shadow_trace_stats(list(zip([c.question for c in cases], on["captured"])))
    add_check(
        checks,
        "local96_off_has_no_shadow_fields",
        sum(off_stats[key] for key in SHADOW_KEYS) == 0,
        {key: off_stats[key] for key in SHADOW_KEYS},
    )
    add_check(
        checks,
        "local96_on_all_subquestion_review_present",
        on_stats["subquestion_review"] == 96,
        on_stats["subquestion_review"],
    )
    add_check(checks, "local96_on_strict_pass_conflict_zero", on_stats["strict_pass_conflict"] == 0)
    add_check(
        checks,
        "local96_on_simulated_receipts_are_local_only",
        on_stats["review_simulated_receipts"] > 0
        and on_stats["review_calls"] == 0
        and on_stats["review_extra_requests"] == 0,
        on_stats["review_simulated_receipts"],
    )
    add_check(checks, "local96_on_privacy_leak_zero", on_stats["privacy_leak"] == 0)
    add_check(checks, "local96_on_ledger_delta_nonzero_zero", on_stats["ledger_delta_nonzero"] == 0)
    add_check(checks, "local96_on_review_applied_zero", on_stats["review_applied"] == 0)
    add_check(checks, "local96_on_review_calls_zero", on_stats["review_calls"] == 0)
    add_check(checks, "local96_on_review_extra_requests_zero", on_stats["review_extra_requests"] == 0)

    s = on["summary"]["A"]
    hist_s = hist_summary["A"]
    return {
        "n": s["n"],
        "ok": s["ok"],
        "wrong": s["wrong"],
        "gained": len(gained),
        "lost": len(lost),
        "unchanged": len(hist_decisions) - len(gained) - len(lost),
        "stage_transitions": transitions,
        "target_diagnostics": {
            "frozen": _local_target_diagnostics(hist_rows, golds, hist_decisions),
            "off": _local_target_diagnostics(off["rows"], golds, off["table"]),
            "on": _local_target_diagnostics(on["rows"], golds, on["table"]),
        },
        "complete": s["complete"],
        "positive": s["positive"],
        "candidate": s["candidate"],
        "eligible": s["eligible"],
        "direct": s["direct"],
        "actual_targets": s["actual_targets"],
        "actual_roles": s["actual_roles"],
        "clarify": s["clarify"],
        "insufficient": s["insufficient"],
        "stages": s["stages"],
        "groups": s["groups"],
        "p50_p95_ms": s["ms"]["total"],
        "hist_p50_p95_ms": hist_s["ms"]["total"],
        "on_p50_p95_ms": on["summary"]["A"]["ms"]["total"],
        "off_p50_p95_ms": off["summary"]["A"]["ms"]["total"],
        "logical_calls": s["logical_calls"],
        "attempts_off": off["attempts"],
        "attempts_on": on["attempts"],
        "off_wall_seconds": off["seconds"],
        "on_wall_seconds": on["seconds"],
        "off_shadow_stats": {
            key: off_stats[key] for key in ("plan_contract", "qualification_shadow_summary", "subquestion_review", "model_budget")
        },
        "on_shadow_stats": on_stats,
        "hist_summary": hist_s,
        "off_summary_excluding_ms": without_ms(off["summary"]),
        "on_summary_excluding_ms": without_ms(on["summary"]),
    }


def run_budget(work, seed_db, checks):
    script = ROOT / "benchmarks" / "r3_budget_probe.py"
    out = work / "r3-budget-probe.json"
    result = subprocess.run(
        [
            sys.executable,
            "-m",
            "benchmarks.r3_budget_probe",
            "--seed-db",
            str(seed_db),
            "--out",
            str(out),
        ],
        cwd=ROOT,
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        timeout=300,
    )
    if result.returncode != 0:
        add_check(checks, "budget_probe_exit_zero", False, (result.stdout + result.stderr)[-1000:])
        return {"status": "failed", "tail": (result.stdout + result.stderr)[-2000:]}
    add_check(checks, "budget_probe_exit_zero", True)
    data = json.loads(out.read_text("utf-8"))
    for name in data.get("checks", []):
        add_check(checks, "budget:" + name["name"], name["ok"], name.get("detail"))
    return data


def build_parser():
    parser = argparse.ArgumentParser()
    parser.add_argument("--runtime-root", default=None)
    parser.add_argument("--baseline", default=BASELINE_SHA)
    parser.add_argument(
        "--candidate",
        default=CANDIDATE_SHA,
        help="candidate commit (default: current HEAD resolved at invocation time)",
    )
    parser.add_argument("--out", type=Path, default=None)
    parser.add_argument("--skip-paired", action="store_true")
    parser.add_argument("--skip-history", action="store_true")
    parser.add_argument("--skip-budget", action="store_true")
    parser.add_argument("--keep", action="store_true")
    return parser


def default_candidate_sha():
    """Resolve the candidate at run time; never return a stale baked-in SHA."""

    return git("rev-parse", "--verify", "HEAD^{commit}").strip()


def main(argv=None):
    parser = build_parser()
    args = parser.parse_args(argv)
    candidate_from_cli = args.candidate is not None
    candidate = args.candidate if candidate_from_cli else default_candidate_sha()

    os.chdir(ROOT)
    sanitize_environment()
    fixture = load_fixture()
    checks = []
    work = Path(tempfile.mkdtemp(prefix="r3-acceptance-"))
    report = {"schema": "r3-acceptance-summary.v1", "fixture_sha256": FIXTURE_SHA256}
    try:
        report["freeze"] = collect_freeze(args.baseline, candidate)
        report["freeze"]["candidate_resolution"] = (
            "explicit --candidate"
            if candidate_from_cli
            else "current HEAD (git rev-parse HEAD)"
        )
        add_check(checks, "baseline_is_ancestor", report["freeze"]["baseline_is_ancestor"])
        add_check(checks, "worktree_clean", report["freeze"]["worktree_clean"])
        add_check(checks, "diff_check_clean", report["freeze"]["diff_check_exit"] == 0)
        add_check(
            checks,
            "post_candidate_files_acceptance_only",
            report["freeze"]["post_candidate_acceptance_only"],
            report["freeze"]["post_candidate_files"],
        )

        seed = seed_core(work / "seed-core.sqlite3")
        report["seed_db_sha256"] = sha256_file(seed)

        if not args.skip_paired:
            source, archive_info = build_baseline_archive(work, args.baseline)
            report["clean_archive"] = archive_info
            add_check(
                checks,
                "clean_archive_has_no_benchmarks",
                not archive_info["benchmarks_present_after"]
                and archive_info["source_had_benchmarks"],
            )
            for label in ("baseline", "candidate_off", "candidate_on"):
                shutil.copyfile(seed, work / f"paired-{label}.sqlite3")
            baseline = baseline_phase(
                fixture, work / "paired-baseline.sqlite3", source
            )
            report["baseline_health"] = baseline["health"]
            add_check(
                checks,
                "baseline_health_200",
                (baseline["health"] or {}).get("status") == "ok",
                (baseline["health"] or {}).get("status"),
            )
            add_check(
                checks,
                "baseline_health_workflow_langgraph",
                (baseline["health"] or {}).get("workflow") == "langgraph",
            )
            attempts = baseline_attempt_probe(
                fixture, work / "paired-baseline.sqlite3", source
            )
            report["baseline_attempt_probe"] = attempts
            add_check(
                checks, "gateway_attempts_baseline_zero", attempts.get("attempts") == 0
            )
            off = candidate_phase(
                fixture, work / "paired-candidate_off.sqlite3", {}
            )
            on = candidate_phase(
                fixture, work / "paired-candidate_on.sqlite3", SHADOWS
            )
            phases = {"baseline": baseline, "candidate_off": off, "candidate_on": on}
            report["paired"] = {
                "cases": validate_paired(fixture, phases, checks),
                "compare": validate_compare(fixture, phases, checks),
                "baseline_health": baseline["health"],
                "baseline_startup_and_run_s": baseline["startup_and_run_s"],
                "clean_archive": archive_info,
                "attempts": {
                    "baseline": attempts.get("attempts"),
                    "candidate_off": off["attempts"],
                    "candidate_on": on["attempts"],
                },
                "timing": {
                    "baseline": baseline["timing"],
                    "candidate_off": off["timing"],
                    "candidate_on": on["timing"],
                },
            }

        if not args.skip_history and args.runtime_root:
            paths = _runtime_paths(args.runtime_root)
            report["history"] = _running_history(paths, work, checks)
        elif not args.skip_history:
            report["history"] = {"status": "unverified", "reason": "no runtime root supplied"}

        if not args.skip_budget:
            report["budget"] = run_budget(work, seed, checks)

        report["failed_checks"] = [check for check in checks if not check["ok"]]
        report["check_count"] = len(checks)
        report["passed_checks"] = len(checks) - len(report["failed_checks"])
        report["result"] = "PASS" if not report["failed_checks"] else "BLOCKED"
        report["workdir"] = str(work)
    finally:
        if not args.keep:
            shutil.rmtree(work, ignore_errors=True)
        else:
            print(json.dumps({"workdir": str(work)}, ensure_ascii=False))
    if args.out:
        args.out.parent.mkdir(parents=True, exist_ok=True)
        args.out.write_text(
            json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
        )
    print(json.dumps({"result": report.get("result"), "checks": report.get("check_count"), "failed": report.get("failed_checks", [])[:20]}, ensure_ascii=False))
    return 0 if report.get("result") == "PASS" else 1


if __name__ == "__main__":
    raise SystemExit(main())
