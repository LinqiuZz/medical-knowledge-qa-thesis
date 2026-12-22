import { shallowRef, ref as state, computed } from 'vue'
import { parseRetryAfter, readSse, isAbortError, isBodyReadError } from './request.js'
import { withKey, withReconnect } from './idempotency.js'
import { classifyBody, invalidJsonError } from './response.js'
export const health = shallowRef({}),
  catalog = shallowRef([]),
  catalogLoading = state(false),
  catalogLoaded = state(false),
  catalogError = state(''),
  message = state('')
export const terms = computed(() => new Map(catalog.value.map((x) => [x.id, x])))
export const name = (id) => terms.value.get(id)?.name || id
export const notice = (s) => {
  clearTimeout(timer)
  message.value = s
  timer = setTimeout(() => (message.value = ''), 4700)
}
export const fail = (e) => notice(e.message || String(e))
let timer,
  marker = 'guest',
  restoreSeq = 0
export const account = shallowRef(null)
export const repeatQuestion = state('')
export const resumeTurn = shallowRef(null)
const sessionEvents = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel('heartqa-login')
sessionEvents?.addEventListener('message', () => {
  // Another tab changed the session cookie. Reload even when this tab's initial
  // restore has not settled yet (account is still null), so cross-tab login or
  // logout is not missed.
  location.reload()
})
window.addEventListener('pageshow', (event) => {
  if (event.persisted) location.reload()
})
function applySession(data) {
  marker = data?.marker || 'guest'
  account.value = data?.account || null
  repeatQuestion.value = ''
  resumeTurn.value = null
}
export function authorize(data, broadcast = true) {
  restoreSeq++
  if (broadcast) sessionEvents?.postMessage('changed')
  applySession(data)
}
export async function restore() {
  const seq = ++restoreSeq,
    started = marker
  try {
    const data = await api('/api/auth/me')
    if (seq === restoreSeq && marker === started) applySession(data)
  } catch (e) {
    if (seq !== restoreSeq || marker !== started) return
    if (e.status !== 401) throw e
    // Only a restore started from the guest bootstrap treats 401 as "no account".
    // A restore started from an active session leaves expiry handling to the
    // regular per-request guard instead of clearing the session here.
    if (started === 'guest') applySession(null)
  }
}
export async function signOut() {
  await api('/api/auth/logout', {})
  authorize(null)
  location.replace('/#login')
}
export const $ = (s) => document.querySelector(s)
export const esc = (x) =>
  String(x ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  )
export const labels = {
  answered: '有据可查',
  partial: '部分可答',
  insufficient: '证据不足',
  clinical: '诊疗咨询',
  urgent: '紧急求助',
  clarify: '需要补充',
  approved: '已通过',
  pending: '待审核',
  rejected: '已退回',
  published: '已发布',
  withdrawn: '已下架',
  draft: '草稿',
  superseded: '历史版本',
}
export const tag = (s, k = '') => `<span class="tag ${k}">${esc(labels[s] || s)}</span>`
const fieldLabels = {
  entities: '实体',
  passages: '段落',
  source: '来源编号',
  title: '标题',
  publisher: '发布机构',
  url: '原文链接',
  id: '编号',
  name: '名称',
  kind: '类别',
  terms: '检索词',
  aliases: '别名',
  section: '章节或页码',
  excerpt: '原文摘录',
  summary: '中文摘要',
  relations: '关系',
  subject: '起点编号',
  predicate: '关系名称',
  object: '终点编号',
  note: '审核意见',
  file: '附件',
  attachments: '附件',
}
function guardSession(status, sent = marker) {
  if (status === 401 && sent !== 'guest' && sent === marker) {
    authorize(null)
    location.replace('/#login')
  }
}
/** Normalize FastAPI validation details and 429 wait hints into one Error shape. */
export function requestError(status, detail, sent = marker, retryAfter, guard = true) {
  if (guard) guardSession(status, sent)
  const issue = Array.isArray(detail) ? detail[0] : null
  const field = issue?.loc
    ?.slice(1)
    .filter((x) => x !== 'article')
    .map((x) => (typeof x === 'number' ? String(x + 1) : fieldLabels[x] || x))
    .join(' · ')
  const reason =
    issue?.type === 'value_error'
      ? issue.msg.replace('Value error, ', '')
      : field
        ? '请检查' + field + '的格式或必填内容'
        : issue?.msg
  const error = Error(
    (typeof detail === 'string' ? detail : detail?.message || reason) ||
      '请求失败，请检查服务及输入格式',
  )
  error.status = status
  error.reconnect = false
  if (Array.isArray(detail?.entities)) error.entities = detail.entities
  const ms = parseRetryAfter(retryAfter)
  if (ms != null) {
    error.retryAfterMs = ms
    if (status === 429) {
      const seconds = Math.max(1, Math.ceil(ms / 1000))
      error.message = `${error.message}（约 ${seconds} 秒后重试）`
    }
  }
  return error
}
function networkError(cause, reconnect = true) {
  const error = Error('无法连接本地服务，请检查网络或稍后重试。')
  error.status = 0
  error.network = true
  error.cause = cause
  error.reconnect = reconnect
  return error
}

// 已收到 SSE 帧后，回调或解析异常不再是可重放的运输错误；
// 即使异常名是 TypeError 或自带 reconnect=true，也保留原错误并禁止同键重试。
function nonReconnectable(error) {
  if (!error || typeof error !== 'object' || isAbortError(error)) return error
  if (error.reconnect === false) return error
  try {
    error.reconnect = false
    return error
  } catch {
    const wrapped = Error(error.message || String(error))
    wrapped.name = error.name || 'Error'
    wrapped.cause = error
    wrapped.reconnect = false
    return wrapped
  }
}

async function readBody(response, read) {
  try {
    return await read(response)
  } catch (error) {
    if (isAbortError(error)) throw error
    throw networkError(error, response.ok === true)
  }
}

export async function api(path, body, method, options = {}, key) {
  const opts = options && typeof options === 'object' ? options : {}
  const questionKey = key ?? opts.key
  const opt = { headers: {}, cache: 'no-store' }
  const sent = marker
  const restoreRequest = path === '/api/auth/me' && body === undefined
  opt.headers['X-HeartQA'] = restoreRequest ? 'restore' : sent
  if (body !== undefined) {
    opt.method = method || 'POST'
    if (typeof FormData !== 'undefined' && body instanceof FormData) {
      opt.body = body
    } else {
      opt.headers['Content-Type'] = 'application/json'
      opt.body = JSON.stringify(body)
    }
  } else if (method) {
    opt.method = method
  }
  if (opts.signal) opt.signal = opts.signal
  withKey(opt.headers, questionKey)
  // 自动重连只对带键的提问生效，并且每次重试都复用同一个键。
  return withReconnect(() => request(path, opt, sent, opts, restoreRequest), { key: questionKey })
}

async function request(path, opt, sent, opts, restoreRequest) {
  let r
  try {
    r = await fetch(path, opt)
  } catch (error) {
    if (isAbortError(error)) throw error
    throw networkError(error)
  }
  // restore() owns the 401 outcome for /api/auth/me, including its stale-response guard.
  if (r.status === 401 && !restoreRequest) guardSession(401, sent)
  if (opts.receive && r.ok) {
    const stop = Symbol('stream-result')
    let result
    let terminal = false
    // 是否已经收到任一 SSE 帧（含 [DONE]、非对象 JSON 与只有结束事件的流）。
    // 与结果是否有效分开记录：帧一旦到达，同一幂等键就不得自动重放。
    let received = false
    try {
      await readSse(
        r.body,
        (message) => {
          received = true
          if (message.data.trim() === '[DONE]') {
            terminal = true
            throw stop
          }
          let event
          try {
            event = JSON.parse(message.data)
          } catch {
            throw Error('服务返回了无法识别的流式消息。')
          }
          if (!event || typeof event !== 'object') return
          if (event.type === 'result') {
            result = event.data
            terminal = true
            throw stop
          }
          if (event.type === 'error') {
            throw requestError(event.status || 500, event.detail, sent, event.retry_after)
          }
          if (event.type === 'done') {
            terminal = true
            throw stop
          }
          try {
            opts.receive(event)
          } catch (error) {
            throw nonReconnectable(error)
          }
        },
        { signal: opts.signal },
      )
    } catch (error) {
      if (error !== stop) {
        if (isBodyReadError(error)) {
          // 尚未收到任何 SSE 事件时可以安全重连；已经吐过内容则不重放。
          throw networkError(error.cause ?? error, !received)
        }
        if (received) throw nonReconnectable(error)
        throw error
      }
    }
    if (terminal && result !== undefined) return result
    const error = Error(
      '流式回答中断，请重新提问。回答流在结束事件前中断，本次回答未完成，请重试。',
    )
    error.code = 'stream_incomplete'
    error.reconnect = !received
    throw error
  }
  const text = await readBody(r, (response) => response.text())
  if (r.status === 204 || r.status === 205) return {}
  const responseBody = classifyBody(r.status, text)
  if (!r.ok) {
    throw requestError(
      r.status,
      responseBody.kind === 'http-error' ? responseBody.data?.detail : undefined,
      sent,
      r.headers?.get?.('Retry-After'),
      !restoreRequest,
    )
  }
  if (responseBody.kind === 'invalid-json') throw invalidJsonError(r.status)
  return responseBody.data
}

export async function download(path, filename) {
  const sent = marker
  let response
  try {
    response = await fetch(path, {
      headers: { 'X-HeartQA': sent },
      cache: 'no-store',
    })
  } catch (error) {
    if (isAbortError(error)) throw error
    throw networkError(error)
  }
  if (response.status === 401) guardSession(401, sent)
  if (!response.ok) {
    const text = await readBody(response, (r) => r.text())
    const body = classifyBody(response.status, text)
    throw requestError(
      response.status,
      (body.kind === 'http-error' ? body.data?.detail : undefined) || '导出失败，请稍后重试',
      sent,
      response.headers?.get?.('Retry-After'),
    )
  }
  const url = URL.createObjectURL(await readBody(response, (r) => r.blob()))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}
export const normalizeTerm = (s) => s.normalize('NFKC').replace(/\s+/g, '').toLowerCase()
export function sourceLabel(card) {
  return /^(?:hpo_\d{7}|zh_\w+|book_\w+)$/.test(card?.source) ? card.title : card?.publisher
}

let ticket = 0
let refreshController = null
export async function refresh() {
  const current = ++ticket
  refreshController?.abort()
  const controller = new AbortController()
  refreshController = controller
  try {
    const snapshot = await api('/health', undefined, undefined, { signal: controller.signal })
    if (current === ticket) health.value = snapshot
  } catch (error) {
    if (isAbortError(error) && current !== ticket) return
    throw error
  } finally {
    if (refreshController === controller) refreshController = null
  }
}
let catalogTicket = 0
export async function loadCatalog(force = false) {
  if (catalogLoading.value) return
  if (!force && (catalogLoaded.value || catalogError.value)) return
  const current = ++catalogTicket
  catalogLoading.value = true
  catalogError.value = ''
  try {
    const entries = await api('/api/wiki')
    if (current !== catalogTicket) return
    catalog.value = Array.isArray(entries) ? entries : []
    catalogLoaded.value = true
  } catch (e) {
    if (current !== catalogTicket) return
    catalog.value = []
    catalogLoaded.value = false
    catalogError.value = e.message || String(e)
  } finally {
    if (current === catalogTicket) catalogLoading.value = false
  }
}
export const ensureCatalog = () => loadCatalog()
export const refreshCatalog = () => loadCatalog(true)
