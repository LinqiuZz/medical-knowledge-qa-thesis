from fastapi.exception_handlers import request_validation_exception_handler
from fastapi.responses import JSONResponse


async def graph_error(request, exc):
    return JSONResponse(status_code=503, content={"detail": str(exc)})


async def invalid_payload(request, exc):
    if request.url.path.startswith("/api/auth/"):
        return JSONResponse(
            status_code=422,
            content={
                "detail": "账号资料格式不正确。注册用户名限 2 至 32 个中英文、数字、下划线或短横线，新密码须为 12 至 256 个字符。"
            },
        )
    if request.url.path != "/api/ecg/analyze":
        return await request_validation_exception_handler(request, exc)
    # The default validation error may echo all samples or a non-JSON float.
    issue = exc.errors()[0]
    path = issue["loc"][1:]
    field = path[0] if path else None
    message = {
        "leads": "请按示例顺序提供十二个导联名称。",
        "sampling_hz": "采样率须为 100 Hz。",
        "unit": "波形单位须为 mV。",
        "values": "须按十二导联提供波形，每个导联恰好 1000 个有限数值。",
    }.get(field, "请核对 JSON 字段及十二导联的顺序，格式请参考导出示例。")
    if field == "values" and len(path) == 3:
        message = f"第 {path[1] + 1} 导联的第 {path[2] + 1} 个采样点必须是有效数字。"
    return JSONResponse(status_code=422, content={"detail": message})
