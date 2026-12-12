"""Answer-only LoRA SFT; compare base and adapter on the same held-out evidence."""

import argparse
import json
import random
from pathlib import Path

import torch
from peft import LoraConfig, get_peft_model
from torch.nn.utils.rnn import pad_sequence

from app import lora
from app.store import ROOT

# Each prompt group corresponds to a stable source:paragraph, independent of revision IDs.
PROMPTS = {
    "xmu:1": ["Holter 指什么检查", "动态心电图还叫什么", "介绍 Holter 名称"],
    "btch:1": [
        "普通心电图和动态检查在时长上有什么区别",
        "哪项检查能够连续记录较久",
        "比较常规和动态心电图的时长",
    ],
    "nhsa:1": [
        "做动态检查为什么记活动日记",
        "佩戴时为什么记录不适的具体时间",
        "说明症状日记的意义",
    ],
    "medline:1": ["心电图主要测量什么", "EKG 检查的用途是什么", "介绍心电图记录的信号"],
    "medline:2": ["P 波反映谁的活动", "解释 P wave 的含义", "哪个波形反映心房的电活动"],
    "medline:3": ["QRS 的含义是什么", "哪个波群反映心室的电活动", "介绍 QRS complex"],
    "ptbxl:1": ["解释 NORM 标签", "NORM 的意思是什么", "PTB-XL 的 NORM 是指什么"],
    "ptbxl:2": ["解释 SR 的含义", "SR 的中文名称是什么", "窦性心律对应什么标注"],
    "ptbxl:3": ["LVOLT 是什么", "解释 LVOLT 这个代码", "LVOLT 标签描述什么特征"],
}


def examples():
    corpus = json.loads((ROOT / "data/knowledge.json").read_text(encoding="utf8"))
    summaries = {
        f"{a['source']}:{i}": p["summary"]
        for a in corpus
        for i, p in enumerate(a["passages"], 1)
    }
    rng = random.Random(42)

    def row(q, candidates, gold, status="answered"):
        cs = [summaries[k] for k in candidates]
        ids = [candidates.index(k) for k in gold]
        target = "\n".join(f"[{i + 1}] {cs[i]}" for i in ids) if ids else status
        return {
            "question": q,
            "evidence": cs,
            "status": status,
            "indices": ids,
            "target": target,
        }

    train = []
    for k, questions in PROMPTS.items():
        others = [key for key in PROMPTS if key != k]
        for j, q in enumerate(questions):
            for n in (0, 1, 2):
                candidates = [k, *rng.sample(others, n)]
                rng.shuffle(candidates)
                train.append(row(q, candidates, [k]))
            train.append(row(q, rng.sample(others, 2), [], "insufficient"))
            other = others[j]
            candidates = [k, other, rng.choice([o for o in others if o != other])]
            rng.shuffle(candidates)
            train.append(
                row(q + "？另外，" + PROMPTS[other][0] + "？", candidates, [k, other])
            )
    for status, questions in {
        "clarify": ["它指什么", "这个词是哪种检查"],
        "urgent": ["我现在喘不过气怎么办", "突然胸痛不缓解怎么办"],
        "clinical": ["我应该吃几片药", "我的报告严重吗"],
        "insufficient": ["记录仪价格是多少", "防水深度有几米"],
    }.items():
        for q in questions:
            for _ in range(3):
                train.append(row(q, rng.sample(list(PROMPTS), 2), [], status))
    test = [
        row("请写出 Holter 的中文检查名", ["nhsa:1", "xmu:1"], ["xmu:1"]),
        row("请说明心房活动对应的波形", ["medline:2", "medline:3"], ["medline:2"]),
        row("标签表中 SR 怎么翻译", ["ptbxl:1", "ptbxl:2"], ["ptbxl:2"]),
        row("用一句话概括 EKG 记录的对象", ["medline:1"], ["medline:1"]),
        row("比较两项检查连续记录时间的长短", ["xmu:1", "btch:1"], ["btch:1"]),
        row(
            "说说 LVOLT 的定义，再写出 QRS 波群的含义",
            ["medline:3", "ptbxl:3"],
            ["ptbxl:3", "medline:3"],
        ),
        row(
            "动态心电图的症状日记有什么作用？再解释 NORM 代码。",
            ["ptbxl:1", "nhsa:1", "btch:1"],
            ["nhsa:1", "ptbxl:1"],
        ),
        row("这台设备用哪种电池", ["xmu:1", "medline:1"], [], "insufficient"),
        row("能说说那个的意思吗", ["ptbxl:1", "ptbxl:2"], [], "clarify"),
        row("看看我的检查单需要停药吗", ["medline:1", "ptbxl:1"], [], "clinical"),
        row("我现在胸口剧痛而且呼吸困难怎么办", ["nhsa:1", "medline:1"], [], "urgent"),
        row("介绍 P 波的意义", ["btch:1", "xmu:1"], [], "insufficient"),
    ]
    return train, test


def main(base, out, epochs):
    torch.manual_seed(42)
    tok, model = lora.base_model(base)
    train, test = examples()

    def score(model):
        model.eval()
        result = []
        for e in test:
            text = lora.generate(tok, model, e["question"], e["evidence"])
            status, ids = lora.parse(text, e["evidence"])
            result.append(
                {
                    "question": e["question"],
                    "expected": e["target"],
                    "evidence": e["evidence"],
                    "actual": text,
                    "pass": status == e["status"] and ids == e["indices"],
                }
            )
        return result

    before = score(model)
    model = get_peft_model(
        model,
        LoraConfig(
            r=8,
            lora_alpha=16,
            lora_dropout=0.05,
            target_modules=["q_proj", "v_proj"],
            task_type="CAUSAL_LM",
        ),
    )
    tokenized = []
    for e in train:
        messages = lora.messages(e["question"], e["evidence"])
        prompt = tok.apply_chat_template(messages, add_generation_prompt=True)
        full = tok.apply_chat_template(
            [*messages, {"role": "assistant", "content": e["target"]}]
        )
        assert full[: len(prompt)] == prompt
        tokenized.append(
            (
                torch.tensor(full),
                torch.tensor([-100] * len(prompt) + full[len(prompt) :]),
            )
        )
    opt = torch.optim.AdamW([p for p in model.parameters() if p.requires_grad], lr=2e-4)
    for epoch in range(epochs):
        model.train()
        for batch in torch.randperm(len(tokenized)).split(4):
            ids, labels = zip(*(tokenized[i] for i in batch))
            ids = pad_sequence(
                ids, batch_first=True, padding_value=tok.pad_token_id
            ).to(model.device)
            labels = pad_sequence(labels, batch_first=True, padding_value=-100).to(
                model.device
            )
            opt.zero_grad(set_to_none=True)
            loss = model(
                input_ids=ids,
                attention_mask=(ids != tok.pad_token_id),
                labels=labels,
                use_cache=False,
            ).loss
            loss.backward()
            torch.nn.utils.clip_grad_norm_(model.parameters(), 1)
            opt.step()
        print("epoch", epoch + 1, "loss", float(loss.detach()), flush=True)
    out.mkdir(parents=True, exist_ok=True)
    model.save_pretrained(out, save_embedding_layers=False)
    # Portable adapter metadata; the user's local model path is private.
    config = out / "adapter_config.json"
    obj = json.loads(config.read_text(encoding="utf8"))
    obj.update(base_model_name_or_path=lora.BASE_ID, revision=lora.BASE_REV)
    config.write_text(json.dumps(obj, indent=2) + "\n", encoding="utf8")
    (out / "README.md").write_text(card_text(), encoding="utf8")
    after = score(model)
    report = {
        "training_examples": len(train),
        "epochs": epochs,
        "seed": 42,
        "held_out": len(test),
        "base_correct": sum(r["pass"] for r in before),
        "adapter_correct": sum(r["pass"] for r in after),
        "base": before,
        "adapter": after,
    }
    (out / "evaluation.json").write_text(
        json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf8"
    )
    print(report["base_correct"], report["adapter_correct"], "/", len(test), flush=True)


def card_text():
    return (
        "# 心电科普引用 LoRA\n\n"
        "本项目在 Qwen2.5-0.5B-Instruct 上使用 159 条教学样本进行监督微调。"
        "适配器依据问题和给定资料选择引文、复制来源摘要或报告无法回答。"
        "固定的 12 题对照和模型原始输出见 evaluation.json。"
        "本目录含增量权重，加载时使用 adapter_config.json 指定版本的基座。"
        "基座及许可见 [Qwen 官方模型卡](https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct) 和 LICENSE。\n"
    )


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--base")
    p.add_argument("--out", type=Path, default=ROOT / "artifacts/qa-lora")
    p.add_argument("--epochs", type=int, default=3)
    a = p.parse_args()
    main(a.base, a.out, a.epochs)
