"""Idempotent SQLite initialization. Honors ECG_DB and ECG_SEED_PROFILE."""

from app import store

if __name__ == "__main__":
    store.init()
    with store.database() as db:
        print("已发布来源", len(store.active_ids(db)))
        print("全文索引段落", db.execute("SELECT count(*) FROM lex").fetchone()[0])
        print("SQLite", db.execute("PRAGMA integrity_check").fetchone()[0])
