"""Interpret a subquestion against the current published vocabulary."""

import re
from collections import Counter
from dataclasses import dataclass

from fastapi import HTTPException

from . import chain, entity_roles
from .compound import REFERENCE, SETTING, unresolved_list
from .decision import detect_intent
from .focus import focus, requested_aspect
from .terms import norm, resolve


@dataclass(frozen=True)
class Gap:
    status: str
    reason: str


@dataclass(frozen=True)
class QueryPlan:
    ids: list[str]
    intent: str
    dimension: str | None
    required: str | None
    aspect: str | None
    path: chain.Plan | None


def parse(q, catalogue, evidence, vocabulary):
    roles = q._plan
    plan = None if roles.get("linked") else chain.plan(q.question)
    if (
        plan
        and len(plan.steps) == 1
        and re.search(r"(?:起点|终点)(?:在哪[里儿]?|在哪里)[?？。]*$", q.question)
    ):
        # A measurement boundary is a direct attribute, not a second definition.
        plan = None
    lookup = q.question
    setting = SETTING.match(lookup)
    if plan and setting and plan.spans:
        # Preserve plan offsets and require an explicit anchor after the setting.
        tail = " " * setting.end() + lookup[setting.end() :]
        # A word inside the first relation (e.g. 体循环) is not a new anchor.
        if resolve(tail[: plan.spans[0][0]], vocabulary)[0]:
            lookup = tail
    ids, ambiguous = resolve(
        lookup, vocabulary, plan=plan, evidence=evidence, active=catalogue
    )
    if ambiguous:
        return Gap("clarify", "这个名称对应多个实体，请补充具体的检查或术语名称。")
    if any(i not in catalogue for i in ids):
        return Gap("insufficient", "当前缺少这个具体术语的已发布资料。")
    if not plan and roles:
        if any(i not in catalogue for i in roles["targets"]):
            return Gap("insufficient", "查询期间资料版本发生变化。")
        if roles["targets"] and (
            roles.get("reference")
            or any(m["role"] in ("context", "excluded") for m in roles["mentions"])
        ):
            ids = roles["targets"][:]
        if not ids and entity_roles.REF.search(q.question) and not q.context_entity:
            return Gap("clarify", "请补充具体的检查或术语。")
    resolved_pair = (
        roles.get("reference") and roles.get("intent") == "comparison" and len(ids) == 2
    )
    if (
        ids
        and not plan
        and not resolved_pair
        and unresolved_list(q.question, catalogue)
    ):
        return Gap("clarify", "并列名称中有术语无法识别，请补充完整名称。")
    # A locative prefix supplies a setting, not a second search target.
    if (
        "HEART" in ids
        and len(ids) > 1
        and re.match(r"^(?:请问|在)?心脏(?:里|内|中)", q.question)
        and not re.search(r"和|与|比较|分别|区别|不同", q.question)
    ):
        ids.remove("HEART")
    # A waveform query can mention several possible chambers. Those options
    # constrain the property; they are not additional comparison subjects.
    if re.search("反映|哪段波形|哪一种波形|哪个波形|哪种波形", q.question):
        waves = [i for i in ids if catalogue[i]["kind"] == "波形"]
        if waves:
            ids = waves
        elif re.search("波形", q.question) and re.search("心房|心室", q.question):
            ids = []
    if (
        "ECG" in ids
        and len(ids) > 1
        and re.search("心电图上|心电图中|心电图里|心电图的", q.question)
        and detect_intent(q.question) not in {"comparison", "related"}
    ):
        ids.remove("ECG")
    if "LEAD" in ids and re.search(r"十二导联|12导联", q.question) and "ECG" in ids:
        ids.remove("ECG")
    if (
        "LEAD" in ids
        and any(i in ids for i in ("CHEST", "LIMB"))
        and not re.search(r"区别|比较", q.question)
    ):
        ids.remove("LEAD")
    if q.context_entity and q.context_entity not in entity_roles.excluded_entities(
        roles
    ):
        if q.context_entity not in catalogue:
            raise HTTPException(422, "上下文实体不存在或已下架")
        if q.context_entity not in ids and not (
            roles.get("reference") and ids and not plan
        ):
            ids.append(q.context_entity)
    intent = detect_intent(q.question)
    if roles.get("planner", {}).get("provider") == "jev" or roles.get("linked"):
        intent = roles["intent"]
    dimension, required = focus(q.question)
    aspect = requested_aspect(q.question)
    # A literal definition of one alias takes precedence over an action word
    # inside its name. Extra attributes or procedural qualifiers cannot match.
    if len(ids) == 1 and dimension == "procedure" and not aspect and not plan:
        text = norm(q.question).rstrip("?。!")
        if any(
            re.fullmatch(
                r"(?:请问|那么|那)?"
                + re.escape(norm(alias))
                + r"(?:又|到底|究竟)?(?:是什么|是什么意思|指什么|的含义是什么)",
                text,
            )
            for alias in catalogue[ids[0]]["aliases"]
        ):
            dimension, required = "definition", None
    if re.search(
        r"起源于哪|从哪里起源|哪儿起源|起源在哪|源自哪里|起源是什么", q.question
    ):
        dimension, required = "definition", "起源|起搏信号来自"
    if re.search(r"校正的是什么|如何校正|为什么校正|按什么校正|校正了什么", q.question):
        dimension, required = "definition", "校正"
    if plan:
        if re.search(
            r"参考|正常值|机制|范围|多大|多少|多久|几秒|多长|直径|长度|重量|病因|风险|阈值|大小|诊断|振幅|电压值",
            q.question,
        ):
            return Gap("insufficient", "该属性缺少可核对的直接出处。")
        if len(ids) != 1:
            return Gap("clarify", "请指定一个要沿关系查询的起始术语。")
        if aspect:
            return Gap("insufficient", "这项具体属性需要单独核对原文。")
        intent = "chain"
    if (
        intent == "related"
        and set(ids) in ({"LIMB"}, {"CHEST"})
        and dimension == "definition"
    ):
        intent = "definition"
    if intent not in {"related", "comparison", "chain"} and dimension:
        intent = dimension
    if intent == "context" and re.search(
        r"叫|名称|中文名|含意|指哪|指的|怎么理解|代表|表示|描述什么", q.question
    ):
        intent = "definition"
    # Link a reverse lookup via a distinctive published term, e.g. 心室.
    if not ids and dimension and required and re.search("波形", q.question):
        # Distinguish generic chamber activity from a specific repolarization question.
        matches = [
            c
            for c in evidence.values()
            if catalogue[c["entities"][0]]["kind"] == "波形"
            and (c["kind"] == "definition" or dimension == "process")
            and any(k in q.question and k in c["summary"] for k in ("心房", "心室"))
        ]
        precise = [
            c
            for c in matches
            if (
                re.search(required, c["summary"])
                if dimension == "process"
                else "复极" not in c["summary"]
            )
            and "反映" in c["summary"]
        ]
        if len(precise) == 1:
            ids = precise[0]["entities"][:1]
    if not ids and dimension and required:
        lookup_text = norm(q.question)
        if (
            dimension == "procedure"
            and re.search("心电|检查", lookup_text)
            and re.search("不适|症状|心慌", lookup_text)
        ):
            lookup_text += "症状记录"
        terms_in_question = [
            (
                c["entities"][0],
                {
                    norm(t)
                    for t in c["terms"]
                    if len(norm(t)) >= 2 and norm(t) in lookup_text
                },
            )
            for c in evidence.values()
            if c["kind"] == dimension and re.search(required, c["summary"])
        ]
        frequency = Counter(t for _, terms in terms_in_question for t in terms)
        anchors = {
            i for i, terms in terms_in_question if any(frequency[t] == 1 for t in terms)
        }
        if len(anchors) == 1:
            ids = list(anchors)
    if not ids and (REFERENCE.search(q.question) or "那个标签" in q.question):
        return Gap("clarify", "你指的是哪一项检查或哪个术语？")
    return QueryPlan(ids, intent, dimension, required, aspect, plan)
