<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { api, labels, notice } from './service.js'
import { createScope, isAbortError, withRetries } from './request.js'
import { reasonLabel, collectRevisionMeta, readPickedFile } from './admin-state.js'
import BatchOutcome from './BatchOutcome.vue'

const props = defineProps({
  article: Object,
  digest: { type: String, default: '' },
  version: { type: Number, default: 0 },
})
const emit = defineEmits(['changed'])

const scope = createScope()
onUnmounted(() => scope.dispose())
const contractsChannel = scope.channel()
const detailChannel = scope.channel()
const actionChannel = scope.channel()
const batchChannel = scope.channel()

const contracts = ref([])
const loaded = ref(false)
const loading = ref(false)
const loadError = ref('')
const unsupported = ref(false)
const busy = ref(false)
const actionError = ref('')
const detail = ref(null)
const detailError = ref('')
const focusDigest = ref('')
const preflight = ref(null)
const reviewNote = ref('')
const form = ref({ source_type: 'textbook', license_scope: '', publication_allowed: true, edition: '', responsible: '', locations: [] })
const batchText = ref('')
const batchBusy = ref(false)
const batchError = ref('')
const batchResult = ref(null)
const batchCreated = ref({})
const batchMetaFailed = ref([])
const batchMetaBusy = ref(false)
let preflightSnapshot = ''

const matched = computed(() => contracts.value.find((item) => item.digest === props.digest))
const activeContract = computed(
  () => contracts.value.find((item) => item.digest === focusDigest.value) || matched.value,
)

function makeLocations(article) {
  return (article?.passages || []).map((passage, index) => ({
    passage: index + 1,
    chapter: passage.section || '',
    page: '',
    locator: '',
  }))
}

function syncForm() {
  const declaration = matched.value?.declaration
  if (declaration) {
    const locations = Array.isArray(declaration.locations) ? declaration.locations : []
    form.value = {
      source_type: declaration.source_type || 'textbook',
      license_scope: declaration.license_scope || '',
      publication_allowed: declaration.publication_allowed !== false,
      edition: declaration.edition || '',
      responsible: declaration.responsible || '',
      locations: locations.length
        ? locations.map((item, index) => ({ ...item, passage: Number(item.passage) || index + 1 }))
        : makeLocations(props.article),
    }
  } else {
    form.value = {
      source_type: 'textbook',
      license_scope: '',
      publication_allowed: true,
      edition: '',
      responsible: '',
      locations: makeLocations(props.article),
    }
  }
  preflight.value = null
  actionError.value = ''
  reviewNote.value = ''
  preflightSnapshot = ''
}

watch(
  [() => props.digest, () => matched.value?.digest],
  () => {
    // Selection changes invalidate pending preflight/register/review responses.
    actionChannel.cancel()
    focusDigest.value = ''
    syncForm()
  },
  { immediate: true },
)
watch(
  form,
  () => {
    if (preflightSnapshot && JSON.stringify(contractBody()) !== preflightSnapshot) preflight.value = null
  },
  { deep: true },
)

async function loadContracts(initial = false) {
  if (initial) loading.value = true
  const turn = contractsChannel.start()
  try {
    const rows = await withRetries(
      () => api('/api/admin/source-contracts', undefined, undefined, { signal: turn.signal }),
      { attempts: 2, signal: turn.signal, base: 300 },
    )
    if (!turn.current()) return
    contracts.value = rows
    loaded.value = true
    loadError.value = ''
    unsupported.value = false
    if (focusDigest.value && !rows.some((item) => item.digest === focusDigest.value)) focusDigest.value = ''
  } catch (error) {
    if (isAbortError(error) || !turn.current()) return
    unsupported.value = error.status === 404
    loadError.value = unsupported.value
      ? '当前后端暂不支持来源契约接口，请升级到包含来源审批的版本。'
      : error.message
  } finally {
    if (turn.current()) loading.value = false
    turn.end()
  }
}

async function loadDetail(contract) {
  const turn = detailChannel.start()
  detailError.value = ''
  detail.value = null
  try {
    const value = await api(
      '/api/admin/source-contracts/' + encodeURIComponent(contract.source) + '/' + encodeURIComponent(contract.digest),
      undefined,
      undefined,
      { signal: turn.signal },
    )
    if (turn.current()) detail.value = value
  } catch (error) {
    if (!isAbortError(error) && turn.current()) detailError.value = error.message
  } finally {
    turn.end()
  }
}

watch(
  activeContract,
  (contract) => {
    if (contract) loadDetail(contract)
    else detail.value = null
  },
  { immediate: true },
)

function contractBody() {
  let body
  try {
    body = JSON.stringify(form.value)
  } catch {
    body = ''
  }
  return {
    article: props.article,
    declaration: {
      source_type: form.value.source_type,
      license_scope: form.value.license_scope.trim(),
      publication_allowed: !!form.value.publication_allowed,
      edition: form.value.edition.trim(),
      responsible: form.value.responsible.trim(),
      locations: (form.value.locations || []).map((item, index) => ({
        passage: Number(item.passage) || index + 1,
        chapter: String(item.chapter || '').trim(),
        page: String(item.page || '').trim(),
        locator: String(item.locator || '').trim(),
      })),
    },
  }
}

async function call(action, path, body) {
  const turn = actionChannel.start()
  try {
    return await api(path, body, undefined, { signal: turn.signal })
  } finally {
    turn.end()
  }
}

async function runPreflight() {
  if (busy.value || !props.article?.source) return
  busy.value = true
  actionError.value = ''
  const body = contractBody()
  const snapshot = JSON.stringify(body)
  try {
    const result = await call('preflight', '/api/admin/source-contracts/preflight', body)
    if (JSON.stringify(contractBody()) !== snapshot) {
      actionError.value = '表单已更改，请重新预检。'
      return
    }
    preflight.value = result
    preflightSnapshot = snapshot
    notice(result.ready ? '来源契约预检通过' : '预检发现需要修正的来源信息')
  } catch (error) {
    if (!isAbortError(error)) {
      actionError.value = error.status === 404 ? '当前后端暂不支持来源契约预检。' : error.message
      if (error.status === 404) unsupported.value = true
    }
  } finally {
    busy.value = false
  }
}

async function registerContract() {
  if (busy.value || !props.article?.source) return
  const article = props.article
  const digest = props.digest
  busy.value = true
  actionError.value = ''
  try {
    const result = await call('register', '/api/admin/source-contracts', contractBody())
    if (props.article !== article || props.digest !== digest) return
    focusDigest.value = result.digest
    notice('来源契约已登记，等待审核')
    await loadContracts()
  } catch (error) {
    if (!isAbortError(error)) {
      actionError.value = error.status === 404 ? '当前后端暂不支持来源契约登记。' : error.message
    }
  } finally {
    busy.value = false
  }
}

async function reviewContract(decision) {
  const contract = activeContract.value
  if (busy.value || !contract) return
  const source = contract.source
  const digest = contract.digest
  busy.value = true
  actionError.value = ''
  try {
    await call(
      'review',
      '/api/admin/source-contracts/' + encodeURIComponent(source) + '/' + encodeURIComponent(digest) + '/review',
      { decision, note: reviewNote.value },
    )
    if (activeContract.value?.source !== source || activeContract.value?.digest !== digest) return
    notice(decision === 'approved' ? '来源契约已审核通过' : '来源契约已退回')
    await loadContracts()
  } catch (error) {
    if (!isAbortError(error)) {
      actionError.value = error.status === 404 ? '来源契约不存在，请刷新列表。' : error.message
    }
  } finally {
    busy.value = false
  }
}

async function readBatchFile(event) {
  try {
    const text = await readPickedFile(event)
    if (text == null) return
    batchText.value = text
    batchError.value = ''
  } catch {
    batchError.value = '无法读取这个 JSON 文件。'
  }
}

async function loadCreatedMeta(ids, signal) {
  if (!ids.length) {
    batchMetaFailed.value = []
    return
  }
  const { meta, failed } = await collectRevisionMeta(
    ids,
    (id, abortSignal) => api('/api/revisions/' + encodeURIComponent(id), undefined, undefined, { signal: abortSignal }),
    { signal },
  )
  if (signal?.aborted) return
  batchCreated.value = { ...batchCreated.value, ...meta }
  batchMetaFailed.value = failed
}

async function retryCreatedMeta() {
  if (batchMetaBusy.value || !batchMetaFailed.value.length) return
  batchMetaBusy.value = true
  const turn = batchChannel.start()
  try {
    await loadCreatedMeta([...batchMetaFailed.value], turn.signal)
  } finally {
    batchMetaBusy.value = false
    turn.end()
  }
}

async function importBatch() {
  if (batchBusy.value) return
  if (!batchText.value.trim()) {
    batchError.value = '请先粘贴或选择来源契约批次 JSON。'
    return
  }
  let articles
  try {
    const parsed = JSON.parse(batchText.value)
    articles = Array.isArray(parsed) ? parsed : parsed?.articles
  } catch {
    batchError.value = '请检查批次 JSON 格式。'
    return
  }
  if (!Array.isArray(articles) || !articles.length || articles.length > 20) {
    batchError.value = '请提供 1 至 20 份文章的 JSON 数组。'
    return
  }
  batchBusy.value = true
  batchError.value = ''
  batchResult.value = null
  batchCreated.value = {}
  batchMetaFailed.value = []
  const turn = batchChannel.start()
  try {
    const result = await api(
      '/api/admin/source-contracts/import',
      { articles },
      undefined,
      { signal: turn.signal },
    )
    if (!turn.current()) return
    batchResult.value = result
    if (Array.isArray(result.created) && result.created.length) {
      await loadCreatedMeta(result.created, turn.signal)
      if (!turn.current()) return
    }
    notice('来源契约批次导入已完成')
    emit('changed')
  } catch (error) {
    if (!isAbortError(error) && turn.current()) batchError.value = error.message
  } finally {
    batchBusy.value = false
    turn.end()
  }
}

onMounted(() => loadContracts(true))
</script>

<template>
  <section class="panel source-approval" id="source-approval" aria-labelledby="source-approval-title">
    <div class="spread">
      <div>
        <h3 id="source-approval-title">来源审批与批次导入</h3>
        <p class="muted">对当前修订预检来源契约，登记后再审核。契约只对完全相同的内容摘要生效。</p>
      </div>
      <button type="button" @click="loadContracts(true)" :disabled="loading">刷新契约</button>
    </div>

    <p v-if="loading && !loaded" class="muted">正在读取来源契约…</p>
    <div v-else-if="loadError" role="alert" class="line">
      <p>{{ loadError }}</p>
      <button type="button" @click="loadContracts(true)">重试</button>
    </div>
    <template v-else>
      <div class="contract-top">
        <div>
          <h4>契约列表</h4>
          <div id="contract-list" class="list contract-list">
            <button
              v-for="item in contracts"
              :key="item.digest"
              type="button"
              :aria-pressed="activeContract?.digest === item.digest"
              :data-contract-digest="item.digest"
              @click="focusDigest = item.digest"
            >
              <span><b>{{ item.source }}</b> <small>{{ item.digest.slice(0, 12) }}…</small></span>
              <span class="tag">{{ labels[item.review_status] || item.review_status }}</span>
            </button>
            <small v-if="!contracts.length">暂无来源契约</small>
          </div>
        </div>
        <div>
          <div v-if="activeContract" id="contract-active">
            <div class="spread">
              <h4>{{ activeContract.source }} · {{ activeContract.digest.slice(0, 12) }}…</h4>
              <button v-if="focusDigest" type="button" class="plain" @click="focusDigest = ''">跟随当前修订</button>
            </div>
            <p class="muted">
              审核状态：<span class="tag">{{ labels[activeContract.review_status] || activeContract.review_status }}</span>
              <span v-if="activeContract.reviewer"> · 审核人 {{ activeContract.reviewer }}</span>
            </p>
            <p v-if="detailError" role="alert" class="warn">{{ detailError }}</p>
            <p v-if="detail?.declaration" class="muted">
              授权范围：{{ detail.declaration.license_scope }}<br />版次：{{ detail.declaration.edition }} · 责任人：{{
                detail.declaration.responsible
              }}
            </p>
            <div v-if="detail?.review_log?.length">
              <h5>审批记录</h5>
              <ul id="contract-review-log" class="review-log">
                <li v-for="entry in detail.review_log" :key="entry.id">
                  <span class="tag">{{ labels[entry.decision] || entry.decision }}</span>
                  <small> {{ entry.reviewer }} · {{ entry.at }}</small>
                  <p>{{ entry.note || '（无备注）' }}</p>
                </li>
              </ul>
            </div>
            <p v-else-if="detail" class="muted">暂无审批记录</p>
            <div id="contract-review">
              <textarea
                id="contract-review-note"
                v-model="reviewNote"
                placeholder="填写来源审批意见"
                aria-label="来源审批意见"
              ></textarea>
              <div class="row">
                <button type="button" data-action="contract-approved" :disabled="busy" @click="reviewContract('approved')">
                  审核通过
                </button>
                <button type="button" data-action="contract-rejected" :disabled="busy" @click="reviewContract('rejected')">
                  退回契约
                </button>
              </div>
            </div>
          </div>
          <p v-else class="muted">从契约列表选择一项查看审批记录与审核入口。</p>
        </div>
      </div>

      <hr />
      <template v-if="props.article?.source">
        <div class="spread">
          <h4>
            当前修订 · {{ props.article.source }} <small v-if="props.version">v{{ props.version }}</small>
            <span v-if="matched" class="tag">{{ labels[matched.review_status] || matched.review_status }}</span>
            <span v-else class="tag">未登记契约</span>
          </h4>
          <span class="muted">摘要 <code id="contract-digest">{{ props.digest || '（保存后生成）' }}</code></span>
        </div>
        <p v-if="matched" class="muted">
          这一内容摘要已有契约。
          <button type="button" class="plain" @click="focusDigest = matched.digest">查看或审核</button>
        </p>
        <form id="contract-form" @submit.prevent="runPreflight">
          <div class="contract-fields">
            <label for="contract-source-type">
              来源类型
              <select id="contract-source-type" v-model="form.source_type" :disabled="busy">
                <option value="textbook">教材</option>
                <option value="professional_society">专业学会</option>
                <option value="hospital_teaching">医院教学</option>
                <option value="guideline">指南</option>
                <option value="other">其他</option>
              </select>
            </label>
            <label for="contract-edition">
              版次
              <input id="contract-edition" v-model="form.edition" maxlength="160" :disabled="busy" placeholder="例如：2024 第 1 版" />
            </label>
            <label for="contract-responsible">
              来源责任人
              <input id="contract-responsible" v-model="form.responsible" maxlength="160" :disabled="busy" placeholder="维护来源的负责人" />
            </label>
            <label class="check-label">
              <input id="contract-allowed" type="checkbox" v-model="form.publication_allowed" :disabled="busy" />
              允许公开发布
            </label>
          </div>
          <label for="contract-license">
            授权范围
            <textarea id="contract-license" v-model="form.license_scope" rows="2" maxlength="1600" :disabled="busy" placeholder="写明许可和可发布的摘要/短摘范围"></textarea>
          </label>
          <fieldset>
            <legend>逐段出处</legend>
            <p class="muted">每个段落都要能回到原文的具体位置；改动内容后摘要会变化，需要重新登记并审核。</p>
            <div v-for="(location, index) in form.locations" :key="index" class="contract-location">
              <b>第 {{ index + 1 }} 段</b>
              <label :for="'contract-chapter-' + index">
                第 {{ index + 1 }} 段章节
                <input
                  :id="'contract-chapter-' + index"
                  v-model="location.chapter"
                  :disabled="busy"
                  :aria-label="'第 ' + (index + 1) + ' 段章节'"
                />
              </label>
              <label :for="'contract-page-' + index">
                第 {{ index + 1 }} 段页码
                <input
                  :id="'contract-page-' + index"
                  v-model="location.page"
                  :disabled="busy"
                  :aria-label="'第 ' + (index + 1) + ' 段页码'"
                />
              </label>
              <label :for="'contract-locator-' + index">
                第 {{ index + 1 }} 段原文定位
                <input
                  :id="'contract-locator-' + index"
                  v-model="location.locator"
                  :disabled="busy"
                  :aria-label="'第 ' + (index + 1) + ' 段原文定位'"
                />
              </label>
            </div>
            <p v-if="!form.locations.length" class="muted">该修订没有段落，无法登记逐段出处。</p>
          </fieldset>
          <div class="row">
            <button type="submit" data-action="preflight" :disabled="busy">预检</button>
            <button type="button" data-action="register-contract" :disabled="busy" @click="registerContract">
              登记来源契约
            </button>
          </div>
        </form>
        <div v-if="preflight" id="contract-preflight" aria-live="polite" class="line">
          <p v-if="preflight.ready"><b>预检通过。</b>可以登记来源契约；登记后仍需审核。</p>
          <template v-else>
            <p><b>预检未通过（{{ preflight.reasons.length }} 项）</b></p>
            <ul>
              <li v-for="code in preflight.reasons" :key="code">
                {{ reasonLabel(code) }} <code>{{ code }}</code>
              </li>
            </ul>
          </template>
        </div>
        <p v-if="actionError" id="contract-error" role="alert" class="warn">{{ actionError }}</p>
      </template>
      <p v-else class="muted">先从来源目录选择一个版本或新建资料，再填写来源契约。</p>

      <hr />
      <section id="contract-batch-import">
        <h4>来源契约批次导入</h4>
        <p class="muted">
          粘贴 1 至 20 份文章组成的 JSON 数组（或 {"articles": [...] }）。已审核的契约内容会创建并发布版本；
          被拒绝和跳过的来源会逐项返回原因。
        </p>
        <input
          id="contract-batch-file"
          type="file"
          accept=".json,application/json"
          aria-label="来源契约批次 JSON 文件"
          :disabled="batchBusy"
          @change="readBatchFile"
        />
        <textarea
          id="contract-batch"
          v-model="batchText"
          rows="4"
          aria-label="来源契约批次 JSON"
          placeholder='[{"source": "…", "title": "…", …}]'
          :disabled="batchBusy"
        ></textarea>
        <div class="row">
          <button type="button" data-action="contract-import" :disabled="batchBusy" @click="importBatch">
            {{ batchBusy ? '正在导入…' : '导入来源契约批次' }}
          </button>
        </div>
        <p v-if="batchError" role="alert" class="warn">{{ batchError }}</p>
        <div v-if="batchResult" id="contract-batch-result" aria-live="polite">
          <BatchOutcome :result="batchResult" :created-meta="batchCreated" />
          <p v-if="batchMetaFailed.length" id="batch-meta-failed" class="warn">
            有 {{ batchMetaFailed.length }} 条已创建修订的来源信息未读取成功。
            <button type="button" data-action="retry-batch-meta" :disabled="batchMetaBusy" @click="retryCreatedMeta">
              {{ batchMetaBusy ? '正在重试…' : '重试读取来源信息' }}
            </button>
          </p>
        </div>
      </section>
    </template>
  </section>
</template>

<style scoped>
.source-approval {
  margin-top: 18px;
}
.contract-top {
  display: grid;
  grid-template-columns: minmax(200px, 280px) minmax(0, 1fr);
  gap: 22px;
  margin-top: 16px;
}
.contract-list {
  max-height: 260px;
  margin-top: 8px;
}
.contract-list button {
  align-items: center;
}
.contract-list small {
  font-size: 11px;
}
.contract-fields {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px 16px;
  margin-top: 10px;
}
fieldset {
  border: 0;
  padding: 0;
  margin: 14px 0 0;
}
legend {
  font-weight: 600;
}
.contract-location {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  border-top: 1px solid var(--line);
  padding-top: 10px;
  margin-top: 10px;
}
.contract-location > b {
  grid-column: 1 / -1;
}
.contract-fields label, .contract-location label, label[for='contract-license'] {
  display: grid;
  gap: 5px;
  font-size: 13px;
  color: var(--muted);
}
.contract-fields input, .contract-fields select, .contract-location input {
  width: 100%;
}
.check-label {
  display: flex !important;
  align-items: center;
  gap: 6px;
  padding-top: 26px;
}
.check-label input {
  width: auto !important;
}
#contract-form textarea {
  margin-top: 4px;
}
.review-log {
  margin: 6px 0 0;
  padding-left: 18px;
}
.review-log li {
  margin: 8px 0;
}
.review-log p {
  margin: 2px 0 0;
}
#contract-review-note {
  margin: 10px 0;
}
hr {
  border: 0;
  border-top: 1px solid var(--line);
  margin: 20px 0;
}
#contract-batch-import textarea {
  margin: 8px 0;
}
@media (max-width: 860px) {
  .contract-top {
    grid-template-columns: 1fr;
  }
  .contract-fields, .contract-location {
    grid-template-columns: 1fr;
  }
  .check-label {
    padding-top: 0;
  }
}
</style>
