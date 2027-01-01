"""Offline target/role audit. Score only after all four predictions are frozen."""
from collections import Counter, defaultdict
from copy import deepcopy

from benchmarks.e2.contracts import PlanningProposal
from benchmarks.e2_run import replay


def proposed(local, receipt):
    """Uncalibrated choices, bound to the exact local input, for reporting only."""
    if not receipt or receipt["local"] != local:
        return None
    raw = receipt["planning"].get("proposal")
    if not raw:
        return None
    try:
        suggestion = PlanningProposal.model_validate(raw)
    except ValueError:
        return None
    if len(suggestion.units) != len(local):
        return None
    rows = deepcopy(local)
    for row, unit in zip(rows, suggestion.units, strict=True):
        if len(row["mentions"]) != len(unit.roles):
            return None
        row["antecedent"] = unit.antecedent
        for mention, role in zip(row["mentions"], unit.roles, strict=True):
            mention[3] = role.role
        row["targets"] = list(dict.fromkeys(
            m[2] for m in row["mentions"] if m[3] in ("target", "comparison")
        )) if unit.disposition == "resolve" else []
    return rows


def expected(rows, gold):
    """Exact per-question target and role checks including spans and order."""
    if len(rows) != len(gold.units):
        return False, False
    targets, roles = True, True
    inherited = []
    for idx, (row, unit) in enumerate(zip(rows, gold.units, strict=True)):
        if (row["text_hash"] != replay.digest(unit.text)
                or [m[:3] for m in row["mentions"]] != [
                    [m.start, m.end, m.entity] for m in unit.mentions]):
            return False, False
        current = row["targets"][:]
        prior = row["antecedent"]
        if prior is not None:
            if type(prior) is not int or not 0 <= prior < idx:
                return False, False
            current = list(dict.fromkeys(current + inherited[prior]))
        inherited.append(current)
        targets &= current == unit.targets
        roles &= (prior == unit.antecedent
                  and [m[3] for m in row["mentions"]] == [m.role for m in unit.mentions])
    return targets, targets and roles


class Audit:
    def __init__(self):
        self.stages = defaultdict(Counter)
        self.failures = defaultdict(Counter)
        self.transitions = Counter()

    def add(self, gold, result, measured):
        if not measured["ok"]:
            self.failures[gold.group][measured["stage"]] += 1
        if gold.status != "answered":
            return
        raw = result["proposal"]
        for name, rows in (("local", result["local"]), ("proposal", raw),
                           ("validated", result["bound"])):
            if rows is None:
                continue
            target, roles = expected(rows, gold)
            self.stages[name].update(n=1, targets=int(target), roles=int(roles))
            if raw is not None and name != "proposal":
                self.stages[name + "_paired"].update(n=1, targets=int(target), roles=int(roles))
        actual = measured["actual_targets"]
        self.stages["retrieval"].update(n=1, targets=int(actual))
        if raw is not None:
            self.stages["retrieval_paired"].update(n=1, targets=int(actual))
        bound, _ = expected(result["bound"], gold)
        if bound and not actual:
            self.transitions["correct_plan_missing_or_changed"] += 1
        elif not bound and actual:
            self.transitions["recovered_at_retrieval"] += 1
        if measured["clarify"]:
            self.transitions["clarify_on_answerable"] += 1
        if measured["overridden"]:
            self.transitions["nonempty_target_override"] += 1
