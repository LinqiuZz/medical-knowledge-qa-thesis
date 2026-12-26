import asyncio
from threading import Event
from typing import Annotated

from fastapi import APIRouter, File, Request, UploadFile
from fastapi.responses import FileResponse

from .. import attachments, auth

router = APIRouter()


@router.post("/api/attachments", tags=["问答"])
async def add_attachment(
    request: Request,
    actor: auth.OptionalActor,
    file: Annotated[UploadFile, File()],
    semantic: bool | None = None,
    consent_embedding: bool = False,
):
    """上传图片或文档作为本次问答的检索参考；受单文件、解析、频率与存储配额约束。"""
    client_key = request.client.host if request.client else "unknown"
    cancel = Event()

    async def watch_disconnect():
        # FastAPI has already parsed the multipart body at this point.
        while (await request.receive())["type"] != "http.disconnect":
            pass
        cancel.set()

    watcher = asyncio.create_task(watch_disconnect())
    try:
        return await attachments.save(
            file, actor.name if actor else None, consent_embedding and semantic is not False,
            client_key=client_key, cancel=cancel,
        )
    finally:
        watcher.cancel()
        await asyncio.gather(watcher, return_exceptions=True)


@router.get("/api/attachments/limits", tags=["问答"])
def attachment_limits(actor: auth.OptionalActor):
    """返回当前生效的附件格式、体积、解析、频率与存储配额上限。"""
    return attachments.limits(authenticated=bool(actor))


@router.post("/api/attachments/{aid}/revoke", tags=["问答"])
def revoke_attachment(aid: str, actor: auth.OptionalActor):
    """撤销指定附件的外部处理授权并清除已缓存的云端向量。"""
    attachments.check_owner(aid, actor.name if actor else None)
    return attachments.revoke(aid)


@router.get("/api/attachments/{aid}/file", tags=["问答"])
def attachment_file(aid: str, actor: auth.OptionalActor):
    attachments.check_owner(aid, actor.name if actor else None)
    meta, path = attachments.file(aid)
    inline = meta["kind"] == "image" or meta.get("format") in {"pdf", "text"}
    return FileResponse(
        path,
        media_type=meta["content_type"],
        filename=meta["name"],
        content_disposition_type="inline" if inline else "attachment",
        headers={
            "Cache-Control": "no-store",
            "X-Content-Type-Options": "nosniff",
            "Content-Security-Policy": "default-src 'none'; sandbox",
        },
    )


@router.get("/api/attachments/{aid}", tags=["问答"])
def attachment_meta(aid: str, actor: auth.OptionalActor):
    attachments.check_owner(aid, actor.name if actor else None)
    return attachments.get(aid)


@router.delete("/api/attachments/{aid}", tags=["问答"])
def remove_attachment(aid: str, actor: auth.OptionalActor):
    attachments.delete(aid, owner=actor.name if actor else None, idempotent=True)
    return {"ok": True}
