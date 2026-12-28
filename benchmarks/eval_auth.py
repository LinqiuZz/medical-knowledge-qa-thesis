"""Administrator identity for benchmark scripts.

The QA API excludes a trace from online statistics only when the caller is an
admin (``app/api/questions.py::_trace_metadata``). Anonymous and regular-user
requests carrying ``X-HeartQA-Benchmark`` are recorded as online traffic, so
every script that emits that marker signs in as a local administrator first.

Credentials come from the environment only:

    HEARTQA_EVAL_ADMIN_USER      local admin account name
    HEARTQA_EVAL_ADMIN_PASSWORD  its password (12-256 characters)

Nothing here writes the password or bearer token to files, stdout, argv or
reports. Each client signs in once; the bearer header is cached per client.
"""

from __future__ import annotations

import os
import threading
from weakref import WeakKeyDictionary

USER_ENV = "HEARTQA_EVAL_ADMIN_USER"
PASSWORD_ENV = "HEARTQA_EVAL_ADMIN_PASSWORD"
MARKER_HEADER = "X-HeartQA-Benchmark"
LOGIN_PATH = "/api/auth/login"


class EvalAuthError(RuntimeError):
    """The benchmark admin account is missing, rejected, or not an admin."""


def _missing() -> str:
    return (
        f"内置评测脚本需要管理员身份。请先设置环境变量 {USER_ENV} 和 {PASSWORD_ENV}，"
        "并在目标库中用 manage.py 创建或重置同名管理员（临时库脚本会自动创建）。"
        "访客或普通用户的评测标记会被忽略并计入 online 流量。"
    )


def credentials() -> tuple[str, str]:
    """Return the configured admin name and password without logging either."""
    user = os.getenv(USER_ENV, "").strip()
    password = os.getenv(PASSWORD_ENV, "")
    if not user or not password:
        raise EvalAuthError(_missing())
    return user, password


_lock = threading.RLock()
_tokens: WeakKeyDictionary[object, str] = WeakKeyDictionary()


def _cached(client):
    try:
        return _tokens.get(client)
    except TypeError:  # Non-weak-referenceable test doubles still work.
        return None


def _remember(client, token: str) -> None:
    try:
        _tokens[client] = token
    except TypeError:
        pass


def login(client) -> dict[str, str]:
    """Sign in once per client as the configured admin; return bearer headers."""
    with _lock:
        token = _cached(client)
        if token is not None:
            return {"Authorization": "Bearer " + token}
        user, password = credentials()
        response = client.post(
            LOGIN_PATH, json={"username": user, "password": password}
        )
        status = getattr(response, "status_code", None)
        if status != 200:
            raise EvalAuthError(
                f"管理员评测登录失败（HTTP {status}）。请确认 {USER_ENV} / {PASSWORD_ENV} "
                "对应目标服务中的管理员账号，且密码正确、账号未被限流。"
            )
        body = response.json()
        account = body.get("account") or {}
        if account.get("role") != "admin":
            raise EvalAuthError(
                f"{USER_ENV} 登录后的角色是 {account.get('role') or 'unknown'}，不是 admin；"
                "普通用户携带评测标头只能记为 online 流量。"
            )
        token = body.get("access_token")
        if not isinstance(token, str) or not token:
            raise EvalAuthError("管理员登录响应缺少访问令牌。")
        _remember(client, token)
        return {"Authorization": "Bearer " + token}


def marker(client, benchmark: str) -> dict[str, str]:
    """Headers for one benchmark-marked request after admin sign-in."""
    return {**login(client), MARKER_HEADER: benchmark}


def require_admin(client) -> dict[str, str]:
    """CLI entry helper: sign in or exit non-zero with an actionable message."""
    try:
        return login(client)
    except EvalAuthError as exc:
        raise SystemExit(f"错误：{exc}") from None


def provision_disposable_admin() -> str:
    """Create/reset the configured admin in the current *disposable* database.

    Only for scripts that create their own temporary database (followup, scale).
    Never call this against a shared or production database.
    """
    from app import auth

    user, password = credentials()
    try:
        auth.set_admin(user, password)
    except ValueError as exc:
        raise EvalAuthError(f"无法在临时库创建评测管理员：{exc}") from None
    return user


def ensure_disposable_admin(client) -> dict[str, str]:
    """Provision a temp-DB admin and sign in; exit cleanly for CLI scripts."""
    try:
        provision_disposable_admin()
        return login(client)
    except EvalAuthError as exc:
        raise SystemExit(f"错误：{exc}") from None
