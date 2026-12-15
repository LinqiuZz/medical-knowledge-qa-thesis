"""Question dimensions used to check that a retrieved passage addresses the request."""

import re


def focus(question):
    if re.search(
        r"日记|症状记录|(?:记下?|填写|写下?|记录).{0,12}(?:几点|不适|不舒服|时刻|时间点|症状)|(?:不适|症状|心慌).{0,8}(?:时间|时刻|几点)",
        question,
    ):
        return "procedure", r"日记|症状记录|不适.{0,8}(?:时间|时刻)"
    if re.search(
        r"(?:记录|持续).{0,5}(?:更久|更长|时长|多久|长短|时间.{0,4}(?:差|不同))|时间.{0,5}(?:区别|长短)",
        question,
    ):
        return "comparison", r"较长|较短|时长|多久"
    if re.search(
        r"信号|做什么用|有何用途|有什么用途|记录(?:的)?(?:是)?什么|观察什么|(?:观察|了解|看).{0,4}(?:心率|心律)",
        question,
    ):
        return "definition", r"信号|心率|心律"
    if re.search(r"反映|哪个部位|哪部分|对应(?:哪里|哪|心脏)|心房|心室", question):
        return "definition", r"反映|心房|心室"
    return None, None


def requested_detail(text):
    # “X 的防水等级是什么” asks for the rating even if X has a definition.
    match = re.search(
        r"的([\u4e00-\u9fff]{2,10}?)(?:是什么|是多少|有多少|是几|为多少)", text
    )
    if not match and re.search(r"介绍|解释|了解|说明|讲讲|查询", text):
        match = re.search(r"的([\u4e00-\u9fff]{2,12})[？?。！!]*$", text)
    if match and not re.search(
        r"什么|哪|如何|区别|差别|不同|时长|活动|波形|日记|名称|名字|意思|含义|定义|英文|中文|简称|全称|代码|标签|信号|用途",
        match[1],
    ):
        return match[1]
    # “X 正常上限是多少” drops 的 and still asks for a missing attribute.
    match = re.search(
        r"(正常(?:上限|下限|范围|参考范围|参考值|值)|参考范围|参考值|上限|下限|正常值|阈值)"
        r"(?:是|为)?(?:多少|几|什么)",
        text,
    )
    if match:
        return match[1]
    # “X 的英文缩写是什么” is an attribute of the name, not the definition itself.
    match = re.search(r"(英文缩写|英文简称|英文全称)(?:是|为)?(?:什么|啥|哪个)", text)
    if match:
        return match[1]
    return None
