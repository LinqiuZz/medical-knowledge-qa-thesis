"""Initialize project-only Langfuse secrets inside the dedicated Linux distribution."""

import os
from pathlib import Path
from secrets import token_hex, token_urlsafe
from uuid import uuid4


def main():
    os.umask(0o077)
    path = Path("/opt/heartqa-lf/.env")
    if path.exists():
        print("Keeping the existing Langfuse environment.")
        return
    postgres = token_hex(24)
    storage = token_hex(24)
    values = {
        "SALT": token_hex(32),
        "ENCRYPTION_KEY": token_hex(32),
        "NEXTAUTH_SECRET": token_hex(32),
        "POSTGRES_PASSWORD": postgres,
        "DATABASE_URL": f"postgresql://postgres:{postgres}@postgres:5432/postgres",
        "MINIO_ROOT_PASSWORD": storage,
        "REDIS_AUTH": token_hex(24),
        "CLICKHOUSE_PASSWORD": token_hex(24),
        "LANGFUSE_INIT_ORG_ID": "heartqa-local",
        "LANGFUSE_INIT_ORG_NAME": "HeartQA",
        "LANGFUSE_INIT_PROJECT_ID": "heartqa",
        "LANGFUSE_INIT_PROJECT_NAME": "HeartQA",
        "LANGFUSE_INIT_PROJECT_PUBLIC_KEY": f"pk-lf-{uuid4()}",
        "LANGFUSE_INIT_PROJECT_SECRET_KEY": f"sk-lf-{uuid4()}",
        "LANGFUSE_INIT_USER_NAME": "HeartQA Admin",
        "LANGFUSE_INIT_USER_EMAIL": "admin@heartqa.local",
        "LANGFUSE_INIT_USER_PASSWORD": "Lf1-" + token_urlsafe(22),
    }
    for feature in ("EVENT_UPLOAD", "MEDIA_UPLOAD", "BATCH_EXPORT"):
        values[f"LANGFUSE_S3_{feature}_SECRET_ACCESS_KEY"] = storage
    with path.open("x", encoding="ascii") as f:
        for key, value in values.items():
            f.write(f"{key}={value}\n")


if __name__ == "__main__":
    main()
