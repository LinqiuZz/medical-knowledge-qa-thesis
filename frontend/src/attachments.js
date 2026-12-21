export const MAX_FILES = 5
export const MAX_BYTES = 50 * 1024 * 1024
export const ACCEPT =
  '.png,.jpg,.jpeg,.webp,.gif,.pdf,.docx,.txt,.md,.markdown,.csv,.json,image/png,image/jpeg,image/webp,image/gif'
export const EXTENSIONS = new Set([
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
export const MIME_EXTENSIONS = {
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

export function suffix(name) {
  const dot = name.lastIndexOf('.')
  return dot >= 0 ? name.slice(dot + 1).toLowerCase() : ''
}

export function uploadName(file) {
  const name = file?.name || '附件'
  if (EXTENSIONS.has(suffix(name))) return name
  const fallback = MIME_EXTENSIONS[file?.type]
  return fallback ? `${name}.${fallback}` : null
}

export function sizeLabel(size) {
  if (!Number.isFinite(size)) return ''
  if (size < 1024) return size + ' B'
  if (size < 1024 * 1024) return Math.max(1, Math.round(size / 1024)) + ' KB'
  return (size / 1024 / 1024).toFixed(1) + ' MB'
}

export function attachmentKind(file, name) {
  return file?.type?.startsWith('image/') ||
    ['png', 'jpg', 'jpeg', 'webp', 'gif'].includes(suffix(name))
    ? 'image'
    : 'document'
}

export function prepareAttachment(file, count, options = {}) {
  const maxFiles = options.maxFiles ?? MAX_FILES
  const maxBytes = options.maxBytes ?? MAX_BYTES
  const label = file?.name || '附件'
  if (count >= maxFiles) {
    return { ok: false, full: true, error: `最多添加 ${maxFiles} 个附件。` }
  }
  if (file.size > maxBytes) {
    return { ok: false, error: `单个附件不能超过 50 MB：${label}` }
  }
  if (file.size === 0) {
    return { ok: false, error: `附件内容为空：${label}` }
  }
  const name = uploadName(file)
  if (!name) {
    return { ok: false, error: `暂不支持该文件类型：${label}` }
  }
  return {
    ok: true,
    temp: {
      key:
        options.key ??
        `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      name,
      size: file.size,
      kind: attachmentKind(file, name),
      uploading: true,
    },
  }
}

export function attachmentPayload(list) {
  return (list || []).map((item) => ({
    id: item.id,
    name: item.name,
    kind: item.kind,
    url: item.url,
    size: item.size,
  }))
}

export function attachmentRequestPath(cloud) {
  return '/api/attachments' + (cloud ? '' : '?semantic=false')
}

export function replaceAttachment(list, key, patch) {
  return list.map((item) => (item.key === key ? patch : item))
}

export function dropAttachment(list, key) {
  return list.filter((item) => item.key !== key)
}

export function attachmentCountLabel(count, maxFiles = MAX_FILES) {
  return count ? ` ${count}/${maxFiles}` : ''
}