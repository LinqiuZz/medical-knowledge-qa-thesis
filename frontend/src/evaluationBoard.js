export const routeLabels = {
  rag: 'BM25 RAG',
  sag: 'Neo4j SAG',
  hybrid: 'RAG + 图谱',
  auto: '自动选路',
  unknown: '未记录',
}
export const decisionLabels = {
  trained: '本地训练模型',
  local: '本地规则',
  jev: 'JEV',
  manual: '手动指定',
  none: '未记录',
}
export const vectorLabels = {
  not_used: '未启用向量',
  ready: '索引就绪',
  partial: '索引不完整',
  not_indexed: '索引未建立',
  unavailable: '向量不可用',
  disabled: '向量未配置',
  empty: '向量无结果',
  unknown: '未记录',
}
export const nodeStatusLabels = { ok: '正常', error: '错误', unknown: '未记录' }
export const generatorLabels = {
  extract: '抽取式',
  extract_verified_summary: '抽取摘要（已核验）',
  ollama: 'Ollama',
  lora: 'LoRA',
  lora_verified: 'LoRA（已核验）',
  lingshu: 'Lingshu',
  lingshu_verified: 'Lingshu（已核验）',
  none: '未生成',
  unknown: '未记录',
}

export const percent = (value) => (value == null ? '—' : (value * 100).toFixed(1) + '%')
export const number = (value) => (value == null ? '—' : Number(value).toLocaleString('zh-CN'))
export const ms = (value) => (value == null ? '—' : Number(value).toFixed(1) + ' ms')
export const statusText = (value, labels = {}) => labels[value] || value || '未知'
export const route = (value) => routeLabels[value] || value || '未知'
export const decision = (value) => decisionLabels[value] || value || '未知'
export const vector = (value) => vectorLabels[value] || value || '未使用'
export const generator = (value) => generatorLabels[value] || value || '未记录'
export const time = (value) => {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat('zh-CN', {
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }).format(date)
}
export const traceUrl = (online, id) =>
  online?.langfuse_url
    ? online.langfuse_url +
      '/project/' +
      (online.project || 'heartqa') +
      '/traces/' +
      id
    : ''
export const scoreGroup = (group) => (group === 'independent' ? '独立多跳' : '历史实验')

export function buildGenerations(online) {
  return Object.entries(online?.generations || {}).map(([key, count]) => {
    const [kind, value] = key.split(':')
    const kinds = { material_status: '图像材料', answer_status: '图像回答' }
    return {
      key,
      title:
        (kinds[kind] || kind) +
        ' · ' +
        ({ observed: '正常', fallback: '回退', verified: '已核验' }[value] || value),
      count,
    }
  })
}

export function buildArms(latest) {
  if (!latest?.arms) return []
  const entries = Object.entries(latest.arms)
  const max = Math.max(...entries.map(([, arm]) => arm.summary.complete))
  return entries.map(([key, arm]) => ({
    key,
    label: arm.label,
    mode: arm.mode,
    semantic: arm.semantic,
    detail: arm.detail,
    summary: arm.summary,
    best: max > 0 && arm.summary.complete === max,
    failed: (arm.questions || []).filter((row) => !row.complete),
  }))
}

export function pickBestArm(arms) {
  return arms.find((arm) => arm.best) || arms[0]
}

export function sortNodeRows(online) {
  const order = {
    screen: 0,
    plan: 1,
    prepare: 2,
    retrieve: 3,
    retry: 4,
    collect: 5,
    assemble: 6,
  }
  return [...(online?.nodes || [])].sort(
    (a, b) => (order[a.name] ?? 99) - (order[b.name] ?? 99),
  )
}

export function historyBest(entry) {
  const values = Object.values(entry?.arms || {}).map((arm) => arm.summary.complete_rate)
  return values.length ? Math.max(...values) : null
}