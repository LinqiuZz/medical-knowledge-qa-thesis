<script setup>
import { computed, ref, onMounted, onUnmounted, shallowRef, watch, nextTick } from 'vue'
import { CollapsibleRoot, CollapsibleTrigger, CollapsibleContent } from 'reka-ui'
import { useDropZone } from '@vueuse/core'
import {
  Sparkles,
  ArrowUp,
  SlidersHorizontal,
  ChevronDown,
  CheckCheck,
  Copy,
  BookOpen,
  ArrowUpRight,
  Lightbulb,
  RotateCw,
  BrainCircuit,
  Plus,
  Activity,
  Paperclip,
  X,
  FileText,
  Image as ImageIcon,
  LoaderCircle,
} from '@lucide/vue'
import {
  account,
  repeatQuestion,
  resumeTurn,
  name,
  health,
  terms,
  catalog,
  catalogError,
  loadCatalog,
  api,
  labels,
  sourceLabel,
  notice,
} from './service.js'
import { createScope, isAbortError, withRetries } from './request.js'
import { factKey } from './map.js'
import { beginQuestion, settleQuestion } from './idempotency.js'
import { comparePanel, routeNote, expansion, providerLabel } from './trace.js'
import { triggerWaterRipple } from './webgpu/engine.js'
import Wave from './Wave.vue'
import LiquidGlass from './LiquidGlass.vue'
import Tip from './Tip.vue'
const props = defineProps({ route: Object })
const scope = createScope()
const submitChannel = scope.channel()
const sampleChannel = scope.channel()
let lastAutomatic = false
const prompts = [
  'Holter 和常规心电图有什么区别？',
  'P 波反映什么？QRS 波群又反映什么？',
  '请介绍 SR 的中文含义。Holter 的价格是多少？',
  'QTc 校正的原始间期终点所在的波形反映什么？',
  '心脏磁共振是什么？脉搏血氧测定又是什么意思？',
  '心输出量和每搏输出量分别是什么？',
  '测量射血分数时用的检查，采用的成像方式是什么？',
  '右束支传到的心室，在收缩时泵入的动脉是什么？',
  '前负荷反映牵伸程度的组织，所在的器官是什么？',
]
const modes = {
  auto: 'JEV 智能选路',
  local: '本地规则',
  trained: '本地模型 · 实验',
  rag: '文档 RAG',
  sag: '图谱 SAG',
  hybrid: 'RAG + 图谱 + SAG2',
  sag2: 'SAG2 词项扩展',
  compare3: '三路对照',
  compare: '两路对照',
}
const DEFAULT_LIMITS = {
  max_bytes: 50 * 1024 * 1024,
  max_files_per_question: 5,
  max_text_read_bytes: 2 * 1024 * 1024,
  max_pdf_pages: 200,
  max_docx_xml_bytes: 16 * 1024 * 1024,
  max_image_pixels: 25_000_000,
  max_image_edge: 12_000,
  parse_timeout_seconds: 15,
  ttl_seconds: 24 * 60 * 60,
  guest_ttl_seconds: 2 * 60 * 60,
  max_user_bytes: 200 * 1024 * 1024,
  max_guest_bytes: 100 * 1024 * 1024,
  max_user_files: 40,
  max_guest_files: 20,
  upload_per_minute_user: 30,
  upload_per_minute_guest: 15,
}
const attachmentLimits = shallowRef(DEFAULT_LIMITS)
let limitsTicket = 0
const maxFiles = computed(() => Number(attachmentLimits.value?.max_files_per_question) || 5)
const maxBytes = computed(() => Number(attachmentLimits.value?.max_bytes) || 50 * 1024 * 1024)
const matchingEffectiveLimits = computed(() => {
  const cfg = attachmentLimits.value
  const role = account.value ? 'user' : 'guest'
  return cfg?.effective?.role === role ? cfg.effective : null
})
const effectiveTtlSeconds = computed(() => {
  const cfg = attachmentLimits.value || DEFAULT_LIMITS
  if (matchingEffectiveLimits.value?.ttl_seconds)
    return Number(matchingEffectiveLimits.value.ttl_seconds)
  return account.value ? Number(cfg.ttl_seconds) || 86400 : Number(cfg.guest_ttl_seconds) || 7200
})
const effectiveAccountFiles = computed(() => {
  const cfg = attachmentLimits.value || DEFAULT_LIMITS
  if (matchingEffectiveLimits.value?.max_account_files)
    return Number(matchingEffectiveLimits.value.max_account_files)
  return account.value ? Number(cfg.max_user_files) || 40 : Number(cfg.max_guest_files) || 20
})
const effectiveAccountBytes = computed(() => {
  const cfg = attachmentLimits.value || DEFAULT_LIMITS
  if (matchingEffectiveLimits.value?.max_account_bytes)
    return Number(matchingEffectiveLimits.value.max_account_bytes)
  return account.value
    ? Number(cfg.max_user_bytes) || 200 * 1024 * 1024
    : Number(cfg.max_guest_bytes) || 100 * 1024 * 1024
})
const effectiveUploadRate = computed(() => {
  const cfg = attachmentLimits.value || DEFAULT_LIMITS
  if (matchingEffectiveLimits.value?.upload_per_minute)
    return Number(matchingEffectiveLimits.value.upload_per_minute)
  return account.value
    ? Number(cfg.upload_per_minute_user) || 30
    : Number(cfg.upload_per_minute_guest) || 15
})
const ACCEPT =
  '.png,.jpg,.jpeg,.webp,.gif,.pdf,.docx,.txt,.md,.markdown,.csv,.json,image/png,image/jpeg,image/webp,image/gif'
const EXTENSIONS = new Set([
  'png',
  'jpg',
  'jpeg',
  'webp',
  'gif',
  'pdf',
  'docx',
  'txt',
  'md',
  'markdown',
  'csv',
  'json',
])
const MIME_EXTENSIONS = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'application/pdf': 'pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
  'text/plain': 'txt',
  'text/markdown': 'md',
  'text/csv': 'csv',
  'application/json': 'json',
}
const previous = shallowRef(null)
// A late catalog may fill the options, but only an untouched page may start a sample.
let allowInitialSample = true
function markInteraction() {
  allowInitialSample = false
}
const hasChoice = computed(() => result.value?.conversation?.needs_choice)
function changeContext(event) {
  const key = event.target.value
  if (previous.value && key && !previous.value.topics.some((t) => t.id === key)) {
    clearTurn()
    ctx.value = key
  }
}
function chooseTopic(id) {
  ctx.value = id
  if (hasChoice.value) {
    result.value = null
    submitted.value = ''
  }
  const input = document.getElementById('question')
  input?.focus({ preventScroll: true })
  input?.scrollIntoView({ block: 'center', behavior: 'smooth' })
}
function clearTurn() {
  previous.value = null
  ctx.value = ''
  if (hasChoice.value) {
    result.value = null
    submitted.value = ''
  }
}
const keep = ref(true)
const q = ref(''),
  mode = ref('auto'),
  ctx = ref(terms.value.has(props.route.id) ? props.route.id : ''),
  settings = ref({
    generator: health.value.models?.lingshu ? 'lingshu' : 'extract',
    scorer: 'rules',
    rerank: health.value.models?.reranker?.adaptive ? 'jev' : false,
    relation_lookup: true,
    endpoint_lookup: true,
    candidate_limit: 16,
    reviewer: 'none',
    limit: 4,
  })
const pending = ref(false),
  submitted = ref(''),
  result = shallowRef(null),
  error = ref(''),
  wave = shallowRef(),
  sample = ref(true),
  compared = ref(false),
  batch = ref(0)
const cloud = computed(() => mode.value === 'auto' || mode.value === 'hybrid')
const streamed = ref({ material: '', answer: '' }),
  stage = ref('')
function receive(event) {
  if (event.type === 'stage')
    stage.value =
      {
        retrieval: '正在选路并检索已发布资料',
        material: 'Lingshu 正在读取已授权附件',
        answer: 'Lingshu 正在生成并核对引用',
      }[event.stage] || stage.value
  if (event.type === 'progress')
    stage.value =
      event.section === 'material'
        ? event.status === 'validating'
          ? '正在校验附件教学内容'
          : '正在缓冲附件解读输出（通过校验前不展示正文）'
        : event.status === 'validating'
          ? '正在校验回答出处与内容'
          : '正在缓冲回答输出（通过校验前不展示正文）'
  if (event.type === 'delta') streamed.value[event.section] += event.text
  if (event.type === 'reset') {
    streamed.value[event.section] = ''
    if (event.notice) stage.value = event.notice
  }
}
function cancelActive() {
  if (!pending.value) return
  submitChannel.cancel()
  pending.value = false
  stage.value = ''
  error.value = '已停止生成，输入内容已保留。'
}
function retryLast() {
  return submit(submitted.value, sample.value, lastAutomatic)
}
const attachments = ref([]),
  submittedAttachments = ref([]),
  attachmentInput = ref(),
  attachError = ref('')
const consentState = ref('local'),
  consentPurposes = ref({ embedding: false, multimodal: false }),
  scopeOpen = ref(false)
const attachmentPolicy = computed(() => {
  const purposes = health.value?.attachment_processing?.purposes || {}
  return {
    embedding: {
      label: purposes.embedding?.label || '附件向量化（语义检索排序）',
      enabled: Boolean(purposes.embedding?.enabled ?? health.value?.models?.wemm),
      target_service: purposes.embedding?.target_service || 'Moark (api.moark.com)',
      model: purposes.embedding?.model || 'WeMM-Embedding-9B',
      purpose:
        purposes.embedding?.purpose ||
        '为上传附件生成语义向量并按问题相关性排序，仅用于本次附件参考排序。',
      data_scope:
        purposes.embedding?.data_scope ||
        '文档提取文字片段或压缩后的图片数据，以及本次问题文本（不写入公开知识库）。',
    },
    multimodal: {
      label: purposes.multimodal?.label || '附件多模态教学解读',
      enabled: Boolean(purposes.multimodal?.enabled ?? health.value?.models?.lingshu),
      target_service: purposes.multimodal?.target_service || 'Moark (api.moark.com)',
      model: purposes.multimodal?.model || 'Lingshu-32B',
      purpose:
        purposes.multimodal?.purpose ||
        '读取附件中的图片或匹配文字节选，经内容校验后生成教学说明。',
      data_scope:
        purposes.multimodal?.data_scope ||
        '本次问题文本、压缩后的图片数据及最多 4 段匹配附件节选（每段不超过 700 字）。',
    },
  }
})
const canConsentEmbedding = computed(() => cloud.value && attachmentPolicy.value.embedding.enabled)
const canConsentMultimodal = computed(
  () => cloud.value && settings.value.generator === 'lingshu' && attachmentPolicy.value.multimodal.enabled,
)
const activeConsentSummary = computed(() => {
  if (consentState.value === 'cancelled' || consentState.value === 'revoked') {
    return '已取消/撤销云端授权 · 保持本地处理'
  }
  const picked = []
  if (consentState.value === 'granted' && consentPurposes.value.embedding && canConsentEmbedding.value) {
    picked.push('向量化')
  }
  if (consentState.value === 'granted' && consentPurposes.value.multimodal && canConsentMultimodal.value) {
    picked.push('多模态解读')
  }
  if (picked.length) return `已授权本次云端处理：${picked.join(' + ')}`
  return '当前为本地附件处理（不发送至云端）'
})
function resetConsent(status = 'local') {
  consentState.value = status
  consentPurposes.value = { embedding: false, multimodal: false }
}
function togglePurpose(purpose, checked) {
  const next = { ...consentPurposes.value, [purpose]: Boolean(checked) }
  consentPurposes.value = next
  if (next.embedding || next.multimodal) {
    consentState.value = 'granted'
    scopeOpen.value = true
  } else {
    consentState.value = 'local'
  }
}
function keepLocalMode() {
  resetConsent('local')
  scopeOpen.value = false
  notice('已设为本地附件处理，不会发送附件至云端')
}
async function cancelConsent() {
  cancelActive()
  const targets = attachments.value.filter((item) => item.id)
  resetConsent('cancelled')
  for (const item of targets) {
    try {
      const updated = await api('/api/attachments/' + item.id + '/revoke', {})
      attachments.value = attachments.value.map((current) =>
        current.id === item.id ? { ...current, ...updated } : current,
      )
    } catch {
      // Revocation is also enforced by sending status="cancelled" on the request.
    }
  }
  notice('已取消并撤销附件外部处理授权，停止新请求')
}
watch(cloud, (isCloud) => {
  if (!isCloud && consentState.value === 'granted') resetConsent('local')
})
watch(
  () => settings.value.generator,
  (generator) => {
    if (generator !== 'lingshu' && consentPurposes.value.multimodal) {
      togglePurpose('multimodal', false)
    }
  },
)
const uploading = computed(() => attachments.value.some((item) => item.uploading))
const composer = ref(null)
const question = ref(null)
const answerPane = ref(null)
function focusQuestion() {
  question.value?.focus({ preventScroll: true })
  question.value?.scrollIntoView({ block: 'center' })
}
const { isOverDropZone } = useDropZone(composer, {
  multiple: true,
  // DataTransferItem.type is a MIME type, not the "Files" key; check item.kind instead.
  checkValidity: (items) => Array.from(items).some((item) => item.kind === 'file'),
  onDrop: (files) => {
    if (files?.length) addFiles(files)
  },
})
const exampleIds = computed(() => (batch.value ? [5, 6, 7, 8] : [1, 3, 5, 4]))
function safeTrace(trace) {
  const safe = trace && typeof trace === 'object' ? trace : {}
  return {
    ...safe,
    entities: Array.isArray(safe.entities) ? safe.entities : [],
    paths: Array.isArray(safe.paths) ? safe.paths : [],
    attempts: Array.isArray(safe.attempts) ? safe.attempts : [],
  }
}
function safeClaims(claims) {
  return (Array.isArray(claims) ? claims : [])
    .filter((claim) => claim && typeof claim === 'object')
    .map((claim) => ({
      ...claim,
      citations: Array.isArray(claim.citations) ? claim.citations : [],
    }))
}
function safeCitations(citations) {
  return Array.isArray(citations) ? citations.filter((item) => item && typeof item === 'object') : []
}
// 异常响应形状（如缺少 trace）不应让问答区整体消失：展示前补齐卡片渲染需要的数组与对象。
function safeAnswer(answer) {
  const safe = answer && typeof answer === 'object' ? answer : {}
  const parts = (Array.isArray(safe.subanswers) && safe.subanswers.length ? safe.subanswers : [safe])
    .filter((part) => part && typeof part === 'object')
    .map((part) => ({
      ...part,
      claims: safeClaims(part.claims),
      citations: safeCitations(part.citations),
      trace: safeTrace(part.trace),
    }))
  return {
    ...safe,
    claims: safeClaims(safe.claims),
    citations: safeCitations(safe.citations),
    trace: safeTrace(safe.trace),
    parts,
  }
}
const cards = computed(() => {
  const r = result.value
  if (!r || r.conversation?.needs_choice) return []
  return (
    compared.value
      ? [
          [r.rag, 'RAG 文档检索'],
          [r.sag, 'SAG 图谱检索'],
          [r.hybrid, 'RAG + 图谱 + SAG2'],
        ]
      : [[r, '回答与依据']]
  )
    .filter(([a]) => a && typeof a === 'object')
    .map(([a, title]) => {
      const safe = safeAnswer(a)
      return {
        a: safe,
        title,
        parts: safe.parts,
        keywords: [...new Set(safe.parts.flatMap((p) => p.trace.entities || []))].slice(0, 3),
      }
    })
})
const references = computed(() => {
  const r = result.value
  if (!r || r.conversation?.needs_choice) return []
  const answers = compared.value ? [r.rag, r.sag, r.hybrid] : [r]
  const seen = new Set()
  const rows = []
  for (const answer of answers.filter(Boolean)) {
    for (const reference of answer.references || []) {
      const key =
        reference.id ||
        [
          reference.attachment_id,
          reference.kind,
          reference.section,
          (reference.text || '').slice(0, 32),
        ].join('|')
      if (seen.has(key)) continue
      seen.add(key)
      rows.push(reference)
    }
  }
  return rows
})
const imageReferences = computed(() => references.value.filter((item) => item.kind === 'image'))
const textReferences = computed(() => references.value.filter((item) => item.kind === 'text'))
const fileReferences = computed(() => references.value.filter((item) => item.kind === 'file'))
function citations(part, answer) {
  return [...new Set(part.claims.flatMap((c) => c.citations))]
    .filter((id) => typeof id === 'string')
    .map((id) => {
      const index = answer.citations.findIndex((c) => c.id === id)
      return { ...(index >= 0 ? answer.citations[index] : { id }), n: index + 1 }
    })
}
// Comparison arms number citations independently. Keep those references inline.
const sources = computed(() => {
  if (compared.value) return []
  const rows = new Map()
  for (const { parts, a } of cards.value) {
    for (const part of parts) {
      for (const c of citations(part, a)) {
        if (c.id && c.n > 0) rows.set(c.id, c)
      }
    }
  }
  return [...rows.values()].sort((a, b) => a.n - b.n)
})
const related = computed(() => {
  const keys = new Set(cards.value.flatMap(({ keywords }) => keywords))
  return [...keys].filter((key) => terms.value.has(key)).slice(0, 4)
})
function link(t) {
  return '#network/' + t.entities[0] + '/' + t.paths.map(factKey).join(',')
}
function suffix(name) {
  const dot = name.lastIndexOf('.')
  return dot >= 0 ? name.slice(dot + 1).toLowerCase() : ''
}
function uploadName(file) {
  const name = file.name || '附件'
  if (EXTENSIONS.has(suffix(name))) return name
  const fallback = MIME_EXTENSIONS[file.type]
  return fallback ? `${name}.${fallback}` : null
}
function sizeLabel(size) {
  if (!Number.isFinite(size)) return ''
  if (size < 1024) return size + ' B'
  if (size < 1024 * 1024) return Math.max(1, Math.round(size / 1024)) + ' KB'
  const mb = size / 1024 / 1024
  return (Number.isInteger(mb) ? String(mb) : mb.toFixed(1)) + ' MB'
}
function durationLabel(seconds) {
  const total = Math.max(1, Math.round(Number(seconds) || 0))
  if (total < 60) return `${total} 秒`
  if (total < 3600) return `${Math.round(total / 60)} 分钟`
  const hours = total / 3600
  return `${Number.isInteger(hours) ? hours : hours.toFixed(1)} 小时`
}
function expiryLabel(expiresAt) {
  const ts = Number(expiresAt)
  if (!Number.isFinite(ts) || ts <= 0) return ''
  if (ts * 1000 <= Date.now()) return '已过期'
  const date = new Date(ts * 1000)
  const pad = (n) => String(n).padStart(2, '0')
  const now = new Date()
  const sameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  return sameDay
    ? `${pad(date.getHours())}:${pad(date.getMinutes())} 到期`
    : `${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())} 到期`
}
function expiryFull(expiresAt) {
  const ts = Number(expiresAt)
  if (!Number.isFinite(ts) || ts <= 0) return ''
  const formatted = new Date(ts * 1000).toLocaleString('zh-CN', { hour12: false })
  return ts * 1000 <= Date.now() ? '已过期（原到期时间：' + formatted + '）' : '预计到期时间：' + formatted
}
function attachmentMetaLine(item) {
  if (item.uploading) return '上传中…'
  const parts = []
  const size = sizeLabel(item.size)
  if (size) parts.push(size)
  const exp = expiryLabel(item.expires_at)
  if (exp) parts.push(exp)
  return parts.join(' · ')
}
async function loadAttachmentLimits() {
  const ticket = ++limitsTicket
  try {
    const data = await api('/api/attachments/limits')
    if (ticket !== limitsTicket) return
    attachmentLimits.value = { ...DEFAULT_LIMITS, ...data }
  } catch {
    // Keep defaults if limits endpoint is temporarily unreachable.
  }
}
watch(
  () => account.value?.username || '',
  () => {
    loadAttachmentLimits()
  },
)
function openPicker() {
  markInteraction()
  attachmentInput.value?.click()
}
async function addFiles(files) {
  if (pending.value || uploading.value) return notice('请等待当前操作完成后再添加附件')
  const list = [...(files || [])]
  if (!list.length) return
  markInteraction()
  attachError.value = ''
  for (const file of list) {
    const label = file.name || '附件'
    if (attachments.value.length >= maxFiles.value) {
      attachError.value = `最多添加 ${maxFiles.value} 个附件，请移除已有附件后再试。`
      break
    }
    if (file.size > maxBytes.value) {
      attachError.value = `单个附件不能超过 ${sizeLabel(maxBytes.value)}：${label}，请压缩或拆分后重新上传。`
      continue
    }
    if (file.size === 0) {
      attachError.value = `附件内容为空：${label}，请选择非空文件。`
      continue
    }
    const name = uploadName(file)
    if (!name) {
      attachError.value = `暂不支持该文件类型：${label}。可上传 PNG、JPG、WEBP、GIF、PDF、DOCX、TXT、MD、CSV 或 JSON。`
      continue
    }
    const temp = {
      key: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      name,
      size: file.size,
      kind:
        file.type?.startsWith('image/') || ['png', 'jpg', 'jpeg', 'webp', 'gif'].includes(suffix(name))
          ? 'image'
          : 'document',
      uploading: true,
    }
    attachments.value = [...attachments.value, temp]
    try {
      const form = new FormData()
      form.append('file', file, name)
      const meta = await api('/api/attachments', form)
      attachments.value = attachments.value.map((item) =>
        item.key === temp.key ? { ...meta, key: temp.key, uploading: false } : item,
      )
      resetConsent('local')
    } catch (e) {
      attachments.value = attachments.value.filter((item) => item.key !== temp.key)
      const retryHint = e.retryable
        ? e.retryAfterMs
          ? `（可重试，建议约 ${Math.ceil(e.retryAfterMs / 1000)} 秒后重试）`
          : '（可稍后重试）'
        : ''
      attachError.value = `${label}：${e.message}${retryHint}`
    }
  }
}
async function choose(event) {
  const files = [...(event.target.files || [])]
  event.target.value = ''
  await addFiles(files)
}
function paste(event) {
  const files = [...(event.clipboardData?.files || [])]
  if (!files.length) return
  event.preventDefault()
  addFiles(files)
}
async function removeAttachment(item) {
  if (pending.value || item.uploading) return
  attachError.value = ''
  attachments.value = attachments.value.filter((current) => current.key !== item.key)
  resetConsent('local')
  if (!attachments.value.length) scopeOpen.value = false
  if (!item.id) return
  try {
    await api('/api/attachments/' + item.id, undefined, 'DELETE')
  } catch {
    // Expired uploads are removed by the server's 24-hour cleanup.
  }
}
async function submit(text, isSample = false, automatic = false) {
  if (!automatic) markInteraction()
  if (pending.value) return
  if (uploading.value) return notice('附件仍在上传，请稍候')
  if (!text.trim()) return notice('请先输入问题')
  if (!automatic) triggerWaterRipple(window.innerWidth * 0.5, window.innerHeight * 0.36, 0.72)
  const used = attachments.value.map((item) => ({
    id: item.id,
    name: item.name,
    kind: item.kind,
    url: item.url,
    size: item.size,
    expires_at: item.expires_at,
  }))
  error.value = ''
  result.value = null
  pending.value = true
  submitted.value = text.trim()
  submittedAttachments.value = used
  sample.value = isSample
  lastAutomatic = automatic
  if (!automatic) nextTick(() => answerPane.value?.scrollIntoView({ block: 'start' }))
  const use = mode.value
  compared.value = use.startsWith('compare')
  const streaming = !automatic && !compared.value && cloud.value && settings.value.generator === 'lingshu'
  const allowEmbedding =
    !automatic &&
    used.length > 0 &&
    consentState.value === 'granted' &&
    consentPurposes.value.embedding &&
    canConsentEmbedding.value
  const allowMultimodal =
    !automatic &&
    used.length > 0 &&
    consentState.value === 'granted' &&
    consentPurposes.value.multimodal &&
    canConsentMultimodal.value
  const consentPayload = used.length
    ? {
        status:
          consentState.value === 'cancelled' || consentState.value === 'revoked'
            ? consentState.value
            : allowEmbedding || allowMultimodal
              ? 'granted'
              : 'local',
        embedding: allowEmbedding,
        multimodal: allowMultimodal,
        attachment_ids: used.map((item) => item.id),
      }
    : null
  streamed.value = { material: '', answer: '' }
  stage.value = '正在检索已发布资料'
  const turn = submitChannel.start()
  const guardedReceive = (event) => {
    if (turn.current()) receive(event)
  }
  const questionKey = beginQuestion()
  try {
    const data = await api(
      '/api/qa' +
        (use === 'compare3'
          ? '/compare?expanded=true'
          : use === 'compare'
            ? '/compare'
            : streaming
              ? '/stream'
              : ''),
      {
        question: submitted.value,
        reply_to:
          previous.value?.id && (!ctx.value || previous.value.topics.some((t) => t.id === ctx.value))
            ? previous.value.id
            : null,
        save_history: !automatic && keep.value && account.value?.role === 'user',
        mode: compared.value || ['trained', 'local'].includes(use) ? 'auto' : use,
        decision: automatic ? 'local' : use === 'trained' ? 'trained' : use === 'auto' ? 'jev' : 'local',
        context_entity: ctx.value || null,
        attachments: used.map((item) => item.id),
        ...(consentPayload ? { attachment_consent: consentPayload } : {}),
        ...settings.value,
        semantic: !automatic && cloud.value,
        rerank: !automatic && cloud.value && settings.value.rerank,
        generator:
          automatic || (!cloud.value && settings.value.generator === 'lingshu')
            ? 'extract'
            : settings.value.generator,
      },
      undefined,
      streaming ? { signal: turn.signal, receive: guardedReceive } : { signal: turn.signal },
      questionKey,
    )
    if (!turn.current()) return
    result.value = data
    const conversation = data.conversation
    if (conversation?.needs_choice) {
      previous.value = { ...previous.value, topics: conversation.topics }
      if (!q.value.trim()) q.value = submitted.value
      return
    }
    if (conversation || previous.value) ctx.value = ''
    previous.value = conversation?.topics?.length ? { ...conversation, question: submitted.value } : null
    if (!isSample && q.value.trim() === submitted.value) q.value = ''
    attachments.value = []
    attachError.value = ''
    resetConsent('local')
    scopeOpen.value = false
  } catch (e) {
    if (!turn.current()) return
    error.value = e.name === 'AbortError' ? '已停止生成，输入内容已保留。' : e.message
  } finally {
    if (turn.current()) settleQuestion()
    if (turn.current()) pending.value = false
    turn.end()
  }
}
function select(i) {
  clearTurn()
  submit(prompts[i])
}
function keydown(e) {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
    e.preventDefault()
    e.target.form.requestSubmit()
  }
}
async function copy(answer) {
  try {
    await navigator.clipboard.writeText(answer)
    notice('已复制回答')
  } catch {
    notice('无法使用剪贴板，请选中文字复制')
  }
}
async function loadSampleWave() {
  const turn = sampleChannel.start()
  try {
    const sample = await withRetries(
      () => api('/api/samples/ptbxl-00009', undefined, undefined, { signal: turn.signal }),
      { attempts: 2, signal: turn.signal, base: 250, max: 800 },
    )
    if (turn.current()) wave.value = sample.wave
  } catch {
    // The waveform is an optional demonstration; the Q&A page remains usable.
  } finally {
    turn.end()
  }
}
function applyRouteContext() {
  // Typing cancels the example, but the draft still belongs to its deep link.
  if (!scope.disposed && !submitted.value && !previous.value && !ctx.value && terms.value.has(props.route.id)) {
    ctx.value = props.route.id
  }
}
function retryCatalog() {
  loadCatalog({ force: true }).then(applyRouteContext).catch(() => {})
}
onUnmounted(() => scope.dispose())
onMounted(async () => {
  const catalogRequest = loadCatalog().catch(() => {})
  loadSampleWave()
  loadAttachmentLimits()
  if (resumeTurn.value || repeatQuestion.value) {
    const draft = resumeTurn.value
    previous.value = draft?.parent || null
    ctx.value = draft?.topic || ''
    q.value = repeatQuestion.value
    repeatQuestion.value = ''
    resumeTurn.value = null
    sample.value = false
    document.getElementById('question')?.focus()
    return
  }
  // A /#ask/<term> deep link needs the lazily loaded catalogue to preselect
  // its context. A failed catalogue still leaves the question usable.
  await catalogRequest
  applyRouteContext()
  if (scope.disposed || !allowInitialSample) return
  submit(
    !ctx.value
      ? prompts[0]
      : ['SR', 'NORM', 'LVOLT'].includes(ctx.value)
        ? '这个标签的中文含义是什么？心电图记录的是什么信号？'
        : name(ctx.value) + '是什么意思？',
    !ctx.value,
    true,
  )
})
</script>
<template>
  <div class="ask-page">
    <div class="spread ask-heading">
      <div>
        <h1>心电知识问答</h1>
        <p class="subtitle">结合本地知识图谱与医学资料，逐条追溯回答依据。</p>
      </div>
      <button class="ask-jump" @click="focusQuestion"><ArrowUpRight :size="16" />去提问</button>
    </div>
    <div class="ask-grid">
      <div class="ask-body">
        <section class="stack" id="answer" ref="answerPane" aria-live="polite">
          <div class="asked" v-if="submitted">
            <div class="question-title">
              <span class="topic" v-if="sample">示例</span>
              <h2>{{ submitted }}</h2>
              <a
                class="tag"
                v-if="result?.conversation?.parent_id && !hasChoice"
                :href="'#history/' + result.conversation.parent_id"
                >承接上一问 ·
                {{
                  result.conversation.context_entity ? name(result.conversation.context_entity) : '多项追问'
                }}</a
              >
            </div>
            <div class="asked-attachments" v-if="submittedAttachments.length">
              <a
                v-for="item in submittedAttachments"
                :key="item.id"
                :href="item.url"
                target="_blank"
                rel="noreferrer"
                :title="[item.name, expiryFull(item.expires_at)].filter(Boolean).join(' · ')"
              >
                <ImageIcon v-if="item.kind === 'image'" :size="13" /><FileText v-else :size="13" />{{
                  item.name
                }}
              </a>
            </div>
          </div>
          <div class="panel" v-if="pending" aria-live="polite">
            <div class="spread">
              <div class="row"><Activity :size="20" />{{ stage }}<span class="dots">…</span></div>
              <button type="button" @click="cancelActive">停止生成</button>
            </div>
            <p v-if="streamed.material" class="answer">{{ streamed.material }}</p>
            <p v-if="streamed.answer" class="answer">{{ streamed.answer }}</p>
          </div>
          <div class="panel" v-else-if="error">
            <h3>查询未完成</h3>
            <p>{{ error }}</p>
            <p v-if="!previous" class="muted">
              图谱、组合检索和同题对照需要 Neo4j。可以切换到智能检索或本地词项扩展。
            </p>
            <button @click="retryLast">重新查询</button>
          </div>
          <div v-if="hasChoice" class="panel">
            <h3>需要补充</h3>
            <p>请从下方选择要追问的术语。问题内容已保留，选择后可以修改再提交。</p>
          </div>
          <div v-if="result && compared && !hasChoice" v-html="comparePanel(result)"></div>
          <article class="panel answer-card" v-for="{ a, title, parts, keywords } in cards" :key="title">
            <div class="spread">
              <div class="row">
                <span class="tile"><Sparkles :size="18" /></span>
                <h2>{{ a.material_answer && !a.claims.length ? '附件问答' : title }}</h2>
                <span v-if="!a.material_answer || a.claims.length" class="verdict" :class="a.status"
                  ><CheckCheck v-if="a.status === 'answered'" :size="15" />{{
                    labels[a.status] || a.status
                  }}</span
                >
              </div>
              <Tip text="复制回答">
                <button
                  class="plain"
                  aria-label="复制回答"
                  @click="
                    copy(
                      [a.material_answer, a.claims.length || !a.material_answer ? a.answer : '']
                        .filter(Boolean)
                        .join('\n'),
                    )
                  "
                >
                  <Copy :size="17" />
                </button>
              </Tip>
            </div>
            <section v-if="a.lead && a.lead.text !== a.answer" class="observation">
              <h3>Lingshu · 要点摘录</h3>
              <p class="answer">{{ a.lead.text }}</p>
              <button class="ref" v-for="id in a.lead.citations" :data-ref="id" :key="id">
                依据 {{ a.citations.findIndex((c) => c.id === id) + 1 }}
              </button>
            </section>
            <section v-if="a.material_answer" class="observation">
              <h3>附件解读 · Lingshu-32B</h3>
              <p class="answer">{{ a.material_answer }}</p>
              <small>仅供核对上传材料，未列入医学证据和历史回答。</small>
            </section>
            <p
              class="muted"
              v-if="
                a.trace.lingshu?.material_notice &&
                ['fallback', 'local_only', 'cancelled', 'revoked'].includes(a.trace.lingshu?.material)
              "
            >
              {{ a.trace.lingshu.material_notice }}
            </p>
            <p class="muted" v-else-if="a.trace.lingshu?.material === 'fallback'">
              附件解读未完成，可查看下方原始附件。
            </p>
            <p class="muted" v-if="a.trace.lingshu?.fallback || a.trace.lingshu?.answer === 'fallback'">
              {{ a.trace.lingshu?.answer_notice || '云端生成未完成或未通过出处核验，已使用本地资料摘要。' }}
            </p>
            <p class="muted" v-if="a.trace.attachments?.embedding?.notice">
              {{ a.trace.attachments.embedding.notice }}
            </p>
            <div class="part" v-for="(p, i) in parts" :key="i">
              <h3 v-if="parts.length > 1">{{ i + 1 }}. {{ p.question }}</h3>
              <small v-if="p.trace.decision?.mode" class="route-summary">{{ providerLabel(p.trace) }}</small>
              <p v-if="!a.material_answer || p.claims.length || parts.length > 1" class="answer">
                {{ p.answer }}
              </p>
              <p v-else class="muted">知识库未检索到直接依据。</p>
              <div class="row sources" v-if="p.claims.length">
                <a
                  class="proof-link"
                  v-if="p.trace.paths?.length && p.trace.entities.length"
                  :href="link(p.trace)"
                  >查看证据路径 →</a
                >
                <button v-for="c in citations(p, a)" class="ref" :key="c.id" :data-ref="c.id">
                  <b>{{ c.n }}</b
                  >{{ sourceLabel(c) }} · 第 {{ c.id.split('.').pop() }} 段 <ArrowUpRight :size="14" />
                </button>
              </div>
            </div>
            <div
              class="read-links row"
              v-if="a.status === 'answered' && keywords.length && health.textbooks?.books"
            >
              <BookOpen :size="16" /> 教材延伸阅读
              <a
                v-if="a.trace.vectors?.status === 'ready' && keywords.length"
                :href="'/ui/books.html?semantic=true&q=' + encodeURIComponent(name(keywords[0]))"
                >语义查原文 ↗</a
              >
              <a v-for="k in keywords" :key="k" :href="'/ui/books.html?q=' + encodeURIComponent(name(k))"
                >{{ name(k) }} ↗</a
              >
            </div>
            <details class="line trace">
              <summary>
                <span class="trace-title">检索过程</span>
                <span>{{ a.trace.selected?.toUpperCase() || '分流' }}　·　{{ a.trace.elapsed_ms }} ms</span
                ><ChevronDown :size="16" />
              </summary>
              <div v-for="(p, i) in parts" :key="i" class="trace-inner">
                <b
                  >{{ i + 1 }}　{{ p.trace.selected?.toUpperCase() || '未检索' }}　{{ p.trace.generator }}　{{
                    p.trace.entities.map(name).join('、')
                  }}</b
                >
                <div v-html="routeNote(p.trace)"></div>
                <p class="muted" v-if="p.trace.candidates">
                  召回 {{ p.trace.candidates.retrieved }} 段，候选 {{ p.trace.candidates.eligible }} 段。
                </p>
                <p class="muted">
                  {{ p.trace.fallback ? '图服务不可用，已回退。' : ''
                  }}{{
                    p.trace.review
                      ? '复核 ' + p.trace.review.decision + '，' + p.trace.review.elapsed_ms + ' ms。'
                      : ''
                  }}{{ p.trace.attempts?.map((x) => x.mode + ' ' + x.status).join(' → ') }}
                </p>
                <div v-html="expansion(p.trace)"></div>
                <div class="edge" v-for="(e, n) of p.trace.paths" :key="n">
                  <a :href="'#wiki/' + e.from">{{ name(e.from) }}</a> → {{ e.predicate }} →
                  <a :href="'#wiki/' + e.to">{{ name(e.to) }}</a
                  ><button class="ref" :data-ref="e.support">关系依据 ↗</button>
                </div>
              </div>
            </details>
          </article>
          <section class="panel attachment-panel" v-if="result && references.length" aria-label="附件参考">
            <div class="spread">
              <h3><Paperclip :size="19" />附件参考</h3>
              <small class="muted"
                >{{
                  result?.trace?.attachments?.ranking === 'wemm-embedding'
                    ? '已授权云端向量排序'
                    : '本地读取'
                }}
                · {{ references.length }} 条</small
              >
            </div>
            <p class="muted">
              以下是从上传附件中检索到的参考内容，点击可核对原文件；附件仅作本次检索参考，不替代已发布资料。
            </p>
            <div class="attachment-gallery" v-if="imageReferences.length">
              <a
                v-for="item in imageReferences"
                :key="item.id"
                class="attachment-image"
                :href="item.url"
                :title="[item.name, expiryFull(item.expires_at)].filter(Boolean).join(' · ')"
                target="_blank"
                rel="noreferrer"
              >
                <img :src="item.url" :alt="item.name" loading="lazy" />
                <span>{{ item.name }}</span>
              </a>
            </div>
            <div class="attachment-texts" v-if="textReferences.length">
              <article class="attachment-text" v-for="item in textReferences" :key="item.id">
                <div class="spread">
                  <a
                    :href="item.url"
                    :title="[item.name, expiryFull(item.expires_at)].filter(Boolean).join(' · ')"
                    target="_blank"
                    rel="noreferrer"
                  >
                    <FileText :size="15" />{{ item.name }}
                  </a>
                  <small class="muted">{{ item.match === 'preview' ? '正文预览' : item.section }}</small>
                </div>
                <p>{{ item.text }}</p>
              </article>
            </div>
            <div class="attachment-files" v-if="fileReferences.length">
              <a
                v-for="item in fileReferences"
                :key="item.id"
                class="attachment-file"
                :href="item.url"
                :title="[item.name, expiryFull(item.expires_at)].filter(Boolean).join(' · ')"
                target="_blank"
                rel="noreferrer"
              >
                <FileText :size="15" />{{ item.name }}
              </a>
            </div>
          </section>
          <section
            class="panel attachment-panel"
            v-else-if="result && submittedAttachments.length"
            aria-label="附件参考"
          >
            <h3><Paperclip :size="19" />附件参考</h3>
            <p class="muted">本次没有检索到可展示的附件内容，请确认文件是否包含可读文字或图片。</p>
          </section>
        </section>
        <section class="hero">
          <LiquidGlass variant="hero" />
          <div class="hero-content">
            <h2>{{ previous ? '继续追问' : '提出问题' }}</h2>
            <form
              ref="composer"
              class="composer"
              :class="{ 'drop-active': isOverDropZone }"
              id="qa"
              @input="markInteraction"
              @change="markInteraction"
              @submit.prevent="submit(q)"
            >
              <div v-if="isOverDropZone" class="drop-hint" role="status">
                <Paperclip :size="18" />松开鼠标，添加为附件
              </div>
              <textarea
                ref="question"
                id="question"
                v-model="q"
                @keydown="keydown"
                @paste="paste"
                maxlength="500"
                aria-label="科普问题"
                :placeholder="
                  ctx ? '输入关于' + name(ctx) + '的问题…' : '输入你的问题，例如「心电图上的 P 波代表什么？」'
                "
              ></textarea>
              <div class="attachments" v-if="attachments.length" aria-label="已选附件">
                <div class="attachment" v-for="item in attachments" :key="item.key">
                  <img v-if="item.kind === 'image' && item.url" :src="item.url" :alt="item.name" loading="lazy" />
                  <span v-else class="attachment-icon">
                    <LoaderCircle v-if="item.uploading" :size="18" class="spin" />
                    <ImageIcon v-else-if="item.kind === 'image'" :size="19" />
                    <FileText v-else :size="19" />
                  </span>
                  <span class="attachment-copy">
                    <b :title="item.name">{{ item.name }}</b>
                    <small class="attachment-meta" :title="expiryFull(item.expires_at)">{{
                      attachmentMetaLine(item)
                    }}</small>
                    <small v-if="!item.uploading && item.warning" class="attachment-warning" :title="item.warning">{{
                      item.warning
                    }}</small>
                  </span>
                  <Tip :text="'移除 ' + item.name">
                    <button
                      type="button"
                      class="plain attachment-remove"
                      :aria-label="'移除 ' + item.name"
                      :disabled="pending || item.uploading"
                      @click="removeAttachment(item)"
                    >
                      <X :size="15" />
                    </button>
                  </Tip>
                </div>
              </div>
              <section class="attachment-consent" v-if="attachments.length" aria-label="附件处理与外部授权">
                <div class="consent-head">
                  <div class="consent-status">
                    <strong>附件处理</strong>
                    <span
                      class="consent-pill"
                      :class="consentState === 'granted' ? 'granted' : consentState === 'cancelled' || consentState === 'revoked' ? 'cancelled' : 'local'"
                      >{{ activeConsentSummary }}</span
                    >
                  </div>
                  <div class="consent-actions">
                    <button
                      type="button"
                      id="attachment-scope-toggle"
                      class="consent-btn"
                      :aria-expanded="String(scopeOpen)"
                      @click="scopeOpen = !scopeOpen"
                    >
                      {{ scopeOpen ? '收起授权范围' : '查看授权范围' }}
                    </button>
                    <button
                      type="button"
                      id="attachment-keep-local"
                      class="consent-btn"
                      :disabled="pending"
                      @click="keepLocalMode"
                    >
                      继续本地处理
                    </button>
                    <button
                      type="button"
                      id="attachment-cancel-consent"
                      class="consent-btn danger"
                      :disabled="uploading"
                      @click="cancelConsent"
                    >
                      取消授权
                    </button>
                  </div>
                </div>
                <div v-if="scopeOpen" class="consent-scope" id="attachment-consent-scope">
                  <p class="consent-lead">
                    默认仅在本地提取与检索附件，不向外部模型发送附件内容。如需启用云端处理，请逐次核对以下用途、数据范围与目标服务并单独勾选授权；本次提交后自动恢复为本地处理。
                  </p>
                  <div class="consent-options">
                    <label class="consent-item" :class="{ disabled: !canConsentEmbedding }">
                      <div class="consent-item-head">
                        <input
                          type="checkbox"
                          id="consent-embedding"
                          :checked="consentPurposes.embedding"
                          :disabled="!canConsentEmbedding || pending"
                          @change="togglePurpose('embedding', $event.target.checked)"
                        />
                        <span>{{ attachmentPolicy.embedding.label }}</span>
                        <small v-if="!canConsentEmbedding">未启用（保持本地排序）</small>
                      </div>
                      <dl class="consent-meta">
                        <div>
                          <dt>目标服务</dt>
                          <dd>{{ attachmentPolicy.embedding.target_service }} · {{ attachmentPolicy.embedding.model }}</dd>
                        </div>
                        <div>
                          <dt>处理用途</dt>
                          <dd>{{ attachmentPolicy.embedding.purpose }}</dd>
                        </div>
                        <div>
                          <dt>数据范围</dt>
                          <dd>{{ attachmentPolicy.embedding.data_scope }}</dd>
                        </div>
                      </dl>
                    </label>
                    <label class="consent-item" :class="{ disabled: !canConsentMultimodal }">
                      <div class="consent-item-head">
                        <input
                          type="checkbox"
                          id="consent-multimodal"
                          :checked="consentPurposes.multimodal"
                          :disabled="!canConsentMultimodal || pending"
                          @change="togglePurpose('multimodal', $event.target.checked)"
                        />
                        <span>{{ attachmentPolicy.multimodal.label }}</span>
                        <small v-if="!canConsentMultimodal">未启用（保持本地参考）</small>
                      </div>
                      <dl class="consent-meta">
                        <div>
                          <dt>目标服务</dt>
                          <dd>{{ attachmentPolicy.multimodal.target_service }} · {{ attachmentPolicy.multimodal.model }}</dd>
                        </div>
                        <div>
                          <dt>处理用途</dt>
                          <dd>{{ attachmentPolicy.multimodal.purpose }}</dd>
                        </div>
                        <div>
                          <dt>数据范围</dt>
                          <dd>{{ attachmentPolicy.multimodal.data_scope }}</dd>
                        </div>
                      </dl>
                    </label>
                  </div>
                </div>
              </section>
              <p class="attachment-error" v-if="attachError" role="alert">{{ attachError }}</p>
              <div class="toolbar">
                <Tip :text="`上传图片或文件，单个不超过 ${sizeLabel(maxBytes)}，单次最多 ${maxFiles} 个`">
                  <button
                    type="button"
                    class="tool-select attach-btn"
                    :disabled="pending || uploading || attachments.length >= maxFiles"
                    :aria-label="`上传图片或文件，单个不超过 ${sizeLabel(maxBytes)}，单次最多 ${maxFiles} 个`"
                    @click="openPicker"
                  >
                    <Paperclip :size="17" /><span
                      >附件{{ attachments.length ? ` ${attachments.length}/${maxFiles}` : '' }}</span
                    >
                  </button>
                </Tip>
                <input
                  ref="attachmentInput"
                  id="attachment-input"
                  type="file"
                  multiple
                  hidden
                  :accept="ACCEPT"
                  @change="choose"
                />
                <label class="tool-select"
                  ><BrainCircuit :size="17" /><span>{{ modes[mode] }}</span
                  ><ChevronDown :size="14" /><select
                    id="mode"
                    :disabled="pending"
                    v-model="mode"
                    aria-label="检索方式"
                  >
                    <option v-for="(v, k) in modes" :value="k" :key="k">{{ v }}</option>
                  </select></label
                >
                <label class="tool-select context"
                  ><Plus v-if="!ctx" :size="16" /><BookOpen v-else :size="16" /><span>{{
                    ctx ? name(ctx) : '关联术语'
                  }}</span
                  ><select
                    id="context"
                    :disabled="pending"
                    @change="changeContext"
                    aria-label="上下文术语"
                    v-model="ctx"
                  >
                    <option value="">无指定术语</option>
                    <option v-for="c in catalog" :value="c.id" :key="c.id">{{ c.name }}</option>
                  </select></label
                >
                <details id="options">
                  <Tip text="问答设置">
                    <summary aria-label="问答设置"><SlidersHorizontal :size="17" /></summary>
                  </Tip>
                  <div class="settings">
                    <label
                      >回答生成<select
                        id="generator"
                        :value="!cloud && settings.generator === 'lingshu' ? 'extract' : settings.generator"
                        @change="settings.generator = $event.target.value"
                      >
                        <option value="lingshu" :disabled="!cloud">Lingshu-32B · 流式</option>
                        <option value="extract">资料摘要</option>
                        <option value="ollama">Ollama</option>
                        <option value="lora">LoRA</option>
                      </select></label
                    >
                    <label
                      >SAG2 本地评分<select id="scorer" v-model="settings.scorer">
                        <option value="rules">原规则</option>
                        <option value="seeds">模型评分</option>
                        <option value="rule_rerank">规则评分与重排</option>
                        <option value="trained">模型评分与重排</option>
                      </select></label
                    >
                    <label
                      >候选上限<input
                        id="budget"
                        type="number"
                        required
                        min="1"
                        max="48"
                        v-model.number="settings.candidate_limit"
                    /></label>
                    <label
                      >引用上限<input
                        id="limit"
                        type="number"
                        required
                        min="1"
                        max="12"
                        v-model.number="settings.limit"
                    /></label>
                    <label
                      >复核方式<select id="reviewer" v-model="settings.reviewer">
                        <option value="none">规则校验</option>
                        <option value="dsh">规则 + DSH（实验）</option>
                      </select></label
                    >
                    <label v-if="health.models?.reranker?.enabled && cloud">
                      Qwen 重排
                      <select id="rerank" v-model="settings.rerank">
                        <option value="jev" :disabled="!health.models?.reranker?.adaptive">JEV 按需决定</option>
                        <option :value="true">全量重排</option>
                        <option :value="false">关闭重排</option>
                      </select>
                    </label>
                    <div>
                      <label
                        ><input
                          type="checkbox"
                          id="relation"
                          v-model="settings.relation_lookup"
                        />补查中间关系</label
                      ><label
                        ><input
                          type="checkbox"
                          id="endpoint"
                          v-model="settings.endpoint_lookup"
                        />补查终点定义</label
                      >
                    </div>
                    <small
                      >按需模式会把当前子问和候选排名信息发给 JEV。启用 Qwen 时还会发送候选段落文本。SAG2 在本地扩展关系。</small
                    >
                  </div>
                </details>
                <button id="go" class="primary" :disabled="pending || uploading">
                  {{ pending ? '检索中' : '提问' }} <ArrowUp :size="18" />
                </button>
              </div>
            </form>
            <p v-if="catalogError" id="catalog-warning" class="muted" role="status">
              术语目录加载失败：{{ catalogError }}。仍可直接提问，
              <button type="button" class="plain" @click="retryCatalog">重试加载目录</button>
            </p>
            <details class="attachment-limits-bar">
              <summary>
                附件限制：单文件 ≤ {{ sizeLabel(maxBytes) }}，单问最多 {{ maxFiles }} 个，{{
                  account ? '登录用户' : '访客'
                }}保留 {{ durationLabel(effectiveTtlSeconds) }}
              </summary>
              <p>
                支持 PNG/JPG/WEBP/GIF 图片（单边 ≤ {{ attachmentLimits.max_image_edge }} px，总像素 ≤
                {{ Math.round((attachmentLimits.max_image_pixels || 25000000) / 10000) }} 万）及
                PDF（最多 {{ attachmentLimits.max_pdf_pages }} 页）、DOCX（正文展开 ≤
                {{ sizeLabel(attachmentLimits.max_docx_xml_bytes) }}）、TXT/MD/CSV/JSON（读取前
                {{ sizeLabel(attachmentLimits.max_text_read_bytes) }}）。当前配额：最多保留
                {{ effectiveAccountFiles }} 个 / {{ sizeLabel(effectiveAccountBytes) }}，每分钟最多上传
                {{ effectiveUploadRate }} 次；超期自动分批清理。
              </p>
            </details>
            <p v-if="cloud" class="provider-hint">
              云端模式会发送问题与候选段落至 Moark；上传附件默认仅在本地读取，需逐次明确授权后才发送必要内容。请勿提交真实病历或身份信息。选「本地规则」可离线使用。
            </p>
            <label class="save-choice" v-if="account?.role === 'user'"
              ><input type="checkbox" v-model="keep" :disabled="pending" />保存到历史问答 · 不保存附件内容</label
            >
          </div>
        </section>
        <section v-if="previous" class="follow" aria-label="连续追问">
          <div class="follow-top">
            <strong>{{ hasChoice ? '请选择指代对象' : ctx ? '正在追问' : '继续追问' }}</strong>
            <a :href="'#history/' + previous.id" :title="previous.question">{{ previous.question }}</a>
            <button type="button" class="plain" :disabled="pending" @click="clearTurn">
              <X :size="14" />新话题
            </button>
          </div>
          <div class="follow-options">
            <button
              v-for="topic of previous.topics"
              :key="topic.id"
              :disabled="pending"
              :aria-pressed="ctx === topic.id"
              @click="chooseTopic(topic.id)"
            >
              {{ topic.name }} <ArrowUpRight :size="14" />
            </button>
            <small>{{
              hasChoice
                ? '选中后确认上方问题，再点提问。'
                : ctx
                  ? '本次提问会关联选中的术语。'
                  : '可直接用“它”追问，也可选择术语。'
            }}</small>
          </div>
        </section>
      </div>
      <aside class="stack aside-ask" aria-label="学习辅助">
        <CollapsibleRoot v-if="sources.length" class="panel source-index" default-open>
          <CollapsibleTrigger>
            <BookOpen :size="18" />引用来源 <span>{{ sources.length }}</span
            ><ChevronDown :size="16" />
          </CollapsibleTrigger>
          <CollapsibleContent>
            <button v-for="c in sources" :key="c.id" :data-ref="c.id" class="source-entry">
              <b>{{ c.n }}</b>
              <span
                >{{ sourceLabel(c) }}<small>第 {{ c.id.split('.').pop() }} 段</small></span
              >
              <ArrowUpRight :size="16" />
            </button>
          </CollapsibleContent>
        </CollapsibleRoot>
        <section v-if="related.length" class="panel related">
          <h3><BookOpen :size="18" />关联知识</h3>
          <div v-for="key in related" :key="key" class="spread">
            <a :href="'#wiki/' + key">{{ name(key) }}</a>
            <a :href="'#network/' + key" :aria-label="'查看' + name(key) + '知识图谱'">
              查看图谱 <ArrowUpRight :size="14" />
            </a>
          </div>
        </section>
        <section v-if="terms.size" class="panel quick">
          <h3>术语速查</h3>
          <div class="row">
            <a
              class="tag"
              v-for="key in [
                'AMB',
                'PW',
                'QRS',
                'SR',
                'QT',
                'TW',
                'PR',
                'QTC',
                'PAC',
                'PVC',
                'ECHO',
                'BP',
                'CMR',
                'MV',
              ].filter((k) => terms.has(k))"
              :key="key"
              :href="'#wiki/' + key"
              >{{ name(key) }}</a
            >
          </div>
        </section>
        <section class="panel ideas">
          <div class="spread">
            <h3><Lightbulb :size="19" />推荐问题</h3>
            <button class="plain swap" @click="batch = 1 - batch"><RotateCw :size="14" />换一换</button>
          </div>
          <Transition name="page" mode="out-in"
            ><div :key="batch">
              <button
                class="example"
                :disabled="pending || uploading"
                v-for="i in exampleIds"
                :key="i"
                :data-ask="i"
                @click="select(i)"
              >
                {{ prompts[i] }}<ArrowUpRight :size="16" />
              </button></div
          ></Transition>
        </section>
        <a class="sample" href="#ecg/ptbxl-00009"
          ><div class="spread"><small>PTB-XL　/　00009</small><ArrowUpRight :size="20" /></div>
          <h3>从一段心电波形开始</h3>
          <Wave v-if="wave" :wave="wave" :indices="[1]" mini /><span>12 导联　·　100 Hz</span></a
        >
      </aside>
    </div>
  </div>
</template>
<style scoped>
.provider-hint {
  color: var(--body);
  font-size: 12px;
  line-height: 1.65;
  margin: 8px 0 0;
}
.attachment-limits-bar {
  margin: 8px 0 0;
  color: var(--muted);
  font-size: 12px;
  line-height: 1.6;
}
.attachment-limits-bar summary {
  cursor: pointer;
  list-style: none;
  overflow-wrap: anywhere;
}
.attachment-limits-bar summary::-webkit-details-marker {
  display: none;
}
.attachment-limits-bar summary::before {
  content: '▸ ';
  color: var(--primary);
}
.attachment-limits-bar[open] summary::before {
  content: '▾ ';
}
.attachment-limits-bar p {
  margin: 4px 0 0;
  padding: 8px 10px;
  border: 1px solid var(--line);
  border-radius: 9px;
  background: var(--shade);
  color: var(--body);
  overflow-wrap: anywhere;
}
.observation {
  border-left: 3px solid var(--primary);
  background: var(--shade);
  padding: 14px;
  margin: 16px 0;
  border-radius: 10px;
}
.route-summary {
  display: block;
  color: var(--highlight);
  margin: 10px 0 0;
  font-size: 13px;
  overflow-wrap: anywhere;
}

.asked {
  display: flex;
  flex-direction: column;
  gap: 7px;
  min-width: 0;
}
.asked-attachments {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.asked-attachments a {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  max-width: 100%;
  padding: 3px 8px;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: var(--paper);
  color: var(--muted);
  font-size: 11px;
  line-height: 1.5;
  text-overflow: ellipsis;
  text-decoration: none;
  white-space: nowrap;
}
.asked-attachments a:hover {
  border-color: var(--primary);
  background: var(--soft);
  color: var(--primary);
}
.attachments {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}
.attachment {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  max-width: min(100%, 270px);
  padding: 6px 7px 6px 8px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--shade);
}
.attachment > img {
  flex: 0 0 42px;
  width: 42px;
  height: 42px;
  border-radius: 8px;
  background: var(--soft);
  object-fit: cover;
}
.attachment-icon {
  display: grid;
  flex: 0 0 42px;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 8px;
  background: var(--soft);
  color: var(--primary);
}
.attachment-copy {
  display: flex;
  flex-direction: column;
  min-width: 0;
  line-height: 1.35;
}
.attachment-copy b {
  max-width: 168px;
  overflow: hidden;
  font-size: 12px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.attachment-copy small {
  overflow: hidden;
  color: var(--muted);
  font-size: 11px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.attachment-copy .attachment-meta {
  flex: 0 0 auto;
}
.attachment-copy .attachment-warning {
  color: var(--highlight);
}
.attachment-remove {
  padding: 5px;
  color: var(--muted);
}
.attachment-error {
  margin: 7px 0 0;
  color: #c0392b;
  font-size: 12px;
}
.attachment-consent {
  margin-top: 10px;
  padding: 10px 12px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--shade);
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}
.consent-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-width: 0;
}
.consent-status {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  min-width: 0;
  font-size: 12px;
}
.consent-pill {
  display: inline-flex;
  align-items: center;
  max-width: 100%;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11px;
  line-height: 1.5;
  overflow-wrap: anywhere;
}
.consent-pill.local {
  background: var(--soft);
  color: var(--primary);
}
.consent-pill.granted {
  background: #e6f4ea;
  color: #1e6b3a;
}
.consent-pill.cancelled {
  background: #fdecea;
  color: #a63228;
}
.consent-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  min-width: 0;
}
.consent-btn {
  padding: 4px 9px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--paper);
  color: var(--body);
  font-size: 12px;
  line-height: 1.4;
  cursor: pointer;
}
.consent-btn:hover:not(:disabled) {
  border-color: var(--primary);
  color: var(--primary);
}
.consent-btn.danger:hover:not(:disabled) {
  border-color: #c0392b;
  color: #c0392b;
}
.consent-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}
.consent-scope {
  padding-top: 8px;
  border-top: 1px solid var(--line);
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}
.consent-lead {
  margin: 0;
  color: var(--muted);
  font-size: 12px;
  line-height: 1.6;
}
.consent-options {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 8px;
}
.consent-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 9px 10px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--paper);
  min-width: 0;
}
.consent-item.disabled {
  opacity: 0.85;
}
.consent-item-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 600;
  color: var(--ink);
}
.consent-item-head small {
  font-weight: 400;
  color: var(--muted);
  font-size: 11px;
}
.consent-meta {
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 11px;
  line-height: 1.5;
}
.consent-meta > div {
  display: flex;
  gap: 6px;
  min-width: 0;
}
.consent-meta dt {
  flex: 0 0 auto;
  color: var(--muted);
  font-weight: 600;
}
.consent-meta dd {
  margin: 0;
  color: var(--body);
  min-width: 0;
  overflow-wrap: anywhere;
}
@media (max-width: 480px) {
  .consent-options {
    grid-template-columns: 1fr;
  }
  .consent-actions {
    width: 100%;
  }
  .consent-btn {
    flex: 1 1 auto;
    text-align: center;
  }
}
:global(:root[data-theme='night']) .consent-pill.granted {
  background: rgba(46, 160, 67, 0.2);
  color: #8ee5a1;
}
:global(:root[data-theme='night']) .consent-pill.cancelled {
  background: rgba(248, 81, 73, 0.2);
  color: #ff9b93;
}

.composer.drop-active {
  border-color: var(--primary);
  box-shadow:
    0 0 0 4px #7164ec22,
    0 8px 24px #6251cc22;
}
.drop-hint {
  position: absolute;
  inset: 0;
  z-index: 5;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border-radius: inherit;
  background: color-mix(in srgb, var(--paper) 88%, transparent);
  color: var(--primary);
  font-weight: 650;
  pointer-events: none;
}

.attach-btn:disabled {
  opacity: 0.55;
}
.spin {
  animation: attachment-spin 0.9s linear infinite;
}
@keyframes attachment-spin {
  to {
    transform: rotate(360deg);
  }
}
.attachment-panel {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.attachment-panel h3 {
  display: flex;
  align-items: center;
  gap: 8px;
}
.attachment-panel > p {
  margin: 0;
}
.attachment-gallery {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(112px, 1fr));
  gap: 10px;
}
.attachment-image {
  display: flex;
  flex-direction: column;
  gap: 5px;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--shade);
  text-decoration: none;
}
.attachment-image:hover {
  border-color: var(--primary);
}
.attachment-image img {
  width: 100%;
  height: 104px;
  background: var(--soft);
  object-fit: cover;
}
.attachment-image span {
  padding: 0 8px 7px;
  overflow: hidden;
  color: var(--body);
  font-size: 11px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.attachment-texts {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.attachment-text {
  padding-top: 10px;
  border-top: 1px solid var(--line);
}
.attachment-text:first-child {
  padding-top: 0;
  border-top: 0;
}
.attachment-text .spread {
  align-items: baseline;
  gap: 8px;
}
.attachment-text a {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
  overflow: hidden;
  color: var(--body);
  font-size: 12px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.attachment-text small {
  flex: 0 0 auto;
  white-space: nowrap;
  font-size: 11px;
}
.attachment-text p {
  max-height: 8.8em;
  margin: 7px 0 0;
  padding-right: 4px;
  overflow: auto;
  color: var(--body);
  font-size: 13px;
  line-height: 1.75;
  white-space: pre-wrap;
}
.attachment-files {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.attachment-file {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  max-width: 100%;
  padding: 5px 8px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--shade);
  color: var(--body);
  font-size: 12px;
  text-decoration: none;
}
.attachment-file:hover {
  border-color: var(--primary);
  color: var(--primary);
}
@media (max-width: 640px) {
  .attachment {
    max-width: 100%;
  }
  .attachment-gallery {
    grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  }
}
@media (max-width: 407px) {
  .attach-btn span {
    display: none;
  }
}
:global(:root[data-theme='night']) .attachment-error {
  color: #ff9b93;
}
</style>
