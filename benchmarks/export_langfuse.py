"""Explicit, offline replay of the pinned teaching report. No hooks into /api/qa."""

import argparse
import hashlib
import json
import os
import re
import time
from pathlib import Path
from statistics import median

from .score_batches import batch_tags, new_run, verified_scores

REPORT = Path(__file__).parent / "results/passages/run.json"
SHA = "896831661ecd961f8210186ae5b810fcf5304eaf2fa2413f002978558a11e3d8"
HPO_REPORT = Path(__file__).parent / "results/hpo/run.json"
HPO_SHA = "dee839e962dfb601f8ca2897f71bfee776eb0d1c3f994b59da44a0728158e38d"
MIXED = {
    "mixed": (
        "run",
        "e1349dd614911c60464c6bfde96ab378801da2391d158361de3f98e36dc6964d",
    ),
    "mixed-lookup": (
        "lookup",
        "051abe82a118e5287b4252ccd466dcb8e77acb4aa9c4e67cb5cb013ff98d9334",
    ),
}
BRIDGE = {
    "bridge": (
        "complete",
        "9595be09f8b23d49bd215d90cd9ceffe49e3aee51c990c2d06ddade7f411a000",
    ),
    "bridge-terminal": (
        "terminal",
        "8554831a2f5e3e70ef51601ed456ec229fe4ba012666fbb2bf89613c596988fc",
    ),
    "bridge-regression": (
        "regression",
        "85140f9679c8b053290e6513710636f22aece9bc8f976be8bf35d9466af402fa",
    ),
    "bridge-replay": (
        "replay",
        "b665f7c033a2a523828db42ef7d268c80c0df3cc6dea25d87913325e7d2c9154",
    ),
}
ARMS = ("rules", "seeds", "rule_rerank", "trained")


def records(mode, budget, case=None, *, dataset="passages"):
    if dataset in BRIDGE:
        filename, digest = BRIDGE[dataset]
        path = Path(__file__).parent / "results" / "bridge" / (filename + ".json")
        arms = ("rule_rerank", "trained")
    elif dataset in MIXED:
        filename, digest = MIXED[dataset]
        path = Path(__file__).parent / "results" / "mixed" / (filename + ".json")
        arms = ("rule_rerank", "trained")
    elif dataset == "hpo":
        path, digest, arms = HPO_REPORT, HPO_SHA, ("rule_rerank", "trained")
    elif dataset == "passages":
        path, digest, arms = REPORT, SHA, ARMS
    else:
        raise ValueError("Unknown benchmark")
    raw = path.read_bytes().replace(b"\r\n", b"\n")
    if hashlib.sha256(raw).hexdigest() != digest:
        raise ValueError("Only the verified, bundled public benchmark may be exported")
    data = json.loads(raw)
    group = next(
        (g for g in data["groups"] if g["mode"] == mode and g["budget"] == budget), None
    )
    if group is None:
        raise ValueError("Unsupported mode or budget for this dataset")
    run_id = new_run()
    for row in group["rows"]:
        if case and row["case"] != case:
            continue
        for arm in arms:
            v = row[arm]
            times = [ms for ms in v["retrieval_ms"] if ms is not None]
            yield {
                "metadata": {
                    "case": row["case"],
                    "mode": mode,
                    "budget": budget,
                    **batch_tags(run_id, digest, arm),
                    "hops": row["hops"],
                    "report_sha": digest,
                    "dataset": dataset,
                    "model_sha": data["digest"],
                    **(
                        {
                            "relation_lookup": data["relation_lookup"],
                            "added_supports": [j["added"] for j in v.get("joins", [])],
                        }
                        if dataset in BRIDGE
                        else {}
                    ),
                },
                "initial": v["initial"],
                "ranking": v["ranking"],
                "cited": v["cited"],
                "missing": v["absent"],
                "rounds": [
                    {
                        "seeds": r["seeds"],
                        "offered": r["offered"],
                        "scores": r["scores"],
                        "added": [edge[2] for edge in r["added"]],
                    }
                    for r in v["rounds"]
                ],
                "scores": {
                    "chain_complete": int(v["complete"]),
                    "passage_ap": v["ap"],
                    "request_p50_ms": median(v["ms"]),
                    **({"retrieval_p50_ms": median(times)} if times else {}),
                },
            }


def _tags(record):
    meta = record["metadata"]
    return batch_tags(meta["run_id"], meta["dataset_digest"], meta["arm"])


def emit(client, record):
    # Replay timing is not service latency. Export measured wall times as separate scores.
    meta = record["metadata"]
    with client.start_as_current_observation(
        name="heartqa.passage-replay",
        as_type="chain",
        metadata=meta,
        input={"case": meta["case"], "initial": record["initial"]},
        output={
            "cited": record["cited"],
            "missing": record["missing"],
            "ranking": record["ranking"],
        },
    ) as root:
        for i, stage in enumerate(record["rounds"], 1):
            with client.start_as_current_observation(
                name=f"expand.{i}",
                as_type="retriever",
                input={"seeds": stage["seeds"], "offered": stage["offered"]},
                output={"admitted": stage["added"], "scores": stage["scores"]},
            ):
                pass
        for name, value in record["scores"].items():
            client.create_score(
                trace_id=root.trace_id,
                name=name,
                data_type="NUMERIC",
                value=value,
                metadata=_tags(record),
                environment="offline-eval",
            )
        return root.trace_id


def verify(client, sent):
    """Fail closed on missing API support, unpersisted traces or scores."""
    pending = sent.copy()
    for delay in (1, 2, 4, 8):
        time.sleep(delay)
        for tid, record in list(pending.items()):
            scores = client.api.scores.get_many(
                trace_id=tid, fields="details", environment="offline-eval"
            ).data
            actual = verified_scores(scores, _tags(record))
            spans = client.api.observations.get_many(trace_id=tid).data
            if (
                all(actual.get(k) == v for k, v in record["scores"].items())
                and len(spans) == len(record["rounds"]) + 1
            ):
                del pending[tid]
        if not pending:
            return
    raise RuntimeError(f"Unverified traces: {len(pending)}")


def export(items, url):
    if (
        not re.fullmatch(r"https?://127\.0\.0\.1:[0-9]{1,5}", url)
        or not 0 < int(url.split(":")[-1]) <= 65535
    ):
        raise ValueError(
            "Set LANGFUSE_BASE_URL to the local Langfuse server on 127.0.0.1"
        )
    if not all(
        os.environ.get(key) for key in ("LANGFUSE_PUBLIC_KEY", "LANGFUSE_SECRET_KEY")
    ):
        raise ValueError("Local Langfuse project keys are required")
    from langfuse import Langfuse

    os.environ["NO_PROXY"] = "127.0.0.1"
    client = Langfuse(base_url=url, environment="offline-eval", sample_rate=1.0)
    try:
        if not client.auth_check():
            raise RuntimeError("Local Langfuse auth check failed")
        sent = {emit(client, item): item for item in items}
        client.flush()
        if len(sent) != len(items):
            raise RuntimeError("Missing or duplicate traces")
        verify(client, sent)
        print(
            f"Verified {len(sent)} traces and {sum(len(i['scores']) for i in sent.values())} scores"
        )
    finally:
        client.shutdown()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--mode", choices=["hybrid", "sag2"], default="hybrid")
    parser.add_argument("--budget", type=int, choices=[4, 8, 16], default=8)
    parser.add_argument(
        "--dataset",
        choices=["passages", "hpo", "mixed", "mixed-lookup", *BRIDGE],
        default="passages",
    )
    parser.add_argument("--case", help="Optional single question, e.g. P07")
    parser.add_argument(
        "--send", action="store_true", help="Submit and verify against local Langfuse"
    )
    args = parser.parse_args()
    items = list(records(args.mode, args.budget, args.case, dataset=args.dataset))
    if not items:
        parser.error("Unknown case")
    if args.send:
        export(items, os.environ.get("LANGFUSE_BASE_URL", ""))
    else:
        print(
            f"Dry run only: {len(items)} traces, {sum(len(i['scores']) for i in items)} scores, "
            f"{sum(len(r['rounds']) for r in items)} expansion spans"
        )
