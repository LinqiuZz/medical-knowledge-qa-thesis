import json
import os
import struct
from functools import lru_cache
from pathlib import Path
from typing import Annotated, Literal

from fastapi import HTTPException
from pydantic import Field, FiniteFloat, model_validator

from .models import Model
from .store import ROOT

LEADS = ["I", "II", "III", "AVR", "AVL", "AVF", "V1", "V2", "V3", "V4", "V5", "V6"]
Trace = Annotated[list[FiniteFloat], Field(min_length=1000, max_length=1000)]


class Wave(Model):
    leads: list[str] = Field(min_length=12, max_length=12)
    sampling_hz: Literal[100]
    unit: Literal["mV"]
    values: Annotated[list[Trace], Field(min_length=12, max_length=12)]

    @model_validator(mode="after")
    def layout(self):
        if [x.upper() for x in self.leads] != LEADS:
            raise ValueError("须使用约定的 12 导联顺序")
        return self


def sample():
    raw = (ROOT / "data" / "00001_lr.dat").read_bytes()
    head = (ROOT / "data" / "00001_lr.hea").read_text().splitlines()
    if len(raw) != 24000 or [row.split()[-1] for row in head[1:13]] != LEADS:
        raise RuntimeError("公开样例格式不匹配")
    frames = list(struct.iter_unpack("<12h", raw))
    wave = Wave(
        leads=LEADS,
        sampling_hz=100,
        unit="mV",
        values=[[x[i] / 1000 for x in frames] for i in range(12)],
    )
    return wave


def metadata():
    return {
        "id": "ptbxl-00001",
        "dataset": "PTB-XL 1.0.3",
        "record": "00001_lr",
        "sampling_hz": 100,
        "samples_per_lead": 1000,
        "lead_order": LEADS,
        "unit": "mV",
        "license": "CC BY 4.0",
        "source": "https://physionet.org/content/ptb-xl/1.0.3/",
    }


@lru_cache(maxsize=1)
def load_model(directory):
    import onnxruntime as ort

    config = json.loads((Path(directory) / "model.json").read_text(encoding="utf-8"))
    labels = config["labels"]
    if not labels or not all(
        isinstance(code, str) and isinstance(v, (int, float)) and 0 < v <= 1
        for code, v in labels.items()
    ):
        raise ValueError("invalid probability thresholds")
    if not isinstance(config["version"], str) or not config["version"].strip():
        raise ValueError("missing version")
    return ort.InferenceSession(
        str(Path(directory) / "model.onnx"), providers=["CPUExecutionProvider"]
    ), config


def infer(wave):
    directory = os.getenv("ECG_MODEL_DIR")
    if not directory:
        return {"status": "model_unavailable", "model_version": None, "candidates": []}
    try:
        import numpy as np

        session, config = load_model(directory)
        scores = np.asarray(
            session.run(
                None,
                {
                    session.get_inputs()[0].name: np.asarray(
                        [wave.values], dtype=np.float32
                    )
                },
            )[0]
        )
        labels = config["labels"]
        if (
            scores.shape != (1, len(labels))
            or not np.isfinite(scores).all()
            or (scores < 0).any()
            or (scores > 1).any()
        ):
            raise ValueError("bad multi-label output shape or probability")
        candidates = [
            {
                "label": label,
                "score": float(score),
                "threshold": threshold,
                "entity": label,
            }
            for (label, threshold), score in zip(labels.items(), scores[0])
            if score >= threshold
        ]
        return {
            "status": "predicted" if candidates else "insufficient",
            "model_version": config["version"],
            "candidates": candidates,
        }
    except Exception as ex:
        raise HTTPException(503, "本地 ONNX 模型或标签清单不可用") from ex
