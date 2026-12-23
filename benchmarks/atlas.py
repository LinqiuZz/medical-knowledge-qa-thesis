"""Paired comparison over one local, publication-locked ECG corpus."""

import argparse
import hashlib
import json
from collections import Counter
from pathlib import Path
from time import perf_counter

import httpx

from . import eval_auth
from .run import fingerprint, get, load, snapshot, timing

HERE = Path(__file__).resolve().parent
ARMS = ("rag", "sag", "fusion", "sag2", "hybrid")
DIGEST = "5b50725a3203b5f60a5bb48d811c7a2602bcc772b20bb74aeb3e501098b91de8"
LABELS = {
    "D": "直接问答",
    "M": "并列或比较",
    "H": "一条关系",
    "L": "连续两条关系",
    "B": "边界",
}


HOLDOUT_DIGEST = "db4693f7c84f5a289269b963af53b1f1d43c24c1048178cdf4d2572aaff2ed75"


def cases(holdout=False):
    raw = (
        (HERE / ("atlas-holdout.json" if holdout else "atlas-cases.json"))
        .read_bytes()
        .replace(b"\r\n", b"\n")
    )
    if hashlib.sha256(raw).hexdigest() != (HOLDOUT_DIGEST if holdout else DIGEST):
        raise ValueError("题目或参考答案与冻结版本不一致")
    questions = json.loads(raw)
    if len({q[0] for q in questions}) != len(questions):
        raise ValueError("重复题号")
    return questions


def evaluate(case, body, ids, *, legacy_codes=True):
    """Only the original atlas encodes boundary or hop count in the case ID."""
    code, _, *expected = case
    parts = body.get("subanswers") or [body]
    cards = {c["id"]: c for c in body["citations"]}
    targets = expected[0][1:] if legacy_codes and code.startswith("B") else "answered"
    if targets != "answered":
        return {
            "passed": body["status"] == targets and not cards and not body["claims"],
            "required": 0,
            "covered": 0,
            "actual": [],
            "missing": [],
        }
    ok = len(parts) == len(expected) and body["status"] == targets
    missing = []
    actual = []
    needed = sum(len(set(group.split())) for group in expected)
    for index, keys in enumerate(expected):
        wanted = set(keys.split())
        part = parts[index] if index < len(parts) else {}
        claims = part.get("claims", [])
        pids = [pid for claim in claims for pid in claim["citations"]]
        cited = [ids[pid] for pid in pids]
        actual.append(cited)
        valid = (
            part.get("status") == "answered"
            and bool(claims)
            and part["trace"]["generator"] == "extract"
            and all(
                len(c["citations"]) == 1
                and c["citations"][0] in cards
                and c["text"] == cards[c["citations"][0]]["summary"]
                for c in claims
            )
            and "\n".join(c["text"] for c in claims) == part["answer"]
            and part["answer"] in body["answer"]
        )
        if not valid or set(cited) != wanted or len(cited) != len(wanted):
            ok = False
        if legacy_codes and code.startswith(("H", "L")):
            links = part.get("trace", {}).get("paths", [])
            if (
                cited != keys.split()
                or len(links) != (2 if code.startswith("L") else 1)
                or any(p["support"] not in pids for p in links)
            ):
                ok = False
        missing += sorted(wanted - set(cited)) if valid else sorted(wanted)
    return {
        "passed": ok,
        "actual": actual,
        "required": needed,
        "covered": needed - len(missing),
        "missing": missing,
    }


def one(client, case, arm, ids, budget):
    request = {
        "question": case[1],
        "mode": arm,
        "candidate_limit": budget,
        "limit": 4,
        "generator": "extract",
        "reviewer": "none",
        "decision": "local",
    }
    start = perf_counter()
    response = client.post(
        "/api/qa",
        headers=eval_auth.marker(client, "atlas"),
        json=request,
    ).raise_for_status()
    elapsed = round(1000 * (perf_counter() - start), 3)
    body = response.json()
    added = []
    for part in body.get("subanswers") or [body]:
        t = part["trace"]
        if t["selected"] not in (arm, None) or t.get("fallback"):
            raise ValueError("对照检索方式发生变化")
        if t.get("candidates", {}).get("retrieved", 0) > budget:
            raise ValueError("超出候选上限")
        exp = t.get("expansion", {})
        added.extend(
            (hop, edge["term"], ids[edge["passage"]])
            for hop, r in enumerate(exp.get("rounds", []), 1)
            for edge in r["added"]
        )
    result = evaluate(case, body, ids)
    direct = {ids[k] for claim in body["claims"] for k in claim["citations"]}
    return {
        "case": case[0],
        "arm": arm,
        "ms": elapsed,
        "retrieval_ms": body["trace"]["retrieval_ms"],
        "status": body["status"],
        "answer": body["answer"],
        **result,
        "expanded_citations": [list(edge) for edge in added if edge[2] in direct],
    }


def graph_check(client, ids, corpus):
    expected = {
        (rel["subject"], rel["predicate"], rel["object"], f"{a['source']}:{n}")
        for a in corpus
        for n, p in enumerate(a["passages"], 1)
        for rel in p["relations"]
    }
    entities = {e["id"] for a in corpus for e in a["entities"]}
    edges = set()
    for key in sorted(entities):
        wiki = get(client, "/api/wiki/" + key)
        graph = get(client, "/api/graph/" + key)
        visible = {
            (r["subject"], r["predicate"], r["object"], ids[r["citation"]])
            for r in wiki["relations"]
        }
        actual = {
            (r["from"], r["predicate"], r["to"], ids[r["support"]])
            for r in graph["edges"]
        }
        if (
            not wiki["definitions"]
            or not actual
            or visible != actual
            or visible != {t for t in expected if key in (t[0], t[2])}
            or wiki["versions"] != graph["versions"]
        ):
            raise ValueError("词条或关系不完整：" + key)
        edges.update(actual)
    for pid, stable in ids.items():
        card = get(client, "/api/evidence/" + pid)
        if not (
            card["revision"] == pid.split(".")[0]
            and card["id"] == pid
            and card["source"] == stable.split(":")[0]
            and card["review_status"] == "teaching_seed"
            and all(
                card[k]
                for k in ("publisher", "section", "title", "excerpt", "url", "version")
            )
        ):
            raise ValueError("出处或版本不完整：" + stable)
    if edges != expected:
        raise ValueError("关系全集不符")
    return {
        "sources": len(corpus),
        "entities": len(entities),
        "passages": len(ids),
        "relations": len(edges),
    }


def run(client, out, rounds, budget, holdout=False):
    corpus = [
        a
        for name in ("knowledge", "wiki-extra", "ecg-atlas", "cardio")
        for a in load(HERE.parent / f"data/{name}.json")
    ]
    ids = snapshot(client, corpus)
    stats = graph_check(client, ids, corpus)
    questions = cases(holdout)
    old = {
        row["question"]
        for file in [
            "questions-v1",
            "acceptance",
            "module-cases",
            "audit-cases",
            "challenge-cases",
            "dsh_cases",
        ]
        for row in load(HERE / f"{file}.json")
    }
    if holdout:
        old.update(q[1] for q in cases())
    for code, text, *groups in questions:
        if text in old or (
            code[0] != "B" and not set(" ".join(groups).split()) <= set(ids.values())
        ):
            raise ValueError("重复旧题或引用不存在：" + code)
    for arm in ARMS:
        one(client, questions[0], arm, ids, budget)
    rows = {}
    for cycle in range(rounds):
        for index, q in enumerate(questions):
            for offset in range(len(ARMS)):
                arm = ARMS[(cycle + index + offset) % len(ARMS)]
                record = one(client, q, arm, ids, budget)
                times = {k: record.pop(k) for k in ("ms", "retrieval_ms")}
                previous = rows.setdefault((arm, q[0]), {"result": record, "times": []})
                if previous["result"] != record:
                    raise ValueError("重复运行结果不一致：" + q[0] + arm)
                previous["times"].append(times)
        print(f"round {cycle + 1}/{rounds} completed", flush=True)
    if snapshot(client, corpus) != ids:
        raise ValueError("期间版本发生变化")
    summary = {
        "cases_sha256": HOLDOUT_DIGEST if holdout else DIGEST,
        "corpus_sha256": fingerprint(corpus),
        "rounds": rounds,
        "budget": budget,
        **stats,
        "metrics": {},
    }
    for arm in ARMS:
        group = [rec for (a, _), rec in rows.items() if a == arm]
        records = [r["result"] for r in group]
        totals = Counter(x[0][0] for x in questions)
        good = Counter(r["case"][0] for r in records if r["passed"])
        metrics = {
            "by_kind": {k: [good[k], v] for k, v in totals.items()},
            "complete": sum(good.values()) - good["B"],
            "covered": sum(r["covered"] for r in records),
            "required": sum(r["required"] for r in records),
            "missed": [r["case"] for r in records if not r["passed"]],
            "expanded_used": sum(bool(r["expanded_citations"]) for r in records),
            "http": timing(
                [x["ms"] for r in group if r["result"]["required"] for x in r["times"]]
            ),
        }
        summary["metrics"][arm] = metrics
        print(arm, metrics, flush=True)
    out.mkdir(parents=True, exist_ok=True)
    for name, obj in (("summary", summary), ("records", list(rows.values()))):
        (out / f"{name}.json").write_text(
            json.dumps(obj, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
        )
    lines = [
        "# 逐题证据与缺口",
        "",
        f"每个子问最多保留 {budget} 个候选段落。✓ 表示正文和直接引用都通过校验，未通过时显示实际状态及缺少的段落编号。",
        "",
        "|题号|提问|预期证据或状态|" + "|".join(ARMS) + "|",
        "|---|---|---|" + "---|" * len(ARMS),
    ]
    for code, q, *groups in questions:

        def cell(arm, code=code):
            r = rows[(arm, code)]["result"]
            return "✓" if r["passed"] else r["status"] + " " + " ".join(r["missing"])

        lines.append(
            f"|{code}|{q}|{' / '.join(groups)}|" + "|".join(map(cell, ARMS)) + "|"
        )
    (out / "questions.md").write_text("\n".join(lines) + "\n", encoding="utf8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=8791)
    parser.add_argument("--budget", type=int, default=16, choices=range(1, 49))
    parser.add_argument("--rounds", type=int, default=5, choices=range(1, 21))
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--holdout", action="store_true")
    args = parser.parse_args()
    with httpx.Client(
        base_url=f"http://127.0.0.1:{args.port}", trust_env=False, timeout=30
    ) as client:
        eval_auth.require_admin(client)
        run(client, args.out, args.rounds, args.budget, args.holdout)
