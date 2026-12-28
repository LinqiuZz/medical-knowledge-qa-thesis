<script setup>
import { computed } from 'vue'
import { batchSummary } from './admin-state.js'

const props = defineProps({
  result: { type: Object, required: true },
  createdMeta: { type: Object, default: () => ({}) },
  createdLabel: { type: String, default: '已创建' },
})
const summary = computed(() => batchSummary(props.result || {}))
</script>

<template>
  <div class="batch-outcome">
    <div class="row batch-counts" aria-label="批次计数">
      <span><b data-batch-count="created">{{ summary.createdCount }}</b> {{ createdLabel }}</span>
      <span><b data-batch-count="rejected">{{ summary.rejectedCount }}</b> 已拒绝</span>
      <span><b data-batch-count="skipped">{{ summary.skippedCount }}</b> 已跳过</span>
    </div>
    <p v-if="!summary.total" class="muted">批次结果为空（没有创建、拒绝或跳过项）。</p>
    <div v-if="summary.createdCount" class="batch-section">
      <h4>已创建</h4>
      <ul class="batch-items">
        <li v-for="id in summary.ids" :key="id">
          <span v-if="createdMeta[id]">{{ createdMeta[id].source }} <small>v{{ createdMeta[id].version }}</small></span>
          <span v-else>修订</span>
          <code class="digest" :title="id">{{ id }}</code>
        </li>
      </ul>
    </div>
    <div v-if="summary.rejectedCount" class="batch-section">
      <h4>已拒绝</h4>
      <ul class="batch-items">
        <li v-for="row in summary.rejected" :key="row.source">
          <b>{{ row.source }}</b>
          <span v-for="reason in row.reasons" :key="reason.code" class="reason">
            {{ reason.label }} <code>{{ reason.code }}</code>
          </span>
          <span v-if="!row.reasons.length" class="reason">未提供原因</span>
        </li>
      </ul>
    </div>
    <div v-if="summary.skippedCount" class="batch-section">
      <h4>已跳过</h4>
      <ul class="batch-items">
        <li v-for="row in summary.skipped" :key="row.source">
          <b>{{ row.source }}</b>
          <span class="reason">{{ row.label }} <code>{{ row.reason }}</code></span>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.batch-outcome {
  border-top: 1px solid var(--line);
  margin-top: 14px;
  padding-top: 12px;
}
.batch-counts {
  gap: 18px;
}
.batch-counts b {
  font-size: 21px;
  color: var(--teal);
}
.batch-section {
  margin-top: 14px;
}
.batch-section h4 {
  margin: 0 0 6px;
}
.batch-items {
  margin: 0;
  padding-left: 20px;
}
.batch-items li {
  margin: 7px 0;
}
.batch-items b {
  margin-right: 8px;
}
.reason {
  display: inline-block;
  margin: 2px 10px 2px 0;
}
.digest {
  display: block;
  max-width: 100%;
  overflow-wrap: anywhere;
  font-size: 11px;
  color: var(--muted);
}
</style>
