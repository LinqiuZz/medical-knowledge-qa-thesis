"""Replay the pinned PR #4 BM25 benchmark and the working tree in separate processes."""

import csv
import io
import json
import subprocess
import sys
import tempfile
import zipfile
from collections import Counter
from pathlib import Path

MAIN = "3b1486b4a5d545af3e187b604abf8d401fbcf550"
ROOT = Path(__file__).resolve().parents[1]


def replay(version, folder):
    # Import from the isolated checkout, never from the caller's app.
    sys.path.insert(0, str(Path.cwd()))
    from app import qa, retrieval
    from benchmarks import retrieval as bench

    assert Path(retrieval.__file__).resolve().parent == Path.cwd() / "app"
    pinned = version == "main"
    results = {}
    calls = []

    def capture(frame, event, value):
        if event == "call" and frame.f_code == retrieval.retrieve.__code__:
            q = frame.f_locals["q"]
            calls.append({"question": q.question, "context": q.context_entity})
            return step
        if event == "call" and frame.f_code == qa._answer_one.__code__:
            return step

    def step(frame, event, value):
        local = frame.f_locals
        if frame.f_code == qa._answer_one.__code__:
            if event == "return" and calls and value:
                calls[-1].update(
                    status=value["status"],
                    gap=value["trace"].get("gap"),
                    message=value["answer"] if value["status"] != "answered" else "",
                )
            return step
        # These line events precede the *next* filter in the pinned revision.
        if pinned and event == "line" and frame.f_lineno in (193, 197):
            stage = "relevant" if frame.f_lineno == 193 else "focused"
            calls[-1][stage] = [bench.key(c) for c in local["ranked"]]
        if event == "return" and value:
            calls[-1].update(
                ids=local.get("ids", []),
                intent=local.get("intent"),
                dimension=local.get("dimension"),
                required=local.get("required"),
                candidate=[
                    bench.key(c)
                    for c in local.get("candidates", [])
                    if isinstance(c, dict)
                ],
                eligible=[bench.key(c) for c in getattr(value, "ranked", [])],
            )
        return step

    score = bench.score

    def observed(case, result, cards, trial, elapsed):
        row = score(case, result, cards, trial, elapsed)
        results[case["id"]] = {
            "question": case["question"],
            "calls": calls.copy(),
            "subanswers": [
                {
                    "question": part["question"],
                    "status": part["status"],
                    "message": part["answer"] if part["status"] != "answered" else "",
                }
                for part in result.get("subanswers", [])
            ],
            "gold": {
                bench.key(c): [c["kind"], c["entities"]]
                for c in cards.values()
                if bench.key(c) in case["gold"]
            },
        }
        calls.clear()
        return row

    bench.score = observed
    sys.argv = ["retrieval", "--methods", "bm25", "--output", str(folder)]
    sys.settrace(capture)
    try:
        bench.main()
    finally:
        sys.settrace(None)
    (folder / "trace.json").write_text(
        json.dumps(results, ensure_ascii=False), encoding="utf8"
    )


def read(p):
    return json.loads(p.read_bytes())


def reason(call, key, kind, entities):
    if key not in call["relevant"]:
        return "实体无交集" if call["ids"] else "无实体且词项未命中"
    if key not in call["focused"]:
        return "属性摘要正则未命中"
    if call["intent"] == "definition":
        return "非定义类段落" if kind != "definition" else "定义主实体不匹配"
    if call["intent"] == "procedure":
        return "流程类筛选"
    if call["intent"] == "related":
        return "关系方向或类型不符"
    if call["intent"] == "comparison":
        return "对比条件不满足"
    assert call["intent"] == "context"
    return "缺少别名之外的词项"


def diagnosis(out):
    original = read(ROOT / "benchmarks/results/retrieval100/bm25.json")
    reports = {v: read(out / v / "bm25.json") for v in ("main", "local")}
    traces = {v: read(out / v / "trace.json") for v in reports}
    before, after = (r["rows"] for r in reports.values())

    def stable(row):
        return {k: v for k, v in row.items() if k != "ms"}

    assert list(map(stable, before)) == list(map(stable, original["rows"]))
    lines, pairs = [], []
    for a, b in zip(before, after, strict=True):
        case = a["id"]
        assert case == b["id"] and a["gold"] == b["gold"]
        info = traces["main"][case]
        pairs.append(
            [
                case,
                info["question"],
                a["status"],
                b["status"],
                a["ok"],
                b["ok"],
                " ".join(a["gold"]),
                " ".join(a["direct"]),
                " ".join(b["direct"]),
                " | ".join(
                    c["question"] + " → " + c["message"]
                    for c in traces["local"][case]["calls"]
                    if c.get("message")
                ),
            ]
        )
        for stage in ("candidate", "eligible"):
            assert set(a[stage]) == {
                pid for call in info["calls"] for pid in call[stage]
            }, (case, stage)
        for key in sorted((set(a["gold"]) & set(a["candidate"])) - set(a["eligible"])):
            kind, entities = info["gold"][key]
            hits = [c for c in info["calls"] if key in c["candidate"]]
            # Keep all encounters. Use the furthest stage reached for the pair.
            # If two subquestions reached the same stage, prefer one naming the
            # primary subject of this passage. This is attribution, never scoring.
            best = max(
                hits,
                key=lambda c: (
                    key in c["focused"],
                    key in c["relevant"],
                    entities[0] in c["ids"],
                ),
            )
            now = next(
                (
                    name
                    for name in ("direct", "eligible", "candidate")
                    if key in b[name]
                ),
                "missing",
            )
            why = reason(best, key, kind, entities)
            details = " | ".join(
                f"{c['question']} [{','.join(c['ids']) or '-'} / {c['intent']}] {reason(c, key, kind, entities)}"
                for c in hits
            )
            skipped = " | ".join(
                c["question"] + " → " + c["message"]
                for c in info["subanswers"]
                if c["status"] != "answered"
                and not any(t["question"] == c["question"] for t in info["calls"])
            )
            lines.append(
                [
                    case,
                    key,
                    info["question"],
                    kind,
                    ",".join(entities),
                    why,
                    details,
                    now,
                    b["ok"],
                    skipped,
                ]
            )
    assert len(lines) == 37
    with (out / "evidence-loss.csv").open("w", newline="", encoding="utf-8-sig") as f:
        w = csv.writer(f)
        w.writerow(
            [
                "题号",
                "证据",
                "问题",
                "段落类型",
                "段落实体",
                "最远阶段淘汰原因",
                "全部命中子问及其实体、意图和原因",
                "本地最新阶段",
                "本地整题通过",
                "原版未进入检索的子问",
            ]
        )
        w.writerows(lines)
    with (out / "paired.csv").open("w", newline="", encoding="utf-8-sig") as f:
        w = csv.writer(f)
        w.writerow(
            [
                "题号",
                "问题",
                "原版状态",
                "本地状态",
                "原版通过",
                "本地通过",
                "目标",
                "原版引用",
                "本地引用",
                "本地子问提示",
            ]
        )
        w.writerows(pairs)
    print(
        len({r[0] for r in lines}),
        Counter(r[5] for r in lines),
        Counter(r[7] for r in lines),
    )


def main(out):
    with tempfile.TemporaryDirectory() as tmp:
        archive = subprocess.check_output(
            ["git", "archive", "--format=zip", MAIN], cwd=ROOT
        )
        with zipfile.ZipFile(io.BytesIO(archive)) as z:
            z.extractall(tmp)
        for v, work in (("main", tmp), ("local", ROOT)):
            subprocess.run(
                [sys.executable, "-I", str(Path(__file__).resolve()), v, str(out / v)],
                cwd=work,
                check=True,
            )
    diagnosis(out)


if __name__ == "__main__":
    if len(sys.argv) == 3 and sys.argv[1] in ("main", "local"):
        replay(sys.argv[1], Path(sys.argv[2]))
    else:
        main((ROOT / "runtime/retrieval100-diagnosis").resolve())
