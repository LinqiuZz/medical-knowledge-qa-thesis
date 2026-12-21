import { shallowRef, ref as state, computed } from 'vue'
import { withKey, withReconnect } from './idempotency.js'
import { bodyReadError, classifyBody, invalidJsonError } from './response.js'
export const health = shallowRef({}),
  catalog = shallowRef([]),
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
  marker = 'guest'
export const account = shallowRef(null)
export const repeatQuestion = state('')
export const resumeTurn = shallowRef(null)
const sessionEvents = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel('heartqa-login')
sessionEvents?.addEventListener('message', () => {
  if (account.value) location.reload()
})
window.addEventListener('pageshow', (event) => {
  if (event.persisted) location.reload()
})
export function authorize(data, broadcast = true) {
  if (broadcast) sessionEvents?.postMessage('changed')
  marker = data?.marker || 'guest'
  account.value = data?.account || null
  repeatQuestion.value = ''
  resumeTurn.value = null
}
export async function restore() {
  try {
    authorize(await api('/api/auth/me'), false)
  } catch (e) {
    if (e.status !== 401) throw e
    authorize(null, false)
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
export async function api(path, body, method, stream, key) {
  const opt = { headers: {}, cache: 'no-store' }
  const sent = marker
  opt.headers['X-HeartQA'] = path === '/api/auth/me' && !body ? 'restore' : sent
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
  if (stream) opt.signal = stream.signal
  withKey(opt.headers, key)
  // 自动重连只对带键的提问生效，并且每次重试都复用同一个键。
  return withReconnect(() => request(path, opt, sent, stream), { key })
}

async function request(path, opt, sent, stream) {
  const r = await fetch(path, opt)
  if (r.status === 401 && sent !== 'guest' && sent === marker) {
    authorize(null)
    location.replace('/#login')
  }
  if (stream && r.ok) {
    const reader = r.body.pipeThrough(new TextDecoderStream()).getReader()
    let buffer = ''
    let received = false
    try {
      for (;;) {
        const { value, done } = await reader.read()
        if (done) {
          const error = Error('流式回答中断，请重新提问。')
          // 还没收到任何事件时可以安全重连；已经吐过内容则不重放。
          error.reconnect = !received
          throw error
        }
        buffer += value
        let split
        while ((split = buffer.indexOf('\n\n')) >= 0) {
          const frame = buffer.slice(0, split)
          buffer = buffer.slice(split + 2)
          if (!frame.startsWith('data: ')) continue
          const event = JSON.parse(frame.slice(6))
          received = true
          if (event.type === 'result') return event.data
          if (event.type === 'error') throw Error(event.detail)
          stream.receive(event)
        }
      }
    } catch (error) {
      // 任何 SSE 事件已到达后，重放会重复展示内容，因此绝不自动重连。
      if (received && error && typeof error === 'object') error.reconnect = false
      throw error
    } finally {
      await reader.cancel().catch(() => {})
    }
  }
  let text
  try {
    text = await r.text()
  } catch (cause) {
    // 用户主动停止仍按 AbortError 处理；其余读取响应体失败属于传输中断，交给 withReconnect 同键重试。
    if (cause && cause.name === 'AbortError') throw cause
    throw bodyReadError(r.status, cause)
  }
  const body = classifyBody(r.status, text)
  if (body.kind === 'invalid-json') throw invalidJsonError(r.status)
  const data = body.data
  if (!r.ok) {
    const issue = data.detail?.[0]
    const fields = {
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
    const field = issue?.loc
      ?.slice(1)
      .filter((x) => x !== 'article')
      .map((x) => (typeof x === 'number' ? String(x + 1) : fields[x] || x))
      .join(' · ')
    const reason =
      issue?.type === 'value_error'
        ? issue.msg.replace('Value error, ', '')
        : field
          ? '请检查' + field + '的格式或必填内容'
          : issue?.msg
    const error = Error(
      typeof data.detail === 'string' ? data.detail : reason || '请求失败，请检查服务及输入格式',
    )
    error.status = r.status
    error.reconnect = false
    throw error
  }
  return data
}
export async function download(path, filename) {
  const sent = marker
  const response = await fetch(path, {
    headers: { 'X-HeartQA': sent },
    cache: 'no-store',
  })
  if (response.status === 401 && sent !== 'guest' && sent === marker) {
    authorize(null)
    location.replace('/#login')
  }
  if (!response.ok) {
    const data = await response.json().catch(() => ({}))
    throw Error(data.detail || '导出失败，请稍后重试')
  }
  const url = URL.createObjectURL(await response.blob())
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
export async function refresh() {
  const current = ++ticket
  const [snapshot, entries] = await Promise.all([api('/health'), api('/api/wiki')])
  if (current === ticket) {
    health.value = snapshot
    catalog.value = entries
  }
}
