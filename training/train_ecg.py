"""Train a 100 Hz PTB-XL multilabel 1D CNN and export the API contract."""

import argparse
import ast
import csv
import hashlib
import io
import json
from pathlib import Path
from zipfile import ZipFile

import numpy as np
import onnxruntime as ort
import torch
from sklearn.metrics import (
    average_precision_score,
    f1_score,
    precision_recall_curve,
    roc_auc_score,
)
from torch import nn

LABELS = ("NORM", "SR", "LVOLT")
LEADS = ["I", "II", "III", "AVR", "AVL", "AVF", "V1", "V2", "V3", "V4", "V5", "V6"]


def dataset(archive):
    with ZipFile(archive) as z:
        metadata = next(n for n in z.namelist() if Path(n).name == "ptbxl_database.csv")
        prefix = metadata.removesuffix("ptbxl_database.csv")
        rows = list(csv.DictReader(io.StringIO(z.read(metadata).decode("utf8"))))
        wave = np.empty((len(rows), 12, 1000), dtype=np.float32)
        labels, folds, patients = [], [], {}
        for i, r in enumerate(rows):
            path = prefix + r["filename_lr"]
            header = z.read(path + ".hea").decode().splitlines()
            fields = [line.split() for line in header[1:13]]
            if (
                header[0].split()[1:4] != ["12", "100", "1000"]
                or [f[-1].upper() for f in fields] != LEADS
            ):
                raise ValueError(f"Unexpected waveform layout {path}")
            if any(f[1] != "16" or f[2] != "1000.0(0)/mV" for f in fields):
                raise ValueError(f"Unexpected calibration {path}")
            wave[i] = (
                np.frombuffer(z.read(path + ".dat"), dtype="<i2").reshape(1000, 12).T
                / 1000.0
            )
            codes = ast.literal_eval(r["scp_codes"])
            labels.append([name in codes for name in LABELS])
            fold = int(r["strat_fold"])
            if (
                not 1 <= fold <= 10
                or patients.setdefault(r["patient_id"], fold) != fold
            ):
                raise ValueError("Invalid fold or patient overlap")
            folds.append(fold)
    return (
        torch.from_numpy(wave),
        torch.tensor(labels, dtype=torch.float32),
        np.array(folds),
        len(patients),
    )


class WaveNet(nn.Module):
    def __init__(self):
        super().__init__()
        layers = []
        for inp, out, k, s in [
            (12, 32, 15, 2),
            (32, 48, 9, 2),
            (48, 64, 7, 2),
            (64, 96, 5, 2),
        ]:
            layers.extend(
                [
                    nn.Conv1d(inp, out, k, stride=s, padding=k // 2, bias=False),
                    nn.BatchNorm1d(out),
                    nn.ReLU(),
                ]
            )
        self.features = nn.Sequential(*layers)
        self.head = nn.Linear(192, len(LABELS))

    def forward(self, wave):
        x = self.features(wave)
        return self.head(torch.cat([x.mean(-1), x.amax(-1)], dim=1))


class ResidualBlock(nn.Module):
    def __init__(self, inp, out):
        super().__init__()
        self.main = nn.Sequential(
            nn.Conv1d(inp, out, 7, 2, 3, bias=False),
            nn.BatchNorm1d(out),
            nn.ReLU(),
            nn.Conv1d(out, out, 5, 1, 2, bias=False),
            nn.BatchNorm1d(out),
        )
        self.skip = nn.Sequential(
            nn.Conv1d(inp, out, 1, 2, bias=False), nn.BatchNorm1d(out)
        )

    def forward(self, wave):
        return (self.main(wave) + self.skip(wave)).relu()


class WaveResNet(WaveNet):
    def __init__(self):
        super().__init__()
        self.features = nn.Sequential(
            *(ResidualBlock(i, o) for i, o in [(12, 32), (32, 48), (48, 64), (64, 96)])
        )


def train(archive, out, epochs, architecture):
    torch.manual_seed(42)
    torch.set_num_threads(4)
    device = "cuda" if torch.cuda.is_available() else "cpu"
    x, y, fold, npatients = dataset(archive)
    tr, va, te = [
        torch.from_numpy(np.flatnonzero(m)) for m in [fold <= 8, fold == 9, fold == 10]
    ]
    model = (WaveResNet() if architecture == "resnet" else WaveNet()).to(device)
    opt = torch.optim.AdamW(model.parameters(), lr=0.001)
    positives = y[tr].sum(0)
    loss_fn = nn.BCEWithLogitsLoss(
        pos_weight=((len(tr) - positives) / positives).sqrt().to(device)
    )

    @torch.no_grad()
    def predict(indices):
        model.eval()
        return torch.cat(
            [model(x[b].to(device)).sigmoid().cpu() for b in indices.split(128)]
        ).numpy()

    best = -1
    for epoch in range(1, epochs + 1):
        model.train()
        for b in tr[torch.randperm(len(tr))].split(128):
            opt.zero_grad(set_to_none=True)
            loss = loss_fn(model(x[b].to(device)), y[b].to(device))
            loss.backward()
            opt.step()
        val = predict(va)
        score = average_precision_score(y[va], val, average="macro")
        print(f"epoch {epoch} validation macro AP {score:.4f}", flush=True)
        if score > best:
            best, best_epoch = float(score), epoch
            weights = {
                k: v.detach().cpu().clone() for k, v in model.state_dict().items()
            }
    model.load_state_dict(weights)
    out.mkdir(parents=True, exist_ok=True)
    bundle = nn.Sequential(model.cpu(), nn.Sigmoid()).eval()
    sample = x[va[:4]]
    torch.onnx.export(
        bundle,
        sample,
        out / "model.onnx",
        input_names=["wave"],
        output_names=["probabilities"],
        dynamic_axes={"wave": {0: "batch"}, "probabilities": {0: "batch"}},
        opset_version=17,
        dynamo=False,
    )
    session = ort.InferenceSession(
        str(out / "model.onnx"), providers=["CPUExecutionProvider"]
    )

    def deployed(indices):
        return np.concatenate(
            [session.run(None, {"wave": x[b].numpy()})[0] for b in indices.split(128)]
        )

    np.testing.assert_allclose(
        deployed(va[:4]), bundle(sample).detach().numpy(), atol=2e-5
    )
    val = deployed(va)
    thresholds = []
    for j in range(len(LABELS)):
        p, r, t = precision_recall_curve(y[va, j], val[:, j])
        thresholds.append(float(t[np.argmax((2 * p * r / (p + r + 1e-12))[:-1])]))
    scores = deployed(te)
    truth = y[te].numpy()
    test = {
        name: {
            "positive": int(truth[:, i].sum()),
            "average_precision": float(
                average_precision_score(truth[:, i], scores[:, i])
            ),
            "auroc": float(roc_auc_score(truth[:, i], scores[:, i])),
            "f1": float(f1_score(truth[:, i], scores[:, i] >= thresholds[i])),
        }
        for i, name in enumerate(LABELS)
    }

    def save(name, data):
        (out / name).write_text(
            json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf8"
        )

    save(
        "model.json",
        {
            "version": f"ptbxl103-100hz-{architecture}-v1",
            "labels": dict(zip(LABELS, thresholds)),
        },
    )
    save(
        "evaluation.json",
        {
            "dataset": "PTB-XL 1.0.3",
            "task": "SCP code presence, including zero likelihood entries",
            "folds": {"train": "1-8", "validation": 9, "test": 10},
            "patients": npatients,
            "record_counts": [len(tr), len(va), len(te)],
            "seed": 42,
            "epochs": epochs,
            "best_epoch": best_epoch,
            "validation_macro_ap": best,
            "test": test,
            "macro": {
                k: float(np.mean([v[k] for v in test.values()]))
                for k in ("average_precision", "auroc", "f1")
            },
            "onnx_sha256": hashlib.sha256(
                (out / "model.onnx").read_bytes()
            ).hexdigest(),
            "device": device,
        },
    )


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("archive", type=Path)
    p.add_argument("--out", type=Path)
    p.add_argument("--architecture", choices=["cnn", "resnet"], default="cnn")
    p.add_argument("--epochs", type=int, default=10)
    a = p.parse_args()
    out = a.out or Path(
        "artifacts/ecg" if a.architecture == "cnn" else "artifacts/ecg-resnet"
    )
    train(a.archive, out, a.epochs, a.architecture)
