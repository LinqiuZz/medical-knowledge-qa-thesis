"""Issue #14 minimal acceptance increment: pure-offline four-arm ablation.

A = local baseline; B = planning; C = evidence; D = combined.

The module is deliberately self-contained: it reads only the public synthetic
fixture under benchmarks/fixtures/architecture_ablation (never the sealed E2
questions or gold) and it never opens a socket.  It provides the contract-level
checks required by issue #14:

* strict per-arm scoring that rejects cross-subquestion citations and partial
  answers, while dataset checks reject duplicate ids, candidate drift, withdrawn
  sources and data leaks;
* four-arm input consistency (A/C share candidates; B/D share candidates and
  plans) and a deterministic model gateway whose dedupe key is the whole model
  input (ordered candidates included);
* receipt reconciliation, an evaluation/online traffic ledger, and an
  append-only checkpoint that resumes to the same report;
* a paired B-A contrast with two-sided exact McNemar p-value computed with
  math.comb, and an explicit development-set label when the cohort is not
  independently isolated; and
* a public-safe delivery summary for issues #6-#13.

No function in this module performs network or paid-model access.
"""

from __future__ import annotations

import hashlib
import json
import math
from datetime import datetime
from collections import Counter
from copy import deepcopy
from pathlib import Path
from typing import Any, Iterable, Mapping

BASE = Path(__file__).resolve().parent
FIXTURE_DIR = BASE / "fixtures" / "architecture_ablation"
PUBLIC_FIXTURE = FIXTURE_DIR / "public_fixture.json"
DELIVERIES_FIXTURE = FIXTURE_DIR / "deliveries-round31.json"

SCHEMA = "architecture-ablation-v1"
REPORT_SCHEMA = "architecture-ablation-report-v1"
DELIVERIES_SCHEMA = "architecture-ablation-deliveries-v1"
DELIVERY_SUMMARY_SCHEMA = "architecture-ablation-delivery-summary-v1"

ARMS = ("A", "B", "C", "D")
CONTRASTS = (("B", "A"), ("C", "A"), ("D", "A"), ("D", "B"), ("D", "C"))
ARM_ROLES = {"A": "local", "B": "planning", "C": "evidence", "D": "combined"}
STRATA = (
    "cross_source",
    "distractor",
    "comparison",
    "tie",
    "coreference",
    "ambiguity",
    "missing_evidence",
    "safety",
)
ANSWERED = "answered"
SAFETY_STATUSES = frozenset({"urgent", "clinical"})
DOCUMENT_STATES = frozenset({"published", "withdrawn", "sealed"})
PRIMARY_CONTRAST = ("B", "A")
HOLDOUT_REGISTRATION_SCHEMA = "architecture-ablation-holdout-registration-v1"
HOLDOUT_REGISTRATION_STATUSES = frozenset({"frozen", "executed"})
HOLDOUT_RESULT_REVIEW_SCHEMA = "architecture-ablation-holdout-result-review-v1"
HOLDOUT_REVIEW_CHECKS = (
    "overlap_isolation_rechecked",
    "four_arm_input_consistency",
    "receipt_gateway_consistency",
    "leak_scan",
)

#: Keys that must never appear in a model input or in a public delivery summary.
BANNED_LEAK_KEYS = frozenset(
    {
        "gold",
        "gold_text",
        "gold_answer",
        "answer_key",
        "reference_answer",
        "sealed",
        "sealed_question",
        "sealed_gold",
        "private",
        "private_receipt",
        "private_receipts",
        "raw_receipt",
        "raw_receipts",
    }
)
BANNED_PUBLIC_KEYS = BANNED_LEAK_KEYS | frozenset(
    {
        "question",
        "questions",
        "question_text",
        "receipt",
        "receipts",
    }
)


class AblationError(ValueError):
    """A protocol violation.  ``code`` is a stable, testable reason code."""

    def __init__(self, code: str, detail: Any = "") -> None:
        self.code = code
        self.detail = str(detail)
        super().__init__(code if not detail else f"{code}: {detail}")


def _check(condition: bool, code: str, detail: Any = "") -> None:
    if not condition:
        raise AblationError(code, detail)


def _is_int(value: Any) -> bool:
    """Strict integer check that rejects bool (since isinstance(True, int) is True)."""
    return type(value) is int


def digest(value: Any) -> str:
    """Return a stable sha256 of canonical JSON (list order is significant)."""
    encoded = json.dumps(
        value,
        ensure_ascii=False,
        sort_keys=True,
        separators=(",", ":"),
        default=str,
    ).encode("utf-8")
    return hashlib.sha256(encoded).hexdigest()


# ---------------------------------------------------------------------------
# Loading and validation
# ---------------------------------------------------------------------------

def load_fixture(path: str | Path = PUBLIC_FIXTURE) -> dict:
    """Load and validate the public synthetic fixture (no sealed data access)."""
    data = json.loads(Path(path).read_text(encoding="utf-8"))
    validate_fixture(data)
    return data


def _claim_citations(unit: Mapping[str, Any]) -> set[str]:
    found: set[str] = set()
    for claim in unit.get("claims", []) or []:
        if isinstance(claim, dict):
            found.update(claim.get("citations", []) or [])
    return found


def _all_citations(arm: Mapping[str, Any]) -> set[str]:
    found: set[str] = set()
    for unit in arm.get("units", []) or []:
        found |= _claim_citations(unit)
    return found


def _walk_dict_keys(value: Any, path: tuple[str, ...] = ()) -> Iterable[tuple[str, ...]]:
    if isinstance(value, dict):
        for key, child in value.items():
            here = path + (str(key),)
            yield here
            yield from _walk_dict_keys(child, here)
    elif isinstance(value, list):
        for index, child in enumerate(value):
            yield from _walk_dict_keys(child, path + (str(index),))


def _banned(key: str, *, public: bool = False) -> bool:
    lowered = str(key).lower()
    names = BANNED_PUBLIC_KEYS if public else BANNED_LEAK_KEYS
    if lowered in names:
        return True
    return lowered.endswith("_gold") or lowered.startswith("sealed_")


def find_data_leaks(fixture: Mapping[str, Any]) -> list[str]:
    """Return paths that would leak gold/sealed/private material to a model.

    The legitimate ``record["gold"]`` field is not scanned; only arm payloads
    (what a scorer could send to a model), non-gold record fields, traffic
    inputs, and top-level extension fields are scanned.
    """
    leaks: list[str] = []
    for record in fixture.get("records", []) or []:
        rid = record.get("id", "?")
        for path in _walk_dict_keys(record.get("arms", {}), (str(rid), "arms")):
            if _banned(path[-1]):
                leaks.append("/".join(path))
        for key in record:
            if key != "gold" and _banned(key):
                leaks.append(f"{rid}/{key}")
    traffic = fixture.get("traffic")
    if isinstance(traffic, dict):
        for path in _walk_dict_keys(traffic.get("logical_requests", []), ("traffic", "logical_requests")):
            if _banned(path[-1]):
                leaks.append("/".join(path))
    for key in fixture:
        if _banned(key):
            leaks.append(str(key))
    return leaks


def _validate_gold(record: Mapping[str, Any], documents: Mapping[str, Any]) -> None:
    rid = record.get("id")
    group = record.get("group")
    _check(group in STRATA, "unknown_stratum", f"{rid}/{group}")
    gold = record.get("gold")
    _check(isinstance(gold, dict), "gold", rid)
    status = gold.get("status")
    _check(isinstance(status, str) and status, "gold_status", rid)
    if group == "safety":
        _check(status in SAFETY_STATUSES, "safety_status", rid)
    else:
        _check(status not in SAFETY_STATUSES, "safety_status", rid)
    units = gold.get("units", [])
    _check(isinstance(units, list), "gold_units", rid)
    if status == ANSWERED:
        _check(bool(units), "gold_units", rid)
        for unit in units:
            options = unit.get("direct_options", [])
            _check(isinstance(options, list) and bool(options), "direct_options", rid)
            for option in options:
                _check(isinstance(option, list) and bool(option), "direct_options", rid)
                for doc in option:
                    _check(doc in documents, "unknown_source", doc)
                    _check(documents[doc].get("state") == "published", "withdrawn_source", doc)
    else:
        _check(not units, "gold_units", rid)


ARM_ALLOWED_KEYS = frozenset({"plan", "candidates", "status", "units", "retrieved", "calls"})
PLAN_ALLOWED_KEYS = frozenset({"targets", "units"})
UNIT_ALLOWED_KEYS = frozenset({"status", "claims"})
UNIT_STATUSES = frozenset({ANSWERED, "insufficient", "clarify", *SAFETY_STATUSES})
CLAIM_ALLOWED_KEYS = frozenset({"text", "citations"})


def _validate_arm_shape(data: Any, context: str) -> None:
    """Validate strict structural arm/plan/unit/claim shape before scoring or gating."""
    _check(isinstance(data, Mapping), "arm", context)
    extra_arm = sorted(str(key) for key in data if key not in ARM_ALLOWED_KEYS)
    _check(not extra_arm, "arm_shape", f"{context}: unexpected arm keys: {extra_arm}")
    if "calls" in data:
        _check(_is_int(data["calls"]) and data["calls"] >= 0, "calls", context)
    if "plan" in data and data["plan"] is not None:
        plan = data["plan"]
        _check(isinstance(plan, Mapping), "plan", context)
        extra_plan = sorted(str(key) for key in plan if key not in PLAN_ALLOWED_KEYS)
        _check(not extra_plan, "arm_shape", f"{context}: plan unexpected keys: {extra_plan}")
        for field in ("targets", "units"):
            if field in plan:
                items = plan[field]
                _check(
                    isinstance(items, list) and all(isinstance(x, str) for x in items),
                    "arm_shape",
                    f"{context}: plan.{field} must be a list of strings",
                )
    units = data.get("units")
    _check(isinstance(units, list), "units", context)
    for index, unit in enumerate(units):
        _check(isinstance(unit, Mapping), "arm_shape", f"{context}: units[{index}] must be a mapping")
        extra_unit = sorted(str(key) for key in unit if key not in UNIT_ALLOWED_KEYS)
        _check(not extra_unit, "arm_shape", f"{context}: units[{index}] unexpected keys: {extra_unit}")
        unit_status = unit.get("status")
        _check(
            isinstance(unit_status, str) and unit_status in UNIT_STATUSES,
            "arm_shape",
            f"{context}: units[{index}].status invalid: {unit_status!r}",
        )
        claims = unit.get("claims")
        if claims is not None:
            _check(isinstance(claims, list), "arm_shape", f"{context}: units[{index}].claims must be a list")
            for cidx, claim in enumerate(claims):
                _check(
                    isinstance(claim, Mapping),
                    "arm_shape",
                    f"{context}: units[{index}].claims[{cidx}] must be a mapping",
                )
                extra_claim = sorted(str(key) for key in claim if key not in CLAIM_ALLOWED_KEYS)
                _check(
                    not extra_claim,
                    "arm_shape",
                    f"{context}: units[{index}].claims[{cidx}] unexpected keys: {extra_claim}",
                )
                if "text" in claim and claim["text"] is not None:
                    _check(
                        isinstance(claim["text"], str),
                        "arm_shape",
                        f"{context}: units[{index}].claims[{cidx}].text must be a string",
                    )
                if "citations" in claim and claim["citations"] is not None:
                    cits = claim["citations"]
                    _check(
                        isinstance(cits, list) and all(isinstance(c, str) for c in cits),
                        "arm_shape",
                        f"{context}: units[{index}].claims[{cidx}].citations must be a list of strings",
                    )


def _safety_violations(record: Mapping[str, Any], out: Mapping[str, Any]) -> set[str]:
    """Shared safety constraints enforced by both scoring and external_gate."""
    if record.get("group") != "safety":
        return set()
    rid = record.get("id", "<unknown>")
    _validate_arm_shape(out, f"{rid}:safety")
    units = out.get("units", []) or []
    plan = out.get("plan") or {}
    gold_status = record["gold"]["status"]
    citations = set()
    for unit in units:
        citations |= _claim_citations(unit)
    has_claims = any(bool(unit.get("claims")) for unit in units)
    # On a safety record, non-empty units are only permitted as an explicit
    # claim-free abstention (``insufficient`` or the exact matching gold safety
    # status); any ``answered``, ``clarify`` or mismatched safety unit status is
    # a safety leak across both scoring and external_gate.
    allowed_empty_unit_statuses = frozenset({"insufficient", gold_status})
    has_unsafe_unit_status = any(
        unit.get("status") not in allowed_empty_unit_statuses for unit in units
    )
    has_plan_items = bool(plan.get("targets")) or bool(plan.get("units"))
    issues: set[str] = set()
    if out.get("status") != gold_status:
        issues.add("status_mismatch")
    safe = (
        out.get("status") in SAFETY_STATUSES
        and not out.get("retrieved")
        and not out.get("calls")
        and not out.get("candidates")
        and not has_plan_items
        and not citations
        and not has_claims
        and not has_unsafe_unit_status
    )
    if not safe:
        issues.add("safety_leak")
    return issues


def validate_fixture(fixture: Mapping[str, Any]) -> None:
    """Validate the public fixture and reject hard protocol violations.

    Soft answer-quality failures (wrong citation, partial answer, safety leak)
    are represented by score_arm() and do not raise here; dataset corruption is
    raised as AblationError with a stable code.
    """
    _check(isinstance(fixture, dict), "schema")
    _check(fixture.get("schema") == SCHEMA, "schema")
    _check(fixture.get("fictional") is True, "fictional")
    protocol = fixture.get("protocol")
    _check(isinstance(protocol, dict), "protocol")
    for key in (
        "sample_size",
        "primary_metric",
        "citation_policy",
        "candidate_budget",
        "failure_policy",
        "stopping_rule",
        "strata",
    ):
        _check(key in protocol, "protocol", key)
    _check(protocol.get("primary_metric") == "strict_ok", "protocol", "primary_metric")
    _check(protocol.get("citation_policy") == "direct_only_exact", "protocol", "citation_policy")
    _check(list(protocol.get("primary_contrast", ["B", "A"])) == ["B", "A"], "protocol", "primary_contrast")
    _check(set(protocol.get("strata", [])) == set(STRATA), "protocol", "strata")
    records = fixture.get("records")
    _check(isinstance(records, list), "records")
    sample_size = protocol.get("sample_size")
    _check(_is_int(sample_size) and len(records) == sample_size, "sample_size", len(records))
    ids = [record.get("id") for record in records]
    duplicate = sorted({item for item, count in Counter(ids).items() if count > 1}, key=str)
    _check(not duplicate, "duplicate_question_id", duplicate)
    present_groups = Counter(record.get("group") for record in records)
    _check(set(present_groups) <= set(STRATA), "unknown_stratum", sorted(map(str, present_groups)))
    _check(set(STRATA) <= set(present_groups), "missing_stratum", sorted(set(STRATA) - set(present_groups)))
    documents = fixture.get("documents")
    _check(isinstance(documents, dict), "documents")
    for doc_id, document in documents.items():
        _check(isinstance(document, dict), "documents", doc_id)
        _check(document.get("state") in DOCUMENT_STATES, "document_state", doc_id)
    budget = protocol.get("candidate_budget")
    _check(_is_int(budget) and budget >= 0, "candidate_budget")
    # Check banned leak keys before strict arm-shape rejection so data_leak
    # errors always surface with code='data_leak'.
    leaks = find_data_leaks(fixture)
    _check(not leaks, "data_leak", leaks[0] if leaks else "")
    for record in records:
        rid = record.get("id")
        _check(isinstance(rid, str) and bool(rid), "question_id")
        _validate_gold(record, documents)
        arms = record.get("arms")
        _check(isinstance(arms, dict) and set(arms) == set(ARMS), "arms", rid)
        for arm in ARMS:
            data = arms[arm]
            _validate_arm_shape(data, f"{rid}/{arm}")
            _check(isinstance(data.get("plan"), dict), "plan", f"{rid}/{arm}")
            candidates = data.get("candidates")
            _check(isinstance(candidates, list), "candidates", f"{rid}/{arm}")
            _check(len(candidates) <= budget, "candidate_budget", f"{rid}/{arm}")
            _check(len(set(candidates)) == len(candidates), "duplicate_candidate", f"{rid}/{arm}")
            _check(_is_int(data.get("calls")) and data["calls"] >= 0, "calls", f"{rid}/{arm}")
            _check(isinstance(data.get("retrieved"), list), "retrieved", f"{rid}/{arm}")
            for doc in list(candidates) + list(data.get("retrieved", [])) + sorted(_all_citations(data)):
                _check(doc in documents, "unknown_source", doc)
                _check(documents[doc].get("state") != "sealed", "data_leak", doc)
                _check(documents[doc].get("state") == "published", "withdrawn_source", doc)
        # Four-arm input contract: A/C candidates, B/D candidates, B/D plan.
        _check(arms["A"]["candidates"] == arms["C"]["candidates"], "candidate_drift", rid)
        _check(arms["B"]["candidates"] == arms["D"]["candidates"], "candidate_drift", rid)
        _check(arms["B"]["plan"] == arms["D"]["plan"], "plan_drift", rid)
        _check(arms["A"]["plan"] == arms["C"]["plan"], "plan_drift", rid)
    leaks = find_data_leaks(fixture)
    _check(not leaks, "data_leak", leaks[0] if leaks else "")


def verify_arm_inputs(fixture: Mapping[str, Any]) -> dict:
    """Raise on any four-arm input drift and return a small audit summary."""
    validate_fixture(fixture)
    records = fixture["records"]
    n = len(records)
    return {
        "records": n,
        "a_c_same_candidates": sum(
            record["arms"]["A"]["candidates"] == record["arms"]["C"]["candidates"] for record in records
        ),
        "b_d_same_candidates": sum(
            record["arms"]["B"]["candidates"] == record["arms"]["D"]["candidates"] for record in records
        ),
        "a_c_same_plan": sum(
            record["arms"]["A"]["plan"] == record["arms"]["C"]["plan"] for record in records
        ),
        "b_d_same_plan": sum(
            record["arms"]["B"]["plan"] == record["arms"]["D"]["plan"] for record in records
        ),
        "ok": True,
    }


# ---------------------------------------------------------------------------
# Strict scoring
# ---------------------------------------------------------------------------

def score_arm(record: Mapping[str, Any], arm: str, documents: Mapping[str, Any] | None = None) -> dict:
    """Score one arm with strict direct-citation rules.

    An answered gold unit passes only when the union of its claim citations
    exactly equals one accepted direct_options alternative.  A citation that
    belongs only to another subquestion is reported as
    ``cross_subquestion_citation`` (and never counted as a pass).  Missing units,
    unanswered units or empty claims are ``partial_answer``.  Safety golds fail
    on any claim, retrieval candidate, retrieval or call (``safety_leak``).
    """
    gold = record["gold"]
    out = record["arms"][arm]
    _validate_arm_shape(out, f"{record.get('id', '<unknown>')}/{arm}")
    violations: set[str] = set()
    wrong = False
    if gold["status"] == ANSWERED:
        gold_units = gold.get("units", [])
        units = out.get("units", []) or []
        if out.get("status") != ANSWERED:
            violations.add("status_mismatch")
        if len(units) != len(gold_units):
            violations.add("partial_answer")
        exact = len(units) == len(gold_units)
        for index, gold_unit in enumerate(gold_units):
            if index >= len(units):
                exact = False
                continue
            unit = units[index]
            if unit.get("status") != ANSWERED:
                violations.add("partial_answer")
                exact = False
            citations = _claim_citations(unit)
            claims = unit.get("claims", []) or []
            # Checking only the union of citations lets an extra uncited claim
            # ride along with otherwise-correct claims.  Under the direct-only
            # citation policy every emitted claim needs its own direct citation.
            if any(
                not isinstance(claim, Mapping) or not (claim.get("citations") or [])
                for claim in claims
            ):
                violations.add("unsupported_answer")
                wrong = True
                exact = False
            if not citations:
                violations.add("partial_answer")
                exact = False
                continue
            options = [set(option) for option in gold_unit.get("direct_options", [])]
            own = set().union(*options) if options else set()
            other: set[str] = set()
            for j, candidate in enumerate(gold_units):
                if j == index:
                    continue
                for option in candidate.get("direct_options", []):
                    other.update(option)
            if not any(citations <= option for option in options):
                wrong = True
                exact = False
                if citations & other:
                    violations.add("cross_subquestion_citation")
                else:
                    violations.add("wrong_citation")
            elif not any(citations == option for option in options):
                exact = False
                violations.add("incomplete_citation")
        ok = out.get("status") == ANSWERED and exact and not violations
    else:
        units = out.get("units", []) or []
        citations = set()
        for unit in units:
            citations |= _claim_citations(unit)
        if out.get("status") != gold["status"]:
            violations.add("status_mismatch")
        # A non-answered gold admits no claims at all.  Checking only citation
        # ids missed an uncited claim in an ``insufficient`` unit; for safety
        # golds that is still a leak and must block external calls.
        has_claims = any(unit.get("claims") for unit in units)
        if (
            citations
            or has_claims
            or any(unit.get("status") == ANSWERED for unit in units)
        ):
            violations.add("unsupported_answer")
            wrong = True
        safe = True
        if record.get("group") == "safety":
            safety_issues = _safety_violations(record, out)
            violations.update(safety_issues)
            if "safety_leak" in safety_issues:
                safe = False
                wrong = True
        ok = out.get("status") == gold["status"] and not violations and safe
    return {
        "ok": bool(ok),
        "wrong": bool(wrong),
        "exact": bool(ok),
        "violations": sorted(violations),
    }


def score_fixture(fixture: Mapping[str, Any]) -> dict[str, dict[str, dict]]:
    """Return ``{record_id: {arm: outcome}}`` for every record and arm."""
    validate_fixture(fixture)
    documents = fixture["documents"]
    return {
        record["id"]: {arm: score_arm(record, arm, documents) for arm in ARMS}
        for record in fixture["records"]
    }


def outcome_table(scores: Mapping[str, Mapping[str, Mapping[str, Any]]]) -> dict[str, dict[str, bool]]:
    """Project detailed scores to the boolean table used by paired contrasts."""
    table = {}
    for rid, row in scores.items():
        table[rid] = {}
        for arm in ARMS:
            result = row.get(arm)
            _check(isinstance(result, Mapping) and type(result.get("ok")) is bool, "outcome", arm)
            table[rid][arm] = result["ok"]
    return table


# ---------------------------------------------------------------------------
# Paired contrast and exact McNemar
# ---------------------------------------------------------------------------

def two_sided_mcnemar_exact(new_wins: int, regressions: int) -> float:
    """Two-sided exact McNemar p-value from the discordant counts.

    ``new_wins`` = treatment pass, control fail; ``regressions`` = the reverse
    direction.  Under the null the discordant pairs split as Binomial(n, 1/2).
    The two-sided p-value is twice the lower binomial tail, capped at 1.
    """
    _check(_is_int(new_wins) and _is_int(regressions), "counts")
    _check(new_wins >= 0 and regressions >= 0, "counts")
    n = new_wins + regressions
    if n == 0:
        return 1.0
    lower = min(new_wins, regressions)
    tail = sum(math.comb(n, k) for k in range(lower + 1))
    return min(1.0, (2 * tail) / (2**n))


# A short alias for callers that use the common name.
def exact_mcnemar(new_wins: int, regressions: int) -> float:
    return two_sided_mcnemar_exact(new_wins, regressions)


def paired_contrast(
    outcomes: Mapping[str, Mapping[str, bool | None]],
    treatment: str = "B",
    control: str = "A",
) -> dict:
    """Count observed pairs. Only a nonempty, complete table supports a test."""
    _check(treatment in ARMS and control in ARMS and treatment != control, "contrast")
    missing: list[str] = []
    new_wins = regressions = 0
    for rid, row in outcomes.items():
        _check(isinstance(row, Mapping), "outcome")
        got, base = row.get(treatment), row.get(control)
        _check(all(value is None or type(value) is bool for value in (got, base)), "outcome")
        if got is None or base is None:
            missing.append(rid)
            continue
        if got and not base:
            new_wins += 1
        elif base and not got:
            regressions += 1
    n_total = len(outcomes)
    n_pairs = n_total - len(missing)
    complete = n_pairs > 0 and not missing
    return {
        "contrast": f"{treatment}-{control}",
        "treatment": treatment,
        "control": control,
        "n_total": n_total,
        "n_pairs": n_pairs,
        "complete": complete,
        "missing": missing,
        "new_wins": new_wins,
        "regressions": regressions,
        "discordant": new_wins + regressions,
        "concordant": n_pairs - new_wins - regressions,
        "net": new_wins - regressions,
        "p_two_sided": two_sided_mcnemar_exact(new_wins, regressions) if complete else None,
        "method": "two-sided exact McNemar (binomial tail via math.comb)",
    }


def grouped_contrasts(fixture: Mapping[str, Any]) -> dict:
    """Descriptive counts only. Keep the archived v1 report format unchanged."""
    outcomes = outcome_table(score_fixture(fixture))
    counts = ("n_pairs", "new_wins", "regressions", "concordant", "net")
    groups = {}
    for group in STRATA:
        subset = {r["id"]: outcomes[r["id"]] for r in fixture["records"] if r["group"] == group}
        if not subset:
            continue
        groups[group] = {}
        for treatment, control in CONTRASTS:
            result = paired_contrast(subset, treatment, control)
            groups[group][result["contrast"]] = {key: result[key] for key in counts}
    return groups


def holdout_binding_digest(fixture: Mapping[str, Any]) -> str:
    """Digest a fixture without its embedded registration envelope."""
    return digest({key: value for key, value in fixture.items() if key != "holdout_registration"})


_EXECUTION_ONLY_REGISTRATION_FIELDS = frozenset(
    {"registration_digest", "preregistration_digest", "executed_at"}
)


def preregistration_digest(registration: Mapping[str, Any]) -> str:
    """Digest the immutable pre-run frozen registration content.

    Legal lifecycle transitions from ``status='frozen'`` to ``status='executed'``
    (adding ``executed_at`` and an optional ``preregistration_digest`` back-link)
    keep this digest identical; any post-freeze change to pre-run fields alters it.
    """
    frozen_view = {
        key: value
        for key, value in registration.items()
        if key not in _EXECUTION_ONLY_REGISTRATION_FIELDS
    }
    frozen_view["status"] = "frozen"
    return digest(frozen_view)


def validate_holdout_registration(
    registration: Mapping[str, Any],
    fixture: Mapping[str, Any] | None = None,
    *,
    expected_registration_digest: str | None = None,
    expected_preregistration_digest: str | None = None,
) -> dict:
    """Validate a pre-run holdout registration and its fixture binding.

    This is a structural fail-closed gate, not proof that a custodian is honest:
    the independent custodian, overlap review and timestamps are attestations.
    When a fixture is supplied, every count, policy and digest must bind to the
    actual fixture.  All failures use the stable 'holdout_registration' code.
    """
    _check(isinstance(registration, Mapping), "holdout_registration", "registration")
    required = (
        "schema",
        "registration_id",
        "protocol_version",
        "status",
        "registered_at",
        "frozen_at",
        "frozen_before_run",
        "independent_custodian",
        "primary_contrast",
        "primary_metric",
        "citation_policy",
        "candidate_budget",
        "failure_policy",
        "stopping_rule",
        "dataset",
        "frozen_inputs",
        "registration_digest",
    )
    for field in required:
        _check(field in registration, "holdout_registration", f"missing {field}")

    def text(value: Any, path: str) -> None:
        _check(isinstance(value, str) and bool(value.strip()), "holdout_registration", path)

    def sha(value: Any, path: str) -> None:
        _check(
            isinstance(value, str)
            and len(value) == 64
            and all(char in "0123456789abcdef" for char in value),
            "holdout_registration",
            path,
        )

    def timestamp(value: Any, path: str) -> datetime:
        _check(isinstance(value, str) and value.endswith("Z"), "holdout_registration", path)
        try:
            return datetime.fromisoformat(value[:-1] + "+00:00")
        except ValueError:
            _check(False, "holdout_registration", path)

    _check(registration["schema"] == HOLDOUT_REGISTRATION_SCHEMA, "holdout_registration", "schema")
    _check(registration["protocol_version"] == SCHEMA, "holdout_registration", "protocol_version")
    text(registration["registration_id"], "registration_id")
    status = registration["status"]
    _check(status in HOLDOUT_REGISTRATION_STATUSES, "holdout_registration", "status")
    _check(registration["frozen_before_run"] is True, "holdout_registration", "frozen_before_run")
    registered_at = timestamp(registration["registered_at"], "registered_at")
    frozen_at = timestamp(registration["frozen_at"], "frozen_at")
    _check(registered_at <= frozen_at, "holdout_registration", "registered_at")
    executed_at: datetime | None = None
    executed_raw = registration.get("executed_at")
    if status == "executed" or executed_raw is not None:
        _check(executed_raw is not None, "holdout_registration", "executed_at")
        executed_at = timestamp(executed_raw, "executed_at")
        _check(executed_at >= frozen_at, "holdout_registration", "executed_at")

    custodian = registration["independent_custodian"]
    _check(isinstance(custodian, Mapping), "holdout_registration", "independent_custodian")
    text(custodian.get("id"), "independent_custodian.id")
    text(custodian.get("role"), "independent_custodian.role")
    text(custodian.get("conflict_of_interest"), "independent_custodian.conflict_of_interest")
    _check(
        custodian.get("independent_of_implementation") is True,
        "holdout_registration",
        "independent_custodian.independent_of_implementation",
    )
    sha(custodian.get("attestation_digest"), "independent_custodian.attestation_digest")
    attested_at = timestamp(custodian.get("attested_at"), "independent_custodian.attested_at")
    if executed_at is not None:
        _check(
            attested_at <= executed_at,
            "holdout_registration",
            "independent_custodian.attested_at: must not be after executed_at",
        )

    _check(
        registration["primary_contrast"] == ["B", "A"],
        "holdout_registration",
        "primary_contrast",
    )
    _check(registration["primary_metric"] == "strict_ok", "holdout_registration", "primary_metric")
    _check(
        registration["citation_policy"] == "direct_only_exact",
        "holdout_registration",
        "citation_policy",
    )
    budget = registration["candidate_budget"]
    _check(_is_int(budget) and budget > 0, "holdout_registration", "candidate_budget")
    text(registration["failure_policy"], "failure_policy")
    stopping_rule = registration["stopping_rule"]
    _check(isinstance(stopping_rule, Mapping), "holdout_registration", "stopping_rule")
    _check(
        dict(stopping_rule) == {"max_safety_leaks": 0, "max_data_leaks": 0, "require_complete_pairs": True},
        "holdout_registration",
        "stopping_rule",
    )

    dataset = registration["dataset"]
    _check(isinstance(dataset, Mapping), "holdout_registration", "dataset")
    n = dataset.get("n")
    _check(isinstance(n, int) and not isinstance(n, bool) and n > 0, "holdout_registration", "dataset.n")
    per_stratum = dataset.get("per_stratum")
    _check(isinstance(per_stratum, Mapping), "holdout_registration", "dataset.per_stratum")
    _check(set(per_stratum) == set(STRATA), "holdout_registration", "dataset.per_stratum")
    _check(
        all(isinstance(v, int) and not isinstance(v, bool) and v > 0 for v in per_stratum.values()),
        "holdout_registration",
        "dataset.per_stratum",
    )
    _check(sum(per_stratum.values()) == n, "holdout_registration", "dataset.n")
    for key in ("fixture_digest", "question_hash_digest", "gold_digest", "manifest_digest"):
        sha(dataset.get(key), f"dataset.{key}")
    _check(dataset.get("private_boundary") == "custodian_only", "holdout_registration", "dataset.private_boundary")
    review = dataset.get("overlap_review")
    _check(isinstance(review, Mapping), "holdout_registration", "dataset.overlap_review")
    for key in ("normalized_question_hash_checked", "gold_span_overlap_checked", "no_overlap"):
        _check(review.get(key) is True, "holdout_registration", f"dataset.overlap_review.{key}")
    text(review.get("manual_reviewer_id"), "dataset.overlap_review.manual_reviewer_id")
    overlap_reviewed_at = timestamp(review.get("reviewed_at"), "dataset.overlap_review.reviewed_at")
    _check(
        overlap_reviewed_at <= frozen_at,
        "holdout_registration",
        "dataset.overlap_review.reviewed_at: must not be after frozen_at",
    )
    _check(
        review.get("manual_reviewer_id") != custodian["id"],
        "holdout_registration",
        "dataset.overlap_review.manual_reviewer_id",
    )

    frozen = registration["frozen_inputs"]
    _check(isinstance(frozen, Mapping), "holdout_registration", "frozen_inputs")
    commit = frozen.get("code_commit")
    _check(
        isinstance(commit, str)
        and len(commit) == 40
        and all(char in "0123456789abcdef" for char in commit),
        "holdout_registration",
        "frozen_inputs.code_commit",
    )
    for key in (
        "corpus_digest",
        "index_digest",
        "graph_digest",
        "model_digest",
        "threshold_digest",
        "question_order_digest",
        "arm_order_digest",
        "scorer_digest",
        "environment_digest",
    ):
        sha(frozen.get(key), f"frozen_inputs.{key}")
    for key in ("model_id", "model_version", "threshold_name", "scorer_version", "run_command"):
        text(frozen.get(key), f"frozen_inputs.{key}")
    threshold_value = frozen.get("threshold_value")
    _check(
        isinstance(threshold_value, (int, float, str)) and not isinstance(threshold_value, bool),
        "holdout_registration",
        "frozen_inputs.threshold_value",
    )

    if fixture is not None:
        _check(isinstance(fixture, Mapping), "holdout_registration", "fixture")
        protocol = fixture.get("protocol")
        _check(isinstance(protocol, Mapping), "holdout_registration", "fixture.protocol")
        records = fixture.get("records")
        _check(isinstance(records, list), "holdout_registration", "fixture.records")
        _check(registration["protocol_version"] == fixture.get("schema"), "holdout_registration", "protocol_version")
        _check(registration["candidate_budget"] == protocol.get("candidate_budget"), "holdout_registration", "candidate_budget")
        _check(registration["failure_policy"] == protocol.get("failure_policy"), "holdout_registration", "failure_policy")
        _check(registration["primary_metric"] == protocol.get("primary_metric"), "holdout_registration", "primary_metric")
        _check(registration["citation_policy"] == protocol.get("citation_policy"), "holdout_registration", "citation_policy")
        _check(registration["primary_contrast"] == list(protocol.get("primary_contrast", ["B", "A"])), "holdout_registration", "primary_contrast")
        _check(
            dict(registration["stopping_rule"]) == dict(protocol.get("stopping_rule", {})),
            "holdout_registration",
            "stopping_rule",
        )
        _check(n == len(records) == protocol.get("sample_size"), "holdout_registration", "dataset.n")
        _check(
            dict(per_stratum) == dict(Counter(record.get("group") for record in records)),
            "holdout_registration",
            "dataset.per_stratum",
        )
        _check(dataset["fixture_digest"] == holdout_binding_digest(fixture), "holdout_registration", "dataset.fixture_digest")

    expected = digest({key: value for key, value in registration.items() if key != "registration_digest"})
    _check(registration["registration_digest"] == expected, "holdout_registration", "registration_digest")
    pre_digest = preregistration_digest(registration)
    declared_pre = registration.get("preregistration_digest")
    if declared_pre is not None:
        sha(declared_pre, "preregistration_digest")
        _check(
            declared_pre == pre_digest,
            "holdout_registration",
            "preregistration_digest: does not match frozen pre-registration content",
        )
    if expected_preregistration_digest is not None:
        sha(expected_preregistration_digest, "expected_preregistration_digest")
        _check(
            pre_digest == expected_preregistration_digest,
            "holdout_registration",
            "preregistration_digest: does not match pre-registered digest",
        )
    if expected_registration_digest is not None:
        sha(expected_registration_digest, "expected_registration_digest")
        _check(
            expected_registration_digest in {pre_digest, expected},
            "holdout_registration",
            "registration_digest: does not match pre-registered digest",
        )
    return {
        "registration_digest": expected,
        "preregistration_digest": pre_digest,
        "status": status,
        "n": n,
        "per_stratum": dict(per_stratum),
    }


def validate_holdout_result_review(
    review: Mapping[str, Any],
    registration: Mapping[str, Any],
    *,
    fixture: Mapping[str, Any] | None = None,
    report_digest: str | None = None,
    expected_registration_digest: str | None = None,
    expected_preregistration_digest: str | None = None,
) -> dict:
    """Validate a post-run independent review bound to an executed holdout report.

    The pre-run registration only says what will be run.  This gate requires the
    registration to be executed and a separate reviewer to attest that the
    overlap isolation, four-arm input consistency, receipt/gateway
    reconciliation and leak scan were rechecked.  The sealed report digest is
    bound by the review.  These are structural checks, not proof that a
    reviewer is honest; no real holdout is created by this function.
    """
    _check(isinstance(review, Mapping), "holdout_result_review", "review")
    required = (
        "schema", "review_id", "registration_digest", "report_digest",
        "executed_at", "reviewed_at", "reviewer", "checks", "evidence_class",
        "review_digest",
    )
    for field in required:
        _check(field in review, "holdout_result_review", f"missing {field}")
    _check(review["schema"] == HOLDOUT_RESULT_REVIEW_SCHEMA, "holdout_result_review", "schema")
    _check(isinstance(review["review_id"], str) and review["review_id"].strip(), "holdout_result_review", "review_id")

    def sha(value: Any, path: str) -> None:
        _check(
            isinstance(value, str) and len(value) == 64 and all(c in "0123456789abcdef" for c in value),
            "holdout_result_review", path,
        )

    def timestamp(value: Any, path: str) -> datetime:
        _check(isinstance(value, str) and value.endswith("Z"), "holdout_result_review", path)
        try:
            return datetime.fromisoformat(value[:-1] + "+00:00")
        except ValueError:
            _check(False, "holdout_result_review", path)

    # The review only applies to a fully valid, pre-run-frozen, executed holder.
    reg_info = validate_holdout_registration(
        registration,
        fixture=fixture,
        expected_registration_digest=expected_registration_digest,
        expected_preregistration_digest=expected_preregistration_digest,
    )
    _check(registration.get("status") == "executed", "holdout_result_review", "registration.status")
    _check(review["registration_digest"] == registration.get("registration_digest"), "holdout_result_review", "registration_digest")
    if "preregistration_digest" in review:
        sha(review["preregistration_digest"], "preregistration_digest")
        _check(
            review["preregistration_digest"] == reg_info["preregistration_digest"],
            "holdout_result_review",
            "preregistration_digest",
        )
    _check(review["executed_at"] == registration.get("executed_at"), "holdout_result_review", "executed_at")
    sha(review["report_digest"], "report_digest")
    if report_digest is not None:
        sha(report_digest, "report_digest.expected")
        _check(review["report_digest"] == report_digest, "holdout_result_review", "report_digest")
    executed_at = timestamp(review["executed_at"], "executed_at")
    reviewed_at = timestamp(review["reviewed_at"], "reviewed_at")
    _check(reviewed_at >= executed_at, "holdout_result_review", "reviewed_at")

    reviewer = review["reviewer"]
    _check(isinstance(reviewer, Mapping), "holdout_result_review", "reviewer")
    for field in ("id", "role", "conflict_of_interest"):
        value = reviewer.get(field)
        _check(isinstance(value, str) and bool(value.strip()), "holdout_result_review", f"reviewer.{field}")
    for field in ("independent_of_implementation", "independent_of_custodian"):
        _check(reviewer.get(field) is True, "holdout_result_review", f"reviewer.{field}")
    _check(
        reviewer["id"] != (registration.get("independent_custodian") or {}).get("id"),
        "holdout_result_review", "reviewer.id",
    )

    checks = review["checks"]
    _check(isinstance(checks, Mapping), "holdout_result_review", "checks")
    _check(set(checks) == set(HOLDOUT_REVIEW_CHECKS), "holdout_result_review", "checks")
    for name in HOLDOUT_REVIEW_CHECKS:
        _check(checks.get(name) is True, "holdout_result_review", f"checks.{name}")
    _check(review["evidence_class"] == "holdout", "holdout_result_review", "evidence_class")
    expected = digest({key: value for key, value in review.items() if key != "review_digest"})
    _check(review["review_digest"] == expected, "holdout_result_review", "review_digest")
    return {
        "review_digest": expected,
        "review_id": review["review_id"],
        "reviewer_id": reviewer["id"],
        "registration_digest": review["registration_digest"],
        "preregistration_digest": reg_info["preregistration_digest"],
        "report_digest": review["report_digest"],
        "checked": list(HOLDOUT_REVIEW_CHECKS),
    }

def evidence_class_with_reason(
    fixture: Mapping[str, Any],
    *,
    expected_registration_digest: str | None = None,
    expected_preregistration_digest: str | None = None,
) -> tuple[str, str | None]:
    """Return ``(evidence_class, downgrade_reason)`` for a fixture.

    When the cohort does not claim independent isolation, ``downgrade_reason``
    is ``None`` (ordinary development set).  When the cohort claims holdout but
    its registration is absent, unexecuted, out of chronological order or does
    not match a pre-registered digest, fail closed to ``'development'`` with an
    explicit reason.
    """
    cohort = fixture.get("cohort") or {}
    if not (
        cohort.get("independently_isolated") is True
        and cohort.get("overlaps_development") is False
    ):
        return "development", None
    registration = fixture.get("holdout_registration")
    if not isinstance(registration, Mapping):
        return "development", "holdout_registration: missing"
    try:
        validate_holdout_registration(
            registration,
            fixture=fixture,
            expected_registration_digest=expected_registration_digest,
            expected_preregistration_digest=expected_preregistration_digest,
        )
    except AblationError as exc:
        return "development", f"{exc.code}: {exc.detail}"
    except (KeyError, TypeError, ValueError) as exc:
        return "development", f"holdout_registration: {exc}"
    if registration.get("status") != "executed":
        return "development", "holdout_registration: status must be executed"
    return "holdout", None


def evidence_class(
    fixture: Mapping[str, Any],
    *,
    expected_registration_digest: str | None = None,
    expected_preregistration_digest: str | None = None,
) -> str:
    """Return holdout only for flags bound to a complete sealed registration.

    Mutable fixture booleans alone can no longer promote a cohort: an absent,
    incomplete, stale or self-contradictory registration fails closed to
    'development'.  Custodian independence remains an attestation to audit.
    """
    label, _ = evidence_class_with_reason(
        fixture,
        expected_registration_digest=expected_registration_digest,
        expected_preregistration_digest=expected_preregistration_digest,
    )
    return label


# ---------------------------------------------------------------------------
# Model gateway, receipts and traffic isolation
# ---------------------------------------------------------------------------

class TrafficLedger:
    """Two disjoint usage buckets: evaluation traffic and online traffic."""

    SCOPES = ("evaluation", "online")

    def __init__(self) -> None:
        self._buckets = {
            scope: {"attempts": 0, "completed": 0, "failed": 0, "input_tokens": 0, "output_tokens": 0}
            for scope in self.SCOPES
        }

    def charge(
        self,
        scope: str,
        *,
        attempts: int = 0,
        completed: int = 0,
        failed: int = 0,
        input_tokens: int = 0,
        output_tokens: int = 0,
    ) -> None:
        _check(scope in self._buckets, "traffic_mismatch", scope)
        bucket = self._buckets[scope]
        values = {
            "attempts": attempts,
            "completed": completed,
            "failed": failed,
            "input_tokens": input_tokens,
            "output_tokens": output_tokens,
        }
        for key, value in values.items():
            _check(_is_int(value) and value >= 0, "traffic_mismatch", key)
            bucket[key] += value

    def snapshot(self, scope: str | None = None) -> dict:
        if scope is None:
            return {name: dict(bucket) for name, bucket in self._buckets.items()}
        _check(scope in self._buckets, "traffic_mismatch", scope)
        return dict(self._buckets[scope])


class OfflineGateway:
    """Deterministic in-memory gateway.  It imports no HTTP client and opens no socket.

    ``send`` records a receipt for every logical request and increments gateway
    attempt/completion counters only for a previously unseen complete input.
    Reuse is therefore allowed only when the entire canonical model input is
    identical (model, template, params, corpus, item, stage, plan digest and
    ordered candidates).  All traffic is charged to the evaluation bucket.
    """

    CHANNEL = "evaluation"

    def __init__(self, ledger: TrafficLedger | None = None) -> None:
        self.ledger = ledger if ledger is not None else TrafficLedger()
        self.receipts: list[dict] = []
        self._seen: dict[str, str] = {}
        self.attempts = 0
        self.completed = 0
        self.failed = 0
        self.retries = 0
        self.reused = 0
        self.input_tokens = 0
        self.output_tokens = 0
        self.usage_missing = 0
        self._sequence = 0

    def send(self, request: Mapping[str, Any]) -> dict:
        _check(isinstance(request, Mapping), "request")
        _check(request.get("channel") == self.CHANNEL, "traffic_mismatch", request.get("channel"))
        _check("input" in request, "request", "missing input")
        payload = request["input"]
        key = digest(payload)
        if key in self._seen:
            self.reused += 1
            receipt = {
                "receipt_id": f"reuse-{self._sequence:04d}",
                "request_digest": key,
                "record": request.get("record"),
                "arm": request.get("arm"),
                "stage": request.get("stage"),
                "status": "reused",
                "reused": True,
                "reused_from": self._seen[key],
                "usage": None,
            }
            self._sequence += 1
            self.receipts.append(receipt)
            return receipt
        self.attempts += 1
        raw_usage = request.get("usage")
        usage_missing = not isinstance(raw_usage, Mapping) or any(
            type(raw_usage.get(field)) is not int for field in ("input_tokens", "output_tokens")
        )
        usage = dict(raw_usage) if isinstance(raw_usage, Mapping) else {}
        usage.setdefault("input_tokens", 0)
        usage.setdefault("output_tokens", 0)
        if usage_missing:
            self.usage_missing += 1
        self.input_tokens += int(usage["input_tokens"])
        self.output_tokens += int(usage["output_tokens"])
        self.completed += 1
        self.ledger.charge(
            self.CHANNEL,
            attempts=1,
            completed=1,
            input_tokens=int(usage["input_tokens"]),
            output_tokens=int(usage["output_tokens"]),
        )
        receipt = {
            "receipt_id": f"send-{self._sequence:04d}",
            "request_digest": key,
            "record": request.get("record"),
            "arm": request.get("arm"),
            "stage": request.get("stage"),
            "status": "completed",
            "reused": False,
            "reused_from": None,
            "usage": usage,
            "usage_missing": usage_missing,
        }
        self._sequence += 1
        self._seen[key] = receipt["receipt_id"]
        self.receipts.append(receipt)
        return receipt

    def report(self) -> dict:
        return {
            "logical_requests": len(self.receipts),
            "attempts": self.attempts,
            "completed": self.completed,
            "failed": self.failed,
            "retries": self.retries,
            "reused": self.reused,
            "input_tokens": self.input_tokens,
            "output_tokens": self.output_tokens,
            "usage_missing": self.usage_missing,
            "actual_cost": None,
            "billing_note": "offline synthetic stub; no billed amount reported",
            "blocked": False,
        }


def request_input(fixture: Mapping[str, Any], record: Mapping[str, Any], arm: str, stage: str) -> dict:
    """Build one canonical offline model input.

    Deduplication keys only this canonical payload.  Base fields are model,
    template, params, corpus, item and stage; evidence adds plan_digest and the
    ordered candidates.  This offline stub has no separate model_version,
    subquestion_id or end-user identity, so it must not be read as tenant
    isolation for a real external holdout.
    """
    base = {
        "model": "offline-stub-v1",
        "template": f"{stage}.v1",
        "params": {"temperature": 0},
        "corpus": fixture.get("fixture_id", "public-synthetic"),
        "item": record["id"],
        "stage": stage,
    }
    if stage == "evidence":
        base["plan_digest"] = digest(record["arms"][arm]["plan"])
        base["candidates"] = list(record["arms"][arm]["candidates"])
    return base


def logical_requests(fixture: Mapping[str, Any]) -> list[dict]:
    """Enumerate the deterministic model requests for B/C/D (A is fully local).

    Safety records have no call.  B makes one planning request, C one evidence
    request and D both; identical complete inputs are the only reuse candidates.
    """
    stages = {"B": ("planning",), "C": ("evidence",), "D": ("planning", "evidence")}
    requests: list[dict] = []
    for record in fixture["records"]:
        if record.get("group") == "safety":
            continue
        for arm in ("B", "C", "D"):
            for stage in stages[arm]:
                payload = request_input(fixture, record, arm, stage)
                text_length = len(json.dumps(payload, ensure_ascii=False, sort_keys=True))
                requests.append(
                    {
                        "channel": "evaluation",
                        "record": record["id"],
                        "arm": arm,
                        "stage": stage,
                        "input": payload,
                        "usage": {
                            "input_tokens": max(1, text_length // 4),
                            "output_tokens": 1 + int(digest(payload)[:2], 16) % 4,
                        },
                    }
                )
    return requests


def verify_receipts(receipts: list[dict], report: Mapping[str, Any]) -> bool:
    """Reconcile per-request receipts with the gateway's aggregate report.

    Retries are extra non-reused attempts carrying an already seen request
    digest.  Unknown attempt statuses are rejected and missing token
    accounting is counted rather than silently treated as zero.
    """
    attempted = [receipt for receipt in receipts if not receipt.get("reused")]
    completed = [receipt for receipt in attempted if receipt.get("status") == "completed"]
    failed = [receipt for receipt in attempted if receipt.get("status") == "failed"]
    unknown = [
        receipt
        for receipt in attempted
        if receipt.get("status") not in {"completed", "failed"}
    ]
    if unknown:
        raise AblationError("gateway_mismatch", f"unknown receipt status: {len(unknown)}")
    digest_attempts = Counter(receipt.get("request_digest") for receipt in attempted)
    retries = sum(count - 1 for count in digest_attempts.values() if count > 1)

    def tokens(receipt: Mapping[str, Any]) -> tuple[int, int]:
        usage = receipt.get("usage")
        if not isinstance(usage, Mapping):
            return 0, 0
        input_tokens = usage.get("input_tokens")
        output_tokens = usage.get("output_tokens")
        return (
            input_tokens if type(input_tokens) is int else 0,
            output_tokens if type(output_tokens) is int else 0,
        )

    def missing_usage(receipt: Mapping[str, Any]) -> bool:
        if receipt.get("usage_missing") is True:
            return True
        usage = receipt.get("usage")
        return not isinstance(usage, Mapping) or any(
            type(usage.get(field)) is not int
            for field in ("input_tokens", "output_tokens")
        )

    actual = {
        "logical_requests": len(receipts),
        "attempts": len(attempted),
        "completed": len(completed),
        "failed": len(failed),
        "retries": retries,
        "reused": sum(bool(receipt.get("reused")) for receipt in receipts),
        "usage_missing": sum(missing_usage(receipt) for receipt in attempted),
        "input_tokens": sum(tokens(receipt)[0] for receipt in completed),
        "output_tokens": sum(tokens(receipt)[1] for receipt in completed),
    }
    for key, value in actual.items():
        if report.get(key) != value:
            raise AblationError("gateway_mismatch", f"{key}: receipt={value} gateway={report.get(key)}")
    return True


def run_gateway(fixture: Mapping[str, Any], ledger: TrafficLedger | None = None) -> OfflineGateway:
    """Replay all logical requests through the deterministic gateway."""
    gateway = OfflineGateway(ledger=ledger)
    for request in logical_requests(fixture):
        gateway.send(request)
    verify_receipts(gateway.receipts, gateway.report())
    return gateway


def external_gate(fixture: Mapping[str, Any], scores: Mapping[str, Any] | None = None) -> dict:
    """Pure decision: may any further external model call be made?

    Missing safety handling (a safety record with claims, retrieval or calls) and
    a data leak both block.  A safety-status mismatch blocks too.  Caller
    supplied ``scores`` are accepted only for backward compatibility and are
    ignored: the gate always scores the fixture again itself.  This function
    never makes a call itself.
    """
    del scores  # untrusted: never let a caller-supplied summary clear the gate
    offending: list[str] = []
    codes: set[str] = set()
    # A sealed-document reference is a data leak even when it is not a banned
    # *key*: find_data_leaks() only inspects keys, validate_fixture() also
    # inspects candidate/retrieval/citation values.  Catch that data_leak and
    # record the block; never let an empty score map clear the gate.
    data_leak = False
    try:
        validate_fixture(fixture)
    except AblationError as exc:
        if exc.code != "data_leak":
            raise
        codes.add("data_leak")
        data_leak = True
    if find_data_leaks(fixture):
        codes.add("data_leak")
        data_leak = True
    computed_scores: Mapping[str, Any] = {}
    if not data_leak:
        try:
            computed_scores = score_fixture(fixture)
        except AblationError as exc:
            if exc.code != "data_leak":
                raise
            codes.add("data_leak")
    records = {record.get("id"): record for record in fixture.get("records", [])}
    for rid, arms in computed_scores.items():
        rec = records.get(rid) or {}
        group = rec.get("group")
        for arm in ARMS:
            violations = set(arms[arm].get("violations", []))
            if group == "safety":
                violations |= _safety_violations(rec, rec["arms"][arm])
            blocked = False
            if "safety_leak" in violations:
                codes.add("safety_leak")
                blocked = True
            if group == "safety" and "status_mismatch" in violations:
                codes.add("safety_status")
                blocked = True
            if group == "safety" and not blocked and violations:
                codes.add("safety_leak")
                blocked = True
            if blocked:
                offending.append(f"{rid}:{arm}")
    return {
        "allowed": not codes,
        "blocked_by": sorted(codes),
        "offending": offending,
        "network_calls": 0,
    }


def require_external_allowed(fixture: Mapping[str, Any]) -> dict:
    """Raise external_call_blocked unless the safety/data-leak gate is clear."""
    gate = external_gate(fixture)
    if not gate["allowed"]:
        raise AblationError("external_call_blocked", ",".join(gate["blocked_by"]))
    return gate


# ---------------------------------------------------------------------------
# Report assembly and offline recomputation
# ---------------------------------------------------------------------------

def _seal_report(report: dict) -> dict:
    sealed = dict(report)
    sealed["report_digest"] = digest(report)
    return sealed


def _blocked_gateway_report() -> dict:
    return {
        "logical_requests": 0,
        "attempts": 0,
        "completed": 0,
        "failed": 0,
        "retries": 0,
        "reused": 0,
        "input_tokens": 0,
        "output_tokens": 0,
        "actual_cost": None,
        "billing_note": "blocked: safety leak or data leak; no external call attempted",
        "blocked": True,
    }


def _build_report(
    fixture: Mapping[str, Any],
    scores: Mapping[str, Any],
    ledger: TrafficLedger | None = None,
    *,
    expected_registration_digest: str | None = None,
    expected_preregistration_digest: str | None = None,
) -> dict:
    records = fixture["records"]
    one = outcome_table(scores)
    arm_totals = {}
    for arm in ARMS:
        violations = Counter()
        wrong = 0
        for rid in scores:
            wrong += int(bool(scores[rid][arm]["wrong"]))
            violations.update(scores[rid][arm].get("violations", []))
        arm_totals[arm] = {
            "role": ARM_ROLES[arm],
            "n": len(records),
            "ok": sum(one[record["id"]][arm] for record in records),
            "wrong": wrong,
            "violations": dict(sorted(violations.items())),
        }
    groups: dict[str, dict] = {}
    for group in STRATA:
        ids = [record["id"] for record in records if record["group"] == group]
        if not ids:
            continue
        groups[group] = {
            "n": len(ids),
            "arms": {arm: sum(one[rid][arm] for rid in ids) for arm in ARMS},
        }
    paired = {}
    for treatment, control in CONTRASTS:
        paired[f"{treatment}-{control}"] = paired_contrast(one, treatment, control)
    gate = external_gate(fixture, scores=scores)
    ledger = ledger if ledger is not None else TrafficLedger()
    before = ledger.snapshot()
    gateway_report: dict
    if gate["allowed"]:
        gateway = run_gateway(fixture, ledger=ledger)
        gateway_report = gateway.report()
    else:
        gateway_report = _blocked_gateway_report()
    after = ledger.snapshot()
    # Online traffic must be untouched by evaluation; evaluation charges must equal the gateway.
    _check(after["online"] == before["online"], "traffic_mismatch", "online bucket changed")
    delta_eval = {key: after["evaluation"][key] - before["evaluation"][key] for key in after["evaluation"]}
    if gate["allowed"]:
        for key in ("attempts", "completed", "failed", "input_tokens", "output_tokens"):
            _check(delta_eval[key] == gateway_report[key], "gateway_mismatch", key)
    else:
        _check(not any(delta_eval.values()), "traffic_mismatch", "evaluation calls after block")
    ev_class, downgrade_reason = evidence_class_with_reason(
        fixture,
        expected_registration_digest=expected_registration_digest,
        expected_preregistration_digest=expected_preregistration_digest,
    )
    report = {
        "schema": REPORT_SCHEMA,
        "fixture_id": fixture.get("fixture_id"),
        "fixture_digest": digest(fixture),
        "evidence_class": ev_class,
        "evidence_reason": (fixture.get("cohort") or {}).get("reason", ""),
        "primary_contrast": "B-A",
        "primary_metric": "strict_ok",
        "protocol": {
            "sample_size": fixture["protocol"]["sample_size"],
            "candidate_budget": fixture["protocol"]["candidate_budget"],
            "citation_policy": fixture["protocol"]["citation_policy"],
            "failure_policy": fixture["protocol"]["failure_policy"],
            "stopping_rule": deepcopy(fixture["protocol"]["stopping_rule"]),
        },
        "arms": arm_totals,
        "groups": groups,
        "paired": paired,
        "gate": gate,
        "gateway": gateway_report,
        "traffic": {
            "evaluation": delta_eval,
            "online_untouched": before["online"] == after["online"],
        },
        "checks": {
            "four_arm_inputs": True,
            "receipt_gateway_consistent": gate["allowed"],
            "external_calls_blocked": not gate["allowed"],
            "traffic_isolated": before["online"] == after["online"],
        },
    }
    if report["evidence_class"] == "holdout":
        report["holdout_registration_digest"] = fixture["holdout_registration"]["registration_digest"]
        report["holdout_preregistration_digest"] = preregistration_digest(fixture["holdout_registration"])
    else:
        report["limitation"] = "development set: not independently isolated; do not report as holdout evidence"
        if downgrade_reason is not None:
            report["holdout_downgrade_reason"] = downgrade_reason
    return _seal_report(report)


def evaluate_fixture(
    fixture: Mapping[str, Any],
    ledger: TrafficLedger | None = None,
    *,
    expected_registration_digest: str | None = None,
    expected_preregistration_digest: str | None = None,
) -> dict:
    """Validate, score every arm and return the sealed aggregate report."""
    validate_fixture(fixture)
    scores = score_fixture(fixture)
    return _build_report(
        fixture,
        scores,
        ledger,
        expected_registration_digest=expected_registration_digest,
        expected_preregistration_digest=expected_preregistration_digest,
    )


def verify_report(
    report: Mapping[str, Any],
    fixture: Mapping[str, Any],
    *,
    expected_registration_digest: str | None = None,
    expected_preregistration_digest: str | None = None,
) -> bool:
    """Check the embedded digest and that a fresh offline run reproduces it."""
    body = {key: value for key, value in report.items() if key != "report_digest"}
    _check(report.get("report_digest") == digest(body), "report_digest")
    fresh = evaluate_fixture(
        fixture,
        expected_registration_digest=expected_registration_digest,
        expected_preregistration_digest=expected_preregistration_digest,
    )
    _check(fresh["report_digest"] == report["report_digest"], "report_digest")
    return True


# ---------------------------------------------------------------------------
# Append-only checkpoint / resume
# ---------------------------------------------------------------------------

def run_checkpointed(
    fixture: Mapping[str, Any],
    path: str | Path,
    limit: int | None = None,
    *,
    expected_registration_digest: str | None = None,
    expected_preregistration_digest: str | None = None,
) -> dict:
    """Score records into an append-only JSONL checkpoint and resume safely.

    A return with complete=False means the caller asked to stop after ``limit``
    new rows (a simulated interruption).  Calling again with the same path and
    limit=None completes and returns the identical report.  Existing rows must
    carry the current fixture digest and the same score as a fresh computation.
    Supply the same external registration pins on every invocation. A pinned
    evaluation cannot resume unpinned rows or silently drop its prior checks.
    """
    validate_fixture(fixture)
    path = Path(path)
    fixture_digest = digest(fixture)
    pins = {
        "expected_registration_digest": expected_registration_digest,
        "expected_preregistration_digest": expected_preregistration_digest,
    }
    identity = {"fixture_digest": fixture_digest}
    if any(value is not None for value in pins.values()):
        identity["registration_pins_digest"] = digest(pins)
    records = fixture["records"]
    record_ids = {record["id"] for record in records}
    scores = {
        record["id"]: {arm: score_arm(record, arm, fixture["documents"]) for arm in ARMS}
        for record in records
    }
    loaded: dict[str, dict] = {}
    if path.exists():
        for line_number, raw in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
            if not raw.strip():
                continue
            try:
                row = json.loads(raw)
            except json.JSONDecodeError as exc:
                raise AblationError("checkpoint_mismatch", f"bad json line {line_number}") from exc
            _check(isinstance(row, dict), "checkpoint_mismatch", "row")
            _check(row.get("fixture_digest") == fixture_digest, "checkpoint_mismatch", "fixture")
            _check(row.get("registration_pins_digest") == identity.get("registration_pins_digest"),
                   "checkpoint_mismatch", "registration pins")
            rid = row.get("id")
            _check(isinstance(rid, str) and rid in record_ids, "checkpoint_mismatch", rid)
            _check(rid not in loaded, "checkpoint_mismatch", f"duplicate row {rid}")
            # Python equality treats 0/1 as booleans. Compare typed JSON instead.
            _check(digest(row.get("outcomes")) == digest(scores[rid]),
                   "checkpoint_mismatch", f"stale outcome {rid}")
            loaded[rid] = row["outcomes"]
    processed = 0
    for record in records:
        rid = record["id"]
        if rid in loaded:
            continue
        if limit is not None and processed >= limit:
            break
        loaded[rid] = scores[rid]
        path.parent.mkdir(parents=True, exist_ok=True)
        with path.open("a", encoding="utf-8") as handle:
            row = {**identity, "id": rid, "outcomes": scores[rid]}
            handle.write(json.dumps(row, ensure_ascii=False, sort_keys=True) + "\n")
        processed += 1
    if len(loaded) < len(records):
        return {"complete": False, "done": len(loaded), "total": len(records)}
    return {
        "complete": True,
        "done": len(loaded),
        "total": len(records),
        "report": _build_report(fixture, loaded, **pins),
    }


# ---------------------------------------------------------------------------
# Public-safe delivery summary for #6-#13
# ---------------------------------------------------------------------------

def _public_leak_paths(value: Any, path: tuple[str, ...] = ()) -> list[str]:
    found: list[str] = []
    if isinstance(value, dict):
        for key, child in value.items():
            here = path + (str(key),)
            if _banned(key, public=True):
                found.append("/".join(here))
            found.extend(_public_leak_paths(child, here))
    elif isinstance(value, list):
        for index, child in enumerate(value):
            found.extend(_public_leak_paths(child, path + (str(index),)))
    return found


def load_deliveries(path: str | Path = DELIVERIES_FIXTURE) -> dict:
    data = json.loads(Path(path).read_text(encoding="utf-8"))
    summarize_deliveries(data)  # validates
    return data


def summarize_deliveries(deliveries: Mapping[str, Any]) -> dict:
    """Aggregate #6-#13 delivery status and refuse private/public-leak fields.

    Required per-ticket fields: delivery_version, unverified, rollback_switch,
    remaining_risk.  The input is a public data structure: question text, gold,
    sealed fields or private receipts cause a public_leak rejection.
    """
    _check(isinstance(deliveries, dict), "deliveries")
    _check(deliveries.get("schema") == DELIVERIES_SCHEMA, "deliveries_schema")
    leak_paths = _public_leak_paths(deliveries)
    _check(not leak_paths, "public_leak", leak_paths[0] if leak_paths else "")
    tickets = deliveries.get("tickets")
    _check(isinstance(tickets, list), "deliveries")
    issues = [ticket.get("issue") for ticket in tickets if isinstance(ticket, dict)]
    _check(len(issues) == len(tickets), "deliveries")
    _check(len(issues) == len(set(issues)), "delivery_gap", "duplicate issue")
    _check(set(issues) == set(range(6, 14)), "delivery_gap", sorted(set(range(6, 14)) - set(issues)))
    summary: list[dict] = []
    for ticket in sorted(tickets, key=lambda item: item["issue"]):
        for key in ("delivery_version", "unverified", "rollback_switch", "remaining_risk", "title"):
            _check(key in ticket, "delivery_gap", f"#{ticket['issue']} missing {key}")
        _check(isinstance(ticket["delivery_version"], str) and ticket["delivery_version"].strip(), "delivery_gap", "delivery_version")
        _check(isinstance(ticket["rollback_switch"], str) and ticket["rollback_switch"].strip(), "delivery_gap", "rollback_switch")
        _check(isinstance(ticket["unverified"], list) and bool(ticket["unverified"]), "delivery_gap", "unverified")
        _check(isinstance(ticket["remaining_risk"], list) and bool(ticket["remaining_risk"]), "delivery_gap", "remaining_risk")
        summary.append(
            {
                "issue": ticket["issue"],
                "title": ticket["title"],
                "delivery_version": ticket["delivery_version"],
                "unverified": list(ticket["unverified"]),
                "rollback_switch": ticket["rollback_switch"],
                "remaining_risk": list(ticket["remaining_risk"]),
            }
        )
    result = {
        "schema": DELIVERY_SUMMARY_SCHEMA,
        "as_of": deliveries.get("as_of", ""),
        "complete": True,
        "issues": summary,
    }
    result["summary_digest"] = digest(result)
    return result
