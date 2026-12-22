"""Question dimensions used to check that a retrieved passage addresses the request."""

import re

from .terms import active_text, norm

FUNCTION_EVIDENCE = r"参与.{1,12}(?:防御|调节|形成)|帮助.{1,10}抵御"
REFERENCE_RANGE = (
    r"参考(?:值|数值|范围|区间|上限|下限)|正常(?:值|数值|范围|区间|上限|下限|时限|时长)"
)
REFERENCE_QUANTITY = r"(?:参考|一般|通常|正常)[^。！？!?；;\n]{0,8}(?:多少|几)(?:个)?(?:毫秒|秒|毫伏|分钟|次每分钟|次/分钟)"
ORIGIN_EVENT = r"提出|发现|发明|命名|出现"
ORIGIN_DATE = r"\d{3,4}年|\d{1,2}世纪"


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


def requested_detail(text):
    # A possessive in a setting is not part of the requested attribute.
    text = re.sub(r"^(?:它|其)?所属的检查(?:中|里|内)(?:的)?", "", text)
    missing = re.search(
        r"重量|直径|发生率|占比|人数|防水等级|容量|保质期|蓝牙版本|屏幕尺寸|校验频率|存储格式|防尘级别",
        text,
    )
    if missing:
        return missing[0]
    # “X 的防水等级是什么” asks for the rating even if X has a definition.
    match = re.search(
        r"的([\u4e00-\u9fff]{2,10}?)(?:是什么|是多少|有多少|是几|为多少)", text
    )
    if not match and re.search(r"介绍|解释|了解|说明|讲讲|查询", text):
        match = re.search(r"的([\u4e00-\u9fff]{2,12})[？?。！!]*$", text)
    if match and re.fullmatch(
        r"(?:起点(?:和|与|及|、)终点|起止(?:点|位置))(?:分别)?|作用|位置|功能|方向|起源|起点|终点",
        match[1],
    ):
        return None
    if match and not re.search(
        r"什么|哪|如何|区别|差别|不同|时长|活动|波形|日记|名称|名字|意思|含义|定义|英文|中文|简称|全称|代码|标签|信号|用途",
        match[1],
    ):
        return match[1]
    return None


# Keep the direction and destination together. A broad function cue, e.g.
# receiving returning blood, cannot establish a specific outgoing flow.
# Both the prepositional order (向<destination>供血), the disposal order
# (把血泵到<destination>) and the subject-verb-object order
# (泵血到/至/向<destination>, 送血到, 向<destination>输血) are accepted.
_FLOW_VERB = r"(?:供血|泵血|送血|输血|输送血液)"
_BLOOD_FLOW = re.compile(
    rf"(?:向|往|为|给|对)(?P<before>[\u3400-\u9fff]{{1,12}}?){_FLOW_VERB}"
    r"|(?:把|将)?血液?(?:泵|输送|送)(?:向|往|入|至|到)(?P<after>[\u3400-\u9fff]+)"
    rf"|{_FLOW_VERB}(?:向|往|到|至|入)(?P<after2>[\u3400-\u9fff]+)"
)
_FLOW_BOUNDARY = re.compile(r"吗|么|呢|的|还是|以及|或者|并且|而且|以便")
_DESTINATION_NAMES = {"周身": "体循环", "全身": "体循环"}
# A flow verb paired with directional syntax is a direction query even when
# the local grammar above cannot resolve its destination.  Definition lookups
# must fail closed instead of falling back to an unrelated definition.
_FLOW_CUE = re.compile(r"供血|泵血|送血|输血|血液?(?:泵|输送|送)")
_DIRECTION_CUE = re.compile(r"[向往到至入]|给|为|对|把|将")


def _flow_destination(match):
    name = match["before"] or match["after"] or match["after2"]
    name = _FLOW_BOUNDARY.split(name, 1)[0]
    # In 为向<destination>泵血 the matched 为 is the copula and 向 begins
    # the destination phrase.
    if match["before"] is not None and len(name) > 1 and name[0] in "向往到至入":
        name = name[1:]
    return _DESTINATION_NAMES.get(name, name)


def flow_destinations(text):
    return [_flow_destination(match) for match in _BLOOD_FLOW.finditer(norm(text))]


def has_flow_cue(text):
    """Whether text contains flow-direction syntax (parsed or not)."""
    text = norm(text)
    return bool(_FLOW_CUE.search(text) and _DIRECTION_CUE.search(text))


_FLOW_NEGATION = re.compile(r"不|未|没有|并非|而是|不是|不能|可能")
_FLOW_LEAD = re.compile(
    r"(?:的|之|是|为|可|可以|能|会|要|主要|功能|作用|职责|任务|特点|"
    r"负责|承担|承担着|用来|用于|专门|一直|持续|直接|将|把|也|则|就|"
    r"通过|借助|经|由|有|具有|表现|（|）|\(|\)|“|”|\"|『|』)*"
)
_FLOW_SENTENCE = re.compile(r"[^。!?;]+[。!?;]*")
_FLOW_QUESTION_CUE = re.compile(
    r"是否|是不是|能不能|会不会|能否|可否|有没有|为什么|怎么|怎样"
)
_FLOW_HYPOTHESIS_CUE = re.compile(
    r"可能|也许|大概|似乎|推测|怀疑|如果|假设|假如"
)
_FLOW_TRAILING_QUESTION = re.compile(r"[吗么呢]$")
# Trailing predicates that negate the assertion made earlier in the same
# clause (e.g. 并非事实 / 并不成立 / 说法错误). A contrast that excludes a
# different destination (向远端供血而不是向近端供血) does not match these.
_FLOW_TRAILING_NEGATION = re.compile(
    r"并非(?:如此|事实|真的|正确|属实|成立|实际情况)?"
    r"|非(?:事实|如此)"
    r"|并不是?(?:事实|真的|如此|成立|正确|属实|这样|实际情况)"
    r"|不是(?:事实|真的|如此|成立|正确|属实|这样|实际情况)"
    r"|不成立|不属实|不正确|不可能|不准确|不对(?:的)?|有误|错误"
    r"|未(?:证实|经证实|被证实)"
    r"|(?:说法|结论|观点|断言|描述|认识|表述)(?:错误|有误|不对|不成立|不正确)"
)


def _terminal_question(text):
    if "?" in text:
        return True
    body = text.strip().rstrip("。!;.,、")
    return bool(body) and bool(_FLOW_TRAILING_QUESTION.search(body))


def _unasserted(text):
    if _terminal_question(text):
        return True
    body = text.strip().rstrip("。!;.,、")
    if not body:
        return True
    return bool(_FLOW_QUESTION_CUE.search(body) or _FLOW_HYPOTHESIS_CUE.search(body))


def supports_flow(summary, aliases, target):
    """Only a positive assertion in the named subject's own clause qualifies."""
    for sentence in _FLOW_SENTENCE.findall(norm(summary)):
        sentence_question = _terminal_question(sentence)
        for clause in re.split(r"[,、。!?;]", sentence):
            if not clause or sentence_question or _unasserted(clause):
                continue
            for alias in aliases:
                name = norm(alias)
                if not name or not clause.startswith(name):
                    continue
                tail = clause[len(name):]
                for flow in _BLOOD_FLOW.finditer(tail):
                    prefix = tail[: flow.start()]
                    # Negation qualifies the predicate only when it precedes the
                    # flow verb in the same clause; a trailing contrast
                    # ( ...泵血而不是... ) does not cancel the asserted flow.
                    if _FLOW_NEGATION.search(prefix) or not _FLOW_LEAD.fullmatch(prefix):
                        continue
                    if _flow_destination(flow) != target:
                        continue
                    rest = tail[flow.end():]
                    if _FLOW_TRAILING_NEGATION.search(rest):
                        continue
                    return True
    return False
