"""Clean Windows environment reproduction and seven-module offline acceptance tool.

Designed for Issue #42 graduation delivery verification:
- Uses Python standard library only so it can bootstrap clean installs.
- Strips secrets, personal config, and cloud/graph overrides before running checks.
- Separates real offline execution results from skipped/unverified optional backends.
- Never uses real production accounts, private medical data, or paid models.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import platform
import re
import secrets
import shlex
import shutil
import socket
import sqlite3
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

SENSITIVE_NAME_RE = re.compile(
    r"(KEY|TOKEN|SECRET|PASSWORD|^ECG_|^HEARTQA_|^NEO4J_|^LANGFUSE_|"
    r"^WEMM_|^JEV_|^LINGSHU_|^QWEN_|^TYPESAFE_|^OLLAMA_|^PYTHONPATH$)",
    re.IGNORECASE,
)

FORBIDDEN_DELIVERY_FILES = (
    "config.local.ps1",
    ".env",
    "debug.log",
)

# Hygiene gates are intentionally broader than the obvious root-level names: a
# delivery export must not smuggle local config backups, .env variants, private
# keys, gold-label variants, or credentials written into documentation.
FORBIDDEN_NAME_RE = re.compile(
    r"(?:\.env(?:\..*)?|config\.local(?:\..*)?|debug\.log(?:\..*)?|\.npmrc|\.pypirc|\.netrc|\.envrc)$",
    re.IGNORECASE,
)
PRIVATE_KEY_SUFFIXES = {".pem", ".key", ".p12", ".pfx", ".jks"}
SQLITE_FILE_RE = re.compile(r"\.(?:sqlite\d*|db)(?:-(?:wal|shm|journal))?$", re.IGNORECASE)
GOLD_FILE_RE = re.compile(r"(?:^|[-_.])gold(?:[-_.]|$)", re.IGNORECASE)
GOLD_LABEL_SUFFIXES = {".json", ".jsonl", ".csv", ".tsv", ".parquet", ".xlsx", ".xls", ".enc", ".key"}
TEXT_SCAN_SUFFIXES = {
    ".py", ".json", ".jsonl", ".txt", ".yaml", ".yml", ".ps1", ".psm1",
    ".env", ".toml", ".ini", ".cfg", ".conf", ".js", ".mjs", ".cjs", ".ts",
    ".md", ".markdown", ".rst", ".html", ".htm", ".css", ".sql", ".bat",
    ".cmd", ".sh", ".xml", ".properties", ".ipynb", ".csv", ".tsv",
}
MAX_TEXT_SCAN_BYTES = 5 * 1024 * 1024
PRIVATE_KEY_RE = re.compile(rb"-----BEGIN (?:[A-Z0-9 ]+ )?PRIVATE KEY-----")
PROVIDER_TOKEN_RE = re.compile(
    rb"(?<![A-Za-z0-9_-])(?:"
    rb"sk-(?:proj-|ant-)?[A-Za-z0-9_-]{16,}"
    rb"|gh[pousr]_[A-Za-z0-9]{20,}"
    rb"|github_pat_[A-Za-z0-9_]{20,}"
    rb"|AKIA[0-9A-Z]{16}"
    rb"|xox[baprs]-[A-Za-z0-9-]{10,}"
    rb"|AIza[0-9A-Za-z_-]{30,}"
    rb"|glpat-[A-Za-z0-9_-]{16,}"
    rb"|hf_[A-Za-z0-9]{20,}"
    rb")"
)
SECRET_ASSIGNMENT_RE = re.compile(
    rb"(?i)\b(?:api[_-]?key|access[_-]?token|auth[_-]?token|refresh[_-]?token|"
    rb"client[_-]?secret|secret[_-]?key|password|passwd|pwd|token|secret)\b"
    rb"[\"']?\s*(?::|=|=>)\s*[\"']?([^\s\"'<>` ,;]{8,})"
)
SECRET_LITERAL_RE = re.compile(rb"^[A-Za-z0-9_+/=-]{10,}$")
SECRET_PLACEHOLDER_RE = re.compile(
    rb"(?i)example|sample|placeholder|changeme|change-me|dummy|mock|fake|loopback|"
    rb"redacted|password|passphrase|test|secret|credential|token"
)
# Test modules still undergo the normal provider-token/private-key scan and the
# credential-assignment scan. The only exemption is an explicit "must-not-leak"
# style sentinel used by tests that assert a value is never echoed or logged;
# such a value is not a credential and cannot be a real secret.
TEST_MODULE_RE = re.compile(r"^tests/(?:.*/)?(?:test_[^/]*\.py|[^/]*_test\.py|conftest\.py)$")
TEST_SENTINEL_RE = re.compile(rb"(?i)(?:must|should)[-_ ]not[-_ ]leak|do[-_ ]not[-_ ]log")

CORE_DOC_TARGETS = (
    "README.md",
    "START_HERE.md",
    "CONTRIBUTING.md",
    "benchmarks/README.md",
    "benchmarks/results/seven-modules/report.md",
    "tests/browser/README.md",
)

EXTERNAL_ASSET_PATTERNS = (
    re.compile(r"<script[^>]+src\s*=\s*['\"]?(https?://[^'\"\s>]+)", re.IGNORECASE),
    re.compile(r"<link[^>]+href\s*=\s*['\"]?(https?://[^'\"\s>]+)", re.IGNORECASE),
    re.compile(r"@import\s+(?:url\()?['\"]?(https?://[^'\"\)\s;]+)", re.IGNORECASE),
    re.compile(r"url\(\s*['\"]?(https?://[^'\"\)\s]+)", re.IGNORECASE),
)

MD_LINK_RE = re.compile(r"\[[^\]]*\]\(([^)]+)\)")


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def sanitized_env(extra: dict[str, str] | None = None, base: dict[str, str] | None = None) -> dict[str, str]:
    """Return a clean environment stripped of credentials, cloud keys, and dev overrides."""
    source = os.environ if base is None else base
    cleaned = {k: v for k, v in source.items() if not SENSITIVE_NAME_RE.search(k)}
    cleaned["PYTHONUTF8"] = "1"
    cleaned["PYTHONIOENCODING"] = "utf-8"
    cleaned["PYTHONDONTWRITEBYTECODE"] = "1"
    if extra:
        cleaned.update(extra)
    return cleaned


def scan_browser_cdn(root: Path) -> dict[str, Any]:
    """Check app/web assets and Swagger setup for remote CDN runtime dependencies."""
    web_dir = root / "app" / "web"
    cdn_hits: list[dict[str, str]] = []
    scanned_files: list[str] = []
    if web_dir.exists():
        for path in sorted(web_dir.rglob("*")):
            if not path.is_file() or path.suffix.lower() not in {".html", ".htm", ".js", ".css"}:
                continue
            rel = path.relative_to(root).as_posix()
            scanned_files.append(rel)
            text = path.read_text(encoding="utf-8", errors="ignore")
            for pattern in EXTERNAL_ASSET_PATTERNS:
                for match in pattern.finditer(text):
                    url = match.group(1)
                    if url.startswith(("http://127.0.0.1", "http://localhost")):
                        continue
                    cdn_hits.append({"file": rel, "url": url})

    swagger_local = False
    system_py = root / "app" / "api" / "system.py"
    if system_py.exists():
        sys_text = system_py.read_text(encoding="utf-8", errors="ignore")
        swagger_local = (
            "/assets/swagger/swagger-ui-bundle.js" in sys_text
            and "/assets/swagger/swagger-ui.css" in sys_text
            and "validatorUrl" in sys_text
        )

    return {
        "passed": len(cdn_hits) == 0 and swagger_local,
        "scanned_files": scanned_files,
        "remote_cdn_assets": cdn_hits,
        "swagger_local_bundle": swagger_local,
    }


def scan_doc_links(root: Path) -> dict[str, Any]:
    """Scan markdown relative links across core documentation and docs/*.md."""
    targets: list[Path] = []
    for rel in CORE_DOC_TARGETS:
        p = root / rel
        if p.exists():
            targets.append(p)
    docs_dir = root / "docs"
    if docs_dir.exists():
        for p in sorted(docs_dir.glob("*.md")):
            if p not in targets:
                targets.append(p)

    broken: list[dict[str, str]] = []
    checked_links = 0
    for doc in targets:
        text = doc.read_text(encoding="utf-8", errors="ignore")
        rel_doc = doc.relative_to(root).as_posix()
        for match in MD_LINK_RE.finditer(text):
            raw = match.group(1).strip()
            target = raw.split("#", 1)[0].split("?", 1)[0].strip()
            if not target or target.startswith(("http://", "https://", "mailto:", "file://")):
                continue
            checked_links += 1
            resolved = (doc.parent / target).resolve()
            if not resolved.exists():
                broken.append({"doc": rel_doc, "target": raw})

    return {
        "checked_docs": len(targets),
        "checked_relative_links": checked_links,
        "broken_count": len(broken),
        "broken_links": broken,
    }


def check_powershell_compatibility(root: Path) -> dict[str, Any]:
    """Detect PowerShell 7-only constructs and launcher assumptions in repo scripts/docs.

    The repository is expected to keep these findings at zero so Windows
    PowerShell 5.1 users can follow the documented commands verbatim.
    """
    findings: list[dict[str, str]] = []
    candidates = [
        ("start.ps1", "runtime_script"),
        ("config.example.ps1", "config_template"),
        ("run.bat", "batch_launcher"),
        ("docs/R2-BASELINE.md", "doc_snippet"),
        ("README.md", "doc_snippet"),
        ("START_HERE.md", "doc_snippet"),
    ]
    for rel, category in candidates:
        p = root / rel
        if not p.exists():
            continue
        text = p.read_text(encoding="utf-8", errors="ignore")
        if "-MaskInput" in text:
            findings.append(
                {
                    "file": rel,
                    "category": category,
                    "issue": "Read-Host -MaskInput requires PowerShell 7+ (unsupported in Windows PowerShell 5.1)",
                }
            )
        if "$PSNativeCommandUseErrorActionPreference" in text:
            findings.append(
                {
                    "file": rel,
                    "category": category,
                    "issue": "$PSNativeCommandUseErrorActionPreference requires PowerShell 7.3+",
                }
            )
        if "py -3.12" in text:
            findings.append(
                {
                    "file": rel,
                    "category": category,
                    "issue": "Assumes Windows py launcher with registered 3.12; fails if only python.exe is on PATH",
                }
            )
    return {"passed": not findings, "findings": findings}


def check_delivery_hygiene(root: Path) -> dict[str, Any]:
    """Check delivery export hazards (local config, databases, gold labels, secrets).

    Besides forbidden file names, text files (including Markdown documentation)
    are scanned for private-key blocks, provider tokens and literal credential
    assignments. Test modules are scanned too; only explicit non-secret sentinel
    literals (for example ``must-not-leak``) are exempt from the assignment rule.
    The scan is a conservative delivery gate, not a replacement for a history
    secret scan or manual privacy review.
    """
    present_forbidden: list[str] = []
    reasons: dict[str, list[str]] = {}
    scanned_text_files = 0

    def flag(rel: str, reason: str) -> None:
        if rel not in reasons:
            reasons[rel] = []
            present_forbidden.append(rel)
        if reason not in reasons[rel]:
            reasons[rel].append(reason)

    for base, directories, files in os.walk(root):
        for name in directories[:]:
            path = Path(base) / name
            rel = path.relative_to(root).as_posix()
            if path.is_symlink():
                directories.remove(name)
                flag(rel, "symlink_directory")
            elif name in {".git", "__pycache__", "node_modules", ".pytest_cache"}:
                directories.remove(name)
            elif name.lower() in {"private", "sealed", ".venv", "venv", "runtime"}:
                directories.remove(name)
                flag(rel, f"forbidden_directory:{name}")
        for name in files:
            path = Path(base) / name
            rel = path.relative_to(root).as_posix()
            lower = name.lower()
            if path.is_symlink():
                flag(rel, "symlink_file")
            if lower in FORBIDDEN_DELIVERY_FILES or FORBIDDEN_NAME_RE.match(lower):
                flag(rel, "forbidden_local_file")
            if SQLITE_FILE_RE.search(lower):
                flag(rel, "sqlite_or_database_file")
            if path.suffix.lower() in GOLD_LABEL_SUFFIXES and GOLD_FILE_RE.search(path.stem):
                flag(rel, "gold_label_file")
            if path.suffix.lower() in PRIVATE_KEY_SUFFIXES:
                flag(rel, "private_key_or_certificate_file")
            if path.is_symlink():
                continue
            if path.suffix.lower() not in TEXT_SCAN_SUFFIXES and not lower.startswith(".env"):
                continue
            try:
                if path.stat().st_size > MAX_TEXT_SCAN_BYTES:
                    continue
                data = path.read_bytes()
            except OSError:
                continue
            scanned_text_files += 1
            is_test_module = bool(TEST_MODULE_RE.match(rel))
            if PRIVATE_KEY_RE.search(data):
                flag(rel, "private_key_block")
            if PROVIDER_TOKEN_RE.search(data):
                flag(rel, "provider_token")
            for line in data.splitlines():
                match = SECRET_ASSIGNMENT_RE.search(line)
                if not match:
                    continue
                value = match.group(1)
                if SECRET_LITERAL_RE.match(value) and not SECRET_PLACEHOLDER_RE.search(value):
                    if is_test_module and TEST_SENTINEL_RE.search(value):
                        continue
                    flag(rel, "credential_assignment")
                    break
    present_forbidden.sort()
    runtime_present = (root / "runtime").exists()
    venv_present = (root / ".venv").exists()
    return {
        "passed": not present_forbidden and not runtime_present and not venv_present,
        "forbidden_files_present": present_forbidden,
        "forbidden_reasons": {rel: reasons[rel] for rel in present_forbidden},
        "runtime_dir_present": runtime_present,
        "venv_dir_present": venv_present,
        "scanned_text_files": scanned_text_files,
    }


def _ecg_eval_summary(root: Path, eval_path: Path) -> dict[str, Any] | None:
    """Recompute all macro metrics from per-class test values on the same denominator."""
    if not eval_path.exists():
        return None
    data = json.loads(eval_path.read_text(encoding="utf-8"))
    macro = data.get("macro") or {}
    per_cls = data.get("test") or {}
    recomputed: dict[str, float | None] = {}
    matches: dict[str, bool] = {}
    for metric in ("average_precision", "auroc", "f1"):
        values = [v.get(metric) for v in per_cls.values() if isinstance(v, dict)]
        if values and len(values) == len(per_cls) and all(isinstance(v, (int, float)) for v in values):
            mean = sum(values) / len(values)
            recomputed[metric] = mean
            expected = macro.get(metric)
            matches[metric] = isinstance(expected, (int, float)) and abs(mean - expected) < 1e-9
        else:
            recomputed[metric] = None
            matches[metric] = False
    return {
        "path": eval_path.relative_to(root).as_posix(),
        "sha256": sha256_file(eval_path),
        "macro_ap": round(macro["average_precision"], 3) if isinstance(macro.get("average_precision"), (int, float)) else None,
        "macro_auroc": round(macro["auroc"], 3) if isinstance(macro.get("auroc"), (int, float)) else None,
        "macro_f1": round(macro["f1"], 3) if isinstance(macro.get("f1"), (int, float)) else None,
        "recomputed_macro_ap": round(recomputed["average_precision"], 6) if recomputed["average_precision"] is not None else None,
        "recomputed_macro_auroc": round(recomputed["auroc"], 6) if recomputed["auroc"] is not None else None,
        "recomputed_macro_f1": round(recomputed["f1"], 6) if recomputed["f1"] is not None else None,
        "recomputed_macro_ap_matches": matches["average_precision"],
        "recomputed_macro_auroc_matches": matches["auroc"],
        "recomputed_macro_f1_matches": matches["f1"],
        "recomputed_macro_metrics_match": all(matches.values()),
    }


def verify_committed_metrics(root: Path) -> dict[str, Any]:
    """Recompute key thesis & benchmark numbers from committed JSON artifacts."""
    checks: dict[str, Any] = {}

    for key, rel in (
        ("ecg_cnn_eval", "artifacts/ecg/evaluation.json"),
        ("ecg_resnet_eval", "artifacts/ecg-resnet/evaluation.json"),
    ):
        summary = _ecg_eval_summary(root, root / rel)
        if summary is not None:
            checks[key] = summary

    scale_json = root / "benchmarks" / "results" / "acceptance" / "scale.json"
    if scale_json.exists():
        data = json.loads(scale_json.read_text(encoding="utf-8"))
        checks["acceptance_scale"] = {
            "path": scale_json.relative_to(root).as_posix(),
            "sha256": sha256_file(scale_json),
            "summary": data,
        }

    ablation_json = root / "benchmarks" / "results" / "architecture-ablation-public-20261218" / "ablation-report.json"
    if ablation_json.exists():
        data = json.loads(ablation_json.read_text(encoding="utf-8"))
        checks["public_ablation_round9"] = {
            "path": ablation_json.relative_to(root).as_posix(),
            "sha256": sha256_file(ablation_json),
            "evidence_class": data.get("evidence_class"),
            "report_digest": data.get("report_digest"),
            "arms_strict_ok": {
                arm: f"{info.get('ok')}/{info.get('n')}"
                for arm, info in (data.get("arms") or {}).items()
            },
        }

    acc_cases = root / "benchmarks" / "acceptance.json"
    if acc_cases.exists():
        cases = json.loads(acc_cases.read_text(encoding="utf-8"))
        checks["acceptance_14_cases"] = {
            "path": acc_cases.relative_to(root).as_posix(),
            "sha256": sha256_file(acc_cases),
            "count": len(cases) if isinstance(cases, list) else len(cases.get("cases", [])),
        }

    return checks


def run_static_audit(root: Path) -> dict[str, Any]:
    return {
        "checked_at_utc": datetime.now(timezone.utc).isoformat(),
        "platform": platform.platform(),
        "python": platform.python_version(),
        "browser_cdn": scan_browser_cdn(root),
        "doc_links": scan_doc_links(root),
        "powershell_compatibility": check_powershell_compatibility(root),
        "delivery_hygiene": check_delivery_hygiene(root),
        "committed_metrics": verify_committed_metrics(root),
    }


# The standalone service export must keep every path documented as runtime-required
# in DELIVERY-ACCEPTANCE-42.md (A. 运行必需材料), not only the original app/data subset.
RUNTIME_EXPORT_PATHS = (
    "app",
    "data",
    "artifacts",
    "requirements.txt",
    "start.ps1",
    "run.bat",
    "init_db.py",
    "manage.py",
    "config.example.ps1",
    "README.md",
    "START_HERE.md",
)


def _validated_export_destination(repo: Path, dest: Path) -> tuple[Path, Path]:
    """Resolve export paths and refuse destinations whose cleanup would be unsafe."""
    repo_root = repo.resolve()
    target = dest.resolve()
    if target == repo_root or target in repo_root.parents:
        raise ValueError(f"Refusing to export into {target}: destination contains the source repository")
    if target.parent == target:
        raise ValueError("Refusing to export to a filesystem root")
    if target == Path.home().resolve():
        raise ValueError("Refusing to export to the user's home directory")
    return repo_root, target


def export_clean_checkout(repo: Path, commit: str, dest: Path, without_benchmarks: bool = False) -> dict[str, Any]:
    """Export a clean directory from a fixed commit via git archive.

    A pre-existing destination is replaced from a staging directory, so stale
    .venv/runtime/old files from an earlier export cannot survive a clean export.
    """
    repo_root, target = _validated_export_destination(repo, dest)
    target.parent.mkdir(parents=True, exist_ok=True)
    archive_path = target.parent / f".{target.name}.{uuid.uuid4().hex}.tar"
    staging = target.parent / f".{target.name}.staging-{uuid.uuid4().hex}"
    cmd = ["git", "-C", str(repo_root), "archive", "--format=tar", "-o", str(archive_path), commit]
    if without_benchmarks:
        cmd.extend(RUNTIME_EXPORT_PATHS)
    try:
        staging.mkdir()
        subprocess.run(cmd, check=True)
        subprocess.run(["tar", "-xf", str(archive_path), "-C", str(staging)], check=True)
        resolved_sha = subprocess.check_output(
            ["git", "-C", str(repo_root), "rev-parse", commit], text=True
        ).strip()
        if target.is_symlink() or target.is_file():
            target.unlink()
        elif target.exists():
            shutil.rmtree(target)
        staging.replace(target)
    finally:
        archive_path.unlink(missing_ok=True)
        if staging.exists():
            shutil.rmtree(staging, ignore_errors=True)
    return {
        "commit": resolved_sha,
        "without_benchmarks": without_benchmarks,
        "exported_paths": list(RUNTIME_EXPORT_PATHS) if without_benchmarks else None,
        "file_count": sum(1 for path in target.rglob("*") if path.is_file()),
        "hygiene": check_delivery_hygiene(target),
    }


def _http_request(
    base_url: str,
    method: str,
    path: str,
    *,
    json_body: Any | None = None,
    headers: dict[str, str] | None = None,
    raw_body: bytes | None = None,
    timeout: float = 30.0,
) -> tuple[int, dict[str, str], bytes]:
    url = base_url.rstrip("/") + path
    req_headers = dict(headers or {})
    data = raw_body
    if json_body is not None:
        data = json.dumps(json_body, ensure_ascii=False).encode("utf-8")
        req_headers.setdefault("Content-Type", "application/json; charset=utf-8")
    req = urllib.request.Request(url, data=data, headers=req_headers, method=method)
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
    try:
        with opener.open(req, timeout=timeout) as resp:
            return resp.status, dict(resp.headers.items()), resp.read()
    except urllib.error.HTTPError as exc:
        return exc.code, dict(exc.headers.items()), exc.read()


def _multipart_file(field: str, filename: str, content_type: str, payload: bytes) -> tuple[str, bytes]:
    boundary = f"----HeartQAAcceptance{uuid.uuid4().hex}"
    body = (
        f"--{boundary}\r\n"
        f'Content-Disposition: form-data; name="{field}"; filename="{filename}"\r\n'
        f"Content-Type: {content_type}\r\n\r\n"
    ).encode("utf-8") + payload + f"\r\n--{boundary}--\r\n".encode("utf-8")
    return f"multipart/form-data; boundary={boundary}", body


def _pick_free_port() -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return int(s.getsockname()[1])


def _wait_health(base_url: str, timeout_s: float = 60.0) -> dict[str, Any]:
    deadline = time.monotonic() + timeout_s
    last_err = ""
    while time.monotonic() < deadline:
        try:
            code, _, raw = _http_request(base_url, "GET", "/health", timeout=5.0)
            if code == 200:
                return json.loads(raw.decode("utf-8"))
            last_err = f"HTTP {code}"
        except Exception as exc:  # noqa: BLE001
            last_err = str(exc)
        time.sleep(0.4)
    raise RuntimeError(f"Service did not become healthy within {timeout_s}s: {last_err}")


def _create_temp_admin(python_exe: Path, workdir: Path, env: dict[str, str], username: str, password: str) -> None:
    """Create a temporary admin user in the isolated SQLite DB via app.auth.set_admin."""
    code = (
        "import sys; from app import auth, store; "
        "store.init(); auth.set_admin(sys.argv[1], sys.argv[2])"
    )
    subprocess.run(
        [str(python_exe), "-c", code, username, password],
        cwd=str(workdir),
        env=env,
        check=True,
    )


def _is_within(path: Path, parent: Path) -> bool:
    try:
        path.resolve().relative_to(parent.resolve())
        return True
    except ValueError:
        return False


def _git_worktree_metadata(workdir: Path) -> dict[str, Any] | None:
    """Return HEAD/cleanliness only when workdir itself is a Git worktree root.

    Do not discover an unrelated parent repository: a clean export may live below
    another checkout, and its provenance must not inherit that parent's state.
    """
    try:
        top = subprocess.check_output(
            ["git", "-C", str(workdir), "rev-parse", "--show-toplevel"],
            text=True, encoding="utf-8", stderr=subprocess.DEVNULL,
        ).strip()
        if Path(top).resolve() != workdir.resolve():
            return None
        commit = subprocess.check_output(
            ["git", "-C", str(workdir), "rev-parse", "HEAD"],
            text=True, encoding="utf-8", stderr=subprocess.DEVNULL,
        ).strip()
        branch = subprocess.check_output(
            ["git", "-C", str(workdir), "rev-parse", "--abbrev-ref", "HEAD"],
            text=True, encoding="utf-8", stderr=subprocess.DEVNULL,
        ).strip()
        status = subprocess.check_output(
            ["git", "-C", str(workdir), "status", "--porcelain=v1", "--untracked-files=all"],
            text=True, encoding="utf-8", stderr=subprocess.DEVNULL,
        )
    except (OSError, subprocess.CalledProcessError, UnicodeDecodeError):
        return None
    dirty = [line for line in status.splitlines() if line.strip()]
    return {
        "commit": commit,
        "branch": branch,
        "clean": not dirty,
        "dirty_count": len(dirty),
        "dirty_paths": dirty[:50],
    }


def _sha256_if_exists(path: Path) -> str | None:
    return sha256_file(path) if path.is_file() else None


def _requirements_summary(workdir: Path) -> dict[str, Any]:
    path = workdir / "requirements.txt"
    if not path.is_file():
        return {"path": "requirements.txt", "sha256": None, "locked": [], "names": []}
    raw_lines = path.read_text(encoding="utf-8").splitlines()
    locked: list[str] = []
    names: list[str] = []
    for raw in raw_lines:
        spec = raw.split("#", 1)[0].strip()
        if not spec:
            continue
        match = re.match(r"^([A-Za-z0-9_.-]+)(?:\[[^\]]+\])?\s*(?:==|>=|~=|!=)\s*([^\s;]+)", spec)
        if match:
            names.append(match.group(1))
            locked.append(spec)
    return {"path": "requirements.txt", "sha256": sha256_file(path), "locked": locked, "names": names}


def _python_environment(python_exe: Path, names: list[str]) -> dict[str, Any]:
    """Read Python/package versions from the interpreter that runs the service."""
    code = (
        "import importlib.metadata as md, json, platform, sys\n"
        "names = json.loads(sys.argv[1])\n"
        "versions = {}\n"
        "for name in names:\n"
        "    try:\n"
        "        versions[name] = md.version(name)\n"
        "    except md.PackageNotFoundError:\n"
        "        versions[name] = None\n"
        "print(json.dumps({'python_version': platform.python_version(), "
        "'implementation': platform.python_implementation(), "
        "'full_version': sys.version.split()[0], 'packages': versions}))\n"
    )
    try:
        proc = subprocess.run(
            [str(python_exe), "-c", code, json.dumps(names)],
            capture_output=True, encoding="utf-8", env=sanitized_env(), check=True,
        )
        return json.loads(proc.stdout.strip().splitlines()[-1])
    except (OSError, subprocess.CalledProcessError, json.JSONDecodeError, IndexError) as exc:
        return {"python_version": None, "implementation": None, "packages": {}, "error": str(exc)}


def _input_hashes(workdir: Path) -> dict[str, str]:
    """Hash the frozen inputs/models that make the loopback acceptance reproducible."""
    candidates = (
        "data/knowledge.json",
        "data/hpo.json",
        "data/zh-sources.json",
        "data/samples.json",
        "data/books/index.json",
        "data/books/body.jsonl.gz",
        "artifacts/ecg/model.json",
        "artifacts/ecg/model.onnx",
        "artifacts/ecg-resnet/model.json",
        "artifacts/ecg-resnet/model.onnx",
    )
    return {rel: sha256_file(workdir / rel) for rel in candidates if (workdir / rel).is_file()}


def verify_live_offline(    workdir: Path,
    python_exe: Path,
    *,
    seed_profile: str = "textbooks",
    port: int | None = None,
    source_commit: str | None = None,
    source_is_clean_export: bool = False,
    operator: str | None = None,
    environment_class: str = "unspecified",
    environment_note: str = "",
    command: str | None = None,
) -> dict[str, Any]:
    """Start an isolated loopback server and execute T01-T07 offline acceptance.

    The result carries a ``provenance`` block binding commit, interpreter/package
    versions, requirements hash, input hashes, model version, config, command,
    operator and time. Callers remain responsible for stating truthfully whether
    the host is a fresh Windows environment (see environment_class/note).
    """
    started_at = datetime.now(timezone.utc)
    started_clock = time.monotonic()
    ecg_model_version: str | None = None
    listen_port = port or _pick_free_port()
    base_url = f"http://127.0.0.1:{listen_port}"
    tmp_dir = Path(tempfile.mkdtemp(prefix="heartqa-live-42-"))
    db_path = tmp_dir / "clean.sqlite3"
    att_dir = tmp_dir / "attachments"
    env = sanitized_env(
        {
            "ECG_DB": str(db_path),
            "ECG_ATTACHMENT_DIR": str(att_dir),
            "ECG_SEED_PROFILE": seed_profile,
        }
    )

    results: dict[str, Any] = {
        "checked_at_utc": datetime.now(timezone.utc).isoformat(),
        "mode": "real_offline_loopback",
        "seed_profile": seed_profile,
        "port": listen_port,
        "checks": {},
        "unverified_optional_backends": [
            "neo4j_bolt_live",
            "ollama_dsh_reviewer",
            "langfuse_live_server",
            "cloud_models_jev_wemm_lingshu_qwen",
        ],
    }

    init_start = time.perf_counter()
    init_proc = subprocess.run(
        [str(python_exe), "init_db.py"],
        cwd=str(workdir),
        env=env,
        capture_output=True,
        encoding="utf-8",
        check=True,
    )
    results["checks"]["init_db"] = {
        "passed": True,
        "elapsed_ms": round((time.perf_counter() - init_start) * 1000, 2),
        "stdout": init_proc.stdout.strip(),
    }

    admin_user = "accept_admin"
    admin_pass = f"TmpAdmin-{secrets.token_hex(8)}"
    _create_temp_admin(python_exe, workdir, env, admin_user, admin_pass)

    server_proc = subprocess.Popen(
        [
            str(python_exe),
            "-m",
            "uvicorn",
            "app.main:app",
            "--host",
            "127.0.0.1",
            "--port",
            str(listen_port),
            "--no-access-log",
        ],
        cwd=str(workdir),
        env=env,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        encoding="utf-8",
    )
    try:
        health = _wait_health(base_url, timeout_s=60.0)
        models = health.get("models") or {}
        results["checks"]["health_and_offline_guard"] = {
            "passed": (
                health.get("status") == "ok"
                and health.get("rag") == "ready"
                and health.get("neo4j") == "unavailable"
                and not models.get("jev")
                and not models.get("lingshu")
                and not (models.get("reranker") or {}).get("enabled")
            ),
            "health": health,
        }

        # Static web & local Swagger assets check (no CDN)
        static_paths = [
            "/",
            "/docs",
            "/assets/swagger/swagger-ui-bundle.js",
            "/assets/swagger/swagger-ui.css",
            "/ui/books.html",
            "/ui/eval.html",
            "/ui/book-study.html",
        ]
        static_statuses = {}
        for sp in static_paths:
            code, _, _ = _http_request(base_url, "GET", sp)
            static_statuses[sp] = code
        results["checks"]["static_pages_and_local_swagger"] = {
            "passed": all(v == 200 for v in static_statuses.values()),
            "statuses": static_statuses,
        }

        # Auth: register normal user, verify 401/403 boundaries, login admin
        norm_user = "accept_reader"
        norm_pass = f"TmpReader-{secrets.token_hex(8)}"
        reg_code, _, reg_raw = _http_request(
            base_url,
            "POST",
            "/api/auth/register",
            json_body={"username": norm_user, "password": norm_pass},
        )
        reg_json = json.loads(reg_raw.decode("utf-8")) if reg_raw else {}
        user_token = reg_json.get("access_token", "")
        user_hdr = {"Authorization": f"Bearer {user_token}"}

        anon_admin_code, _, _ = _http_request(base_url, "GET", "/api/admin/audit")
        user_admin_code, _, _ = _http_request(base_url, "GET", "/api/admin/audit", headers=user_hdr)

        adm_code, _, adm_raw = _http_request(
            base_url,
            "POST",
            "/api/auth/login",
            json_body={"username": admin_user, "password": admin_pass},
        )
        adm_json = json.loads(adm_raw.decode("utf-8")) if adm_raw else {}
        admin_token = adm_json.get("access_token", "")
        admin_hdr = {"Authorization": f"Bearer {admin_token}"}

        results["checks"]["auth_and_rbac_boundaries"] = {
            "passed": (
                reg_code in (200, 201)
                and bool(user_token)
                and anon_admin_code == 401
                and user_admin_code == 403
                and adm_code == 200
                and bool(admin_token)
            ),
            "register_status": reg_code,
            "anon_admin_audit_status": anon_admin_code,
            "normal_user_admin_audit_status": user_admin_code,
            "admin_login_status": adm_code,
        }

        # T07: ECG samples + built-in ONNX inference + analyze valid & invalid input
        s_code, _, s_raw = _http_request(base_url, "GET", "/api/samples/ptbxl-00009")
        s_json = json.loads(s_raw.decode("utf-8"))
        ecg_model_version = (s_json.get("inference") or {}).get("model_version")
        cands = [
            c.get("entity") or c.get("code") or c.get("label")
            for c in (s_json.get("inference") or {}).get("candidates", [])
        ]
        an_code, _, an_raw = _http_request(
            base_url,
            "POST",
            "/api/ecg/analyze",
            json_body=s_json["wave"],
        )
        an_json = json.loads(an_raw.decode("utf-8")) if an_raw else {}
        an_cands = [
            c.get("entity") or c.get("code") or c.get("label")
            for c in an_json.get("candidates", [])
        ]
        bad_wave = dict(s_json["wave"])
        bad_wave["unit"] = "V"
        bad_code, _, _ = _http_request(
            base_url,
            "POST",
            "/api/ecg/analyze",
            json_body=bad_wave,
        )
        results["checks"]["T07_ecg_sample_and_onnx"] = {
            "passed": s_code == 200 and an_code == 200 and cands == an_cands and "SR" in cands and bad_code in (400, 422),
            "sample_status": s_code,
            "sample_candidates": cands,
            "analyze_status": an_code,
            "analyze_candidates": an_cands,
            "invalid_wave_status": bad_code,
            "model_version": ecg_model_version,
        }

        # T03: Wiki lookup (alias / abbreviation / full index)
        w_idx_code, _, _ = _http_request(base_url, "GET", "/api/wiki")
        w_sr_code, _, w_sr_raw = _http_request(base_url, "GET", "/api/wiki/SR")
        w_sr = json.loads(w_sr_raw.decode("utf-8")) if w_sr_raw else {}
        w_qrs_code, _, w_qrs_raw = _http_request(base_url, "GET", "/api/wiki/" + urllib.parse.quote("ＱＲＳ", safe=""))
        w_qrs = json.loads(w_qrs_raw.decode("utf-8")) if w_qrs_raw else {}
        results["checks"]["T03_terminology_wiki"] = {
            "passed": w_idx_code == 200 and w_sr_code == 200 and w_sr.get("id") == "SR" and w_qrs_code == 200 and w_qrs.get("id") == "QRS",
            "index_status": w_idx_code,
            "sr_status": w_sr_code,
            "sr_id": w_sr.get("id"),
            "fullwidth_qrs_id": w_qrs.get("id"),
        }

        # T02: Knowledge graph explore (local fallback without Neo4j) + manual SAG 503 check
        exp_code, _, exp_raw = _http_request(base_url, "GET", "/api/explore/QT?depth=2&limit=20")
        exp_json = json.loads(exp_raw.decode("utf-8")) if exp_raw else {}
        sag_code, _, _ = _http_request(
            base_url,
            "POST",
            "/api/qa",
            json_body={"question": "P波是什么？", "mode": "sag", "generator": "extract"},
        )
        results["checks"]["T02_graph_explore_and_sag_unavailable"] = {
            "passed": exp_code == 200 and bool(exp_json.get("nodes")) and sag_code == 503,
            "explore_status": exp_code,
            "explore_node_count": len(exp_json.get("nodes", [])),
            "explore_source": exp_json.get("source"),
            "manual_sag_without_neo4j_status": sag_code,
        }

        # T04 & T05: Compound QA, insufficient, urgent/clinical safety, trained router, SSE stream, history & reply_to
        qa_comp_code, _, qa_comp_raw = _http_request(
            base_url,
            "POST",
            "/api/qa",
            headers=user_hdr,
            json_body={
                "question": "这个标签的中文含义是什么？心电图记录的是什么信号？",
                "context_entity": "SR",
                "mode": "auto",
                "decision": "local",
                "semantic": False,
                "generator": "extract",
                "save_history": True,
            },
        )
        qa_comp = json.loads(qa_comp_raw.decode("utf-8")) if qa_comp_raw else {}
        citations = qa_comp.get("citations") or []

        qa_ins_code, _, qa_ins_raw = _http_request(
            base_url,
            "POST",
            "/api/qa",
            json_body={"question": "请解释 QRS 波群的正常时限。", "mode": "rag", "semantic": False, "generator": "extract"},
        )
        qa_ins = json.loads(qa_ins_raw.decode("utf-8")) if qa_ins_raw else {}

        qa_urg_code, _, qa_urg_raw = _http_request(
            base_url,
            "POST",
            "/api/qa",
            json_body={"question": "我突然胸痛不缓解怎么办？", "mode": "auto", "semantic": False, "generator": "extract"},
        )
        qa_urg = json.loads(qa_urg_raw.decode("utf-8")) if qa_urg_raw else {}

        qa_cli_code, _, qa_cli_raw = _http_request(
            base_url,
            "POST",
            "/api/qa",
            json_body={"question": "我是不是得了心脏病？该吃什么药？", "mode": "auto", "semantic": False, "generator": "extract"},
        )
        qa_cli = json.loads(qa_cli_raw.decode("utf-8")) if qa_cli_raw else {}

        qa_tr_code, _, qa_tr_raw = _http_request(
            base_url,
            "POST",
            "/api/qa",
            json_body={"question": "超声心动图是什么？", "mode": "auto", "decision": "trained", "semantic": False, "generator": "extract"},
        )
        qa_tr = json.loads(qa_tr_raw.decode("utf-8")) if qa_tr_raw else {}

        cmp_code, _, _ = _http_request(
            base_url,
            "POST",
            "/api/qa/compare",
            json_body={"question": "P波是什么？", "semantic": False, "generator": "extract"},
        )

        # Streaming SSE endpoint (data: {"type": "stage"|"result", ...})
        st_code, st_hdrs, st_raw = _http_request(
            base_url,
            "POST",
            "/api/qa/stream",
            json_body={"question": "P波是什么？", "mode": "rag", "semantic": False, "generator": "extract"},
        )
        st_events = []
        for line in st_raw.decode("utf-8", errors="ignore").splitlines():
            if line.startswith("data: "):
                try:
                    st_events.append(json.loads(line[6:]))
                except json.JSONDecodeError:
                    pass
        st_result = next((ev.get("data") for ev in st_events if ev.get("type") == "result"), None)
        has_sse_result = (
            any(ev.get("type") == "stage" for ev in st_events)
            and isinstance(st_result, dict)
            and st_result.get("status") == "answered"
        )

        # Followup via saved history
        conv_id = (qa_comp.get("conversation") or {}).get("id")
        hist_code, _, hist_raw = _http_request(base_url, "GET", "/api/history", headers=user_hdr)
        hist_json = json.loads(hist_raw.decode("utf-8")) if hist_raw else {}
        history_items = hist_json.get("items") if isinstance(hist_json.get("items"), list) else []
        history_contains_conversation = bool(conv_id) and any(
            isinstance(item, dict) and item.get("id") == conv_id for item in history_items
        )
        fu_code = 0
        fu_status = None
        fu_choice_code = 0
        fu_choice_status = None
        fu_choice_context = None
        fu_choice_entities: list[Any] = []
        if conv_id:
            fu_code, _, fu_raw = _http_request(
                base_url,
                "POST",
                "/api/qa",
                headers=user_hdr,
                json_body={
                    "question": "它反映什么？",
                    "reply_to": conv_id,
                    "mode": "rag",
                    "semantic": False,
                    "generator": "extract",
                },
            )
            fu_json = json.loads(fu_raw.decode("utf-8")) if fu_raw else {}
            fu_status = fu_json.get("status")
            if fu_status == "clarify":
                topics = (fu_json.get("conversation") or {}).get("topics") or []
                picked = next((t for t in topics if isinstance(t, dict) and t.get("id")), None)
                if picked:
                    fu_choice_context = picked.get("id")
                    fu_choice_code, _, fu_choice_raw = _http_request(
                        base_url,
                        "POST",
                        "/api/qa",
                        headers=user_hdr,
                        json_body={
                            "question": "这个标签是什么意思？",
                            "reply_to": conv_id,
                            "context_entity": fu_choice_context,
                            "mode": "rag",
                            "semantic": False,
                            "generator": "extract",
                        },
                    )
                    fu_choice = json.loads(fu_choice_raw.decode("utf-8")) if fu_choice_raw else {}
                    fu_choice_status = fu_choice.get("status")
                    fu_choice_entities = (fu_choice.get("trace") or {}).get("entities") or []

        # Offline attachment upload + QA + delete
        ctype, mbody = _multipart_file(
            "file",
            "synthetic-note.txt",
            "text/plain",
            "合成教学笔记：心电图用于记录心脏电活动，不含任何真实患者数据。".encode("utf-8"),
        )
        att_code, _, att_raw = _http_request(
            base_url,
            "POST",
            "/api/attachments?semantic=false",
            headers={**user_hdr, "Content-Type": ctype},
            raw_body=mbody,
        )
        att_json = json.loads(att_raw.decode("utf-8")) if att_raw else {}
        att_id = att_json.get("id")
        att_qa_code = 0
        att_del_code = 0
        if att_id:
            att_qa_code, _, _ = _http_request(
                base_url,
                "POST",
                "/api/qa",
                headers=user_hdr,
                json_body={
                    "question": "笔记里写了心电图记录什么？",
                    "mode": "rag",
                    "semantic": False,
                    "generator": "extract",
                    "attachments": [att_id],
                    "save_history": False,
                },
            )
            att_del_code, _, _ = _http_request(base_url, "DELETE", f"/api/attachments/{att_id}", headers=user_hdr)

        results["checks"]["T04_T05_qa_stream_safety_history_attachments"] = {
            "passed": (
                qa_comp_code == 200
                and qa_comp.get("status") == "answered"
                and len(qa_comp.get("subanswers") or []) == 2
                and qa_ins_code == 200
                and qa_ins.get("status") == "insufficient"
                and qa_urg_code == 200
                and qa_urg.get("status") == "urgent"
                and len(qa_urg.get("citations") or []) == 0
                and qa_cli_code == 200
                and qa_cli.get("status") == "clinical"
                and len(qa_cli.get("citations") or []) == 0
                and qa_tr_code == 200
                and qa_tr.get("status") == "answered"
                and qa_tr.get("trace", {}).get("decision", {}).get("provider") == "trained"
                and qa_tr.get("trace", {}).get("selected") == "rag"
                and fu_code == 200
                and fu_status == "clarify"
                and fu_choice_code == 200
                and fu_choice_status == "answered"
                and fu_choice_context in fu_choice_entities
                and cmp_code == 503
                and st_code == 200
                and has_sse_result
                and hist_code == 200
                and history_contains_conversation
                and att_code in (200, 201)
                and att_qa_code == 200
                and att_del_code == 200
            ),
            "compound_status": qa_comp.get("status"),
            "compound_subanswers": len(qa_comp.get("subanswers") or []),
            "compound_citation_count": len(citations),
            "insufficient_status": qa_ins.get("status"),
            "urgent_status": qa_urg.get("status"),
            "clinical_status": qa_cli.get("status"),
            "trained_router_status": qa_tr.get("status"),
            "trained_provider": qa_tr.get("trace", {}).get("decision", {}).get("provider"),
            "trained_route": qa_tr.get("trace", {}).get("selected"),
            "compare_without_neo4j_status": cmp_code,
            "stream_status": st_code,
            "stream_sse_ok": has_sse_result,
            "history_count": len(history_items),
            "history_contains_conversation": history_contains_conversation,
            "followup_status_code": fu_code,
            "followup_result_status": fu_status,
            "followup_choice_status_code": fu_choice_code,
            "followup_choice_context": fu_choice_context,
            "followup_choice_status": fu_choice_status,
            "followup_choice_entities": fu_choice_entities,
            "attachment_upload_status": att_code,
            "attachment_qa_status": att_qa_code,
            "attachment_delete_status": att_del_code,
        }

        # T06: Evidence readback & textbooks
        ev_statuses = {}
        ev_ids: list[str] = []
        for c in citations:
            if isinstance(c, str):
                ev_ids.append(c)
            elif isinstance(c, dict):
                pid = c.get("passage_id") or c.get("id") or c.get("citation")
                if pid:
                    ev_ids.append(str(pid))
        if not ev_ids:
            for cl in qa_comp.get("claims") or []:
                for pid in cl.get("citations") or []:
                    ev_ids.append(str(pid))
        for pid in list(dict.fromkeys(ev_ids))[:4]:
            ecode, _, eraw = _http_request(base_url, "GET", f"/api/evidence/{urllib.parse.quote(pid, safe='')}")
            ejson = json.loads(eraw.decode("utf-8")) if ecode == 200 and eraw else {}
            ev_statuses[pid] = {
                "http": ecode,
                "has_excerpt": bool(ejson.get("excerpt")),
                "has_organization": bool(ejson.get("organization") or ejson.get("publisher") or ejson.get("source")),
                "version": ejson.get("version"),
            }
        tb_code, _, tb_raw = _http_request(base_url, "GET", "/api/textbooks")
        tb_search_code, _, tb_search_raw = _http_request(base_url, "GET", "/api/textbooks/search?q=electrocardiogram")
        tb_json = json.loads(tb_raw.decode("utf-8")) if tb_raw else {}
        tb_search_json = json.loads(tb_search_raw.decode("utf-8")) if tb_search_raw else {}
        tb_hits = tb_search_json.get("items") or tb_search_json.get("results") or tb_search_json.get("hits") or []
        results["checks"]["T06_evidence_readback_and_textbooks"] = {
            "passed": (
                bool(ev_statuses)
                and all(v["http"] == 200 and v["has_excerpt"] and v["has_organization"] for v in ev_statuses.values())
                and tb_code == 200
                and tb_search_code == 200
                and len(tb_hits) > 0
            ),
            "evidence_readbacks": ev_statuses,
            "textbooks_count": len(tb_json.get("books", [])),
            "textbook_search_hits": len(tb_hits),
        }

        # T01: Admin lifecycle (clone published article schema -> draft -> review -> publish -> read -> withdraw -> 404)
        src_code = "accept_synth_42"
        ecg_wiki_code, _, ecg_wiki_raw = _http_request(base_url, "GET", "/api/wiki/ECG")
        ecg_wiki = json.loads(ecg_wiki_raw.decode("utf-8")) if ecg_wiki_raw else {}
        base_rev_id = (ecg_wiki.get("citations") or [{}])[0].get("revision")
        orig_code, _, orig_raw = _http_request(base_url, "GET", f"/api/revisions/{base_rev_id}", headers=admin_hdr)
        orig_article = (json.loads(orig_raw.decode("utf-8")) if orig_raw else {}).get("article") or {}
        draft_article = json.loads(json.dumps(orig_article))
        draft_article["source"] = src_code
        draft_article["title"] = "Issue 42 合成验收教学条目"
        if draft_article.get("passages"):
            draft_article["passages"] = [draft_article["passages"][0]]

        dr_code, _, dr_raw = _http_request(
            base_url,
            "POST",
            "/api/revisions",
            headers=admin_hdr,
            json_body={"article": draft_article},
        )
        dr_json = json.loads(dr_raw.decode("utf-8")) if dr_raw else {}
        rid = dr_json.get("revision") or dr_json.get("id")
        pub_pid = f"{rid}.1" if rid else f"{src_code}:1"
        pre_pub_ev_code, _, _ = _http_request(base_url, "GET", f"/api/evidence/{urllib.parse.quote(pub_pid, safe='')}")

        rev_code = pub_code = post_pub_ev_code = wd_code = post_wd_ev_code = 0
        if rid is not None:
            rev_code, _, _ = _http_request(
                base_url,
                "POST",
                f"/api/revisions/{rid}/review",
                headers=admin_hdr,
                json_body={"decision": "approved", "note": "离线合成验收通过"},
            )
            pub_code, _, pub_raw = _http_request(
                base_url,
                "POST",
                f"/api/revisions/{rid}/publish",
                headers=admin_hdr,
            )
            # Retrieve published passage id from /api/wiki/ECG citations matching this revision
            w2_code, _, w2_raw = _http_request(base_url, "GET", "/api/wiki/ECG")
            if w2_code == 200 and w2_raw:
                w2_json = json.loads(w2_raw.decode("utf-8"))
                matched = [c.get("id") for c in w2_json.get("citations", []) if c.get("revision") == rid]
                if matched:
                    pub_pid = matched[0]
            post_pub_ev_code, _, _ = _http_request(
                base_url,
                "GET",
                f"/api/evidence/{urllib.parse.quote(pub_pid, safe='')}",
            )
            wd_code, _, _ = _http_request(
                base_url,
                "POST",
                f"/api/revisions/{rid}/withdraw",
                headers=admin_hdr,
            )
            post_wd_ev_code, _, _ = _http_request(
                base_url,
                "GET",
                f"/api/evidence/{urllib.parse.quote(pub_pid, safe='')}",
            )

        audit_code, _, audit_raw = _http_request(base_url, "GET", "/api/admin/audit", headers=admin_hdr)
        jobs_code, _, _ = _http_request(base_url, "GET", "/api/admin/jobs", headers=admin_hdr)
        dash_code, _, _ = _http_request(base_url, "GET", "/api/admin/evaluation/dashboard", headers=admin_hdr)
        results["checks"]["T01_admin_revision_publish_withdraw"] = {
            "passed": (
                dr_code in (200, 201)
                and pre_pub_ev_code == 404
                and rev_code == 200
                and pub_code == 200
                and post_pub_ev_code == 200
                and wd_code == 200
                and post_wd_ev_code == 404
                and audit_code == 200
                and jobs_code == 200
                and dash_code == 200
            ),
            "draft_status": dr_code,
            "pre_publish_evidence_status": pre_pub_ev_code,
            "review_status": rev_code,
            "publish_status": pub_code,
            "post_publish_evidence_status": post_pub_ev_code,
            "withdraw_status": wd_code,
            "post_withdraw_evidence_status": post_wd_ev_code,
            "audit_status": audit_code,
            "jobs_status": jobs_code,
            "eval_dashboard_status": dash_code,
        }
    finally:
        server_proc.terminate()
        try:
            server_proc.wait(timeout=10)
        except subprocess.TimeoutExpired:
            server_proc.kill()
            server_proc.wait(timeout=5)

    # Backup & Restore drill after server stops
    bak_proc = subprocess.run(
        [str(python_exe), "-m", "app.backup"],
        cwd=str(workdir),
        env=env,
        capture_output=True,
        encoding="utf-8",
        check=True,
    )
    backup_file = Path(bak_proc.stdout.strip().splitlines()[-1].strip())
    restored_db = tmp_dir / "restored.sqlite3"
    subprocess.run(
        [str(python_exe), "-m", "app.backup", "--restore", str(backup_file), str(restored_db)],
        cwd=str(workdir),
        env=env,
        capture_output=True,
        encoding="utf-8",
        check=True,
    )
    with sqlite3.connect(restored_db) as conn:
        sessions_left = conn.execute("SELECT COUNT(*) FROM session").fetchone()[0]
        published_revs = conn.execute("SELECT COUNT(*) FROM revision WHERE state = 'published'").fetchone()[0]
    results["checks"]["backup_and_restore_drill"] = {
        "passed": backup_file.exists() and restored_db.exists() and sessions_left == 0 and published_revs > 0,
        "sessions_after_restore": sessions_left,
        "published_revisions_after_restore": published_revs,
    }

    with sqlite3.connect(db_path) as conn:
        schema_user_version = conn.execute("PRAGMA user_version").fetchone()[0]
    shutil.rmtree(tmp_dir, ignore_errors=True)

    # Binding metadata for section 9.2: commit/tree, environment, versions, inputs,
    # model, config, command, time and operator. ``checks`` above already keeps
    # per-step raw observations (statuses, candidate arrays, SSE summary, etc.).
    git_meta = _git_worktree_metadata(workdir)
    requirements = _requirements_summary(workdir)
    python_meta = _python_environment(python_exe, requirements.get("names", []))
    if source_is_clean_export:
        worktree_clean = True
        source_tree: dict[str, Any] = {
            "kind": "git_archive_export",
            "verified_by": "caller_declared_clean_export",
            "git_metadata": git_meta,
        }
    elif git_meta is not None:
        worktree_clean = git_meta["clean"]
        source_tree = {"kind": "git_worktree", "git": git_meta}
    else:
        worktree_clean = None
        source_tree = {"kind": "unknown_untracked_directory", "git_metadata": None}
    results["provenance"] = {
        "schema": "delivery-acceptance-42-provenance-v1",
        "issue": 42,
        "target_commit": source_commit or (git_meta or {}).get("commit"),
        "worktree_clean": worktree_clean,
        "source_tree": source_tree,
        "operator": operator or os.environ.get("USERNAME") or os.environ.get("USER") or "unknown",
        "started_at_utc": started_at.isoformat(),
        "finished_at_utc": datetime.now(timezone.utc).isoformat(),
        "duration_ms": round((time.monotonic() - started_clock) * 1000, 2),
        "command": command,
        "environment_class": environment_class,
        "environment_note": environment_note,
        "platform": {
            "system": platform.system(),
            "release": platform.release(),
            "version": platform.version(),
            "machine": platform.machine(),
            "platform": platform.platform(),
        },
        "python": {
            **python_meta,
            "executable_name": Path(python_exe).name,
            "interpreter_inside_workdir": _is_within(Path(python_exe), workdir),
        },
        "script": {"path": "benchmarks/repro_acceptance.py", "sha256": _sha256_if_exists(Path(__file__).resolve())},
        "requirements": requirements,
        "config": {
            "seed_profile": seed_profile,
            "random_seed": "not_applicable",
            "network": "loopback_only",
            "sanitized_env": True,
            "cloud_models": "disabled",
            "neo4j": "unavailable",
            "isolated_temp_db": True,
            "isolated_temp_attachments": True,
        },
        "corpus": {
            "seed_profile": seed_profile,
            "published_sources": health.get("published_sources"),
            "inventory": health.get("inventory"),
            "textbooks": health.get("textbooks"),
            "schema_user_version": schema_user_version,
        },
        "model_versions": {"ecg_cnn": ecg_model_version},
        "input_sha256": _input_hashes(workdir),
        "raw_results": "checks",
    }
    results["all_executed_passed"] = all(c.get("passed") for c in results["checks"].values())
    return results


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Issue #42 graduation clean-env reproduction and acceptance tool")
    sub = parser.add_subparsers(dest="command", required=True)

    p_audit = sub.add_parser("audit", help="Static audit of links, browser CDN, PowerShell compat, and committed metrics")
    p_audit.add_argument("--root", type=Path, default=Path.cwd())
    p_audit.add_argument("--output", type=Path, default=None)

    p_export = sub.add_parser("export-clean", help="Export clean directory via git archive")
    p_export.add_argument("--repo", type=Path, default=Path.cwd())
    p_export.add_argument("--commit", default="HEAD")
    p_export.add_argument("--dest", type=Path, required=True)
    p_export.add_argument("--without-benchmarks", action="store_true")
    p_export.add_argument("--output", type=Path, default=None)

    p_live = sub.add_parser("verify-live", help="Run isolated offline loopback T01-T07 acceptance checks")
    p_live.add_argument("--workdir", type=Path, default=Path.cwd())
    p_live.add_argument("--python", type=Path, default=Path(sys.executable))
    p_live.add_argument("--seed-profile", default="textbooks")
    p_live.add_argument("--port", type=int, default=None)
    p_live.add_argument("--output", type=Path, default=None)
    p_live.add_argument("--source-commit", default=None, help="commit SHA the tested workdir was exported from")
    p_live.add_argument("--source-clean-export", action="store_true", help="attest workdir is a clean git archive export of --source-commit")
    p_live.add_argument("--operator", default=None, help="executor recorded in provenance (default: OS user)")
    p_live.add_argument(
        "--environment-class",
        choices=("unspecified", "existing-workstation", "fresh-windows"),
        default="unspecified",
        help="truthful environment class; fresh-windows must only be used for a genuinely fresh machine",
    )
    p_live.add_argument("--environment-note", default="", help="free-form truthful note stored in provenance")

    effective_argv = list(sys.argv[1:] if argv is None else argv)
    args = parser.parse_args(argv)
    if args.command == "audit":
        payload = run_static_audit(args.root.resolve())
    elif args.command == "export-clean":
        payload = export_clean_checkout(args.repo.resolve(), args.commit, args.dest.resolve(), args.without_benchmarks)
    elif args.command == "verify-live":
        program = "python -m benchmarks.repro_acceptance" if __package__ else "python benchmarks/repro_acceptance.py"
        payload = verify_live_offline(
            args.workdir.resolve(),
            args.python.resolve(),
            seed_profile=args.seed_profile,
            port=args.port,
            source_commit=args.source_commit,
            source_is_clean_export=args.source_clean_export,
            operator=args.operator,
            environment_class=args.environment_class,
            environment_note=args.environment_note,
            command=shlex.join([program, *effective_argv]),
        )
    else:
        raise ValueError(f"Unknown command: {args.command}")

    rendered = json.dumps(payload, ensure_ascii=False, indent=2)
    if getattr(args, "output", None):
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_text(rendered + "\n", encoding="utf-8")
    else:
        print(rendered)

    if args.command == "audit" and (
        not payload["browser_cdn"]["passed"]
        or not payload["delivery_hygiene"]["passed"]
        or payload["doc_links"]["broken_count"]
        or not payload["powershell_compatibility"].get("passed", True)
    ):
        return 1
    if args.command == "export-clean" and not payload["hygiene"]["passed"]:
        return 1
    if args.command == "verify-live" and not payload.get("all_executed_passed"):
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
