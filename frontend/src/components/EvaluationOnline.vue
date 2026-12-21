<script setup>
import { ExternalLink } from '@lucide/vue'
import { labels } from '../service.js'
import {
  decision,
  generator,
  ms,
  number,
  route,
  statusText,
  time,
  traceUrl,
  vector,
} from '../evaluationBoard.js'

const props = defineProps({
  online: { type: Object, required: true },
  generations: { type: Array, default: () => [] },
})
const status = (value) => statusText(value, labels)
const traceHref = (id) => traceUrl(props.online, id)
</script>
<template>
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
              <th>时间</th>
              <th>追踪</th>
              <th>状态</th>
              <th>路径</th>
              <th class="num">耗时</th>
              <th class="num">引用</th>
              <th class="num">节点</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in online.recent" :key="item.trace_id">
              <td>{{ time(item.started_at) }}</td>
              <td><code>{{ item.trace_id.slice(0, 8) }}</code></td>
              <td>{{ status(item.status) }}</td>
              <td>{{ item.selected.map(route).join(' · ') || '—' }}</td>
              <td class="num">{{ ms(item.elapsed_ms) }}</td>
              <td class="num">{{ number(item.citations) }}</td>
              <td class="num">{{ number(item.nodes) }}</td>
              <td class="link-cell">
                <a
                  v-if="traceHref(item.trace_id)"
                  :href="traceHref(item.trace_id)"
                  target="_blank"
                  rel="noopener"
                  title="在本机 Langfuse 打开追踪"
                  ><ExternalLink :size="14"
                /></a>
              </td>
            </tr>
            <tr v-if="!online.recent.length">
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
</template>
<style scoped>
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
.table .num {
  text-align: right;
}
.table tbody tr:last-child td {
  border-bottom: 0;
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
code {
  font-family: Consolas, monospace;
  font-size: 0.92em;
}
@media (max-width: 980px) {
  .split {
    grid-template-columns: 1fr;
  }
}
</style>