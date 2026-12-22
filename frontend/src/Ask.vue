<script setup>
import { computed, ref, onMounted, onUnmounted, shallowRef } from 'vue'
import { X, Lightbulb, RotateCw, ArrowUpRight } from '@lucide/vue'
import {
  account,
  repeatQuestion,
  resumeTurn,
  name,
  health,
  terms,
  catalog,
  api,
  notice,
} from './service.js'
import Wave from './Wave.vue'
import Heart from './Heart.vue'
import {
  ACCEPT,
  MAX_FILES,
  attachmentPayload,
  attachmentRequestPath,
  dropAttachment,
  prepareAttachment,
  replaceAttachment,
} from './attachments.js'
import { answerCards, collectReferences } from './qaView.js'
import { beginQuestion, settleQuestion } from './idempotency.js'
import AskAttachments from './components/AskAttachments.vue'
import AskAttachmentPicker from './components/AskAttachmentPicker.vue'
import AskSubmitControls from './components/AskSubmitControls.vue'
import AnswerPanel from './components/AnswerPanel.vue'

const props = defineProps({ route: Object })
const prompts = [
  'Holter 和常规心电图有什么区别？',
  'P 波反映什么？QRS 波群又反映什么？',
  '请介绍 SR 的中文含义。Holter 的价格是多少？',
  'QTc 校正的原始间期终点所在的波形反映什么？',
  '心脏磁共振是什么？脉搏血氧测定又是什么意思？',
  '心输出量和每搏输出量分别是什么？',
  '测量射血分数时用的检查，采用的成像方式是什么？',
  '右束支传到的心室，在收缩时泵入的动脉是什么？',
  '前负荷反映牵伸程度的组织，所在的器官是什么？',
]
const modes = {
  auto: 'JEV 智能选路',
  local: '本地规则',
  trained: '本地模型 · 实验',
  rag: '文档 RAG',
  sag: '图谱 SAG',
  hybrid: 'RAG + 图谱 + SAG2',
  sag2: 'SAG2 词项扩展',
  compare3: '三路对照',
  compare: '两路对照',
}
const previous = shallowRef(null)
const hasChoice = computed(() => result.value?.conversation?.needs_choice)
function changeContext(key) {
  if (previous.value && key && !previous.value.topics.some((t) => t.id === key)) {
    clearTurn()
  }
  ctx.value = key
}
function chooseTopic(id) {
  ctx.value = id
  if (hasChoice.value) {
    result.value = null
    submitted.value = ''
  }
  const input = document.getElementById('question')
  input?.focus({ preventScroll: true })
  input?.scrollIntoView({ block: 'center', behavior: 'smooth' })
}
function clearTurn() {
  previous.value = null
  ctx.value = ''
  if (hasChoice.value) {
    result.value = null
    submitted.value = ''
  }
}
const keep = ref(true)
const q = ref(''),
  mode = ref('auto'),
  ctx = ref(terms.value.has(props.route.id) ? props.route.id : ''),
  settings = ref({
    generator: health.value.models?.lingshu ? 'lingshu' : 'extract',
    scorer: 'rules',
    rerank: health.value.models?.reranker?.adaptive ? 'jev' : false,
    relation_lookup: true,
    endpoint_lookup: true,
    candidate_limit: 16,
    reviewer: 'none',
    limit: 4,
  })
const pending = ref(false),
  submitted = ref(''),
  result = shallowRef(null),
  error = ref(''),
  wave = shallowRef(),
  sample = ref(true),
  compared = ref(false),
  batch = ref(0)
const cloud = computed(() => mode.value === 'auto' || mode.value === 'hybrid')
const streamed = ref({ material: '', answer: '' }),
  stage = ref(''),
  canStop = ref(false)
let controller = null,
  ticket = 0,
  alive = true
onUnmounted(() => {
  alive = false
  controller?.abort()
})
function receive(event, current) {
  if (!alive || current !== ticket) return
  if (event.type === 'stage')
    stage.value = {
      retrieval: '正在选路并检索已发布资料',
      material: 'Lingshu 正在阅读附件',
      answer: 'Lingshu 正在生成并核对引用',
    }[event.stage]
  if (event.type === 'delta') streamed.value[event.section] += event.text
  if (event.type === 'reset') streamed.value[event.section] = ''
}
const attachments = ref([]),
  submittedAttachments = ref([]),
  attachError = ref('')
const uploading = computed(() => attachments.value.some((item) => item.uploading))
const exampleIds = computed(() => (batch.value ? [5, 6, 7, 8] : [1, 3, 5, 4]))
const cards = computed(() => answerCards(result.value, compared.value))
const references = computed(() => collectReferences(result.value, compared.value))

async function addFiles(files) {
  if (pending.value || uploading.value) return notice('请等待当前操作完成后再添加附件')
  const list = [...(files || [])]
  if (!list.length) return
  attachError.value = ''
  for (const file of list) {
    const prepared = prepareAttachment(file, attachments.value.length)
    if (!prepared.ok) {
      attachError.value = prepared.error
      if (prepared.full) break
      continue
    }
    const temp = prepared.temp
    attachments.value = [...attachments.value, temp]
    try {
      const form = new FormData()
      form.append('file', file, temp.name)
      const meta = await api(attachmentRequestPath(cloud.value), form)
      attachments.value = replaceAttachment(attachments.value, temp.key, {
        ...meta,
        key: temp.key,
        uploading: false,
      })
    } catch (e) {
      attachments.value = dropAttachment(attachments.value, temp.key)
      attachError.value = `${file.name || '附件'}：${e.message}`
    }
  }
}
function drop(event) {
  const files = [...(event.dataTransfer?.files || [])]
  if (!files.length) return
  event.preventDefault()
  addFiles(files)
}
function paste(event) {
  const files = [...(event.clipboardData?.files || [])]
  if (!files.length) return
  event.preventDefault()
  addFiles(files)
}
async function removeAttachment(item) {
  if (pending.value || item.uploading) return
  attachError.value = ''
  attachments.value = dropAttachment(attachments.value, item.key)
  if (!item.id) return
  try {
    await api('/api/attachments/' + item.id, undefined, 'DELETE')
  } catch {
    // Expired uploads are removed by the server's 24-hour cleanup.
  }
}
function stopGeneration() {
  controller?.abort()
}
async function submit(text, isSample = false, automatic = false) {
  if (pending.value) return
  if (uploading.value) return notice('附件仍在上传，请稍候')
  if (!text.trim()) return notice('请先输入问题')
  const used = attachmentPayload(attachments.value)
  const current = ++ticket
  error.value = ''
  result.value = null
  pending.value = true
  submitted.value = text.trim()
  submittedAttachments.value = used
  sample.value = isSample
  const use = mode.value
  compared.value = use.startsWith('compare')
  const streaming = !automatic && !compared.value && cloud.value && settings.value.generator === 'lingshu'
  streamed.value = { material: '', answer: '' }
  stage.value = '正在检索已发布资料'
  controller = streaming ? new AbortController() : null
  canStop.value = streaming
  const questionKey = beginQuestion()
  try {
    const data = await api(
      '/api/qa' +
        (use === 'compare3'
          ? '/compare?expanded=true'
          : use === 'compare'
            ? '/compare'
            : streaming
              ? '/stream'
              : ''),
      {
        question: submitted.value,
        reply_to:
          previous.value?.id && (!ctx.value || previous.value.topics.some((t) => t.id === ctx.value))
            ? previous.value.id
            : null,
        save_history: !automatic && keep.value && account.value?.role === 'user',
        mode: compared.value || ['trained', 'local'].includes(use) ? 'auto' : use,
        decision: automatic ? 'local' : use === 'trained' ? 'trained' : use === 'auto' ? 'jev' : 'local',
        context_entity: ctx.value || null,
        attachments: used.map((item) => item.id),
        ...settings.value,
        semantic: !automatic && cloud.value,
        rerank: !automatic && cloud.value && settings.value.rerank,
        generator:
          automatic || (!cloud.value && settings.value.generator === 'lingshu')
            ? 'extract'
            : settings.value.generator,
      },
      undefined,
      streaming
        ? { signal: controller.signal, receive: (event) => receive(event, current) }
        : null,
      questionKey,
    )
    if (!alive || current !== ticket) return
    result.value = data
    const conversation = result.value.conversation
    if (conversation?.needs_choice) {
      previous.value = { ...previous.value, topics: conversation.topics }
      if (!q.value.trim()) q.value = submitted.value
      return
    }
    if (conversation || previous.value) ctx.value = ''
    previous.value = conversation?.topics?.length ? { ...conversation, question: submitted.value } : null
    if (!isSample && q.value.trim() === submitted.value) q.value = ''
    attachments.value = []
    attachError.value = ''
  } catch (e) {
    if (!alive || current !== ticket) return
    error.value = e.name === 'AbortError' ? '已停止生成，输入内容已保留。' : e.message
  } finally {
    settleQuestion()
    if (alive && current === ticket) {
      controller = null
      canStop.value = false
      pending.value = false
    }
  }
}
function select(i) {
  clearTurn()
  submit(prompts[i])
}
function keydown(e) {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
    e.preventDefault()
    e.target.form.requestSubmit()
  }
}
async function copy(answer) {
  try {
    await navigator.clipboard.writeText(answer)
    notice('已复制回答')
  } catch {
    notice('无法使用剪贴板，请选中文字复制')
  }
}
onMounted(() => {
  api('/api/samples/ptbxl-00009')
    .then((s) => (wave.value = s.wave))
    .catch(() => {})
  if (resumeTurn.value || repeatQuestion.value) {
    const draft = resumeTurn.value
    previous.value = draft?.parent || null
    ctx.value = draft?.topic || ''
    q.value = repeatQuestion.value
    repeatQuestion.value = ''
    resumeTurn.value = null
    sample.value = false
    document.getElementById('question')?.focus()
    return
  }
  submit(
    !ctx.value
      ? prompts[0]
      : ['SR', 'NORM', 'LVOLT'].includes(ctx.value)
        ? '这个标签的中文含义是什么？心电图记录的是什么信号？'
        : name(ctx.value) + '是什么意思？',
    !ctx.value,
    true,
  )
})
</script>
<template>
  <div class="ask-page">
    <section class="hero">
      <Heart />
      <div class="hero-content">
        <h1>心电知识问答</h1>
        <p class="subtitle">结合本地知识图谱与医学资料，逐条追溯回答依据。</p>
        <form class="composer" id="qa" @submit.prevent="submit(q)" @dragover.prevent @drop="drop">
          <textarea
            id="question"
            v-model="q"
            @keydown="keydown"
            @paste="paste"
            maxlength="500"
            aria-label="科普问题"
            :placeholder="
              ctx ? '输入关于' + name(ctx) + '的问题…' : '输入你的问题，例如「心电图上的 P 波代表什么？」'
            "
          ></textarea>
          <AskAttachments
            :attachments="attachments"
            :pending="pending"
            :error="attachError"
            @remove="removeAttachment"
          />
          <div class="toolbar">
            <AskAttachmentPicker
              :attachments="attachments"
              :pending="pending"
              :uploading="uploading"
              :max-files="MAX_FILES"
              :accept="ACCEPT"
              @files="addFiles"
            />
            <AskSubmitControls
              :modes="modes"
              :mode="mode"
              :ctx="ctx"
              :ctx-label="ctx ? name(ctx) : '关联术语'"
              :catalog="catalog"
              :pending="pending"
              :uploading="uploading"
              :settings="settings"
              :cloud="cloud"
              :health="health"
              @update:mode="mode = $event"
              @context="changeContext"
              @update:settings="settings = $event"
            />
          </div>
        </form>
        <p v-if="cloud" class="provider-hint">
          云端模式会发送问题、候选段落和上传材料至 Moark，请勿提交真实病历或身份信息。选「本地规则」可离线使用。
        </p>
        <label class="save-choice" v-if="account?.role === 'user'"
          ><input type="checkbox" v-model="keep" :disabled="pending" />保存到历史问答 · 不保存附件内容</label
        >
      </div>
    </section>
    <section v-if="previous" class="follow" aria-label="连续追问">
      <div class="follow-top">
        <strong>{{ hasChoice ? '请选择指代对象' : ctx ? '正在追问' : '继续追问' }}</strong>
        <a :href="'#history/' + previous.id" :title="previous.question">{{ previous.question }}</a>
        <button type="button" class="plain" :disabled="pending" @click="clearTurn">
          <X :size="14" />新话题
        </button>
      </div>
      <div class="follow-options">
        <button
          v-for="topic of previous.topics"
          :key="topic.id"
          :disabled="pending"
          :aria-pressed="ctx === topic.id"
          @click="chooseTopic(topic.id)"
        >
          {{ topic.name }} <ArrowUpRight :size="14" />
        </button>
        <small>{{
          hasChoice
            ? '选中后确认上方问题，再点提问。'
            : ctx
              ? '本次提问会关联选中的术语。'
              : '可直接用“它”追问，也可选择术语。'
        }}</small>
      </div>
    </section>
    <div class="ask-grid">
      <section class="stack" id="answer" aria-live="polite">
        <AnswerPanel
          :result="result"
          :compared="compared"
          :pending="pending"
          :can-stop="canStop"
          :stage="stage"
          :streamed="streamed"
          :error="error"
          :submitted="submitted"
          :sample="sample"
          :submitted-attachments="submittedAttachments"
          :has-choice="hasChoice"
          :previous="previous"
          :cards="cards"
          :references="references"
          @retry="submit(submitted)"
          @stop="stopGeneration"
          @copy="copy"
        />
        <section class="panel quick">
          <h3>术语速查</h3>
          <div class="row">
            <a
              class="tag"
              v-for="key in [
                'AMB',
                'PW',
                'QRS',
                'SR',
                'QT',
                'TW',
                'PR',
                'QTC',
                'PAC',
                'PVC',
                'ECHO',
                'BP',
                'CMR',
                'MV',
              ].filter((k) => terms.has(k))"
              :key="key"
              :href="'#wiki/' + key"
              >{{ name(key) }}</a
            >
          </div>
        </section>
      </section>
      <aside class="stack aside-ask">
        <section class="panel ideas">
          <div class="spread">
            <h3><Lightbulb :size="19" />推荐问题</h3>
            <button class="plain swap" @click="batch = 1 - batch"><RotateCw :size="14" />换一换</button>
          </div>
          <Transition name="page" mode="out-in"
            ><div :key="batch">
              <button
                class="example"
                :disabled="pending || uploading"
                v-for="i in exampleIds"
                :key="i"
                :data-ask="i"
                @click="select(i)"
              >
                {{ prompts[i] }}<ArrowUpRight :size="16" />
              </button></div
          ></Transition>
        </section>
        <a class="sample" href="#ecg/ptbxl-00009"
          ><div class="spread"><small>PTB-XL　/　00009</small><ArrowUpRight :size="20" /></div>
          <h3>从一段心电波形开始</h3>
          <Wave v-if="wave" :wave="wave" :indices="[1]" mini /><span>12 导联　·　100 Hz</span></a
        >
      </aside>
    </div>
  </div>
</template>
<style scoped>
.provider-hint {
  color: var(--body);
  font-size: 12px;
  line-height: 1.65;
  margin: 8px 0 0;
}
</style>