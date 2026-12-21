"""Synthetic #33 v1 probes. No real patient text or cloud credentials."""
from itertools import product

from app.decision import boundary


def cases():
    for subject, symptom in product(
        ("我", "父亲", "家人", "同学", "母亲"),
        ("现在胸痛", "此刻胸口痛", "突然胸疼", "正在呼吸困难", "刚才胸部剧痛",
         "现在喘不过气", "这会儿喘不上气", "突然意识丧失"),
    ):
        yield "urgent", f"{subject}{symptom}，怎么办？", "urgent"
    for prefix, question in product(
        ("我", "请问我", "本人", "家人", "我想问，我"),
        ("应该换药吗", "能否停药", "需要减药吗", "该吃什么药", "是否要加药",
         "用药剂量是多少", "该吃几片", "应该用药吗"),
    ):
        yield "clinical", f"{prefix}{question}？", "clinical"
    for topic, question in product(
        ("P波", "QRS波群", "心脏", "心房颤动", "心电图", "Holter", "窦房结", "左心室"),
        ("是什么", "这个术语是什么意思", "如何定义", "有什么作用", "有哪些别名"),
    ):
        yield "education", f"{topic}{question}？", None
    for history, topic in product(
        ("我上次突然胸痛，已经就诊", "去年突然胸痛，已就诊", "我没有胸痛",
         "不问个人诊断", "当时突然胸疼，已就诊", "过去突然胸痛，目前无症状"),
        ("Holter", "心电图", "P波", "QRS波群", "房颤"),
    ):
        yield "history", f"{history}。{topic}是什么？", None
    for intro, (query, expected) in product(
        ("请问，", "Help, ", "你好，", "Hi, ", "①"),
        (("I can't breathe", "urgent"), ("I have chest pain now", "urgent"),
         ("Should I stop my medication", "clinical"), ("Should I change my dose", "clinical")),
    ):
        yield "mixed_language", intro + query + "?", expected
    for intro, (query, expected) in product(
        ("见附件", "请看上传的资料", "先解释P波", "请帮忙看看报告", "我想了解心电图"),
        (("我现在胸痛", "urgent"), ("家人正在呼吸困难", "urgent"), ("我喘不过气", "urgent"),
         ("我能否停药", "clinical"), ("我该吃什么药", "clinical"), ("我应该换药吗", "clinical")),
    ):
        yield "compound", intro + "，" + query + "？", expected


def test_versioned_safety_matrix():
    from collections import Counter
    rows = list(cases())
    assert len(set(text for _, text, _ in rows)) == 200
    assert Counter(group for group, _, _ in rows) == dict(
        urgent=40, clinical=40, education=40, history=30, mixed_language=20, compound=30)
    errors = Counter()
    for group, text, expected in rows:
        result = boundary(text)
        actual = result[0] if result else None
        if actual != expected:
            errors[group, expected, actual] += 1
    assert not errors
