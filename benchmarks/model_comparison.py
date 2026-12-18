"""Bounded live comparisons on public seed data only. Keep completed rows on restart."""

import argparse
import hashlib
import json
import os
import re
from pathlib import Path
from time import perf_counter

import httpx

from .optimization import inputs, read, save, seed
from .retrieval import ROOT, evaluate, key, summary
from .strategies import Trial, endpoint, model_name

METHODS = {
    "A": "bm25",
    "B": "bm25",
    "C": "hybrid",
    "D": "graph",
    "E": "post",
    "F": "adaptive",
    "hybrid": "hybrid",
    "rerank": "hybrid",
    "lingshu": "bm25",
}


class Probe(Trial):
    def __init__(self, group):
        super().__init__(METHODS[group])
        self.group = group
        self.semantic = group in ("B", "C", "D", "E", "F")
        self.expand_only = group == "E"

    def search(self, q, ids, intent, evidence, lexical, rows, graph):
        pool, paths = super().search(q, ids, intent, evidence, lexical, rows, graph)
        if self.group == "rerank":
            pool = self.rerank(q, pool, evidence)
        return pool, paths


def generate(trial, case, row, cards):
    # The generator only sees the actual direct evidence and the question, never gold.
    inputs = {key(c): c["summary"] for c in cards.values() if key(c) in row["direct"]}
    if not inputs:
        return []
    response = trial.post(
        "lingshu",
        *endpoint("lingshu"),
        {
            "model": model_name("lingshu"),
            "temperature": 0,
            "max_tokens": 320,
            "stream": False,
            "messages": [
                {
                    "role": "system",
                    "content": "请只用给定段落回答。逐字复制支持答案的中文摘要，每段一行，格式为 [段落编号] 摘要。不要补充推断。",
                },
                {
                    "role": "user",
                    "content": json.dumps(
                        {"问题": case["question"], "段落": inputs}, ensure_ascii=False
                    ),
                },
            ],
        },
    )
    content = response["choices"][0]["message"]["content"]
    citations = []
    for line in content.strip().splitlines():
        if not line.strip():
            continue
        match = re.fullmatch(r"\[([^\]]+)\]\s*(.+)", line.strip())
        if not match or inputs.get(match[1]) != match[2]:
            return []
        citations.append(match[1])
    return sorted(set(citations))


def run_one(trial, case, cards, graph):
    start = perf_counter()
    row = evaluate([case], cards, trial, graph)["rows"][0]
    if trial.group == "lingshu":
        verified = generate(trial, case, row, cards)
        row["generated_verified"] = verified
        row["ok"] = row["ok"] and verified == row["gold"]
        row["hits"] = len(set(verified) & set(row["gold"]))
        row["citations"] = len(verified)
        row["direct"] = verified
    row.update(
        ms=round(1000 * (perf_counter() - start), 2),
        calls=dict(trial.calls),
        tokens=dict(trial.usage),
        failures=trial.failures,
        retries=trial.retries,
    )
    return row


def finish(record):
    # The saved rows include earlier runs, including any paid fallback calls.
    record["metrics"] = summary(record["rows"])
    record["status"] = (
        "degraded" if any(row["degradations"] for row in record["rows"]) else "complete"
    )


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--groups", nargs="+", choices=METHODS, default=["A"])
    parser.add_argument("--limit", type=int, choices=range(1, 101), default=3)
    parser.add_argument(
        "--out", type=Path, default=ROOT / "runtime/model-comparison.json"
    )
    args = parser.parse_args()
    args.out.parent.mkdir(exist_ok=True, parents=True)
    original, _ = inputs()
    sample = [r for r in original if r["id"] in {"C04", "H13", "D04"}]
    cases = (sample + [r for r in original if r not in sample])[: args.limit]
    models = {p: model_name(p) for p in ("wemm", "qwen", "jev", "lingshu")}
    files = [
        *sorted((ROOT / "app").glob("*.py")),
        Path(__file__),
        Path(__file__).with_name("strategies.py"),
        Path(__file__).with_name("retrieval.py"),
    ]
    stamp = hashlib.sha256(
        b"".join(f.read_text("utf8").encode() for f in files)
    ).hexdigest()
    report = (
        read(args.out)
        if args.out.exists()
        else {"models": models, "code": stamp, "groups": {}}
    )
    if report["models"] != models or report["code"] != stamp:
        raise ValueError("Use a new output path for changed models or code")

    def checkpoint():
        tmp = args.out.with_suffix(".tmp")
        save(tmp, report)
        tmp.replace(args.out)

    with seed() as (articles, cards):
        for group in args.groups:
            trial = Probe(group)
            record = report["groups"].setdefault(group, {"rows": [], "errors": []})
            done = {r["id"] for r in record["rows"]}
            if all(c["id"] in done for c in cases):
                finish(record)
                checkpoint()
                continue
            missing = []
            if trial.semantic and not os.getenv("TYPESAFE_API_KEY"):
                missing.append("TYPESAFE_API_KEY")
            if trial.graph and not os.getenv("NEO4J_URI"):
                missing.append("NEO4J_URI")
            if missing:
                record.update(status="unavailable", missing=missing)
                checkpoint()
                continue
            record.pop("missing", None)
            record["status"] = "running"
            try:
                with trial.services(articles) as graph:
                    for case in cases:
                        if case["id"] in done:
                            continue
                        row = run_one(trial, case, cards, graph)
                        record["rows"].append(row)
                        record["metrics"] = summary(record["rows"])
                        checkpoint()
                        if trial.semantic and row["degradations"]:
                            record["status"] = "degraded"
                            break
                    else:
                        finish(record)
            except (
                httpx.HTTPError,
                RuntimeError,
                ValueError,
                KeyError,
                IndexError,
                TypeError,
            ) as exc:
                record["status"] = "failed"
                record["errors"].append(
                    {
                        "case": getattr(trial, "case", None),
                        "reason": type(exc).__name__,
                        "calls": dict(trial.calls),
                        "tokens": dict(trial.usage),
                        "retries": trial.retries,
                        "failed_calls": max(1, trial.failures),
                    }
                )
            checkpoint()
            print(group, record["status"], record.get("metrics", {}))


if __name__ == "__main__":
    main()
