"""Offline, extract-only proof proposals for scoped definitions and follow-ups."""
import re
from dataclasses import dataclass

from . import chain, entity_roles
from .phenotypes import UP


@dataclass(frozen=True)
class Proof:
    target: str
    passage: str
    revision: str
    reason: str
    prior: str = ""


def allowed(text):
    return not re.search(
        r"《|来源|教材|手册|指南|论文|仅|根据|按照|排除|除了|除外|不|非|没有|未|否认|"
        r"比较|分别|区别|药|治疗|诊断|费用|风险|预后|概率|发生率|患病率|颜色|价格|重量|"
        r"寿命|有没有|是否|能否|为何|为什么会|怎么办|禁忌|剂量|指南|依据|按照|报告|限定|文献|"
        r"\d|毫升|毫克|百分|岁|儿童|孕妇|患者|建议|应该", text)


def definition(card, subject, catalogue):
    """Cross-check the published HPO heading, relation list and source excerpt."""
    if not re.fullmatch(r"HP_\d{7}", subject) or subject not in catalogue:
        return None
    if card["entities"][:1] != [subject] or card["kind"] != "definition":
        return None
    parents = [r["object"] for r in card["relations"]
               if r["predicate"] == UP and r["subject"] == subject]
    if not parents or any(p not in catalogue or p == subject or p not in card["entities"] for p in parents):
        return None
    labels = [catalogue[p]["name"] for p in parents]
    if len(set(labels)) != len(labels):
        return None
    code = subject.replace("_", ":")
    title = catalogue[subject]["name"]
    heading = f"{title}（{code}）的{UP}为{'、'.join(labels)}。"
    body = card["excerpt"].split("\nis_a:")[0].strip()
    if not body or card["summary"] != heading + f"HPO 英文定义为 “{body}”":
        return None
    return body


def facet(text, body):
    """Require an identifiable, supported attribute, not just a matching subject."""
    checks = (
        ("阈值|界值", r"(?:below|above|less than|greater than) \d+"),
        ("参考范围|正常范围", r"normal\w* \d+[-–]\d+ [a-z]+"),
        ("成人", r"\badults?\b"),
        ("时程", r"duration.{0,60}\d+(?:\.\d+)? (?:sec|ms)"),
        ("振幅", r"amplitude.{0,40}\d+(?:\.\d+)? mv"),
        ("沉积", r"deposit"),
        ("层次", r"layer"),
        ("病变", r"lesion"),
        ("区域", r"within|located|region"),
        ("症状", r"symptom|manifested clinically"),
        ("减退", r"reduced|decreased"),
        ("标志物", r"marker"),
        ("黏附", r"adhesion"),
        ("计数减少", r"(?:number|count).*(?:reduced|decreased|below)"),
        ("表达", r"express"),
        ("血管改变", r"artery|vessel|vein"),
        ("状态", r"failed|absence|abnormal"),
    )
    relevant = [pattern for cue, pattern in checks if re.search(cue, text)]
    if relevant:
        return all(re.search(pattern, body, re.I) for pattern in relevant)
    return bool(re.search(r"定义|指的?是什么情况|具体指什么变化|具体表现为什么变化", text))


def one(target, cards, reason, prior=""):
    if len(cards) != 1:
        return None
    c = cards[0]
    return Proof(target, c["id"], c["revision"], reason, prior)


def hpo(target, catalogue, evidence):
    # The graph gives passage IDs, not permission to assert an arbitrary edge.
    ids = {pid for ids in evidence.targets(target, chain.Step(UP)).values() for pid in ids}
    if len(ids) == 1:
        card = evidence[next(iter(ids))]
        body = definition(card, target, catalogue)
        if body:
            return card, body
    return None, None


def background(text, target, parent, catalogue, evidence):
    if (not allowed(text) or not re.search(r"在|属于|作为|归入|类别|背景|看作", text)
            or re.search("上位|下位|谁|前者|后者", text)):
        return None
    card, body = hpo(target, catalogue, evidence)
    if not card or not facet(text, body):
        return None
    forward = evidence.targets(target, chain.Step(UP))
    if (card["id"] not in forward.get(parent, ()) or
            target in evidence.targets(parent, chain.Step(UP))):
        return None
    return one(target, [card], "scoped_definition")


def reference(texts, target, catalogue, evidence):
    first, follow = texts
    if (not all(map(allowed, texts)) or follow.count("它") != 1
            or not re.search("上位|下位", first + follow)):
        return None
    card, body = hpo(target, catalogue, evidence)
    if not card:
        return None
    # Only an explicitly named, directly cited subject can be inherited.
    def direct(text):
        if "直接上位表型" in text:
            if re.search("多少|原因|数量|机制|症状|属性|范围", text):
                return None
            if len(evidence.targets(target, chain.Step(UP))) > 1 and "哪些" not in text:
                return None
            return one(target, [card], "parent_list")
        if "症状" in text and facet(text, body):
            return one(target, [card], "definition_detail")
        if "检查" in text and "识别" in text:
            pattern = r"检查|心电图|成像"
            action = "识别"
        elif "心腔" in text and "血流" in text:
            pattern = r"心[房室].{0,6}心[房室]"
            action = "血流"
        else:
            return None
        matches = []
        for candidate in evidence.values():
            if (candidate["entities"][:1] != [target]
                    or not candidate["summary"].startswith(catalogue[target]["name"])):
                continue
            clauses = re.split(r"[，,]", candidate["summary"].split("。")[0])
            if any(action in s and re.search(pattern, s) and not re.search("不|未|无|否", s)
                   for s in clauses):
                matches.append(candidate)
        return one(target, matches, "direct_attribute")

    start = direct(first)
    if not start:
        return None
    if re.search(r"直接下位|以它为直接上位|直接上位表型是它|将它作为直接上位", follow):
        choices = evidence.targets(target, chain.Step(UP, reverse=True))
        if len(choices) != 1:
            return None
        child = next(iter(choices))
        child_card, child_body = hpo(child, catalogue, evidence)
        if (not child_card or child_card["id"] not in choices[child]
                or child in evidence.targets(target, chain.Step(UP))):
            return None
        if re.search("标志|表达|计数|黏附", follow) and not facet(follow, child_body):
            return None
        end = one(target, [child_card], "unique_child")
    elif "它的直接上位" in follow or "识别它" in follow:
        end = direct(follow)
    else:
        return None
    if end and end.passage != start.passage:
        return start, Proof(target, end.passage, end.revision, end.reason, start.passage)
    return None


def verified(plan, proof, evidence, active):
    if (plan.get("ambiguous") or plan.get("missing_context") or entity_roles.excluded_entities(plan)
            or proof.passage not in evidence or proof.revision not in active
            or evidence[proof.passage]["revision"] != proof.revision):
        return False
    if proof.prior:
        return (plan.get("depends_on") == 1 and plan.get("reference") == proof.target
                and plan.get("context_sources") == [proof.prior] and proof.prior in evidence
                and evidence[proof.prior]["revision"] in active
                and evidence[proof.prior]["entities"][:1] == [proof.target])
    return not plan.get("reference") and plan.get("targets") == [proof.target]
