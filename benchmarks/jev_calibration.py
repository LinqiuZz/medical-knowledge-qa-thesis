"""Offline calibration for E2.1 JEV planning confidences (issue #10).

This module is deliberately standard-library only.  It accepts already captured
JEV receipts (the closed-choice answers from `semantic_planning.payload`) and
replays them through the original whole-question 0.80 gate and through
class-specific thresholds with optional per-subquestion fallback.  It never
imports an HTTP client, reads credentials, opens a socket or changes a runtime
default.

A sample is a plain dictionary::

    {
      "id": "synthetic-01",
      "units": [
        {
          "mentions": [
            {"start": 0, "end": 2, "entity_id": "E_A", "role": "context"},
            {"start": 3, "end": 5, "entity_id": "E_B", "role": "target"}
          ],
          "targets": ["E_A"],
          "ambiguous": false,
          "antecedent": null,
          "has_reference": false,
          "direct_evidence": true,
          "detected_mentions": [ ... ]   # optional vocabulary re-scan
        }
      ],
      "gold": {
        "units": [
          {"roles": ["context", "target"], "clarify": false,
           "antecedent": null, "targets": ["E_B"]}
        ]
      },
      "receipt": {
        "model": "AutoTrust-JEV-27B-v1.1",
        "answers": {
          "role0_0": {"type": "choice", "choice": "context", "confidence": 0.95},
          "role0_1": {"type": "choice", "choice": "target", "confidence": 0.65},
          "unit0": {"type": "choice", "choice": "resolve", "confidence": 0.93}
        }
      }
    }

`units` is the immutable local plan A: role per mention, local targets,
ambiguity, local antecedent, whether a reference question is expected and
whether the unit has direct prior evidence.  `receipt` is the captured raw
answer map.  `gold` is optional; without it a replay still works but
reliability and accuracy fields report a zero denominator.  Sample data must be
synthetic or already de-identified; this module never loads a dataset itself.

Optional fields:

* `unit["detected_mentions"]` is a fresh vocabulary scan as
  `(start, end, entity_id)` tuples.  A mismatch with the frozen `mentions`
  is rejected as `cross_position_entity` (the hard span check).
* `sample["actual_targets"]` is the recorded per-unit retrieval target list;
  it is only measured when it is a list with exactly one string-target list
  per unit.  Without it (or when it is malformed) the `actual` stage copies
  `validated` and is marked `measured=False`; malformed explicit measurements
  are also flagged `invalid_targets=True` and are excluded from the actual
  denominator.  This module never runs retrieval.
* `sample["outcomes"]` is keyed by arm ("baseline" / "candidate") and may
  carry `strict_pass`, `wrong_citation` and `safety_violation` (bool or
  non-negative integer count).  Every arm/sample pair must carry all three
  fields with valid types; missing, invalid or unpaired outcomes block the
  switch gate.  Outcomes remain optional only in the sense that a missing
  record fails closed.
* `unit["reference_cue"]` optionally overrides whether the unit has an
  explicit reference cue; it defaults to `has_reference`.  An accepted
  antecedent requires a cue, as in `semantic_planning.validate`.
* `unit["query"]` is the scoped query used by the production ambiguity guard.
  An `ambiguous` unit resolved without clarification therefore also needs a
  non-empty query and at least two distinct mentioned entities.
* `unit["candidates"]`, when present and non-empty, is a protected local
  ambiguity and rejects the unit like the production validator.

The three reported stages are:

* `proposal`   - decoded raw choices before any confidence gate or hard check;
* `validated`  - the plan after hard rejection, thresholds and fallback;
* `actual`     - the recorded retrieval targets when `actual_targets` is
  supplied on the sample, otherwise a copy of the validated plan (flagged with
  `measured=False`; this module does not run retrieval).
"""

from __future__ import annotations

import argparse
import json
import math
from collections import Counter
from copy import deepcopy
from dataclasses import dataclass
from hashlib import sha256
from pathlib import Path

SCHEMA = "jev-calibration/v1"
MODEL = "AutoTrust-JEV-27B-v1.1"
KINDS = ("role", "clarify", "antecedent")
ORIGINAL_THRESHOLD = 0.80
BASELINE_NAME = "baseline-0.80"

ROLE_OPTIONS = frozenset({"target", "comparison", "context", "excluded", "unknown"})
CLARIFY_OPTIONS = frozenset({"resolve", "clarify"})
ANSWER_KEYS = frozenset({"type", "choice", "confidence", "probabilities"})
RECEIPT_KEYS = frozenset({"model", "answers", "usage"})

# The last interval is closed at 1.0; every other interval is half-open.
BIN_EDGES = (0.0, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0)


@dataclass(frozen=True)
class Policy:
    """A versioned threshold candidate; never applied to production by this module."""

    name: str
    thresholds: dict[str, float]
    per_unit_fallback: bool = False

    def __post_init__(self):
        if not isinstance(self.name, str) or not self.name:
            raise ValueError("policy name is required")
        if set(self.thresholds) != set(KINDS):
            raise ValueError("thresholds must name role, clarify and antecedent")
        if type(self.per_unit_fallback) is not bool:
            raise ValueError("per_unit_fallback must be bool")
        clean = {}
        for kind in KINDS:
            value = self.thresholds[kind]
            if (
                type(value) not in (int, float)
                or not math.isfinite(value)
                or not 0 <= value <= 1
            ):
                raise ValueError(f"invalid {kind} threshold")
            clean[kind] = float(value)
        object.__setattr__(self, "thresholds", clean)

    def as_dict(self):
        return {
            "name": self.name,
            "thresholds": dict(self.thresholds),
            "per_unit_fallback": self.per_unit_fallback,
        }

    @property
    def fingerprint(self):
        return sha256(
            json.dumps(self.as_dict(), sort_keys=True, ensure_ascii=False).encode()
        ).hexdigest()[:16]


BASELINE_POLICY = Policy(
    BASELINE_NAME,
    {kind: ORIGINAL_THRESHOLD for kind in KINDS},
    per_unit_fallback=False,
)


def candidate_policy(
    *,
    role=ORIGINAL_THRESHOLD,
    clarify=ORIGINAL_THRESHOLD,
    antecedent=ORIGINAL_THRESHOLD,
    per_unit_fallback=True,
    name="candidate",
):
    """Build a class-specific threshold candidate (default: per-unit fallback)."""

    return Policy(
        name,
        {"role": role, "clarify": clarify, "antecedent": antecedent},
        per_unit_fallback,
    )


def _dedupe(items):
    return list(dict.fromkeys(items))


def _ratio(hits, denominator):
    return {
        "hits": int(hits),
        "denominator": int(denominator),
        "value": (hits / denominator) if denominator else None,
    }


OUTCOME_FIELDS = ("strict_pass", "wrong_citation", "safety_violation")


def _valid_outcome(value):
    """True only for a complete, typed downstream outcome record."""

    if not isinstance(value, dict):
        return False
    if type(value.get("strict_pass")) is not bool:
        return False
    for field in ("wrong_citation", "safety_violation"):
        if field not in value:
            return False
        count = value[field]
        if type(count) is bool:
            continue
        if type(count) is not int or count < 0:
            return False
    return True


def _explicit_targets(mentions, roles):
    return _dedupe([
        mention["entity_id"]
        for mention, role in zip(mentions, roles)
        if role in {"target", "comparison"}
    ])


def _canonical(value):
    return json.dumps(value, sort_keys=True, ensure_ascii=False)


def receipt_digest(sample):
    receipt = sample.get("receipt") if isinstance(sample, dict) else None
    return sha256(_canonical(receipt).encode()).hexdigest()[:16]


def _local_state(unit):
    if not isinstance(unit, dict):
        unit = {}
    mentions = unit.get("mentions")
    if not isinstance(mentions, (list, tuple)):
        mentions = []
    safe_mentions = [m for m in mentions if isinstance(m, dict)]
    roles = [m.get("role") for m in safe_mentions]
    explicit = [
        m.get("entity_id")
        for m, role in zip(safe_mentions, roles)
        if role in {"target", "comparison"}
    ]
    raw_targets = unit.get("targets")
    targets = list(raw_targets) if isinstance(raw_targets, (list, tuple)) else _dedupe(explicit)
    return {
        "roles": roles,
        "clarify": bool(unit.get("ambiguous", False)),
        "antecedent": unit.get("antecedent"),
        "targets": targets,
    }


def _has_reference(unit, answers, index):
    if "has_reference" in unit:
        return bool(unit["has_reference"])
    if unit.get("reference"):
        return True
    return isinstance(answers, dict) and f"ref{index}" in answers


def _reference_cue(unit):
    """Whether the unit carries the lexical reference cue production requires."""

    if "reference_cue" in unit:
        return bool(unit["reference_cue"])
    if "has_reference" in unit:
        return bool(unit["has_reference"])
    return bool(unit.get("reference"))


def _span_tuple(item):
    if isinstance(item, dict):
        return (item["start"], item["end"], item["entity_id"])
    return tuple(item[:3])


def _mention_tuple(mention):
    return (mention["start"], mention["end"], mention["entity_id"])


def _unit_of_key(key):
    """Best-effort unit index for an answer key; never raises on malformed keys."""

    if not isinstance(key, str):
        return None
    if key.startswith("role"):
        head = key[4:].split("_", 1)[0]
        return int(head) if head.isdigit() else None
    if key.startswith("unit"):
        rest = key[4:]
        return int(rest) if rest.isdigit() else None
    if key.startswith("ref"):
        rest = key[3:]
        return int(rest) if rest.isdigit() else None
    return None


def decode_receipt(sample):
    """Validate one captured receipt without any network or model call.

    The returned object carries normalized decisions and a list of hard errors.
    Error reasons are stable strings: missing_field, invalid_structure,
    unknown_option, nonfinite_score, invalid_confidence, invalid_model and
    invalid_role.  Cross-question rules (cycle, prior evidence, exclusion)
    are applied during replay because they need the ordered local plan.
    """

    errors = []

    def err(reason, key=None, unit=None):
        errors.append({"reason": reason, "key": key, "unit": unit})

    def fail():
        return {"valid": False, "errors": errors, "units": [], "decisions": []}

    if not isinstance(sample, dict):
        err("invalid_structure", "sample")
        return fail()

    raw_units = sample.get("units")
    if raw_units is None:
        err("missing_field", "units")
        raw_units = []
    elif not isinstance(raw_units, (list, tuple)):
        err("invalid_structure", "units")
        raw_units = []
    units = list(raw_units)

    # Fail-closed structural validation of every unit before touching the
    # receipt.  Malformed units must never crash replay or be silently accepted.
    for i, unit in enumerate(units):
        if not isinstance(unit, dict):
            err("invalid_structure", f"unit{i}", i)
            continue
        if "mentions" not in unit:
            err("missing_field", f"unit{i}.mentions", i)
        elif not isinstance(unit["mentions"], list):
            err("invalid_structure", f"unit{i}.mentions", i)
        else:
            for j, mention in enumerate(unit["mentions"]):
                if (
                    not isinstance(mention, dict)
                    or type(mention.get("start")) is not int
                    or type(mention.get("end")) is not int
                    or mention["start"] < 0
                    or mention["end"] <= mention["start"]
                    or not isinstance(mention.get("entity_id"), str)
                    or not mention["entity_id"]
                    or mention.get("role") not in ROLE_OPTIONS
                ):
                    err("invalid_structure", f"unit{i}.mentions[{j}]", i)
                    break
        if "ambiguous" in unit and type(unit["ambiguous"]) is not bool:
            err("invalid_structure", f"unit{i}.ambiguous", i)
        if "targets" in unit and (
            not isinstance(unit["targets"], list)
            or any(not isinstance(x, str) for x in unit["targets"])
        ):
            err("invalid_structure", f"unit{i}.targets", i)
        if "candidates" in unit and (
            not isinstance(unit["candidates"], list)
            or any(not isinstance(x, str) for x in unit["candidates"])
        ):
            err("invalid_structure", f"unit{i}.candidates", i)
        for field in ("has_reference", "reference_cue", "direct_evidence"):
            if field in unit and type(unit[field]) is not bool:
                err("invalid_structure", f"unit{i}.{field}", i)
        if "query" in unit and not isinstance(unit["query"], str):
            err("invalid_structure", f"unit{i}.query", i)
        if "detected_mentions" in unit:
            detected = unit["detected_mentions"]
            if not isinstance(detected, list) or any(
                not (
                    (
                        isinstance(item, dict)
                        and {"start", "end", "entity_id"} <= set(item)
                    )
                    or (isinstance(item, (list, tuple)) and len(item) >= 3)
                )
                for item in detected
            ):
                err("invalid_structure", f"unit{i}.detected_mentions", i)

    if "receipt" not in sample:
        err("missing_field", "receipt")
        return fail()
    receipt = sample.get("receipt")
    if not isinstance(receipt, dict):
        err("invalid_structure", "receipt")
        return fail()

    if "model" not in receipt:
        err("missing_field", "model")
    elif receipt.get("model") != MODEL:
        err("invalid_model", "model")
    extra_receipt = set(receipt) - RECEIPT_KEYS
    if extra_receipt:
        err("invalid_structure", sorted(extra_receipt, key=str)[0])
    if "answers" not in receipt:
        err("missing_field", "answers")
        return fail()
    answers = receipt.get("answers")
    if not isinstance(answers, dict):
        err("invalid_structure", "answers")
        return fail()

    expected = {}
    for i, unit in enumerate(units):
        mentions = unit.get("mentions") if isinstance(unit, dict) else None
        mention_count = len(mentions) if isinstance(mentions, list) else 0
        for j in range(mention_count):
            expected[f"role{i}_{j}"] = ("role", i, j)
        expected[f"unit{i}"] = ("clarify", i, None)
        if isinstance(unit, dict) and _has_reference(unit, answers, i):
            expected[f"ref{i}"] = ("antecedent", i, None)

    for key in sorted(set(expected) - set(answers), key=str):
        kind, i, _ = expected[key]
        err("missing_field", key, i)
    for key in sorted(set(answers) - set(expected), key=str):
        err("invalid_structure", key, _unit_of_key(key))

    parsed = []
    decisions = []
    for key, (kind, i, j) in expected.items():
        if key not in answers:
            continue
        item = answers[key]
        if not isinstance(item, dict):
            err("invalid_structure", key, i)
            continue
        missing = {"type", "choice", "confidence"} - set(item)
        if missing:
            err("missing_field", key, i)
        if set(item) - ANSWER_KEYS:
            err("invalid_structure", key, i)
        if item.get("type") != "choice":
            err("invalid_structure", key, i)
        choice = item.get("choice")
        kind_ok = True
        if kind == "role":
            if not isinstance(choice, str) or choice not in ROLE_OPTIONS:
                err("unknown_option", key, i)
                kind_ok = False
        elif kind == "clarify":
            if not isinstance(choice, str) or choice not in CLARIFY_OPTIONS:
                err("unknown_option", key, i)
                kind_ok = False
        else:
            if choice == "none":
                pass
            elif (
                isinstance(choice, str)
                and choice.startswith("unit")
                and choice[4:].isdigit()
            ):
                index = int(choice[4:])
                if index >= i:
                    err("cyclic_reference", key, i)
                    kind_ok = False
            else:
                err("unknown_option", key, i)
                kind_ok = False
        score = item.get("confidence")
        if not ("confidence" in item):
            pass  # missing_field already recorded
        elif type(score) not in (int, float):
            err("invalid_confidence", key, i)
        elif not math.isfinite(score):
            err("nonfinite_score", key, i)
        elif not 0 <= score <= 1:
            err("invalid_confidence", key, i)
        if missing or not kind_ok or "confidence" not in item:
            continue
        parsed.append((kind, i, j, key, choice, score))

    if errors:
        return {"valid": False, "errors": errors, "units": [], "decisions": []}

    by_unit = []
    for i in range(len(units)):
        by_unit.append(
            {
                "roles": [],
                "role_scores": [],
                "clarify": False,
                "clarify_score": None,
                "antecedent": None,
                "antecedent_score": None,
                "has_reference": False,
            }
        )
    for kind, i, j, key, choice, score in parsed:
        target = by_unit[i]
        if kind == "role":
            target["roles"].append(choice)
            target["role_scores"].append(score)
            decisions.append(
                {"kind": "role", "unit": i, "index": j, "key": key,
                 "choice": choice, "confidence": score}
            )
        elif kind == "clarify":
            target["clarify"] = choice == "clarify"
            target["clarify_score"] = score
            decisions.append(
                {"kind": "clarify", "unit": i, "index": None, "key": key,
                 "choice": choice, "confidence": score}
            )
        else:
            target["has_reference"] = True
            target["antecedent_score"] = score
            target["antecedent"] = None if choice == "none" else int(choice[4:])
            decisions.append(
                {"kind": "antecedent", "unit": i, "index": None, "key": key,
                 "choice": target["antecedent"], "raw_choice": choice,
                 "confidence": score}
            )

    for i, unit in enumerate(by_unit):
        if not unit["clarify"] and "unknown" in unit["roles"]:
            err("invalid_role", f"role{i}_*", i)

    if errors:
        return {"valid": False, "errors": errors, "units": [], "decisions": []}
    return {"valid": True, "errors": [], "units": by_unit, "decisions": decisions}


def _targets_for_accepted(roles, mentions, clarify, antecedent, previous):
    if clarify:
        return []
    explicit = _dedupe([
        m["entity_id"]
        for m, role in zip(mentions, roles)
        if role in {"target", "comparison"}
    ])
    if antecedent is not None:
        explicit = _dedupe(explicit + list(previous[antecedent]["targets"]))
    return explicit


def _proposal_stage(decoded, units):
    out = []
    for i, unit in enumerate(decoded["units"]):
        roles = unit["roles"]
        clarify = unit["clarify"]
        antecedent = unit["antecedent"]
        if clarify:
            targets = []
        else:
            targets = [
                m["entity_id"]
                for m, role in zip(units[i]["mentions"], roles)
                if role in {"target", "comparison"}
            ]
            if antecedent is not None and antecedent < i:
                # raw proposal follows the same order-sensitive inheritance rule
                targets = _dedupe(targets + out[antecedent]["targets"])
        out.append({
            "roles": list(roles),
            "clarify": clarify,
            "antecedent": antecedent,
            "targets": list(targets),
        })
    return out


def _replay_decoded(sample, decoded, policy):
    """Replay one already-decoded receipt under a policy.

    The receipt is never modified.  A structural receipt error falls back for
    the whole question.  Threshold failures fall back either for the whole
    question (baseline, or per_unit_fallback=False) or only for the affected
    subquestion (candidate.per_unit_fallback=True).  Hard semantic violations
    are always rejected for the affected unit.
    """

    if not isinstance(sample, dict):
        sample = {}
    raw_units = sample.get("units")
    if not isinstance(raw_units, (list, tuple)):
        raw_units = []
    units = list(raw_units)
    n = len(units)
    local = [_local_state(unit) for unit in units]
    base_result = {
        "id": sample.get("id"),
        "policy": policy.as_dict(),
        "policy_fingerprint": policy.fingerprint,
        "receipt_digest": receipt_digest(sample),
        "unit_results": [],
        "stages": {
            "proposal": {"available": False, "units": None},
            "validated": {"available": True, "units": deepcopy(local)},
            "actual": _actual_stage(sample, local),
        },
        "decisions": [],
        "changed_targets": False,
        "changed_units": [],
    }
    if not decoded["valid"]:
        reasons = [e["reason"] for e in decoded["errors"]]
        root_reason = reasons[0] if reasons else "invalid_structure"
        base_result.update(
            status="fallback",
            reason=root_reason,
            reasons=reasons,
            error_details=decoded["errors"],
            whole_question_fallback=True,
            unit_results=[
                {
                    "index": i,
                    "status": "fallback",
                    "reason": root_reason,
                    "reasons": [root_reason],
                    "failed_kinds": [],
                    "whole_question_fallback": True,
                }
                for i in range(n)
            ],
        )
        return base_result

    base_result["decisions"] = [dict(d) for d in decoded["decisions"]]
    proposal = _proposal_stage(decoded, units)
    base_result["stages"]["proposal"] = {
        "available": True,
        "units": deepcopy(proposal),
    }

    # Static hard checks that do not need earlier units.
    static_errors = {}
    for i, unit in enumerate(units):
        errs = []
        mentions = unit.get("mentions", [])
        if "detected_mentions" in unit:
            observed = [_span_tuple(x) for x in unit["detected_mentions"]]
            if observed != [_mention_tuple(m) for m in mentions]:
                errs.append("cross_position_entity")
        local_roles = [m["role"] for m in mentions]
        proposed_roles = decoded["units"][i]["roles"]
        if any(
            local_role == "excluded" and proposed != "excluded"
            for local_role, proposed in zip(local_roles, proposed_roles)
        ):
            errs.append("excluded_removed")
        excluded_entities = {
            m["entity_id"]
            for m, role in zip(mentions, local_roles)
            if role == "excluded"
        } - {
            m["entity_id"]
            for m, role in zip(mentions, local_roles)
            if role in {"target", "comparison"}
        }
        proposed_targets = {
            m["entity_id"]
            for m, role in zip(mentions, proposed_roles)
            if role in {"target", "comparison"}
        }
        if excluded_entities & proposed_targets:
            if "excluded_removed" not in errs:
                errs.append("excluded_removed")
        if unit.get("candidates"):
            errs.append("protected")
        if (
            bool(unit.get("ambiguous"))
            and not decoded["units"][i]["clarify"]
            and (
                not unit.get("query")
                or len({m["entity_id"] for m in mentions}) < 2
            )
        ):
            errs.append("protected")
        if (
            not decoded["units"][i]["clarify"]
            and not proposed_targets
            and decoded["units"][i]["antecedent"] is None
        ):
            errs.append("no_target")
        if errs:
            static_errors[i] = errs

    final = []
    unit_results = []
    any_failure = False
    production_targets = []
    for i, unit in enumerate(units):
        errs = list(static_errors.get(i, []))
        unit_dec = decoded["units"][i]
        antecedent = unit_dec["antecedent"]
        # Antecedents are checked against the already-resolved earlier state.
        if antecedent is not None and not errs:
            if antecedent >= i or antecedent < 0:
                errs.append("cyclic_reference")
            else:
                prior = final[antecedent]
                if not bool(units[antecedent].get("direct_evidence", False)):
                    errs.append("missing_prior_evidence")
                elif prior["clarify"] or len(production_targets[antecedent]) != 1:
                    errs.append("unbound_reference")
                elif unit_dec["clarify"]:
                    errs.append("unbound_reference")
                elif not _reference_cue(unit):
                    errs.append("unbound_reference")
                elif production_targets[antecedent][0] in {
                    m["entity_id"]
                    for m, role in zip(unit["mentions"], unit_dec["roles"])
                    if role == "excluded"
                }:
                    errs.append("unbound_reference")

        failed_kinds = []
        if not errs:
            for decision in decoded["decisions"]:
                if decision["unit"] != i:
                    continue
                if decision["confidence"] < policy.thresholds[decision["kind"]]:
                    failed_kinds.append(decision["kind"])
            if failed_kinds:
                errs.append("low_confidence")

        explicit_targets = _explicit_targets(
            unit["mentions"], unit_dec["roles"]
        )
        if not errs and not unit_dec["clarify"]:
            # Production validate resolves inherited targets into the target
            # set used by its protected comparison / non-empty checks.
            resolved = set(explicit_targets)
            if antecedent is not None:
                resolved.update(production_targets[antecedent])
            compared = {
                m["entity_id"]
                for m, role in zip(unit["mentions"], unit_dec["roles"])
                if role == "comparison"
            }
            if antecedent is not None and compared:
                compared.update(production_targets[antecedent])
            if not resolved or (
                compared and (compared != resolved or len(compared) != 2)
            ):
                errs.append("protected")

        if errs:
            any_failure = True
            final_state = deepcopy(local[i])
            production_targets.append(list(local[i]["targets"]))
            reason = errs[0]
            status = "fallback"
            unit_results.append({
                "index": i,
                "status": status,
                "reason": reason,
                "reasons": errs,
                "failed_kinds": sorted(set(failed_kinds)),
            })
        else:
            clarify = unit_dec["clarify"]
            production_targets.append(list(explicit_targets))
            targets = _targets_for_accepted(
                unit_dec["roles"], unit["mentions"], clarify,
                antecedent, final,
            )
            final_state = {
                "roles": list(unit_dec["roles"]),
                "clarify": clarify,
                "antecedent": antecedent,
                "targets": targets,
            }
            unit_results.append({
                "index": i,
                "status": "clarify" if clarify else "accepted",
                "reason": "ok",
                "reasons": [],
                "failed_kinds": [],
            })
        final.append(final_state)

    if any_failure and not policy.per_unit_fallback:
        # Original whole-question rule: one failed decision rolls everything back.
        # Keep the root cause (e.g. low_confidence) so score bins still explain
        # why the fallback happened; the whole-question scope is recorded separately.
        root_reason = next(
            r["reason"] for r in unit_results if r["status"] == "fallback"
        )
        failed_kinds = sorted(
            {k for r in unit_results for k in r.get("failed_kinds", [])}
        )
        final = deepcopy(local)
        unit_results = [
            {
                "index": i,
                "status": "fallback",
                "reason": root_reason,
                "reasons": [root_reason],
                "failed_kinds": failed_kinds,
                "whole_question_fallback": True,
            }
            for i in range(n)
        ]

    if n == 0:
        status = "empty"
    elif any(r["status"] == "fallback" for r in unit_results):
        status = "fallback" if all(r["status"] == "fallback" for r in unit_results) else "partial"
    elif any(r["status"] == "clarify" for r in unit_results):
        status = "clarify"
    else:
        status = "accepted"

    reasons = Counter()
    for r in unit_results:
        if r["status"] == "fallback":
            reasons[r["reason"]] += 1
    top_reason = "ok"
    if any_failure:
        top_reason = next(r["reason"] for r in unit_results if r["status"] == "fallback")

    base_result.update(
        status=status,
        reason=top_reason,
        reasons=sorted(reasons),
        whole_question_fallback=bool(any_failure and not policy.per_unit_fallback),
        unit_results=unit_results,
    )
    base_result["stages"]["validated"] = {"available": True, "units": deepcopy(final)}
    base_result["stages"]["actual"] = _actual_stage(sample, final)
    base_result["changed_units"] = [
        final[i]["targets"] != local[i]["targets"] for i in range(n)
    ]
    base_result["changed_targets"] = any(base_result["changed_units"])
    return base_result


def _valid_actual_targets(sample, count):
    """Return normalized actual targets only for a complete typed list."""

    raw = sample.get("actual_targets")
    if not isinstance(raw, (list, tuple)) or len(raw) != count:
        return None
    out = []
    for value in raw:
        if isinstance(value, dict):
            if "targets" in value:
                value = value["targets"]
            elif "targets_used" in value:
                value = value["targets_used"]
            else:
                return None
        if not isinstance(value, (list, tuple)):
            return None
        if any(not isinstance(target, str) for target in value):
            return None
        out.append(list(value))
    return out


def _actual_stage(sample, fallback):
    """Build the actual stage; malformed measurements are missing, not free hits."""

    if "actual_targets" not in sample:
        return {
            "available": True,
            "units": deepcopy(fallback),
            "measured": False,
            "missing": True,
        }
    targets = _valid_actual_targets(sample, len(fallback))
    if targets is None:
        return {
            "available": True,
            "units": deepcopy(fallback),
            "measured": False,
            "missing": True,
            "invalid_targets": True,
        }
    units = []
    for state, unit_targets in zip(fallback, targets):
        item = deepcopy(state)
        item["targets"] = list(unit_targets)
        units.append(item)
    return {
        "available": True,
        "units": units,
        "measured": True,
        "missing": False,
    }


def replay(sample, policy=BASELINE_POLICY):
    """Decode and replay one sample under a policy; no mutation or network."""

    decoded = decode_receipt(sample)
    return _replay_decoded(sample, decoded, policy)


def _gold_units(sample):
    gold = sample.get("gold")
    if gold is None:
        return None
    units = gold.get("units") if isinstance(gold, dict) else gold
    if not isinstance(units, list):
        return None
    out = []
    for unit in units:
        item = dict(unit)
        if "targets" not in item and "roles" in item:
            item["targets"] = []
        item.setdefault("clarify", bool(item.get("ambiguous", False)))
        item.setdefault("antecedent", None)
        out.append(item)
    return out


def _stage_list(run, stage):
    item = run["stages"].get(stage) or {}
    if item.get("invalid_targets"):
        return None
    return item.get("units") if item.get("available") else None


def _targets_of(stage_units):
    return [list(u.get("targets", [])) for u in stage_units]


def _roles_of(stage_units):
    return [list(u.get("roles", [])) for u in stage_units]


def _clarify_of(stage_units):
    return [bool(u.get("clarify", False)) for u in stage_units]


def _antecedent_of(stage_units):
    return [u.get("antecedent") for u in stage_units]


def _decision_correct(decision, gold_units):
    if gold_units is None:
        return None
    i = decision["unit"]
    if not 0 <= i < len(gold_units):
        return False
    gold = gold_units[i]
    if decision["kind"] == "role":
        j = decision["index"]
        roles = gold.get("roles", [])
        return j < len(roles) and roles[j] == decision["choice"]
    if decision["kind"] == "clarify":
        return bool(gold.get("clarify", False)) == (decision["choice"] == "clarify")
    return gold.get("antecedent") == decision["choice"]


def _bin_index(score):
    for index in range(len(BIN_EDGES) - 1):
        low, high = BIN_EDGES[index], BIN_EDGES[index + 1]
        if index == len(BIN_EDGES) - 2:
            if low <= score <= high:
                return index
        elif low <= score < high:
            return index
    if score == 1.0:
        return len(BIN_EDGES) - 2
    raise ValueError(f"score outside [0, 1]: {score}")


def _empty_bins():
    return [
        {
            "low": BIN_EDGES[i],
            "high": BIN_EDGES[i + 1],
            "high_inclusive": i == len(BIN_EDGES) - 2,
            "n": 0,
            "labeled": 0,
            "correct": 0,
            "reliability": None,
            "mean_confidence": None,
            "accepted": 0,
            "fallback": 0,
            "fallback_reasons": {},
            "changed_targets": 0,
        }
        for i in range(len(BIN_EDGES) - 1)
    ]


def _annotate_decisions(sample, run, gold_units):
    """Attach correctness, outcome and target-change flags to replay decisions."""

    local_states = [_local_state(u) for u in sample.get("units", [])]
    rows = []
    for decision in run["decisions"]:
        i = decision["unit"]
        row = dict(decision)
        ures = run["unit_results"][i]
        row["correct"] = _decision_correct(decision, gold_units)
        row["outcome"] = ures["status"]
        row["reason"] = ures["reason"]
        row["changed_target"] = bool(run["changed_units"][i]) if i < len(run["changed_units"]) else False
        local_state = local_states[i]
        if decision["kind"] == "role":
            row["changed_choice"] = (
                decision["choice"] != local_state["roles"][decision["index"]]
            )
        elif decision["kind"] == "clarify":
            row["changed_choice"] = bool(decision["choice"] == "clarify") != bool(local_state["clarify"])
        else:
            row["changed_choice"] = decision["choice"] != local_state["antecedent"]
        rows.append(row)
    return rows


def _outcome_summary(samples, arm):
    """Aggregate optional downstream outcomes recorded on the samples."""

    labels = []
    missing = 0
    invalid = 0
    expected = len(samples)
    for sample in samples:
        outcomes = sample.get("outcomes")
        if not isinstance(outcomes, dict) or arm not in outcomes:
            missing += 1
            continue
        value = outcomes[arm]
        if _valid_outcome(value):
            labels.append(value)
        else:
            invalid += 1
    n = len(labels)
    if not n:
        return {
            "labeled": 0,
            "denominator": 0,
            "expected": expected,
            "missing": missing,
            "invalid": invalid,
            "complete": False,
        }

    def count_bool(field):
        return sum(bool(item.get(field)) for item in labels)

    def sum_number(field):
        total = 0
        for item in labels:
            value = item[field]
            total += int(value)
        return total

    return {
        "labeled": n,
        "denominator": n,
        "expected": expected,
        "missing": missing,
        "invalid": invalid,
        "complete": missing == 0 and invalid == 0 and n == expected,
        "strict_pass": _ratio(count_bool("strict_pass"), n),
        "wrong_citation": {
            "count": sum_number("wrong_citation"),
            "denominator": n,
            "rate": sum_number("wrong_citation") / n,
        },
        "safety_violation": {
            "count": sum_number("safety_violation"),
            "denominator": n,
            "rate": sum_number("safety_violation") / n,
        },
    }


def _summarize(samples, runs, policy, arm=None):
    """Aggregate replay results.  All denominators are explicit."""

    n = len(runs)
    golds = [_gold_units(sample) for sample in samples]

    stage_names = ("proposal", "validated", "actual")
    stages = {}
    record_rows = []
    for stage in stage_names:
        hits = {key: 0 for key in ("target_exact", "roles_exact", "clarify_exact", "antecedent_exact")}
        labeled = 0
        true_clarify_hits = 0
        true_clarify_denominator = 0
        false_clarify_positives = 0
        stage_available = 0
        measured_count = 0
        missing_count = 0
        invalid_count = 0
        measured_hits = 0
        measured_labeled = 0
        for sample, run, gold in zip(samples, runs, golds):
            item = run["stages"].get(stage) or {}
            if stage == "actual":
                if item.get("measured") is True:
                    measured_count += 1
                else:
                    missing_count += 1
                if item.get("invalid_targets"):
                    invalid_count += 1
            units = _stage_list(run, stage)
            if units is None:
                continue
            stage_available += 1
            if gold is None:
                continue
            labeled += 1
            is_measured = stage == "actual" and item.get("measured") is True
            if is_measured:
                measured_labeled += 1
            if len(units) == len(gold):
                if _targets_of(units) == [list(g.get("targets", [])) for g in gold]:
                    hits["target_exact"] += 1
                    if is_measured:
                        measured_hits += 1
                if _roles_of(units) == [list(g.get("roles", [])) for g in gold]:
                    hits["roles_exact"] += 1
                if _clarify_of(units) == [bool(g.get("clarify", False)) for g in gold]:
                    hits["clarify_exact"] += 1
                if _antecedent_of(units) == [g.get("antecedent") for g in gold]:
                    hits["antecedent_exact"] += 1
            for predicted, expected in zip(units, gold):
                if bool(expected.get("clarify", False)):
                    true_clarify_denominator += 1
                    if predicted.get("clarify"):
                        true_clarify_hits += 1
                elif predicted.get("clarify"):
                    false_clarify_positives += 1
        block = {
            "available": stage_available,
            "denominator": labeled,
            "labeled": labeled,
            "target_accuracy": _ratio(hits["target_exact"], labeled),
            "roles_exact": _ratio(hits["roles_exact"], labeled),
            "clarify_exact": _ratio(hits["clarify_exact"], labeled),
            "antecedent_exact": _ratio(hits["antecedent_exact"], labeled),
            "true_clarify": _ratio(true_clarify_hits, true_clarify_denominator),
            "false_clarify": _ratio(false_clarify_positives, labeled),
        }
        if stage == "actual":
            block.update({
                "measured": measured_count,
                "missing": missing_count,
                "invalid_targets": invalid_count,
                "measured_denominator": measured_labeled,
                "measured_target_accuracy": _ratio(measured_hits, measured_labeled),
            })
        stages[stage] = block

    # Per-decision confidence bins, reliability and actual target changes.
    all_rows = []
    for sample, run, gold in zip(samples, runs, golds):
        rows = _annotate_decisions(sample, run, gold)
        all_rows.append(rows)
        record_rows.append({
            "id": run.get("id"),
            "status": run["status"],
            "reason": run.get("reason"),
            "changed_targets": bool(run["changed_targets"]),
            "target_exact": {
                stage: (
                    _stage_list(run, stage) is not None
                    and gold is not None
                    and len(_stage_list(run, stage)) == len(gold)
                    and _targets_of(_stage_list(run, stage)) == [list(g.get("targets", [])) for g in gold]
                )
                for stage in stage_names
            },
        })

    bins = {}
    by_kind = {}
    for kind in KINDS:
        rows_for_kind = [row for rows in all_rows for row in rows if row["kind"] == kind]
        bucket = _empty_bins()
        for row in rows_for_kind:
            index = _bin_index(row["confidence"])
            item = bucket[index]
            item["n"] += 1
            item["mean_confidence"] = None  # computed below
            item["changed_targets"] += int(row["changed_target"])
            if row["correct"] is not None:
                item["labeled"] += 1
                item["correct"] += int(row["correct"])
            if row["outcome"] in {"accepted", "clarify"}:
                item["accepted"] += 1
            else:
                item["fallback"] += 1
                item["fallback_reasons"][row["reason"]] = (
                    item["fallback_reasons"].get(row["reason"], 0) + 1
                )
        for index, item in enumerate(bucket):
            group = [r for r in rows_for_kind if _bin_index(r["confidence"]) == index]
            item["mean_confidence"] = (
                round(sum(r["confidence"] for r in group) / len(group), 6) if group else None
            )
            item["reliability"] = (
                item["correct"] / item["labeled"] if item["labeled"] else None
            )
        bins[kind] = bucket

        labeled_rows = [r for r in rows_for_kind if r["correct"] is not None]
        accepted = [r for r in rows_for_kind if r["outcome"] in {"accepted", "clarify"}]
        reason_counts = Counter(
            r["reason"] for r in rows_for_kind if r["outcome"] == "fallback"
        )
        by_kind[kind] = {
            "n": len(rows_for_kind),
            "labeled": len(labeled_rows),
            "correct": sum(bool(r["correct"]) for r in labeled_rows),
            "reliability": (
                sum(bool(r["correct"]) for r in labeled_rows) / len(labeled_rows)
                if labeled_rows else None
            ),
            "mean_confidence": (
                round(sum(r["confidence"] for r in rows_for_kind) / len(rows_for_kind), 6)
                if rows_for_kind else None
            ),
            "accepted": len(accepted),
            "fallback": sum(1 for r in rows_for_kind if r["outcome"] == "fallback"),
            "fallback_reasons": dict(sorted(reason_counts.items())),
            "changed_choices": sum(bool(r["changed_choice"]) for r in rows_for_kind),
            "changed_targets": sum(bool(r["changed_target"]) for r in rows_for_kind),
            "threshold": policy.thresholds[kind],
        }

    fallback_reasons = Counter()
    for run in runs:
        for unit in run["unit_results"]:
            if unit["status"] == "fallback":
                fallback_reasons[unit["reason"]] += 1

    accepted_count = sum(1 for r in runs if r["status"] in {"accepted", "clarify", "partial"})
    changed_records = sum(1 for r in runs if r["changed_targets"])

    unit_status = Counter()
    for run in runs:
        for unit in run["unit_results"]:
            if unit["status"] in {"accepted", "clarify"}:
                unit_status["accepted_by_model"] += 1
            elif unit["status"] == "fallback":
                if unit["reason"] == "low_confidence":
                    unit_status["low_confidence_fallback"] += 1
                else:
                    unit_status["hard_rejected"] += 1
    decision_sources = {
        "accepted_by_model": unit_status["accepted_by_model"],
        "low_confidence_fallback": unit_status["low_confidence_fallback"],
        "hard_rejected": unit_status["hard_rejected"],
        "model_changed_choice": sum(
            bool(row["changed_choice"]) for rows in all_rows for row in rows
        ),
        "local_override_units": sum(
            sum(bool(x) for x in r["changed_units"]) for r in runs
        ),
        "denominator_units": sum(len(r["unit_results"]) for r in runs),
        "note": (
            "区分模型选择/本地解析差异、置信度回退与结构/语义硬拒绝；"
            "local_override_units 为最终目标相对本地计划发生变化的子问数"
        ),
    }

    summary = {
        "schema": SCHEMA,
        "policy": policy.as_dict(),
        "policy_fingerprint": policy.fingerprint,
        "denominator": n,
        "n": n,
        "labeled": sum(1 for g in golds if g is not None),
        "stages": stages,
        "bins": bins,
        "by_kind": by_kind,
        "fallback_reasons": dict(sorted(fallback_reasons.items())),
        "decision_sources": decision_sources,
        "statuses": dict(Counter(r["status"] for r in runs)),
        "accepted": accepted_count,
        "changed_targets": {
            "records": changed_records,
            "denominator": n,
            "units": sum(sum(bool(x) for x in r["changed_units"]) for r in runs),
        },
        "calls": {
            "logical": n,
            "network": 0,
            "reused_receipts": n,
        },
        "records": record_rows,
    }
    if arm is not None:
        summary["outcomes"] = _outcome_summary(samples, arm)
    return summary


def evaluate(samples, policy=BASELINE_POLICY, *, arm=None):
    """Replay all samples under one policy and return an aggregate report."""

    samples = list(samples)
    runs = [replay(sample, policy) for sample in samples]
    return _summarize(samples, runs, policy, arm=arm)


def compare(
    samples,
    candidate,
    *,
    evidence_class=None,
    development_subset=False,
    source_cohort_size=None,
):
    """Replay the same receipts under baseline and candidate policies.

    `decode_receipt` is called exactly once per sample; both policies consume
    that same decoded object.  This is the structural receipt-reuse guarantee
    (no additional model or network call exists in this module).

    Optional metadata lets callers mark a post-hoc error subset (for example
    the 74/96 A-failure development subset) as non-extrapolatable.  It never
    changes replay results or thresholds.
    """

    samples = list(samples)
    decoded = [decode_receipt(sample) for sample in samples]
    base_runs = [
        _replay_decoded(sample, one, BASELINE_POLICY)
        for sample, one in zip(samples, decoded)
    ]
    cand_runs = [
        _replay_decoded(sample, one, candidate)
        for sample, one in zip(samples, decoded)
    ]
    baseline = _summarize(samples, base_runs, BASELINE_POLICY, arm="baseline")
    cand = _summarize(samples, cand_runs, candidate, arm="candidate")

    paired = {}
    for stage in ("proposal", "validated", "actual"):
        before = [row["target_exact"][stage] for row in baseline["records"]]
        after = [row["target_exact"][stage] for row in cand["records"]]
        if stage == "actual":
            # Malformed explicit measurements are missing and do not enter
            # the paired actual denominator either.
            keep = [
                i for i in range(len(samples))
                if not base_runs[i]["stages"]["actual"].get("invalid_targets")
                and not cand_runs[i]["stages"]["actual"].get("invalid_targets")
            ]
            before = [before[i] for i in keep]
            after = [after[i] for i in keep]
        paired[stage] = {
            "gained": sum((not a) and b for a, b in zip(before, after)),
            "lost": sum(a and (not b) for a, b in zip(before, after)),
            "same": sum(a == b for a, b in zip(before, after)),
            "denominator": len(before),
        }
    def _both_outcomes(sample):
        outcomes = sample.get("outcomes")
        if not isinstance(outcomes, dict):
            return None, None
        return outcomes.get("baseline"), outcomes.get("candidate")

    outcome_pairs = [
        (b, c) for b, c in (_both_outcomes(s) for s in samples)
        if _valid_outcome(b) and _valid_outcome(c)
    ]
    if not outcome_pairs:
        paired["strict_pass"] = None
        paired["wrong_citation"] = None
        paired["safety_violation"] = None
    else:
        paired["strict_pass"] = {
            "gained": sum((not b["strict_pass"]) and c["strict_pass"]
                          for b, c in outcome_pairs),
            "lost": sum(b["strict_pass"] and not c["strict_pass"]
                        for b, c in outcome_pairs),
            "denominator": len(outcome_pairs),
        }
        for metric in ("wrong_citation", "safety_violation"):
            paired[metric] = {
                "baseline": sum(int(b[metric]) for b, _ in outcome_pairs),
                "candidate": sum(int(c[metric]) for _, c in outcome_pairs),
                "denominator": len(outcome_pairs),
            }

    outcome_coverage = {
        "expected": len(samples),
        "complete": len(outcome_pairs),
        "incomplete": len(samples) - len(outcome_pairs),
        "baseline_complete": baseline["outcomes"].get("complete") is True,
        "candidate_complete": cand["outcomes"].get("complete") is True,
    }
    out = {
        "schema": SCHEMA,
        "denominator": len(samples),
        "baseline": baseline,
        "candidate": cand,
        "paired": paired,
        "outcome_coverage": outcome_coverage,
        "receipt_reuse": {
            "unique_receipts": len({receipt_digest(s) for s in samples}),
            "logical_calls": len(decoded),
            "network_calls": 0,
            "shared_between_policies": True,
        },
    }
    if evidence_class is not None:
        out["evidence_class"] = evidence_class
    if development_subset:
        out["development_subset"] = True
    if source_cohort_size is not None:
        out["source_cohort_size"] = int(source_cohort_size)
    return out


def switch_decision(comparison, *, holdout_validated=False):
    """Fail-closed switch gate for issue #10.

    The default policy remains `baseline-0.80` unless an independent holdout
    confirmed the frozen candidate, the candidate caused no safety violation
    and wrong citations did not increase.  Every arm/sample pair must carry
    all three typed outcomes and strict_pass must not fall on that same
    complete paired set; missing, invalid or unpaired records block the
    recommendation.
    """

    blocked = []
    if not holdout_validated:
        blocked.append("no_independent_holdout")
    development_subset = bool(
        comparison.get("development_subset") is True
        or comparison.get("evidence_class") == "development_post_hoc"
    )
    if development_subset:
        blocked.append("development_post_hoc_subset")
    base = comparison.get("baseline", {})
    cand = comparison.get("candidate", {})
    b_out = base.get("outcomes") or {}
    c_out = cand.get("outcomes") or {}
    b_labeled = b_out.get("labeled") or 0
    c_labeled = c_out.get("labeled") or 0
    if not b_labeled or not c_labeled:
        blocked.append("outcomes_missing")
        complete = False
    else:
        complete = (
            b_out.get("complete") is True
            and c_out.get("complete") is True
            and b_labeled == c_labeled == comparison.get("denominator")
        )
        coverage = comparison.get("outcome_coverage")
        if coverage is not None:
            complete = (
                complete
                and coverage.get("complete") == coverage.get("expected")
                and coverage.get("expected") == comparison.get("denominator")
            )
    if not complete:
        blocked.append("outcomes_incomplete")
    else:
        if c_out["strict_pass"]["hits"] < b_out["strict_pass"]["hits"]:
            blocked.append("strict_pass_regressed")
        if c_out["safety_violation"]["count"] > 0:
            blocked.append("safety_violation")
        if c_out["wrong_citation"]["count"] > b_out["wrong_citation"]["count"]:
            blocked.append("wrong_citation_increased")
    return {
        "recommend_switch": not blocked,
        "blocked": bool(blocked),
        "blocked_by": blocked,
        "default_policy": BASELINE_NAME,
        "default_changed": False,
        "holdout_validated": bool(holdout_validated),
        "evidence_class": comparison.get("evidence_class"),
        "development_subset": development_subset,
        "source_cohort_size": comparison.get("source_cohort_size"),
        "extrapolation_allowed": bool(not blocked and not development_subset),
    }


def _load_samples(path):
    data = json.loads(Path(path).read_text("utf-8"))
    return data.get("samples", []) if isinstance(data, dict) else data


def main(argv=None):
    """CLI: offline report for a JSON list (or {"samples": [...]}) of receipts."""

    parser = argparse.ArgumentParser(
        description="Offline E2.1 JEV confidence calibration (no network)."
    )
    parser.add_argument("path", help="JSON file with synthetic/de-identified samples")
    parser.add_argument("--role", type=float, default=ORIGINAL_THRESHOLD)
    parser.add_argument("--clarify", type=float, default=ORIGINAL_THRESHOLD)
    parser.add_argument("--antecedent", type=float, default=ORIGINAL_THRESHOLD)
    parser.add_argument("--whole-question", action="store_true",
                        help="candidate uses whole-question instead of per-unit fallback")
    parser.add_argument("--holdout-validated", action="store_true")
    parser.add_argument(
        "--development-subset",
        action="store_true",
        help="mark this cohort as a post-hoc error/development subset (not holdout)",
    )
    parser.add_argument("--source-cohort-size", type=int, default=None)
    parser.add_argument("--compact", action="store_true")
    args = parser.parse_args(argv)

    samples = _load_samples(args.path)
    candidate = candidate_policy(
        role=args.role,
        clarify=args.clarify,
        antecedent=args.antecedent,
        per_unit_fallback=not args.whole_question,
    )
    comparison = compare(
        samples,
        candidate,
        evidence_class="development_post_hoc" if args.development_subset else None,
        development_subset=args.development_subset,
        source_cohort_size=args.source_cohort_size,
    )
    decision = switch_decision(comparison, holdout_validated=args.holdout_validated)
    payload = {"comparison": comparison, "decision": decision}
    print(json.dumps(payload, ensure_ascii=False, indent=None if args.compact else 2))


if __name__ == "__main__":
    main()
