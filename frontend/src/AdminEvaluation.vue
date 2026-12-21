<script setup>
import { computed, onMounted, ref } from 'vue'
import { Download, Gauge, RefreshCw, TriangleExclamationPoint } from '@lucide/vue'
import { api, download, fail, notice } from './service.js'
import {
  buildArms,
  buildGenerations,
  pickBestArm,
  sortNodeRows,
} from './evaluationBoard.js'
import EvaluationMetrics from './components/EvaluationMetrics.vue'
import EvaluationOnline from './components/EvaluationOnline.vue'
import EvaluationNodes from './components/EvaluationNodes.vue'
import EvaluationReport from './components/EvaluationReport.vue'
import EvaluationScores from './components/EvaluationScores.vue'
import EvaluationHistory from './components/EvaluationHistory.vue'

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
const arms = computed(() => buildArms(latest.value))
const bestArm = computed(() => pickBestArm(arms.value))
const nodeRows = computed(() => sortNodeRows(online.value))
const generations = computed(() => buildGenerations(online.value))
async function load() {
  if (loading.value) return
  loading.value = true
  error.value = ''
  try {
    data.value = await api('/api/admin/evaluation/dashboard')
    notice('')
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
  <div class="board stack">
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
      <EvaluationMetrics :online="online" :latest="latest" :best-arm="bestArm" />
      <EvaluationOnline :online="online" :generations="generations" />
      <EvaluationNodes :online="online" :node-rows="nodeRows" />
      <EvaluationReport :latest="latest" :arms="arms" />
      <div class="split sections">
        <EvaluationScores :scores="scores" :score-status="scoreStatus" />
        <EvaluationHistory :history="report.history" />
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
.split {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
  align-items: start;
}
.sections {
  gap: 18px;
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
.privacy {
  color: var(--muted);
  font-size: 12px;
  text-align: center;
  margin: 0;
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
  .board .heading .row button {
    flex: 1;
  }
}
</style>