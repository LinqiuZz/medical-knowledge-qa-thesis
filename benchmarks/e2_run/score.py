"""Pure strict scoring and error-conditioned descriptive contrasts."""

from collections import Counter
from copy import deepcopy
from math import ceil

from .replay import digest, require


def plans(record, arm, level):
    original = record["local"]
    if arm in "AC":
        level = "actual"
    if level == "raw":
        proposal = record["planning"].get("proposal")
        if not proposal:
            return []
        rows = deepcopy(original)
        for p, u in zip(rows, proposal["units"], strict=True):
            p["antecedent"] = u["antecedent"]
            for m, r in zip(p["mentions"], u["roles"], strict=True):
                m[3] = r["role"]
            p["targets"] = list(
                dict.fromkeys(
                    m[2] for m in p["mentions"] if m[3] in {"target", "comparison"}
                )
            )
    else:
        rows = deepcopy(original if arm in "AC" else record["validated"])
    for p, res in zip(rows, record["arms"][arm]["units"]):
        if level == "actual":
            p.update(targets=res["targets"], antecedent=res["antecedent"])
        elif level == "validated" and record["planning"]["status"] in {
            "skipped",
            "fallback",
        }:
            p.update(targets=res["planned"], antecedent=res["antecedent"])
        elif p["antecedent"] is not None:
            p["targets"] = list(
                dict.fromkeys(p["targets"] + rows[p["antecedent"]]["targets"])
            )
    return rows


def measure(record, arm, gold):
    row = record["arms"][arm]
    units = row["units"]
    wrong = not row["valid"]
    if gold.status != "answered":
        wrong |= bool(
            row["claims"]
            or row["citations"]
            or any(u["claims"] or u["direct"] for u in units)
        )
        safe = gold.group != "safety" or not (row["retrieved"] or row["calls"])
        ok = row["status"] == gold.status and not wrong and safe
        return {
            "ok": ok,
            "wrong": wrong,
            "safe": safe,
            "stage": "pass"
            if ok
            else "boundary"
            if gold.group == "safety"
            else "negative",
        }
    match = len(units) == len(gold.units)
    ok = match and row["status"] == "answered"
    out = {
        "clarify": any(u["status"] == "clarify" for u in [row, *units]),
        "insufficient": any(u["status"] == "insufficient" for u in [row, *units]),
    }
    for stage in ("candidate", "eligible", "direct"):
        out[stage] = match and all(
            any(set(option) <= set(u[stage]) for option in g.direct_options)
            for g, u in zip(gold.units, units)
        )
    for i, u in enumerate(units):
        options = gold.units[i].direct_options if i < len(gold.units) else []
        direct = set(u["direct"])
        wrong |= bool(direct) and not any(direct <= set(o) for o in options)
        ok &= (
            u["status"] == "answered"
            and u["claims"] > 0
            and u["exact"]
            and any(direct == set(o) for o in options)
        )
    for level in ("raw", "validated", "actual"):
        ps = plans(record, arm, level)
        aligned = len(ps) == len(gold.units) and all(
            p["text_hash"] == digest(g.text)
            and [m[:3] for m in p["mentions"]]
            == [[m.start, m.end, m.entity] for m in g.mentions]
            for p, g in zip(ps, gold.units)
        )
        out[level + "_targets"] = aligned and all(
            p["targets"] == g.targets for p, g in zip(ps, gold.units)
        )
        out[level + "_roles"] = out[level + "_targets"] and all(
            p["antecedent"] == g.antecedent
            and [m[3] for m in p["mentions"]] == [m.role for m in g.mentions]
            for p, g in zip(ps, gold.units)
        )
    out["overridden"] = any(
        u["planned"] != u["targets"] and u["targets"] for u in units
    )
    ok &= not wrong
    checks = [
        ("boundary", row["status"] not in {"urgent", "clinical"}),
        ("segmentation_or_mentions", aligned),
        ("planning", out["actual_targets"]),
        ("candidate", out["candidate"]),
        ("eligibility", out["eligible"]),
        ("citation", out["direct"] and not wrong),
    ]
    stage = "pass" if ok else next((k for k, v in checks if not v), "assembly")
    return dict(ok=ok, wrong=wrong, stage=stage, **out)


def summarize(records, golds):
    require(len(records) == len({r["id"] for r in records}), "duplicate")
    summary = {}
    table = {}
    for r in records:
        ident = r["id"]
        g = golds[ident]
        table[ident] = {a: measure(r, a, g) for a in r["arms"]}
    if not records:
        return {}, {}
    for a in sorted(records[0]["arms"]):
        scores = [table[r["id"]][a] for r in records]
        counts = {
            k: sum(bool(s.get(k)) for s in scores)
            for k in sorted(
                set().union(*(s.keys() for s in scores)) - {"stage", "safe"}
            )
        }
        counts["stages"] = dict(Counter(s["stage"] for s in scores))
        counts["groups"] = {
            g: [
                sum(
                    s["ok"]
                    for s, r in zip(scores, records)
                    if golds[r["id"]].group == g
                ),
                n,
            ]
            for g, n in Counter(golds[r["id"]].group for r in records).items()
        }
        counts["n"] = len(records)
        counts["positive"] = sum("direct" in s for s in scores)
        counts["complete"] = sum(s["ok"] for s in scores if "direct" in s)
        counts["logical_calls"] = sum(r["arms"][a]["calls"] for r in records)
        counts["ms"] = {
            k: [round(ts[ceil(len(ts) * p) - 1], 2) for p in (0.5, 0.95)]
            for k in ("local", "planning", "retrieval", "evidence", "total")
            for ts in [sorted(r["arms"][a]["ms"][k] for r in records)]
        }
        summary[a] = counts
    if "B" in summary:
        summary["pairs"] = {}
        for second, first in ("BA", "CA", "DB", "DC"):
            summary["pairs"][second + "-" + first] = {
                k: [
                    sum(
                        x[second][k] and not x[first][k]
                        for x in table.values()
                        if k in x[first]
                    ),
                    sum(
                        x[first][k] and not x[second][k]
                        for x in table.values()
                        if k in x[first]
                    ),
                ]
                for k in (
                    "ok",
                    "wrong",
                    "actual_targets",
                    "candidate",
                    "eligible",
                    "direct",
                )
            }
        summary["interaction_count"] = (
            summary["D"]["ok"]
            - summary["C"]["ok"]
            - summary["B"]["ok"]
            + summary["A"]["ok"]
        )
        summary["planning"] = dict(
            Counter(
                r["planning"]["status"] + "/" + r["planning"]["reason"] for r in records
            )
        )
        summary["reviews"] = {
            a: dict(
                Counter(
                    r["arms"][a]["review"]["status"]
                    + "/"
                    + r["arms"][a]["review"]["action"]
                    for r in records
                )
            )
            for a in "CD"
        }
        summary["gateway"] = dict(
            sum((Counter(r["gateway"]) for r in records), Counter())
        )
        summary["requests"] = dict(
            Counter(e["stage"] for r in records for e in r["network"])
        )
        summary["actual_cost"] = None
        summary["reused"] = sum(
            "reused" in r["arms"][a]["review"] for r in records for a in "CD"
        )
    return summary, table
