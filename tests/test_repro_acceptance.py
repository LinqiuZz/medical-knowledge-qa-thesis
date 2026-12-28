from __future__ import annotations

import email.policy
import email.parser
import http.server
import json
import os
import platform
import shutil
import subprocess
import sys
import threading
import urllib.error
from pathlib import Path

import pytest

from benchmarks import repro_acceptance as ra

ROOT = Path(__file__).resolve().parent.parent
GIT_ENV = {
    **os.environ,
    "GIT_AUTHOR_NAME": "Acceptance Test",
    "GIT_AUTHOR_EMAIL": "acceptance@example.invalid",
    "GIT_COMMITTER_NAME": "Acceptance Test",
    "GIT_COMMITTER_EMAIL": "acceptance@example.invalid",
}


def test_sanitized_env_strips_secrets_and_overrides():
    raw = {
        "PATH": "C:/Windows",
        "JEV_API_KEY": "secret-jev",
        "WEMM_API_KEY": "secret-wemm",
        "NEO4J_PASSWORD": "secret-password",
        "ECG_DB": "runtime/dev.sqlite3",
        "HEARTQA_MODEL_LEDGER": "1",
        "LANGFUSE_SECRET_KEY": "lf-secret",
        "PYTHONPATH": "E:/dev",
        "PYTHONIOENCODING": "cp1252",
        "SYSTEMROOT": "C:/Windows",
    }
    cleaned = ra.sanitized_env({"ECG_DB": "tmp.sqlite3"}, base=raw)
    assert cleaned["PATH"] == "C:/Windows"
    assert cleaned["SYSTEMROOT"] == "C:/Windows"
    assert cleaned["ECG_DB"] == "tmp.sqlite3"
    assert cleaned["PYTHONUTF8"] == "1"
    assert cleaned["PYTHONIOENCODING"] == "utf-8"
    for blocked in ("JEV_API_KEY", "WEMM_API_KEY", "NEO4J_PASSWORD", "HEARTQA_MODEL_LEDGER", "LANGFUSE_SECRET_KEY", "PYTHONPATH"):
        assert blocked not in cleaned


def test_browser_cdn_scan_detects_remote_assets_and_passes_repo(tmp_path):
    # Repo itself must have zero remote CDN runtime dependencies
    repo_report = ra.scan_browser_cdn(ROOT)
    assert repo_report["passed"] is True
    assert repo_report["remote_cdn_assets"] == []
    assert repo_report["swagger_local_bundle"] is True

    # Synthetic fixture with remote CDN must fail
    (tmp_path / "app" / "web").mkdir(parents=True)
    (tmp_path / "app" / "api").mkdir(parents=True)
    (tmp_path / "app" / "web" / "index.html").write_text(
        '<script src="https://cdn.example.com/vue.js"></script>', encoding="utf-8"
    )
    (tmp_path / "app" / "api" / "system.py").write_text(
        "/assets/swagger/swagger-ui-bundle.js /assets/swagger/swagger-ui.css validatorUrl", encoding="utf-8"
    )
    bad_report = ra.scan_browser_cdn(tmp_path)
    assert bad_report["passed"] is False
    assert len(bad_report["remote_cdn_assets"]) == 1


def test_doc_link_scanner_reports_broken_relative_links(tmp_path):
    (tmp_path / "docs").mkdir()
    (tmp_path / "README.md").write_text(
        "[ok](docs/present.md) [missing](docs/absent.md) [ext](https://example.com)",
        encoding="utf-8",
    )
    (tmp_path / "docs" / "present.md").write_text("# Present\n", encoding="utf-8")
    report = ra.scan_doc_links(tmp_path)
    assert report["broken_count"] == 1
    assert report["broken_links"][0]["target"] == "docs/absent.md"


def test_delivery_hygiene_flags_local_secrets_and_runtime(tmp_path):
    assert ra.check_delivery_hygiene(tmp_path)["passed"] is True
    (tmp_path / "config.local.ps1").write_text("# local\n", encoding="utf-8")
    (tmp_path / "runtime").mkdir()
    res = ra.check_delivery_hygiene(tmp_path)
    assert res["passed"] is False
    assert "config.local.ps1" in res["forbidden_files_present"]
    assert res["runtime_dir_present"] is True


@pytest.mark.parametrize(
    ("relative", "content"),
    [
        ("README.md", "ECG_API_KEY=" + "sk-" + "abcdefghijklmnop1234567890\n"),
        ("docs/notes.md", "-----BEGIN " + "PRIVATE KEY-----\n" + "MIIE-fake-key-body\n"),
        (".env.local", "DEBUG=1\n"),
        ("config.local.ps1.bak", "$env:ECG_DB = 'runtime/x.sqlite3'\n"),
        ("deploy/creds.yaml", "db:\n  pass" + "word: " + "correct-" + "horse-battery\n"),
        ("deploy/key.yaml", "token: " + "ghp_" + "abcdefghijklmnopqrstuvwxyz0123456789\n"),
        ("data/gold_standard.jsonl", '{"id": "x", "passed": true}\n'),
        ("app/leak.py", 'leak = "' + "sk-" + "abcdefghijklmnop1234567890\"\n"),
        ("data/x.sqlite3-wal", "demo"),
        ("backend/.venv/lib/site.py", "# vendored runtime\n"),
        ("a/b/private/fixture.txt", "private fixture\n"),
    ],
)
def test_hygiene_flags_review_counterexamples(tmp_path, relative, content):
    target = tmp_path / relative
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(content, encoding="utf-8")
    report = ra.check_delivery_hygiene(tmp_path)
    assert report["passed"] is False
    flagged = report["forbidden_files_present"]
    # File-level findings list the file; pruned directory findings list the directory.
    assert any(relative == item or relative.startswith(item + "/") for item in flagged), flagged


def test_hygiene_allows_placeholders_and_runtime_examples(tmp_path):
    (tmp_path / "README.md").write_text(
        "Set ECG_API_KEY in the environment; for example ECG_API_KEY=<your-api-key>.\n"
        "password: example-placeholder\n"
        "token: redacted\n"
        "api_key = os.environ['ECG_API_KEY']\n"
        "client_secret = 'change-me'\n",
        encoding="utf-8",
    )
    (tmp_path / "src").mkdir()
    (tmp_path / "src" / "settings.py").write_text(
        "import os\nAPI_KEY = os.environ['ECG_API_KEY']\nPASSWORD = 'change-me'\n",
        encoding="utf-8",
    )
    report = ra.check_delivery_hygiene(tmp_path)
    assert report["passed"] is True, report["forbidden_reasons"]
    assert report["scanned_text_files"] == 2


def test_hygiene_allows_explicit_test_sentinels_in_test_modules(tmp_path):
    (tmp_path / "tests").mkdir()
    (tmp_path / "tests" / "test_dummy_auth.py").write_text(
        'PASSWORD = "eval-admin-password"\n'
        'def test_fake_token():\n'
        '    client = FakeClient(token="must-not-leak")\n',
        encoding="utf-8",
    )
    report = ra.check_delivery_hygiene(tmp_path)
    assert report["passed"] is True, report["forbidden_reasons"]


def test_hygiene_still_flags_real_credentials_in_test_modules(tmp_path):
    (tmp_path / "tests").mkdir()
    (tmp_path / "tests" / "test_leak.py").write_text(
        "PASS" "WORD = " + "Prod-Only-" "9f7a6b5c4d3e2f1a\n",
        encoding="utf-8",
    )
    report = ra.check_delivery_hygiene(tmp_path)
    assert report["passed"] is False
    assert report["forbidden_reasons"]["tests/test_leak.py"] == ["credential_assignment"]


def test_hygiene_test_sentinel_exemption_is_scoped_to_test_modules(tmp_path):
    (tmp_path / "app").mkdir()
    (tmp_path / "app" / "settings.py").write_text(
        'TOKEN = "must-not-leak"\n', encoding="utf-8"
    )
    report = ra.check_delivery_hygiene(tmp_path)
    assert report["passed"] is False
    assert report["forbidden_reasons"]["app/settings.py"] == ["credential_assignment"]


def test_powershell_compatibility_repo_is_ps5_clean():
    report = ra.check_powershell_compatibility(ROOT)
    assert report["passed"] is True
    assert report["findings"] == []


def test_powershell_compatibility_flags_ps7_only_fixture(tmp_path):
    (tmp_path / "config.example.ps1").write_text(
        "$x = Read-Host -MaskInput 'secret'\n", encoding="utf-8"
    )
    (tmp_path / "run.bat").write_text("py -3.12 -m venv .venv\n", encoding="utf-8")
    (tmp_path / "docs").mkdir()
    (tmp_path / "docs" / "R2-BASELINE.md").write_text(
        "$PSNativeCommandUseErrorActionPreference = $true\n", encoding="utf-8"
    )
    report = ra.check_powershell_compatibility(tmp_path)
    assert report["passed"] is False
    files = {item["file"] for item in report["findings"]}
    assert files == {"config.example.ps1", "run.bat", "docs/R2-BASELINE.md"}


@pytest.mark.skipif(
    platform.system() != "Windows" or shutil.which("powershell.exe") is None,
    reason="Windows PowerShell 5.1 executable is only available on Windows",
)
def test_config_example_helper_reads_redirected_secret_in_windows_powershell_5_1(tmp_path):
    # Copy to an isolated directory so the test never loads the user's real config.
    shutil.copy2(ROOT / "config.example.ps1", tmp_path / "config.example.ps1")
    driver = tmp_path / "driver.ps1"
    driver.write_text(
        "$ErrorActionPreference = 'Stop'\n"
        ". (Join-Path $PSScriptRoot 'config.example.ps1')\n"
        "$cmd = Get-Command Read-HeartQASecret -ErrorAction Stop\n"
        "if ($cmd.CommandType -ne 'Function') { throw 'helper missing' }\n"
        "$v = Read-HeartQASecret 'Probe secret'\n"
        "if ($v -ne 'hunter2-test') { throw ('bad value: ' + $v) }\n"
        "Write-Output ('PS=' + $PSVersionTable.PSVersion.ToString() + ' helper-ok')\n",
        encoding="utf-8-sig",
    )
    proc = subprocess.run(
        [
            shutil.which("powershell.exe"),
            "-NoProfile",
            "-NonInteractive",
            "-ExecutionPolicy",
            "Bypass",
            "-File",
            str(driver),
        ],
        input="hunter2-test\n",
        text=True,
        encoding="utf-8",
        errors="replace",
        capture_output=True,
        timeout=60,
        cwd=str(tmp_path),
    )
    assert proc.returncode == 0, proc.stderr
    assert "helper-ok" in proc.stdout
    assert "PS=5." in proc.stdout


def _http_server_fixture():
    received: dict[str, object] = {}

    class Handler(http.server.BaseHTTPRequestHandler):
        def log_message(self, *args):  # noqa: D401 - silence test server output
            return

        def _send(self, code: int, payload: bytes, content_type: str = "application/octet-stream", **headers):
            self.send_response(code)
            self.send_header("Content-Type", content_type)
            self.send_header("Content-Length", str(len(payload)))
            for key, value in headers.items():
                self.send_header(key.replace("_", "-"), value)
            self.end_headers()
            self.wfile.write(payload)

        def do_GET(self):
            if self.path == "/ok":
                self._send(200, b"hello", "text/plain", X_Test="yes")
            elif self.path == "/missing":
                self._send(404, b'{"detail":"missing"}', "application/json")
            else:
                self._send(400, b"bad")

        def do_POST(self):
            length = int(self.headers.get("Content-Length", "0") or 0)
            body = self.rfile.read(length)
            received.update(
                path=self.path,
                method="POST",
                body=body,
                content_type=self.headers.get("Content-Type"),
            )
            if self.path == "/echo":
                self._send(200, json.dumps({"len": len(body)}).encode(), "application/json")
            elif self.path == "/raw":
                self._send(200, b"raw-ok", "text/plain")
            else:
                self._send(404, b'{"detail":"missing"}', "application/json")

    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    return server, thread, received


def test_http_request_handles_json_raw_body_headers_and_http_error():
    server, thread, received = _http_server_fixture()
    try:
        base = f"http://127.0.0.1:{server.server_address[1]}"
        code, headers, raw = ra._http_request(base, "GET", "/ok")
        assert code == 200 and raw == b"hello"
        assert any(k.lower() == "x-test" and v == "yes" for k, v in headers.items())

        code, headers, raw = ra._http_request(base, "POST", "/echo", json_body={"q": "中文"})
        assert code == 200 and json.loads(raw) == {"len": len(received["body"])}
        assert received["content_type"].startswith("application/json")
        assert received["body"] == json.dumps({"q": "中文"}, ensure_ascii=False).encode("utf-8")

        code, _, raw = ra._http_request(
            base, "POST", "/raw", headers={"Content-Type": "text/plain"}, raw_body=b"abc"
        )
        assert code == 200 and raw == b"raw-ok"
        assert received["content_type"] == "text/plain"
        assert received["body"] == b"abc"

        code, headers, raw = ra._http_request(base, "GET", "/missing")
        assert code == 404 and raw == b'{"detail":"missing"}'
        assert any(k.lower() == "content-type" and "application/json" in v for k, v in headers.items())
    finally:
        server.shutdown()
        server.server_close()
        thread.join(timeout=5)


def test_multipart_file_builds_parseable_crlf_form():
    payload = "合成教学笔记：心电图记录心脏电活动。".encode("utf-8")
    content_type, body = ra._multipart_file("file", "synthetic-note.txt", "text/plain", payload)
    assert content_type.startswith("multipart/form-data; boundary=")
    boundary = content_type.split("boundary=", 1)[1].encode("ascii")
    assert body.startswith(b"--" + boundary + b"\r\n")
    assert body.endswith(b"\r\n--" + boundary + b"--\r\n")
    message = email.parser.BytesParser(policy=email.policy.default).parsebytes(
        b"Content-Type: " + content_type.encode("ascii") + b"\r\nMIME-Version: 1.0\r\n\r\n" + body
    )
    parts = list(message.iter_parts())
    assert len(parts) == 1
    part = parts[0]
    assert part.get_content_disposition() == "form-data"
    assert part.get_param("name", header="content-disposition") == "file"
    assert part.get_filename() == "synthetic-note.txt"
    assert part.get_content_type() == "text/plain"
    assert part.get_payload(decode=True) == payload


def _git(repo: Path, *args: str) -> str:
    return subprocess.run(
        ["git", "-C", str(repo), *args],
        check=True,
        capture_output=True,
        text=True,
        encoding="utf-8",
        env=GIT_ENV,
    ).stdout.strip()


def _make_runtime_repo(tmp_path: Path) -> tuple[Path, str]:
    if shutil.which("git") is None:
        pytest.skip("git is required for export-clean tests")
    repo = tmp_path / "repo"
    files = {
        "app/__init__.py": "",
        "data/knowledge.json": "{}\n",
        "data/samples.json": "[]\n",
        "artifacts/ecg/model.json": "{}\n",
        "requirements.txt": "# fixture dependencies\n",
        "start.ps1": "Write-Output 'fixture'\n",
        "run.bat": "@echo off\n",
        "init_db.py": "print('fixture')\n",
        "manage.py": "print('fixture')\n",
        "config.example.ps1": "# fixture config\n",
        "README.md": "# Fixture\n",
        "START_HERE.md": "# Fixture\n",
        "benchmarks/repro_acceptance.py": "# fixture benchmark\n",
        "docs/DELIVERY-ACCEPTANCE-42.md": "# Fixture delivery\n",
    }
    for rel, text in files.items():
        target = repo / rel
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(text, encoding="utf-8")
    _git(repo, "init", "-q")
    _git(repo, "add", "-A")
    _git(repo, "commit", "-q", "-m", "fixture")
    return repo, _git(repo, "rev-parse", "HEAD")


def test_git_worktree_metadata_ignores_unrelated_parent_repository(tmp_path):
    repo, commit = _make_runtime_repo(tmp_path)
    assert ra._git_worktree_metadata(repo)["commit"] == commit
    nested = repo / "nested-export"
    nested.mkdir()
    (nested / "README.md").write_text("# nested\n", encoding="utf-8")
    assert ra._git_worktree_metadata(nested) is None


def test_export_clean_replaces_stale_dest_and_keeps_runtime_files(tmp_path):
    repo, commit = _make_runtime_repo(tmp_path)
    dest = tmp_path / "export"
    (dest / ".venv" / "Scripts").mkdir(parents=True)
    (dest / ".venv" / "Scripts" / "stale.txt").write_text("stale", encoding="utf-8")
    (dest / "runtime").mkdir()
    (dest / "runtime" / "old.sqlite3").write_text("old", encoding="utf-8")
    (dest / ".env.local").write_text("STALE=1\n", encoding="utf-8")
    (dest / "stale.txt").write_text("stale", encoding="utf-8")

    result = ra.export_clean_checkout(repo, commit, dest, without_benchmarks=True)

    assert result["commit"] == commit
    assert result["without_benchmarks"] is True
    assert result["hygiene"]["passed"] is True, result["hygiene"]["forbidden_reasons"]
    assert result["file_count"] > 0
    for rel in ra.RUNTIME_EXPORT_PATHS:
        assert (dest / rel).exists(), rel
    assert not (dest / "benchmarks").exists()
    assert not (dest / "docs").exists()
    for stale in (".venv", "runtime", ".env.local", "stale.txt"):
        assert not (dest / stale).exists(), stale


def test_export_clean_full_export_contains_benchmarks(tmp_path):
    repo, commit = _make_runtime_repo(tmp_path)
    dest = tmp_path / "full-export"
    result = ra.export_clean_checkout(repo, commit, dest)
    assert result["hygiene"]["passed"] is True, result["hygiene"]["forbidden_reasons"]
    assert (dest / "benchmarks" / "repro_acceptance.py").is_file()
    assert (dest / "docs" / "DELIVERY-ACCEPTANCE-42.md").is_file()


def test_export_clean_rejects_unsafe_destinations(tmp_path):
    repo, commit = _make_runtime_repo(tmp_path)
    for dest in (repo, repo.parent):
        with pytest.raises(ValueError):
            ra.export_clean_checkout(repo, commit, dest)
    assert (repo / ".git").exists()
    assert (repo / "README.md").is_file()


def test_export_clean_cli_returns_nonzero_when_hygiene_fails(tmp_path):
    repo, _ = _make_runtime_repo(tmp_path)
    gold = repo / "data" / "gold_standard.jsonl"
    gold.write_text('{"id": "x", "passed": true}\n', encoding="utf-8")
    _git(repo, "add", "-A")
    _git(repo, "commit", "-q", "-m", "gold fixture")
    dest = tmp_path / "gold-export"
    out = tmp_path / "export-result.json"
    code = ra.main(
        ["export-clean", "--repo", str(repo), "--commit", "HEAD", "--dest", str(dest), "--output", str(out)]
    )
    assert code == 1
    payload = json.loads(out.read_text(encoding="utf-8"))
    assert payload["hygiene"]["passed"] is False
    assert "data/gold_standard.jsonl" in payload["hygiene"]["forbidden_files_present"]
    assert (dest / "data" / "gold_standard.jsonl").is_file()


def test_cli_audit_fails_when_powershell_incompatible(tmp_path, monkeypatch):
    monkeypatch.setattr(
        ra,
        "check_powershell_compatibility",
        lambda root: {"passed": False, "findings": [{"file": "docs/R2-BASELINE.md", "category": "doc_snippet", "issue": "PS7 only"}]},
    )
    out = tmp_path / "audit.json"
    assert ra.main(["audit", "--root", str(ROOT), "--output", str(out)]) == 1
    payload = json.loads(out.read_text(encoding="utf-8"))
    assert payload["powershell_compatibility"]["passed"] is False


@pytest.mark.parametrize(("ok", "expected_code"), [(True, 0), (False, 1)])
def test_cli_verify_live_exit_code_follows_result(tmp_path, monkeypatch, ok, expected_code):
    captured: dict[str, object] = {}

    def fake_verify(*args, **kwargs):
        captured.update(kwargs)
        return {"checks": {"probe": {"passed": ok}}, "all_executed_passed": ok}

    monkeypatch.setattr(ra, "verify_live_offline", fake_verify)
    out = tmp_path / "live.json"
    code = ra.main(
        [
            "verify-live",
            "--workdir",
            str(ROOT),
            "--python",
            sys.executable,
            "--output",
            str(out),
            "--source-commit",
            "a" * 40,
            "--source-clean-export",
            "--operator",
            "pytest operator",
            "--environment-class",
            "existing-workstation",
            "--environment-note",
            "unit-test note",
        ]
    )
    assert code == expected_code
    payload = json.loads(out.read_text(encoding="utf-8"))
    assert payload["all_executed_passed"] is ok
    assert captured["source_commit"] == "a" * 40
    assert captured["source_is_clean_export"] is True
    assert captured["operator"] == "pytest operator"
    assert captured["environment_class"] == "existing-workstation"
    assert captured["environment_note"] == "unit-test note"
    assert "verify-live" in str(captured["command"])


def test_committed_metrics_verify_outputs_digests():
    metrics = ra.verify_committed_metrics(ROOT)
    cnn = metrics["ecg_cnn_eval"]
    resnet = metrics["ecg_resnet_eval"]
    assert cnn["macro_ap"] is not None
    assert resnet["macro_f1"] is not None
    assert cnn["recomputed_macro_metrics_match"] is True
    assert resnet["recomputed_macro_metrics_match"] is True
    assert metrics["public_ablation_round9"]["evidence_class"] == "development"
    assert metrics["acceptance_14_cases"]["count"] == 14


def test_committed_metrics_recompute_detects_auroc_and_f1_tamper(tmp_path):
    tampered = tmp_path / "artifacts" / "ecg" / "evaluation.json"
    tampered.parent.mkdir(parents=True)
    data = json.loads((ROOT / "artifacts" / "ecg" / "evaluation.json").read_text(encoding="utf-8"))
    data["macro"]["auroc"] = 0.0
    data["macro"]["f1"] = 0.0
    tampered.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
    report = ra.verify_committed_metrics(tmp_path)["ecg_cnn_eval"]
    assert report["recomputed_macro_ap_matches"] is True
    assert report["recomputed_macro_auroc_matches"] is False
    assert report["recomputed_macro_f1_matches"] is False
    assert report["recomputed_macro_metrics_match"] is False


def test_cli_audit_writes_json_file(tmp_path):
    out = tmp_path / "audit.json"
    code = ra.main(["audit", "--root", str(ROOT), "--output", str(out)])
    assert code == 0
    payload = json.loads(out.read_text(encoding="utf-8"))
    assert payload["browser_cdn"]["passed"] is True
    assert payload["delivery_hygiene"]["passed"] is True
    assert payload["powershell_compatibility"]["passed"] is True
    assert payload["doc_links"]["broken_count"] == 0
    assert "committed_metrics" in payload


def test_audit_rejects_nested_private_files_and_broken_links(tmp_path):
    for name in ("a/store.sqlite3", "a/private/fixture", "sealed/data", ".venv/tool", "a/gold.jsonl"):
        root = tmp_path / str(len(list(tmp_path.iterdir())))
        target = root / name
        target.parent.mkdir(parents=True)
        target.touch()
        assert not ra.check_delivery_hygiene(root)["passed"]
    root = tmp_path / "broken"
    root.mkdir()
    (root / "README.md").write_text("[missing](absent.md)", encoding="utf8")
    assert ra.main(["audit", "--root", str(root)]) == 1


def test_verify_live_offline_real_loopback_provenance():
    result = ra.verify_live_offline(
        ROOT,
        Path(sys.executable),
        seed_profile="textbooks",
        operator="pytest operator",
        environment_class="existing-workstation",
        environment_note="pytest integration test; local existing interpreter, not a fresh Windows install",
    )
    assert result["all_executed_passed"] is True
    assert len(result["checks"]) == 11
    assert all(item["passed"] for item in result["checks"].values())
    t04 = result["checks"]["T04_T05_qa_stream_safety_history_attachments"]
    assert t04["trained_provider"] == "trained" and t04["trained_route"] == "rag"
    assert t04["history_count"] >= 1 and t04["history_contains_conversation"] is True
    assert t04["followup_result_status"] == "clarify"
    assert t04["followup_choice_status"] == "answered"
    assert t04["followup_choice_context"] in t04["followup_choice_entities"]
    assert t04["attachment_upload_status"] == 200
    assert t04["attachment_qa_status"] == 200
    assert t04["attachment_delete_status"] == 200

    provenance = result["provenance"]
    assert provenance["schema"] == "delivery-acceptance-42-provenance-v1"
    assert provenance["issue"] == 42
    assert provenance["operator"] == "pytest operator"
    assert provenance["environment_class"] == "existing-workstation"
    assert provenance["worktree_clean"] in (True, False, None)
    assert provenance["python"]["python_version"] == platform.python_version()
    assert provenance["python"]["packages"].get("fastapi")
    assert provenance["requirements"]["locked"]
    assert provenance["requirements"]["sha256"]
    assert provenance["script"]["sha256"]
    assert "data/knowledge.json" in provenance["input_sha256"]
    assert provenance["model_versions"]["ecg_cnn"]
    assert provenance["config"]["network"] == "loopback_only"
    assert provenance["config"]["cloud_models"] == "disabled"
    assert provenance["duration_ms"] > 0
    assert provenance["started_at_utc"] and provenance["finished_at_utc"]
    assert provenance["raw_results"] == "checks"
