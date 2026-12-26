<script setup>
import { ToggleGroupItem, ToggleGroupRoot } from 'reka-ui'
import { BookOpen, ArrowUp } from '@lucide/vue'
import { computed, shallowRef, ref, nextTick, onMounted, onUnmounted, watch } from 'vue'
import { catalog, catalogError, loadCatalog, terms, name, api } from './service.js'
import { drawMap, factKey } from './map.js'
import { attachSpringTilt } from './motion.js'
const { route } = defineProps({ route: Object })
const center = computed(() => route.id || (terms.value.has('QT') ? 'QT' : catalog.value[0]?.id))
const proof = new Set(route.path ? route.path.split(',') : [])
const depth = ref(2),
  graph = shallowRef(null),
  selection = shallowRef(null),
  issue = ref(''),
  svg = ref(),
  pane = ref()
const local = computed(() => graph.value?.source === 'sqlite')
const readingLink = computed(
  () => '/ui/books.html?' + new URLSearchParams({ q: selection.value?.n.name || '' }),
)
function backToMap() {
  svg.value?.focus({ preventScroll: true })
  svg.value?.scrollIntoView({ block: 'center' })
}
let token = 0
let stopTilt = null
function navigate(e) {
  location.hash = 'network/' + e.target.value
}
function inspect(n, edges, focus, select) {
  const adjacent = edges
    .filter((e) => e.from === n.id || e.to === n.id)
    .sort((a, b) => Number(b === focus) - Number(a === focus))
  const matching = edges
    .filter((e) => e.proof)
    .sort((a, b) => [...proof].indexOf(factKey(a)) - [...proof].indexOf(factKey(b)))
  selection.value = {
    n,
    groups: [...(proof.size ? [{ path: true, list: matching }] : []), { path: false, list: adjacent }],
    focus,
    select,
  }
  if (pane.value) pane.value.scrollTop = 0
}
async function load(level) {
  const turn = ++token
  depth.value = level
  graph.value = null
  issue.value = ''
  selection.value = null
  try {
    const data = await api('/api/explore/' + encodeURIComponent(center.value) + '?depth=' + level)
    if (turn !== token) return
    graph.value = data
    await nextTick()
    if (turn === token && svg.value) {
      drawMap(svg.value, data, proof, inspect)
      stopTilt?.()
      stopTilt = pane.value ? attachSpringTilt(pane.value, 2.2) : null
    }
  } catch (e) {
    if (token === turn) issue.value = e.message
  }
}
function retryCatalog() {
  loadCatalog({ force: true }).catch(() => {})
}
onMounted(() => {
  loadCatalog().catch(() => {})
  if (center.value) load(proof.size > 2 ? 3 : 2)
})
watch(center, (value) => {
  if (value) load(proof.size > 2 ? 3 : 2)
})
onUnmounted(() => {
  token++
  stopTilt?.()
})
</script>
<template>
  <div class="network-view">
    <div class="heading">
      <h1>心电知识图谱</h1>
      <p>从一个术语出发，沿箭头查看关系。选择节点或连线可核对出处。</p>
    </div>
    <p v-if="catalogError" id="catalog-warning" class="panel" role="alert">
      术语目录加载失败：{{ catalogError }}
      <button type="button" @click="retryCatalog">重试加载目录</button>
    </p>
    <section class="panel atlas" v-if="center">
      <div class="spread atlas-tools">
        <label
          >中心术语
          <select id="origin" :value="center" @change="navigate">
            <option v-for="c of catalog" :key="c.id" :value="c.id">{{ c.name }} · {{ c.id }}</option>
          </select></label
        >
        <!-- 再选当前层时保留层数并重试，避免请求空深度。 -->
        <ToggleGroupRoot
          class="levels"
          aria-label="展开层数"
          type="single"
          orientation="horizontal"
          :model-value="depth"
          @update:model-value="load($event ?? depth)"
        >
          <ToggleGroupItem v-for="d of [1, 2, 3]" :key="d" :value="d" :data-depth="d">
            {{ d }} 层
          </ToggleGroupItem>
        </ToggleGroupRoot>
        <span class="muted" role="status" id="networkStats">{{
          graph
            ? (local ? '本地发布记录' : 'Neo4j') +
              ' · ' +
              graph.nodes.length +
              ' 个术语 · ' +
              graph.edges.length +
              ' 条关系'
            : issue
              ? '读取失败'
              : '正在查询…'
        }}</span>
      </div>
      <p v-if="issue" class="panel">{{ issue }} <button id="reloadMap" @click="load(depth)">重试</button></p>
      <div id="exploreArea" v-else-if="graph">
        <div class="atlas-grid">
          <div class="map-wrap">
            <svg ref="svg" id="atlasSVG" tabindex="-1" aria-label="术语关系图"></svg>
            <div class="map-key">
              <span>中心</span><span>直接关联</span><span>间接关联</span
              ><span v-if="proof.size">引用路径</span>
            </div>
            <div class="zoom">
              <button id="zoomOut" aria-label="缩小">−</button><button id="fitMap">复位</button
              ><button id="zoomIn" aria-label="放大">＋</button>
            </div>
          </div>
          <aside id="inspector" ref="pane" aria-live="polite">
            <template v-if="selection">
              <div class="spread inspector-heading">
                当前节点
                <button class="plain back-map" @click="backToMap"><ArrowUp :size="15" />回到图谱</button>
              </div>
              <div class="spread">
                <h2>{{ selection.n.name }}</h2>
                <span class="tag">{{ selection.n.kind }}</span>
              </div>
              <div class="row map-nav">
                <a :href="readingLink" class="read-term"><BookOpen :size="15" />查教材</a>
                <a :href="'#wiki/' + selection.n.id">百科</a><a :href="'#ask/' + selection.n.id">去提问</a
                ><a v-if="selection.n.id !== center" :href="'#network/' + selection.n.id">设为中心 →</a>
              </div>
              <section
                v-for="g in selection.groups"
                :key="selection.n.id + g.path"
                :class="{ 'route-proof': g.path }"
              >
                <h3>{{ g.path ? '引用路径' : '关联关系 · ' + g.list.length }}</h3>
                <small v-if="g.path && proof.size !== g.list.length"
                  >当前层数或版本未覆盖全部引用，请重新核对。</small
                >
                <div
                  v-for="e in g.list"
                  :key="factKey(e)"
                  :data-index="[...proof].indexOf(factKey(e)) + 1"
                  class="fact"
                  :class="{ picked: e === selection.focus }"
                >
                  <div>
                    <button class="textbtn" :data-select="e.from" @click="selection.select(e.from)">
                      {{ name(e.from) }}
                    </button>
                    <span>{{ e.predicate }} → </span
                    ><button class="textbtn" :data-select="e.to" @click="selection.select(e.to)">
                      {{ name(e.to) }}
                    </button>
                  </div>
                  <button class="ref" :data-ref="e.support">
                    关系依据 · 第 {{ e.support.split('.').pop() }} 段 ↗
                  </button>
                </div>
                <p v-if="!g.path && !g.list.length" class="muted">还没有已发布的关系。</p>
              </section></template
            >
          </aside>
        </div>
        <div class="map-note">
          拖动节点可调整布局，拖动空白处可平移。{{
            graph.truncated ? '已限制显示范围，可切换中心查看更多关系。' : ''
          }}{{ local ? '图服务不可用，当前按资料库中已发布的关系绘制。' : '' }}
        </div>
      </div>
    </section>
    <p v-else>暂无已发布的术语。</p>
  </div>
</template>
