<script setup>
import { historyBest, percent, time } from '../evaluationBoard.js'

defineProps({
  history: { type: Array, default: () => [] },
})
</script>
<template>
  <section class="panel">
    <div class="spread section-head">
      <div>
        <h2>评测历史</h2>
        <p class="muted">本地保留最近 30 次独立评测摘要。</p>
      </div>
    </div>
    <div v-if="history.length" class="history">
      <div v-for="entry in history" :key="entry.generated_at" class="history-row">
        <time>{{ time(entry.generated_at) }}</time>
        <strong>{{ entry.dataset.label }}</strong>
        <small>{{ entry.rounds }} 轮 · 最佳 {{ percent(historyBest(entry)) }}</small>
      </div>
    </div>
    <p v-else class="empty">暂无历史记录。</p>
  </section>
</template>
<style scoped>
.section-head {
  margin-bottom: 12px;
}
.section-head p {
  margin: 3px 0 0;
}
.empty {
  padding: 14px 0;
  color: var(--muted);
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
@media (max-width: 620px) {
  .history-row {
    grid-template-columns: 75px minmax(0, 1fr);
  }
  .history-row small {
    grid-column: 2;
  }
}
</style>