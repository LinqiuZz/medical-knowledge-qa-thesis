from __future__ import annotations

import json
from pathlib import Path

from benchmarks import repro_acceptance as ra

ROOT = Path(__file__).resolve().parent.parent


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


def test_powershell_compatibility_detects_ps7_only_syntax():
    report = ra.check_powershell_compatibility(ROOT)
    issues = report["findings"]
    assert any(item["file"] == "config.example.ps1" and "-MaskInput" in item["issue"] for item in issues)
    assert any(item["file"] == "run.bat" and "py launcher" in item["issue"] for item in issues)


def test_committed_metrics_verify_outputs_digests():
    metrics = ra.verify_committed_metrics(ROOT)
    assert metrics["ecg_cnn_eval"]["macro_ap"] is not None
    assert metrics["ecg_resnet_eval"]["macro_f1"] is not None
    assert metrics["public_ablation_round9"]["evidence_class"] == "development"
    assert metrics["acceptance_14_cases"]["count"] == 14


def test_cli_audit_writes_json_file(tmp_path):
    out = tmp_path / "audit.json"
    code = ra.main(["audit", "--root", str(ROOT), "--output", str(out)])
    assert code == 0
    payload = json.loads(out.read_text(encoding="utf-8"))
    assert payload["browser_cdn"]["passed"] is True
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
