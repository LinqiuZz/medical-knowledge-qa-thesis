"""Verify the byte size / SHA-256 that the #39 audit report states for ``audit.json``.

The report must state **both** conventions, because they differ on Windows:

* committed git blob (LF) -- authoritative and reproducible on any platform;
* worktree checkout (CRLF when ``core.autocrlf=true``) -- what Windows users see.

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
    if worktree_bytes is None:
        worktree_bytes = AUDIT_PATH.read_bytes()

    measured = {
        "blob": {"bytes": len(blob), "sha256": _digest(blob)},
        "worktree": {"bytes": len(worktree_bytes), "sha256": _digest(worktree_bytes)},
    }
    measured["blob"]["crlf"] = blob.count(b"\r\n")
    measured["blob"]["bare_lf"] = blob.count(b"\n") - blob.count(b"\r\n")
    measured["worktree"]["crlf"] = worktree_bytes.count(b"\r\n")

    problems = []
    for key in ("bytes", "sha256"):
        if claimed["blob"][key] != measured["blob"][key]:
            problems.append(
                f"blob {key}: 报告 {claimed['blob'][key]!r} != 实测 {measured['blob'][key]!r}"
            )

    # The CRLF row must describe a CRLF checkout; on an LF checkout it is the
    # same file as the blob, so the report value is checked only when applicable.
    worktree_is_crlf = measured["worktree"]["crlf"] > 0
    if worktree_is_crlf:
        for key in ("bytes", "sha256"):
            if claimed["crlf"][key] != measured["worktree"][key]:
                problems.append(
                    f"CRLF {key}: 报告 {claimed['crlf'][key]!r} != 实测 {measured['worktree'][key]!r}"
                )
    else:
        if claimed["crlf"]["bytes"] <= claimed["blob"]["bytes"]:
            problems.append("CRLF 口径应大于 blob 口径（每行多一个 \\r）")
        converted = blob.replace(b"\r\n", b"\n").replace(b"\n", b"\r\n")
        if _digest(converted) != claimed["crlf"]["sha256"]:
            problems.append("CRLF 口径与 blob 的 LF->CRLF 换算不一致")

    if measured["blob"]["crlf"]:
        problems.append("提交的 blob 含 CRLF，LF 口径描述不成立")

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
        print(f"{key:9s} {value['bytes']:>8d} {value['sha256']}")
    print("OK: report.md 的字节数与 SHA-256 与实测一致")
    return 0


if __name__ == "__main__":
    sys.exit(main())
