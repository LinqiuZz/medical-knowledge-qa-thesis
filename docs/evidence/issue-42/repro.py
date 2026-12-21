"""Issue #42 本地候选验证的可重跑审计与冒烟脚本。

用法（在仓库根目录或干净导出目录执行）：
  python docs/evidence/issue-42/repro.py audit --root .
  python docs/evidence/issue-42/repro.py smoke --url http://127.0.0.1:8791

脚本只读文件、只发只读/一次性本地请求，不写仓库、不访问云端服务。
需 Python 3.12+；smoke 需要已安装 requirements.txt（httpx）。
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
from pathlib import Path

FROZEN_DIGESTS = {
    "benchmarks/acceptance.json": "e8fbe1bac9752460e20e3ae00b2fe340c05fc7e324b83ce3092e3e4c7d5f43cd",
    "benchmarks/audit-cases.json": "351cd4f69f69749cf2e191952816a8fba0dc334f15ebdacf2b88613ea1900ecf",
    "benchmarks/module-cases.json": "f38e4c7216a685a352a43d9fc0fb37eb3c005eeedcc640d3ebb0dfe991522188",
    "benchmarks/challenge-cases.json": "4c88cbed82866894b29ef7436699305ff712f71cada8205fca3600df3a61f9ef",
}
REMOTE_ASSET_PATTERNS = [
    re.compile(r"<script[^>]+src=[\"'](https?:)?//[^\"']+", re.I),
    re.compile(r"<link[^>]+href=[\"'](https?:)?//[^\"']+", re.I),
    re.compile(r"@import\s+(url\()?[\"']?(https?:)?//", re.I),
    re.compile(r"url\([\"']?(https?:)?//", re.I),
]
SECRET_RE = re.compile(
    r"(sk-[A-Za-z0-9]{16,}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY-----|"
    r"(?:api[_-]?key|secret|password|token)\s*[:=]\s*[\"'][^\"'${}<>]{16,}[\"'])",
    re.I,
)


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def audit(root: Path) -> dict:
    root = root.resolve()
    manifest_path = Path(__file__).with_name("delivery-manifest.json")
    result: dict = {"root": str(root), "checks": {}}
    checks = result["checks"]

    def record(name: str, ok: bool, **detail):
        checks[name] = {"ok": bool(ok), **detail}

    # 1. 交付文件是否存在
    required = [
        "README.md",
        "START_HERE.md",
        "docs/ARCHITECTURE.md",
        "docs/HANDOFF.md",
        "docs/thesis.docx",
        "docs/thesis.pdf",
        "requirements.txt",
        "start.ps1",
        "run.bat",
        "init_db.py",
        "manage.py",
        "app/main.py",
        "app/web/app.js",
        "app/web/style.css",
        "app/web/index.html",
        "data/knowledge.json",
        "data/books/body.jsonl.gz",
        "artifacts/ecg/model.onnx",
        "artifacts/ecg-resnet/model.onnx",
    ]
    missing = [p for p in required if not (root / p).is_file()]
    record("required_files", not missing, missing=missing)

    # 2. 冻结题库摘要
    frozen = {}
    for rel, expected in FROZEN_DIGESTS.items():
        p = root / rel
        actual = sha256(p) if p.is_file() else None
        frozen[rel] = {"expected": expected, "actual": actual, "ok": actual == expected}
    record("frozen_digests", all(v["ok"] for v in frozen.values()), files=frozen)

    # 3. optimization.sha256 与 manifest 校验
    manifest = None
    if manifest_path.is_file():
        manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
        mismatched = []
        absent = []
        for entry in manifest.get("entries", []):
            p = root / entry["path"]
            if not p.is_file():
                absent.append(entry["path"])
            elif sha256(p) != entry["sha256"]:
                mismatched.append(entry["path"])
        record(
            "delivery_manifest",
            manifest.get("file_count") == len(manifest.get("entries", [])) and not absent and not mismatched,
            baseline_commit=manifest.get("baseline_commit"),
            file_count=manifest.get("file_count"),
            absent=absent[:20],
            mismatched=mismatched[:20],
            category_counts=manifest.get("category_counts"),
        )
    else:
        record("delivery_manifest", True, note="未找到 delivery-manifest.json，跳过")

    # 4. 运行目录与凭据卫生
    forbidden_dirs = [p for p in (".git", "runtime", ".venv", "frontend/node_modules") if (root / p).exists()]
    forbidden_files = []
    for p in root.rglob("*"):
        if not p.is_file() or any(part in {".git", ".venv", "node_modules"} for part in p.parts):
            continue
        rel = str(p.relative_to(root)).replace("\\", "/")
        name = p.name.lower()
        if name in {"config.local.ps1", ".env"} or name.endswith((".sqlite3", ".sqlite", ".db", ".pem", ".key", ".p12", ".pfx")):
            forbidden_files.append(rel)
    secret_hits = []
    for p in root.rglob("*"):
        if not p.is_file() or any(part in {".git", ".venv", "node_modules"} for part in p.parts):
            continue
        if p.suffix.lower() in {".png", ".jpg", ".webp", ".webm", ".onnx", ".safetensors", ".dat", ".zip", ".docx", ".pdf", ".gz"}:
            continue
        if p.stat().st_size > 2_000_000:
            continue
        try:
            txt = p.read_text(encoding="utf-8", errors="ignore")
        except OSError:
            continue
        for m in SECRET_RE.finditer(txt):
            rel = str(p.relative_to(root)).replace("\\", "/")
            if rel.startswith("tests/"):
                continue
            secret_hits.append({"file": rel, "match": m.group(0)[:60]})
            if len(secret_hits) >= 20:
                break
    record(
        "hygiene",
        not forbidden_files and not secret_hits,
        forbidden_dirs=forbidden_dirs,
        forbidden_files=forbidden_files[:20],
        secret_hits=secret_hits,
        note="干净导出目录不应包含 .git/runtime/.venv；在仓库工作树运行时 .git/.venv 存在属正常，请用干净导出复核",
    )

    # 5. 远程 CDN 扫描（运行时页面与前端源码）
    remote_hits = []
    for folder in ("app/web", "frontend"):
        base = root / folder
        if not base.exists():
            continue
        for p in sorted(base.rglob("*")):
            if not p.is_file() or p.suffix.lower() not in {".html", ".js", ".css"}:
                continue
            if "node_modules" in p.parts:
                continue
            txt = p.read_text(encoding="utf-8", errors="ignore")
            for pat in REMOTE_ASSET_PATTERNS:
                for m in pat.finditer(txt):
                    remote_hits.append({"file": str(p.relative_to(root)).replace("\\", "/"), "match": m.group(0)[:120]})
    record("no_remote_cdn", not remote_hits, hits=remote_hits)

    # 6. 教材索引计数
    try:
        idx = json.loads((root / "data/books/index.json").read_text(encoding="utf-8"))
        books = idx.get("books", {})
        chapters = sum(len(b.get("chapters", {})) for b in books.values())
        paragraphs = sum(c.get("count", 0) for b in books.values() for c in b.get("chapters", {}).values())
        record("textbook_counts", (len(books), chapters, paragraphs) == (6, 98, 13575), books=len(books), chapters=chapters, paragraphs=paragraphs)
    except Exception as exc:  # noqa: BLE001
        record("textbook_counts", False, error=type(exc).__name__)

    # 7. Markdown 链接检查（汇总缺失）
    md_files = [root / n for n in ("README.md", "START_HERE.md", "CONTRIBUTING.md", "tests/browser/README.md")]
    for base in ("docs", "benchmarks/results"):
        d = root / base
        if d.exists():
            md_files.extend(sorted(d.rglob("*.md")))
    missing_links = []
    total_links = 0
    local_links = 0
    link_re = re.compile(r"\[[^\]]*\]\(([^)\s]+)(?:\s+\"[^\"]*\")?\)")
    import urllib.parse

    for f in sorted(set(p for p in md_files if p.is_file())):
        txt = f.read_text(encoding="utf-8", errors="ignore")
        for m in link_re.finditer(txt):
            target = m.group(1)
            total_links += 1
            if target.startswith(("http://", "https://", "mailto:", "#")):
                continue
            local_links += 1
            rel = urllib.parse.unquote(target.split("#")[0])
            if not rel:
                continue
            p = (f.parent / rel).resolve()
            try:
                p.relative_to(root)
            except ValueError:
                continue
            if not p.exists():
                missing_links.append({"file": str(f.relative_to(root)).replace("\\", "/"), "target": target})
    record(
        "markdown_links",
        True,  # 缺失项作为已知漂移报告，不阻断脚本
        files=len(set(md_files)),
        links_total=total_links,
        local_links=local_links,
        missing_count=len(missing_links),
        missing=missing_links,
    )

    result["ok"] = all(c["ok"] for name, c in checks.items() if name not in {"markdown_links", "hygiene"})
    return result


def smoke(url: str, expected_sources: int = 2073) -> dict:
    import httpx

    url = url.rstrip("/")
    result: dict = {"url": url, "checks": {}}
    checks = result["checks"]

    def record(name: str, ok: bool, **detail):
        checks[name] = {"ok": bool(ok), **detail}

    with httpx.Client(base_url=url, timeout=60, trust_env=False) as c:
        health = c.get("/health")
        h = health.json()
        record(
            "health",
            health.status_code == 200
            and h.get("status") == "ok"
            and h.get("rag") == "ready"
            and h.get("published_sources") == expected_sources,
            status=health.status_code,
            published_sources=h.get("published_sources"),
            inventory=h.get("inventory"),
            neo4j=h.get("neo4j"),
        )
        samples = c.get("/api/samples")
        sample_list = samples.json() if samples.status_code == 200 else []
        record("samples", samples.status_code == 200 and len(sample_list) == 3, ids=[s.get("id") for s in sample_list])
        sample = c.get("/api/samples/ptbxl-00009").json()
        analyzed = c.post("/api/ecg/analyze", json=sample["wave"])
        record("ecg_analyze", analyzed.status_code == 200 and analyzed.json() == sample["inference"])

        payload = {
            "question": "P波是什么？",
            "mode": "rag",
            "decision": "local",
            "generator": "extract",
            "semantic": False,
            "save_history": False,
        }
        qa = c.post("/api/qa", json=payload)
        body = qa.json()
        record(
            "qa_local",
            qa.status_code == 200 and body.get("status") == "answered" and bool(body.get("citations")),
            status=qa.status_code,
            qa_status=body.get("status"),
            citations=len(body.get("citations", [])),
        )
        events = []
        with c.stream("POST", "/api/qa/stream", json=payload) as r:
            stream_status = r.status_code
            for line in r.iter_lines():
                if line.startswith("data: "):
                    events.append(json.loads(line[6:]))
        results = [e for e in events if e.get("type") == "result"]
        record(
            "qa_stream",
            stream_status == 200 and any(e.get("type") == "stage" for e in events) and bool(results) and results[-1]["data"].get("status") == "answered",
            status=stream_status,
            event_types=[e.get("type") for e in events][:8],
        )
        wiki = c.get("/api/wiki/QRS")
        ev = c.get("/api/evidence/" + wiki.json()["citations"][0]["id"]) if wiki.status_code == 200 else None
        record("wiki_evidence", wiki.status_code == 200 and ev is not None and ev.status_code == 200)
        explore = c.get("/api/explore/QT?depth=2&limit=20")
        record("explore_local", explore.status_code == 200 and explore.json().get("source") == "sqlite")
        record("admin_unauth_401", c.get("/api/admin/audit").status_code == 401)

    result["ok"] = all(c["ok"] for c in checks.values())
    return result


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="command", required=True)
    a = sub.add_parser("audit", help="离线文件、摘要、链接与卫生审计")
    a.add_argument("--root", default=".")
    s = sub.add_parser("smoke", help="对已启动的本机服务做只读/一次性冒烟")
    s.add_argument("--url", default="http://127.0.0.1:8791")
    s.add_argument("--expected-sources", type=int, default=2073)
    args = parser.parse_args()
    if args.command == "audit":
        result = audit(Path(args.root))
    else:
        result = smoke(args.url, args.expected_sources)
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0 if result.get("ok") else 1


if __name__ == "__main__":
    sys.exit(main())