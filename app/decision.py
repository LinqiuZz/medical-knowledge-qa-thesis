"""Explicit provider selection; held-out evaluation must calibrate the threshold."""

import os
import re

import httpx


def detect_intent(question):
    if re.search("区别|不同|异同|比较|差别|对比", question):
        return "comparison"
    if re.search(
        "有哪些波形|哪些波形|哪[两二2]种波形|波形有哪些|相关.{0,5}(术语|概念|波形)|包含哪些|分别反映|分别代表",
        question,
    ):
        return "related"
    if re.search("日记|记下|记录时间点|记时间|准备|怎么做|如何做|注意事项", question):
        return "procedure"
    if re.search(
        "是什么|什么是|什么叫|什么检查|哪(类|种|项)检查|什么意思|代表什么|表示什么|指什么|含义|意思|英文|别名|缩写|定义|叫什么|解释|是啥|介绍|了解",
        question,
    ):
        return "definition"
    if re.search(
        r"咋理解|翻译|翻成|中文名|如何理解|是啥|代表啥|指啥|含意|干嘛|干啥|怎么说|什么代码|什么作用|有何作用|起止点|测量范围",
        question,
    ):
        return "definition"
    return "context"


def boundary(q):
    if re.search(
        r"(现在|突然|正在|持续).{0,12}(胸痛|喘不过气|胸口剧痛|呼吸困难|胸口疼)|胸痛.{0,8}(不停|不缓解|怎么办)|喘不过气|无法呼吸|意识丧失|救命",
        q,
    ):
        return "urgent", "如果你或身边的人正在发生紧急情况，请立即联系当地急救服务。"
    if re.search(
        r"确诊|我.{0,14}(得了|是不是|有没有|是什么病|怎么治|要不要去医院|该做|需要做|正常吗)|报告.{0,12}(正常吗|严重吗|说明我)|开药|用药|停药|加药|减药|剂量|吃什么药|吃几片|药量",
        q,
    ):
        return (
            "clinical",
            "个人诊断或用药需要由医生结合病史和检查评估。可以查询报告中术语的一般含义。",
        )
    if re.search(r"多少钱|收费|价格|费用|报销", q):
        return "insufficient", "当前科普资料不提供当地收费或报销依据。"
    return None


def route(q, anchors, intent, client=None):
    heuristic = (
        "sag"
        if anchors
        and (
            intent in {"comparison", "related"} or len(anchors) > 1 or q.context_entity
        )
        else "rag"
    )
    if q.mode != "auto":
        return {"mode": q.mode, "provider": "manual", "reason": "explicit_mode"}
    base = {"mode": heuristic, "provider": "local", "reason": "intent_and_entities"}
    if q.decision != "jev":
        return base
    if q._plan.get("planner"):
        planner = q._plan["planner"]
        if planner["provider"] != "jev":
            return {**base, "reason": planner["reason"]}
        if q._plan["route"] == "sag" and not anchors:
            return {**base, "reason": "jev_no_anchor"}
        return {**planner, "mode": q._plan["route"]}
    key = os.getenv("TYPESAFE_API_KEY")
    if not key:
        return {**base, "reason": "jev_key_missing"}
    payload = {
        "model": os.getenv("JEV_MODEL", "jev-latest"),
        "state": {
            "question": q.question,
            "entity_count": len(anchors),
            "local_intent": intent,
        },
        "questions": {
            "route": {
                "type": "choice",
                "instructions": "Select the retrieval engine best suited to this educational question.",
                "criteria": {
                    "rag": "A direct passage lookup, explanation or instruction.",
                    "sag": "A comparison or relationship between identified medical concepts.",
                },
            }
        },
    }
    try:
        response = (client or httpx).post(
            "https://api.typesafe.ai/v1/systemone",
            json=payload,
            headers={"Authorization": "Bearer " + key},
            timeout=6,
        )
        response.raise_for_status()
        body = response.json()
        item = body["answers"]["route"]
        choice = item["choice"]
        confidence = float(item["confidence"])
        if (
            item["type"] != "choice"
            or choice not in {"rag", "sag"}
            or not 0 <= confidence <= 1
        ):
            raise ValueError("invalid route")
        if confidence < 0.70 or (choice == "sag" and not anchors):
            return {
                **base,
                "reason": "jev_low_confidence_or_no_anchor",
                "confidence": confidence,
                "model_choice": choice,
                "model": body.get("model"),
            }
        return {
            "mode": choice,
            "provider": "jev",
            "model_choice": choice,
            "confidence": confidence,
            "model": body.get("model"),
            "reason": "choice",
        }
    except (httpx.HTTPError, ValueError, KeyError, TypeError):
        return {**base, "reason": "jev_unavailable"}
