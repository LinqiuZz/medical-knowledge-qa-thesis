"""Common metadata for one invocation of either offline exporter."""

from datetime import UTC, datetime
from uuid import uuid4


def new_run():
    return datetime.now(UTC).strftime("%Y%m%dT%H%M%S%fZ-") + uuid4().hex


def batch_tags(run_id, digest, arm):
    return {"run_id": run_id, "dataset_digest": digest, "arm": arm}


def verified_scores(scores, tags):
    return {
        score.name: score.value
        for score in scores
        if all((score.metadata or {}).get(k) == value for k, value in tags.items())
    }
