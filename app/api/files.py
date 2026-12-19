from typing import Annotated

from fastapi import APIRouter, File, UploadFile
from fastapi.responses import FileResponse

from .. import attachments, auth

router = APIRouter()


@router.post("/api/attachments", tags=["问答"])
async def add_attachment(
    actor: auth.OptionalActor,
    file: Annotated[UploadFile, File()],
    semantic: bool | None = None,
    consent_embedding: bool = False,
):
    """上传图片或文档作为本次问答的检索参考；默认仅本地解析，显式授权后才调用云端向量化。"""
    allow_embedding = bool(consent_embedding) and (semantic is not False)
    return await attachments.save(file, actor.name if actor else None, allow_embedding)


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
        headers={"Cache-Control": "no-store", "X-Content-Type-Options": "nosniff"},
    )


@router.get("/api/attachments/{aid}", tags=["问答"])
def attachment_meta(aid: str, actor: auth.OptionalActor):
    attachments.check_owner(aid, actor.name if actor else None)
    return attachments.get(aid)


@router.delete("/api/attachments/{aid}", tags=["问答"])
def remove_attachment(aid: str, actor: auth.OptionalActor):
    attachments.check_owner(aid, actor.name if actor else None)
    attachments.delete(aid)
    return {"ok": True}
