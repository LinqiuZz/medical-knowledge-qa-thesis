"""Standalone CPU probe for #156. Public fixture only, no training or QA access."""

import argparse
import hashlib
import json
from collections import Counter
from pathlib import Path
from time import perf_counter

PIN = "2a82f14a4d98ad701d9c178e1cec367e391bce2255dd32f9887c72e95cbcb3f9"
MODELS = {
    "uie-medical-base": (
        "4dd0b728c8306993119d5afd82dce3160abfe7372d0ed6f032a335fa5688a414",
        "2165fc8dbd8efdec1498dc34d0f5d749bdd9d3b07f212dba3cd9400379c4f1c5",
    ),
    "uie-nano": (
        "10b2d2f9f82e6ba22ffb04e7f0d7160a8af8bc592ceda8a59efc99d138358866",
        "e52d4051a2755851c4ced75cf1361cc845a8a0299a406b1624182ada9d08508a",
    ),
    "uie-mini": (
        "ebbd5326c8d3160ff7b7ba977547be0f55269664b51af3abf9e1474318c270e9",
        "08230643c5a3fcf8278482b24de5dbb35631ad8c855d5021ee3ddc5d7734f7bf",
    ),
}
PROMPTS = {
    "anchor": "主体",
    "entity": "医学实体",
    "attribute": "属性",
    "negation": "否定词",
    "reference": "指代词",
    "relation": "关系",
    "intent": "意图[属性,关系]",
    "direction": "关系方向[正向,反向,无]",
}
EXPANDED = {
    "organ": "人体器官",
    "site": "身体部位",
    "device": "医疗设备",
    "exam": "检查项目",
    "object": "查询对象",
    "anatomy": "解剖部位",
    "subject": "主语",
    "target": "问题的主体",
}
FIELDS = ("anchor", "attribute", "negation", "reference", "intent", "direction")


def fixture():
    raw = Path(__file__).with_name("uie_cases.json").read_text(encoding="utf8")
    if hashlib.sha256(raw.encode()).hexdigest() != PIN:
        raise ValueError("fixture drift")
    return json.loads(raw)


def oral():
    text = Path(__file__).with_name("sag2_paraphrases.json").read_text(encoding="utf8")
    if (
        hashlib.sha256(text.encode()).hexdigest()
        != "f9266833b4ffecabd6e971cf3de30c08454aeda180e9e4e427268877affd08ba"
    ):
        raise ValueError("oral drift")
    return json.loads(text)


def identity(text):
    return hashlib.sha256(text.encode()).hexdigest()


def verify(folder):
    weights, config = MODELS[folder.name]
    files = {
        "model_state.pdparams": weights,
        "config.json": config,
    }
    manifest = Path(__file__).with_name("uie-assets.sha256").read_text("utf8")
    if identity(manifest) != "aed009d2211c2ea572f928a182ae5215c46a0408a5716bfc3e8a4a31c76ae403":
        raise ValueError("UIE asset manifest drift")
    for line in manifest.splitlines():
        checksum, name = line.split()
        files[name] = checksum
    for name, expected in files.items():
        with (folder / name).open("rb") as f:
            if hashlib.file_digest(f, "sha256").hexdigest() != expected:
                raise ValueError("unexpected UIE asset: " + name)
    return files


def decode(field, text, offsets, types, span):
    (i, left), (j, right) = span
    classification = field in ("intent", "direction")
    segment = 0 if classification else 1
    if not 0 <= i <= j < len(offsets) or types[i] != segment or types[j] != segment:
        return None
    if any(a == b for a, b in offsets[i : j + 1]):
        return None
    a, b = offsets[i][0], offsets[j][1]
    source = PROMPTS[field] if classification else text
    if not 0 <= a < b <= len(source):
        return None
    surface = source[a:b]
    if classification and surface not in source.split("[")[1][:-1].split(","):
        return None
    return dict(value=surface, start=a, end=b, probability=float(left) * float(right))


def infer(folder, questions, prompts=PROMPTS):
    import paddle
    from paddlenlp.transformers import UIE, ErnieTokenizer
    from paddlenlp.utils.tools import get_bool_ids_greater_than, get_span

    paddle.set_device("cpu")
    tokenizer = ErnieTokenizer.from_pretrained(str(folder))
    model = UIE.from_pretrained(str(folder))
    model.eval()
    rows = []
    with paddle.no_grad():
        for text in questions:
            batch = tokenizer(
                text=list(prompts.values()),
                text_pair=[text] * len(prompts),
                padding=True,
                return_offsets_mapping=True,
                return_attention_mask=True,
                return_tensors="pd",
            )
            offsets = batch.pop("offset_mapping").tolist()
            types = batch["token_type_ids"].tolist()
            start, end = model(**batch)
            left, right = [
                get_bool_ids_greater_than(x.numpy(), limit=0.5, return_prob=True) for x in (start, end)
            ]
            row = {}
            for n, field in enumerate(prompts):
                spans = sorted(get_span(left[n], right[n], with_prob=True))
                row[field] = [
                    hit for s in spans if (hit := decode(field, text, offsets[n], types[n], s))
                ]
            rows.append(row)
    return rows


def score(rows, cases):
    stats = {key: Counter() for key in PROMPTS}
    for row, (_, *values) in zip(rows, cases, strict=True):
        gold = dict(zip(FIELDS, values, strict=True))
        gold["entity"] = gold["anchor"]
        for field in PROMPTS:
            candidates = [o["value"] for o in row[field]]
            s = stats[field]
            s["emitted"] += int(bool(candidates))
            if field not in gold:
                continue
            target = gold[field]
            if target:
                s["n"] += 1
                s["contains"] += int(target in candidates)
                s["single_exact"] += int(candidates == [target])
            else:
                s["absent_n"] += 1
                s["spurious"] += int(bool(candidates))
    return stats


def verified_rows(folder, questions):
    import shutil
    from tempfile import TemporaryDirectory

    files = verify(folder)
    with TemporaryDirectory() as tmp:
        verify_assets = Path(tmp) / folder.name
        verify_assets.mkdir()
        for name in files:
            shutil.copyfile(folder / name, verify_assets / name)
        verify(verify_assets)
        start = perf_counter()
        rows = infer(
            verify_assets, questions, {**PROMPTS, **EXPANDED, "person": "人名", "time": "时间"}
        )
        elapsed = perf_counter() - start
    for row, text in zip(rows, questions, strict=True):
        row["text_sha256"] = identity(text)
    return rows, elapsed


def run(folder):
    questions = [row[0] for row in fixture()] + list(oral().values()) + ["张三将于明天到达上海。"]
    rows, elapsed = verified_rows(folder, questions)
    control = rows.pop()
    main_rows = rows[: len(fixture())]
    union = []
    for row in main_rows:
        unique = {(o["start"], o["end"]): o for key in ("anchor", *EXPANDED) for o in row[key]}
        union.append(dict(row, anchor=list(unique.values())))
    return dict(
        control={k: control[k] for k in ("time", "person")},
        expanded=score(union, fixture())["anchor"],
        model=folder.name,
        fixture=PIN,
        seconds_with_load=round(elapsed, 2),
        n=len(main_rows),
        metrics=score(main_rows, fixture()),
        rows=main_rows,
        oral=rows[len(main_rows) :],
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("folder", type=Path)
    args = parser.parse_args()
    print(json.dumps(run(args.folder.resolve()), ensure_ascii=False, indent=2))
