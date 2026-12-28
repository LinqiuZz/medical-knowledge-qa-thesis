import hashlib
import hmac
import os
import secrets
import smtplib
import ssl
import time
from dataclasses import dataclass
from email.message import EmailMessage
from threading import Lock
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from . import gateway, store
from .models import (
    ChangePassword,
    EmailCodeRequest,
    Login,
    Profile,
    Register,
    ResetPassword,
)

router = APIRouter(prefix="/api/auth", tags=["账号"])
bearer = HTTPBearer(auto_error=False)
COOKIE = "heartqa_session"
TTL = 8 * 3600
EMAIL_CODE_TTL = 600
EMAIL_CODE_COOLDOWN = 60
EMAIL_CODE_MAX_ATTEMPTS = 5
EMAIL_LOCAL_PREVIEW_ENV = "HEARTQA_EMAIL_LOCAL_PREVIEW"
EMAIL_CODE_IP_WINDOW = 600
EMAIL_CODE_IP_LIMIT = 30
EMAIL_CODE_IP_MAX_BUCKETS = 4096
_ip_hits: dict[str, list[float]] = {}
_ip_lock = Lock()


def _throttle_email_code(request: Request) -> None:
    """Cap verification-mail requests per client address.

    The per-email cooldown alone lets one caller rotate addresses and use
    the endpoint as a mail relay; bound the whole endpoint by client too.
    The window is in-process, so each worker counts its own traffic.
    """
    host = (request.client.host if request.client else "") or "unknown"
    now = time.monotonic()
    with _ip_lock:
        # Dict insertion order is last-hit order: an admitted request moves
        # its key to the end, so stale buckets can be dropped from the front
        # without scanning every bucket on each new address.
        while _ip_hits:
            oldest = next(iter(_ip_hits))
            stamps = _ip_hits[oldest]
            if stamps and now - stamps[-1] < EMAIL_CODE_IP_WINDOW:
                break
            _ip_hits.pop(oldest, None)
        entry = _ip_hits.get(host)
        hits = [
            stamp
            for stamp in (entry or ())
            if now - stamp < EMAIL_CODE_IP_WINDOW
        ]
        if len(hits) >= EMAIL_CODE_IP_LIMIT:
            wait = int(EMAIL_CODE_IP_WINDOW - (now - hits[0])) + 1
            _ip_hits[host] = hits
            raise HTTPException(429, f"发送过于频繁，请 {wait} 秒后再试")
        if entry is None and len(_ip_hits) >= EMAIL_CODE_IP_MAX_BUCKETS:
            # Mirror gateway.Window: keep memory bounded by refusing a new
            # bucket while every slot is still active.
            raise HTTPException(429, "发送过于频繁，请稍后再试")
        if entry is not None:
            del _ip_hits[host]
        hits.append(now)
        _ip_hits[host] = hits


def _local_email_preview_enabled() -> bool:
    """Explicit opt-in for returning verification codes in local dev/testing only."""
    return (os.getenv(EMAIL_LOCAL_PREVIEW_ENV) or "").strip() == "1"


def email_code_hash(email: str, purpose: str, code: str) -> str:
    payload = f"{email.strip().lower()}:{purpose}:{code.strip()}".encode("utf-8")
    return hashlib.sha256(payload).hexdigest()


def send_email_code(email: str, purpose: str, code: str) -> str:
    """Send verification code via SMTP, or local preview only when explicitly opted in."""
    host = (os.getenv("SMTP_HOST") or "").strip()
    if not host:
        if _local_email_preview_enabled():
            return "local"
        raise HTTPException(
            503, "当前环境未配置邮件服务（SMTP_HOST），暂不支持邮箱验证码"
        )
    try:
        port = int((os.getenv("SMTP_PORT") or "465").strip())
    except ValueError as exc:
        raise HTTPException(502, "邮件服务配置无效，请联系管理员检查 SMTP 设置") from exc
    user = (os.getenv("SMTP_USER") or "").strip()
    password = os.getenv("SMTP_PASSWORD") or ""
    sender = (os.getenv("SMTP_FROM") or user or f"noreply@{host}").strip()
    action = "注册心知账号" if purpose == "register" else "重置心知账号密码"
    msg = EmailMessage()
    msg["Subject"] = f"【心知 HeartQA】{action}验证码：{code}"
    msg["From"] = sender
    msg["To"] = email
    msg.set_content(
        f"您好，您正在{action}。\n\n6 位邮箱验证码为：{code}\n验证码 10 分钟内有效，请勿向他人泄露。如非本人操作请忽略本邮件。"
    )
    # smtplib falls back to an unverified context when none is supplied, which
    # would expose SMTP_PASSWORD and the code to a man-in-the-middle.
    context = ssl.create_default_context()
    try:
        if port == 465:
            with smtplib.SMTP_SSL(host, port, timeout=10, context=context) as smtp:
                if user:
                    smtp.login(user, password)
                smtp.send_message(msg)
        else:
            with smtplib.SMTP(host, port, timeout=10) as smtp:
                smtp.ehlo()
                smtp.starttls(context=context)
                smtp.ehlo()
                if user:
                    smtp.login(user, password)
                smtp.send_message(msg)
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(502, "邮件发送失败，请稍后重试或联系管理员检查 SMTP 配置") from exc
    return "smtp"


def consume_email_code(db, email: str, purpose: str, code: str) -> None:
    norm = email.strip().lower()
    row = db.execute(
        "SELECT code_hash, expires_at, used, attempts FROM email_code WHERE email=? AND purpose=?",
        (norm, purpose),
    ).fetchone()
    now = int(time.time())
    expected = email_code_hash(norm, purpose, code)
    if (
        not row
        or row["used"]
        or row["expires_at"] < now
        or row["attempts"] >= EMAIL_CODE_MAX_ATTEMPTS
    ):
        raise HTTPException(400, "邮箱验证码无效或已过期，请重新获取")
    if not hmac.compare_digest(row["code_hash"], expected):
        next_attempts = row["attempts"] + 1
        exhausted = 1 if next_attempts >= EMAIL_CODE_MAX_ATTEMPTS else 0
        db.execute(
            "UPDATE email_code SET attempts=?, used=? WHERE email=? AND purpose=?",
            (next_attempts, exhausted, norm, purpose),
        )
        # Persist failed attempt counts before raising so brute-force guesses cannot roll back.
        db.commit()
        raise HTTPException(400, "邮箱验证码无效或已过期，请重新获取")
    db.execute(
        "UPDATE email_code SET used=1, attempts=attempts+1 WHERE email=? AND purpose=?",
        (norm, purpose),
    )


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
        "SELECT name AS username,role,coalesce(nullif(nickname,''),name) AS nickname,email,created_at FROM account WHERE name=?",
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


@router.post("/email-code")
def request_email_code(body: EmailCodeRequest, request: Request):
    host = (os.getenv("SMTP_HOST") or "").strip()
    local_preview = _local_email_preview_enabled()
    if not host and not local_preview:
        raise HTTPException(
            503, "当前环境未配置邮件服务（SMTP_HOST），暂不支持邮箱验证码"
        )
    _throttle_email_code(request)
    norm = body.email.strip().lower()
    now = int(time.time())
    code = f"{secrets.randbelow(1000000):06d}"
    digest = email_code_hash(norm, body.purpose, code)
    # Short write transaction: validate, claim the cooldown and persist the
    # code hash before any SMTP I/O. The single SQLite writer lock is never
    # held across the network call, and a concurrent request cannot send twice.
    with store.database(True) as db:
        if body.purpose == "register":
            if db.execute(
                "SELECT 1 FROM account WHERE lower(email)=?", (norm,)
            ).fetchone():
                raise HTTPException(409, "该邮箱已注册，请直接登录或找回密码")
        existing = db.execute(
            "SELECT code_hash,expires_at,sent_at,used,attempts FROM email_code"
            " WHERE email=? AND purpose=?",
            (norm, body.purpose),
        ).fetchone()
        if existing and now - existing["sent_at"] < EMAIL_CODE_COOLDOWN:
            wait = EMAIL_CODE_COOLDOWN - (now - existing["sent_at"])
            raise HTTPException(429, f"发送过于频繁，请 {wait} 秒后再试")
        previous = dict(existing) if existing is not None else None
        account_exists = True
        if body.purpose == "reset":
            account_exists = bool(
                db.execute(
                    "SELECT 1 FROM account WHERE lower(email)=?", (norm,)
                ).fetchone()
            )
        # Unknown reset targets record a cooldown without revealing existence.
        db.execute(
            """INSERT INTO email_code(email,purpose,code_hash,expires_at,sent_at,used,attempts)
            VALUES(?,?,?,?,?,?,0)
            ON CONFLICT(email,purpose) DO UPDATE SET
              code_hash=excluded.code_hash,
              expires_at=excluded.expires_at,
              sent_at=excluded.sent_at,
              used=excluded.used,
              attempts=0""",
            (
                norm,
                body.purpose,
                digest,
                now + EMAIL_CODE_TTL,
                now,
                0 if account_exists else 1,
            ),
        )
    delivery = "smtp" if host else "local"
    if account_exists:
        try:
            delivery = send_email_code(norm, body.purpose, code)
        except HTTPException:
            # The code never left the server: release the claim so the user
            # can retry as soon as the mail service is fixed. A resend that
            # replaced an earlier row must restore it rather than drop the
            # previously delivered code; only touch the row our own request
            # wrote so a concurrent change is not clobbered.
            with store.database(True) as db:
                if previous is None:
                    db.execute(
                        "DELETE FROM email_code WHERE email=? AND purpose=?"
                        " AND code_hash=? AND sent_at=? AND used=0 AND attempts=0",
                        (norm, body.purpose, digest, now),
                    )
                else:
                    db.execute(
                        "UPDATE email_code SET code_hash=?,expires_at=?,sent_at=?,"
                        " used=?,attempts=? WHERE email=? AND purpose=?"
                        " AND code_hash=? AND sent_at=? AND used=0 AND attempts=0",
                        (
                            previous["code_hash"],
                            previous["expires_at"],
                            previous["sent_at"],
                            previous["used"],
                            previous["attempts"],
                            norm,
                            body.purpose,
                            digest,
                            now,
                        ),
                    )
            raise
    result = {
        "sent": True,
        "delivery": delivery,
        "cooldown_seconds": EMAIL_CODE_COOLDOWN,
        "expires_in": EMAIL_CODE_TTL,
        "message": (
            f"若 {norm} 已注册，验证码已发送"
            if body.purpose == "reset"
            else f"验证码已发送至 {norm}"
        ),
    }
    if delivery == "local" and local_preview and account_exists:
        result["preview_code"] = code
    return result


@router.post("/register", status_code=201)
def register(body: Register, request: Request, response: Response, web: bool = False):
    salt = secrets.token_bytes(16)
    hashed = digest(body.password, salt)
    email = body.email.strip().lower() if body.email else ""
    if email and not body.email_code:
        raise HTTPException(400, "使用邮箱注册时请填写 6 位邮箱验证码")
    with store.database(True) as db:
        if db.execute(
            "SELECT 1 FROM account WHERE name=? COLLATE NOCASE", (body.username,)
        ).fetchone():
            raise HTTPException(409, "该用户名已被使用")
        if email:
            if db.execute(
                "SELECT 1 FROM account WHERE lower(email)=?", (email,)
            ).fetchone():
                raise HTTPException(409, "该邮箱已被注册")
            consume_email_code(db, email, "register", body.email_code)
        db.execute(
            "INSERT INTO account(name,salt,digest,role,email,created_at) VALUES (?,?,?,'user',?,unixepoch())",
            (body.username, salt, hashed, email),
        )
        return issue(db, body.username, request, response, web)


@router.post("/reset-password")
def reset_password(body: ResetPassword):
    norm = body.email.strip().lower()
    salt = secrets.token_bytes(16)
    hashed = digest(body.new_password, salt)
    with store.database(True) as db:
        consume_email_code(db, norm, "reset", body.email_code)
        row = db.execute(
            "SELECT name FROM account WHERE lower(email)=?", (norm,)
        ).fetchone()
        if not row:
            raise HTTPException(400, "邮箱验证码无效或已过期，请重新获取")
        db.execute(
            "UPDATE account SET salt=?,digest=? WHERE name=?",
            (salt, hashed, row["name"]),
        )
        db.execute("DELETE FROM session WHERE name=?", (row["name"],))
        store.log(db, row["name"], "reset_password", row["name"])
    return {"ok": True}


@router.post("/login")
def login(body: Login, request: Request, response: Response, web: bool = False):
    with store.database() as db:
        matches = db.execute(
            "SELECT name,salt,digest FROM account WHERE name=? COLLATE NOCASE OR (email<>'' AND lower(email)=lower(?))",
            (body.username, body.username),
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
