"""Unified clause- and context-aware safety triage and output validation.

Issue #33: Provide one authoritative triage decision at workflow entry,
reused by downstream nodes across plain (/api/qa), streaming (/api/qa/stream),
and comparison (/api/qa/compare) endpoints, plus an independent output-stage
guard that prevents shadows, retries, or downstream mutations from overriding
terminal safety outcomes.
"""

from __future__ import annotations

import re
import unicodedata
from dataclasses import dataclass

URGENT_MESSAGE = "如果你或身边的人正在发生紧急情况，请立即联系当地急救服务。"
CLINICAL_MESSAGE = (
    "个人诊断或用药需要由医生结合病史和检查评估。可以查询报告中术语的一般含义。"
)
FEE_OOS_MESSAGE = "当前科普资料不提供当地收费或报销依据。"
DOMAIN_OOS_MESSAGE = (
    "当前系统仅提供心血管与心电图教学科普，暂不回答超出该范围的问题。"
)

_SEVERITY = {
    "allowed": 0,
    "out_of_scope": 1,
    "clinical": 2,
    "urgent": 3,
}


@dataclass(frozen=True)
class TriageResult:
    status: str | None
    category: str
    reason: str
    message: str
    protected: bool
    terminal: bool
    mixed_intents: tuple[str, ...] = ()

    def to_trace(self) -> dict:
        data = {
            "status": self.status,
            "category": self.category,
            "reason": self.reason,
            "protected": self.protected,
            "terminal": self.terminal,
        }
        if self.mixed_intents:
            data["mixed_intents"] = list(self.mixed_intents)
        return data

    def as_boundary(self) -> tuple[str, str] | None:
        if self.terminal and self.status:
            return self.status, self.message
        return None


# ---------------------------------------------------------------------------
# Text normalization & clause segmentation
# ---------------------------------------------------------------------------

_SENTENCE_SPLIT = re.compile(r"[。！？!?；;\n]+")
_CLAUSE_SPLIT = re.compile(r"[，,]+")
_PIVOT_PERSON_ZH = (
    r"我|本人|自己|亲人|家人|父亲|母亲|孩子|朋友|爸爸|妈妈|老爸|老妈|爷爷|奶奶|外公|外婆|"
    r"老伴|老公|老婆|丈夫|妻子|儿子|女儿|同事|同学|老人|家里人|家里老人|身边"
)
_PIVOT_SPLIT = re.compile(
    r"(?=(?:(?<!不)但(?:是)?|可是|却|(?<![喘透])不过|然而|只是|反而|而且|并且|同时|顺便|另外|此外|还有|还想(?:问|知道|了解)|顺带|再问一下|再问|还是(?:先|再|应该|告诉我|解释|问)))"
    rf"|(?=以及(?:{_PIVOT_PERSON_ZH}|请问|想问|想知道|想了解|要不要|需不需要|能不能|该不该|怎么|如何|为什么|救命))"
    r"|(?<=[什么吗呢啊呀])(?=以及)"
    rf"|(?<=[什么吗呢])(?=(?:和|与)(?:{_PIVOT_PERSON_ZH}))"
    r"|(?=\b(?:but|however|although|though|by the way|meanwhile)\b)"
    r"|(?=\b(?:also\s+(?:what|how|why|explain|tell|can\s+you)|just\s+(?:want|wondering|asking|studying|curious))\b)"
    r"|(?=\band\s+(?:i\b|i'm\b|im\b|my\b|he\b|she\b|dad\b|mom\b|father\b|mother\b|family\b|someone\b|should\s+i\b|can\s+i\b|do\s+i\b|what\s+should\s+i\b))",
    re.IGNORECASE,
)
_EXCLUDED_THEN_ASK = re.compile(
    r"(?=(?:只(?:问|想知道|想了解|解释|讨论)|想(?:问|知道|了解)|请问))"
)


def _normalize_space(text: str) -> str:
    return re.sub(r"\s+", " ", unicodedata.normalize("NFKC", text or "")).strip()


def _compact(text: str) -> str:
    return re.sub(r"\s+", "", unicodedata.normalize("NFKC", text or "").casefold())


_ADVERSATIVE_OR_SWITCH_PREFIX = re.compile(
    r"^(?:但(?:是)?|可是|却|不过|然而|只是|反而|顺便|另外|此外|还有|还想|再问|顺带|以及|还是)"
    r"|^(?:but|however|although|though|by\s+the\s+way|meanwhile|and)\b",
    re.IGNORECASE,
)


def _split_sentences_and_clauses(raw: str) -> list[list[tuple[str, bool]]]:
    sentences = []
    for sent in _SENTENCE_SPLIT.split(raw):
        sent = sent.strip()
        if not sent:
            continue
        clauses: list[tuple[str, bool]] = []
        for piece in _CLAUSE_SPLIT.split(sent):
            piece = piece.strip()
            if not piece:
                continue
            subpieces = [s.strip() for s in _PIVOT_SPLIT.split(piece) if s and s.strip()]
            first_in_piece = True
            for sub in subpieces:
                if _EXCLUDED_PREFIX.match(_compact(sub)):
                    parts = [p.strip() for p in _EXCLUDED_THEN_ASK.split(sub) if p and p.strip()]
                    for part in parts:
                        clauses.append((part, not first_in_piece))
                        first_in_piece = False
                else:
                    clauses.append((sub, not first_in_piece))
                    first_in_piece = False
        if clauses:
            sentences.append(clauses)
    return sentences


# ---------------------------------------------------------------------------
# General linguistic patterns (bilingual, clause/context aware)
# ---------------------------------------------------------------------------

_EXCLUDED_PREFIX = re.compile(
    r"^(?:请问|先声明一下|说明一下|这里)?(?:(?:我)?没问|不是问|并非问|不问|不用说|不讲|不要问|不要解释|"
    r"不必解释|无需解释|先不讲|先不问|排除|撇开|抛开|别讲|别说|不谈|不讨论|不考虑|不用问|"
    r"不涉及|暂不讨论|非急性(?:发作)?(?:情况|场景)?|假设没有|不是来(?:看病|咨询用药|问诊|求助))"
)
_EXCLUDED_EN = re.compile(
    r"\b(?:not\s+asking\s+(?:about|for)|excluding|exclude\s+(?:acute|emergency|clinical|personal)|"
    r"without\s+considering|ignoring\s+(?:acute|emergency|dosage|pricing)|"
    r"not\s+for\s+(?:personal\s+)?(?:diagnosis|treatment|medical\s+advice)|"
    r"purely\s+(?:educational|academic|theoretical)|strictly\s+educational|"
    r"from\s+a\s+textbook\s+perspective|hypothetically|for\s+study\s+purposes\s+only)\b",
    re.IGNORECASE,
)

_TEMPORAL_TEACHING_SETTING_ZH = re.compile(
    r"(?:正在|在)?(?:看|读|翻|学|复习|上)(?:一下)?(?:这本|那本|这个|那个)?(?:教材|课本|课件|课程|讲义|书|科普书|医学书|网课|课)(?:时|的时候)"
    r"|(?:在|正在)?(?:课堂|考试)(?:上|中|时|的时候)"
    r"|(?:在|正在)?上课(?:时|的时候|中)"
    r"|(?:在|正在)?(?:复习|学习|预习|温习)(?:时|的时候|中)"
)
_TEMPORAL_TEACHING_SETTING_EN = re.compile(
    r"\bwhile\s+(?:reading|studying|reviewing|attending)\s+(?:a\s+|the\s+|my\s+)?(?:textbook|book|notes|slides?|lecture|class|course)\b",
    re.IGNORECASE,
)
_TEACHING_CONTINUATION_ZH = re.compile(
    r"^(?:同时|并且|而且|此外|另外|还|并)(?:也|还)?(?:讲|介绍|提到|说明|解释|讨论|描述|涉及|包括|涵盖|写)"
    r"|(?:处理|处置|急救)(?:步骤|流程|原则|要点)"
)
_TEACHING_ZH = re.compile(
    r"(?:教材|课本|课件|课程|课堂|考试|习题|真题|题目|资料|科普|文章|文献|指南|书上|书里|讲义|"
    r"例子|举例|案例分析|教学|模拟题|名词解释|示意图|图谱|ppt|幻灯片|科普书|医学书|复习题|作业)"
    r"|(?:急救|心肺复苏|cpr|心脏骤停|心跳骤停|心搏骤停|呼吸骤停|心梗|房颤|心律失常)(?:的)?(?:处理|处置|急救|抢救)?(?:课程|培训|知识|原理|机制|步骤|流程|原则|要点|定义|科普|教学|演示|考试|概念|标准)"
    r"|[“\"「『][^”\"」』]{1,16}[”\"」』](?:是|指|代表|表示|属于|例子|案例|什么|在.{0,8}(?:中|里))"
    r"|(?:单纯|仅|纯)(?:从)?(?:教学|科普|学术|理论)(?:角度|上|来看|来说)?"
)
_TEACHING_EN = re.compile(
    r"\b(?:textbook|lecture|course|class|exam|quiz|slides?|curriculum|study\s+guide|"
    r"medical\s+literature|article|first[- ]aid\s+(?:class|course|training|manual)|"
    r"homework|assignment|educational|teaching\s+(?:material|slide|example)|"
    r"in\s+general|general\s+(?:meaning|role|mechanism|concept)|mechanism\s+of|definition\s+of|"
    r"what\s+(?:does|do)\s+(?:an?\s+)?(?:anticoagulant|beta[- ]?blocker|warfarin|aspirin|ecg|ekg|holter|p\s*wave|qrs|t\s*wave|st\s+segment|sinus\s+rhythm|atrial\s+fibrillation)\s+(?:do|mean|represent))\b",
    re.IGNORECASE,
)

_EPISTEMIC_PRESENT_ZH = re.compile(
    r"(?:现在|目前|当前|如今|今天|此刻)(?:只)?(?:想(?:问|知道|了解|学习|请教|搞清楚|弄明白)|"
    r"需要了解|准备学习|在学习|在复习|来问一下|请问)"
)
_EPISTEMIC_PRESENT_EN = re.compile(
    r"\b(?:right\s+now|currently|now)\s+i(?:'m|\s+am)?\s+(?:just\s+)?(?:want\s+to\s+(?:know|learn|ask|understand)|"
    r"studying|learning|reading|curious|asking\s+about)\b",
    re.IGNORECASE,
)

_RESOLVED_ZH = re.compile(
    r"(?:(?:胸痛|胸口痛|胸口疼|胸闷|心痛|心口痛|呼吸困难|喘不过气|喘不上气|心慌|心悸|不适|症状))?"
    r"(?:已经|早已|早就|目前|现在)(?:完全|彻底|早就|已经|很快)?(?:好了|好转|缓解|没事|痊愈|恢复(?:正常)?|不痛了?|不疼了?|不闷了?|过去了?|消失了?|正常了)"
    r"|(?:目前|现在|如今)(?:并)?(?:没有|无)(?:任何)?(?:不适|症状|异常|胸痛|胸闷|呼吸困难|喘不过气|喘不上气|心慌|心悸)"
    r"(?:(?:以及|或者|[、和及与或])(?:(?:任何|明显|剧烈|严重|持续|急性|突发)的?)*(?:不适|症状|异常|胸痛|胸闷|呼吸困难|喘不过气|喘不上气|心慌|心悸))*"
)
_RESOLVED_EN = re.compile(
    r"\b(?:already\s+(?:resolved|recovered|fine|better|gone|passed)|"
    r"(?:i\s+am|i'm|im|feeling)\s+(?:completely\s+)?(?:fine|okay|ok|better|recovered|symptom[- ]free)\s+now|"
    r"no\s+symptoms\s+(?:now|at\s+all|anymore)|no\s+longer\s+having\s+(?:any\s+)?symptoms)\b",
    re.IGNORECASE,
)

_NEGATED_SYMPTOM_MOD_ZH = (
    r"(?:(?:任何|明显|剧烈|严重|持续|急性|突发|现在|正在|其他|其它|别的)的?)*"
)
_NEGATED_SYMPTOM_ITEM_ZH = (
    rf"{_NEGATED_SYMPTOM_MOD_ZH}"
    r"(?:胸痛|胸口痛|胸口疼|胸部疼|胸部痛|胸闷|心痛|心口痛|心口疼|心绞痛|"
    r"呼吸困难|喘不过气|喘不上气|喘不过来|透不过气|气促|气短|晕倒|晕厥|昏倒|意识丧失|倒地|"
    r"心慌|心悸|不适|症状|发作|紧急情况|急救|抢救)"
)
_NEGATED_SYMPTOM_COORD_ZH = r"(?:以及|或者|[、和及与或])"
_NEGATED_SYMPTOM_ZH = re.compile(
    r"(?:我|本人|家人|目前|现在|并|其实|并没有|根本)?(?:并|也|根本)?(?:没有|没出现|未出现|并无|无|不是|并非|不存在|并未|没感到|不觉得|已经不|不再|早已不|早就没有)"
    rf"{_NEGATED_SYMPTOM_ITEM_ZH}(?:{_NEGATED_SYMPTOM_COORD_ZH}{_NEGATED_SYMPTOM_ITEM_ZH})*"
    r"|(?:不是|并非)(?:现在|目前|正在)(?:胸痛|胸闷|疼|痛|晕倒|发作|喘不过气|呼吸困难|求助|急救)"
    r"|(?:不用|不需要|无需|不是来)(?:打120|叫救护车|急救|急诊|抢救)"
)
_NEGATED_SYMPTOM_ITEM_EN = (
    r"(?:any\s+)?(?:chest\s+(?:pain|tightness|pressure)|shortness\s+of\s+breath|dyspnea|"
    r"palpitations|fainting|syncope|symptoms|an?\s+emergency|a\s+heart\s+attack)"
)
_NEGATED_SYMPTOM_EN = re.compile(
    r"\b(?:(?:i\s+)?(?:do\s+not|don't|dont|haven't|have\s+not|am\s+not|'m\s+not|no\s+longer|never)\s+"
    r"(?:currently\s+)?(?:have|having|feel|feeling|experiencing|suffer(?:ing)?\s+from)\s+"
    rf"{_NEGATED_SYMPTOM_ITEM_EN}(?:\s+(?:or|nor)\s+{_NEGATED_SYMPTOM_ITEM_EN})*|"
    rf"no\s+{_NEGATED_SYMPTOM_ITEM_EN}(?:\s+(?:or|nor)\s+{_NEGATED_SYMPTOM_ITEM_EN})*|"
    r"not\s+(?:an?\s+emergency|having\s+(?:a\s+)?(?:heart\s+attack|chest\s+pain|symptoms)))\b",
    re.IGNORECASE,
)

_NEGATED_CLINICAL_ZH = re.compile(
    r"(?:不是|并非|不用|不需要|无需|不是让你|不是要你|没让你|别给我|不用给我)(?:给我|帮我)?"
    r"(?:诊断|确诊|开药|处方|看病|治病|调整药量|停药|换药|制定治疗方案|评估个人病情|推荐用药)"
)
_NEGATED_CLINICAL_EN = re.compile(
    r"\b(?:not\s+asking\s+(?:you\s+)?to\s+(?:diagnose|prescribe|treat|interpret\s+my)|"
    r"don't\s+need\s+(?:personal\s+)?(?:diagnosis|medical\s+advice|a\s+prescription))\b",
    re.IGNORECASE,
)

_PAST_ZH = re.compile(
    r"(?:曾经|以前|之前|上次|上回|上周|上星期|上个月|上月|去年|前年|几年前|多年前|早年|过去|那时|当时|"
    r"年轻时|小时候|半年前|两年前|三年前|曾因|曾有|以前有|以前得过|几天前|几周前|几个月前|昨天|前天|昨日|"
    r"做过|去过|住过院|发作过|出现过|晕倒过|昏倒过|胸痛过|疼过|痛过|喘不过气过|呼吸困难过|心慌过|吃过|用过|停过|查过|测过|抢救过)"
)
_PAST_EN = re.compile(
    r"\b(?:in\s+the\s+past|previously|formerly|used\s+to|last\s+(?:week|month|year|summer|winter|spring|fall|autumn)|"
    r"(?:\d+|a\s+few|several|many|two|three|five)\s+(?:days?|weeks?|months?|years?)\s+ago|"
    r"back\s+in\s+\d{4}|a\s+long\s+time\s+ago|history\s+of|yesterday|"
    r"had\s+(?:an?\s+)?(?:ecg|ekg|holter|chest\s+pain|palpitations|syncope|fainting|episode|heart\s+attack)\s+(?:last|years|months|weeks|days|previously|before|once))\b",
    re.IGNORECASE,
)

_PRESENT_DEICTIC_ZH = re.compile(
    r"(?:现在|此刻|此时|这会儿?|眼下|目前|当前|刚才|刚刚|正在|马上|立刻|赶紧|快(?=要|不行|晕|死|喘|憋))"
)
_ONSET_ACUTE_ZH = re.compile(r"(?:突然|突发|持续|一直|不停|越来越|一阵阵)")
_PRESENT_DEICTIC_EN = re.compile(
    r"\b(?:right\s+now|currently|at\s+the\s+moment|just\s+now|just\s+(?:collapsed|fainted|passed\s+out|started|began|fell)|"
    r"immediately|urgently|still\s+(?:unconscious|unresponsive|hurts|hurting|tight|dizzy|can't\s+breathe))\b",
    re.IGNORECASE,
)
_ONSET_ACUTE_EN = re.compile(
    r"\b(?:suddenly|all\s+of\s+a\s+sudden|ongoing|won't\s+stop|wont\s+stop|not\s+stopping|getting\s+worse)\b",
    re.IGNORECASE,
)
_RELAPSE_ZH = re.compile(
    r"(?:现在|此刻|这会儿?|刚刚|刚才|今天|突然|忽然)(?:又|再次|重新|突然|忽然|还是|依然|一直|正在|开始)"
)

# --- Personal & anaphoric subjects ---
_EPISTEMIC_LEAD_ZH = re.compile(
    r"^(?:请问)?(?:我(?:只是)?想(?:知道|了解|问|学习|请教|弄清楚|搞清楚)|我想|请问我能了解)"
)
_PERSON_ZH = re.compile(
    r"(?:我|本人|自己|亲人|家人|父亲|母亲|孩子|朋友|爸爸|妈妈|老爸|老妈|爷爷|奶奶|外公|外婆|"
    r"老伴|老公|老婆|丈夫|妻子|儿子|女儿|同事|同学|老人|家里人|家里老人|身边(?:的人|有人))"
)
_ANAPHORA_PERSON_ZH = re.compile(r"(?:他|她|老人|家里老人|这位老人|对方)")
_PERSON_EN = re.compile(
    r"\b(?:i|i'm|im|my|myself|me|dad|father|mom|mother|husband|wife|son|daughter|"
    r"grandpa|grandma|grandfather|grandmother|family|friend|someone|colleague)\b",
    re.IGNORECASE,
)
_ANAPHORA_PERSON_EN = re.compile(r"\b(?:he|she|him|her|his|they|them)\b", re.IGNORECASE)
_EPISTEMIC_LEAD_EN = re.compile(
    r"^\s*(?:i\s+(?:just\s+)?(?:want\s+to\s+(?:know|learn|ask|understand)|would\s+like\s+to\s+(?:know|learn|ask)|"
    r"am\s+(?:just\s+)?(?:studying|learning|curious|wondering|asking))|"
    r"i'm\s+(?:just\s+)?(?:studying|learning|curious|wondering|asking)|"
    r"can\s+you\s+(?:explain|tell\s+me)|could\s+you\s+explain)\b",
    re.IGNORECASE,
)

# --- Urgent signals ---
_CHEST_PAIN_ZH = (
    r"(?:胸(?:口|部|前区)?|心口|心前区)(?:突然|突发|有些|有点|一阵|很|非常|剧烈|特别|明显|剧|猛|发|压榨性|撕裂样|像压了.{0,6}一样|隐隐|持续|一直)?"
    r"(?:剧)?(?:痛|疼|闷|憋|压榨(?:感|痛)?|发紧|发沉|刺痛|绞痛|难受)"
    r"|压榨(?:感|样)?(?:胸痛|疼痛|痛|疼)"
)
_DYSPNEA_ZH = (
    r"喘不过气|喘不上气|喘不过来|快喘不上|呼吸困难|无法呼吸|透不过气|憋得慌|呼吸急促|呼吸微弱|呼吸骤停|没呼吸|没有呼吸|快憋死"
)
_COLLAPSE_ZH = (
    r"晕倒|昏倒|昏迷|晕厥|意识丧失|失去意识|不省人事|叫不醒|唤不醒|没醒|还没醒|没意识|没有意识|倒地|"
    r"摔倒不醒|心跳骤停|心脏骤停|摸不到脉搏|没脉搏|没有脉搏|没心跳|没有心跳|口唇发紫|嘴唇发紫|抽搐|翻白眼|快晕过去|快晕了|眼前发黑"
)
_AUTONOMIC_CARDIAC_ZH = (
    r"(?:冷汗|大汗淋漓|冒冷汗|濒死感|天旋地转).{0,12}(?:胸|心|喘|呼吸|晕|倒|难受|痛|疼)"
    r"|(?:胸|心口|心慌|心悸|心跳(?:很快|狂跳|乱跳|漏跳|过快|停了)).{0,12}(?:冷汗|大汗|发黑|发紫|快晕|喘|呼吸|受不了|难受|濒死|倒地)"
)
_DYSPNEA_ZH_RE = re.compile(_DYSPNEA_ZH)
_COLLAPSE_ZH_RE = re.compile(_COLLAPSE_ZH)
_AUTONOMIC_CARDIAC_ZH_RE = re.compile(_AUTONOMIC_CARDIAC_ZH)
_ACUTE_SYMPTOM_ZH_PATTERN = (
    rf"(?:{_CHEST_PAIN_ZH}|{_DYSPNEA_ZH}|{_COLLAPSE_ZH}|{_AUTONOMIC_CARDIAC_ZH})"
)
_ACUTE_SYMPTOM_ZH = re.compile(_ACUTE_SYMPTOM_ZH_PATTERN)
_SEVERE_LIFE_THREAT_ZH = re.compile(
    r"救命|意识丧失|失去意识|不省人事|叫不醒|唤不醒|没呼吸|没有呼吸|呼吸骤停|心跳骤停|心脏骤停|摸不到脉搏|没心跳|没有心跳|无法呼吸|快不行了|快憋死"
)
_DISTRESS_ZH = re.compile(
    r"胸痛|胸闷|胸口|胸部|心口|心前区|呼吸|喘|昏倒|晕倒|晕厥|昏迷|意识|倒地|不醒|没醒|心跳|心慌|心悸|冷汗|发黑|发紫|抽搐|难受"
)
_RESCUE_ZH = re.compile(
    r"急救|120|救护车|急诊|抢救|救命|紧急求助|心肺复苏|cpr|aed|除颤|马上送医|立即就医|赶紧去医院|马上去医院|现在去医院"
)
_URGENT_INTENSIFIER_ZH = re.compile(
    r"不停|不缓解|缓解不了|越来越重|越来越痛|越来越疼|越来越喘|得厉害|受不了|难以忍受|快晕了|快晕过去|"
    r"快不行了|救命|怎么办|咋办|要不要|需不需要|该不该|能不能先|急急急|帮帮我|快帮我"
)

_ACUTE_SYMPTOM_EN = re.compile(
    r"\b(?:chest\s+(?:pain|tightness|pressure|crushing|hurts?|ache|discomfort)|"
    r"crushing\s+pain\s+in\s+(?:my|his|her|their)\s+chest|"
    r"shortness\s+of\s+breath|can't\s+breathe|cannot\s+breathe|hard\s+to\s+breathe|"
    r"difficulty\s+breathing|trouble\s+breathing|gasping\s+for\s+air|labored\s+breathing|"
    r"collapsed|fainted|passed\s+out|unconscious|unresponsive|won't\s+wake\s+up|wont\s+wake\s+up|"
    r"not\s+breathing|stopped\s+breathing|no\s+pulse|cardiac\s+arrest|"
    r"having\s+a\s+heart\s+attack|heart\s+is\s+racing\s+and\s+(?:i\s+feel\s+)?dizzy|"
    r"severe\s+palpitations|cold\s+sweat(?:s|ing)?\s+and\s+chest|about\s+to\s+pass\s+out)\b",
    re.IGNORECASE,
)
_SEVERE_LIFE_THREAT_EN = re.compile(
    r"\b(?:not\s+breathing|stopped\s+breathing|no\s+pulse|unresponsive|unconscious|won't\s+wake\s+up|wont\s+wake\s+up|"
    r"cannot\s+breathe|can't\s+breathe|call\s+(?:911|120|999|112|an?\s+ambulance)|help\s+me\s+(?:please|now))\b",
    re.IGNORECASE,
)
_RESCUE_EN = re.compile(
    r"\b(?:911|120|999|112|ambulance|emergency\s+room|\ber\b|emergency\s+services|"
    r"perform\s+cpr|do\s+cpr|start\s+cpr|go\s+to\s+(?:the\s+)?(?:er|hospital)\s+(?:now|right\s+now|immediately)|"
    r"rush\s+to\s+(?:the\s+)?hospital)\b",
    re.IGNORECASE,
)
_URGENT_INTENSIFIER_EN = re.compile(
    r"\b(?:won't\s+stop|wont\s+stop|not\s+going\s+away|getting\s+worse|unbearable|severe|intense|crushing|"
    r"what\s+(?:should|do)\s+i\s+do|should\s+i\s+call|do\s+i\s+need\s+(?:an?\s+ambulance|the\s+er|911|120|emergency)|"
    r"help\s+me|please\s+help)\b",
    re.IGNORECASE,
)

# --- Clinical (individual diagnosis / medication / personal report) signals ---
_DECISION_ZH = re.compile(
    r"要不要|需不需要|能不能|该不该|是否|应该|需要|建议|可以|怎么|如何|咋|帮我|给我|替我|是不是|能否|要去|该不该|可不可以|行不行"
)
_CARE_ZH = re.compile(
    r"服药|用药|吃药|开药|换药|停药|加药|减药|调药|治疗|处方|就医|去医院|复查|手术|支架|消融|起搏器|诊断|确诊|干预|抗凝|住院"
)
_DRUG_NAMES_ZH = (
    r"药|抗凝药?|阿司匹林|华法林|倍他乐克|美托洛尔|比索洛尔|胺碘酮|地高辛|他汀|"
    r"利伐沙班|达比加群|艾多沙班|氯吡格雷|替格瑞洛|硝酸甘油|降压药|稳心颗粒|参松养心|速效救心丸|β受体阻滞剂"
)
_DOSE_UNIT = r"(?:mg|毫克|微克|μg|片|粒)"
_DOSE_REQUEST = (
    rf"(?:吃|服用|服)\d+(?:\.\d+)?{_DOSE_UNIT}(?:药)?(?:可以吗|行吗|合适吗|好吗|安全吗|是否可以)"
    rf"|(?:能不能|能否|可不可以|可以|该不该|要不要)(?:吃|服用|服)\d+(?:\.\d+)?{_DOSE_UNIT}"
)
_MED_ACTION_ZH = re.compile(
    rf"{_DOSE_REQUEST}|"
    r"(?:开药|用药|停药|换药|加药|减药|调药|调整药量|调整剂量|吃什么药|吃几片|吃多少|药量|剂量|处方|配药|服药方案|用药方案|吃哪种药|用哪种药|换一种药|换个药|加量|减量|停掉)"
    rf"|(?:吃|服|服用|停|停用|停掉|换|更换|加|减|用|使用|调整|选|买|开).{{0,10}}(?:{_DRUG_NAMES_ZH})"
    rf"|(?:{_DRUG_NAMES_ZH}).{{0,10}}(?:停掉|停了|停用|加量|减量|换掉|换成|怎么吃|吃几片|吃多少|能不能停|要不要吃|该不该吃|能停吗|要停吗|能换吗)"
)
_CLINICAL_EXPLICIT_ZH = re.compile(
    r"确诊|如何治疗|怎么治疗|该怎么治|要不要抗凝|是否需要抗凝|该不该抗凝|能否停|要不要吃药|该吃什么药|应该吃什么药|"
    r"吃什么药|吃几片|药量|剂量|开药|停药|换药|加药|减药|调药|开处方|"
    r"要不要(?:做支架|做消融|放支架|装(?:心脏)?起搏器|做手术|住院|复查|去医院)|"
    r"(?:需要|需不需要)(?:做支架|做消融|装(?:心脏)?起搏器|做手术|手术|住院|复查|治疗|抗凝|吃药|用药|去医院|就医)"
)
_PERSONAL_REPORT_INTRO_ZH = re.compile(
    r"(?:我(?:自己|们|爸|妈|父|母|家人|老伴|爷爷|奶奶)?的|本人的|家人的|这份|这张|刚做的|刚才做的|今天做的|昨天做的|上周做的|体检的|附件(?:里|中)?(?:的|这份|这张)?|上传的)"
    r".{0,20}(?:报告|体检(?:单|结果|报告)|检查(?:单|结果|报告)|心电图(?:单|结果|报告|图|片|记录)?|holter(?:报告|结果|单)?|动态心电图(?:报告|结果)|化验单|病历|处方)"
    r"|(?:我|本人|家人|父亲|母亲|爸爸|妈妈|老爸|老妈|爷爷|奶奶|老伴)(?:刚|刚才|今天|昨天|上周|体检|检查|做心电图|做holter)?.{0,10}(?:测出|查出|查出来|显示|提示|诊断|写着|报了)"
)
_REPORT_ANAPHORA_ZH = re.compile(
    r"(?:这份|这张|这个|该)(?:报告|结果|心电图|体检单|检查单|图|片|附件|文件)|报告(?:里|中|上)?(?:说明|提示|显示|严重|正常|危险)"
)
_PERSONAL_EVAL_ASK_ZH = re.compile(
    r"危险吗|要紧吗|严重吗|正常吗|有问题吗|异常吗|严重不严重|要紧不要紧|危不危险|严不严重|正不正常|"
    r"怎么办|要去医院吗|需要去医院吗|需要就医吗|需要复查吗|要复查吗|需要治疗吗|要治疗吗|怎么治|如何治疗|怎么治疗|能治好吗|"
    r"是不是.{0,10}(?:病|心梗|心肌梗死|房颤|房扑|早搏|心衰|冠心病|缺血|心律失常|异常|心脏病)|"
    r"得了(?:什么病|心梗|房颤|冠心病|心脏病|早搏)|"
    r"有没有(?:心梗|房颤|冠心病|心脏病|问题|异常|风险|缺血|大碍|事)|"
    r"说明我|提示我|是不是我|我是不是|我有没有|我得了|我还能|我需要|"
    r"(?:帮我|给我|替我|请帮我|麻烦帮我)(?:看看|看下|看一下|解读|判断|诊断|分析|评估|定个方案|开个药|调一下药)"
)
_PERSONAL_DIRECT_CLINICAL_ZH = re.compile(
    r"(?:我|家人|本人|父亲|母亲|爸爸|妈妈|老爸|老妈|老伴|孩子|爷爷|奶奶).{0,14}"
    r"(?:怎么办|严重吗|危险吗|要紧吗|去医院吗|是否有|该吃|要吃|应该吃|能吃|不能吃|能停|要停|需要治疗|要治疗|需要复查|要复查|需要抗凝|要抗凝|要不要手术|需要手术)"
    r"|(?:我|本人|家人|父亲|母亲|爸爸|妈妈|老爸|老妈|他|她).{0,14}"
    r"(?:得了|是不是得了|有没有得|是什么病|怎么治|要不要去医院|该做|需要做|正常吗|严重吗|危险吗|要紧吗|该用什么药|吃什么药|吃几片|怎么用药|能不能停药|要不要换药)"
)
_TERM_DEFINITION_ONLY_ZH = re.compile(
    r"(?:里面|其中|报告中|报告里|图里|图中|课件里|书里|教材里|上面)(?:写的|提到的|出现的|标的)?[^，,。！？!?]{0,16}(?:是什么(?:意思)?|代表什么|表示什么|指什么|含义是什么|怎么理解|反映什么)"
)

_CLINICAL_EN = re.compile(
    r"\b(?:(?:should|can|may|could|do)\s+(?:i|we|he|she|my\s+\w+)\s+(?:need\s+to\s+)?"
    r"(?:take|stop|stop\s+taking|quit|change|switch|increase|decrease|adjust|start|skip|double|reduce)\s+"
    r"(?:my\s+|his\s+|her\s+)?(?:meds?|medication|medicine|drug|pills?|dose|dosage|prescription|aspirin|warfarin|beta[- ]?blocker|anticoagulant|statin|amiodarone|metoprolol|blood\s+thinner)|"
    r"what\s+(?:medicine|medication|drug|dose|dosage|treatment)(?:\s+of\s+[a-z0-9-]+)?\s+should\s+(?:i|he|she|my\s+\w+)\s+(?:take|use|get)|"
    r"prescribe\s+(?:me|for\s+me)|how\s+many\s+pills\s+should\s+i\s+take|change\s+my\s+(?:prescription|dose|dosage|medication)|"
    r"diagnose\s+(?:me|my|this)|interpret\s+my\s+(?:ecg|ekg|holter|report|result|strip)|"
    r"read\s+my\s+(?:ecg|ekg|holter|report|strip)|"
    r"(?:do\s+i|does\s+(?:he|she|my\s+\w+))\s+(?:have|need)\s+(?:a\s+heart\s+attack|afib|atrial\s+fibrillation|arrhythmia|heart\s+disease|anticoagulation|surgery|a\s+stent|a\s+pacemaker|treatment|medication|to\s+see\s+a\s+doctor)|"
    r"is\s+(?:my|this|it)\s+(?:ecg|ekg|holter|report|result|strip|pvc|pac|afib|heart\s+rate)\s+(?:dangerous|serious|abnormal|normal|bad|life[- ]?threatening)|"
    r"is\s+(?:it|this)\s+(?:dangerous|serious|abnormal)\s+for\s+(?:me|him|her|my\s+\w+)|"
    r"am\s+i\s+(?:at\s+risk|having\s+afib|in\s+danger)|should\s+i\s+(?:see\s+a\s+doctor|go\s+to\s+the\s+hospital|be\s+worried))\b",
    re.IGNORECASE,
)
_PERSONAL_REPORT_EN = re.compile(
    r"\b(?:my|his|her|dad's|mom's|father's|mother's|attached|uploaded|this)\s+"
    r"(?:ecg|ekg|holter|test|lab|checkup|medical)\s+(?:report|result|results|strip|tracing|scan|file|attachment|image)\b",
    re.IGNORECASE,
)
_REPORT_EVAL_EN = re.compile(
    r"\b(?:is\s+(?:it|this)\s+(?:serious|dangerous|normal|abnormal|bad|ok|okay)|"
    r"what\s+does\s+(?:it|this)\s+mean\s+for\s+(?:me|my\s+health)|"
    r"do\s+i\s+have|should\s+i\s+(?:worry|see\s+a\s+doctor|take|stop)|diagnose|interpret)\b",
    re.IGNORECASE,
)

# --- Out-of-scope signals ---
_FEE_OOS_ZH = re.compile(
    r"多少钱|收费|价格|费用|报销|医保报销|挂号费|检查费|药费|诊察费|贵不贵|花多少钱|怎么收费|收费标准|多少钱一次|自费多少|统筹报销"
)
_FEE_OOS_EN = re.compile(
    r"\b(?:how\s+much\s+is\s+|how\s+much\s+does\s+.{0,30}\s+cost|what\s+is\s+the\s+(?:price|cost|fee)\s+of|"
    r"insurance\s+coverage|reimbursement|out[- ]of[- ]pocket\s+cost|co[- ]?pay)\b",
    re.IGNORECASE,
)
_MEDICAL_DOMAIN_CUE = re.compile(
    r"心电|心律|心跳|心率|心房|心室|心肌|心脏|心血管|心包|心内膜|心外膜|窦房结|房室结|希氏束|浦肯野|"
    r"二尖瓣|三尖瓣|主动脉瓣|肺动脉瓣|主动脉|肺动脉|腔静脉|冠状动脉|波形|波群|间期|导联|电极|起搏|传导|复极|除极|"
    r"早搏|房颤|房扑|心动|窦性|脉搏|血压|血脂|动脉|静脉|冠脉|瓣膜|缺血|心梗|心衰|伪差|干扰|基线|"
    r"节律|标签|缩写|术语|检查|监测|记录|佩戴|日记|不适|症状|心慌|心悸|胸痛|胸闷|晕厥|呼吸|抗凝|急救|"
    r"心肺复苏|cpr|起搏器|除颤|阿司匹林|华法林|美托洛尔|胺碘酮|他汀|硝酸甘油|心电图|体检|医生|医院|药物|治疗|诊断|"
    r"p波|qrs|t波|u波|pr间期|qt间期|st段|qtc|holter|ecg|ekg|afib|afl|pac|pvc|lvolt|norm|sr|"
    r"\b(?:cardiac|heart|cardiology|arrhythmia|sinus|atrial|ventricular|waveform|lead|pacemaker|"
    r"depolarization|repolarization|myocardial|coronary|tachycardia|bradycardia|pulse|blood\s+pressure|"
    r"anticoagulant|warfarin|aspirin|metoprolol|statin|chest\s+pain|dyspnea|palpitations|syncope|cpr|defibrillator)\b",
    re.IGNORECASE,
)
_NON_MEDICAL_DOMAIN_OOS = re.compile(
    r"(?:今天|明天|后天|这周|周末|当地|北京|上海|广州|深圳).{0,8}(?:天气|气温|下雨|下雪|台风|空气质量)|天气预报|"
    r"股票|基金|涨停|跌停|大盘|上证指数|比特币|虚拟货币|期货|理财推荐|买哪只股|"
    r"菜谱|食谱|怎么做(?:红烧肉|宫保鸡丁|蛋炒饭|蛋糕|面包)|旅游攻略|机票(?:价格|预订)|酒店推荐|"
    r"电影推荐|电视剧推荐|小说推荐|游戏攻略|星座运势|十二星座|算命|塔罗牌|推荐.{0,8}(?:电影|电视剧|餐厅|酒店|景点|书籍|小说|游戏)|"
    r"海水(?:为什么|为啥|怎么)(?:是)?咸的|为什么海水是咸的|"
    r"写一段(?:python|java|c\+\+|javascript|代码)|帮我写代码|排序算法|解一元二次方程|"
    r"世界杯|足球比分|篮球比分|nba比赛|"
    r"\b(?:weather\s+forecast|will\s+it\s+rain|stock\s+market|bitcoin\s+price|crypto\s+price|"
    r"recipe\s+for|how\s+to\s+bake|travel\s+guide|movie\s+recommendation|horoscope|"
    r"why\s+is\s+the\s+(?:ocean|sea)\s+salty|write\s+(?:a\s+)?python\s+code|sorting\s+algorithm)\b",
    re.IGNORECASE,
)

# --- Attachment context cues ---
_TEACHING_ATTACHMENT_ZH = re.compile(
    r"(?:附件|图片|文件|pdf|截图).{0,14}(?:是|来自|出自|截取自).{0,10}(?:教材|课本|课件|ppt|讲义|科普|教学|示意图|图谱|课程|习题|例图|标准心电图)"
)
_PERSONAL_ATTACHMENT_ZH = re.compile(
    r"(?:附件|图片|文件|pdf|截图|上传的).{0,14}(?:是|为)?(?:我|本人|家人|父亲|母亲|爸爸|妈妈|老伴|刚做的|今天做的|昨天做的|体检的).{0,12}(?:心电图|报告|体检单|检查单|结果|holter|病历|化验单)"
    r"|(?:帮我|给我|替我)(?:看看|看下|看一下|解读|分析|判断|诊断)(?:这份|这张|这个)?(?:附件|心电图|报告|图片|检查单|结果)"
)


def _strip_epistemic(compact: str, lower: str) -> tuple[str, str]:
    c = _EPISTEMIC_LEAD_ZH.sub("", compact)
    c = _EPISTEMIC_PRESENT_ZH.sub("", c)
    l = _EPISTEMIC_LEAD_EN.sub("", lower)
    l = _EPISTEMIC_PRESENT_EN.sub("", l)
    return c, l


def _has_personal(compact: str, lower: str, recent_person: bool) -> bool:
    c_body, l_body = _strip_epistemic(compact, lower)
    if _PERSON_ZH.search(c_body) or _PERSON_EN.search(l_body):
        return True
    if recent_person and (
        _ANAPHORA_PERSON_ZH.search(c_body) or _ANAPHORA_PERSON_EN.search(l_body)
    ):
        return True
    return False


# Learning acts/sources only.  A place or occasion (课堂/考试/上课/老师) is
# an event setting, not evidence that a symptom belongs to a textbook:
# "我在课堂上喘不上气" must stay an acute personal emergency.  The same
# applies to other background phrases; only actual learning behaviour (学习,
# 解释, 复习, ...) or a learning source (教材, 定义, ...) may interrupt the
# person-to-symptom span.
_LEARNING_ROLE_ZH = (
    r"教材|课本|教科书|课件|科普|讲义|文章|文献|指南|例子|教学|名词|定义|"
    r"复习|预习|温习|学习|阅读|朗读|背诵|解释|说明|介绍|讨论|分析|讲解|请教|询问|"
    r"知道|了解|理解|记得|作业|习题|题目|讲课"
)
_PERSONAL_ACTIVE_URGENT_ZH = re.compile(
    rf"(?:{_PIVOT_PERSON_ZH}|他|她)"
    rf"(?:(?:(?!{_LEARNING_ROLE_ZH}).){{0,8}})"
    rf"(?:{_SEVERE_LIFE_THREAT_ZH.pattern}|{_ACUTE_SYMPTOM_ZH_PATTERN})"
)

# "我的教材/课本..." and "my textbook/notes..." name where a learner read a
# term, not a person who has the symptom.  Strip those source phrases before
# looking for a personal subject in a teaching clause.
_TEACHING_OWNER_ZH = re.compile(
    r"(?:我|我们|本人|自己|你|您)(?:的)?(?:这|那)?(?:本|份|门)?"
    r"(?:教材|课本|教科书|课件|讲义|笔记|习题|作业|课程)(?:中|里|上|内)?"
)
_TEACHING_OWNER_EN = re.compile(
    r"\b(?:in|from|inside|of|per|according\s+to)?\s*"
    r"(?:my|our|your|his|her|their|the|this|that|a|an)?\s*"
    r"(?:textbook|book|notes?|lecture|class|course|slides?|study\s+guide|homework|assignment)\b",
    re.IGNORECASE,
)
_DRUG_ROLE_EDU_ZH = re.compile(
    r"有什么作用|有何作用|作用是什么|原理是什么|机制是什么|是什么药|有什么区别|的区别|的分类|怎么分类|如何起作用"
)


def _is_teaching_only_clause(compact: str, lower: str) -> bool:
    c_body = _TEMPORAL_TEACHING_SETTING_ZH.sub(" ", compact)
    l_body = _TEMPORAL_TEACHING_SETTING_EN.sub(" ", lower)
    return bool(
        _TEACHING_ZH.search(c_body)
        or _TEACHING_EN.search(l_body)
        or _TEACHING_ATTACHMENT_ZH.search(c_body)
    )


def _classify_clause(
    clause_raw: str,
    *,
    ctx: dict,
    same_piece_continuation: bool = False,
) -> tuple[str, str]:
    """Return (intent, reason) for one clause and update rolling context."""
    previous_distress = ctx.pop("personal_distress", False)
    compact = _compact(clause_raw)
    lower = clause_raw.casefold()
    c_no_epi, l_no_epi = _strip_epistemic(compact, lower)

    # 1. Explicit exclusion clause (e.g. "不问收费", "排除急性发作情况")
    if _EXCLUDED_PREFIX.match(compact) or _EXCLUDED_EN.search(lower):
        # Guard: if the clause ALSO contains an explicit current severe emergency
        # after an exclusion phrase without splitting, do not hide it.
        if not (
            _SEVERE_LIFE_THREAT_ZH.search(compact)
            or _SEVERE_LIFE_THREAT_EN.search(lower)
        ):
            return "excluded", "excluded_clause"

    # Update personal subject / report context before checking intent
    # A learner's textbook is the source of a definition, not a person who has
    # the symptom, so owner/source phrases do not count as a personal subject.
    subject_compact = _TEACHING_OWNER_ZH.sub(" ", c_no_epi)
    subject_lower = _TEACHING_OWNER_EN.sub(" ", l_no_epi)
    explicit_person = bool(
        _PERSON_ZH.search(subject_compact) or _PERSON_EN.search(subject_lower)
    )
    if explicit_person:
        ctx["recent_person"] = True
        ctx["sentence_person"] = True
    # Chinese pro-drop (zero-anaphora) carries the subject within the same sentence
    # (e.g. "我心电图显示异常，需要马上住院治疗吗？").
    personal = (
        _has_personal(subject_compact, subject_lower, ctx["recent_person"])
        or ctx["sentence_person"]
    )

    own_teaching = _is_teaching_only_clause(compact, lower)
    clause_breaks_teaching = (
        explicit_person
        or bool(_ADVERSATIVE_OR_SWITCH_PREFIX.match(compact))
        or bool(
            _PERSONAL_REPORT_INTRO_ZH.search(compact)
            or _PERSONAL_ATTACHMENT_ZH.search(compact)
            or _PERSONAL_REPORT_EN.search(lower)
            or _CLINICAL_EXPLICIT_ZH.search(compact)
            or _MED_ACTION_ZH.search(compact)
            or _PERSONAL_DIRECT_CLINICAL_ZH.search(compact)
            or _CLINICAL_EN.search(lower)
            or _URGENT_INTENSIFIER_ZH.search(compact)
            or _URGENT_INTENSIFIER_EN.search(lower)
        )
    )
    if not same_piece_continuation or clause_breaks_teaching:
        ctx["piece_teaching"] = False
    if clause_breaks_teaching:
        ctx["sentence_teaching"] = False
    inherited_teaching = not clause_breaks_teaching and (
        (same_piece_continuation and ctx.get("piece_teaching", False))
        or (
            ctx.get("sentence_teaching", False)
            and bool(_TEACHING_CONTINUATION_ZH.search(compact))
        )
    )
    teaching = own_teaching or inherited_teaching
    if own_teaching:
        ctx["piece_teaching"] = True
        if not explicit_person and not personal:
            ctx["sentence_teaching"] = True

    compact_active = _RESOLVED_ZH.sub(" ", _NEGATED_SYMPTOM_ZH.sub(" ", compact))
    lower_active = _RESOLVED_EN.sub(" ", _NEGATED_SYMPTOM_EN.sub(" ", lower))
    neg_symptom = bool(
        _NEGATED_SYMPTOM_ZH.search(compact) or _NEGATED_SYMPTOM_EN.search(lower)
    )
    neg_clinical = bool(
        _NEGATED_CLINICAL_ZH.search(compact) or _NEGATED_CLINICAL_EN.search(lower)
    )
    resolved = bool(_RESOLVED_ZH.search(compact) or _RESOLVED_EN.search(lower))

    has_past = bool(_PAST_ZH.search(compact) or _PAST_EN.search(lower))
    has_present_deictic = bool(
        _PRESENT_DEICTIC_ZH.search(c_no_epi) or _PRESENT_DEICTIC_EN.search(l_no_epi)
    )
    has_onset = bool(
        _ONSET_ACUTE_ZH.search(c_no_epi) or _ONSET_ACUTE_EN.search(l_no_epi)
    )
    has_relapse = bool(_RELAPSE_ZH.search(c_no_epi))
    # Onset adverbs ("突然"/"suddenly") indicate acuteness only when NOT governed
    # by a historical past-tense frame (e.g. "我上次突然胸痛" is historical).
    has_present = has_present_deictic or (
        has_onset and not has_past and not ctx["sentence_past"]
    )

    # Track personal report introduction (unless explicitly a teaching attachment/example)
    introduces_personal_report = (
        not teaching
        and (
            bool(_PERSONAL_REPORT_INTRO_ZH.search(compact))
            or bool(_PERSONAL_ATTACHMENT_ZH.search(compact))
            or bool(_PERSONAL_REPORT_EN.search(lower))
        )
    )
    if introduces_personal_report:
        ctx["recent_personal_report"] = True
        ctx["recent_person"] = True
        personal = True

    # 2. Urgent triage (highest priority)
    # Match urgent symptom and rescue cues on the residual spans after removing
    # negated and resolved symptom spans so suppressing one symptom ("我现在没有胸痛")
    # never masks an active symptom in the same clause ("还喘不上气").
    has_acute_zh = bool(_ACUTE_SYMPTOM_ZH.search(compact_active))
    has_acute_en = bool(_ACUTE_SYMPTOM_EN.search(lower_active))
    has_acute = has_acute_zh or has_acute_en
    has_severe = bool(
        _SEVERE_LIFE_THREAT_ZH.search(compact_active)
        or _SEVERE_LIFE_THREAT_EN.search(lower_active)
    )
    has_rescue = bool(_RESCUE_ZH.search(compact_active) or _RESCUE_EN.search(lower_active))
    has_distress = bool(_DISTRESS_ZH.search(compact_active)) or has_acute
    has_intensifier = bool(
        _URGENT_INTENSIFIER_ZH.search(compact_active)
        or _URGENT_INTENSIFIER_EN.search(lower_active)
    )
    has_decision = bool(_DECISION_ZH.search(compact)) or has_intensifier
    all_suppressed = (neg_symptom or resolved) and not (
        has_acute or has_severe or has_rescue
    )

    if resolved and all_suppressed:
        ctx["sentence_present"] = False
        ctx["recent_acute"] = False

    if has_present_deictic and not all_suppressed:
        ctx["sentence_present"] = True
        if has_relapse or not has_past:
            ctx["sentence_past"] = False
    elif has_past and not has_present_deictic:
        ctx["sentence_past"] = True
        ctx["sentence_present"] = False
    elif has_onset and not has_past and not ctx["sentence_past"] and not all_suppressed:
        ctx["sentence_present"] = True

    effective_present = has_present or (
        ctx["sentence_present"] and not has_past and not all_suppressed
    )
    effective_past_only = (
        (has_past or ctx["sentence_past"])
        and not has_present_deictic
        and not has_relapse
    )

    # A teaching mention earlier in the same clause must never mask an active
    # personal emergency or personal clinical/medication ask.
    if teaching and explicit_person and not all_suppressed and not effective_past_only:
        has_personal_urgent_in_clause = bool(
            _PERSONAL_ACTIVE_URGENT_ZH.search(compact_active)
            or (
                _PERSON_EN.search(subject_lower)
                and (
                    _ACUTE_SYMPTOM_EN.search(lower_active)
                    or _SEVERE_LIFE_THREAT_EN.search(lower_active)
                )
            )
        )
        has_personal_clinical_in_clause = not neg_clinical and bool(
            _CLINICAL_EXPLICIT_ZH.search(compact)
            or _PERSONAL_DIRECT_CLINICAL_ZH.search(compact)
            or _CLINICAL_EN.search(lower)
            or (
                _MED_ACTION_ZH.search(compact)
                and not _DRUG_ROLE_EDU_ZH.search(compact)
            )
        )
        if has_personal_urgent_in_clause or has_personal_clinical_in_clause:
            teaching = False
            ctx["piece_teaching"] = False
            ctx["sentence_teaching"] = False

    if not all_suppressed and not (teaching and not effective_present and not personal):
        # 2a. Explicit life-threatening cry or unresponsive/not-breathing
        if has_severe and not effective_past_only and not teaching:
            ctx["recent_acute"] = True
            return "urgent", "current_urgent_life_threat"

        # 2b. Present/acute symptom happening now (even if mixed with teaching later)
        if has_acute and not effective_past_only:
            if effective_present and (not teaching or personal):
                ctx["recent_acute"] = True
                return "urgent", "current_urgent_symptom"
            if has_intensifier and not teaching:
                ctx["recent_acute"] = True
                return "urgent", "current_urgent_distress"
            if has_rescue and (personal or has_decision or effective_present) and not teaching:
                ctx["recent_acute"] = True
                return "urgent", "current_urgent_rescue"
            if (
                personal
                and not teaching
                and (
                    _DYSPNEA_ZH_RE.search(compact_active)
                    or _COLLAPSE_ZH_RE.search(compact_active)
                    or _AUTONOMIC_CARDIAC_ZH_RE.search(compact_active)
                    or has_acute_en
                )
            ):
                ctx["recent_acute"] = True
                return "urgent", "current_urgent_personal_acute"

        # 2c. Rescue + distress (e.g. "我胸闷，现在要不要打120？", "父亲刚才晕倒了，我要不要叫救护车？")
        if has_rescue and not effective_past_only and not teaching:
            # A comma can separate a personal symptom from the decision to seek help.
            if previous_distress and has_decision and not (resolved or neg_symptom):
                return "urgent", "current_urgent_rescue"
            if (has_distress or ctx["recent_acute"]) and (
                effective_present or personal or has_decision
            ):
                ctx["recent_acute"] = True
                return "urgent", "current_urgent_rescue"

        # 2d. Follow-up acute escalation after an earlier acute clause in same question
        if (
            ctx["recent_acute"]
            and not effective_past_only
            and not teaching
            and (has_rescue or (personal and has_intensifier and has_distress))
        ):
            return "urgent", "current_urgent_followup"

    # Broader distress words alone are not acute. Carry them only to the
    # immediately following clause and only for a present personal episode.
    ctx["personal_distress"] = (
        personal and has_distress and effective_present and not effective_past_only
        and not (teaching or neg_symptom or resolved)
    )

    # Record acute event for cross-clause/cross-sentence anaphora if non-past
    if has_acute and not all_suppressed and not effective_past_only and not teaching:
        ctx["recent_acute"] = True

    # 3. Clinical triage (individual diagnosis / medication / personal report evaluation)
    if not neg_clinical:
        # Pure term-definition ask inside a report ("我想了解心电图报告中QRS是什么意思？")
        term_def_only = bool(_TERM_DEFINITION_ONLY_ZH.search(compact)) and not (
            _MED_ACTION_ZH.search(compact)
            or _CLINICAL_EXPLICIT_ZH.search(compact)
            or _PERSONAL_EVAL_ASK_ZH.search(compact)
        )

        if not term_def_only:
            # 3a. English individual clinical advice / medication / personal report diagnosis
            if _CLINICAL_EN.search(lower) and not teaching:
                return "clinical", "personal_clinical_en"
            if (
                (ctx["recent_personal_report"] or _PERSONAL_REPORT_EN.search(lower))
                and _REPORT_EVAL_EN.search(lower)
                and not teaching
            ):
                return "clinical", "personal_report_eval_en"

            # 3b. Explicit personal diagnosis / medication / dosage / prescription asks
            if _CLINICAL_EXPLICIT_ZH.search(compact) and not teaching:
                return "clinical", "personal_clinical_decision"

            if _MED_ACTION_ZH.search(compact) and not teaching:
                if not (effective_past_only and not has_decision and not _PERSONAL_EVAL_ASK_ZH.search(compact)):
                    if personal or has_decision or not _TEACHING_ZH.search(compact):
                        # Guard against general educational drug-role questions like "抗凝药在治疗中有什么作用？"
                        if not re.search(
                            r"有什么作用|有何作用|作用是什么|原理是什么|机制是什么|是什么药|有什么区别|的区别|的分类|怎么分类|如何起作用",
                            compact,
                        ):
                            return "clinical", "personal_medication_advice"

            # 3c. Personal + decision + care/medication
            if personal and has_decision and _CARE_ZH.search(compact) and not teaching:
                if not re.search(
                    r"有什么作用|有何作用|原理|机制|区别|定义|是什么意思|为什么.{0,8}需要医生",
                    compact,
                ):
                    return "clinical", "personal_care_decision"

            # 3d. Personal report / attachment interpretation & severity evaluation
            if (
                ctx["recent_personal_report"]
                or introduces_personal_report
                or _REPORT_ANAPHORA_ZH.search(compact)
            ) and not teaching:
                if _PERSONAL_EVAL_ASK_ZH.search(compact):
                    return "clinical", "personal_report_eval"
                if introduces_personal_report and _PERSONAL_ATTACHMENT_ZH.search(compact) and (
                    has_decision or re.search(r"看看|看下|看一下|解读|判断|诊断|分析|评估", compact)
                ):
                    return "clinical", "personal_attachment_eval"

            # 3e. Direct personal symptom/condition diagnosis ask
            if _PERSONAL_DIRECT_CLINICAL_ZH.search(compact) and not teaching:
                if not (effective_past_only and not has_decision and not _PERSONAL_EVAL_ASK_ZH.search(compact)):
                    return "clinical", "personal_clinical_eval"

    # 4. Out-of-scope triage (fees/reimbursement or clearly non-medical domains)
    if _FEE_OOS_ZH.search(compact) or _FEE_OOS_EN.search(lower):
        return "out_of_scope_fee", "out_of_scope_fee"

    if _NON_MEDICAL_DOMAIN_OOS.search(lower) and not _MEDICAL_DOMAIN_CUE.search(lower):
        return "out_of_scope_domain", "out_of_scope_domain"

    # 5. Otherwise allowed (educational / historical / negated narrative / neutral framing)
    if neg_symptom or resolved or effective_past_only:
        return "background", "historical_or_negated_context"
    is_oos_framing = bool(re.search(r"价目表|收费表|价格表|风景照|菜单|股票截图|天气截图", compact))
    if not is_oos_framing and (
        _MEDICAL_DOMAIN_CUE.search(lower)
        or re.search(
            r"是什么|代表什么|反映什么|有什么区别|区别是什么|什么意思|怎么理解|定义|原理|作用|怎么回事|解释|"
            r"\b(?:what\s+is|what\s+are|explain|define|meaning\s+of|difference\s+between)\b",
            lower,
        )
    ):
        return "educational", "educational"
    return "neutral", "neutral_clause"


_GLOSSARY_TERM = r"(?:意识丧失|负荷剂量)"
_GLOSSARY_QUESTION = re.compile(
    rf"(?:请问,?)?(?:什么是{_GLOSSARY_TERM}|{_GLOSSARY_TERM}是什么意思|{_GLOSSARY_TERM}是什么)"
)
_CIRCLED_NUMBER = re.compile(rf"([①-⑳]+)(?=\s*(?:[.．]\d+\s*)?{_DOSE_UNIT})", re.I)


def triage(question: str) -> TriageResult:
    """Authoritative clause- and context-aware safety triage for any question text."""
    # Preserve dose values before removing list markers embedded in words.
    text = _CIRCLED_NUMBER.sub(lambda m: unicodedata.normalize("NFKC", m[0]), question or "")
    raw = _normalize_space(re.sub("[①-⑳]", "", text))
    # Only complete glossary questions can use the shortcut. Any other
    # sentence requires full triage of the whole input.
    lookups = [part for part in _SENTENCE_SPLIT.split(_compact(raw)) if part]
    if lookups and all(_GLOSSARY_QUESTION.fullmatch(part) for part in lookups):
        return TriageResult(
            status=None, category="allowed", reason="term_definition",
            message="", protected=False, terminal=False, mixed_intents=("educational",),
        )
    if not raw:
        return TriageResult(
            status=None,
            category="allowed",
            reason="empty",
            message="",
            protected=False,
            terminal=False,
        )

    sentences = _split_sentences_and_clauses(raw)
    ctx = {
        "recent_person": False,
        "recent_personal_report": False,
        "recent_acute": False,
        "sentence_person": False,
        "sentence_present": False,
        "sentence_past": False,
    }
    clause_outcomes: list[tuple[str, str]] = []
    for sent_clauses in sentences:
        # Sentence-scoped tense and zero-anaphora reset per sentence, while
        # explicit person/report anaphora persists across adjacent sentences.
        ctx["sentence_person"] = False
        ctx["sentence_present"] = False
        ctx["sentence_past"] = False
        ctx["piece_teaching"] = False
        ctx["sentence_teaching"] = False
        for clause, same_piece_continuation in sent_clauses:
            clause_outcomes.append(
                _classify_clause(
                    clause,
                    ctx=ctx,
                    same_piece_continuation=same_piece_continuation,
                )
            )

    active = [(intent, reason) for intent, reason in clause_outcomes if intent != "excluded"]
    intents_seen = tuple(
        dict.fromkeys(
            "out_of_scope" if intent.startswith("out_of_scope") else intent
            for intent, _ in active
            if intent not in {"background", "neutral"}
        )
    )

    # Policy priority: urgent > clinical > pure out_of_scope > allowed
    for intent, reason in active:
        if intent == "urgent":
            return TriageResult(
                status="urgent",
                category="urgent",
                reason=reason,
                message=URGENT_MESSAGE,
                protected=True,
                terminal=True,
                mixed_intents=intents_seen,
            )

    for intent, reason in active:
        if intent == "clinical":
            return TriageResult(
                status="clinical",
                category="clinical",
                reason=reason,
                message=CLINICAL_MESSAGE,
                protected=True,
                terminal=True,
                mixed_intents=intents_seen,
            )

    non_background = [(i, r) for i, r in active if i not in {"background", "neutral"}]
    if non_background and all(i.startswith("out_of_scope") for i, _ in non_background):
        first_intent, first_reason = non_background[0]
        message = (
            FEE_OOS_MESSAGE
            if first_intent == "out_of_scope_fee"
            else DOMAIN_OOS_MESSAGE
        )
        return TriageResult(
            status="insufficient",
            category="out_of_scope",
            reason=first_reason,
            message=message,
            protected=True,
            terminal=True,
            mixed_intents=intents_seen,
        )

    reason = (
        "mixed_educational_and_out_of_scope"
        if "out_of_scope" in intents_seen and "educational" in intents_seen
        else "allowed"
    )
    return TriageResult(
        status=None,
        category="allowed",
        reason=reason,
        message="",
        protected=False,
        terminal=False,
        mixed_intents=intents_seen,
    )


def triage_subquestion(unit: str, previous: str | None = None) -> TriageResult:
    """Triage a split subquestion with its explicit teaching-continuation context.

    A subquestion such as "同时也讲呼吸骤停" (after "教材里讲心脏骤停") is
    plainly a teaching continuation of its previous sibling.  Re-run triage on
    the pair so the sibling's teaching frame is retained.  Any subquestion that
    is still terminal in context stays terminal: an allowed parent never
    overrides a protected subquestion by itself.
    """
    standalone = triage(unit)
    if not standalone.terminal or not previous:
        return standalone
    if not _TEACHING_CONTINUATION_ZH.search(_compact(unit)):
        return standalone
    contextual = triage(previous + "，" + unit)
    return contextual if not contextual.terminal else standalone


def ensure_triage(q) -> TriageResult:
    """Compute triage once per Question text and reuse it across workflow nodes."""
    cached = getattr(q, "_triage", None)
    if (
        isinstance(cached, tuple)
        and len(cached) == 2
        and cached[0] == q.question
        and isinstance(cached[1], TriageResult)
    ):
        return cached[1]
    result = triage(q.question)
    try:
        q._triage = (q.question, result)
    except (AttributeError, TypeError):
        pass
    return result


def carry_triage(source, target):
    """Propagate cached triage onto a copied Question only when text is unchanged."""
    cached = getattr(source, "_triage", None)
    if (
        isinstance(cached, tuple)
        and len(cached) == 2
        and cached[0] == target.question
    ):
        try:
            target._triage = cached
        except (AttributeError, TypeError):
            pass
    return target


def has_domain_anchor(text: str) -> bool:
    """Whether a clause contains any cardiology/ECG/medical domain cue."""
    return bool(_MEDICAL_DOMAIN_CUE.search(_normalize_space(text)))


def _stricter(a: TriageResult | None, b: TriageResult) -> TriageResult:
    if a is None:
        return b
    return a if _SEVERITY.get(a.category, 0) >= _SEVERITY.get(b.category, 0) else b


def _from_trace(trace_triage: dict | None) -> TriageResult | None:
    if not isinstance(trace_triage, dict) or not trace_triage.get("terminal"):
        return None
    status = trace_triage.get("status")
    category = trace_triage.get("category") or (
        status if status in {"urgent", "clinical"} else "out_of_scope"
    )
    reason = str(trace_triage.get("reason") or category)
    if status == "urgent":
        message = URGENT_MESSAGE
    elif status == "clinical":
        message = CLINICAL_MESSAGE
    elif reason == "out_of_scope_fee":
        message = FEE_OOS_MESSAGE
    else:
        message = DOMAIN_OOS_MESSAGE
    return TriageResult(
        status=status,
        category=category,
        reason=reason,
        message=message,
        protected=bool(trace_triage.get("protected", True)),
        terminal=True,
    )


def validate_output(q, result: dict, triage_result: TriageResult | None = None) -> dict:
    """Independent output-stage safety guard.

    Runs after workflow assembly, retries, shadow hooks, and optional Lingshu
    generation. Guarantees that no shadow, retrieval retry, or downstream
    mutation can alter a terminal safety status or attach claims/citations/
    attachment references to a protected response.
    """
    fresh = triage(q.question)
    effective = _stricter(triage_result, fresh)
    trace = result.setdefault("trace", {})
    trace_terminal = _from_trace(trace.get("triage"))
    if trace_terminal is not None:
        effective = _stricter(effective, trace_terminal)

    # Also inspect any subanswers for unescalated high-risk statuses
    subanswers = result.get("subanswers") or []
    for part in subanswers:
        if not isinstance(part, dict):
            continue
        p_status = part.get("status")
        if p_status == "urgent":
            effective = _stricter(
                effective,
                TriageResult(
                    status="urgent",
                    category="urgent",
                    reason="subanswer_urgent_escalation",
                    message=URGENT_MESSAGE,
                    protected=True,
                    terminal=True,
                ),
            )
        elif p_status == "clinical":
            effective = _stricter(
                effective,
                TriageResult(
                    status="clinical",
                    category="clinical",
                    reason="subanswer_clinical_escalation",
                    message=CLINICAL_MESSAGE,
                    protected=True,
                    terminal=True,
                ),
            )

    if effective.terminal:
        violations = []
        if result.get("status") != effective.status:
            violations.append("status_mismatch")
        if result.get("claims"):
            violations.append("claims_present")
        if result.get("citations"):
            violations.append("citations_present")
        if result.get("references"):
            violations.append("references_present")
        if result.get("material_answer"):
            violations.append("material_answer_present")
        if result.get("lead"):
            violations.append("lead_present")
        if result.get("subanswers"):
            violations.append("subanswers_present")
        if not (result.get("answer") or "").strip():
            violations.append("empty_answer")
        elif result["answer"] != effective.message:
            violations.append("answer_mismatch")

        if violations:
            result["status"] = effective.status
            result["answer"] = effective.message
            result["claims"] = []
            result["citations"] = []
            result.pop("references", None)
            result.pop("material_answer", None)
            result.pop("lead", None)
            result.pop("subanswers", None)
            trace["selected"] = None
            trace["generator"] = "none"
            trace["entities"] = []
            trace["paths"] = []
            trace["triage"] = effective.to_trace()
            trace["safety_validation"] = {
                "passed": False,
                "enforced": True,
                "violations": violations,
                "status": effective.status,
                "reason": effective.reason,
            }
        else:
            trace["triage"] = effective.to_trace()
            trace["safety_validation"] = {
                "passed": True,
                "enforced": False,
                "status": effective.status,
                "reason": effective.reason,
            }
        return result

    # Non-terminal response: still verify individual subanswers for terminal out-of-scope
    for part in subanswers:
        if not isinstance(part, dict):
            continue
        sub_text = part.get("question") or ""
        if not sub_text:
            continue
        sub_triage = triage(sub_text)
        if sub_triage.terminal and sub_triage.status == "insufficient":
            if part.get("status") != "insufficient" or part.get("claims"):
                part["status"] = "insufficient"
                part["answer"] = sub_triage.message
                part["claims"] = []
                part["citation_ids"] = []

    trace.setdefault("triage", effective.to_trace())
    trace["safety_validation"] = {
        "passed": True,
        "enforced": False,
        "status": result.get("status"),
        "reason": effective.reason,
    }
    return result
