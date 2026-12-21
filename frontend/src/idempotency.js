// 一次逻辑提问的幂等键。
// 服务端把同一个键视为“已受理”（409），把新键视为一次新的提问：
// 网络中断后的自动重连必须复用同一个键，用户主动重新提交必须换新键。
// 只保存在当前页面的内存里：刷新或关页后重新提问属于新的逻辑提问。
// 纯函数模块，不依赖框架，便于在 Node 里直接回归。

const PATTERN = /^[A-Za-z0-9_.:-]{1,128}$/

function token() {
  const source = globalThis.crypto
  if (source?.randomUUID) return source.randomUUID()
  if (source?.getRandomValues) {
    return [...source.getRandomValues(new Uint8Array(16))]
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('')
  }
  return Date.now().toString(36) + Math.random().toString(36).slice(2)
}

let pending = null

export const validKey = (key) => typeof key === 'string' && PATTERN.test(key)

export function newKey() {
  return 'q-' + token()
}

/** 用户主动发起一次提问：换新键。 */
export function beginQuestion() {
  pending = newKey()
  return pending
}

export function pendingQuestionKey() {
  return pending
}

/** 本次逻辑提问结束（拿到权威结果或不再自动重连）：清掉待用键。 */
export function settleQuestion() {
  pending = null
}

export function withKey(headers, key) {
  if (validKey(key)) headers['Idempotency-Key'] = key
  return headers
}

/** 只有传输层中断才自动重连；用户主动停止（AbortError）永不重发。 */
export function reconnectable(error) {
  if (!error || error.name === 'AbortError') return false
  if (error.reconnect === true) return true
  if (error.reconnect === false) return false
  return error.name === 'TypeError' || error.name === 'TimeoutError'
}

/** 带键请求的有限次自动重连：每次重试都复用同一个键。 */
export async function withReconnect(send, { key, attempts = 1 } = {}) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await send(attempt)
    } catch (error) {
      if (attempt >= attempts || !validKey(key) || !reconnectable(error)) throw error
    }
  }
}
