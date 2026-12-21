<script setup>
import { ms, number, percent } from '../evaluationBoard.js'

defineProps({
  online: { type: Object, required: true },
  latest: { type: Object, default: null },
  bestArm: { type: Object, default: null },
})
</script>
<template>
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
</template>
<style scoped>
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
</style>