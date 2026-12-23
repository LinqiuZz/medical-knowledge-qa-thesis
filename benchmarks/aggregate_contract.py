"""Independent structural contract for assembled extractive `/api/qa` bodies.

Issue #26.  This module reads only the decoded response JSON.  It does not
import ``app.qa`` / ``app.workflow`` and never calls the production assembler to
produce an expected value.  Rules come from the public extractive response
shape (numbered aggregate answer, flattened claims, citation cards), not from a
specific retrieval path, generator, evidence set or review decision.  Callers
keep their own scoring policies.

Public API::

    report = validate(body)
    report["ok"]              # no structural failure
    report["version"]         # CONTRACT_VERSION, independent from scoring
    report["failures"]        # [{"field", "code", "detail"}]
    report["failed_fields"]   # sorted unique field paths

    assert_valid(body)        # raises AggregateContractError

DSH acceptance (``benchmarks/dsh.py``) and offline paired acceptance use this
same validator: the minimal paired retest entry
``benchmarks/aggregate_contract_retest.py`` in this branch, and the full #25 R3
runner ``benchmarks/r3_acceptance.py`` in PR #51.  Their golden sources,
expected status, review decisions and generator policies stay local to each
evaluator.

CHANGELOG
---------
1.0  (2026-12-18)  First standalone aggregate-response contract.  Replaces the
                   old DSH-only substring scan (which looked for each
                   subanswer text in order and ignored top-level claims) and
                   adds bindings for subquestion ids, flattened claims and
                   citation ids.  A missing/extra/duplicated aggregate line,
                   a cleared or reassigned top-level claims list, or a
                   citation outside its subanswer now fails with a field path.
                   Statuses must be strings and subanswer/claim ids plain ints
                   (bool and float ids are rejected); malformed values fail
                   with a field path instead of raising TypeError.
"""

from __future__ import annotations

from collections.abc import Mapping

CONTRACT = "aggregate-extractive-response"
CONTRACT_VERSION = "1.0"
CHANGELOG = (
    ("1.0", "2026-12-18", "首次独立聚合响应结构校验；替代 dsh 的正文子串扫描。"),
)

_TOP_STATUSES = frozenset(
    {"answered", "partial", "insufficient", "clarify", "urgent", "clinical"}
)
_SUBANSWER_STATUSES = frozenset(
    {"answered", "insufficient", "clarify", "urgent", "clinical"}
)
ANSWER_SEPARATOR = "："


class AggregateContractError(ValueError):
    """A response violates the published extractive aggregate contract."""


def _fail(failures, field, code, detail):
    failures.append({"field": field, "code": code, "detail": detail})


def _is_int_id(value):
    """JSON ids must be plain integers: bool (True == 1) and 1.0 are rejected."""
    return isinstance(value, int) and not isinstance(value, bool)


def _report(failures):
    return {
        "contract": CONTRACT,
        "version": CONTRACT_VERSION,
        "ok": not failures,
        "failures": failures,
        "failed_fields": sorted({item["field"] for item in failures}),
    }


def _cards(citations, failures):
    """Index public citation cards by id; duplicate ids are a failure."""
    cards = {}
    if not isinstance(citations, list):
        _fail(failures, "citations", "not_a_list", "顶层 citations 必须是数组。")
        return cards
    for index, card in enumerate(citations):
        field = f"citations[{index}]"
        if not isinstance(card, Mapping):
            _fail(failures, field, "not_an_object", "引用卡片必须是对象。")
            continue
        cid = card.get("id")
        if not isinstance(cid, str) or not cid:
            _fail(failures, field + ".id", "missing_citation_id", "引用卡片缺少字符串 id。")
            continue
        if cid in cards:
            _fail(failures, field + ".id", "duplicate_citation_id", f"重复的引用 id：{cid}")
            continue
        cards[cid] = card
    return cards


def _claim(claim, field, cards, failures):
    """Validate one claim object and return its usable text (or None)."""
    if not isinstance(claim, Mapping):
        _fail(failures, field, "not_an_object", "claim 必须是对象。")
        return None
    text = claim.get("text")
    if not isinstance(text, str) or not text.strip():
        _fail(failures, field + ".text", "missing_claim_text", "claim 缺少非空 text。")
        text = None
    citations = claim.get("citations")
    if not isinstance(citations, list) or not citations:
        _fail(
            failures,
            field + ".citations",
            "missing_claim_citations",
            "claim 必须至少有一个直接引用。",
        )
    else:
        for index, cid in enumerate(citations):
            if not isinstance(cid, str) or not cid:
                _fail(
                    failures,
                    f"{field}.citations[{index}]",
                    "invalid_citation_id",
                    "引用 id 必须是非空字符串。",
                )
            elif cid not in cards:
                _fail(
                    failures,
                    f"{field}.citations[{index}]",
                    "unresolved_citation",
                    f"引用 {cid} 不在顶层 citations 中。",
                )
    return text


def _single(body, status, answer, claims, cards, failures):
    """Validate a response without subanswers (single-question shape)."""
    if status == "partial":
        _fail(
            failures,
            "status",
            "partial_requires_subanswers",
            "partial 必须对应带 subanswers 的聚合响应。",
        )
        return
    if status == "answered":
        texts = []
        if claims is not None:
            if not claims:
                _fail(failures, "claims", "answered_without_claims", "answered 响应不能没有 claims。")
            for index, claim in enumerate(claims):
                texts.append(_claim(claim, f"claims[{index}]", cards, failures))
        if (
            isinstance(answer, str)
            and claims is not None
            and all(isinstance(text, str) for text in texts)
        ):
            expected = "\n".join(texts)
            if answer != expected:
                _fail(
                    failures,
                    "answer",
                    "answer_not_claims",
                    "answered 正文必须逐行等于顶层 claims 的 text。",
                )
        return
    if isinstance(status, str) and status in _TOP_STATUSES:
        if claims:
            _fail(failures, "claims", "claims_on_non_answered", "非 answered 响应必须没有 claims。")
        if body.get("citations"):
            _fail(
                failures,
                "citations",
                "citations_on_non_answered",
                "非 answered 响应必须没有 citations。",
            )


def _compound(body, status, answer, claims, cards, failures):
    """Validate the aggregate answer and its ordered subanswers."""
    subs = body.get("subanswers")
    if not isinstance(subs, list) or not subs:
        _fail(failures, "subanswers", "missing_or_empty", "subanswers 必须是非空数组。")
        return
    flat = []
    usable = True
    statuses = []
    for index, part in enumerate(subs):
        base = f"subanswers[{index}]"
        if not isinstance(part, Mapping):
            _fail(failures, base, "not_an_object", "subanswer 必须是对象。")
            usable = False
            continue
        if not _is_int_id(part.get("id")) or part.get("id") != index + 1:
            _fail(
                failures,
                base + ".id",
                "subanswer_id_mismatch",
                f"子问 id 必须按顺序为 {index + 1}。",
            )
        question = part.get("question")
        if not isinstance(question, str) or not question.strip():
            _fail(failures, base + ".question", "missing_subquestion", "子问缺少非空 question。")
            usable = False
        part_answer = part.get("answer")
        if not isinstance(part_answer, str) or not part_answer.strip():
            _fail(failures, base + ".answer", "missing_subanswer_answer", "子问缺少非空 answer。")
            usable = False
        part_status = part.get("status")
        statuses.append(part_status)
        if not isinstance(part_status, str) or part_status not in _SUBANSWER_STATUSES:
            _fail(
                failures,
                base + ".status",
                "invalid_subanswer_status",
                f"子问状态非法：{part_status!r}",
            )
        part_claims = part.get("claims")
        if not isinstance(part_claims, list):
            _fail(failures, base + ".claims", "not_a_list", "子问 claims 必须是数组。")
            part_claims = []
        texts = []
        for claim_index, claim in enumerate(part_claims):
            field = f"{base}.claims[{claim_index}]"
            texts.append(_claim(claim, field, cards, failures))
            claim_subquestion = (
                claim.get("subquestion_id") if isinstance(claim, Mapping) else None
            )
            if isinstance(claim, Mapping) and (
                not _is_int_id(claim_subquestion) or claim_subquestion != index + 1
            ):
                _fail(
                    failures,
                    field + ".subquestion_id",
                    "claim_not_bound_to_subanswer",
                    f"claim 的 subquestion_id 应为 {index + 1}。",
                )
            flat.append(claim)
        direct = sorted(
            {
                cid
                for claim in part_claims
                if isinstance(claim, Mapping)
                for cid in (claim.get("citations") if isinstance(claim.get("citations"), list) else [])
                if isinstance(cid, str) and cid
            }
        )
        ids = part.get("citation_ids")
        if not isinstance(ids, list) or any(not isinstance(cid, str) for cid in ids):
            _fail(
                failures,
                base + ".citation_ids",
                "invalid_citation_ids",
                "citation_ids 必须是字符串数组。",
            )
        elif ids != direct:
            _fail(
                failures,
                base + ".citation_ids",
                "citation_ids_mismatch",
                f"citation_ids 应等于 claims 直接引用的升序去重集合 {direct}。",
            )
        if part_status == "answered":
            if not part_claims:
                _fail(
                    failures,
                    base + ".claims",
                    "answered_without_claims",
                    "answered 子问不能没有 claims。",
                )
            if (
                isinstance(part_answer, str)
                and all(isinstance(text, str) for text in texts)
            ):
                if part_answer != "\n".join(texts):
                    _fail(
                        failures,
                        base + ".answer",
                        "subanswer_answer_not_claims",
                        "answered 子问正文必须等于其 claims 的 text 逐行拼接。",
                    )
        else:
            if part_claims:
                _fail(
                    failures,
                    base + ".claims",
                    "claims_on_non_answered",
                    "非 answered 子问必须没有 claims。",
                )
    if claims is not None:
        for top_index, top_claim in enumerate(claims):
            if not isinstance(top_claim, Mapping):
                continue
            top_subquestion = top_claim.get("subquestion_id")
            if not _is_int_id(top_subquestion):
                _fail(
                    failures,
                    f"claims[{top_index}].subquestion_id",
                    "claim_not_bound_to_subanswer",
                    "顶层 claim 的 subquestion_id 必须是严格整数。",
                )
            elif top_index < len(flat) and isinstance(flat[top_index], Mapping):
                flat_subquestion = flat[top_index].get("subquestion_id")
                if _is_int_id(flat_subquestion) and top_subquestion != flat_subquestion:
                    _fail(
                        failures,
                        f"claims[{top_index}].subquestion_id",
                        "claim_not_bound_to_subanswer",
                        f"顶层 claim 的 subquestion_id 应为 {flat_subquestion}。",
                    )
        if claims != flat:
            _fail(
                failures,
                "claims",
                "claims_not_flattened",
                "顶层 claims 必须按子问顺序等于各 subanswers 的 claims 展平结果。",
            )
    if usable and isinstance(answer, str):
        expected = "\n".join(
            f"{number}. {part['question']}{ANSWER_SEPARATOR}{part['answer']}"
            for number, part in enumerate(subs, 1)
        )
        if answer != expected:
            _fail(
                failures,
                "answer",
                "aggregate_answer_mismatch",
                "顶层正文必须按子问顺序逐行等于 `序号. 子问：子问正文`。",
            )
    if len(statuses) == len(subs) and all(
        isinstance(item, str) and item in _SUBANSWER_STATUSES for item in statuses
    ):
        completed = statuses.count("answered")
        derived = (
            "answered"
            if completed == len(subs)
            else "partial"
            if completed
            else ("clarify" if "clarify" in statuses else "insufficient")
        )
        if status != derived:
            _fail(
                failures,
                "status",
                "status_not_derived",
                f"顶层状态应为 {derived}（由子问状态推得）。",
            )
        if completed == 0 and body.get("citations"):
            _fail(
                failures,
                "citations",
                "citations_without_answered",
                "没有任何 answered 子问时顶层 citations 必须为空。",
            )


def validate(body):
    """Return a JSON-serializable structural report for one decoded response."""
    failures = []
    if not isinstance(body, Mapping):
        _fail(failures, "$", "not_an_object", "响应必须是 JSON 对象。")
        return _report(failures)
    status = body.get("status")
    if not isinstance(status, str) or status not in _TOP_STATUSES:
        _fail(failures, "status", "invalid_status", f"未知的顶层状态：{status!r}")
    answer = body.get("answer")
    if not isinstance(answer, str):
        _fail(failures, "answer", "not_a_string", "answer 必须是字符串。")
    elif not answer.strip():
        _fail(failures, "answer", "empty_answer", "answer 不能为空白。")
    claims = body.get("claims")
    if not isinstance(claims, list):
        _fail(failures, "claims", "not_a_list", "顶层 claims 必须是数组。")
        claims = None
    cards = _cards(body.get("citations"), failures)
    if "subanswers" in body:
        _compound(body, status, answer, claims, cards, failures)
    else:
        _single(body, status, answer, claims, cards, failures)
    return _report(failures)


def assert_valid(body):
    """Raise AggregateContractError listing the failing fields, else return body."""
    report = validate(body)
    if not report["ok"]:
        fields = ", ".join(report["failed_fields"])
        raise AggregateContractError(f"聚合响应结构不符（{CONTRACT_VERSION}）：{fields}")
    return body
