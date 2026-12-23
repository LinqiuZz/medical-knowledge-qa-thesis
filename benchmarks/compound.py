"""Paired before/after evaluation of direct, passage-supported answers over HTTP."""

import argparse
import hashlib
import json
from contextlib import ExitStack
from pathlib import Path
from time import perf_counter

import httpx

from . import eval_auth
from .run import HERE, ROOT, get, load, snapshot, timing


def evaluate(case, body, ids, rubric):
    cards = {c["id"]: c for c in body["citations"]}

    def claims_of(item):
        result = []
        for claim in item["claims"]:
            if any(pid not in cards or pid not in ids for pid in claim["citations"]):
                raise ValueError("Unresolvable direct citation")
            result.append(
                {"text": claim["text"], "sources": [ids[p] for p in claim["citations"]]}
            )
        return result

    claims = claims_of(body)
    parts = [
        {
            "question": p["question"],
            "status": p["status"],
            "answer": p["answer"],
            "claims": claims_of(p),
            "selected": p["trace"]["selected"],
        }
        for p in body.get("subanswers", [])
    ]

    def supports(claim_list, key):
        return any(
            key in c["sources"] and all(word in c["text"] for word in rubric[key])
            for c in claim_list
        )

    passed = []
    bound = []
    for i, need in enumerate(case["needs"]):
        key = need["passage"]
        if key:
            passed.append(supports(claims, key))
            bound.append(
                i < len(parts)
                and parts[i]["status"] == "answered"
                and supports(parts[i]["claims"], key)
            )
        else:
            gap = (
                i < len(parts)
                and parts[i]["status"] in {"insufficient", "clarify"}
                and bool(parts[i]["answer"])
                and not parts[i]["claims"]
            )
            passed.append(gap)
            bound.append(gap)
    ok = body["status"] == case["status"] and all(passed)
    all_bound = bool(parts) and len(case["needs"]) == len(parts) and all(bound)
    if parts:
        ok = ok and all_bound
    if not case["needs"]:
        ok = ok and not cards and not parts and not claims
    return {
        "status": body["status"],
        "ok": ok,
        "facets": passed,
        "bound": bound,
        "all_bound": all_bound,
        "claims": claims,
        "subanswers": parts,
        "answer": body["answer"],
        "retrieval_ms": body["trace"]["retrieval_ms"],
        "selected": body["trace"]["selected"],
    }


def run(before_url, after_url, out, suite_path=HERE / "compound-v2.json"):
    suite = load(suite_path)
    cases = suite["cases"]
    corpus = load(ROOT / "data/knowledge.json")
    urls = {"before": before_url, "after": after_url}
    rows = []
    with ExitStack() as stack:
        clients = {
            k: stack.enter_context(
                httpx.Client(base_url=v, trust_env=False, timeout=30)
            )
            for k, v in urls.items()
        }
        for client in clients.values():
            eval_auth.require_admin(client)
        ids = {k: snapshot(client, corpus) for k, client in clients.items()}
        if ids["before"] != ids["after"]:
            raise RuntimeError("Both processes must use the same published revisions")
        arms = [(k, mode) for k in urls for mode in ("rag", "sag")]
        for version, mode in arms:
            client = clients[version]
            response = client.post(
                "/api/qa",
                headers=eval_auth.marker(client, "compound"),
                json={"question": "Holter 是什么？", "mode": mode}
            )
            response.raise_for_status()
            if response.json()["trace"]["selected"] != mode:
                raise RuntimeError("Warmup used the wrong route")
        for i, case in enumerate(cases):
            index = i % len(arms)
            for version, mode in arms[index:] + arms[:index]:
                client = clients[version]
                start = perf_counter()
                r = client.post(
                    "/api/qa",
                    headers=eval_auth.marker(client, "compound"),
                    json={
                        "question": case["question"],
                        "context_entity": case.get("context_entity"),
                        "mode": mode,
                        "generator": "extract",
                        "limit": 4,
                    },
                )
                r.raise_for_status()
                elapsed = round((perf_counter() - start) * 1000, 3)
                row = evaluate(case, r.json(), ids[version], suite["rubric"])
                if row["selected"] not in {mode, None} or any(
                    p["selected"] not in {mode, None} for p in row["subanswers"]
                ):
                    raise RuntimeError("Unexpected route")
                rows.append(
                    {
                        "case": case["id"],
                        "version": version,
                        "mode": mode,
                        "http_ms": elapsed,
                        **row,
                    }
                )
        # Verify every revision-bound URL and confirm no version changed during the run.
        for version, client in clients.items():
            if snapshot(client, corpus) != ids[version]:
                raise RuntimeError("Published evidence changed during the benchmark")
            for pid in ids[version]:
                if get(client, "/api/evidence/" + pid)["id"] != pid:
                    raise RuntimeError("Evidence endpoint mismatch")

    out.mkdir(parents=True, exist_ok=True)
    (out / "outcomes.jsonl").write_text(
        "".join(json.dumps(r, ensure_ascii=False) + "\n" for r in rows),
        encoding="utf-8",
    )
    lines = [
        "# 复合问答配对评测",
        "",
        "固定 5 份来源、9 个段落，以同一 SQLite 版本和真实 Neo4j 投影运行。抽取式回答，每题最多 4 个直接引用。四组先预热，再按题轮换请求顺序。每格分母是该类题目数。",
        "",
        "| 题型 | 旧 RAG | 新 RAG | 旧 SAG | 新 SAG |",
        "|---|---:|---:|---:|---:|",
    ]
    columns = [(v, m) for m in ("rag", "sag") for v in urls]
    summary = {}
    for prefix, name in [
        ("C", "可完整回答"),
        ("M", "已答部分和缺口均正确"),
        ("G", "分流正确"),
        ("T", "单问对照"),
    ]:
        cells = []
        for v, m in columns:
            group = [
                r
                for r in rows
                if r["version"] == v and r["mode"] == m and r["case"].startswith(prefix)
            ]
            score = f"{sum(r['ok'] for r in group)}/{len(group)}"
            cells.append(score)
            summary.setdefault(f"{v}_{m}", {})[prefix] = score
        lines.append("| " + " | ".join([name, *cells]) + " |")
    lines += [
        "",
        "完整题要求 API 报告已答，且每个要点均在可见结论中命中预标内容词并直接引用对应段落。各版本采用相同口径。另核新版子问顺序、内容与直接出处的一一对应。混合题须按原位置说明未覆盖项并保留已有回答。安全题须整题分流且无引用。",
        "",
        "| 路径 | 内容和引用按子问绑定 | 误标整题已答 | 复合题 HTTP P50 / P95（ms） |",
        "|---|---:|---:|---:|",
    ]
    for v, m in columns:
        cases_c = [
            r
            for r in rows
            if r["case"].startswith("C") and (r["version"], r["mode"]) == (v, m)
        ]
        mixed = [
            r
            for r in rows
            if r["case"].startswith("M") and (r["version"], r["mode"]) == (v, m)
        ]
        bound = (
            f"{sum(r['ok'] and r['all_bound'] for r in cases_c)}/{len(cases_c)}"
            if any(r["subanswers"] for r in cases_c)
            else "接口无子问字段"
        )
        false_complete = sum(
            r["status"] == "answered" and not r["ok"] for r in cases_c + mixed
        )
        lat = timing([r["http_ms"] for r in cases_c])
        summary[f"{v}_{m}"].update(
            bound=bound, false_complete=false_complete, http_ms=lat
        )
        lines.append(
            f"| {v} {m.upper()} | {bound} | {false_complete}/{len(cases_c + mixed)} | {lat['p50']} / {lat['p95']} |"
        )
    lines += [
        "",
        "## 逐题结果",
        "",
        "✓ 表示状态、要点及其直接引用全部通过。原始逐项结论、子问状态、引用和耗时见同目录 outcomes.jsonl。",
        "",
        "| 编号 | 问题 | 旧 RAG | 新 RAG | 旧 SAG | 新 SAG |",
        "|---|---|---:|---:|---:|---:|",
    ]
    for c in cases:
        group = {(r["version"], r["mode"]): r for r in rows if r["case"] == c["id"]}
        lines.append(
            "| "
            + " | ".join(
                [
                    c["id"],
                    c["question"],
                    *["✓" if group[col]["ok"] else "✗" for col in columns],
                ]
            )
            + " |"
        )
    files = {"suite": suite_path, "corpus": ROOT / "data/knowledge.json"}
    summary["sha256"] = {
        k: hashlib.sha256(p.read_bytes().replace(b"\r\n", b"\n")).hexdigest()
        for k, p in files.items()
    }
    (out / "summary.json").write_text(
        json.dumps(summary, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    (out / "report.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(json.dumps(summary, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--before", required=True)
    parser.add_argument("--after", required=True)
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--suite", type=Path, default=HERE / "compound-v2.json")
    args = parser.parse_args()
    run(args.before, args.after, args.out, args.suite)
