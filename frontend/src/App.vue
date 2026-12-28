<script setup>
import { ref, computed, onMounted, onUnmounted, watch, shallowRef } from 'vue'
import {
  MessageSquareText,
  BookOpen,
  LibraryBig,
  Workflow,
  Activity,
  ChartNoAxesCombined,
  Gauge,
  Settings2,
  PanelLeft,
  ChevronRight,
  CircleHelp,
  Sun,
  Moon,
  X,
  ExternalLink,
  Database,
  ShieldCheck,
  ArrowUpRight,
  BookMarked,
  UserRound,
  History,
  LogIn,
} from '@lucide/vue'
import { useMediaQuery } from '@vueuse/core'
import Login from './Login.vue'
import Mark from './Mark.vue'
import LiquidCanvas from './webgpu/LiquidCanvas.vue'
import { Toaster } from 'vue-sonner'
import NumberFlow from '@number-flow/vue'
import {
  DialogClose, DialogContent, DialogOverlay, DialogPortal, DialogRoot, DialogTitle, TooltipProvider,
} from 'reka-ui'
import PagePalette from './PagePalette.vue'
import Tip from './Tip.vue'
import { startSpecularTracking } from './motion.js'
import { health, refresh, api, fail, account, restore } from './service.js'
import { createScope, isAbortError } from './request.js'
import { safeHttpsUrl, safeAppPath } from './links.js'
import Ask from './Ask.vue'
import Wiki from './Wiki.vue'
import Books from './Books.vue'
import Ecg from './Ecg.vue'
import Evaluation from './Evaluation.vue'
import Network from './Network.vue'
import Admin from './Admin.vue'
import AdminEvaluation from './AdminEvaluation.vue'
import Profile from './Profile.vue'
import Records from './Records.vue'
const groups = computed(() => [
  [
    '学习空间',
    [
      ['ask', '知识问答', MessageSquareText],
      ['wiki', '术语百科', BookOpen],
      ['books', '教材库', LibraryBig],
      ['network', '知识图谱', Workflow],
      ['ecg', '心电样例', Activity],
    ],
  ],
  [
    '数据与分析',
    [
      ['eval', '检索评测', ChartNoAxesCombined],
      ...(account.value?.role === 'admin'
        ? [
            ['admin-eval', '评测看板', Gauge],
            ['admin', '资料维护', Settings2],
          ]
        : []),
    ],
  ],
  [
    '我的空间',
    account.value
      ? [
          ...(account.value.role === 'user' ? [['history', '历史问答', History]] : []),
          ['profile', '个人中心', UserRound],
        ]
      : [['login', '登录 / 注册', LogIn]],
  ],
])
const staticPage = location.pathname.match(/(books|eval)\.html$/)?.[1]
const hash = ref(location.hash)
const route = computed(() => {
  const [page, id, path] = hash.value.slice(1).split('/')
  if (staticPage) return { page: staticPage }
  const home = account.value?.role === 'admin' ? 'admin' : 'ask'
  if (!page || page === 'login') return { page: account.value ? home : 'login' }
  if (['admin', 'admin-eval', 'profile', 'history'].includes(page) && !account.value)
    return { page: 'login' }
  const allowed = groups.value.some(([, rows]) => rows.some(([k]) => k === page))
  return { page: allowed ? page : home, id: allowed ? id : null, path: allowed ? path : null }
})
const components = {
  ask: Ask,
  wiki: Wiki,
  books: Books,
  ecg: Ecg,
  network: Network,
  admin: Admin,
  'admin-eval': AdminEvaluation,
  profile: Profile,
  history: Records,
  eval: Evaluation,
}
function href(key) {
  return ['books', 'eval'].includes(key) ? '/ui/' + key + '.html' : (staticPage ? '/' : '') + '#' + key
}
const atLogin = computed(() => route.value.page === 'login')
const shaderMode = computed(() => {
  if (route.value.page === 'ecg') return 'biopulse'
  if (route.value.page === 'network') return 'prism'
  return 'clinical'
})
const gpuRenderer = ref('')
let stopSpecular = null
const section = computed(() =>
  groups.value.find(([, rows]) => rows.some(([key]) => key === route.value.page)),
)
const label = computed(() => section.value[1].find(([key]) => key === route.value.page)[1])
const restored = ref(false)
const narrow = useMediaQuery('(max-width: 960px)')
const tablet = useMediaQuery('(min-width: 961px) and (max-width: 1179px)')
const compact = ref(tablet.value)
const menu = ref(false)
watch(tablet, (value) => { compact.value = value })
watch(narrow, () => { menu.value = false })
const sidebarHint = computed(() =>
  narrow.value ? (menu.value ? '关闭导航' : '打开导航') : compact.value ? '展开侧栏' : '收起侧栏',
)
const quiet = ref(localStorage.getItem('heartqa.motion') === 'off')
watch(
  quiet,
  (v) => {
    document.documentElement.classList.toggle('still', v)
    localStorage.setItem('heartqa.motion', v ? 'off' : 'on')
  },
  { immediate: true },
)
const dark = ref(localStorage.getItem('heartqa.theme') === 'night')
watch(
  dark,
  (on) => {
    document.documentElement.dataset.theme = on ? 'night' : 'day'
    localStorage.setItem('heartqa.theme', on ? 'night' : 'day')
  },
  { immediate: true },
)
const ready = ref(false),
  problem = ref(''),
  detailsOpen = ref(false),
  evidence = shallowRef(null),
  docError = ref(''),
  help = ref(false)
const sourceHref = computed(() => safeHttpsUrl(evidence.value?.url))
const readingHref = computed(() => safeAppPath(evidence.value?.reading_url))
const unsafeLink = computed(
  () => (!!evidence.value?.url && !sourceHref.value) || (!!evidence.value?.reading_url && !readingHref.value),
)
const evidenceScope = createScope()
const evidenceChannel = evidenceScope.channel()
let selection = 0
async function show(id) {
  const turn = evidenceChannel.start()
  const mine = ++selection
  evidence.value = null
  docError.value = ''
  help.value = !id
  detailsOpen.value = true
  if (!id) {
    turn.end()
    return
  }
  try {
    const result = await api('/api/evidence/' + encodeURIComponent(id), undefined, undefined, {
      signal: turn.signal,
    })
    if (turn.current() && mine === selection && detailsOpen.value) evidence.value = result
  } catch (e) {
    if (turn.current() && mine === selection && detailsOpen.value && !isAbortError(e))
      docError.value = e.message
  }
}
function closeEvidence() {
  detailsOpen.value = false
  selection++
  evidenceChannel.cancel()
}
function click(e) {
  const id = e.target.closest('[data-ref]')?.dataset.ref
  if (id) show(id)
}
async function init() {
  problem.value = ''
  try {
    await refresh()
    ready.value = true
  } catch (e) {
    problem.value = e.message
  }
}
function change() {
  menu.value = false
  closeEvidence()
  hash.value = location.hash
  window.scrollTo({ top: 0, behavior: 'instant' })
  if (ready.value) refresh().catch(fail)
}
function escape(e) {
  if (e.key === 'Escape') menu.value = false
}
watch(label, (v) => (document.title = v + ' · 心知'), { immediate: true })
onMounted(() => {
  window.addEventListener('hashchange', change)
  window.addEventListener('keydown', escape)
  stopSpecular = startSpecularTracking()
  restore()
    .catch(fail)
    .finally(() => {
      restored.value = true
      init()
    })
})
onUnmounted(() => {
  evidenceScope.dispose()
  window.removeEventListener('hashchange', change)
  window.removeEventListener('keydown', escape)
  stopSpecular?.()
})
</script>
<template>
  <TooltipProvider :delay-duration="350" :skip-delay-duration="600">
  <LiquidCanvas
    :dark="dark"
    :quiet="quiet"
    :mode="shaderMode"
    @renderer="(kind) => (gpuRenderer = kind)"
  />
  <div v-if="!restored" class="loading">正在连接心知…</div>
  <Login v-else-if="atLogin" :quiet="quiet" :dark="dark" @theme="dark = !dark" />
  <div v-else class="shell" :class="{ collapsed: compact && !narrow, drawer: menu }" @click="click">
    <div class="veil" v-if="menu" @click="menu = false"></div>
    <aside class="side" id="sidebar" :inert="narrow && !menu">
      <a class="wordmark" :href="href('ask')" @click="menu = false">
        <Mark />
        <span>心知 <em>HeartQA</em></span>
      </a>
      <nav aria-label="主导航">
        <section v-for="[group, items] of groups" :key="group">
          <h3>{{ group }}</h3>
          <a
            v-for="[key, text, icon] of items"
            :key="key"
            :href="href(key)"
            @click="menu = false"
            :title="text"
            :aria-label="text"
            :aria-current="route.page === key ? 'page' : undefined"
            ><component :is="icon" :size="20" /><span>{{ text }}</span></a
          >
        </section>
      </nav>
      <div class="side-bottom">
        <section class="db-widget" v-if="health.inventory">
          <h3><Database :size="16" />本地知识库</h3>
          <p
            v-for="[label, count] of [
              ['知识实体', health.inventory.entities],
              ['图谱关系', health.inventory.relations],
              ['证据段落', health.inventory.passages],
            ]"
            :key="label"
          >
            <span>{{ label }}</span
            ><b
              ><NumberFlow
                :value="count"
                locales="en-US"
                :animated="!quiet"
                :aria-label="count.toLocaleString('en-US')"
            /></b>
          </p>
        </section>
        <a href="/docs" class="doclink" title="接口文档" target="_blank" rel="noopener"
          ><BookMarked :size="18" /><span>接口文档</span><ArrowUpRight :size="15"
        /></a>
      </div>
    </aside>
    <div class="surface">
      <header class="bar">
        <Tip :text="sidebarHint">
          <button
            class="plain"
            aria-label="切换侧栏"
            aria-controls="sidebar"
            :aria-expanded="narrow ? menu : !compact"
            @click="narrow ? (menu = !menu) : (compact = !compact)"
          >
            <PanelLeft :size="19" />
          </button>
        </Tip>
        <div class="crumb">
          <span>{{ section[0] }}</span
          ><ChevronRight :size="15" /><strong>{{ label }}</strong>
        </div>
        <div class="bar-actions">
          <PagePalette :groups="groups" :href="href" />
          <a
            class="account-link"
            :href="href(account ? 'profile' : 'login')"
            :title="account?.username || '登录 / 注册'"
          >
            <UserRound :size="16" /><span>{{ account?.nickname || '登录' }}</span>
          </a>
          <span
            v-if="gpuRenderer && gpuRenderer !== 'css'"
            class="gpu-pill"
            :title="'液态玻璃着色器后端：' + gpuRenderer.toUpperCase()"
          >
            <i></i>{{ quiet ? '静谧' : gpuRenderer === 'webgpu' ? 'WebGPU' : 'WebGL2' }}
          </span>
          <span class="online" :class="{ offline: health.neo4j !== 'ready' }"
            ><i></i>{{ health.neo4j === 'ready' ? '图谱在线' : ready ? '文档模式' : '连接中' }}</span
          >
          <Tip :text="dark ? '浅色模式' : '深色模式'">
            <button
              class="plain"
              @click="dark = !dark"
              :aria-label="dark ? '浅色模式' : '深色模式'"
            >
              <component :is="dark ? Sun : Moon" :size="19" />
            </button>
          </Tip>
          <Tip text="使用说明">
            <button class="plain" aria-label="使用说明" @click="show()">
              <CircleHelp :size="20" />
            </button>
          </Tip>
        </div>
      </header>
      <main id="main">
        <section v-if="!ready && problem" class="panel">
          <p>{{ problem }}</p>
          <button @click="init">重新连接</button>
        </section>
        <div v-else-if="!ready" class="loading"><Activity class="breath" /> 正在连接本地知识库…</div>
        <Transition name="page" mode="out-in"
          ><component v-if="ready" :is="components[route.page]" class="workspace-page" :key="staticPage || hash" :route="route"
        /></Transition>
      </main>
      <footer class="disclaimer">
        <ShieldCheck :size="15" />仅供医学科普与教学，不提供个人诊断或用药建议。<a
          href="https://obophenotype.github.io/human-phenotype-ontology/"
          target="_blank"
          rel="noopener"
          >HPO 2026-12-09 ↗</a
        >
      </footer>
    </div>
    <DialogRoot :open="detailsOpen" @update:open="!$event && closeEvidence()">
      <DialogPortal>
        <DialogOverlay class="reference-overlay" />
        <DialogContent id="details" class="reference-modal" :aria-describedby="undefined">
          <div id="inside">
            <DialogClose class="plain close" aria-label="关闭"><X :size="20" /></DialogClose>
            <template v-if="help"
              ><DialogTitle>使用心知</DialogTitle>
              <label><input type="checkbox" v-model="quiet" /> 减少动画效果</label>
              <p>在问答页输入医学术语，按 Enter 提问，Shift + Enter 换行。选择带编号的来源可查看原文和版本。</p>
              <p>切换检索方式可以比较文档与图谱的结果。在知识图谱中拖拽节点或选择连线，核对对应的出处。</p>
              <p>心电样例仅用于教学，请勿导入个人病历或含身份信息的记录。</p>
              <p class="muted">
                本机已发布 {{ health.published_sources }} 条来源记录，包含
                {{ health.textbooks?.paragraphs || 0 }} 个可检索教材原段。
              </p></template
            >
            <template v-else-if="evidence"
              ><span class="tag">{{ evidence.review_status === 'teaching_seed' ? '教学资料' : '已发布' }}</span>
              <DialogTitle>{{ evidence.title }}</DialogTitle>
              <p class="muted">{{ evidence.publisher }} / {{ evidence.section }}</p>
              <h3 class="line">知识摘要</h3>
              <p>{{ evidence.summary }}</p>
              <h3>原文短摘</h3>
              <blockquote>{{ evidence.excerpt }}</blockquote>
              <p v-if="evidence.source.startsWith('hpo_')" class="muted">
                HPO 原始定义与分类，未经临床复核，在线版本可能更新。
              </p>
              <p class="muted">
                资料版本 v{{ evidence.version }} · 第 {{ evidence.id.split('.').pop() }} 段<br />版本编号　{{
                  evidence.revision
                }}
              </p>
              <div class="row">
                <a v-if="readingHref" class="btn" :href="readingHref">对照教材原段</a
                ><a
                  v-if="sourceHref"
                  class="primary btn"
                  target="_blank"
                  rel="noreferrer"
                  :href="sourceHref"
                  >访问来源网站 <ExternalLink :size="15"
                /></a>
                <span v-if="unsafeLink" class="muted">来源链接不符合 HTTPS 安全规则，未显示。</span></div
            ></template>
            <template v-else>
              <DialogTitle>引用详情</DialogTitle>
              <p role="status">{{ docError || '正在回读当前发布版本…' }}</p>
            </template>
          </div>
        </DialogContent>
      </DialogPortal>
    </DialogRoot>
  </div>
  <Toaster
    class="heartqa-toaster"
    :theme="dark ? 'dark' : 'light'"
    position="bottom-center"
    :duration="4700"
    :gap="8"
    :visible-toasts="3"
    rich-colors
    close-button
    :toast-options="{ closeButtonAriaLabel: '关闭通知' }"
    container-aria-label="操作通知"
  />
  </TooltipProvider>
</template>

<style scoped>
.account-link span {
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
}
.account-link {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 5px 11px;
  background: var(--soft);
  color: var(--primary);
  border-radius: 20px;
  margin-right: 10px;
  font-weight: 600;
  max-width: 130px;
  white-space: nowrap;
  overflow: hidden;
}
@media (max-width: 670px) {
  .account-link {
    max-width: 90px;
    margin-right: 4px;
    padding: 5px 8px;
  }
  .online {
    display: none;
  }
}
@media (max-width: 380px) {
  .account-link {
    max-width: 33px;
  }
  .account-link span {
    display: none;
  }
}
</style>
