"""Paired public exclusion checks (#7/#156). No private E2 data or network."""

import argparse
import json
from collections import Counter
from pathlib import Path

from benchmarks import uie_probe as probe

FORMS = (
    "不用解释{no}是什么意思，{yes}是什么",
    "{yes}是什么，不用解释{no}是什么意思",
    "不问{no}只问{yes}是什么",
    "不是问{no}而是问{yes}是什么",
    "我问的不是{no}，而是{yes}是什么",
    "{yes}是什么而不是{no}",
    "{yes}是什么，不是问{no}是什么",
    "请解释{yes}，而不是{no}的定义",
    "先别解释{no}，{yes}是什么",
    "{yes}是什么，{no}不必解释",
    "我不想知道{no}是什么，{yes}是什么",
    "先放下{no}，{yes}是什么",
)


def questions():
    texts = [f.format(no=a, yes=b) for a, b in (("P波", "QRS波群"), ("QRS波群", "P波"))
             for f in FORMS]
    if probe.identity(json.dumps(texts, ensure_ascii=False)) != (
        "72d9dcfb3e500fe73aad93250f47ae1356b26e7b14ca09408bc4de424816150b"
    ):
        raise ValueError("exclusion fixture drift")
    return texts


def local(texts):
    from unittest.mock import patch

    from app import gateway, store, workflow
    from app.models import Question
    from app.recall import Recall
    from benchmarks.e2_run import replay
    from benchmarks.retrieval import frozen_database

    records = []
    with frozen_database() as (_, cards), store.request_scope(), patch.object(
        gateway, "post", side_effect=RuntimeError("offline")
    ) as net:
        for text in texts:
            capture = replay.Capture(None)
            answer = workflow.answer(Question(question=text, **replay.DESIGN["query"]),
                                     Recall(None), offline_plan=capture)
            records.append((capture.local, replay.compact(answer, cards)))
        net.assert_not_called()
    return records


def score(records):
    totals = Counter()
    labels = [("QRS", "medline.3")] * len(FORMS) + [("PW", "medline.2")] * len(FORMS)
    for (plans, result), (target, key) in zip(records, labels, strict=True):
        units = result["units"]
        direct = {p for u in units for p in u["direct"]}
        if any(not set(u["direct"]) <= set(u["candidate"]) for u in units):
            raise ValueError("citation outside K4")
        totals.update(
            n=1, single=int(len(plans) == 1),
            aligned=int(len(plans) == len(units) == 1
                        and plans[0]["targets"] == units[0]["targets"] == [target]),
            eligible=int(len(units) == 1 and key in units[0]["eligible"]),
            passed=int(len(units) == 1 and result["status"] == "answered"
                       and result["valid"] and direct == {key}),
            wrong=int(not result["valid"] or bool(direct - {key})),
        )
    return totals


def spans(texts, rows):
    from benchmarks.uie_binding import anchor_spans

    counts = Counter()
    labels = ["QRS波群"] * len(FORMS) + ["P波"] * len(FORMS)
    for text, row, label in zip(texts, rows, labels, strict=True):
        items = list(anchor_spans(text, row))
        raw = {(a, b) for a, b, _ in items}
        start = text.index(label)
        gold = start, start + len(label)
        counts.update(n=1, contains=int(gold in raw), unique=int(raw == {gold}),
                      wrong_single=int(len(raw) == 1 and gold not in raw),
                      empty=int(not raw), confident=int(any(p >= .80 for _, _, p in items)),
                      negation=int(bool(row["negation"])))
    return counts


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--model", type=Path, help="verified UIE directory, in the Paddle environment")
    mode.add_argument("--reports", type=Path, nargs="+", help="saved span proposals, in the app environment")
    args = parser.parse_args()
    texts = questions()
    if args.model:
        folder = args.model.resolve()
        rows, seconds = probe.verified_rows(folder, texts)
        report = dict(model=folder.name, rows=rows, seconds=seconds)
    elif args.reports:
        report = {}
        for path in args.reports:
            data = json.loads(path.read_text("utf8"))
            name = data["model"]
            if name not in probe.MODELS or name in report:
                raise ValueError("unexpected or repeated UIE model")
            report[name] = spans(texts, data["rows"])
    else:
        predictions = local(texts)
        report = dict(totals=score(predictions), rows=predictions)
    print(json.dumps(report, ensure_ascii=False))
