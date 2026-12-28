<script setup>
import { ref, computed, onMounted, shallowRef } from 'vue'
import { Download, Upload, Play, Pause, Activity, ScanHeart, ChevronDown } from '@lucide/vue'
import { api, name, loadCatalog } from './service.js'
import { triggerWaterRipple } from './webgpu/engine.js'
import {
  CollapsibleRoot,
  CollapsibleContent,
  CollapsibleTrigger,
  ToggleGroupRoot,
  ToggleGroupItem,
} from 'reka-ui'
import { useElementSize } from '@vueuse/core'
import WorkspaceSelect from './WorkspaceSelect.vue'
import './analysis-pages.css'
import Wave from './Wave.vue'
const props = defineProps({ route: Object }),
  id = props.route.id || 'ptbxl-00009'
const lead = ref('limb'),
  record = ref(id),
  samples = ref([]),
  model = ref({}),
  original = shallowRef(),
  current = shallowRef(),
  file = ref(),
  busy = ref(false),
  status = ref(''),
  issue = ref(''),
  playing = ref(false),
  view = ref('fit')
const plot = ref(null)
const { width: plotWidth } = useElementSize(plot)
const compact = computed(() => view.value === 'fit' && plotWidth.value > 0 && plotWidth.value < 560)
const sampleOptions = computed(() => {
  const options = Object.fromEntries(samples.value.map(({ id }) => [id, id.toUpperCase()]))
  if (record.value === 'file') options.file = '已导入教学波形'
  return options
})
const leadOptions = computed(() => ({
  limb: '肢体导联 I、II、III',
  augmented: '加压导联',
  chest: '胸前导联',
  all: '全部 12 导联',
  ...Object.fromEntries(current.value.wave.leads.map((name, i) => ['single-' + i, name])),
}))
const groups = { limb: [0, 1, 2], augmented: [3, 4, 5], chest: [6, 7, 8, 9, 10, 11] }
const indices = computed(() => {
  if (lead.value === 'all') return current.value.wave.leads.map((_, i) => i)
  return groups[lead.value] ?? [Number(lead.value.slice(7))]
})
async function load() {
  issue.value = ''
  try {
    ;[samples.value, model.value, original.value] = await Promise.all([
      api('/api/samples'),
      api('/api/ecg/model'),
      api('/api/samples/' + encodeURIComponent(id)),
    ])
    current.value = original.value
  } catch (e) {
    issue.value = e.message
  }
}
function change(value) {
  record.value = value
  if (record.value !== id) {
    location.hash = 'ecg/' + record.value
    return
  }
  current.value = original.value
  status.value = ''
  lead.value = 'limb'
  triggerWaterRipple(window.innerWidth * 0.45, window.innerHeight * 0.42, 0.8)
}
function save() {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([JSON.stringify(original.value.wave)], { type: 'application/json' }))
  a.download = id + '.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 3000)
}
async function upload(e) {
  const selected = e.target.files[0]
  if (!selected) return
  busy.value = true
  status.value = '正在校验波形并计算候选标签…'
  try {
    if (selected.size > 1500000) throw Error('请选择小于 1.5 MB 的教学波形。')
    const wave = JSON.parse(await selected.text())
    const inference = await api('/api/ecg/analyze', wave)
    current.value = { wave, inference, filename: selected.name }
    record.value = 'file'
    lead.value = 'limb'
    status.value = '已完成导入分析。导出示例仅提供公开样例的格式。'
  } catch (err) {
    status.value =
      '导入失败，仍显示上一份波形和标签。' +
      (err instanceof SyntaxError ? '文件不是有效的 JSON。' : err.message)
  } finally {
    busy.value = false
    e.target.value = ''
  }
}
onMounted(() => {
  loadCatalog().catch(() => {})
  load()
})
</script>
<template>
  <div class="analysis-page">
    <div class="heading">
      <h1>十二导联心电样例</h1>
      <p>查看公开记录的电信号。移动指针读取时间与电压，点击候选标签查看相关知识。</p>
    </div>
    <section v-if="issue" class="panel">{{ issue }} <button @click="load">重试</button></section>
    <div class="ecg-view" v-else-if="current">
      <section class="panel">
        <div class="wave-tools">
          <WorkspaceSelect
            id="record"
            label="样例编号"
            :model-value="record"
            :disabled="busy"
            disabled-key="file"
            :options="sampleOptions"
            @update:model-value="change"
            v-slot="{ item }"
            >{{ item }}</WorkspaceSelect
          >
          <WorkspaceSelect id="lead" label="选择导联" v-model="lead" :options="leadOptions" v-slot="{ item }">{{
            item
          }}</WorkspaceSelect>
          <button class="btn" @click="playing = !playing">
            <component :is="playing ? Pause : Play" :size="15" />{{ playing ? '停止扫描' : '扫描波形' }}
          </button>
        </div>
        <p id="waveSource" class="muted">
          {{
            record === 'file'
              ? '当前显示导入文件 ' + current.filename
              : '当前显示公开样例 ' + id.toUpperCase()
          }}
        </p>
        <div class="spread">
          <ToggleGroupRoot
            class="workspace-switch"
            type="single"
            aria-label="波形视图"
            :model-value="view"
            @update:model-value="view = $event || view"
          >
            <ToggleGroupItem value="fit">全览</ToggleGroupItem>
            <ToggleGroupItem value="zoom">放大</ToggleGroupItem>
          </ToggleGroupRoot>
          <small>{{ view === 'zoom' ? '横向滚动查看波形' : '10 秒全览' }}</small>
        </div>
        <div class="wave" id="plot" ref="plot" :data-view="view" :tabindex="view === 'zoom' ? 0 : undefined">
          <Wave
            :key="lead + record + compact"
            :compact="compact"
            :wave="current.wave"
            :indices="indices"
            :playing="playing"
          />
        </div>
        <div class="spread line">
          <small>10 秒　/　100 Hz　/　mV</small
          ><a
            target="_blank"
            rel="noreferrer"
            id="publicData"
            v-show="record !== 'file'"
            :href="original.source"
            >PTB-XL 1.0.3 ↗</a
          >
        </div>
      </section>
      <aside class="stack">
        <section class="panel">
          <h2><ScanHeart :size="20" />模型候选标签</h2>
          <div id="prediction">
            <p class="muted">{{ current.inference.model_version || model.status }} · 分数非诊断概率</p>
            <div class="line" v-for="c in current.inference.candidates" :key="c.entity">
              <div class="spread">
                <b>{{ c.label }}　{{ name(c.entity) }}</b
                ><strong>{{ c.score.toFixed(3) }}</strong>
              </div>
              <div class="meter"><i :style="{ width: c.score * 100 + '%' }"></i></div>
              <div class="spread">
                <small>阈值 {{ c.threshold.toFixed(3) }}</small
                ><a v-if="c.wiki_url" :href="'#wiki/' + c.entity">查看词条 →</a><span v-else>暂无词条</span>
              </div>
            </div>
            <p v-if="!current.inference.candidates.length">
              {{
                current.inference.status === 'model_unavailable'
                  ? '模型未加载，当前只展示波形。'
                  : '证据不足，暂无达到阈值的标签。'
              }}
            </p>
            <CollapsibleRoot v-if="current.dataset_annotations" class="line">
              <CollapsibleTrigger class="method-toggle"
                >数据集原始标注<ChevronDown :size="16"
              /></CollapsibleTrigger>
              <CollapsibleContent>
                <pre>{{ JSON.stringify(current.dataset_annotations, null, 2) }}</pre>
              </CollapsibleContent>
            </CollapsibleRoot>
          </div>
        </section>
        <section class="panel">
          <h3>导入教学波形</h3>
          <p class="muted">仅导入去标识的公开教学 JSON。12 导联，每导联 1,000 点。分析后不写入数据库。</p>
          <div class="row">
            <button id="save" @click="save"><Download :size="15" />导出示例</button
            ><button class="primary" id="open" @click="file.click()" :disabled="busy">
              <Upload :size="15" />导入分析
            </button>
          </div>
          <input ref="file" hidden type="file" accept=".json" id="upload" @change="upload" />
          <p id="importStatus" role="status">{{ status }}</p>
        </section>
      </aside>
    </div>
    <div v-else class="loading"><Activity />加载心电波形…</div>
  </div>
</template>
