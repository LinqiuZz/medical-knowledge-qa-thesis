"""Independent structural contract for aggregate extractive QA responses.

This module is deliberately standalone: it never imports ``app.*`` and never
calls the production assembly helper.  Callers hand it only the response body
that will be scored.  The rules are documented in
``docs/AGGREGATE-RESPONSE-CONTRACT.md``.
"""

SCHEMA = "aggregate-extractive-response"
VERSION = "1.0"
CONTRACT_VERSION = f"{SCHEMA}/{VERSION}"

STATUSES = frozenset(
    {"answered", "partial", "insufficient", "clarify", "urgent", "clinical"}
)
SINGLE_STATUSES = frozenset(
    {"answered", "insufficient", "clarify", "urgent", "clinical"}
)
PART_STATUSES = frozenset(
    {"answered", "insufficient", "clarify", "urgent", "clinical"}
)
SEPARATOR = "\n"


class AggregateContractError(ValueError):
    """Raised by :func:`assert_valid` with the full validation result."""

    def __init__(self, result, context="aggregate response"):
        fields = ", ".join(result["failed_fields"]) or "<unknown>"
        super().__init__(
            f"{context} violates {result['contract_version']}: {fields}"
        )
        self.result = result
        self.failures = result["failures"]
        self.failed_fields = result["failed_fields"]


def _strict_int(value):
    # bool is a subclass of int; identifiers must be real integers.
    return type(value) is int


def _nonempty_str(value):
    return isinstance(value, str) and bool(value.strip())


def _result(failures):
    fields = []
    for failure in failures:
        if failure["field"] not in fields:
            fields.append(failure["field"])
    return {
        "ok": not failures,
        "schema": SCHEMA,
        "version": VERSION,
        "contract_version": CONTRACT_VERSION,
        "failures": failures,
        "failed_fields": fields,
    }


def _claim_citations(claim):
    """Return well-formed citation ids from a claim, ignoring malformed ones."""
    if not isinstance(claim, dict):
        return ()
    citations = claim.get("citations")
    if not isinstance(citations, list):
        return ()
    return tuple(
        pid
        for pid in citations
        if isinstance(pid, str) and bool(pid.strip())
    )


def _validate_claim_list(claims, field, fail, *, owner=None, allow_absent_owner=True):
    """Validate a list of claim objects and return their citation ids."""
    referenced = []
    if not isinstance(claims, list):
        fail(field, "claims_not_list", "claims 必须是数组")
        return referenced
    for index, claim in enumerate(claims):
        prefix = f"{field}[{index}]"
        if not isinstance(claim, dict):
            fail(prefix, "claim_not_object", "claim 必须是对象")
            continue
        text = claim.get("text")
        if not _nonempty_str(text):
            fail(f"{prefix}.text", "claim_text_invalid", "claim.text 必须是非空字符串")
        citations = claim.get("citations")
        if not isinstance(citations, list) or not citations:
            fail(
                f"{prefix}.citations",
                "claim_citations_invalid",
                "claim.citations 必须是非空数组",
            )
        else:
            for cindex, pid in enumerate(citations):
                if not isinstance(pid, str) or not pid.strip():
                    fail(
                        f"{prefix}.citations[{cindex}]",
                        "citation_id_invalid",
                        "引用 id 必须是非空字符串",
                    )
            valid_ids = [
                pid
                for pid in citations
                if isinstance(pid, str) and pid.strip()
            ]
            if len(valid_ids) != len(set(valid_ids)):
                fail(
                    f"{prefix}.citations",
                    "claim_citation_duplicate",
                    "同一条 claim 内引用 id 不得重复",
                )
            referenced.extend(valid_ids)
        if owner is not None:
            if "subquestion_id" not in claim:
                fail(
                    f"{prefix}.subquestion_id",
                    "subquestion_id_missing",
                    "子问 claim 必须带 subquestion_id",
                )
            else:
                value = claim["subquestion_id"]
                if not _strict_int(value) or value != owner:
                    fail(
                        f"{prefix}.subquestion_id",
                        "subquestion_id_mismatch",
                        f"subquestion_id 必须是严格整数 {owner}（排除 bool）",
                    )
        elif not allow_absent_owner and "subquestion_id" in claim:
            value = claim.get("subquestion_id")
            if not _strict_int(value) or value != 1:
                fail(
                    f"{prefix}.subquestion_id",
                    "subquestion_id_mismatch",
                    "单问响应的 subquestion_id 只能缺省或为严格整数 1",
                )
    for index, claim in enumerate(claims):
        if any(claim == earlier for earlier in claims[:index]):
            fail(field, "duplicate_claims", "claims 中存在完全重复的条目")
            break
    return referenced


def _check_citation_completeness(defined_ids, referenced_ids, fail):
    referenced = set(referenced_ids)
    defined = set(defined_ids)
    undefined = sorted(referenced - defined)
    if undefined:
        fail(
            "citations",
            "citation_not_defined",
            "以下被引用 id 缺少顶层 citations 定义: " + ", ".join(undefined),
        )
    uncited = sorted(defined - referenced)
    if uncited:
        fail(
            "citations",
            "citation_not_referenced",
            "顶层 citations 中存在未被任何 claim 引用的出处: " + ", ".join(uncited),
        )


def _validate_citations(value, fail):
    if not isinstance(value, list):
        fail("citations", "citations_not_list", "顶层 citations 必须是数组")
        return []
    defined = []
    seen = set()
    for index, card in enumerate(value):
        if not isinstance(card, dict):
            fail(f"citations[{index}]", "citation_not_object", "出处必须是对象")
            continue
        pid = card.get("id")
        if not _nonempty_str(pid):
            fail(f"citations[{index}].id", "citation_id_invalid", "出处 id 必须是非空字符串")
            continue
        if pid in seen:
            fail("citations", "citation_duplicate", f"顶层 citations 中 id 重复: {pid}")
            continue
        seen.add(pid)
        defined.append(pid)
    return defined


def _validate_citation_ids(part, field, direct_ids, fail):
    if "citation_ids" not in part:
        fail(field, "citation_ids_missing", "子问必须带 citation_ids")
        return
    values = part.get("citation_ids")
    if not isinstance(values, list):
        fail(field, "citation_ids_not_list", "citation_ids 必须是数组")
        return
    for index, pid in enumerate(values):
        if not isinstance(pid, str) or not pid.strip():
            fail(f"{field}[{index}]", "citation_id_invalid", "citation_ids 元素必须是非空字符串")
    strings = [pid for pid in values if isinstance(pid, str) and pid.strip()]
    if len(strings) != len(set(strings)):
        fail(field, "citation_ids_duplicate", "citation_ids 不得重复")
    if strings != sorted(strings):
        fail(field, "citation_ids_unsorted", "citation_ids 必须升序排列")
    if set(strings) != set(direct_ids):
        fail(
            field,
            "citation_ids_mismatch",
            "citation_ids 必须等于该子问 claim 引用的去重排序集合",
        )


def _validate_compound(body, fail):
    parts = body.get("subanswers")
    if not isinstance(parts, list) or not parts:
        fail("subanswers", "subanswers_not_nonempty_list", "subanswers 必须是非空数组")
        return None
    expected_claims = []
    part_referenced = []
    part_statuses = []
    part_answers_ready = True
    expected_answer_parts = []
    for index, part in enumerate(parts, 1):
        prefix = f"subanswers[{index - 1}]"
        if not isinstance(part, dict):
            fail(prefix, "subanswer_not_object", "子问必须是对象")
            part_statuses.append(None)
            part_answers_ready = False
            continue
        pid = part.get("id")
        if "id" not in part:
            fail(f"{prefix}.id", "subquestion_id_missing", "子问缺少 id")
        elif not _strict_int(pid) or pid != index:
            fail(
                f"{prefix}.id",
                "subquestion_order_mismatch",
                f"子问 id 必须是严格整数 {index}（排除 bool）",
            )
        question = part.get("question")
        if not _nonempty_str(question):
            fail(f"{prefix}.question", "subquestion_question_invalid", "子问 question 必须是非空字符串")
            part_answers_ready = False
        answer = part.get("answer")
        if not isinstance(answer, str):
            fail(f"{prefix}.answer", "subanswer_answer_invalid", "子问 answer 必须是字符串")
            part_answers_ready = False
        status = part.get("status")
        if status not in PART_STATUSES:
            fail(f"{prefix}.status", "subanswer_status_invalid", "子问 status 不合法")
        part_statuses.append(status)
        claims = part.get("claims")
        referenced = _validate_claim_list(
            claims, f"{prefix}.claims", fail, owner=index
        )
        part_referenced.extend(referenced)
        if isinstance(claims, list):
            expected_claims.extend(claims)
        direct = {pid for claim in claims for pid in _claim_citations(claim)} if isinstance(claims, list) else set()
        _validate_citation_ids(part, f"{prefix}.citation_ids", direct, fail)
        if status == "answered":
            if isinstance(claims, list) and not claims:
                fail(f"{prefix}.claims", "answered_without_claims", "answered 子问必须至少有一条 claim")
            if (
                isinstance(answer, str)
                and isinstance(claims, list)
                and all(
                    isinstance(claim, dict) and _nonempty_str(claim.get("text"))
                    for claim in claims
                )
            ):
                expected_part_answer = SEPARATOR.join(
                    claim["text"] for claim in claims
                )
                if answer != expected_part_answer:
                    fail(
                        f"{prefix}.answer",
                        "subanswer_answer_not_claims",
                        "answered 子问 answer 必须与其 claims 文本换行拼接一致",
                    )
        else:
            if isinstance(claims, list) and claims:
                fail(f"{prefix}.claims", "claims_on_non_answered", "非 answered 子问不得带 claims")
            if isinstance(part.get("citation_ids"), list) and part.get("citation_ids"):
                fail(
                    f"{prefix}.citation_ids",
                    "citation_ids_on_non_answered",
                    "非 answered 子问 citation_ids 必须为空",
                )
        if part_answers_ready and isinstance(part, dict) and isinstance(question, str) and isinstance(answer, str):
            expected_answer_parts.append(f"{index}. {question}：{answer}")
        else:
            part_answers_ready = False
    if part_answers_ready:
        expected_answer = SEPARATOR.join(expected_answer_parts)
        if body.get("answer") != expected_answer:
            fail(
                "answer",
                "aggregate_answer_mismatch",
                "顶层 answer 必须与子问编号、问题及回答按既定格式逐字一致",
            )
    if all(isinstance(status, str) for status in part_statuses) and len(part_statuses) == len(parts):
        completed = sum(status == "answered" for status in part_statuses)
        if completed == len(parts):
            derived = "answered"
        elif completed:
            derived = "partial"
        elif any(status == "clarify" for status in part_statuses):
            derived = "clarify"
        else:
            derived = "insufficient"
        if body.get("status") != derived:
            fail(
                "status",
                "status_derivation_mismatch",
                f"顶层 status 必须由子问推导为 {derived}",
            )
    top_claims = body.get("claims")
    if isinstance(top_claims, list):
        if top_claims != expected_claims:
            fail(
                "claims",
                "flattened_claims_mismatch",
                "顶层 claims 必须与各子问 claims 按顺序展平后完全一致",
            )
        if any(claim == earlier for earlier_index, claim in enumerate(top_claims) for earlier in top_claims[:earlier_index]):
            fail("claims", "duplicate_claims", "顶层 claims 不得包含完全重复的条目")
    return part_referenced


def _validate_single(body, fail):
    status = body.get("status")
    if status not in SINGLE_STATUSES:
        fail(
            "status",
            "single_status_invalid",
            "单问响应的 status 不合法（partial 必须伴随 subanswers）",
        )
    claims = body.get("claims")
    referenced = _validate_claim_list(
        claims, "claims", fail, allow_absent_owner=False
    )
    if isinstance(claims, list):
        if status == "answered":
            if not claims:
                fail("claims", "answered_without_claims", "answered 响应必须至少有一条 claim")
            elif all(
                isinstance(claim, dict) and _nonempty_str(claim.get("text"))
                for claim in claims
            ):
                expected_answer = SEPARATOR.join(claim["text"] for claim in claims)
                if body.get("answer") != expected_answer:
                    fail(
                        "answer",
                        "answer_not_claims",
                        "answered 单问 answer 必须与 claims 文本换行拼接一致",
                    )
        else:
            if claims:
                fail("claims", "claims_on_non_answered", "非 answered 响应不得带 claims")
            if isinstance(body.get("citations"), list) and body.get("citations"):
                fail(
                    "citations",
                    "citations_on_non_answered",
                    "非 answered 响应 citations 必须为空",
                )
    return referenced


def _validate(body, fail):
    if not isinstance(body, dict):
        fail("body", "response_not_object", "响应体必须是对象")
        return
    if "status" not in body:
        fail("status", "status_missing", "缺少 status")
    elif not isinstance(body["status"], str) or body["status"] not in STATUSES:
        fail("status", "status_invalid", "status 不在允许集合中")
    answer = body.get("answer")
    if not isinstance(answer, str) or not answer.strip():
        fail("answer", "answer_invalid", "answer 必须是非空字符串")
    defined_ids = _validate_citations(body.get("citations"), fail)
    if "claims" not in body:
        fail("claims", "claims_missing", "缺少顶层 claims")
    elif not isinstance(body["claims"], list):
        fail("claims", "claims_not_list", "顶层 claims 必须是数组")
    else:
        # Structural validation of top-level claim items happens in both
        # branches; validate item shapes here too so malformed entries report
        # precise fields even when subanswers are also present.
        for index, claim in enumerate(body["claims"]):
            if not isinstance(claim, dict):
                fail(f"claims[{index}]", "claim_not_object", "claim 必须是对象")
                continue
            if "subquestion_id" in claim and not _strict_int(claim["subquestion_id"]):
                fail(
                    f"claims[{index}].subquestion_id",
                    "subquestion_id_type",
                    "subquestion_id 必须是严格整数（排除 bool）",
                )
    if "subanswers" in body:
        part_referenced = _validate_compound(body, fail)
        top_referenced = _claim_citations_from_list(body.get("claims"))
        referenced = list(top_referenced)
        if part_referenced:
            referenced.extend(part_referenced)
    else:
        referenced = _validate_single(body, fail)
    _check_citation_completeness(defined_ids, referenced, fail)


def _claim_citations_from_list(claims):
    result = []
    if isinstance(claims, list):
        for claim in claims:
            result.extend(_claim_citations(claim))
    return result


def validate(body):
    """Return a structured validation result; never raise on malformed input."""
    failures = []

    def fail(field, code, message):
        failures.append({"field": field, "code": code, "message": message})

    try:
        _validate(body, fail)
    except Exception as exc:  # malformed input must still produce a result
        fail(
            "body",
            "validator_exception",
            f"校验过程中遇到畸形输入: {type(exc).__name__}",
        )
    return _result(failures)


def assert_valid(body, *, context="aggregate response"):
    """Raise :class:`AggregateContractError` unless *body* satisfies the contract."""
    result = validate(body)
    if not result["ok"]:
        raise AggregateContractError(result, context=context)
    return result