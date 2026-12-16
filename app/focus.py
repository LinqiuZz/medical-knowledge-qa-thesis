"""Question dimensions used to check that a retrieved passage addresses the request."""

import re


def focus(question):
    if re.search(
        r"电极数量|(?:多少个?|几[个枚片]?).{0,2}电极|电极.{0,3}(?:多少|几个)|几个观察角度",
        question,
    ):
        return "definition", r"[一二三四五六七八九十百\d]+个?(?:电极|观察角度)"
    if re.search(
        r"起点|终点|起止|测量范围|从哪.{0,6}(?:到|开始)|从哪个波群|到哪.{0,3}结束",
        question,
    ) and not re.search("反映|对应哪", question):
        return "definition", r"起点|终点|起止"
    if re.search(
        r"(?:怎么|咋|如何)(?:来|形成|产生)|(?:电极接触|运动|体动).{0,10}(?:干扰|关联)",
        question,
    ):
        return "definition", r"干扰|产生|形成|引起"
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
        r"信号|做什么用|有何用途|有什么用途|记录(?:的)?(?:是)?什么|观察什么|看(?:什么|啥)的?|(?:观察|了解|看).{0,4}(?:心率|心律|心跳节律)",
        question,
    ):
        return "definition", r"信号|心率|心律"
    if re.search(
        r"反映|反应.{0,6}电活动|哪个部位|哪部分|心脏哪|说的是哪|对应(?:哪里|哪|心脏)|心房|心室",
        question,
    ):
        return "definition", r"反映|心房|心室"
    return None, None


def requested_detail(text):
    missing = re.search(
        r"正常值|参考值|正常时限|正常范围|上限|下限|振幅|宽度|重量|长度|直径|发生率|占比|人数|防水等级|费用|价格|容量|保质期|蓝牙版本|屏幕尺寸|校验频率|存储格式|防尘级别",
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
    if match and not re.search(
        r"什么|哪|如何|区别|差别|不同|时长|活动|波形|日记|名称|名字|意思|含义|定义|英文|中文|简称|全称|代码|标签|信号|用途",
        match[1],
    ):
        return match[1]
    return None
