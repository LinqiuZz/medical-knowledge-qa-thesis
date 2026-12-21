<script setup>
import { ref, shallowRef, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { Plus, RefreshCw, LogOut } from '@lucide/vue'
import {
  api,
  signOut,
  normalizeTerm,
  labels,
  notice,
  fail,
  refresh,
  refreshCatalog,
} from './service.js'
import Draft from './Draft.vue'
const busy = ref(false),
  note = ref(''),
  filter = ref(''),
  dirty = ref(false)
const dashboard = shallowRef(null),
  selection = shallowRef(null),
  loading = ref(false),
  editor = ref()
const sourceRows = computed(
  () =>
    dashboard.value?.sources.map((x) => ({
      ...x,
      match: normalizeTerm(x.source + ' ' + (x.title || '') + ' ' + x.source.replace(/^hpo_/, 'HP:')),
    })) || [],
)
const filtered = computed(() => sourceRows.value.filter((x) => x.match.includes(normalizeTerm(filter.value))))
const current = computed(() => selection.value?.current),
  draft = computed(() => current.value?.state === 'draft')
let request = 0,
  disposed = false
onUnmounted(() => {
  disposed = true
  request++
})
function handle(e) {
  if (e.status === 401) {
    dashboard.value = null
    selection.value = null
  }
  fail(e)
}
async function reload() {
  const [sources, drafts, log, archive] = await Promise.all([
    api('/api/admin/sources'),
    api('/api/revisions?limit=200'),
    api('/api/admin/audit'),
    api('/api/admin/sources?withdrawn=true'),
  ])
  if (!disposed) dashboard.value = { sources, drafts, log, archive }
}
onMounted(() => {
  reload().catch(handle)
})
async function edit(id) {
  const ticket = ++request
  loading.value = true
  selection.value = null
  note.value = ''
  dirty.value = false
  try {
    const revision = id ? await api('/api/revisions/' + id) : null
    const article = revision?.article || {
      source: '',
      title: '',
      publisher: '',
      url: 'https://',
      entities: [{ id: '', kind: '术语', name: '', aliases: [] }],
      passages: [
        { section: '', excerpt: '', summary: '', terms: [], entities: [], relations: [], kind: 'definition' },
      ],
    }
    const history = id ? await api('/api/sources/' + article.source + '/history') : []
    const base = history.find((x) => x.state === 'published')?.id || null
    const live = base ? (await api('/api/revisions/' + base)).article : null
    if (ticket !== request) return
    selection.value = { current: revision, article, history, base, live, id, ticket }
    loading.value = false
    await nextTick()
    editor.value?.scrollIntoView({ block: 'nearest' })
  } catch (e) {
    if (ticket === request) {
      loading.value = false
      handle(e)
    }
  }
}
async function action(act, data) {
  if (busy.value) return
  const s = selection.value
  busy.value = true
  try {
    if (act === 'sync') {
      await api('/api/admin/graph/sync', {})
      await refresh()
      await refreshCatalog()
      return notice('已同步图谱')
    }
    if (act === 'logout') {
      await signOut()
      request++
      selection.value = null
      dashboard.value = null
      filter.value = ''
      loading.value = false
      return
    }
    if (!s || (dirty.value && act !== 'save')) return
    let rid = s.id
    if (act === 'save') {
      if (s.id && data.source !== s.article.source) throw Error('修订不能改变来源编号，请用新增资料')
      rid = (await api('/api/revisions', { base_revision: s.base, article: data })).revision
    } else if (['approved', 'rejected'].includes(act)) {
      await api('/api/revisions/' + rid + '/review', { decision: act, note: note.value })
    } else if (['publish', 'withdraw'].includes(act)) {
      if (
        !confirm(
          '确认' +
            (act === 'publish' ? '发布' : '下架') +
            ' ' +
            s.article.source +
            ' v' +
            s.current.version +
            '？',
        )
      )
        return
      await api('/api/revisions/' + rid + '/' + act, {})
    } else return
    await reload()
    if (s === selection.value && !disposed) await edit(rid)
    if (['publish', 'withdraw'].includes(act)) {
      await refresh()
      await refreshCatalog()
    }
    notice('操作已记录')
  } catch (e) {
    handle(e)
  } finally {
    busy.value = false
  }
}
</script>
<template>
  <div class="admin-view">
    <template v-if="dashboard"
      ><div class="heading">
        <h1>资料维护</h1>
        <p>从发布版本创建修订，审核前核对出处和实体关系。</p>
      </div>
      <div class="row">
        <button data-action="new" class="primary" @click="edit()"><Plus :size="16" />新增资料</button
        ><button data-action="sync" @click="action('sync')" :disabled="busy">
          <RefreshCw :size="15" />同步 Neo4j</button
        ><button data-action="logout" @click="action('logout')" :disabled="busy">
          <LogOut :size="15" />退出登录
        </button>
      </div>
      <div class="grid reverse" style="margin-top: 18px">
        <aside class="stack">
          <div class="panel">
            <h3>修订队列</h3>
            <div class="list">
              <button v-for="d in dashboard.drafts" :key="d.id" :data-open="d.id" @click="edit(d.id)">
                {{ d.source }} v{{ d.version }}
                <span class="tag">{{ labels[d.review] || d.review }}</span></button
              ><small v-if="!dashboard.drafts.length">暂无草稿</small>
            </div>
          </div>
          <div class="panel">
            <h3>发布中的来源</h3>
            <input
              id="find-source"
              class="listbox"
              aria-label="筛选发布来源"
              placeholder="输入标题、来源编号或 HP 编号"
              v-model="filter"
            />
            <div id="published-list" class="list">
              <button v-for="d in filtered" :key="d.id" :data-open="d.id" @click="edit(d.id)">
                {{ d.source }} <small>v{{ d.version }} →</small></button
              ><small v-if="!filtered.length">暂无匹配来源</small>
            </div>
          </div>
          <div class="panel" id="archive">
            <h3>已下架的来源</h3>
            <div class="list">
              <button v-for="d in dashboard.archive" :key="d.id" :data-open="d.id" @click="edit(d.id)">
                {{ d.source }} <small>v{{ d.version }} →</small></button
              ><small v-if="!dashboard.archive.length">暂无下架资料</small>
            </div>
          </div>
        </aside>
        <div class="stack">
          <section class="panel" id="editor" ref="editor">
            <p class="loading" v-if="loading">正在读取所选版本…</p>
            <template v-else-if="selection">
              <div class="spread">
                <h2>{{ current ? selection.article.source + '　v' + current.version : '新建来源' }}</h2>
                <span class="tag">{{ labels[current?.state] || '待录入' }}</span>
              </div>
              <div class="row">
                <button v-for="h in selection.history" :key="h.id" :data-open="h.id" @click="edit(h.id)">
                  v{{ h.version }} {{ labels[h.state] }}
                </button>
              </div>
              <div class="twocol line">
                <div v-for="(a, i) in [selection.live, current?.article]" :key="i">
                  <h3>{{ i ? '选定版本' : '当前发布内容' }}</h3>
                  <template v-if="a"
                    >{{ a.title }}
                    <p class="muted">
                      {{ a.entities.length }} 个实体，{{ a.passages.length }} 个段落，{{
                        a.passages.reduce((n, p) => n + p.relations.length, 0)
                      }}
                      条关系
                    </p>
                    <p v-for="p in a.passages" :key="p.section">{{ p.summary }}</p></template
                  >
                  <p v-else>无现行版本</p>
                </div>
              </div>
              <p v-if="/^hpo_\d{7}$/.test(selection.article.source)" class="muted">
                HPO 条目保留原文和分类关系。补充说明请另建来源。已下架的条目可按原文重新提交审核。
              </p>
              <Draft
                :key="selection.ticket"
                :article="selection.article"
                :existing="!!selection.id"
                :inert="busy"
                @dirty="dirty = true"
                @save="action('save', $event)"
              />
              <p v-if="dirty" class="muted">编辑内容尚未保存。请先提交新草稿，或重新选择已保存版本。</p>
              <p v-else-if="draft" class="muted">审核与发布仅针对已保存的 v{{ current.version }}。</p>
              <template v-if="draft && !current.review">
                <textarea class="line" id="note" placeholder="填写审核意见" v-model="note"></textarea>
                <div class="row">
                  <button data-action="approved" :disabled="busy || dirty" @click="action('approved')">
                    审核通过</button
                  ><button data-action="rejected" :disabled="busy || dirty" @click="action('rejected')">
                    退回
                  </button>
                </div></template
              >
              <p v-if="current?.review">
                <span class="tag">{{ labels[current.review.decision] }}</span
                >　{{ current.review.note }}
              </p>
              <button
                v-if="draft && current.review?.decision === 'approved'"
                class="primary"
                data-action="publish"
                :disabled="busy || dirty"
                @click="action('publish')"
              >
                发布此版本
              </button>
              <button
                v-if="current?.state === 'published'"
                class="danger line"
                data-action="withdraw"
                :disabled="busy || dirty"
                @click="action('withdraw')"
              >
                下架此版本
              </button>
            </template>
            <template v-else
              ><h2>选择要维护的版本</h2>
              <p>新建资料或选择来源。可通过下方审计记录查看已下架资料。</p></template
            >
          </section>
          <section class="panel">
            <h3>最近操作</h3>
            <div class="list">
              <div class="spread" v-for="(item, i) in dashboard.log" :key="i">
                <small>{{ item.at }} UTC　{{ item.actor }}</small
                ><button
                  v-if="/^[0-9a-f]{32}$/.test(item.target)"
                  style="width: auto"
                  :data-open="item.target"
                  @click="edit(item.target)"
                >
                  {{ item.action }} · {{ item.target.slice(0, 8) }}</button
                ><span v-else>{{ item.action }}</span>
              </div>
            </div>
          </section>
        </div>
      </div></template
    >
    <div v-else class="loading">正在加载维护资料…</div>
  </div>
</template>
