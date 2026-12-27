<script setup>
import { ref, shallowRef, onMounted, computed, watch } from 'vue'
import LearningIndex from './LearningIndex.vue'
import CategorySelect from './BookSelect.vue'
import { Search, ArrowRight, Workflow } from '@lucide/vue'
import {
  health,
  catalog,
  catalogError,
  catalogLoaded,
  catalogLoading,
  loadCatalog,
  api,
  normalizeTerm,
  sourceLabel,
  name,
  terms,
} from './service.js'
const props = defineProps({ route: Object }),
  id = props.route.id || 'ECG'
const kind = ref(''),
  filter = ref(''),
  entry = shallowRef(null),
  edges = shallowRef([]),
  src = ref('本地发布记录'),
  issue = ref('')
const kinds = computed(() => Object.fromEntries(catalog.value.map(({ kind }) => [kind, kind])))
const showIndex = ref(!props.route.id)
const termList = ref(null)
// 只滚动目录，保留词条正文的阅读位置。
watch(
  [termList, catalogLoaded],
  ([list]) => {
    const current = list?.querySelector('[aria-current]')
    if (!current) return
    list.scrollTop +=
      current.getBoundingClientRect().top -
      list.getBoundingClientRect().top -
      (list.clientHeight - current.offsetHeight) / 2
  },
  { flush: 'post' },
)
const filtered = computed(() => {
  const query = normalizeTerm(filter.value)
  return catalog.value.filter(
    (c) =>
      (!kind.value || c.kind === kind.value) &&
      (!query || [c.id, c.name, ...c.aliases].some((a) => normalizeTerm(a).includes(query))),
  )
})
const definitions = computed(() => new Set(entry.value.definitions.map((s) => s.citation)))
const sections = computed(() =>
  [...entry.value.sections].sort(
    (a, b) => Number(definitions.value.has(b.citation)) - Number(definitions.value.has(a.citation)),
  ),
)
async function load() {
  issue.value = ''
  const path = '/api/wiki/' + encodeURIComponent(id)
  try {
    let w = await api(path),
      facts = w.relations
    if (health.value.neo4j === 'ready')
      try {
        const graph = await api('/api/graph/' + w.id)
        if (graph.versions.join() === w.versions.join()) {
          facts = graph.edges
          src.value = 'Neo4j'
        } else {
          w = await api(path)
          facts = w.relations
        }
      } catch (e) {
        if ([409, 404].includes(e.status)) {
          w = await api(path)
          facts = w.relations
        }
      }
    entry.value = w
    edges.value = facts.map((e) => ({
      from: e.from || e.subject,
      to: e.to || e.object,
      relation: e.predicate,
      pid: e.support || e.citation,
    }))
  } catch (e) {
    issue.value = e.message
  }
}
function openTerm(key) {
  showIndex.value = false
  location.hash = 'wiki/' + key
}
function retryCatalog() {
  loadCatalog({ force: true }).catch(() => {})
}
onMounted(() => {
  loadCatalog().catch(() => {})
  load()
})
</script>
<template>
  <div class="learning-page">
    <div class="heading">
      <h1>术语百科</h1>
      <p v-if="health.inventory && catalogLoaded">
        {{ catalog.length.toLocaleString() }} 个术语 ·
        {{ health.published_sources.toLocaleString() }} 条来源记录 ·
        {{ health.inventory.passages.toLocaleString() }} 段问答证据
      </p>
      <p v-else-if="health.inventory && catalogError" class="muted">
        术语目录暂不可用；下方词条详情仍可读取。
      </p>
    </div>
    <div class="learning-grid">
      <LearningIndex
        v-model="showIndex"
        title="术语目录"
        :summary="catalogLoaded ? filtered.length + ' 个术语' : ''"
      >
        <label class="search-field"
          ><Search :size="17" /><input
            id="filter"
            v-model="filter"
            aria-label="搜索术语"
            placeholder="搜索名称、别名或编号"
        /></label>
        <CategorySelect
          id="term-kind"
          v-model="kind"
          label="术语分类"
          all="全部类别"
          :options="kinds"
          v-slot="{ item }"
          >{{ item }}</CategorySelect
        >
        <p v-if="catalogError" id="catalog-error" class="muted" role="alert">
          术语目录加载失败：{{ catalogError }}
          <button id="retry-catalog" type="button" @click="retryCatalog">重试目录</button>
        </p>
        <div v-else ref="termList" class="list" id="terms">
          <button
            v-for="c in filtered"
            :class="{ sel: c.id === id }"
            :aria-current="c.id === id ? 'true' : undefined"
            :data-wiki="c.id"
            :key="c.id"
            @click="openTerm(c.id)"
          >
            {{ c.name }} <small>{{ c.id }}</small>
          </button>
          <p v-if="catalogLoading && !catalogLoaded">正在加载术语目录…</p>
          <p v-else-if="!filtered.length">暂无匹配条目</p>
        </div>
      </LearningIndex>
      <div id="entry" class="stack">
        <section v-if="issue" class="panel">{{ issue }} <button @click="load">重试</button></section>
        <template v-else-if="entry">
          <section class="panel">
            <div class="spread">
              <h2>
                {{ entry.name }} <span class="tag">{{ entry.kind }}</span>
              </h2>
              <a :href="'#ask/' + entry.id" class="btn primary">围绕此术语提问 <ArrowRight :size="16" /></a>
            </div>
            <p v-if="entry.kind === 'HPO 关联索引'" class="tag warn">
              当前资料仅提供关联索引，暂未收录独立定义。
            </p>
            <p class="muted">名称与别名　{{ entry.aliases.join(' / ') }}</p>
            <div class="line" v-for="s in sections" :key="s.citation">
              <small>{{ definitions.has(s.citation) ? '术语释义' : '关联资料' }}</small>
              <p>{{ s.text }}</p>
              <button class="ref" :data-ref="s.citation">
                {{ sourceLabel(entry.citations.find((c) => c.id === s.citation)) }}
                ↗
              </button>
            </div>
            <blockquote v-for="m in entry.misconceptions" :key="m.citation">
              易混点　{{ m.text }}
              <button class="ref" :data-ref="m.citation">查看出处 ↗</button>
            </blockquote>
          </section>
          <section class="panel">
            <div class="spread">
              <h2><Workflow :size="21" />关系图谱</h2>
              <span class="tag">{{ src }}</span
              ><a :href="'#network/' + entry.id">展开多层关系 →</a>
            </div>
            <div v-if="edges.length" class="network">
              <div class="connection" v-for="(e, i) in edges" :key="i">
                <a class="concept" :class="{ selected: e.from === id }" :href="'#wiki/' + e.from"
                  ><small>{{ terms.get(e.from)?.kind }}</small
                  ><b>{{ name(e.from) }}</b></a
                >
                <div class="predicate">
                  <span>{{ e.relation }}</span>
                  <div class="arrow"></div>
                  <button class="ref" :data-ref="e.pid">关系依据 ↗</button>
                </div>
                <a class="concept" :class="{ selected: e.to === id }" :href="'#wiki/' + e.to"
                  ><small>{{ terms.get(e.to)?.kind }}</small
                  ><b>{{ name(e.to) }}</b></a
                >
              </div>
            </div>
            <p v-else class="muted">暂无已发布的关系。</p>
            <div class="row line">
              同段出现
              <a v-for="k in entry.related" :key="k" :href="'#wiki/' + k">{{ name(k) }}</a>
            </div>
          </section>
        </template>
        <p class="loading" v-else>正在查找术语…</p>
      </div>
    </div>
  </div>
</template>
