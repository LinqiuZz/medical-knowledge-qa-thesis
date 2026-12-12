"""Frozen reader cases. Run on an isolated default full corpus."""

import argparse
import hashlib
import json
from pathlib import Path

import httpx

from .dsh import check, summarize
from .run import load, snapshot

CASES = Path(__file__).with_suffix(".json")
DIGEST = "e8fbe1bac9752460e20e3ae00b2fe340c05fc7e324b83ce3092e3e4c7d5f43cd"


def cases():
    raw = CASES.read_bytes().replace(b"\r\n", b"\n")
    if hashlib.sha256(raw).hexdigest() != DIGEST:
        raise ValueError("题集与冻结版本不一致")
    return json.loads(raw)


def evaluate(client, sag=False):
    data = CASES.parent.parent / "data"
    corpus = load(data / "knowledge.json") + load(data / "wiki-extra.json")
    original = snapshot(client, corpus)
    results = {}
    for mode in ["rag", "sag"] if sag else ["rag"]:
        rows = [check(client, item, mode, "none") for item in cases()]
        results[mode] = {"summary": summarize(rows), "cases": rows}
    if original != snapshot(client, corpus):
        raise ValueError("测试过程中资料版本发生变化")
    return results


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=8791)
    parser.add_argument("--sag", action="store_true", help="同时检查已连接的 Neo4j")
    args = parser.parse_args()
    with httpx.Client(
        base_url=f"http://127.0.0.1:{args.port}", trust_env=False, timeout=60
    ) as client:
        result = evaluate(client, args.sag)
    print(json.dumps(result, ensure_ascii=False, indent=2))
    if not all(row["ok"] for arm in result.values() for row in arm["cases"]):
        raise SystemExit(1)
