"""Fixed-budget recovery from the already observed BM25 pool; standalone offline CLI."""

import argparse
import json
import os
import sys
from inspect import signature
from tempfile import TemporaryDirectory
from unittest.mock import patch

from app import chain, gateway, sag2, store
from benchmarks import jev_path_probe as probe
from benchmarks import sag2_pool as pool
from benchmarks.independent_v3_eval import cards_snapshot_digest


def recover(plan, anchor, ranked, initial, evidence, budget):
    if type(budget) is not int or budget <= 0 or len(initial) > sag2.INITIAL_LIMIT:
        raise ValueError("invalid budget or initial pool")
    if len(ranked) > budget or len(set(ranked)) != len(ranked):
        raise ValueError("invalid pool")
    if not plan or not plan.steps or not anchor or any(p not in evidence for p in ranked):
        return ranked
    if sag2.initial_proof_complete(plan, anchor, ranked, evidence):
        return ranked
    union = list(dict.fromkeys(ranked + [p for p in initial if p in evidence]))
    if not sag2.initial_proof_complete(plan, anchor, union, evidence):
        return ranked
    proof, _, _ = chain.follow(plan, anchor, [evidence[p] for p in union])
    keep = [c["id"] for c in proof]
    if len(keep) > min(budget, 4):
        return ranked
    new = list(dict.fromkeys(keep + ranked))[:budget]
    return new if sag2.initial_proof_complete(plan, anchor, new, evidence) else ranked


def paired(cases, cards, k, lookup):
    native = sag2.search

    def experimental(*args, **kwargs):
        ranked = native(*args, **kwargs)
        p = signature(native).bind(*args, **kwargs).arguments
        if not p.get("prescreen"):
            return ranked
        record = p["trace"]["expansion"]
        screen = record["prescreen"]
        if "fallback" in screen or record.get("ambiguous_step"):
            return ranked
        final = recover(p["plan"], p["ids"][0], ranked, screen["lexical"], p["evidence"], p["budget"])
        if ranked != final:
            record["before_recovery"] = ranked
            record["final"] = screen["final"] = final
            record["scores_before_recovery"] = record["scores"]
            record["scores"] = {
                pid: record["scores_before_recovery"][pid]
                for pid in final
                if pid in record["scores_before_recovery"]
            }
            screen["recovered"] = [pid for pid in final if pid not in ranked]
            screen["dropped_before_recovery"] = screen["dropped"]
            screen["dropped"] = {
                pid: reason for pid, reason in screen["dropped"].items() if pid not in final
            }
            screen["dropped"].update({pid: "displaced_by_proof" for pid in ranked if pid not in final})
        return final

    arms = [[], []]
    for i, c in enumerate(cases):
        for flag in (i % 2, 1 - i % 2):
            with patch.object(sag2, "search", experimental if flag else native):
                arms[flag].append(pool.predict(c, cards, "sag2", k, lookup, True))
    report = pool.compare(*arms)
    report["recovery"] = report.pop("wide")
    rows = []
    for a, b in zip(*arms, strict=True):
        if a["lexical"] != b["lexical"]:
            raise ValueError("ordered lexical pool drift")
        rows.append(
            dict(
                case=a["case"],
                same_candidates=a["final"] == b["final"],
                same_direct=a["direct"] == b["direct"],
                status=[a["status"], b["status"]],
                ok=[a["ok"], b["ok"]],
                wrong=[a["wrong"], b["wrong"]],
            )
        )
    report["rows"] = rows
    return report


def run(k, lookup):
    with (
        TemporaryDirectory() as d,
        patch.dict(
            os.environ,
            ECG_DB=d + "/db",
            ECG_SEED_PROFILE="textbooks",
            ECG_ATTACHMENT_DIR=d + "/files",
            HEARTQA_SAG2_EARLY_STOP="0",
        ),
        patch.object(gateway, "post", side_effect=RuntimeError("offline")) as net,
    ):
        store.init()
        with store.database() as db:
            _, _, cards, _ = store.snapshot(db)
        digest = cards_snapshot_digest(cards)
        if digest != "4a060d2b6f7b82a2eb0a0e6f9fe01df200581ebd987d2173e1ab5087c0e05f8f":
            raise ValueError("snapshot drift")
        original = list(pool.sag2_paired.cases())
        authored = probe.inputs()
        variants = [dict(c, question=authored[c["case"]]) for c in original if c["case"] in authored]
        if (len(original), len(variants)) != (63, 12):
            raise ValueError("case drift")
        result = dict(
            k=k,
            lookup=lookup,
            snapshot=digest,
            original=paired(original, cards, k, lookup),
            phrases=paired(variants, cards, k, lookup),
        )
        net.assert_not_called()
        return result


if __name__ == "__main__":

    def offline(event, args):
        if event == "socket.connect":
            raise PermissionError("offline")

    sys.addaudithook(offline)
    parser = argparse.ArgumentParser()
    parser.add_argument("--k", type=int, choices=[4, 16], required=True)
    parser.add_argument("--lookup", action="store_true")
    args = parser.parse_args()
    report = run(args.k, args.lookup)
    print(json.dumps(report, indent=2))
    if any(report[g]["delta"][key] for g in ("original", "phrases") for key in ("lost", "new_wrong")):
        raise SystemExit(1)
