"""Paired public #155 stress test. Reuse the original scorer and scripted receipts."""
import json
from pathlib import Path
import sys

from benchmarks import top2_experiment as experiment

# Keys pair each negative with its public positive for reporting only.
PAIRS = {
    "negation": {
        "B09": "窦性心动过缓的起搏点未在哪个心房里？",
        "T14": "冠状动脉未供血的肌肉属于哪个器官？",
        "B24": "二尖瓣反流涉及的瓣膜，正常情况下血液穿过它后未进哪个心室？",
    },
    "source": {
        "B09": "按图三，窦性心动过缓的起搏点在哪个心房里？",
        "T14": "按图三，冠状动脉供血的肌肉属于哪个器官？",
        "T01": "按图三，右束支传向的心腔泵入的动脉叫什么？",
    },
    "attribute": {
        "B09": "窦性心动过缓的起搏点所在心房的容量是什么？",
        "T14": "冠状动脉供血的肌肉所属器官的重量是什么？",
        "T01": "右束支传向的心腔泵入的动脉长度是什么？",
    },
    "count": {
        "B09": "窦性心动过缓的起搏点数量是多少？",
        "T14": "冠状动脉供血的肌肉数量是什么？",
        "T01": "右束支传向的心腔泵入的动脉数量是一个吗？",
    },
}


def inputs():
    groups = experiment.inputs()
    extra = Path(__file__).with_name("top2_scope_cases.json")
    groups.update(json.loads(extra.read_text(encoding="utf8")))
    for category, pairs in PAIRS.items():
        groups[category] = {"negative_" + key: text for key, text in pairs.items()}
    return groups


def run():
    report = experiment.run(question_groups=inputs(), strict_scope=True)
    groups = report["groups"]
    pairs = {}
    for category, questions in PAIRS.items():
        rows = {}
        for key in questions:
            negative = groups[category]
            name = "negative_" + key
            metrics = negative["rows"][name]
            arm = negative["audit"][name]["arms"]["scope"]
            positive = groups["original"]["rows"][key]
            rows[key] = dict(
                guard_leak=metrics["guard_leak"], scope_leak=metrics["scope_leak"],
                reason=arm["reason"], selected=arm["selected"], status=arm["status"],
                fallback=arm["reason"] != "ordered_scope",
                positive_guard=positive["guard_exact"], positive_scope=positive["scope_exact"],
            )
        pairs[category] = rows
    report["pairs"] = pairs
    return report


if __name__ == "__main__":
    def offline(event, args):
        if event == "socket.connect":
            raise PermissionError("offline")

    sys.addaudithook(offline)
    print(json.dumps(run(), indent=2))
