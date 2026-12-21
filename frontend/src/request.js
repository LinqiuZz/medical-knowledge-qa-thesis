/** Shared request lifecycle and incremental SSE helpers.
 *
 * This module deliberately has no Vue or DOM dependencies: both browser
 * components and node:test can exercise the same lifecycle rules.
 */

export function abortError() {
  const error = new Error('已取消请求')
  error.name = 'AbortError'
  return error
}

export function isAbortError(error) {
  return error?.name === 'AbortError' || error?.name === 'TimeoutError'
}

/** Mark a failure while reading a response body, so request wrappers can map it to a network error. */
export function bodyReadError(cause) {
  const error = new Error('响应体读取中断', { cause })
  error.name = 'BodyReadError'
  error.code = 'body_read_error'
  return error
}

export function isBodyReadError(error) {
  return error?.code === 'body_read_error'
}

/** Wait for a delay while remaining cancellable. */
export function sleep(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(abortError())
      return
    }
    let timer
    const abort = () => {
      clearTimeout(timer)
      signal?.removeEventListener('abort', abort)
      reject(abortError())
    }
    timer = setTimeout(() => {
      signal?.removeEventListener('abort', abort)
      resolve()
    }, Math.max(0, Number(ms) || 0))
    signal?.addEventListener('abort', abort, { once: true })
  })
}

/** HTTP Retry-After uses either delta-seconds or an HTTP-date. */
export function parseRetryAfter(value, now = Date.now()) {
  if (value == null || value === '') return null
  if (typeof value === 'number') {
    return Number.isFinite(value) && value >= 0 ? Math.round(value * 1000) : null
  }
  const text = String(value).trim()
  if (/^\d+(?:\.\d+)?$/.test(text)) return Math.round(Number(text) * 1000)
  const at = Date.parse(text)
  return Number.isFinite(at) ? Math.max(0, at - now) : null
}

export function isTransient(error) {
  if (isAbortError(error)) return false
  if (error?.network) return true
  const status = Number(error?.status)
  return status === 0 || status === 408 || status === 429 || (status >= 500 && status <= 599)
}

export function retryDelay(attempt, error, { base = 400, max = 10000 } = {}) {
  if (Number.isFinite(error?.retryAfterMs)) return Math.max(0, error.retryAfterMs)
  return Math.min(max, base * 2 ** Math.max(0, attempt - 1))
}

/** Retry an already-idempotent task; mutation endpoints must not use this by default. */
export async function withRetries(task, options = {}) {
  const {
    attempts = 1,
    signal,
    base = 400,
    max = 10000,
    shouldRetry = isTransient,
    onRetry = () => {},
    wait = sleep,
  } = options
  let lastError
  for (let attempt = 1; attempt <= attempts; attempt++) {
    if (signal?.aborted) throw abortError()
    try {
      return await task(attempt)
    } catch (error) {
      lastError = error
      if (signal?.aborted || isAbortError(error)) throw abortError()
      if (attempt >= attempts || !shouldRetry(error, attempt)) throw error
      const delay = retryDelay(attempt, error, { base, max })
      onRetry({ attempt, error, delay })
      await wait(delay, signal)
    }
  }
  throw lastError
}

/** Incremental Server-Sent Events parser.
 *
 * Handles CRLF, LF and CR line endings, arbitrary chunk boundaries, comments,
 * optional space after the colon, and multi-line data fields. A trailing event
 * without the closing blank line is intentionally not dispatched.
 */
export function createSseParser(onEvent) {
  let line = ''
  let pendingCR = false
  let data = []
  let event = ''
  let id = ''
  let retry = null
  let closed = false
  let atStart = true

  function emit() {
    const payload = data.length ? { event: event || 'message', data: data.join('\n') } : null
    if (payload) {
      if (id) payload.id = id
      if (retry != null) payload.retry = retry
    }
    data = []
    event = ''
    retry = null
    if (payload) onEvent(payload)
  }

  function endLine() {
    const current = line
    line = ''
    if (!current) {
      emit()
      return
    }
    if (current.startsWith(':')) return
    const colon = current.indexOf(':')
    const field = colon < 0 ? current : current.slice(0, colon)
    let value = colon < 0 ? '' : current.slice(colon + 1)
    if (value.startsWith(' ')) value = value.slice(1)
    if (field === 'data') data.push(value)
    else if (field === 'event') event = value
    else if (field === 'id') {
      if (!value.includes('\0')) id = value
    } else if (field === 'retry' && /^\d+$/.test(value)) retry = Number(value)
  }

  return {
    push(chunk) {
      if (closed) return
      let text = String(chunk ?? '')
      if (atStart && text) {
        atStart = false
        if (text.startsWith('\ufeff')) text = text.slice(1)
      }
      for (const character of text) {
        if (pendingCR) {
          pendingCR = false
          if (character === '\n') {
            endLine()
            continue
          }
          endLine()
        }
        if (character === '\r') pendingCR = true
        else if (character === '\n') endLine()
        else line += character
      }
    },
    end() {
      if (closed) return
      if (pendingCR) {
        pendingCR = false
        endLine()
      }
      // Any remaining partial line/event at EOF is not a complete SSE event.
      line = ''
      data = []
      event = ''
      retry = null
      closed = true
    },
  }
}

/** Read a fetch body as SSE, parsing across arbitrary chunk boundaries. */
export async function readSse(body, onEvent, { signal } = {}) {
  if (!body) throw new Error('服务没有返回可读的流式内容')
  const reader = body.pipeThrough(new TextDecoderStream()).getReader()
  const parser = createSseParser(onEvent)
  let aborted = false
  const abort = () => {
    aborted = true
    reader.cancel(abortError()).catch(() => {})
  }
  if (signal) {
    if (signal.aborted) {
      await reader.cancel().catch(() => {})
      throw abortError()
    }
    signal.addEventListener('abort', abort, { once: true })
  }
  try {
    for (;;) {
      let chunk
      try {
        chunk = await reader.read()
      } catch (error) {
        if (aborted || isAbortError(error)) throw abortError()
        throw bodyReadError(error)
      }
      if (chunk.done) break
      parser.push(chunk.value)
    }
    if (aborted) throw abortError()
    parser.end()
  } catch (error) {
    if (aborted || isAbortError(error)) throw abortError()
    throw error
  } finally {
    signal?.removeEventListener('abort', abort)
    await reader.cancel().catch(() => {})
  }
}

/** Request scope: cancel in-flight work and timers on unmount or page switch. */
export function createScope() {
  let disposed = false
  const controllers = new Set()
  const timers = new Set()
  const listeners = new Set()
  const channels = new Set()

  function channel() {
    let ticket = 0
    let controller = null
    const value = {
      start() {
        if (controller) {
          controllers.delete(controller)
          controller.abort(abortError())
        }
        controller = new AbortController()
        if (disposed) controller.abort(abortError())
        else controllers.add(controller)
        const mine = ++ticket
        const signal = controller.signal
        let ended = false
        return {
          ticket: mine,
          signal,
          current: () => !disposed && !ended && mine === ticket && !signal.aborted,
          end() {
            if (ended) return
            ended = true
            if (mine === ticket) {
              controllers.delete(controller)
              controller = null
            }
          },
        }
      },
      cancel() {
        ticket++
        if (controller) {
          controllers.delete(controller)
          controller.abort(abortError())
        }
        controller = null
      },
      get pending() {
        return !!controller && !controller.signal.aborted
      },
    }
    channels.add(value)
    return value
  }

  return {
    get disposed() {
      return disposed
    },
    channel,
    listen(target, name, handler, options) {
      if (disposed || !target) return () => {}
      target.addEventListener(name, handler, options)
      const off = () => target.removeEventListener(name, handler, options)
      listeners.add(off)
      return () => {
        off()
        listeners.delete(off)
      }
    },
    timeout(handler, ms) {
      if (disposed) return null
      const timer = setTimeout(() => {
        timers.delete(timer)
        if (!disposed) handler()
      }, ms)
      timers.add(timer)
      return timer
    },
    dispose() {
      if (disposed) return
      disposed = true
      for (const timer of timers) clearTimeout(timer)
      timers.clear()
      for (const off of listeners) off()
      listeners.clear()
      for (const controller of controllers) controller.abort(abortError())
      controllers.clear()
      for (const item of channels) item.cancel()
    },
  }
}
