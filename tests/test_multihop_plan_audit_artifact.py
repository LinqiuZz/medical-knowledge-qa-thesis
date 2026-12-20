"""The #39 audit report must cite the real size and SHA-256 of ``audit.json``.

Guards the LF (committed blob) and CRLF (Windows checkout) conventions that
the report has to state, and keeps the stated numbers recomputable from the
artifact that ships with the repository.
"""

import pytest

from benchmarks import verify_audit_artifact_checksums as check


def test_report_states_both_conventions():
    text = check.REPORT_PATH.read_text(encoding="utf-8")
    claimed = check.claimed_checksums(text)
    assert set(claimed) == {"blob", "crlf"}, "报告必须同时给出 blob(LF) 与 CRLF 两种口径"
    assert claimed["crlf"]["bytes"] > claimed["blob"]["bytes"]


def test_report_numbers_match_committed_blob_and_checkout():
    result = check.verify()
    assert result["measured"]["blob"]["bytes"] == result["claimed"]["blob"]["bytes"]
    assert result["measured"]["blob"]["sha256"] == result["claimed"]["blob"]["sha256"]
    assert result["measured"]["blob"]["crlf"] == 0
    if result["measured"]["worktree"]["crlf"]:
        assert result["measured"]["worktree"]["bytes"] == result["claimed"]["crlf"]["bytes"]
        assert result["measured"]["worktree"]["sha256"] == result["claimed"]["crlf"]["sha256"]


def test_crlf_claim_is_the_lf_blob_converted():
    text = check.REPORT_PATH.read_text(encoding="utf-8")
    claimed = check.claimed_checksums(text)
    blob = check.git_blob_bytes()
    converted = blob.replace(b"\r\n", b"\n").replace(b"\n", b"\r\n")
    assert len(converted) == claimed["crlf"]["bytes"]
    assert check._digest(converted) == claimed["crlf"]["sha256"]


def test_mismatched_report_is_rejected():
    text = check.REPORT_PATH.read_text(encoding="utf-8")
    broken = text.replace("196,685", "196,686")
    with pytest.raises(check.VerificationError):
        check.verify(report_text=broken, worktree_bytes=check.AUDIT_PATH.read_bytes())


def test_report_is_utf8_and_no_longer_states_only_the_crlf_copy():
    raw = check.REPORT_PATH.read_bytes()
    assert not raw.startswith(b"\xef\xbb\xbf")
    text = raw.decode("utf-8")
    # 初版把 Windows 检出副本写成唯一数值；现在必须同时给出 blob 权威值。
    assert "（205,283 字节，SHA-256 `aa1f3b02" not in text
    assert "196,685" in text
    assert "43d046a95cf18f43abb275aaece83a00096e25205e4580626652cb2abda250a0" in text