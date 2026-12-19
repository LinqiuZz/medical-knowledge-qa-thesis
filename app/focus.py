"""Question dimensions used to check that a retrieved passage addresses the request."""

from dataclasses import dataclass
import re
from typing import Literal

from .terms import active_text, norm

FUNCTION_EVIDENCE = r"参与.{1,12}(?:防御|调节|形成)|帮助.{1,10}抵御"
REFERENCE_RANGE = (
    r"参考(?:值|数值|范围|区间|上限|下限)|正常(?:值|数值|范围|区间|上限|下限|时限|时长)"
)
REFERENCE_QUANTITY = r"(?:参考|一般|通常|正常)[^。！？!?；;\n]{0,8}(?:多少|几)(?:个)?(?:毫秒|秒|毫伏|分钟|次每分钟|次/分钟)"
ORIGIN_EVENT = r"提出|发现|发明|命名|出现"
ORIGIN_DATE = r"\d{3,4}年|\d{1,2}世纪"

DetailKind = Literal["hard_attribute", "role_synonym", "domain_category"]

HARD_MISSING_ATTRIBUTES = re.compile(
    r"重量|直径|发生率|占比|人数|防水等级|容量|保质期|蓝牙版本|屏幕尺寸|"
    r"校验频率|存储格式|防尘级别|价格|费用|售价|保修(?:期|期限)?|厂商|厂家|"
    r"型号|尺寸|功耗|电压|功率|续航|厚度|材质"
)
ROLE_SYNONYM_DETAILS = frozenset(
    {
        "职责",
        "职能",
        "功用",
        "效用",
        "使命",
        "意义",
        "价值",
        "作用",
        "功能",
        "用途",
        "用处",
    }
)
DOMAIN_CATEGORY_SIGNALS: dict[str, tuple[tuple[str, ...], tuple[str, ...]]] = {
    "腔室": (("腔室", "心腔", "心室", "心房"), ("心脏结构",)),
    "心腔": (("腔室", "心腔", "心室", "心房"), ("心脏结构",)),
    "腔室类别": (("腔室", "心腔", "心室", "心房", "属于"), ("心脏结构",)),
    "心腔类别": (("腔室", "心腔", "心室", "心房", "属于"), ("心脏结构",)),
    "血管": (("血管", "动脉", "静脉"), ("血管",)),
    "动脉": (("动脉",), ("血管",)),
    "静脉": (("静脉",), ("血管",)),
    "分支": (("分支", "分出", "动脉", "静脉"), ("血管",)),
    "瓣膜": (("瓣膜", "瓣"), ("心脏结构",)),
    "起止范围": (("起点", "终点", "开始", "结束"), ()),
    "测量范围": (("起点", "终点", "开始", "结束", "量到"), ()),
    "起止位置": (("起点", "终点", "开始", "结束"), ()),
}


@dataclass(frozen=True)
class DetailRequest:
    term: str
    kind: DetailKind


def focus(question):
    question = active_text(question)
    if re.search(r"几个观察角度|电极.{0,3}(?:多少|几个)", question):
        return "definition", r"[一二三四五六七八九十百\d]+个?(?:电极|观察角度)"
    if re.search(r"从哪.{0,5}(?:到|开始)|到哪.{0,3}结束", question) and re.search(
        r"间期|波群|QT", question, re.IGNORECASE
    ):
        return "definition", r"起点|终点|开始|结束"
    if re.search(
        r"(?:怎么|咋|如何)(?:来|形成|产生)|(?:电极接触|运动|体动).{0,10}(?:干扰|关联)",
        question,
    ):
        return "definition", r"干扰|产生|形成|引起"
    if re.search("几个电极|多少个?电极|电极数量|几枚电极", question):
        return "definition", "个电极"
    if re.search(
        "观察平面|从哪.{0,2}面|哪几个导联|导联有哪|包括哪.{0,3}导联", question
    ):
        return "definition", "额面|水平面"
    if re.search("除极|去极化|复极", question):
        return "process", "复极" if "复极" in question else "除极"
    if re.search(r"起点|终点|起止", question) and not re.search(
        "起点和终点|起止|起点与终点|所在|对应|反映", question
    ):
        return "definition", "起点|终点|开始|结束"
    if re.search(
        r"起点(?:和|与|及|、)终点|起止(?:点|位置)|从哪(?:儿|里)?(?:算|量|开始|起)?到哪",
        question,
    ):
        return "definition", r"(?:起点|开始).{0,30}(?:终点|结束)"
    if re.search(
        r"^(?:什么是)?(?:活动日记|症状日记|活动记录)(?:是什么|是什么意思)?[？?。]*$",
        question,
    ):
        return "definition", None
    if re.search(
        r"日记|症状记录|(?:记下?|填写|写下?|记录).{0,12}(?:几点|不适|不舒服|时刻|时间点|症状)|(?:不适|症状|心慌).{0,8}(?:时间|时刻|几点)",
        question,
    ):
        return "procedure", r"日记|症状记录|不适.{0,8}(?:时间|时刻)"
    if re.search(
        r"(?:记录|持续).{0,5}(?:(?:更|得更?)[久长短]|时长|多久|长短|时间.{0,4}(?:差|不同))"
        r"|时间.{0,5}(?:区别|长短)",
        question,
    ):
        return "comparison", r"较长|较短|时长|多久"
    if re.search(r"做什么用|有何用途|有什么用途", question):
        return "definition", r"信号|心率|心律|(?:记录|监测)心电活动"
    if re.search(r"出错|错误|误判|自动心律名称|判读错误", question):
        return "definition", r"出错|错误|误判|自动心律|判读|名称"
    if re.search(
        r"看啥的|干啥的|干嘛的|做啥的|做什么的|干什么的|有什么作用|有何作用|作用是什么|什么作用|"
        r"有什么功能|功能是什么|负责什么|能看|可以看|能不能看|可观察|能观察|看什么|观察什么",
        question,
    ):
        required = r"信号|心率|心律|心跳|节律|用途|观察|记录|测量|监测"
        if re.search(r"作用|功能|负责|干嘛的|干啥的", question):
            required = r"作用|功能|起搏|电脉冲|负责|用于|发出|承担|记录|观察|监测|" + FUNCTION_EVIDENCE
        return "definition", required
    if re.search(
        r"信号|记录(?:的)?(?:是)?什么|观察什么|看(?:什么|啥)的?|(?:观察|了解|看).{0,4}(?:心率|心律|心跳节律)",
        question,
    ):
        return "definition", r"信号|心率|心律"
    if re.search(
        r"反映|反应|哪个部位|哪部分|心脏哪|说的是哪|哪一块|哪块|哪儿|对应(?:哪里|哪|心脏)|心房|心室",
        question,
    ):
        return "definition", r"反映|心房|心室"
    return None, None


def requested_aspect(question):
    """Explicit dimensions requiring support beyond an entity or a definition."""
    question = active_text(question)
    if "病因" in question:
        return r"病因"
    if re.search(
        r"(?:记录|持续|时长|时间).{0,8}(?:多久|多长时间|多少|几(?:个)?(?:小时|分钟|秒))",
        question,
    ):
        # A comparative adjective cannot establish a duration or a numeric difference.
        if re.search(r"差(?:了|距|别)?(?:多少|几)|多(?:了)?(?:多少|几)", question):
            return r"(?:相差|差距|多出|少了).{0,6}\d+(?:\.\d+)?(?:小时|分钟|秒)"
        return r"\d+(?:\.\d+)?(?:个)?(?:小时|分钟|秒|天)"
    if re.search(r"原理|工作机制|测量机制|记录机制", question):
        return r"原理|(?:工作|测量|记录)机制"
    if re.search(
        rf"(?:何时|什么时候|哪一年|哪年|多久前).{{0,8}}(?:{ORIGIN_EVENT})"
        rf"|(?:最早|首次)(?:{ORIGIN_EVENT})",
        question,
    ):
        return (
            rf"(?:{ORIGIN_DATE}).{{0,15}}(?:{ORIGIN_EVENT})"
            rf"|(?:{ORIGIN_EVENT}).{{0,15}}(?:{ORIGIN_DATE})"
        )
    if re.search(REFERENCE_RANGE, question) or re.search(REFERENCE_QUANTITY, question):
        return REFERENCE_RANGE
    return None


def detail_request(text) -> DetailRequest | None:
    """Extract an explicit requested attribute/detail and classify hard vs semantic."""
    # A possessive in a setting is not part of the requested attribute.
    text = re.sub(r"^(?:它|其)?所属的检查(?:中|里|内)(?:的)?", "", text)
    missing = HARD_MISSING_ATTRIBUTES.search(text)
    if missing:
        return DetailRequest(missing[0], "hard_attribute")
    # “X 的防水等级是什么” asks for the rating even if X has a definition.
    match = re.search(
        r"的([\u4e00-\u9fff]{2,10}?)(?:是什么|是多少|有多少|是几|为多少)", text
    )
    if not match and re.search(r"介绍|解释|了解|说明|讲讲|查询", text):
        match = re.search(r"的([\u4e00-\u9fff]{2,12})[？?。！!]*$", text)
    if not match:
        return None
    term = match[1]
    if re.fullmatch(
        r"(?:起点(?:和|与|及|、)终点|起止(?:点|位置))(?:分别)?|作用|位置|功能|方向|起源|起点|终点",
        term,
    ):
        return None
    if term in ROLE_SYNONYM_DETAILS:
        return DetailRequest(term, "role_synonym")
    if term in DOMAIN_CATEGORY_SIGNALS:
        return DetailRequest(term, "domain_category")
    if re.search(
        r"什么|哪|如何|区别|差别|不同|时长|活动|波形|日记|名称|名字|意思|含义|定义|英文|中文|简称|全称|代码|标签|信号|用途",
        term,
    ):
        return None
    return DetailRequest(term, "hard_attribute")


def requested_detail(text):
    """Backwards-compatible wrapper returning the extracted detail term or None."""
    req = detail_request(text)
    return req.term if req else None


def detail_supported(
    req: DetailRequest,
    card,
    *,
    catalogue=None,
    intent: str | None = None,
    ids=(),
) -> bool:
    """Verify whether a qualified passage satisfies a requested detail.

    Hard attributes strictly require explicit textual support in summary/terms.
    Role synonyms and domain categories are verified structurally against the
    passage's role, summary signals, and published entity/relation metadata so
    paraphrases are not falsely rejected by literal substring mismatches.
    """
    target = norm(req.term)
    haystacks = [norm(card["summary"]), *(norm(t) for t in card.get("terms", ()))]
    if any(target in h for h in haystacks):
        return True
    if req.kind == "hard_attribute":
        return False
    if req.kind == "role_synonym":
        wanted = set(ids)
        subject_ok = not wanted or bool(wanted.intersection(card.get("entities", ())))
        return subject_ok and card.get("kind") in {"definition", "procedure", "context"}
    if req.kind == "domain_category":
        signals, entity_kinds = DOMAIN_CATEGORY_SIGNALS.get(req.term, ((), ()))
        summary = haystacks[0]
        if req.term in {"起止范围", "测量范围", "起止位置"}:
            return (
                ("起点" in summary and "终点" in summary)
                or ("开始" in summary and "结束" in summary)
                or ("从" in summary and "到" in summary)
            )
        if any(norm(sig) in summary for sig in signals):
            return True
        if catalogue and entity_kinds:
            linked_ids = set(card.get("entities", ()))
            for rel in card.get("relations", ()):
                linked_ids.add(rel["subject"])
                linked_ids.add(rel["object"])
            for eid in linked_ids:
                entry = catalogue.get(eid) or {}
                if entry.get("kind") in entity_kinds and eid not in set(ids):
                    return True
        return False
    return False
