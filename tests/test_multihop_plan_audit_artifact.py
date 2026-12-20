"""The #39 audit report must cite the real size and SHA-256 of ``audit.json``.

Guards the LF (committed blob) and CRLF (Windows checkout) conventions that
the report has to state, and keeps the stated numbers recomputable from the
artifact that ships with the repository. Both checkout conventions are verified
symmetrically; negative cases cover truncated / altered / mixed-line-ending
worktrees as well as wrong CRLF byte counts or digests on an LF checkout.
"""

import pytest

from benchmarks import verify_audit_artifact_checksums as check


@pytest.fixture(scope="module")
def artifacts():
    text = check.REPORT_PATH.read_text(encoding="utf-8")
    blob = check.git_blob_bytes()
    converted = check.lf_to_crlf(blob)
    return {
        "text": text,
        "blob": blob,
        "converted": converted,
        "claimed": check.claimed_checksums(text),
    }


def _edit_claim(text, key, *, bytes_value=None, sha_value=None):
    """Rewrite one checksum table row so tests can forge a wrong report."""
    lines = text.splitlines(keepends=True)
    for index, line in enumerate(lines):
        if key not in check.claimed_checksums(line):
            continue
        parts = line.split("|")
        if bytes_value is not None:
            parts[2] = f" {bytes_value:,} "
        if sha_value is not None:
            parts[3] = f" `{sha_value}` "
        lines[index] = "|".join(parts)
        return "".join(lines)
    raise AssertionError(f"checksum row {key!r} not found")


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
    assert result["measured"]["crlf"]["bytes"] == result["claimed"]["crlf"]["bytes"]
    assert result["measured"]["crlf"]["sha256"] == result["claimed"]["crlf"]["sha256"]
    # 无论当前检出是 LF 还是 CRLF，工作树都必须恰好是两种规范字节之一。
    assert result["measured"]["worktree"]["line_endings"] in {"lf", "crlf"}
    if result["measured"]["worktree"]["line_endings"] == "lf":
        assert result["measured"]["worktree"]["bytes"] == result["claimed"]["blob"]["bytes"]
        assert result["measured"]["worktree"]["sha256"] == result["claimed"]["blob"]["sha256"]
    else:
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


def test_lf_checkout_worktree_must_equal_blob(artifacts):
    result = check.verify(
        report_text=artifacts["text"], worktree_bytes=artifacts["blob"]
    )
    assert result["measured"]["worktree"]["line_endings"] == "lf"
    assert result["measured"]["worktree"]["bytes"] == len(artifacts["blob"])
    assert result["measured"]["worktree"]["sha256"] == check._digest(artifacts["blob"])
    assert result["measured"]["crlf"]["bytes"] == len(artifacts["converted"])
    assert result["measured"]["crlf"]["sha256"] == check._digest(artifacts["converted"])


def test_crlf_checkout_worktree_must_equal_conversion(artifacts):
    result = check.verify(
        report_text=artifacts["text"], worktree_bytes=artifacts["converted"]
    )
    assert result["measured"]["worktree"]["line_endings"] == "crlf"
    assert result["measured"]["worktree"]["bytes"] == artifacts["claimed"]["crlf"]["bytes"]
    assert result["measured"]["worktree"]["sha256"] == artifacts["claimed"]["crlf"]["sha256"]


@pytest.mark.parametrize(
    "mutate",
    [
        pytest.param(lambda data: data[:-20], id="truncate-20-bytes"),
        pytest.param(lambda data: data[:-1], id="truncate-1-byte"),
        pytest.param(lambda data: data + b"\n", id="extra-trailing-lf"),
        pytest.param(lambda data: data[:-2] + b" \n", id="same-length-altered-byte"),
    ],
)
def test_lf_worktree_must_equal_blob(artifacts, mutate):
    """LF 检出时也必须比较实际工作树字节：截断/改动/多换行都不得通过。"""
    bad_bytes = mutate(artifacts["blob"])
    assert bad_bytes != artifacts["blob"]
    with pytest.raises(check.VerificationError, match="工作树"):
        check.verify(report_text=artifacts["text"], worktree_bytes=bad_bytes)


@pytest.mark.parametrize(
    "mutate",
    [
        pytest.param(lambda data: data[:-20], id="truncate-20-bytes"),
        pytest.param(lambda data: data[:-1], id="truncate-1-byte"),
        pytest.param(lambda data: data[:-2] + b"X\n", id="altered-byte-same-length"),
        pytest.param(lambda data: data + b"\r\n", id="extra-trailing-crlf"),
    ],
)
def test_crlf_worktree_must_equal_conversion(artifacts, mutate):
    """CRLF 检出时工作树必须等于 blob 的 LF→CRLF 换算，不得截断或改字节。"""
    bad_bytes = mutate(artifacts["converted"])
    assert bad_bytes != artifacts["converted"]
    with pytest.raises(check.VerificationError, match="工作树|CRLF"):
        check.verify(report_text=artifacts["text"], worktree_bytes=bad_bytes)


@pytest.mark.parametrize("delta", [1, 2, -1])
def test_crlf_report_byte_count_mismatch_is_rejected_on_lf_checkout(artifacts, delta):
    """LF 环境下报告 CRLF 行字节数写错（如 +1）也必须被拒绝。"""
    bad_bytes = artifacts["claimed"]["crlf"]["bytes"] + delta
    bad_text = _edit_claim(artifacts["text"], "crlf", bytes_value=bad_bytes)
    with pytest.raises(check.VerificationError, match="CRLF bytes"):
        check.verify(report_text=bad_text, worktree_bytes=artifacts["blob"])
    with pytest.raises(check.VerificationError, match="CRLF bytes"):
        check.verify(report_text=bad_text, worktree_bytes=artifacts["converted"])


def test_crlf_report_digest_mismatch_is_rejected_on_lf_checkout(artifacts):
    """LF 环境下报告 CRLF 行摘要不对也必须被拒绝（转换后摘要错）。"""
    original = artifacts["claimed"]["crlf"]["sha256"]
    wrong = ("0" if original[0] != "0" else "1") + original[1:]
    bad_text = _edit_claim(artifacts["text"], "crlf", sha_value=wrong)
    with pytest.raises(check.VerificationError, match="CRLF sha256"):
        check.verify(report_text=bad_text, worktree_bytes=artifacts["blob"])
    with pytest.raises(check.VerificationError, match="CRLF sha256"):
        check.verify(report_text=bad_text, worktree_bytes=artifacts["converted"])


def test_mixed_line_endings_worktree_is_rejected(artifacts):
    mixed = artifacts["converted"].replace(b"\r\n", b"\n", 1)
    assert b"\r\n" in mixed and b"\r\n" not in mixed.replace(b"\n", b"")
    with pytest.raises(check.VerificationError, match="混用"):
        check.verify(report_text=artifacts["text"], worktree_bytes=mixed)


def test_mixed_line_endings_with_crlf_byte_count_is_still_rejected(artifacts):
    """混用行尾即使长度凑成 CRLF 口径也不能被当作 CRLF 检出。"""
    mixed = artifacts["converted"].replace(b"\r\n", b"\n", 1) + b"\r"
    assert len(mixed) == len(artifacts["converted"])
    with pytest.raises(check.VerificationError, match="混用"):
        check.verify(report_text=artifacts["text"], worktree_bytes=mixed)


def test_report_cannot_bless_a_truncated_crlf_worktree(artifacts):
    """即使把报告改成与截断工作树一致，CRLF 行仍须等于 blob 的规范换算。"""
    truncated = artifacts["converted"][:-20]
    bad_text = _edit_claim(
        artifacts["text"],
        "crlf",
        bytes_value=len(truncated),
        sha_value=check._digest(truncated),
    )
    with pytest.raises(check.VerificationError) as excinfo:
        check.verify(report_text=bad_text, worktree_bytes=truncated)
    assert "LF→CRLF" in str(excinfo.value)
