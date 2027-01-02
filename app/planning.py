"""Interpret a subquestion against the current published vocabulary."""

import re
from collections import Counter
from dataclasses import dataclass

from fastapi import HTTPException

from . import chain, entity_roles
from .compound import REFERENCE, SETTING, unresolved_list
from .decision import detect_intent
from .focus import focus, requested_aspect
from .inference import described_definitions, paired_waves, phenomenon_target, procedure_target, wave_targets
from .properties import DirectProperty, PropertyMatch, direct_property, property_filter
from .roles import analyze_with_catalogue
from .terms import (
    SOURCE_NOUN_PATTERN,
    leading_scope_source,
    norm,
    resolve,
    strip_question_intro,
)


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
    context: tuple[str, ...] = ()
    excluded: tuple[str, ...] = ()
    property_match: PropertyMatch | None = None
    direct: DirectProperty | None = None
    scope: str | None = None
    # Each alternative is a complete ordered set of required definitions.
    definition_support: tuple[tuple[str, ...], ...] = ()


REFERENCE_KINDS = (
    (r"检查|监测", {"检查"}),
    (r"记录", {"检查", "记录", "记录器材"}),
    (r"波群|波形", {"波形"}),
    (r"标签", {"模型标签"}),
    (r"现象|干扰", {"记录质量"}),
    (r"心律|节律", {"心律术语", "模型标签", "波形"}),
    (
        r"指标|数值|参数",
        {
            "测量指标",
            "测量概念",
            "血脂成分",
            "生物标志物",
            "血压表型",
            "心动周期",
            "波形",
        },
    ),
    (r"术语", None),
)


def _unresolved_reference(question, ids, context, catalogue):
    """A typed reference with no matching entity cannot be answered safely."""
    kinds = {
        catalogue[ident]["kind"] for ident in [*ids, *context] if ident in catalogue
    }
    for match in REFERENCE.finditer(question):
        text = match.group(0)
        for pattern, allowed in REFERENCE_KINDS:
            if not re.search(pattern, text):
                continue
            if allowed is None:
                if not kinds:
                    return True
            elif not kinds.intersection(allowed):
                return True
            break
    return False


_QUOTED_SOURCE_SCOPE = re.compile(r"《([^《》,。;?!]{1,80})》[中里内上]")
_TITLE = re.compile(r"《([^《》]+)》")
_CITE = re.compile(r"(?:按照|根据|依据|参照|基于|按|据)$")
_INFIX_SOURCE_SCOPE = re.compile(
    rf"在([^在,。;?!]{{0,40}}(?:{SOURCE_NOUN_PATTERN}))[中里内上]"
)


def quoted_scope(question):
    """Read the source on the original unit, before narrowing to the ask."""
    if "《" not in question:
        return None
    text = norm(question)
    titles = set()
    for title in _TITLE.finditer(text):
        lead = text[:title.start()]
        if not (_CITE.search(lead) or text[title.end():].startswith(("中", "里", "内", "上"))):
            continue
        if re.search(r"(?:不要|不必|无需|不|别|禁止)(?:再)?(?:按照|根据|依据|参照|基于|按|据|在)?$", lead):
            return Gap("insufficient", "无法核对排除资料后的依据。")
        titles.add(title[1])
    if not titles:
        return None
    if len(titles) != 1 or len(_TITLE.findall(text)) != 1:
        return Gap("clarify", "请明确本问需要依据的单一资料。")
    return f"在《{titles.pop()}》中"


def _explicit_scope(question, ids, catalogue):
    """Extract source locatives in leading or subject-internal positions."""
    if not ids:
        return None
    text = strip_question_intro(norm(question)).rstrip("?!。呢")
    quoted = _QUOTED_SOURCE_SCOPE.search(text)
    if quoted:
        return f"在{quoted[1]}中"
    if SETTING.match(question):
        return None
    mentions = [
        (text.find(name), name)
        for ident in ids
        if ident in catalogue
        for alias in catalogue[ident].get("aliases", ())
        if alias and (name := norm(alias)) and name in text
    ]
    if not mentions:
        return None
    subject_start, subject_name = min(
        mentions, key=lambda mention: (mention[0], -len(mention[1]))
    )
    infix = _INFIX_SOURCE_SCOPE.search(text, subject_start + len(subject_name))
    if infix:
        return f"在{infix[1]}中"
    prefix = text[:subject_start]
    source = leading_scope_source(prefix)
    if not source:
        return None
    # Do not treat a clause naming another published entity (e.g. an exam or
    # anatomy setting) as an unregistered source scope.
    if any(
        norm(alias) and norm(alias) in source
        for entry in catalogue.values()
        for alias in entry.get("aliases", ())
    ):
        return None
    return f"在{source}中"


def _chain_plan(q, vocabulary) -> chain.Plan | Gap | None:
    """Only try a leading relation after an inconclusive standalone query."""
    if q._plan.get("linked"):
        return None
    allow_leading = q.context_entity and not q._plan.get("reference")
    for leading in ((False, True) if allow_leading else (False,)):
        plan = chain.inspect_plan(q.question, leading=leading, catalogue=vocabulary)
        if plan.reason in chain.CLARIFY_REASONS:
            return Gap("clarify", chain.CLARIFY_MESSAGES[plan.reason])
        if plan.reason is not None or not plan.steps:
            continue
        # A measurement boundary is a direct attribute, not a second definition.
        if len(plan.steps) == 1 and re.search(
            r"(?:起点|终点)(?:在哪[里儿]?|在哪里)[?？。]*$", q.question
        ):
            return None
        return plan
    return None


_CHAMBER_LOOKUP = re.compile(
    r"(?:(?:在)?(心电图|所属的检查|该检查)[中里上],?)?"
    r"(哪[两二2]种|哪一?[个种])波形(?:分别|各自)?(?:反映|代表|对应)"
    r"(心房|心室)(?:和|与|及|、)(心房|心室)(?:的?电活动)?"
)


def _lookup_text(question):
    """Drop only a leading citation whose source is enforced by retrieval."""
    text = strip_question_intro(norm(question)).rstrip("?。!")
    if isinstance(quoted_scope(text), str):
        return re.sub(
            r"^(?:(?:只|仅)?(?:按照|根据|依据|参照|基于|按|据)|在)?《[^《》]+》[中里内上]?,?",
            "", text,
        )
    return text


def _wave_pair_plan(q, catalogue, evidence):
    match = _CHAMBER_LOOKUP.fullmatch(_lookup_text(q.question))
    if not match:
        return None
    setting, count, first, second = match.groups()
    if first == second or not re.search("[两二2]", count):
        return Gap("clarify", "请明确是否要分别查询两种波形。")
    exam = q.context_entity
    if setting == "心电图":
        exams, ambiguous = resolve(setting, catalogue)
        if ambiguous or len(exams) != 1:
            return Gap("clarify", "请明确要查询的检查。")
        exam = exams[0]
    elif setting and not exam:
        return Gap("clarify", "请明确所指的检查。")
    pairs = paired_waves((first, second), exam, catalogue, evidence)
    if not pairs:
        return Gap("insufficient", "缺少同一检查下分别支持两项的波形定义。")
    if len(pairs) > 1:
        return Gap("clarify", "有多组符合描述的波形，请补充限定条件。")
    waves, support = next(iter(pairs.items()))
    return QueryPlan(list(waves), "related", None, None, None, None,
                     context=(exam,) if exam else (),
                     definition_support=tuple(support))


def _description_plan(q, ids, catalogue, evidence, vocabulary):
    text = _lookup_text(q.question)
    if ids and "的" not in text:
        return None
    plain = re.sub(r"^(?:如果|假如|若|不是|并非|非)", "", text)
    found = described_definitions(plain, vocabulary, evidence)
    if plain != text and found:
        return Gap("clarify", "请补充要核对的具体条件。")
    if found is None or len(found) > 1:
        return Gap("clarify", "这个描述对应多个术语，请补充限定条件。")
    if found:
        subject, support = next(iter(found.items()))
        if subject not in catalogue:
            return Gap("insufficient", "当前缺少这个具体术语的已发布资料。")
        return QueryPlan([subject], "definition", None, None, None, None,
                         definition_support=tuple((pid,) for pid in support))
    return None


def parse(q, catalogue, evidence, vocabulary):
    roles = q._plan
    if q.context_entity in entity_roles.excluded_entities(roles):
        q = q.model_copy(update={"context_entity": None})
    plan = _chain_plan(q, vocabulary)
    if isinstance(plan, Gap):
        return plan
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
    local = not roles.get("_e2") and roles.get("planner", {}).get("provider") != "jev"
    if local and not plan and "波形" in q.question:
        pair = _wave_pair_plan(q, catalogue, evidence)
        if pair:
            return pair
    if (local and not q.context_entity and not roles.get("reference")
            and not entity_roles.excluded_entities(roles)
            and (not ids or (len(ids) == 1 and "的" in q.question))):
        description = _description_plan(q, ids, catalogue, evidence, vocabulary)
        if description:
            return description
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
    if len(ids) == 1 and (not plan or len(plan.steps) == 1) and not roles.get("reference"):
        direct = direct_property(q.question, ids[0], catalogue, evidence)
        if direct:
            return QueryPlan(ids, "context", None, None, None, None, direct=direct)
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
    role_plan = analyze_with_catalogue(lookup, vocabulary, plan=plan, selected=ids)
    if plan:
        # Objects named inside a relation are not additional starting points.
        ids = list(role_plan.targets)
    elif not (roles.get("reference") or roles.get("linked") or roles.get("named_term")):
        ids = list(role_plan.targets) or [
            i
            for i in ids
            if i not in role_plan.excluded and i not in role_plan.contexts
        ]
    context = list(role_plan.contexts)
    excluded = list(role_plan.excluded)
    if (
        plan
        and plan.spans
        and q.context_entity
        and re.match(r"^(?:它|它们|其|这个|该|此|这项|这种)", q.question)
    ):
        # In a pronoun-led relation follow-up the relation starts from the
        # entity just discussed.  A noun in the property tail (for example
        # "心脏电信号" after “使用什么电极片采集”) describes the answer; it is
        # not a new relation anchor.
        tail_after = plan.spans[0][1]
        drop = {
            mention.entity
            for mention in role_plan.mentions
            if mention.role == "target"
            and mention.start >= tail_after
            and mention.entity != q.context_entity
        }
        if drop:
            ids = [ident for ident in ids if ident not in drop]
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
        elif re.search("波形|波群", q.question) and re.search("心房|心室", q.question):
            ids = []
    if (
        "ECG" in ids
        and len(ids) > 1
        and re.search("心电图上|心电图中|心电图里|心电图的", q.question)
        and detect_intent(q.question, ids) not in {"comparison", "related"}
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
    intent = detect_intent(q.question, ids)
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
    if q.context_entity and q.context_entity not in catalogue:
        raise HTTPException(422, "上下文实体不存在或已下架")
    if (
        not ids
        and not context
        and not q.context_entity
        and REFERENCE.search(q.question)
    ):
        return Gap("clarify", "你指的是刚才的哪一项检查或哪个术语？")
    # A definition whose subject is only described ("运动引起的干扰")
    # can overtake a mention that is merely the setting ("动态心电图可能遇到的...").
    if ids and intent == "definition":
        inferred = phenomenon_target(q.question, catalogue, evidence)
        if inferred and set(inferred) != set(ids):
            context.extend(ids)
            ids = list(inferred)
    if not ids:
        inferred = ()
        if (
            q.context_entity
            and catalogue.get(q.context_entity, {}).get("kind") == "检查"
            and re.search(
                r"哪(?:一|两|二|2|几)?(?:种|个)?波(?:形|群)?|波形", q.question
            )
        ):
            inferred = wave_targets(
                q.question, q.context_entity, catalogue, evidence, required
            )
        if not inferred and q.context_entity:
            inferred = phenomenon_target(q.question, catalogue, evidence)
        if inferred:
            ids = list(inferred)
        elif q.context_entity:
            ids = [q.context_entity]
        elif not plan:
            inferred = wave_targets(q.question, None, catalogue, evidence, required)
            if not inferred and dimension == "procedure":
                inferred = procedure_target(q.question, catalogue, evidence, required)
            if inferred:
                ids = list(inferred)
    if q.context_entity and intent == "comparison" and q.context_entity not in ids:
        ids.append(q.context_entity)
    if (
        q.context_entity
        and q.context_entity not in ids
        and q.context_entity not in context
    ):
        context.append(q.context_entity)
    planner = roles.get("planner", {})
    structured = roles.get("_e2") or (
        planner.get("provider") == "jev" and planner.get("batched")
    )
    if structured and not plan and roles["targets"]:
        ids = roles["targets"][:]
        context = [m["entity_id"] for m in roles["mentions"] if m["role"] == "context"]
        excluded.extend(entity_roles.excluded_entities(roles))
    context = [
        ident
        for ident in dict.fromkeys(context)
        if ident not in ids and ident not in excluded and ident in catalogue
    ]
    excluded = [ident for ident in dict.fromkeys(excluded) if ident not in ids]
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
    if not ids and dimension == "procedure" and required:
        inferred = procedure_target(q.question, catalogue, evidence, required)
        if inferred:
            ids = list(inferred)
    if not ids and (REFERENCE.search(q.question) or "那个标签" in q.question):
        return Gap("clarify", "你指的是哪一项检查或哪个术语？")
    if not q.context_entity and _unresolved_reference(
        q.question, ids, context, catalogue
    ):
        return Gap("clarify", "问题中的指代对象仍不明确，请补充具体名称。")
    match = None
    if not plan and not aspect and dimension in {None, "definition"}:
        # For a local plan only, "比较" after an open slot may describe what
        # a method does, rather than a pair of entities the user is comparing.
        local_comparison = (
            intent == "comparison"
            and roles.get("planner", {}).get("provider") != "jev"
            and "比较" in q.question
        )
        if intent in {"context", "definition"} or local_comparison:
            match = property_filter(q.question, set(ids), catalogue, context=context)
            if intent == "definition" and match and len(match.left) + len(match.right) < 4:
                match = None
            if local_comparison:
                if match and match.left and match.right.startswith("比较"):
                    intent = "context"
                else:
                    match = None
    if match and intent == "definition" and len(ids) > 1 and match.subject in ids:
        # The property frame names the syntactic subject; other entity mentions
        # inside its predicate (e.g. "NORM 表示哪一类心电图") are not co-targets,
        # whereas coordinated subjects before the slot (e.g. "P波和QRS波群") are.
        if not any(
            norm(alias) and norm(alias) in match.left
            for other in ids
            if other != match.subject and other in catalogue
            for alias in catalogue[other].get("aliases", ())
        ):
            ids = [match.subject]
    scope = None if plan else _explicit_scope(q.question, ids, catalogue)
    return QueryPlan(
        ids,
        intent,
        dimension,
        required,
        aspect,
        plan,
        tuple(context),
        tuple(excluded),
        match,
        scope=scope,
    )
