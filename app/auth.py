import hashlib
import hmac
import secrets
import time
from typing import Annotated

from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from . import store

bearer = HTTPBearer(auto_error=False)


def digest(password, salt):
    return hashlib.scrypt(password.encode(), salt=salt, n=2**14, r=8, p=1, dklen=32)


def set_admin(name, password):
    if not 12 <= len(password) <= 256:
        raise ValueError("管理员密码长度须为 12 至 256 字符")
    store.init()
    salt = secrets.token_bytes(16)
    with store.database(True) as db:
        db.execute(
            "INSERT OR REPLACE INTO account(name,salt,digest) VALUES(?,?,?)",
            (name, salt, digest(password, salt)),
        )
        db.execute("DELETE FROM session WHERE name=?", (name,))
        store.log(db, name, "set_password", name)


def token_hash(token):
    return hashlib.sha256(token.encode()).hexdigest()


def login(name, password):
    with store.database(True) as db:
        row = db.execute("SELECT * FROM account WHERE name=?", (name,)).fetchone()
        candidate = digest(password, row["salt"] if row else bytes(16))
        if not row or not hmac.compare_digest(row["digest"], candidate):
            raise HTTPException(401, "登录信息无效")
        token = secrets.token_urlsafe(32)
        expires = int(time.time()) + 8 * 3600
        db.execute("DELETE FROM session WHERE expires<=?", (int(time.time()),))
        db.execute(
            "INSERT INTO session VALUES(?,?,?)", (token_hash(token), name, expires)
        )
        return {"access_token": token, "token_type": "bearer", "expires_at": expires}


def admin(auth: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer)]):
    if auth:
        with store.database() as db:
            row = db.execute(
                "SELECT name FROM session WHERE token=? AND expires>?",
                (token_hash(auth.credentials), int(time.time())),
            ).fetchone()
            if row:
                return row["name"]
    raise HTTPException(
        401, "需要有效的管理员会话", headers={"WWW-Authenticate": "Bearer"}
    )
