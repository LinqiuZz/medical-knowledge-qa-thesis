"""Local SQLite snapshots. Credentials remain local and restored sessions are revoked."""

import argparse
import json
import os
import sqlite3
import uuid
from contextlib import closing
from datetime import UTC, datetime
from pathlib import Path
from tempfile import TemporaryDirectory

from . import store


def copy_database(source, dest):
    source = Path(source).absolute()
    dest = Path(dest).resolve()
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.touch(exist_ok=False)
    try:
        with (
            closing(sqlite3.connect(source.as_uri() + "?mode=ro", uri=True)) as src,
            closing(sqlite3.connect(dest)) as db,
        ):
            src.backup(db)
            if db.execute("PRAGMA integrity_check").fetchone()[0] != "ok":
                raise ValueError("备份完整性检查失败")
            db.execute("DELETE FROM session")
            db.commit()
    except Exception:
        dest.unlink(missing_ok=True)
        raise
    return dest


def snapshot():
    path = store.path()
    stamp = datetime.now(UTC).strftime("%Y%m%dT%H%M%SZ")
    return copy_database(
        path,
        path.parent / "backups" / f"{path.stem}-{stamp}-{uuid.uuid4().hex[:8]}.sqlite3",
    )


def restore(source, dest):
    target = Path(dest).absolute()
    if target.exists() or target.is_symlink():
        raise FileExistsError(f"恢复目标已存在：{target}")
    target.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=target.parent, prefix=".restore-") as work:
        staged = copy_database(source, Path(work) / target.name)
        with closing(sqlite3.connect(staged)) as db, db:
            db.execute("DELETE FROM lex")
            for pid, payload in db.execute(
                "SELECT p.id,p.payload FROM passage p JOIN revision r ON p.revision=r.id WHERE r.state='published'"
            ):
                p = json.loads(payload)
                text = " ".join([p["summary"], p["section"], p["excerpt"], *p["terms"]])
                db.execute(
                    "INSERT INTO lex(pid,content) VALUES (?,?)",
                    (pid, " ".join(store.tokens(text))),
                )
            store.log(db, "local-cli", "restore", target.name)
            if db.execute("PRAGMA integrity_check").fetchone()[0] != "ok":
                raise ValueError("恢复完整性检查失败")
        # Windows rename refuses an existing target. On POSIX, a hard link
        # provides the same atomic no-clobber behavior.
        if os.name == "nt":
            staged.rename(target)
        else:
            target.hardlink_to(staged)
    return target


if __name__ == "__main__":
    parser = argparse.ArgumentParser(
        description="备份当前库，或将指定备份恢复到全新路径"
    )
    parser.add_argument("--restore", nargs=2, metavar=("SOURCE", "NEW_DB"))
    args = parser.parse_args()
    print(restore(*args.restore) if args.restore else snapshot())
