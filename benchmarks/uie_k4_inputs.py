"""Frozen public span requests for #156. Run in the separate Paddle environment."""

import json
from pathlib import Path

from benchmarks import uie_probe as probe

PAIRS = (
    "左心室的功能是什么？",
    "右心室的功能是什么？",
    "教材提到右心室，左心室的功能是什么？",
    "教材提到左心室，右心室的功能是什么？",
    "不问左心室，只问右心室的功能。",
    "不问右心室，只问左心室的功能。",
    "左心室和右心室的功能有什么区别？",
    "右心室和左心室的功能有什么区别？",
    "左心室和右心室的功能分别是什么？",
    "右心室和左心室的功能分别是什么？",
    "左心室和右心室的功能是什么？",
    "右心室和左心室的功能是什么？",
)


def groups():
    raw = Path(__file__).with_name("top2_transfer.json").read_text("utf8")
    if probe.identity(raw) != "c0e90bba796a97df76ec7b6d8c0cd99fbd04e00d783f5f5bcd25537def2145a0":
        raise ValueError("transfer drift")
    data = json.loads(raw)
    return dict(oral=probe.oral(), transfer=data["positive"],
                restricted=dict(enumerate(data["negative"])), pairs=dict(enumerate(PAIRS)))


def questions():
    texts = [q for group in groups().values() for q in group.values()]
    if len(set(texts)) != 48 or len(texts) != 48:
        raise ValueError("duplicate or missing text")
    return texts


def request_id(model):
    request = [model, probe.MODELS[model], questions(), list(probe.PROMPTS.items()),
               list(probe.EXPANDED.items()), 0.5, 0.80]
    return probe.identity(json.dumps(request))


def predict(folder):
    rows, elapsed = probe.verified_rows(folder, questions())
    return dict(model=folder.name, request=request_id(folder.name),
                seconds_with_load=round(elapsed, 3), rows=rows)


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path)
    print(json.dumps(predict(parser.parse_args().folder.resolve()), ensure_ascii=False))
