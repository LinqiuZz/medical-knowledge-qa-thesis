"""Local supervised adapter. Only source-exact, attributable claims reach the caller."""

import os
import re
from functools import lru_cache
from threading import Lock

from fastapi import HTTPException

from . import usage_governance
from .store import ROOT

BASE_ID = "Qwen/Qwen2.5-0.5B-Instruct"
BASE_REV = "7ae557604adf67be50417f59c2c2f167def9a775"
SYSTEM = (
    "你是心电科普资料助手。按问题顺序逐项回答。每个有依据的结论单独一行，"
    "格式为 [编号] 后面逐字写该条中文来源摘要。只选直接支持问题的段落。"
    "没有证据只写 insufficient，指代不明只写 clarify，个人诊疗只写 clinical，紧急求助只写 urgent。"
)
LOCK = Lock()


def messages(question, summaries):
    numbered = "\n".join(f"[{i}] {s}" for i, s in enumerate(summaries, 1))
    return [
        {"role": "system", "content": SYSTEM},
        {"role": "user", "content": f"问题：{question}\n候选资料：\n{numbered}"},
    ]


def parse(text, summaries):
    text = text.strip()
    if text in {"insufficient", "clarify", "clinical", "urgent"}:
        return text, []
    ids = []
    for line in text.splitlines():
        match = re.fullmatch(r"\s*\[(\d+)\]\s*(.+?)\s*", line)
        if not match:
            return "invalid", []
        index = int(match[1]) - 1
        if (
            not 0 <= index < len(summaries)
            or index in ids
            or match[2] != summaries[index]
        ):
            return "invalid", []
        ids.append(index)
    return ("answered", ids) if ids else ("invalid", [])


def base_model(directory):
    import torch
    from transformers import AutoModelForCausalLM, AutoTokenizer

    path = directory or BASE_ID
    kw = {"local_files_only": True, "revision": BASE_REV}
    tok = AutoTokenizer.from_pretrained(path, **kw)
    model = AutoModelForCausalLM.from_pretrained(
        path,
        torch_dtype=torch.float16 if torch.cuda.is_available() else torch.float32,
        **kw,
    )
    return tok, model.to("cuda" if torch.cuda.is_available() else "cpu")


def generate(tok, model, question, summaries):
    import torch

    prompt = tok.apply_chat_template(
        messages(question, summaries), tokenize=False, add_generation_prompt=True
    )
    inputs = tok(prompt, return_tensors="pt", add_special_tokens=False).to(model.device)
    if inputs.input_ids.shape[1] > 4096:
        return ""
    with torch.inference_mode():
        ids = model.generate(
            **inputs, do_sample=False, max_new_tokens=320, pad_token_id=tok.eos_token_id
        )
    return tok.decode(
        ids[0, inputs.input_ids.shape[1] :], skip_special_tokens=True
    ).strip()


@lru_cache(maxsize=1)
def load():
    from peft import PeftModel

    tok, model = base_model(os.getenv("ECG_QA_BASE"))
    adapter = os.getenv("ECG_QA_ADAPTER", str(ROOT / "artifacts" / "qa-lora"))
    return tok, PeftModel.from_pretrained(model, adapter, local_files_only=True).eval()


def grounded(question, cards):
    summaries = [c["summary"] for c in cards]
    with LOCK:
        try:
            with usage_governance.guard("local_generation"):
                tok, model = load()
                text = generate(tok, model, question, summaries)
        except usage_governance.QuotaExceeded:
            return cards, "extract_lora_unavailable"
        except (ImportError, OSError, RuntimeError, ValueError) as exc:
            raise HTTPException(503, "本地 LoRA 运行依赖、基座或适配器不可用") from exc
    status, indices = parse(text, summaries)
    # Retrieval has already checked scope, dimensions and required comparison sides.
    if status == "answered" and set(indices) == set(range(len(cards))):
        return [cards[i] for i in indices], "lora_verified"
    return cards, "extract_lora_" + ("incomplete" if status == "answered" else status)
