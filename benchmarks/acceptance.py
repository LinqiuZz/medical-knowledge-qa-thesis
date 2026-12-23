"""Frozen reader cases. Run on an isolated default full corpus."""

import argparse
import hashlib
import json
from pathlib import Path

import httpx

from . import eval_auth
from .dsh import check, summarize
from .run import load, snapshot

CASES = Path(__file__).with_suffix(".json")
DIGEST = "e8fbe1bac9752460e20e3ae00b2fe340c05fc7e324b83ce3092e3e4c7d5f43cd"
AUDIT_CASES = CASES.with_name("audit-cases.json")
AUDIT_DIGEST = "351cd4f69f69749cf2e191952816a8fba0dc334f15ebdacf2b88613ea1900ecf"
MODULE_CASES = CASES.with_name("module-cases.json")
MODULE_DIGEST = "f38e4c7216a685a352a43d9fc0fb37eb3c005eeedcc640d3ebb0dfe991522188"
CHALLENGE_CASES = CASES.with_name("challenge-cases.json")
CHALLENGE_DIGEST = "4c88cbed82866894b29ef7436699305ff712f71cada8205fca3600df3a61f9ef"


def cases(path=CASES, digest=DIGEST):
    raw = path.read_bytes().replace(b"\r\n", b"\n")
    if hashlib.sha256(raw).hexdigest() != digest:
        raise ValueError("题集与冻结版本不一致")
    return json.loads(raw)


def evaluate(client, sag=False, *, audit=False, modules=False, challenge=False):
    data = CASES.parent.parent / "data"
    corpus = (
        load(data / "knowledge.json")
        + load(data / "wiki-extra.json")
        + load(data / "ecg-atlas.json")
        + load(data / "cardio.json")
    )
    original = snapshot(client, corpus)
    if sum([modules, audit, challenge]) > 1:
        raise ValueError("每次运行一种题集")
    if challenge:
        suite = cases(CHALLENGE_CASES, CHALLENGE_DIGEST)
    elif modules:
        suite = cases(MODULE_CASES, MODULE_DIGEST)
    else:
        suite = cases(AUDIT_CASES, AUDIT_DIGEST) if audit else cases()
    results = {}
    for mode in ["rag", "sag"] if sag else ["rag"]:
        rows = [check(client, item, mode, "none") for item in suite]
        results[mode] = {"summary": summarize(rows), "cases": rows}
    if original != snapshot(client, corpus):
        raise ValueError("测试过程中资料版本发生变化")
    return results


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=8791)
    parser.add_argument("--sag", action="store_true", help="同时检查已连接的 Neo4j")
    choice = parser.add_mutually_exclusive_group()
    choice.add_argument("--audit", action="store_true", help="复跑审查后的补充题")
    choice.add_argument("--modules", action="store_true", help="复跑七模块补充问答题")
    choice.add_argument(
        "--challenge", action="store_true", help="复跑修复后编制的十道新题"
    )
    args = parser.parse_args()
    with httpx.Client(
        base_url=f"http://127.0.0.1:{args.port}", trust_env=False, timeout=60
    ) as client:
        eval_auth.require_admin(client)
        result = evaluate(
            client,
            args.sag,
            audit=args.audit,
            modules=args.modules,
            challenge=args.challenge,
        )
    print(json.dumps(result, ensure_ascii=False, indent=2))
    if not all(row["ok"] for arm in result.values() for row in arm["cases"]):
        raise SystemExit(1)
