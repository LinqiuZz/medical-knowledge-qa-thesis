<script setup>
import { number, scoreGroup } from '../evaluationBoard.js'

defineProps({
  scores: { type: Array, default: () => [] },
  scoreStatus: { type: String, default: 'disabled' },
})
</script>
<template>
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
            <td>{{ scoreGroup(score.group) }}</td>
            <td class="num">{{ number(score.n) }}</td>
            <td class="num">{{ number(score.avg) }}</td>
            <td class="num">{{ number(score.p95) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-else class="empty">暂无离线评分，或 Langfuse 未连接。</p>
  </section>
</template>
<style scoped>
.section-head {
  margin-bottom: 12px;
}
.section-head p {
  margin: 3px 0 0;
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
.table.compact th,
.table.compact td {
  padding: 8px 8px;
  font-size: 13px;
}
.empty {
  padding: 14px 0;
  color: var(--muted);
}
code {
  font-family: Consolas, monospace;
  font-size: 0.92em;
}
</style>