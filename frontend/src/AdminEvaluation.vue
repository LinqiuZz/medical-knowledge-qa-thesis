<script setup>
import './admin-layout.css'
import { computed, onMounted, ref } from 'vue'
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Download,
  ExternalLink,
  Gauge,
  RefreshCw,
  TriangleExclamationPoint,
} from '@lucide/vue'
import { getCoreRowModel, getSortedRowModel, useVueTable } from '@tanstack/vue-table'
import { api, download, fail, labels } from './service.js'

const data = ref(null)
const loading = ref(false)
const error = ref('')
const online = computed(() => data.value?.online || {})
const report = computed(
  () => data.value?.offline?.report || { available: false, latest: null, history: [] },
)
const latest = computed(() => report.value.latest)
const scores = computed(() => data.value?.offline?.scores?.scores || [])
const scoreStatus = computed(() => data.value?.offline?.scores?.status || 'disabled')
const arms = computed(() => {
  if (!latest.value?.arms) return []
  const entries = Object.entries(latest.value.arms)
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
})
const bestArm = computed(() => arms.value.find((arm) => arm.best) || arms.value[0])
const nodeRows = computed(() => {
  const order = {
    screen: 0,
    plan: 1,
    prepare: 2,
    retrieve: 3,
    retry: 4,
    collect: 5,
    assemble: 6,
  }
  return [...(online.value.nodes || [])].sort(
    (a, b) => (order[a.name] ?? 99) - (order[b.name] ?? 99),
  )
})
const routeLabels = {
  rag: 'BM25 RAG',
  sag: 'Neo4j SAG',
  hybrid: 'RAG + 图谱',
  auto: '自动选路',
  unknown: '未记录',
}
const decisionLabels = {
  trained: '本地训练模型',
  local: '本地规则',
  jev: 'JEV',
  manual: '手动指定',
  none: '未记录',
}
const vectorLabels = {
  not_used: '未启用向量',
  ready: '索引就绪',
  partial: '索引不完整',
  not_indexed: '索引未建立',
  unavailable: '向量不可用',
  disabled: '向量未配置',
  empty: '向量无结果',
  unknown: '未记录',
}
const nodeStatus = { ok: '正常', error: '错误', unknown: '未记录' }
const generatorLabels = {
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
const percent = (value) => (value == null ? '—' : (value * 100).toFixed(1) + '%')
const number = (value) => (value == null ? '—' : Number(value).toLocaleString('zh-CN'))
const ms = (value) => (value == null ? '—' : Number(value).toFixed(1) + ' ms')
const status = (value) => labels[value] || value || '未知'
const route = (value) => routeLabels[value] || value || '未知'
const decision = (value) => decisionLabels[value] || value || '未知'
const vector = (value) => vectorLabels[value] || value || '未使用'
const generator = (value) => generatorLabels[value] || value || '未记录'
const time = (value) => {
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
const traceUrl = (id) =>
  online.value.langfuse_url
    ? online.value.langfuse_url +
      '/project/' +
      (online.value.project || 'heartqa') +
      '/traces/' +
      id
    : ''
const generations = computed(() =>
  Object.entries(online.value.generations || {}).map(([key, count]) => {
    const [kind, value] = key.split(':')
    const kinds = { material_status: '图像材料', answer_status: '图像回答' }
    return {
      key,
      title: (kinds[kind] || kind) + ' · ' + ({ observed: '正常', fallback: '回退', verified: '已核验' }[value] || value),
      count,
    }
  }),
)
const historyBest = (entry) => {
  const values = Object.values(entry.arms || {}).map((arm) => arm.summary.complete_rate)
  return values.length ? Math.max(...values) : null
}
const recentRows = computed(() => online.value.recent || [])
const recentSorting = ref([])
const recentTable = useVueTable({
  data: recentRows,
  columns: [
    { accessorKey: 'started_at', header: '时间', sortDescFirst: true },
    { accessorKey: 'trace_id', header: '追踪' },
    { accessorKey: 'status', header: '状态' },
    {
      id: 'path',
      header: '路径',
      accessorFn: (row) => (row.selected || []).map(route).join(' · '),
    },
    {
      accessorKey: 'elapsed_ms',
      header: '耗时',
      sortDescFirst: true,
      sortUndefined: 'last',
      meta: { num: true },
    },
    {
      accessorKey: 'citations',
      header: '引用',
      sortDescFirst: true,
      sortUndefined: 'last',
      meta: { num: true },
    },
    {
      accessorKey: 'nodes',
      header: '节点',
      sortDescFirst: true,
      sortUndefined: 'last',
      meta: { num: true },
    },
    { id: 'trace', header: '', enableSorting: false },
  ],
  getCoreRowModel: getCoreRowModel(),
  getSortedRowModel: getSortedRowModel(),
  state: {
    get sorting() {
      return recentSorting.value
    },
  },
  onSortingChange: (updater) => {
    recentSorting.value = typeof updater === 'function' ? updater(recentSorting.value) : updater
  },
  getRowId: (row) => row.trace_id,
})
const nodeSorting = ref([])
const nodeTable = useVueTable({
  data: nodeRows,
  columns: [
    { accessorKey: 'label', header: '节点' },
    { accessorKey: 'count', header: '调用', sortDescFirst: true, meta: { num: true } },
    {
      accessorKey: 'avg',
      header: '平均',
      sortDescFirst: true,
      sortUndefined: 'last',
      meta: { num: true },
    },
    {
      accessorKey: 'p95',
      header: 'P95',
      sortDescFirst: true,
      sortUndefined: 'last',
      meta: { num: true },
    },
    { id: 'status', header: '状态', enableSorting: false },
  ],
  getCoreRowModel: getCoreRowModel(),
  getSortedRowModel: getSortedRowModel(),
  state: {
    get sorting() {
      return nodeSorting.value
    },
  },
  onSortingChange: (updater) => {
    nodeSorting.value = typeof updater === 'function' ? updater(nodeSorting.value) : updater
  },
  getRowId: (row) => row.name,
})
async function load() {
  if (loading.value) return
  loading.value = true
  error.value = ''
  try {
    data.value = await api('/api/admin/evaluation/dashboard')
  } catch (e) {
    error.value = e.message
    fail(e)
  } finally {
    loading.value = false
  }
}
async function save(kind) {
  try {
    if (kind === 'csv') {
      await download('/api/admin/evaluation/export.csv', 'heartqa-independent-cases.csv')
    } else {
      await download('/api/admin/evaluation/report', 'heartqa-independent-report.json')
    }
  } catch (e) {
    fail(e)
  }
}
onMounted(load)
</script>
<template>
  <div class="board stack management">
    <div class="heading spread">
      <div>
        <h1><Gauge :size="28" />评测看板</h1>
        <p>在线问答、LangGraph 节点与独立多跳对照。仅管理员可见。</p>
      </div>
      <div class="row">
        <button type="button" :disabled="loading" @click="load">
          <RefreshCw :size="15" :class="{ spin: loading }" />刷新
        </button>
        <button type="button" :disabled="!latest" @click="save('json')">
          <Download :size="15" />导出 JSON
        </button>
        <button type="button" :disabled="!latest" @click="save('csv')">
          <Download :size="15" />导出 CSV
        </button>
      </div>
    </div>

    <div v-if="error" class="panel error">
      <TriangleExclamationPoint :size="18" /><span>{{ error }}</span>
      <button type="button" @click="load">重试</button>
    </div>
    <div v-if="loading && !data" class="loading">正在汇总评测记录…</div>

    <template v-else-if="data">
      <section class="cards" aria-label="核心指标">
        <div class="metric">
          <span>在线问答</span>
          <b>{{ online.available ? number(online.total) : '—' }}</b>
          <small v-if="online.available"
            >已隔离 {{ number(online.synthetic_excluded) }} 条合成评测</small
          >
          <small v-else>Langfuse：{{ online.status }}</small>
        </div>
        <div class="metric">
          <span>回答完成率</span>
          <b>{{ online.available ? percent(online.answer_rate) : '—' }}</b>
          <small>{{ online.available ? 'answered / 在线问答' : '需要本机 Langfuse' }}</small>
        </div>
        <div class="metric">
          <span>端到端 P95</span>
          <b>{{ online.available ? ms(online.latency?.p95) : '—' }}</b>
          <small>{{ online.available ? '全部在线路由' : '按根节点耗时' }}</small>
        </div>
        <div class="metric">
          <span>节点调用</span>
          <b>{{ online.available ? number(online.nodes_total) : '—' }}</b>
          <small
            >{{ online.available ? number(online.traces_with_nodes) : '—' }} 条问答含真实子
            span</small
          >
        </div>
        <div class="metric accent">
          <span>独立多跳最佳完整率</span>
          <b>{{ latest ? percent(bestArm?.summary?.complete_rate) : '—' }}</b>
          <small>{{ latest ? bestArm?.label : '尚未生成正式报告' }}</small>
        </div>
        <div class="metric">
          <span>独立题集</span>
          <b>{{ latest ? number(latest.dataset.question_count) : '—' }}</b>
          <small>{{ latest ? latest.dataset.label : '等待运行评测' }}</small>
        </div>
      </section>

      <section class="panel">
        <div class="spread section-head">
          <div>
            <h2>在线运行</h2>
            <p class="muted">来自本机 Langfuse 的根追踪元数据，不读取问题与回答正文。</p>
          </div>
          <span class="tag" :class="{ warn: !online.available }"
            >{{ online.available ? 'Langfuse 已连接' : 'Langfuse 未连接' }}</span
          >
        </div>
        <template v-if="online.available">
          <p class="muted">
            抽样 {{ number(online.sampled) }} 条根记录，排除合成评测
            {{ number(online.synthetic_excluded) }} 条；当前统计 {{ number(online.total) }}
            条，其中升级前或无来源标记 {{ number(online.unmarked) }} 条。{{
              online.truncated ? '已达到单次读取上限，请优先查看最近记录。' : '未达到读取上限。'
            }}
          </p>
          <div class="split sections">
            <div>
              <h3>回答状态</h3>
              <div class="chips">
                <span v-for="(count, key) in online.status_counts" :key="key" class="chip">
                  {{ status(key) }} <b>{{ number(count) }}</b>
                </span>
                <small v-if="!Object.keys(online.status_counts || {}).length">暂无问答</small>
              </div>
            </div>
            <div>
              <h3>检索路径</h3>
              <div class="chips">
                <span v-for="(count, key) in online.routes" :key="key" class="chip">
                  {{ route(key) }} <b>{{ number(count) }}</b>
                </span>
                <small v-if="!Object.keys(online.routes || {}).length">暂无路径</small>
              </div>
            </div>
            <div>
              <h3>选路来源</h3>
              <div class="chips">
                <span v-for="(count, key) in online.decisions" :key="key" class="chip">
                  {{ decision(key) }} <b>{{ number(count) }}</b>
                </span>
              </div>
            </div>
            <div>
              <h3>生成器</h3>
              <div class="chips">
                <span v-for="(count, key) in online.generators" :key="key" class="chip">
                  {{ generator(key) }} <b>{{ number(count) }}</b>
                </span>
                <small v-if="!Object.keys(online.generators || {}).length">暂无记录</small>
              </div>
            </div>
            <div>
              <h3>降级与回退</h3>
              <div class="chips">
                <span v-for="(count, key) in online.vectors" :key="key" class="chip">
                  {{ vector(key) }} <b>{{ number(count) }}</b>
                </span>
                <span class="chip">换路/回退 <b>{{ number(online.fallback) }}</b></span>
                <span v-for="item in generations" :key="item.key" class="chip">
                  {{ item.title }} <b>{{ number(item.count) }}</b>
                </span>
              </div>
            </div>
          </div>

          <div class="subhead">
            <h3>最近问答</h3>
            <small>只显示结果和耗时；可跳转到本机 Langfuse 查看追踪。</small>
          </div>
          <div class="table-wrap">
            <table class="table">
              <thead>
                <tr>
                  <th
                    v-for="header in recentTable.getHeaderGroups()[0].headers"
                    :key="header.id"
                    :class="header.column.columnDef.meta?.num ? 'num' : undefined"
                    :aria-sort="
                      header.column.getIsSorted() === 'asc'
                        ? 'ascending'
                        : header.column.getIsSorted() === 'desc'
                          ? 'descending'
                          : undefined
                    "
                  >
                    <button
                      v-if="header.column.getCanSort()"
                      type="button"
                      class="sort-button"
                      @click="header.column.toggleSorting()"
                    >
                      {{ header.column.columnDef.header }}
                      <ArrowUp v-if="header.column.getIsSorted() === 'asc'" :size="12" />
                      <ArrowDown v-else-if="header.column.getIsSorted() === 'desc'" :size="12" />
                      <ArrowUpDown v-else :size="12" />
                    </button>
                    <template v-else>{{ header.column.columnDef.header }}</template>
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in recentTable.getRowModel().rows" :key="row.id">
                  <td>{{ time(row.original.started_at) }}</td>
                  <td><code>{{ row.original.trace_id.slice(0, 8) }}</code></td>
                  <td>{{ status(row.original.status) }}</td>
                  <td>{{ (row.original.selected || []).map(route).join(' · ') || '—' }}</td>
                  <td class="num">{{ ms(row.original.elapsed_ms) }}</td>
                  <td class="num">{{ number(row.original.citations) }}</td>
                  <td class="num">{{ number(row.original.nodes) }}</td>
                  <td class="link-cell">
                    <a
                      v-if="traceUrl(row.original.trace_id)"
                      :href="traceUrl(row.original.trace_id)"
                      target="_blank"
                      rel="noopener"
                      title="在本机 Langfuse 打开追踪"
                      ><ExternalLink :size="14"
                    /></a>
                  </td>
                </tr>
                <tr v-if="!recentTable.getRowModel().rows.length">
                  <td colspan="8" class="empty">暂无在线问答记录</td>
                </tr>
              </tbody>
            </table>
          </div>
          <template v-if="online.failed.length">
            <div class="subhead">
              <h3>最近未完成</h3>
              <small>降级或证据不足的在线请求，仅显示编号与状态。</small>
            </div>
            <div class="chips">
              <span v-for="item in online.failed" :key="item.trace_id" class="chip">
                <code>{{ item.trace_id.slice(0, 8) }}</code> · {{ status(item.status) }}
              </span>
            </div>
          </template>
        </template>
        <p v-else class="empty">
          未连接到本机 Langfuse（{{ online.status }}）。在线问答统计暂不可用，本地独立评测仍可查看。
        </p>
      </section>

      <section class="panel">
        <div class="spread section-head">
          <div>
            <h2>LangGraph 节点耗时</h2>
            <p class="muted">节点作为真实父子 span 写入 Langfuse；汇总读取根元数据中的安全指标。</p>
          </div>
          <span class="tag">{{ number(nodeRows.length) }} 类节点</span>
        </div>
        <div v-if="nodeRows.length" class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th
                  v-for="header in nodeTable.getHeaderGroups()[0].headers"
                  :key="header.id"
                  :class="header.column.columnDef.meta?.num ? 'num' : undefined"
                  :aria-sort="
                    header.column.getIsSorted() === 'asc'
                      ? 'ascending'
                      : header.column.getIsSorted() === 'desc'
                        ? 'descending'
                        : undefined
                  "
                >
                  <button
                    v-if="header.column.getCanSort()"
                    type="button"
                    class="sort-button"
                    @click="header.column.toggleSorting()"
                  >
                    {{ header.column.columnDef.header }}
                    <ArrowUp v-if="header.column.getIsSorted() === 'asc'" :size="12" />
                    <ArrowDown v-else-if="header.column.getIsSorted() === 'desc'" :size="12" />
                    <ArrowUpDown v-else :size="12" />
                  </button>
                  <template v-else>{{ header.column.columnDef.header }}</template>
                </th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in nodeTable.getRowModel().rows" :key="row.id">
                <td>
                  <b>{{ row.original.label }}</b>
                  <small class="code">{{ row.original.name }}</small>
                </td>
                <td class="num">{{ number(row.original.count) }}</td>
                <td class="num">{{ ms(row.original.avg) }}</td>
                <td class="num">{{ ms(row.original.p95) }}</td>
                <td>
                  <span
                    v-for="(count, key) in row.original.status"
                    :key="key"
                    class="chip"
                    :class="{ warn: key === 'error' }"
                  >
                    {{ nodeStatus[key] || status(key) }} <b>{{ number(count) }}</b>
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p v-else-if="online.available" class="empty">
          在线记录中尚无节点子 span。升级后新产生的问答会逐节点记录耗时。
        </p>
        <p v-else class="empty">Langfuse 未连接，节点统计暂不可用。</p>
      </section>

      <section class="panel">
        <div class="spread section-head">
          <div>
            <h2>独立多跳对照</h2>
            <p class="muted">
              同一批新题，固定题目与参考段落，比较四个检索方案。未启用任何重排。
            </p>
          </div>
          <span v-if="latest" class="tag">{{ latest.dataset.label }}</span>
          <span v-else class="tag warn">暂无报告</span>
        </div>
        <template v-if="latest">
          <p class="muted">
            题面、参考答案段落与来源在冻结后不再修改。题目由工程人员依据当前教学资料编写，
            未经过独立医学审稿；题集 SHA256 <code>{{ latest.dataset.digest.slice(0, 16) }}…</code>。
          </p>
          <div class="chips spec">
            <span class="chip">题目 <b>{{ latest.dataset.question_count }}</b></span>
            <span class="chip">轮次 <b>{{ latest.rounds }}</b></span>
            <span class="chip">候选上限 <b>{{ latest.settings.candidate_limit }}</b></span>
            <span class="chip">引用上限 <b>{{ latest.settings.limit }}</b></span>
            <span class="chip">生成器 <b>{{ latest.settings.generator }}</b></span>
            <span class="chip">重排 <b>{{ latest.settings.scorer === 'rules' ? '未启用' : latest.settings.scorer }}</b></span>
          </div>
          <div class="table-wrap">
            <table class="table">
              <thead>
                <tr>
                  <th>检索方案</th>
                  <th>两跳完整</th>
                  <th>三跳完整</th>
                  <th>整体完整率</th>
                  <th class="num">证据覆盖</th>
                  <th class="num">引用精确</th>
                  <th class="num">P50</th>
                  <th class="num">P95</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="arm in arms" :key="arm.key" :class="{ best: arm.best }">
                  <td>
                    <b>{{ arm.label }}</b>
                    <small class="code">{{ arm.mode }}{{ arm.semantic ? ' + vector' : '' }}</small>
                  </td>
                  <td>
                    {{ arm.summary.by_hops['2'].complete }}/{{ arm.summary.by_hops['2'].total }}
                  </td>
                  <td>
                    {{ arm.summary.by_hops['3'].complete }}/{{ arm.summary.by_hops['3'].total }}
                  </td>
                  <td class="bar-cell">
                    <progress
                      :value="arm.summary.complete_rate"
                      max="1"
                      :aria-label="arm.label + '完整率'"
                    ></progress>
                    <b>{{ percent(arm.summary.complete_rate) }}</b>
                  </td>
                  <td class="num">{{ percent(arm.summary.evidence_recall) }}</td>
                  <td class="num">{{ percent(arm.summary.citation_precision) }}</td>
                  <td class="num">{{ ms(arm.summary.request_ms?.p50) }}</td>
                  <td class="num">{{ ms(arm.summary.request_ms?.p95) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p class="muted footnote">
            完整回答要求状态为 answered、引用摘要与原文版本校验通过、且覆盖全部预期支持段落。
            参考集合按冻结 JSON 严格匹配，同义终点替代段落按缺失计。证据覆盖与引用精确率按题
            平均；无引用记零。请求耗时含 HTTP 往返。
          </p>
          <details class="failures">
            <summary>未答全明细（{{ latest.missing.length }} 条）</summary>
            <div v-for="arm in arms" :key="arm.key" class="failure-group">
              <h4>
                {{ arm.label }}
                <small>{{ arm.failed.length }} / {{ arm.summary.total }} 未答全</small>
              </h4>
              <p v-if="!arm.failed.length" class="muted">全部答全。</p>
              <p v-for="row in arm.failed" :key="row.id" class="failure">
                <b>{{ row.id }}</b> · {{ status(row.status) }} · {{ row.question }}
                <small v-if="row.missing.length">缺失：{{ row.missing.join('、') }}</small>
                <small v-if="row.extra.length">额外：{{ row.extra.join('、') }}</small>
              </p>
            </div>
          </details>
        </template>
        <p v-else class="empty">
          尚未生成独立多跳评测报告。运行
          <code>python -m benchmarks.independent_eval</code> 后刷新。
        </p>
      </section>

      <div class="split sections">
        <section class="panel">
          <div class="spread section-head">
            <div>
              <h2>Langfuse 离线评分</h2>
              <p class="muted">本机 offline-eval 环境的 Scores 汇总。</p>
            </div>
            <span class="tag" :class="{ warn: scoreStatus !== 'configured' }">{{ scoreStatus }}</span>
          </div>
          <div v-if="scores.length" class="table-wrap">
            <table class="table compact">
              <thead>
                <tr>
                  <th>评分</th>
                  <th>组</th>
                  <th class="num">数量</th>
                  <th class="num">均值</th>
                  <th class="num">P95</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="score in scores" :key="score.name">
                  <td><code>{{ score.name }}</code></td>
                  <td>{{ score.group === 'independent' ? '独立多跳' : '历史实验' }}</td>
                  <td class="num">{{ number(score.n) }}</td>
                  <td class="num">{{ number(score.avg) }}</td>
                  <td class="num">{{ number(score.p95) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p v-else class="empty">暂无离线评分，或 Langfuse 未连接。</p>
        </section>

        <section class="panel">
          <div class="spread section-head">
            <div>
              <h2>评测历史</h2>
              <p class="muted">本地保留最近 30 次独立评测摘要。</p>
            </div>
          </div>
          <div v-if="report.history.length" class="history">
            <div v-for="entry in report.history" :key="entry.generated_at" class="history-row">
              <time>{{ time(entry.generated_at) }}</time>
              <strong>{{ entry.dataset.label }}</strong>
              <small>{{ entry.rounds }} 轮 · 最佳 {{ percent(historyBest(entry)) }}</small>
            </div>
          </div>
          <p v-else class="empty">暂无历史记录。</p>
        </section>
      </div>

      <p class="privacy">
        {{ data.privacy }}
      </p>
    </template>
  </div>
</template>
<style scoped>
.board h1 {
  display: flex;
  align-items: center;
  gap: 10px;
}
.board h1 .lucide {
  color: var(--primary);
}
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 14px;
}
.metric {
  padding: 17px 19px;
  border: 1px solid var(--line);
  border-radius: 16px;
  background: var(--paper);
  box-shadow: var(--shadow);
  min-width: 0;
}
.metric span {
  color: var(--muted);
  font-size: 13px;
}
.metric b {
  display: block;
  margin: 5px 0 3px;
  color: var(--ink);
  font-size: 27px;
  font-variant-numeric: tabular-nums;
  line-height: 1.25;
}
.metric small {
  display: block;
  line-height: 1.5;
  overflow-wrap: anywhere;
}
.metric.accent {
  background: var(--tint);
  border-color: transparent;
}
.metric.accent b {
  color: var(--highlight);
}
.section-head {
  margin-bottom: 12px;
}
.section-head p {
  margin: 3px 0 0;
}
.sections {
  gap: 18px;
}
.split {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
  align-items: start;
}
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}
.chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 9px;
  border-radius: 7px;
  background: var(--shade);
  color: var(--body);
  font-size: 13px;
  line-height: 1.5;
}
.chip b {
  color: var(--ink);
  font-variant-numeric: tabular-nums;
}
.chip.warn {
  background: #fff4de;
  color: #9b5514;
}
.spec {
  margin: 12px 0;
}
.subhead {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  margin-top: 22px;
}
.subhead h3 {
  margin: 0;
}
.table-wrap {
  overflow-x: auto;
  margin-top: 10px;
}
.table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
  font-variant-numeric: tabular-nums;
}
.table th,
.table td {
  padding: 10px 11px;
  border-bottom: 1px solid var(--line);
  text-align: left;
  white-space: nowrap;
}
.table th {
  color: var(--muted);
  font-size: 12px;
  font-weight: 500;
}
.table th .sort-button {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  line-height: inherit;
  cursor: pointer;
}
.table th .sort-button:hover,
.table th[aria-sort] .sort-button {
  background: none;
  color: var(--primary);
}
.table .num {
  text-align: right;
}
.table tbody tr:last-child td {
  border-bottom: 0;
}
.table.compact th,
.table.compact td {
  padding: 8px 8px;
  font-size: 13px;
}
.table tbody tr.best {
  background: var(--mint);
}
.table tbody tr.best td:first-child {
  border-radius: 8px 0 0 8px;
}
.table tbody tr.best td:last-child {
  border-radius: 0 8px 8px 0;
}
.bar-cell {
  min-width: 160px;
}
.bar-cell progress {
  width: 95px;
  height: 8px;
  margin-right: 8px;
  vertical-align: middle;
  accent-color: var(--green);
}
.code {
  display: block;
  color: var(--muted);
  font-family: Consolas, monospace;
  font-size: 11px;
}
.link-cell {
  text-align: right !important;
}
.link-cell a {
  color: var(--primary);
  display: inline-flex;
}
.empty {
  padding: 14px 0;
  color: var(--muted);
}
.error {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #9d2d2d;
  background: #fff1ef;
}
.error span {
  flex: 1;
}
.footnote {
  margin: 9px 0 0;
  line-height: 1.7;
}
.failures {
  margin-top: 17px;
}
.failures summary {
  cursor: pointer;
  color: var(--primary);
  font-weight: 600;
}
.failure-group {
  margin-top: 16px;
}
.failure-group h4 {
  display: flex;
  align-items: baseline;
  gap: 10px;
  margin: 0 0 5px;
  font-size: 14px;
}
.failure {
  margin: 5px 0;
  line-height: 1.65;
}
.failure small {
  display: inline-block;
  margin-left: 8px;
}
.history {
  display: grid;
  gap: 2px;
}
.history-row {
  display: grid;
  grid-template-columns: 96px minmax(0, 1fr) auto;
  gap: 10px;
  align-items: baseline;
  padding: 9px 0;
  border-bottom: 1px solid var(--line);
}
.history-row:last-child {
  border-bottom: 0;
}
.history-row time {
  color: var(--muted);
  font-size: 12px;
  white-space: nowrap;
}
.history-row strong {
  font-size: 13px;
  font-weight: 600;
  overflow-wrap: anywhere;
}
.history-row small {
  white-space: nowrap;
}
.privacy {
  color: var(--muted);
  font-size: 12px;
  text-align: center;
  margin: 0;
}
code {
  font-family: Consolas, monospace;
  font-size: 0.92em;
}
.spin {
  animation: spin 0.9s linear infinite;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
@media (max-width: 980px) {
  .split {
    grid-template-columns: 1fr;
  }
}
@media (max-width: 620px) {
  .history-row {
    grid-template-columns: 75px minmax(0, 1fr);
  }
  .history-row small {
    grid-column: 2;
  }
  .board .heading .row button {
    flex: 1;
  }
}
</style>
