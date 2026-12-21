<script setup>
import { labels } from '../service.js'
import { ms, nodeStatusLabels, number, statusText } from '../evaluationBoard.js'

defineProps({
  online: { type: Object, required: true },
  nodeRows: { type: Array, default: () => [] },
})
const status = (value) => statusText(value, labels)
</script>
<template>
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
            <th>节点</th>
            <th class="num">调用</th>
            <th class="num">平均</th>
            <th class="num">P95</th>
            <th>状态</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="node in nodeRows" :key="node.name">
            <td>
              <b>{{ node.label }}</b>
              <small class="code">{{ node.name }}</small>
            </td>
            <td class="num">{{ number(node.count) }}</td>
            <td class="num">{{ ms(node.avg) }}</td>
            <td class="num">{{ ms(node.p95) }}</td>
            <td>
              <span
                v-for="(count, key) in node.status"
                :key="key"
                class="chip"
                :class="{ warn: key === 'error' }"
              >
                {{ nodeStatusLabels[key] || status(key) }} <b>{{ number(count) }}</b>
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
</template>
<style scoped>
.section-head {
  margin-bottom: 12px;
}
.section-head p {
  margin: 3px 0 0;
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
.empty {
  padding: 14px 0;
  color: var(--muted);
}
</style>