"""ASGI request policies that leave response bodies and SSE streams untouched."""

from uuid import uuid4

from fastapi import HTTPException
from starlette.datastructures import Headers, MutableHeaders
from starlette.responses import JSONResponse
from starlette.types import ASGIApp, Message, Receive, Scope, Send

from .. import attachments, gateway

MULTIPART_OVERHEAD = 2 * 1024 * 1024
PRIVATE = (
    "/api/auth",
    "/api/history",
    "/api/qa",
    "/api/attachments",
    "/api/admin",
    "/api/revisions",
    "/api/sources",
)


class RequestPolicy:
    def __init__(self, app: ASGIApp):
        self.app = app
        self._reset_limits()

    def _reset_limits(self):
        self.guests = gateway.Window(gateway.setting("GUEST_PER_MINUTE", 60))
        self.accounts = {
            "/api/auth/login": gateway.Window(gateway.setting("LOGIN_PER_MINUTE", 20)),
            "/api/auth/register": gateway.Window(
                gateway.setting("REGISTER_PER_MINUTE", 8)
            ),
        }

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] == "lifespan":
            self._reset_limits()
        if scope["type"] != "http":
            return await self.app(scope, receive, send)

        path = scope["path"].removeprefix(scope.get("root_path", ""))
        ip = (scope.get("client") or ("unknown",))[0]
        if scope["method"] == "POST" and path in self.accounts:
            delay = self.accounts[path].take(ip)
            if delay:
                return await JSONResponse(
                    {"detail": "请求过于频繁，请稍后重试。"},
                    429,
                    headers={"Retry-After": str(delay), "Cache-Control": "no-store"},
                )(scope, receive, send)
        token = gateway.budget.set(
            gateway.RequestBudget(
                ip, self.guests, request_id=uuid4().hex
            )
        )
        try:
            return await self._handle(scope, receive, send, path)
        finally:
            gateway.budget.reset(token)

    async def _handle(self, scope, receive, send, path):
        if not path.startswith(PRIVATE):
            return await self.app(scope, receive, send)

        async def private_send(message: Message) -> None:
            if message["type"] == "http.response.start":
                MutableHeaders(scope=message)["Cache-Control"] = "no-store"
            await send(message)

        if scope["method"] != "POST" or path != "/api/attachments":
            return await self.app(scope, receive, private_send)

        limit = attachments.MAX_BYTES + MULTIPART_OVERHEAD
        length = Headers(scope=scope).get("content-length")
        if length is not None:
            if not length.isascii() or not length.isdigit():
                return await JSONResponse(
                    {"detail": "请求长度无效，请重新提交上传。"},
                    400,
                    headers={
                        "X-HeartQA-Retryable": "false",
                        "X-HeartQA-Error-Code": "invalid_content_length",
                    },
                )(scope, receive, private_send)
            digits = length.lstrip("0") or "0"
            if len(digits) > len(str(limit)) or int(digits) > limit:
                return await JSONResponse(
                    {"detail": attachments.too_large_message()},
                    413,
                    headers={
                        "X-HeartQA-Retryable": "false",
                        "X-HeartQA-Error-Code": "file_too_large",
                    },
                )(scope, receive, private_send)

        # The multipart parser only sees bytes inside the budget. Raising here
        # lets the parser close its spooled files, including during chunked uploads.
        used = 0

        async def bounded_receive() -> Message:
            nonlocal used
            message = await receive()
            if message["type"] == "http.request":
                used += len(message.get("body", b""))
                if used > limit:
                    raise HTTPException(
                        413,
                        attachments.too_large_message(),
                        headers={
                            "X-HeartQA-Retryable": "false",
                            "X-HeartQA-Error-Code": "file_too_large",
                        },
                    )
            return message

        await self.app(scope, bounded_receive, private_send)
