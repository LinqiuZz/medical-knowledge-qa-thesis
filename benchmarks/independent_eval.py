"""Fresh, frozen multi-hop comparison of four core retrieval schemes.

The four controls disable model reranking. A separate --qwen-only run
uses the same questions, corpus, budgets and extractive generator.
"""

import argparse
import hashlib
import json
import os
import re
import statistics
import time
from collections import Counter
from datetime import UTC, datetime
from pathlib import Path
from time import perf_counter

import httpx

from . import eval_auth
from .run import timing
from .score_batches import batch_tags, new_run, verified_scores

HERE = Path(__file__).resolve().parent
CASES = HERE / "independent-20261216.json"
DIGEST = "287383c93ee5b82fc18fd3df214df02b7c3ce231a6e41b5005a48d2c93b55b8f"
BENCHMARK = "independent-20261216"
V2_CASES = HERE / "independent-v2-20261216.json"
V2_DIGEST = "609329a2665a97dda2b054531bc9e44abd7b075cb78eef0dd7701a198278fcb9"
SETTINGS = {
    "candidate_limit": 16,
    "limit": 4,
    "scorer": "rules",
    "decision": "local",
    "generator": "extract",
    "reviewer": "none",
    "endpoint_lookup": True,
    "relation_lookup": True,
}
ARMS = {
    "bm25": {
        "label": "BM25（RAG）",
        "mode": "rag",
        "semantic": False,
        "detail": "固定 BM25 词项召回，不启用向量与图谱。",
    },
    "vector": {
        "label": "向量 RAG（BM25 + WeMM）",
        "mode": "rag",
        "semantic": True,
        "detail": "在 BM25 中融合 WeMM 向量召回，不启用图谱。",
    },
    "sag": {
        "label": "Neo4j SAG",
        "mode": "sag",
        "semantic": False,
        "detail": "固定图谱检索，候选段落由实体关系与支撑段落产生。",
    },
    "hybrid": {
        "label": "RAG + 图谱（原规则）",
        "mode": "hybrid",
        "semantic": False,
        "detail": "BM25 与图谱融合后按原规则扩展；不启用向量和任何重排。",
    },
}
SCORES = (
    "independent_complete",
    "independent_evidence_recall",
    "independent_citation_precision",
    "independent_request_p50_ms",
    "independent_retrieval_p50_ms",
)
QWEN_ARM = {
    **ARMS["hybrid"],
    "rerank": True,
    "label": "RAG + 图谱 + Qwen3-Reranker-8B",
    "detail": "组合检索的初始候选在 SAG2 扩展前做文本重排，其他配置与原规则相同。",
}


def validate_unique(questions, evidence):
    """Audit gold against all published edges, independently of retrieval and ranking."""
    from app.chain import Step

    def logical(pid):
        return evidence[pid]["source"] + ":" + pid.rsplit(".", 1)[1]

    definitions = {}
    for pid, card in evidence.items():
        if card["kind"] == "definition":
            definitions.setdefault(card["entities"][0], []).append(logical(pid))
    for case in questions:
        current = case["anchor"]
        expected = []
        for edge in case["steps"]:
            targets = evidence.targets(current, Step(edge["predicate"]))
            if (
                current != edge["from"]
                or set(targets) != {edge["to"]}
                or [logical(pid) for pid in targets[edge["to"]]] != [edge["support"]]
            ):
                raise ValueError(f"{case['id']} 关系目标或支持段不唯一，或已变化")
            expected.append(edge["support"])
            current = edge["to"]
        expected.append(case["terminal"])
        if (
            definitions.get(current) != [case["terminal"]]
            or expected != case["expected"]
            or len(set(expected)) != len(expected)
        ):
            raise ValueError(f"{case['id']} 终点定义或证据集合不唯一，或已变化")


def load_cases(version="v1"):
    path, digest = {"v1": (CASES, DIGEST), "v2": (V2_CASES, V2_DIGEST)}[version]
    raw = path.read_bytes().replace(b"\r\n", b"\n")
    if hashlib.sha256(raw).hexdigest() != digest:
        raise ValueError("独立题集与冻结版本不一致")
    data = json.loads(raw)
    questions = data["questions"]
    if len(questions) != data["question_count"] or len(
        {q["id"] for q in questions}
    ) != len(questions):
        raise ValueError("题集数量或题号不一致")
    if any(len(q["expected"]) != q["hops"] + 1 for q in questions):
        raise ValueError("参考答案与跳数不一致")
    if version == "v2":
        from app import store

        if not store.path().is_file():
            raise ValueError("请将 ECG_DB 指向评测服务的本地教学库")
        with store.database() as db:
            validate_unique(questions, store.snapshot(db)[2])
    return data


def _request(client, case, arm, benchmark=BENCHMARK):
    payload = {
        "question": case["question"],
        "mode": arm["mode"],
        "decision": SETTINGS["decision"],
        "semantic": arm["semantic"],
        "rerank": arm.get("rerank", False),
        "generator": SETTINGS["generator"],
        "reviewer": SETTINGS["reviewer"],
        "candidate_limit": SETTINGS["candidate_limit"],
        "limit": SETTINGS["limit"],
        "scorer": SETTINGS["scorer"],
        "endpoint_lookup": SETTINGS["endpoint_lookup"],
        "relation_lookup": SETTINGS["relation_lookup"],
        "save_history": False,
    }
    started = perf_counter()
    body = (
        client.post(
            "/api/qa",
            json=payload,
            headers=eval_auth.marker(client, benchmark),
        )
        .raise_for_status()
        .json()
    )
    elapsed = round((perf_counter() - started) * 1000, 3)
    return body, elapsed


def _grade(case, body, arm):
    parts = body.get("subanswers") or [body]
    # An explicit pre-routing clarification is an end-to-end miss for every
    # arm. Never count it as a vector call or a retrieval latency sample.
    route = parts[0].get("trace") or {}
    if (
        len(parts) == 1
        and parts[0].get("status") == body.get("status") == "clarify"
        and route.get("decision", {}).get("provider") == "none"
        and route.get("selected") is None
        and route.get("retrieval_ms") is None
        and not route.get("vectors")
        and not route.get("fallback")
        and not body.get("citations")
        and not parts[0].get("claims")
    ):
        return {
            "complete": False,
            "status": "clarify",
            "coverage": 0.0,
            "precision": 0.0,
            "actual": [],
            "missing": list(case["expected"]),
            "extra": [],
            "chain_complete": False,
            "integrity": True,
            "selected": None,
            "generator": None,
            "vectors": None,
            "parts": 1,
            "pre_retrieval": True,
        }
    for part in parts:
        trace = part.get("trace") or {}
        if trace.get("selected") != arm["mode"] or trace.get("fallback"):
            raise ValueError(
                f"{case['id']} {arm['label']} 未执行指定路径或发生降级："
                f"{trace.get('selected')} {trace.get('fallback')}"
            )
        vectors = trace.get("vectors") or {}
        rerank = trace.get("rerank") or {}
        if arm.get("rerank"):
            if (
                rerank.get("status") != "ready"
                or rerank.get("model") != "Qwen3-Reranker-8B"
                or not 2 <= rerank.get("candidates", 0) <= SETTINGS["candidate_limit"]
            ):
                raise ValueError(f"{case['id']} 重排未生效：{rerank.get('status')}")
        elif rerank:
            raise ValueError(f"{case['id']} 对照组意外启用重排")
        if arm["semantic"] and (
            vectors.get("status") != "ready"
            or not vectors.get("model")
            or not vectors.get("total")
            or vectors.get("indexed") != vectors["total"]
            or (vectors.get("candidates") or 0) <= 0
        ):
            raise ValueError(f"{case['id']} 向量召回未生效：{vectors.get('status')}")
    if len(parts) != 1:
        return {
            "complete": False,
            "status": body.get("status"),
            "coverage": 0.0,
            "precision": 0.0,
            "actual": [],
            "missing": list(case["expected"]),
            "extra": [],
            "chain_complete": False,
            "integrity": False,
            "selected": arm["mode"],
            "generator": None,
            "vectors": [p["trace"]["vectors"] for p in parts]
            if arm["semantic"]
            else None,
            "parts": len(parts),
        }
    part = parts[0]
    trace = part.get("trace") or {}
    cards = {card["id"]: card for card in body.get("citations", [])}
    claims = part.get("claims") or []
    pids = [pid for claim in claims for pid in claim.get("citations", [])]
    integrity = True
    for claim in claims:
        if len(claim.get("citations", [])) != 1:
            integrity = False
            continue
        card = cards.get(claim["citations"][0])
        if not card or claim.get("text") != card.get("summary"):
            integrity = False
        if card and card.get("id") not in pids:
            integrity = False
    if part.get("status") == "answered":
        integrity &= (
            bool(claims)
            and trace.get("generator") == "extract"
            and part.get("answer") == "\n".join(claim["text"] for claim in claims)
        )
    actual = []
    for pid in pids:
        card = cards.get(pid)
        if not card:
            integrity = False
            continue
        logical = f"{card['source']}:{pid.rsplit('.', 1)[1]}"
        if logical not in actual:
            actual.append(logical)
    wanted = set(case["expected"])
    covered = wanted & set(actual)
    precision = len(covered) / len(actual) if actual else 0.0
    chain = trace.get("chain") or {}
    chain_complete = bool(chain.get("complete")) and chain.get("steps") == case["hops"]
    complete = (
        part.get("status") == "answered"
        and integrity
        and set(actual) == wanted
        and len(actual) == len(wanted)
    )
    return {
        "complete": complete,
        "vectors": trace.get("vectors") if arm["semantic"] else None,
        "status": part.get("status"),
        "coverage": len(covered) / len(wanted),
        "precision": precision,
        "actual": actual,
        "missing": sorted(wanted - set(actual)),
        "extra": sorted(set(actual) - wanted),
        "chain_complete": chain_complete,
        "integrity": bool(integrity),
        "selected": trace.get("selected"),
        "generator": trace.get("generator"),
        "parts": 1,
        "nodes": len(trace.get("nodes") or []),
    }


def _verify_evidence(client, bodies):
    seen = {}
    for body in bodies:
        for card in body.get("citations", []):
            seen.setdefault(card["id"], card)
    for pid, card in seen.items():
        actual = client.get("/api/evidence/" + pid).raise_for_status().json()
        if not (card.items() <= actual.items()):
            raise ValueError("引文与当前发布版本不一致：" + pid)
    return len(seen)


def _summary(rows):
    attempts = [value for row in rows for value in row["ms"]]
    retrieval = [
        value for row in rows for value in row["retrieval_ms"] if value is not None
    ]
    by_hop = {}
    for hop in (2, 3):
        group = [row for row in rows if row["hops"] == hop]
        by_hop[str(hop)] = {
            "total": len(group),
            "complete": sum(row["complete"] for row in group),
            "evidence_recall": round(
                statistics.mean(row["coverage"] for row in group), 4
            )
            if group
            else None,
        }
    return {
        "total": len(rows),
        "complete": sum(row["complete"] for row in rows),
        "complete_rate": round(sum(row["complete"] for row in rows) / len(rows), 4)
        if rows
        else None,
        "answered": sum(row["status"] == "answered" for row in rows),
        "pre_retrieval": sum(bool(row.get("pre_retrieval")) for row in rows),
        "status": dict(Counter(row["status"] for row in rows)),
        "evidence_recall": round(statistics.mean(row["coverage"] for row in rows), 4)
        if rows
        else None,
        "citation_precision": round(
            statistics.mean(row["precision"] for row in rows), 4
        )
        if rows
        else None,
        "chain_complete": sum(row["chain_complete"] for row in rows),
        "integrity_failures": sum(not row["integrity"] for row in rows),
        "by_hops": by_hop,
        "request_ms": timing(attempts),
        "retrieval_ms": timing(retrieval),
    }


def evaluate(client, *, rounds=2, version="v1", qwen_only=False):
    if rounds < 1:
        raise ValueError("至少运行一轮")
    dataset = load_cases(version)
    benchmark = dataset["name"].removeprefix("heartqa-")
    arms = {"hybrid_qwen": QWEN_ARM} if qwen_only else ARMS
    if qwen_only:
        benchmark += "-qwen"
    health = client.get("/health").raise_for_status().json()
    if health.get("neo4j") != "ready":
        raise ValueError("需要可用的 Neo4j 才能比较图谱相关方案")
    vectors = health.get("models", {}).get("vectors", {})
    if (
        not vectors.get("enabled")
        or not vectors.get("model")
        or not vectors.get("total")
        or vectors.get("indexed") != vectors.get("total")
        or vectors["total"] != health["inventory"]["passages"]
    ):
        raise ValueError("需要完整的 WeMM 向量索引才能比较向量 RAG")
    before = {
        "published_sources": health.get("published_sources"),
        "inventory": health.get("inventory"),
    }
    rows = {name: {} for name in arms}
    bodies = []
    ms = {name: {case["id"]: [] for case in dataset["questions"]} for name in arms}
    retrieval = {
        name: {case["id"]: [] for case in dataset["questions"]} for name in arms
    }
    grades = {name: {} for name in arms}
    reranks = {case["id"]: [] for case in dataset["questions"]}
    retries = []

    def run_case(case, arm):
        body, elapsed = _request(client, case, arm, benchmark)
        # A transient provider failure invalidates that answer. Never score
        # the fallback. Include the cost of discarded attempts in wall time.
        if arm.get("rerank"):
            for attempt in (1, 2):
                rank = body.get("trace", {}).get("rerank", {})
                if rank.get("status") not in {
                    "unavailable",
                    "http_429",
                    "http_502",
                    "http_503",
                    "http_504",
                }:
                    break
                retries.append(
                    {
                        "case": case["id"],
                        "attempt": attempt,
                        "status": rank["status"],
                        "cumulative_ms": elapsed,
                    }
                )
                time.sleep(attempt)
                body, duration = _request(client, case, arm, benchmark)
                elapsed = round(elapsed + attempt * 1000 + duration, 3)
        grade = _grade(case, body, arm)
        if arm["semantic"] and not grade.get("pre_retrieval"):
            for part in body.get("subanswers") or [body]:
                actual = part["trace"]["vectors"]
                if any(actual[k] != vectors[k] for k in ("model", "total", "indexed")):
                    raise ValueError(f"{case['id']} 向量模型或索引与预检不一致")
        return body, elapsed, grade

    # Warm-up responses have to meet the same routing and vector checks.
    for arm in arms.values():
        run_case(dataset["questions"][0], arm)

    for round_index in range(rounds):
        for case_index, case in enumerate(dataset["questions"]):
            for offset in range(len(arms)):
                name = list(arms)[(round_index + case_index + offset) % len(arms)]
                arm = arms[name]
                body, elapsed, grade = run_case(case, arm)
                bodies.append(body)
                trace = (body.get("subanswers") or [body])[0].get("trace") or {}
                if arm.get("rerank"):
                    reranks[case["id"]].append(trace.get("rerank"))
                ms[name][case["id"]].append(elapsed)
                retrieval[name][case["id"]].append(trace.get("retrieval_ms"))
                signature = {
                    key: grade[key]
                    for key in (
                        "complete",
                        "status",
                        "actual",
                        "missing",
                        "extra",
                        "chain_complete",
                        "integrity",
                        "selected",
                        "generator",
                        "vectors",
                    )
                }
                previous = grades[name].get(case["id"])
                if previous is not None and previous[0] != signature:
                    raise ValueError(f"{name} {case['id']} 重复运行结果不一致")
                if previous is None:
                    grades[name][case["id"]] = (signature, grade)

    skipped = [
        {k for k, (_, g) in arm.items() if g.get("pre_retrieval")}
        for arm in grades.values()
    ]
    if any(keys != skipped[0] for keys in skipped) or len(skipped[0]) == len(
        dataset["questions"]
    ):
        raise ValueError("检索前澄清题目不一致或没有可比较的检索请求")
    after_health = client.get("/health").raise_for_status().json()
    after = {
        "published_sources": after_health.get("published_sources"),
        "inventory": after_health.get("inventory"),
    }
    if before != after or after_health["models"]["vectors"] != vectors:
        raise ValueError("评测期间资料发生了变化")
    verified = _verify_evidence(client, bodies)

    for name, arm in arms.items():
        for case in dataset["questions"]:
            grade = dict(grades[name][case["id"]][1])
            if arm.get("rerank"):
                grade["rerank"] = reranks[case["id"]]
            grade.update(
                {
                    "id": case["id"],
                    "question": case["question"],
                    "hops": case["hops"],
                    "ms": ms[name][case["id"]],
                    "retrieval_ms": retrieval[name][case["id"]],
                }
            )
            rows[name][case["id"]] = grade
        records = [rows[name][case["id"]] for case in dataset["questions"]]
        rows[name] = {
            "label": arm["label"],
            "mode": arm["mode"],
            "semantic": arm["semantic"],
            "rerank": arm.get("rerank", False),
            "detail": arm["detail"],
            "summary": _summary(records),
            "questions": records,
        }

    missing = []
    for name, arm in rows.items():
        for case in dataset["questions"]:
            row = next(item for item in arm["questions"] if item["id"] == case["id"])
            if not row["complete"]:
                missing.append(
                    {
                        "arm": name,
                        "case": case["id"],
                        "question": case["question"],
                        "status": row["status"],
                        "missing": row["missing"],
                        "extra": row["extra"],
                        "selected": row["selected"],
                        "chain_complete": row["chain_complete"],
                        "integrity": row["integrity"],
                    }
                )

    return {
        "dataset": {
            "name": dataset["name"],
            "label": dataset["label"],
            "frozen_at": dataset["frozen_at"],
            "question_count": dataset["question_count"],
            "digest": V2_DIGEST if version == "v2" else DIGEST,
            "scope": dataset["scope"],
        },
        "generated_at": datetime.now(UTC).isoformat(),
        "rounds": rounds,
        "settings": SETTINGS,
        "arms": rows,
        "missing": missing,
        "environment": {
            "health_before": health,
            "health_after": after_health,
            "unique_citations_verified": verified,
            "discarded_rerank_attempts": retries,
        },
    }


def _export_client(url):
    if not re.fullmatch(r"https?://127\.0\.0\.1:[0-9]{1,5}", url) or not (
        0 < int(url.rsplit(":", 1)[-1]) <= 65535
    ):
        raise ValueError("LANGFUSE_BASE_URL 必须是本机 127.0.0.1 地址")
    if not all(
        os.getenv(key) for key in ("LANGFUSE_PUBLIC_KEY", "LANGFUSE_SECRET_KEY")
    ):
        raise ValueError("需要本机 Langfuse 项目密钥")
    from langfuse import Langfuse

    os.environ["NO_PROXY"] = "127.0.0.1"
    return Langfuse(base_url=url, environment="offline-eval", sample_rate=1.0)


def _scores(row):
    scores = {
        "independent_complete": int(row["complete"]),
        "independent_evidence_recall": row["coverage"],
        "independent_citation_precision": row["precision"],
        "independent_request_p50_ms": statistics.median(row["ms"]),
    }
    samples = [x for x in row["retrieval_ms"] if x is not None]
    if samples:
        scores["independent_retrieval_p50_ms"] = statistics.median(samples)
    return scores


def export_to_langfuse(report, url):
    client = _export_client(url)
    try:
        if not client.auth_check():
            raise RuntimeError("Langfuse 认证检查失败")
        run_id = new_run()
        sent = {}
        batches = {}
        for name, arm in report["arms"].items():
            batch = batch_tags(run_id, report["dataset"]["digest"], name)
            for row in arm["questions"]:
                with client.start_as_current_observation(
                    name="heartqa.independent-eval",
                    as_type="chain",
                    metadata={
                        "dataset": report["dataset"]["name"],
                        **batch,
                        "case": row["id"],
                        "hops": row["hops"],
                        "mode": arm["mode"],
                        "semantic": arm["semantic"],
                        "status": row["status"],
                        "selected": row["selected"],
                        "rounds": report["rounds"],
                        "candidate_limit": report["settings"]["candidate_limit"],
                        "reference_limit": report["settings"]["limit"],
                        "scorer": report["settings"]["scorer"],
                        "generator": report["settings"]["generator"],
                    },
                ) as root:
                    batches[root.trace_id] = batch
                    sent[root.trace_id] = _scores(row)
                    for score_name, value in sent[root.trace_id].items():
                        client.create_score(
                            name=score_name,
                            value=value,
                            trace_id=root.trace_id,
                            metadata=batch,
                            data_type="NUMERIC",
                            environment="offline-eval",
                        )
        client.flush()
        if len(sent) != sum(len(arm["questions"]) for arm in report["arms"].values()):
            raise RuntimeError("Langfuse 返回重复的 trace ID")
        pending = sent.copy()
        for delay in (1, 2, 4, 8):
            time.sleep(delay)
            for trace_id, expected in list(pending.items()):
                scores = client.api.scores.get_many(
                    trace_id=trace_id,
                    environment="offline-eval",
                    fields="details",
                    limit=50,
                ).data
                actual = verified_scores(scores, batches[trace_id])
                observations = client.api.observations.get_many(
                    trace_id=trace_id, limit=5
                ).data
                if (
                    all(actual.get(key) == value for key, value in expected.items())
                    and len(observations) == 1
                ):
                    del pending[trace_id]
            if not pending:
                break
        if pending:
            raise RuntimeError(f"未核验的 Langfuse 记录：{len(pending)}")
        return {
            "run_id": run_id,
            "traces": len(sent),
            "scores": sum(len(value) for value in sent.values()),
            "names": [
                n for n in SCORES if any(n in values for values in sent.values())
            ],
        }
    finally:
        client.shutdown()


def write_report(report, out):
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(
        json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    summary = {
        "generated_at": report["generated_at"],
        "dataset": report["dataset"],
        "rounds": report["rounds"],
        "settings": report["settings"],
        "arms": {
            name: {
                "label": arm["label"],
                "summary": arm["summary"],
            }
            for name, arm in report["arms"].items()
        },
    }
    history = out.parent / "history.json"
    entries = []
    if history.exists():
        entries = json.loads(history.read_text(encoding="utf-8"))
    entries.insert(0, summary)
    history.write_text(
        json.dumps(entries[:30], ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=8791)
    parser.add_argument("--dataset", choices=("v1", "v2"), default="v2")
    parser.add_argument(
        "--qwen-only", action="store_true", help="单独评测组合检索加 Qwen 文本重排"
    )
    parser.add_argument("--rounds", type=int, default=2, choices=range(1, 11))
    parser.add_argument(
        "--out",
        type=Path,
        help="默认分别写入 independent-replay、independent-v2，不覆盖旧首测",
    )
    parser.add_argument(
        "--send",
        action="store_true",
        help="将每条题-方案结果作为离线追踪和评分写入本机 Langfuse",
    )
    args = parser.parse_args()
    folder = "independent-v2" if args.dataset == "v2" else "independent-replay"
    if args.qwen_only:
        folder += "-qwen"
    out = args.out or HERE / "results" / folder / "run.json"
    if out.resolve() == (HERE / "results" / "independent" / "run.json").resolve():
        parser.error("不能覆盖旧题集首测")
    with httpx.Client(
        base_url=f"http://127.0.0.1:{args.port}", trust_env=False, timeout=120
    ) as client:
        eval_auth.require_admin(client)
        report = evaluate(
            client, rounds=args.rounds, version=args.dataset, qwen_only=args.qwen_only
        )
    if args.send:
        report["langfuse"] = export_to_langfuse(
            report, os.environ.get("LANGFUSE_BASE_URL", "")
        )
    write_report(report, out)
    print(
        json.dumps(
            {
                "dataset": report["dataset"]["name"],
                "rounds": report["rounds"],
                "arms": {name: arm["summary"] for name, arm in report["arms"].items()},
                "langfuse": report.get("langfuse"),
            },
            ensure_ascii=False,
            indent=2,
        )
    )


if __name__ == "__main__":
    main()
