/** Pure labels and batch summaries for the admin source-approval screens. */

import { withRetries } from './request.js'

export const REASON_LABELS = {
  source_mismatch: '来源编号与声明不一致',
  source_type: '来源类型不在允许范围',
  license_scope: '授权范围说明缺失或无效',
  no_publication_right: '未允许公开发布',
  edition: '缺少版次或版本说明',
  responsible: '缺少来源责任人',
  review_status: '契约审核状态无效',
  unreviewed: '来源契约尚未审核通过',
  reviewer: '缺少审核人',
  version_conflict: '内容版本冲突（摘要与已审核版本不一致）',
  invalid_provenance: '段落出处编号无效',
  missing_provenance: '段落缺少出处位置',
  duplicate_source_in_batch: '同一批次中来源重复',
  unregistered_contract: '来源契约尚未登记',
  already_published: '与已发布版本相同，已跳过',
}

export const JOB_STATES = {
  queued: '排队中',
  running: '执行中',
  succeeded: '已完成',
  failed: '失败',
}

export const JOB_KIND_LABELS = { graph: '同步 Neo4j', vectors: '构建向量', import: '导入草稿' }

export const JOB_ERROR_LABELS = {
  internal: '任务异常，请检查服务日志',
  revision_conflict: '来源版本冲突，整批未导入',
  graph_unavailable: '图谱连接失败',
  embedding_failed: '向量模型不可用',
}

export function reasonLabel(code) {
  return REASON_LABELS[code] || `未识别原因（${code || 'unknown'}）`
}

export function reasonList(value) {
  if (Array.isArray(value)) return value.filter(Boolean)
  if (typeof value === 'string' && value) return [value]
  return []
}

export function rollbackable(state) {
  return state === 'withdrawn' || state === 'superseded'
}

export function parseDraftBatch(text) {
  let parsed
  try {
    parsed = JSON.parse(text)
  } catch {
    throw Error('请检查草稿 JSON 格式。')
  }
  const rows = Array.isArray(parsed) ? parsed : parsed?.drafts
  if (!Array.isArray(rows) || !rows.length || rows.length > 20) {
    throw Error('请提供 1 至 20 份草稿的 JSON 数组。')
  }
  return rows.map((item) =>
    item && typeof item === 'object' && item.article ? item : { article: item, base_revision: null },
  )
}

export function batchSummary(result = {}) {
  const ids = Array.isArray(result.drafts) ? result.drafts : Array.isArray(result.created) ? result.created : []
  const rejected = Object.entries(result.rejected || {}).map(([source, reasons]) => ({
    source,
    reasons: reasonList(reasons).map((code) => ({ code, label: reasonLabel(code) })),
  }))
  const skipped = Object.entries(result.skipped || {}).map(([source, reason]) => ({
    source,
    reason,
    label: reasonLabel(reason),
  }))
  return {
    ids,
    createdCount: ids.length,
    rejected,
    rejectedCount: rejected.length,
    skipped,
    skippedCount: skipped.length,
    total: ids.length + rejected.length + skipped.length,
  }
}

/**
 * Resolve created revision ids to the labels BatchOutcome renders. Transient
 * lookups get one retry; anything still missing is reported in `failed` so the
 * panel can offer an explicit retry instead of silently showing only an id.
 */
export async function collectRevisionMeta(ids, load, { signal, attempts = 2, base = 150 } = {}) {
  const entries = await Promise.all(
    ids.map(async (id) => {
      try {
        const revision = await withRetries(() => load(id, signal), { attempts, signal, base })
        return [id, { source: revision.source, version: revision.version, title: revision.article?.title }]
      } catch {
        return [id, null]
      }
    }),
  )
  return {
    meta: Object.fromEntries(entries.filter(([, value]) => value)),
    failed: entries.filter(([, value]) => !value).map(([id]) => id),
  }
}

/** Read the picked JSON file as text and always reset the input for re-picking. */
export async function readPickedFile(event) {
  const file = event.target.files?.[0]
  if (!file) return null
  try {
    return await file.text()
  } finally {
    event.target.value = ''
  }
}

/** Return what a terminal job result means, including the empty-result case. */
export function jobResultSummary(job) {
  if (!job || job.state !== 'succeeded') return null
  const result = job.result
  if (!result || typeof result !== 'object' || !Object.keys(result).length) {
    return { empty: true, text: '任务已完成，但返回结果为空。' }
  }
  if (Array.isArray(result.drafts)) {
    const summary = batchSummary(result)
    return {
      ...summary,
      import: true,
      empty: summary.total === 0,
      text: summary.total === 0 ? '任务已完成，但导入结果为空（0 创建 / 0 拒绝 / 0 跳过）。' : '',
    }
  }
  if (Number.isFinite(result.synchronized_revisions)) {
    return {
      empty: false,
      text: `已同步 ${result.synchronized_revisions} 个版本`,
    }
  }
  if (Array.isArray(result.indexes)) {
    return { empty: false, text: `已构建 ${result.indexes.length} 个索引` }
  }
  return { empty: true, text: '任务已完成，但返回结果为空。' }
}
