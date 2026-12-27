<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { api, notice } from './service.js'
import { createScope, isAbortError, retryDelay, withRetries } from './request.js'
import { JOB_STATES as states, JOB_KIND_LABELS as names, JOB_ERROR_LABELS as errors, jobResultSummary, parseDraftBatch, collectRevisionMeta, readPickedFile } from './admin-state.js'
import { CollapsibleRoot, CollapsibleContent, CollapsibleTrigger } from 'reka-ui'
import { ChevronDown } from '@lucide/vue'
import BatchOutcome from './BatchOutcome.vue'

const emit = defineEmits(['changed'])
const scope = createScope()
const jobsChannel = scope.channel()
const submitChannel = scope.channel()
const metaChannel = scope.channel()
let pollTimer = null
let cooldownTimer = null
let cooldownEnd = 0
let pollFailures = 0

const jobs = ref([])
const loaded = ref(false)
const loading = ref(false)
const refreshing = ref(false)
const initialError = ref('')
const pollError = ref('')
const paused = ref(false)
const busy = ref(false)
const submitError = ref('')
const cooldown = ref(0)
const draftText = ref('')
const fileInput = ref()
const createdMeta = ref({})
const metaFailed = ref([])
const metaBusy = ref(false)

const isActive = (job) => job.state === 'queued' || job.state === 'running'
const activeCount = computed(() => jobs.value.filter(isActive).length)
defineExpose({ activeCount })
const viewRows = computed(() => jobs.value.map((job) => ({ ...job, summary: jobResultSummary(job) })))

function clearPoll() {
  if (pollTimer) clearTimeout(pollTimer)
  pollTimer = null
}

function schedulePoll(wait = 2000) {
  if (scope.disposed || paused.value) return
  clearPoll()
  pollTimer = scope.timeout(() => {
    pollTimer = null
    loadJobs()
  }, wait)
}

function pausePolling() {
  paused.value = true
  clearPoll()
  jobsChannel.cancel()
  loading.value = false
  refreshing.value = false
}

function manualLoad() {
  paused.value = false
  loadJobs()
}

async function loadMetaForIds(ids) {
  const wanted = ids.filter((id) => !createdMeta.value[id])
  if (!wanted.length) {
    metaFailed.value = []
    return
  }
  const turn = metaChannel.start()
  metaBusy.value = true
  try {
    const { meta, failed } = await collectRevisionMeta(
      wanted,
      (id, abortSignal) => api('/api/revisions/' + encodeURIComponent(id), undefined, undefined, { signal: abortSignal }),
      { signal: turn.signal },
    )
    if (!turn.current()) return
    createdMeta.value = { ...createdMeta.value, ...meta }
    metaFailed.value = failed
  } finally {
    if (turn.current()) metaBusy.value = false
    turn.end()
  }
}

async function loadMeta(rows) {
  const ids = rows
    .flatMap((job) => (job.state === 'succeeded' && Array.isArray(job.result?.drafts) ? job.result.drafts : []))
    .filter((id) => !createdMeta.value[id])
  if (!ids.length) {
    metaFailed.value = []
    return
  }
  await loadMetaForIds(ids)
}

function retryMeta() {
  if (metaBusy.value || !metaFailed.value.length) return
  loadMetaForIds([...metaFailed.value])
}

async function loadJobs(initial = false) {
  if (!initial) clearPoll()
  const turn = jobsChannel.start()
  if (!loaded.value) loading.value = true
  else refreshing.value = true
  try {
    const rows = await withRetries(
      () => api('/api/admin/jobs', undefined, undefined, { signal: turn.signal }),
      { attempts: initial ? 2 : 1, signal: turn.signal, base: 300 },
    )
    if (!turn.current()) return
    const previous = new Map(jobs.value.map((job) => [job.id, job.state]))
    jobs.value = rows
    loaded.value = true
    initialError.value = ''
    pollError.value = ''
    pollFailures = 0
    const completed = rows.some(
      (job) => job.state === 'succeeded' && previous.has(job.id) && previous.get(job.id) !== 'succeeded',
    )
    if (completed) emit('changed')
    if (rows.some(isActive) && !paused.value) schedulePoll(2000)
    else clearPoll()
    loadMeta(rows)
  } catch (error) {
    if (isAbortError(error) || !turn.current()) return
    if (!loaded.value) {
      initialError.value = error.status === 404
        ? '当前后端暂不支持后台任务接口，请升级到包含后台任务的版本。'
        : error.message
    } else {
      pollFailures += 1
      pollError.value = error.message
      if (jobs.value.some(isActive)) {
        const wait = Number.isFinite(error.retryAfterMs)
          ? error.retryAfterMs
          : retryDelay(pollFailures, error, { base: 2000, max: 8000 })
        schedulePoll(wait)
      }
    }
  } finally {
    if (turn.current()) {
      loading.value = false
      refreshing.value = false
    }
    turn.end()
  }
}

function startCooldown(ms) {
  cooldownEnd = Date.now() + ms
  cooldown.value = Math.max(1, Math.ceil(ms / 1000))
  if (cooldownTimer) clearInterval(cooldownTimer)
  cooldownTimer = setInterval(() => {
    cooldown.value = Math.max(0, Math.ceil((cooldownEnd - Date.now()) / 1000))
    if (!cooldown.value) {
      clearInterval(cooldownTimer)
      cooldownTimer = null
    }
  }, 250)
}

async function submit(kind) {
  if (busy.value) return
  if (cooldown.value > 0) {
    submitError.value = `维护队列已满，约 ${cooldown.value} 秒后再试。`
    return
  }
  submitError.value = ''
  const body = { kind }
  if (kind === 'import') {
    try {
      body.drafts = parseDraftBatch(draftText.value)
    } catch (error) {
      submitError.value = error.message
      return
    }
  }
  busy.value = true
  const turn = submitChannel.start()
  try {
    const job = await api('/api/admin/jobs', body, undefined, { signal: turn.signal })
    if (!turn.current()) return
    jobsChannel.cancel()
    loading.value = refreshing.value = false
    jobs.value = [job, ...jobs.value.filter((item) => item.id !== job.id)]
    loaded.value = true
    initialError.value = ''
    pollError.value = ''
    paused.value = false
    pollFailures = 0
    if (kind === 'import') {
      draftText.value = ''
      if (fileInput.value) fileInput.value.value = ''
    }
    notice(kind === 'import' ? '已提交导入任务' : '已提交维护任务')
    schedulePoll(600)
  } catch (error) {
    if (isAbortError(error) || !turn.current()) return
    if (error.status === 404) submitError.value = '当前后端暂不支持后台任务接口。'
    else submitError.value = error.message
    if (error.status === 429 && Number.isFinite(error.retryAfterMs)) startCooldown(error.retryAfterMs)
  } finally {
    busy.value = false
    turn.end()
  }
}

async function readDraftFile(event) {
  try {
    const text = await readPickedFile(event)
    if (text == null) return
    draftText.value = text
    submitError.value = ''
  } catch {
    submitError.value = '无法读取这个 JSON 文件。'
  }
}

onMounted(() => loadJobs(true))
onUnmounted(() => {
  if (cooldownTimer) clearInterval(cooldownTimer)
  clearPoll()
  scope.dispose()
})
</script>

<template>
  <CollapsibleRoot class="panel maintenance" id="admin-jobs" default-open :unmount-on-hide="false">
    <CollapsibleTrigger class="job-toggle">
      后台任务与维护反馈 · {{ activeCount }} 项进行中 <ChevronDown :size="18" />
    </CollapsibleTrigger>
    <CollapsibleContent>
      <p class="muted">
        导入草稿、构建向量或同步图谱会进入单一后台队列。任务失败与刷新中断分开显示；空结果不会当作成功导入。
      </p>
      <div class="row job-controls">
        <input
          ref="fileInput"
          id="job-import-file"
          type="file"
          accept=".json,application/json"
          aria-label="草稿 JSON 文件"
          :disabled="busy || cooldown > 0"
          @change="readDraftFile"
        />
        <button type="button" data-action="job-import" :disabled="busy || cooldown > 0" @click="submit('import')">
          提交导入任务
        </button>
        <button type="button" data-action="job-vectors" :disabled="busy || cooldown > 0" @click="submit('vectors')">
          构建向量
        </button>
        <button type="button" data-action="job-graph" :disabled="busy || cooldown > 0" @click="submit('graph')">
          同步图谱任务
        </button>
        <button type="button" @click="manualLoad" :disabled="refreshing">刷新任务</button>
        <button v-if="!paused" type="button" @click="pausePolling" :disabled="!activeCount && !refreshing">暂停自动刷新</button>
        <button v-else type="button" @click="manualLoad">继续刷新</button>
      </div>
      <textarea
        id="job-import-json"
        v-model="draftText"
        rows="3"
        aria-label="草稿批次 JSON"
        placeholder="草稿 JSON 数组：每项含 article（可选 base_revision）"
        :disabled="busy"
      ></textarea>
      <p v-if="cooldown" class="warn">维护队列已满，约 {{ cooldown }} 秒后可重试。</p>
      <p v-if="submitError" role="alert" class="warn">{{ submitError }}</p>
      <div v-if="initialError" role="alert" class="line">
        <p>{{ initialError }}</p>
        <button type="button" @click="loadJobs(true)">重试</button>
      </div>
      <p v-if="!loaded && !initialError && loading" class="muted">正在读取后台任务…</p>
      <div v-if="loaded" id="jobs-loaded">
        <p v-if="!jobs.length" id="jobs-empty" class="muted">暂无后台任务。</p>
        <div v-else id="job-list" class="list job-list">
          <article v-for="job in viewRows" :key="job.id" class="job-row" :data-job-id="job.id">
            <div class="spread">
              <div class="row">
                <span class="tag">{{ states[job.state] || job.state }}</span>
                <b>{{ names[job.kind] || job.kind }}</b>
              </div>
              <small>{{ new Date(job.created).toLocaleString() }} · {{ job.id.slice(0, 8) }}</small>
            </div>
            <p v-if="job.state === 'failed'" class="warn">
              失败：{{ errors[job.error] || job.error || '未知错误' }}<code v-if="job.error">{{ job.error }}</code>
            </p>
            <template v-else-if="job.summary?.import">
              <p v-if="job.summary.empty" class="warn">{{ job.summary.text }}</p>
              <BatchOutcome :result="job.result" :created-meta="createdMeta" created-label="已创建草稿" />
            </template>
            <p v-else-if="job.summary" class="muted">{{ job.summary.text }}</p>
          </article>
        </div>
      </div>
      <p v-if="metaFailed.length" id="jobs-meta-failed" class="warn">
        有 {{ metaFailed.length }} 条已创建草稿的来源信息未读取成功。
        <button type="button" data-action="retry-jobs-meta" :disabled="metaBusy" @click="retryMeta">
          {{ metaBusy ? '正在重试…' : '重试读取来源信息' }}
        </button>
      </p>
      <div v-if="pollError && loaded" id="jobs-refresh-error" class="line warn" role="status">
        <b>任务刷新中断：</b>{{ pollError }}<br />
        <small>后台任务可能仍在运行；将自动重试，不会把列表当作空结果。</small>
        <button type="button" @click="manualLoad">立即刷新</button>
      </div>
      <p v-if="paused" class="muted">已暂停自动刷新，后台任务仍在运行。</p>
    </CollapsibleContent>
  </CollapsibleRoot>
</template>

<style scoped>
.maintenance {
  margin-top: 18px;
  min-width: 0;
}
.job-toggle {
  width: 100%;
  justify-content: space-between;
  font-weight: 600;
  padding: 0;
  min-height: 44px;
  background: transparent;
  border: none;
  box-shadow: none;
}
.job-toggle[data-state="open"] svg {
  transform: rotate(180deg);
}
.job-controls {
  margin-bottom: 8px;
}
.job-controls input[type='file'] {
  max-width: 100%;
  width: auto;
}
#job-import-json {
  margin: 4px 0 8px;
}
.job-list {
  max-height: 380px;
  margin-top: 8px;
}
.job-row {
  border-top: 1px solid var(--line);
  padding: 10px 0;
}
.job-row .warn {
  margin: 6px 0 0;
}
#jobs-refresh-error {
  margin-top: 12px;
}
</style>
