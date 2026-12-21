import hashlib
import hmac
import secrets
import time
from dataclasses import dataclass
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from . import gateway, store
from .models import ChangePassword, Login, Profile, Register

router = APIRouter(prefix="/api/auth", tags=["账号"])
bearer = HTTPBearer(auto_error=False)
COOKIE = "heartqa_session"
TTL = 8 * 3600


def digest(password, salt):
    return hashlib.scrypt(password.encode(), salt=salt, n=2**14, r=8, p=1, dklen=32)


def set_admin(name, password):
    name = name.strip()
    if not name or len(name) > 160:
        raise ValueError("请输入有效的管理员账号")
    if not 12 <= len(password) <= 256:
        raise ValueError("管理员密码长度须为 12 至 256 字符")
    store.init()
    salt = secrets.token_bytes(16)
    hashed = digest(password, salt)
    with store.database(True) as db:
        matches = db.execute(
            "SELECT name,role FROM account WHERE name=? COLLATE NOCASE", (name,)
        ).fetchall()
        if any(row["role"] != "admin" for row in matches):
            raise ValueError("此名称已被普通用户使用，请选择其他管理员名称")
        if matches:
            if len(matches) > 1 and not any(row["name"] == name for row in matches):
                raise ValueError("存在大小写不同的旧账号，请使用原始名称")
            if len(matches) == 1:
                name = matches[0]["name"]
        db.execute(
            """INSERT INTO account(name,salt,digest,role,created_at) VALUES(?,?,?,'admin',unixepoch())
            ON CONFLICT(name) DO UPDATE SET salt=excluded.salt,digest=excluded.digest""",
            (name, salt, hashed),
        )
        db.execute("DELETE FROM session WHERE name=?", (name,))
        store.log(db, name, "set_password", name)


def token_hash(token):
    return hashlib.sha256(token.encode()).hexdigest()


@dataclass(frozen=True)
class Identity:
    name: str
    role: str
    key: str


def unauthorized():
    return HTTPException(
        401, "登录已失效，请重新登录", headers={"WWW-Authenticate": "Bearer"}
    )


def optional(
    request: Request,
    credential: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer)],
):
    """Bearer for scripts, HttpOnly cookie for the same-origin Vue client."""
    marker = request.headers.get("X-HeartQA")
    if "authorization" in request.headers:
        if not credential:
            raise unauthorized()
        key = token_hash(credential.credentials)
    else:
        cookie = request.cookies.get(COOKIE)
        if marker == "guest":
            return None
        if not cookie:
            if marker and marker != "restore":
                raise unauthorized()
            return None
        key = token_hash(cookie)
        # Only session restore and read-only file previews may omit the current session marker.
        restore = (
            request.method == "GET"
            and request.url.path == "/api/auth/me"
            and marker == "restore"
        )
        preview = (
            request.method == "GET"
            and request.url.path.endswith("/file")
            and not marker
        )
        if not (restore or preview or marker == key[:24]):
            raise unauthorized()
    with store.database() as db:
        row = db.execute(
            """SELECT a.name,a.role FROM session s JOIN account a ON a.name=s.name
            WHERE s.token=? AND s.expires>?""",
            (key, int(time.time())),
        ).fetchone()
    if not row:
        raise unauthorized()
    gateway.mark_authenticated(row["name"], row["role"])
    return Identity(row["name"], row["role"], key)


OptionalActor = Annotated[Identity | None, Depends(optional)]


def current(actor: OptionalActor) -> Identity:
    if actor is None:
        raise unauthorized()
    return actor


Actor = Annotated[Identity, Depends(current)]


def admin(actor: Actor):
    if actor.role != "admin":
        raise HTTPException(403, "需要管理员权限")
    return actor.name


def member(actor: Actor):
    if actor.role != "user":
        raise HTTPException(403, "仅普通用户可访问自己的历史记录")
    return actor.name


def profile(db, name):
    row = db.execute(
        "SELECT name AS username,role,coalesce(nullif(nickname,''),name) AS nickname,created_at FROM account WHERE name=?",
        (name,),
    ).fetchone()
    return dict(row)


def issue(db, name, request, response, web):
    token = secrets.token_urlsafe(32)
    key = token_hash(token)
    expires = int(time.time()) + TTL
    db.execute("DELETE FROM session WHERE expires<=?", (int(time.time()),))
    db.execute("INSERT INTO session VALUES(?,?,?)", (key, name, expires))
    data = {"account": profile(db, name), "expires_at": expires}
    if web:
        if request.headers.get("X-HeartQA") != "guest":
            raise HTTPException(403, "请从本站登录")
        response.set_cookie(
            COOKIE,
            token,
            httponly=True,
            samesite="strict",
            secure=request.url.scheme == "https",
            path="/api",
        )
        data["marker"] = key[:24]
    else:
        data.update(access_token=token, token_type="bearer")
    return data


@router.post("/register", status_code=201)
def register(body: Register, request: Request, response: Response, web: bool = False):
    salt = secrets.token_bytes(16)
    hashed = digest(body.password, salt)
    with store.database(True) as db:
        if db.execute(
            "SELECT 1 FROM account WHERE name=? COLLATE NOCASE", (body.username,)
        ).fetchone():
            raise HTTPException(409, "该用户名已被使用")
        db.execute(
            "INSERT INTO account(name,salt,digest,role,created_at) VALUES (?,?,?,'user',unixepoch())",
            (body.username, salt, hashed),
        )
        return issue(db, body.username, request, response, web)


@router.post("/login")
def login(body: Login, request: Request, response: Response, web: bool = False):
    with store.database() as db:
        matches = db.execute(
            "SELECT name,salt,digest FROM account WHERE name=? COLLATE NOCASE",
            (body.username,),
        ).fetchall()
    # A pre-existing case collision must never select a different identity.
    row = (
        matches[0]
        if len(matches) == 1
        else next((r for r in matches if r["name"] == body.username), None)
    )
    candidate = digest(body.password, row["salt"] if row else bytes(16))
    if not row or not hmac.compare_digest(row["digest"], candidate):
        raise HTTPException(401, "登录信息无效")
    with store.database(True) as db:
        if not db.execute(
            "SELECT 1 FROM account WHERE name=? AND digest=?",
            (row["name"], candidate),
        ).fetchone():
            raise unauthorized()
        return issue(db, row["name"], request, response, web)


@router.get("/me")
def me(actor: OptionalActor):
    if not actor:
        return {"account": None}
    with store.database() as db:
        return {"account": profile(db, actor.name), "marker": actor.key[:24]}


@router.patch("/me")
def update(body: Profile, actor: Actor):
    with store.database(True) as db:
        db.execute(
            "UPDATE account SET nickname=? WHERE name=?", (body.nickname, actor.name)
        )
        return profile(db, actor.name)


@router.post("/logout")
def logout(response: Response, actor: Actor):
    with store.database(True) as db:
        db.execute("DELETE FROM session WHERE token=?", (actor.key,))
    response.delete_cookie(COOKIE, path="/api")
    return {"status": "logged_out"}


@router.post("/password")
def password(body: ChangePassword, response: Response, actor: Actor):
    with store.database() as db:
        row = db.execute(
            "SELECT salt,digest FROM account WHERE name=?", (actor.name,)
        ).fetchone()
    if not row:
        raise unauthorized()
    if not hmac.compare_digest(
        row["digest"], digest(body.current_password, row["salt"])
    ):
        raise HTTPException(400, "当前密码不正确")
    if body.new_password == body.current_password:
        raise HTTPException(400, "新密码不能与原密码相同")
    salt = secrets.token_bytes(16)
    hashed = digest(body.new_password, salt)
    with store.database(True) as db:
        changed = db.execute(
            """UPDATE account SET salt=?,digest=? WHERE name=? AND digest=?
            AND EXISTS (SELECT 1 FROM session WHERE token=? AND name=? AND expires>unixepoch())""",
            (salt, hashed, actor.name, row["digest"], actor.key, actor.name),
        )
        if not changed.rowcount:
            raise unauthorized()
        db.execute("DELETE FROM session WHERE name=?", (actor.name,))
    response.delete_cookie(COOKIE, path="/api")
    return {"status": "logged_out"}
