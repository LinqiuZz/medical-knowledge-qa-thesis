"""Verify the byte size / SHA-256 that the #39 audit report states for ``audit.json``.

The report must state **both** conventions, because they differ on Windows:

* committed git blob (LF) -- authoritative and reproducible on any platform;
* worktree checkout (CRLF when ``core.autocrlf=true``) -- what Windows users see.

The check is symmetric on LF and CRLF checkouts: the CRLF row is always compared
with the canonical LF->CRLF rendering of the committed blob, and the actual
worktree bytes must equal either the blob (LF checkout) or that rendering (CRLF
checkout). Truncated, altered or mixed-line-ending checkouts are rejected on both
platforms instead of being silently skipped on an LF machine.

Run standalone::

    python -m benchmarks.verify_audit_artifact_checksums

Exit code 0 means every number in the report matches the real artifact.
"""

from __future__ import annotations

import hashlib
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
AUDIT_REL = "benchmarks/results/multihop-plan-39-20261218/audit.json"
RESULT_DIR = ROOT / "benchmarks" / "results" / "multihop-plan-39-20261218"
AUDIT_PATH = ROOT / AUDIT_REL
REPORT_PATH = RESULT_DIR / "report.md"

# A checksum table row: | label | 196,685 | `64 hex` | ... |
_ROW_RE = re.compile(
    r"^\|\s*(?P<label>[^|]+?)\s*\|\s*(?P<bytes>[\d,]+)\s*\|\s*`(?P<sha>[0-9a-f]{64})`\s*\|",
    re.MULTILINE,
)


class VerificationError(RuntimeError):
    """Raised when the report disagrees with the real artifact."""


def _digest(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def lf_to_crlf(data: bytes) -> bytes:
    """Return the canonical CRLF rendering of an LF blob."""
    return data.replace(b"\r\n", b"\n").replace(b"\n", b"\r\n")


def _line_endings(data: bytes) -> tuple[int, int]:
    crlf = data.count(b"\r\n")
    return crlf, data.count(b"\n") - crlf


def git_blob_bytes(rev: str = "HEAD", rel: str = AUDIT_REL) -> bytes:
    """Return the raw bytes of a path as stored in the git object database."""
    return subprocess.run(
        ["git", "show", f"{rev}:{rel}"],
        cwd=ROOT,
        stdout=subprocess.PIPE,
        check=True,
    ).stdout


def claimed_checksums(report_text: str) -> dict:
    """Extract the labelled byte size / SHA-256 pairs from the report table."""
    found = {}
    for match in _ROW_RE.finditer(report_text):
        label = match.group("label").strip()
        if "blob" in label and "LF" in label:
            key = "blob"
        elif "CRLF" in label:
            key = "crlf"
        else:
            continue
        found[key] = {
            "label": label,
            "bytes": int(match.group("bytes").replace(",", "")),
            "sha256": match.group("sha"),
        }
    return found


def verify(report_text: str | None = None, worktree_bytes: bytes | None = None) -> dict:
    """Check the report against the committed blob and the worktree checkout.

    The CRLF row is always checked against the LF->CRLF rendering of the blob,
    even on an LF checkout; the worktree bytes must be exactly the blob (LF
    checkout) or exactly that rendering (CRLF checkout). Truncated, modified or
    mixed-line-ending worktrees are rejected on both platforms.

    Returns a dict with the measured values; raises :class:`VerificationError`
    on any mismatch or when a required row is missing from the report.
    """
    if report_text is None:
        report_text = REPORT_PATH.read_text(encoding="utf-8")
    claimed = claimed_checksums(report_text)
    missing = [key for key in ("blob", "crlf") if key not in claimed]
    if missing:
        raise VerificationError(f"report.md 缺少口径行: {missing}")

    blob = git_blob_bytes()
    converted = lf_to_crlf(blob)
    if worktree_bytes is None:
        worktree_bytes = AUDIT_PATH.read_bytes()

    blob_crlf, blob_bare_lf = _line_endings(blob)
    converted_crlf, converted_bare_lf = _line_endings(converted)
    worktree_crlf, worktree_bare_lf = _line_endings(worktree_bytes)

    measured = {
        "blob": {
            "bytes": len(blob),
            "sha256": _digest(blob),
            "crlf": blob_crlf,
            "bare_lf": blob_bare_lf,
        },
        "crlf": {
            "bytes": len(converted),
            "sha256": _digest(converted),
            "crlf": converted_crlf,
            "bare_lf": converted_bare_lf,
        },
        "worktree": {
            "bytes": len(worktree_bytes),
            "sha256": _digest(worktree_bytes),
            "crlf": worktree_crlf,
            "bare_lf": worktree_bare_lf,
        },
    }

    problems = []
    if blob_crlf:
        problems.append("提交的 blob 含 CRLF，LF 口径描述不成立")

    for key in ("bytes", "sha256"):
        if claimed["blob"][key] != measured["blob"][key]:
            problems.append(
                f"blob {key}: 报告 {claimed['blob'][key]!r} != 实测 {measured['blob'][key]!r}"
            )
        # The CRLF row always describes the LF->CRLF rendering of the blob,
        # independent of the line endings of the current checkout.
        if claimed["crlf"][key] != measured["crlf"][key]:
            problems.append(
                f"CRLF {key}: 报告 {claimed['crlf'][key]!r} != LF→CRLF 换算 {measured['crlf'][key]!r}"
            )

    # The actual worktree bytes must be exactly one of the two canonical
    # renderings. Trusting only the blob let an LF checkout skip the worktree
    # comparison entirely: a file truncated by 20 bytes, or a CRLF byte count
    # inflated by one, still passed.
    if worktree_bytes == blob and not blob_crlf:
        measured["worktree"]["line_endings"] = "lf"
    elif worktree_bytes == converted and converted_bare_lf == 0:
        measured["worktree"]["line_endings"] = "crlf"
    else:
        if worktree_crlf and worktree_bare_lf:
            measured["worktree"]["line_endings"] = "mixed"
            problems.append(
                "工作树 audit.json 行尾混用（"
                f"{worktree_crlf} 个 CRLF、{worktree_bare_lf} 个裸 LF），"
                "必须整文件为 LF 或整文件为 CRLF"
            )
        else:
            measured["worktree"]["line_endings"] = "unexpected"
            problems.append(
                "工作树 audit.json 既不等于提交 blob "
                f"({len(blob)} 字节, {_digest(blob)})，也不等于 LF→CRLF 换算 "
                f"({len(converted)} 字节, {_digest(converted)}): "
                f"实测 {len(worktree_bytes)} 字节, {_digest(worktree_bytes)}"
            )

    if problems:
        raise VerificationError("; ".join(problems))

    return {"claimed": claimed, "measured": measured}


def main() -> int:
    try:
        result = verify()
    except VerificationError as exc:
        print(f"FAIL: {exc}")
        return 1
    for key, value in result["measured"].items():
        print(
            f"{key:9s} {value['bytes']:>8d} {value['sha256']}  "
            f"crlf={value['crlf']} bare_lf={value['bare_lf']}"
        )
    print(f"worktree line endings: {result['measured']['worktree']['line_endings']}")
    print("OK: report.md 的字节数与 SHA-256 与实测一致")
    return 0


if __name__ == "__main__":
    sys.exit(main())
