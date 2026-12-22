// 响应体读取后的分类。传输层中断由 service.js 在读取阶段单独识别：
// 2xx 响应体读到一半断开仍属于可重连的传输失败；2xx 但载荷不是合法 JSON
// 则明确报错且绝不自动重连；非 2xx 始终按 HTTP 错误展示 detail。
export const INVALID_JSON_MESSAGE = '服务返回的数据格式异常，请稍后重试。响应数据无法识别。'
export const INTERRUPTED_MESSAGE = '响应传输中断，请检查网络后重试。'
export const ACCEPTED_MESSAGE = '该请求已受理，请勿重复提交。'
export const HTTP_FALLBACK_MESSAGE = '请求失败，请检查服务及输入格式'

export function classifyBody(status, text) {
  if (status >= 200 && status < 300) {
    try {
      return { kind: 'json', data: JSON.parse(text) }
    } catch {
      return { kind: 'invalid-json', message: INVALID_JSON_MESSAGE }
    }
  }
  let data = {}
  try {
    const parsed = JSON.parse(text)
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) data = parsed
  } catch {
    // 非 JSON 的错误响应沿用通用提示，不改变状态码语义。
  }
  return { kind: 'http-error', data }
}

export function invalidJsonError(status, cause) {
  const error = new Error(INVALID_JSON_MESSAGE)
  error.status = status
  error.code = 'invalid_response'
  error.reconnect = false
  if (cause !== undefined) error.cause = cause
  return error
}

export function bodyReadError(status, cause) {
  if (status >= 200 && status < 300) {
    const error = new Error(INTERRUPTED_MESSAGE)
    error.reconnect = true
    error.cause = cause
    return error
  }
  const error = new Error(status === 409 ? ACCEPTED_MESSAGE : HTTP_FALLBACK_MESSAGE)
  error.status = status
  error.reconnect = false
  error.cause = cause
  return error
}
