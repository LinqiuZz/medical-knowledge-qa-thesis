import json
import os
import re
from time import perf_counter

import httpx

from . import store
from .decision import boundary
from .focus import requested_detail
from .retrieval import Gap, norm, resolve, retrieve


def public_card(c):
    return {
        k: c[k]
        for k in (
            "id",
            "revision",
            "source",
            "title",
            "publisher",
            "url",
            "section",
            "excerpt",
            "summary",
        )
    }


def local_generate(question, cards):
    lookup = {c["id"]: c for c in cards}
    schema = {
        "type": "object",
        "properties": {
            "claims": {
                "type": "array",
                "maxItems": len(cards),
                "items": {
                    "type": "object",
                    "properties": {
                        "text": {"type": "string"},
                        "citation": {"type": "string", "enum": list(lookup)},
                        "support": {"type": "string"},
                    },
                    "required": ["text", "citation", "support"],
                    "additionalProperties": False,
                },
            }
        },
        "required": ["claims"],
    }
    payload = {
        "model": os.getenv("OLLAMA_MODEL", "qwen3.5:4b"),
        "stream": False,
        "think": False,
        "format": schema,
        "messages": [
            {
                "role": "system",
                "content": "用中文回答医疗科普问题。仅使用所给资料，标注 citation，support 逐字摘自该编号的中文摘要。比较题在同一条 text 内写全双方名称和共同的比较维度。不得诊断或给出治疗建议。资料不足返回空 claims。",
            },
            {
                "role": "user",
                "content": json.dumps(
                    {
                        "question": question,
                        "evidence": [[c["id"], c["summary"]] for c in cards],
                    },
                    ensure_ascii=False,
                ),
            },
        ],
        "options": {"temperature": 0, "num_ctx": 2048, "num_predict": 500},
    }
    try:
        r = httpx.post(
            "http://127.0.0.1:11434/api/chat",
            json=payload,
            timeout=httpx.Timeout(120, connect=3),
            trust_env=False,
        )
        r.raise_for_status()
        generated = json.loads(r.json()["message"]["content"])["claims"]
        if not isinstance(generated, list) or len(generated) > len(cards):
            raise ValueError("invalid claims")
        claims = []
        sources = {}
        for item in generated:
            c = lookup[item["citation"]]
            support = item["support"].strip()
            text = item["text"].strip()
            if (
                len(support) < 3
                or support not in c["summary"]
                or not 1 <= len(text) <= 500
            ):
                raise ValueError("unverified support")
            if set(re.findall(r"\d+(?:\.\d+)?", text)) - set(
                re.findall(r"\d+(?:\.\d+)?", c["summary"])
            ):
                raise ValueError("unsupported quantity")
            claims.append(
                {"text": text, "citations": [c["id"]], "support_in_summary": support}
            )
            sources[c["id"]] = c
        return list(sources.values()), claims, "ollama_grounded"
    except (httpx.HTTPError, ValueError, KeyError, TypeError, AttributeError):
        return cards, [], "extract_ollama_unavailable_or_invalid"


def _answer_one(q, graph, *, reviewer, compound=False):
    start = perf_counter()
    trace = {
        "requested": q.mode,
        "selected": None,
        "decision": {"provider": "none"},
        "generator": "none",
        "retrieval_ms": None,
        "entities": [],
        "paths": [],
    }

    def done(status, text, claims=None, citations=None):
        trace["elapsed_ms"] = round((perf_counter() - start) * 1000, 2)
        return {
            "status": status,
            "answer": text,
            "claims": claims or [],
            "citations": citations or [],
            "trace": trace,
        }

    guard = boundary(q.question)
    if guard:
        return done(*guard)
    result = retrieve(q, graph, trace)
    if isinstance(result, Gap):
        return done(result.status, result.reason)
    ids, intent = result.ids, result.intent
    catalogue, evidence, paths = result.catalogue, result.evidence, result.paths
    mode = trace["selected"]
    wanted = set(ids)
    question = norm(q.question)
    picked = result.ranked
    if picked and reviewer is not None:
        with store.database() as db:
            if not {c["revision"] for c in picked} <= store.active_ids(db):
                return done("insufficient", "复核前来源已更新，请重新查询。")
        context = catalogue[q.context_entity]["name"] if q.context_entity else None
        picked, trace["review"] = reviewer.select(q.question, context, picked)
        if not picked and trace["review"]["decision"] != "reject":
            return done("insufficient", "本次证据复核未完成，请稍后重试。")
    detail = requested_detail(q._plan.get("query", q.question))
    if detail:
        picked = [
            c
            for c in picked
            if any(norm(detail) in norm(t) for t in [c["summary"], *c["terms"]])
        ]
        if not picked:
            trace["gap"] = "attribute"
            return done("insufficient", "已发布资料缺少该属性的直接依据。")
    if intent in {"definition", "context"} and len(wanted) > 1:
        trace["gap"] = "ambiguous_targets"
        return done("clarify", "请说明需要查询的目标，或分别提问。")
    single = intent == "definition" or (
        intent == "comparison" and picked and picked[0]["kind"] == "comparison"
    )
    picked = picked[: 1 if single else q.limit]
    trace["selected_ids"] = [c["id"] for c in picked]
    if intent == "related" and re.search("哪[两二2]种波形", question):
        waveform_ids = {
            c["entities"][0]
            for c in picked
            if catalogue[c["entities"][0]]["kind"] == "波形"
        }
        if len(waveform_ids) < 2:
            picked = []
    if (
        intent == "comparison"
        and picked
        and not wanted <= set().union(*(set(c["entities"]) for c in picked))
    ):
        picked = []
    if not picked:
        return done("insufficient", "当前已发布资料未覆盖足以回答这个问题的证据。")
    trace["generator"] = "extract"
    generated_claims = []
    if q.generator == "lora":
        from .lora import grounded

        picked, trace["generator"] = grounded(q.question, picked)
    if q.generator == "ollama":
        inputs = picked
        picked, generated_claims, trace["generator"] = local_generate(
            q.question, inputs
        )
        if (compound and not generated_claims) or (
            generated_claims
            and (
                any(
                    claim["text"] != evidence[claim["citations"][0]]["summary"]
                    for claim in generated_claims
                )
                or {c["id"] for c in picked} != {c["id"] for c in inputs}
            )
        ):
            picked, generated_claims = inputs, []
            trace["generator"] = "extract_verified_summary"
        if generated_claims and intent == "comparison":
            mentioned, _ = resolve(
                "。".join(x["text"] for x in generated_claims), catalogue
            )
            if not wanted <= set(mentioned):
                picked, generated_claims = inputs, []
                trace["generator"] = "extract_incomplete_comparison"
    if not picked or (
        intent == "comparison"
        and not wanted <= set().union(*(set(c["entities"]) for c in picked))
    ):
        return done("insufficient", "所选段落不足以支持完整回答。")
    # A model call may outlive a source revision. Recheck evidence and traversal support.
    support_paths = [
        p
        for c in picked
        for p in paths.get(c["id"], [])
        if p["from"] in wanted or p["to"] in wanted
    ]
    support_ids = list(dict.fromkeys(p["support"] for p in support_paths))
    with store.database() as db:
        available = store.active_ids(db)
    if any(c["revision"] not in available for c in picked) or any(
        pid.split(".")[0] not in available for pid in support_ids
    ):
        return done("insufficient", "生成期间来源已更新，请重新查询。")
    trace["paths"] = list(
        {
            (p["from"], p["predicate"], p["to"], p["support"]): p for p in support_paths
        }.values()
    )
    if mode == "sag":
        trace["evidence_links"] = [
            {"entity": i, "passage": c["id"]}
            for c in picked
            for i in ids
            if i in c["entities"]
        ]
    claims = generated_claims or [
        {"text": c["summary"], "citations": [c["id"]]} for c in picked
    ]
    cited = {c["id"]: c for c in picked}
    for pid in support_ids:
        if pid in evidence:
            cited[pid] = evidence[pid]
    return done(
        "answered",
        "\n".join(claim["text"] for claim in claims),
        claims,
        [public_card(c) for c in cited.values()],
    )


def _gap(status, message):
    return {
        "status": status,
        "answer": message,
        "claims": [],
        "citations": [],
        "trace": {
            "selected": None,
            "decision": {"provider": "none"},
            "generator": "none",
            "entities": [],
            "paths": [],
            "retrieval_ms": None,
        },
    }


def assemble(q, parts, start):
    # A later retrieval can outlive an earlier revision. Check once more at assembly.
    with store.database() as db:
        published = store.active_ids(db)
    allowed = set()
    cards = {}
    paths = []
    for item in parts:
        direct = {pid for claim in item["claims"] for pid in claim["citations"]}
        local_cards = {c["id"]: c for c in item.pop("citations")}
        if item["status"] == "answered":
            issue = None
            if (
                not direct
                or not direct <= local_cards.keys()
                or any(
                    pid not in cards for pid in item["trace"].get("context_sources", [])
                )
                or any(c["revision"] not in published for c in local_cards.values())
            ):
                issue = "来源已更新或缺少可核对的直接出处，请重新查询。"
            elif len(allowed | direct) > q.limit:
                issue = "本次回答的直接引用数量已达上限，请单独查询这个子问。"
            if issue:
                item.update(status="insufficient", answer=issue, claims=[])
                item["trace"]["paths"] = []
                item["trace"].pop("evidence_links", None)
                item["trace"].pop("context_sources", None)
                direct.clear()
            else:
                allowed.update(direct)
                cards.update(local_cards)
                paths.extend(item["trace"]["paths"])
        item["citation_ids"] = sorted(direct)
    completed = sum(p["status"] == "answered" for p in parts)
    status = (
        "answered"
        if completed == len(parts)
        else "partial"
        if completed
        else (
            "clarify"
            if any(p["status"] == "clarify" for p in parts)
            else "insufficient"
        )
    )

    def common(values, empty):
        values = {v for v in values if v not in ("none", None)}
        return (values.pop() if len(values) == 1 else "mixed") if values else empty

    traces = [p["trace"] for p in parts]
    measured = [t["retrieval_ms"] for t in traces if t["retrieval_ms"] is not None]
    return {
        "status": status,
        "answer": "\n".join(
            f"{n}. {p['question']}：{p['answer']}" for n, p in enumerate(parts, 1)
        ),
        "claims": [c for p in parts for c in p["claims"]],
        "citations": list(cards.values()),
        "subanswers": parts,
        "trace": {
            "requested": q.mode,
            "selected": common((t["selected"] for t in traces), None),
            "decision": {
                "provider": common((t["decision"]["provider"] for t in traces), "none"),
                "reason": "per_subquestion",
            },
            "generator": common((t["generator"] for t in traces), "none"),
            "entities": list(dict.fromkeys(i for t in traces for i in t["entities"])),
            "paths": list(
                {
                    (p["from"], p["predicate"], p["to"], p["support"]): p for p in paths
                }.values()
            ),
            "retrieval_ms": round(sum(measured), 3) if measured else None,
            "elapsed_ms": round((perf_counter() - start) * 1000, 2),
        },
    }
