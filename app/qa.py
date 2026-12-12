import json
import os
import re
import unicodedata
from collections import Counter
from time import perf_counter

import httpx
from fastapi import HTTPException

from . import store
from .compound import REFERENCE, context_for, split_question
from .decision import boundary, detect_intent, route
from .focus import focus, requested_detail
from .graph import GraphUnavailable


def norm(text):
    return re.sub(r"\s+", "", unicodedata.normalize("NFKC", text).casefold())


def resolve(text, entities):
    question = norm(text)
    names = {}
    for ident, entry in entities.items():
        for alias in entry["aliases"]:
            names.setdefault(norm(alias), set()).add(ident)
    occupied = set()
    found = []
    for name, ids in sorted(names.items(), key=lambda pair: -len(pair[0])):
        for match in re.finditer(re.escape(name), question):
            if name.isascii() and (
                (
                    match.start()
                    and question[match.start() - 1].isascii()
                    and question[match.start() - 1].isalnum()
                )
                or (
                    match.end() < len(question)
                    and question[match.end()].isascii()
                    and question[match.end()].isalnum()
                )
            ):
                continue
            positions = set(range(*match.span()))
            if positions & occupied:
                continue
            if len(ids) > 1:
                return [], True
            found.extend(sorted(ids))
            occupied.update(positions)
    return list(dict.fromkeys(found)), False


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


def _answer_one(q, graph, *, compound=False):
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
    with store.database() as db:
        articles = store.published(db)
        catalogue = store.catalogue(articles)
        evidence = store.cards(articles)
        vocabulary = store.retired_names(db)
        vocabulary.update(catalogue)
        ids, ambiguous = resolve(q.question, vocabulary)
        if ambiguous:
            return done("clarify", "这个名称对应多个实体，请补充具体的检查或术语名称。")
        if any(i not in catalogue for i in ids):
            return done("insufficient", "当前缺少这个具体术语的已发布资料。")
        if q.context_entity:
            if q.context_entity not in catalogue:
                raise HTTPException(422, "上下文实体不存在或已下架")
            if q.context_entity not in ids:
                ids.append(q.context_entity)
        intent = detect_intent(q.question)
        dimension, required = focus(q.question)
        if intent not in {"related", "comparison"} and dimension:
            intent = dimension
        if intent == "context" and re.search(
            r"叫|名称|中文名|含意|指哪|指的|怎么理解|代表|表示|描述什么", q.question
        ):
            intent = "definition"
        # Link a reverse lookup via a distinctive published term, e.g. 心室.
        if not ids and dimension:
            terms_in_question = [
                (
                    c["entities"][0],
                    {
                        norm(t)
                        for t in c["terms"]
                        if len(norm(t)) >= 2 and norm(t) in norm(q.question)
                    },
                )
                for c in evidence.values()
                if c["kind"] == dimension and re.search(required, c["summary"])
            ]
            frequency = Counter(t for _, terms in terms_in_question for t in terms)
            anchors = {
                i
                for i, terms in terms_in_question
                if any(frequency[t] == 1 for t in terms)
            }
            if len(anchors) == 1:
                ids = list(anchors)
        if not ids and (REFERENCE.search(q.question) or "那个标签" in q.question):
            return done("clarify", "你指的是哪一项检查或哪个术语？")
        decision = route(q, ids, intent)
        mode = decision["mode"]
        trace.update(selected=mode, decision=decision, entities=ids)
        budget = max(12, q.limit * 4)
        search_text = q.question
        for ident in ids:
            search_text += " " + " ".join(catalogue[ident]["aliases"])
        retrieval_start = perf_counter()
        lexical = store.lexical(db, search_text, budget)
        ranking = {pid: i for i, pid in enumerate(lexical)}
        graphrows = []
        if mode == "sag":
            try:
                graphrows = graph.retrieve(ids, list(articles), budget)
            except GraphUnavailable as error:
                if q.mode == "sag":
                    raise HTTPException(503, str(error)) from error
                mode = "rag"
                trace.update(selected="rag", fallback="graph_unavailable")
        candidates = [r["id"] for r in graphrows] if mode == "sag" else lexical
        paths = {r["id"]: r["paths"] for r in graphrows}
        candidates = [evidence[pid] for pid in candidates if pid in evidence]
        trace["retrieval_ms"] = round((perf_counter() - retrieval_start) * 1000, 3)
    wanted = set(ids)
    question = norm(q.question)

    def matches_terms(c):
        return any(norm(t) in question for t in c["terms"] if norm(t))

    def affinity(c):
        anchors = wanted.intersection(c["entities"])
        primary = c["entities"][0] in wanted
        return (
            len(anchors),
            int(c["kind"] == intent),
            int(primary),
            int(matches_terms(c)),
            -ranking.get(c["id"], 999),
        )

    def relevant(c):
        if not wanted:
            return matches_terms(c)
        return wanted.intersection(c["entities"]) or (
            intent == "related" and paths.get(c["id"])
        )

    ranked = sorted(filter(relevant, candidates), key=affinity, reverse=True)
    detail = requested_detail(q.question)
    if detail:
        ranked = [c for c in ranked if detail in c["summary"]]
    if required and dimension == intent:
        ranked = [c for c in ranked if re.search(required, c["summary"])]
    if intent == "related":
        # Use outgoing, cited relationships; for a waveform question constrain the neighbor type.
        ranked = [
            c
            for c in ranked
            if any(
                r["subject"] in wanted
                and ("波形" not in question or catalogue[r["object"]]["kind"] == "波形")
                for r in c["relations"]
            )
            or any(
                p["from"] in wanted
                and ("波形" not in question or catalogue[p["to"]]["kind"] == "波形")
                and p["to"] == c["entities"][0]
                and c["kind"] == "definition"
                for p in paths.get(c["id"], [])
            )
        ]
    elif intent == "comparison":
        if len(ids) < 2 and dimension != "comparison":
            return done("clarify", "想比较哪两个概念？请给出两个名称。")
        shared = [
            c
            for c in ranked
            if c["kind"] == "comparison" and wanted and wanted <= set(c["entities"])
        ]
        if shared:
            ranked = shared[:1]
        elif dimension == "comparison":
            ranked = []
        else:
            # Only compare independently supported definitions; never infer a missing difference.
            definitions = {
                c["entities"][0]: c
                for c in reversed(ranked)
                if c["kind"] == "definition"
            }
            ranked = [definitions[i] for i in ids if i in definitions]
            if len(ranked) != len(ids):
                ranked = []
    elif intent == "definition":
        ranked = [
            c
            for c in ranked
            if c["kind"] == "definition" and (not ids or c["entities"][0] in wanted)
        ][:1]
    elif intent == "procedure":
        ranked = [
            c
            for c in ranked
            if c["kind"] == "procedure"
            and (matches_terms(c) or (wanted and dimension == "procedure"))
        ]
    else:
        # Entity-only overlap is insufficient evidence for an arbitrary question about it.
        alias_terms = {norm(a) for i in ids for a in catalogue[i]["aliases"]}
        ranked = [
            c
            for c in ranked
            if any(
                norm(term) in question and norm(term) not in alias_terms
                for term in c["terms"]
            )
        ]
    picked = ranked[: q.limit]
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
    if q.generator == "ollama":
        inputs = picked
        picked, generated_claims, trace["generator"] = local_generate(
            q.question, inputs
        )
        if compound and (
            not generated_claims
            or any(
                claim["text"] != evidence[claim["citations"][0]]["summary"]
                for claim in generated_claims
            )
            or {c["id"] for c in picked} != {c["id"] for c in inputs}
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
        available = set(store.published(db))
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


def answer(q, graph):
    start = perf_counter()
    guard = boundary(q.question)
    if guard and guard[0] in {"urgent", "clinical"}:
        return _answer_one(q, graph)
    with store.database() as db:
        catalogue = store.catalogue(store.published(db))
    if q.context_entity and q.context_entity not in catalogue:
        raise HTTPException(422, "上下文实体不存在或已下架")
    units = split_question(q.question, catalogue)
    if len(units) == 1:
        return _answer_one(q, graph)
    if len(units) > 8:
        result = _gap("clarify", "一次最多可核对八个子问，请分两次提问。")
        result["trace"].update(
            requested=q.mode, elapsed_ms=round((perf_counter() - start) * 1000, 2)
        )
        return result

    previous = []
    parts = []
    for text in units:
        explicit, context, ambiguous = context_for(
            text, previous, q.context_entity, catalogue
        )
        if not parts and not explicit:
            context = q.context_entity
        if ambiguous:
            item = _gap("clarify", "请补充这个子问所指的具体术语。")
        else:
            # Reserve one direct slot for each remaining part where the limit allows it.
            used = {
                pid
                for p in parts
                for claim in p["claims"]
                for pid in claim["citations"]
            }
            remaining_parts = len(units) - len(parts) - 1
            part_limit = max(1, q.limit - len(used) - remaining_parts)
            request = q.model_copy(
                update={
                    "question": text,
                    "context_entity": context,
                    "limit": part_limit,
                }
            )
            item = _answer_one(request, graph, compound=True)
        previous = list(
            dict.fromkeys(
                explicit or ([context] if context else item["trace"]["entities"])
            )
        )
        sub_id = len(parts) + 1
        for claim in item["claims"]:
            claim["subquestion_id"] = sub_id
        parts.append({"id": sub_id, "question": text, **item})

    # A later retrieval can outlive an earlier revision. Check once more at assembly.
    with store.database() as db:
        published = set(store.published(db))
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
                or any(c["revision"] not in published for c in local_cards.values())
            ):
                issue = "来源已更新或缺少可核对的直接出处，请重新查询。"
            elif len(allowed | direct) > q.limit:
                issue = "本次回答的直接引用数量已达上限，请单独查询这个子问。"
            if issue:
                item.update(status="insufficient", answer=issue, claims=[])
                item["trace"]["paths"] = []
                item["trace"].pop("evidence_links", None)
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
