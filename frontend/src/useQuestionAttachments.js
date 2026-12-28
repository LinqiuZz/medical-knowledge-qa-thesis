import { computed, ref, shallowRef, watch } from 'vue'
import { account, api, health, notice } from './service.js'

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
export const ACCEPT =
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

export { sizeLabel, durationLabel, expiryFull, attachmentMetaLine }

export function useQuestionAttachments({ cloud, settings, pending, cancelActive, markInteraction }) {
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

  return {
    attachments, submittedAttachments, attachmentInput, attachError, uploading, attachmentLimits,
    maxFiles, maxBytes, effectiveTtlSeconds, effectiveAccountFiles, effectiveAccountBytes,
    effectiveUploadRate, consentState, consentPurposes, scopeOpen, attachmentPolicy,
    canConsentEmbedding, canConsentMultimodal, activeConsentSummary, resetConsent, togglePurpose,
    keepLocalMode, cancelConsent, loadAttachmentLimits, openPicker, addFiles, choose, paste, removeAttachment
  }
}
