<script setup>
import { ref, shallowRef, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { Plus, RefreshCw, LogOut } from '@lucide/vue'
import {
  api,
  account,
  signOut,
  normalizeTerm,
  labels,
  notice,
  fail,
  refresh,
  loadCatalog,
} from './service.js'
import { createScope, isAbortError, withRetries } from './request.js'
import { rollbackable } from './admin-state.js'
import { ToolbarRoot, ToolbarButton } from 'reka-ui'
import './admin-layout.css'
import Draft from './Draft.vue'
import AdminJobs from './AdminJobs.vue'
import AdminSourceApproval from './AdminSourceApproval.vue'
const tasks = ref(null)
const destinations = [
  ['source-index', '来源'],
  ['editor', '编辑'],
  ['source-approval', '审批'],
  ['admin-jobs', '任务'],
  ['admin-log', '记录'],
]
function jump(id) {
  const section = document.getElementById(id)
  section?.focus({ preventScroll: true })
  section?.scrollIntoView({ block: 'start' })
}
const busy = ref(false),
  note = ref(''),
  filter = ref(''),
  dirty = ref(false),
  rebased = ref('')
const dashboard = shallowRef(null),
  selection = shallowRef(null),
  loading = ref(false),
  bootLoading = ref(true),
  dashboardError = ref('')
const scope = createScope()
const reloadChannel = scope.channel()
const draftChannel = scope.channel()
const draftBusy = ref(false)
const draftError = ref('')
const refreshing = ref(false)
// Keep the last row as a lookahead to detect both the end and a shifted queue.
const draftLimit = 200
async function draftPage(signal, offset = 0) {
  const path = `/api/revisions?limit=${draftLimit}` + (offset ? `&offset=${offset}` : '')
  const { data: rows, headers } = await api(path, undefined, undefined, { signal, withHeaders: true })
  return {
    drafts: rows.slice(0, draftLimit - 1),
    nextDraft: rows[draftLimit - 1]?.id,
    draftVersion: headers.get('X-HeartQA-Draft-Version'),
  }
}
async function loadMoreDrafts() {
  const current = dashboard.value
  if (!current?.nextDraft || draftBusy.value || refreshing.value) return
  const turn = draftChannel.start()
  draftBusy.value = true
  draftError.value = ''
  try {
    const { drafts, nextDraft, draftVersion } = await draftPage(turn.signal, current.drafts.length)
    if (!turn.current() || current !== dashboard.value) return
    if (draftVersion !== current.draftVersion || drafts[0]?.id !== current.nextDraft) {
      notice('修订队列已变化，正在重新加载首页。')
      await reloadAfterBackground()
      return
    }
    const seen = new Set(current.drafts.map(row => row.id))
    dashboard.value = {
      ...current,
      drafts: current.drafts.concat(drafts.filter(row => !seen.has(row.id))),
      nextDraft,
    }
  } catch (e) {
    if (!turn.current() || isAbortError(e)) return
    if (e.status === 401) handle(e)
    else draftError.value = e.message || '无法读取后续草稿。'
  } finally {
    if (turn.current()) draftBusy.value = false
    turn.end()
  }
}
const revisionChannel = scope.channel()
const actionChannel = scope.channel()
const editScopes = new Set()
let editTicket = 0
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
onUnmounted(() => {
  for (const item of editScopes) item.dispose()
  editScopes.clear()
  scope.dispose()
})
function handle(e) {
  if (isAbortError(e)) return
  if (e.status === 401) {
    dashboard.value = null
    selection.value = null
  }
  fail(e)
}
async function reload(initial = false) {
  const turn = reloadChannel.start()
  draftChannel.cancel()
  draftBusy.value = false
  draftError.value = ''
  refreshing.value = true
  try {
    const [sources, page, log, archive] = await withRetries(
      () =>
        Promise.all([
          api('/api/admin/sources', undefined, undefined, { signal: turn.signal }),
          draftPage(turn.signal),
          api('/api/admin/audit', undefined, undefined, { signal: turn.signal }),
          api('/api/admin/sources?withdrawn=true', undefined, undefined, { signal: turn.signal }),
        ]),
      { attempts: 2, signal: turn.signal, base: 300 },
    )
    if (!turn.current()) return false
    dashboard.value = { sources, ...page, log, archive }
    dashboardError.value = ''
    return true
  } catch (e) {
    if (isAbortError(e) || !turn.current()) return false
    dashboardError.value =
      e.status === 404
        ? '当前后端暂不支持管理接口，请刷新或升级后端后重试。'
        : e.message || '维护资料加载失败。'
    if (e.status === 401) {
      dashboard.value = null
      selection.value = null
    }
    throw e
  } finally {
    if (turn.current()) refreshing.value = false
    if (initial) bootLoading.value = false
    turn.end()
  }
}
onMounted(async () => {
  try {
    await reload(true)
  } catch (e) {
    if (e.status === 401) handle(e)
  }
})
async function retryReload() {
  bootLoading.value = true
  dashboardError.value = ''
  try {
    await reload(true)
  } catch (e) {
    if (e.status === 401) handle(e)
  } finally {
    bootLoading.value = false
  }
}
async function reloadAfterBackground() {
  if (!dashboard.value) return
  const turn = revisionChannel.start()
  try {
    if (!(await reload()) || !turn.current()) return
    const selected = selection.value
    if (!selected?.id) return
    const get = (url) => api(url, undefined, undefined, { signal: turn.signal })
    const [current, history] = await Promise.all([
      get('/api/revisions/' + selected.id),
      get('/api/sources/' + selected.article.source + '/history'),
    ])
    const published = history.find((row) => row.state === 'published')
    const base = published?.id || null
    const live = base ? (await get('/api/revisions/' + base)).article : null
    if (!turn.current() || selection.value !== selected) return
    if (dirty.value && base !== selected.base) {
      // Keep the unsaved form and its editor ticket, but move the save target to
      // the new live base. Keeping a retired base would make every save a 409.
      rebased.value = published
        ? `当前发布版本已更新为 v${published.version}。未保存的编辑已保留；提交新草稿将基于 v${published.version} 保存，不会自动覆盖现行内容。`
        : '当前来源已没有发布版本。未保存的编辑已保留；仍可提交新草稿。'
    }
    selection.value = { ...selected, current, history, live, base }
  } catch (e) {
    if (turn.current()) handle(e)
  } finally {
    turn.end()
  }
}
async function edit(id) {
  // Older responses may still arrive; the ticket ignores them so the test of
  // last-selection-wins stays independent from transport cancellation.
  const editScope = createScope()
  editScopes.add(editScope)
  const turn = editScope.channel().start()
  const ticket = ++editTicket
  loading.value = true
  selection.value = null
  note.value = ''
  dirty.value = false
  rebased.value = ''
  try {
    const revision = id
      ? await api('/api/revisions/' + id, undefined, undefined, { signal: turn.signal })
      : null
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
    const history = id
      ? await api('/api/sources/' + article.source + '/history', undefined, undefined, {
          signal: turn.signal,
        })
      : []
    const base = history.find((x) => x.state === 'published')?.id || null
    const live = base
      ? (await api('/api/revisions/' + base, undefined, undefined, { signal: turn.signal })).article
      : null
    if (!turn.current() || ticket !== editTicket) return
    selection.value = { current: revision, article, history, base, live, id, ticket }
    loading.value = false
    await nextTick()
    if (turn.current() && ticket === editTicket) jump('editor')
  } catch (e) {
    if (!turn.current() || ticket !== editTicket || isAbortError(e)) return
    loading.value = false
    handle(e)
  } finally {
    turn.end()
    editScope.dispose()
    editScopes.delete(editScope)
  }
}
async function action(act, data) {
  if (busy.value) return
  const s = selection.value
  busy.value = true
  const turn = actionChannel.start()
  try {
    if (act === 'sync') {
      await api('/api/admin/graph/sync', {}, undefined, { signal: turn.signal })
      if (!turn.current()) return
      await refresh()
      if (turn.current()) notice('已同步图谱')
      return
    }
    if (act === 'logout') {
      await signOut()
      editTicket++
      for (const item of editScopes) item.dispose()
      editScopes.clear()
      reloadChannel.cancel()
      selection.value = null
      dashboard.value = null
      dashboardError.value = ''
      filter.value = ''
      loading.value = false
      return
    }
    if (!s || (dirty.value && act !== 'save')) return
    let rid = s.id
    if (act === 'save') {
      if (s.id && data.source !== s.article.source) throw Error('修订不能改变来源编号，请用新增资料')
      rid = (
        await api('/api/revisions', { base_revision: s.base, article: data }, undefined, {
          signal: turn.signal,
        })
      ).revision
    } else if (['approved', 'rejected'].includes(act)) {
      await api('/api/revisions/' + rid + '/review', { decision: act, note: note.value }, undefined, {
        signal: turn.signal,
      })
    } else if (['publish', 'withdraw', 'rollback'].includes(act)) {
      if (act === 'rollback') {
        if (account.value?.role !== 'admin') throw Error('只有管理员可以回滚历史版本')
        if (!rollbackable(s.current?.state)) throw Error('只有已下架或已被替代的历史版本可以回滚')
        if (
          !confirm(
            '确认将 ' +
              s.article.source +
              ' 回滚到 v' +
              s.current.version +
              '（' +
              (labels[s.current.state] || s.current.state) +
              '）？\n回滚后当前发布内容会保留为历史版本。',
          )
        )
          return
      } else if (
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
      await api('/api/revisions/' + rid + '/' + act, {}, undefined, { signal: turn.signal })
    } else return
    if (!turn.current()) return
    await reload()
    if (!turn.current()) return
    if (s === selection.value) await edit(rid)
    if (['publish', 'withdraw', 'rollback'].includes(act)) {
      await refresh()
      await loadCatalog({ force: true }).catch(() => {})
    }
    if (turn.current()) notice('操作已记录')
  } catch (e) {
    if (turn.current() && !isAbortError(e)) handle(e)
  } finally {
    busy.value = false
    turn.end()
  }
}
</script>
<template>
  <div class="admin-view management">
    <template v-if="dashboard">
      <div class="admin-heading">
        <div class="heading">
          <h1>资料维护</h1>
          <p>从发布版本创建修订，审核前核对出处和实体关系。</p>
        </div>
        <div class="row admin-actions">
          <button data-action="new" class="primary" @click="edit()"><Plus :size="16" />新增资料</button
          ><button data-action="sync" @click="action('sync')" :disabled="busy">
            <RefreshCw :size="15" />同步 Neo4j</button
          ><button data-action="logout" @click="action('logout')" :disabled="busy">
            <LogOut :size="15" />退出登录
          </button>
        </div>
      </div>
      <ToolbarRoot class="admin-nav" aria-label="维护区导航">
        <ToolbarButton v-for="[id, title] of destinations" :key="id" :aria-controls="id" @click="jump(id)">
          {{ title }}
          <span
            v-if="id === 'admin-jobs' && tasks?.activeCount"
            :aria-label="tasks.activeCount + ' 项进行中'"
            >{{ tasks.activeCount }}</span
          >
        </ToolbarButton>
      </ToolbarRoot>
      <div v-if="dashboardError" role="alert" class="panel line danger">
        <b>维护资料加载失败：</b>{{ dashboardError }}
        <button type="button" @click="retryReload" :disabled="bootLoading">重试</button>
      </div>
      <div class="admin-grid">
        <aside class="stack" id="source-index" tabindex="-1" aria-label="来源目录">
          <div class="panel">
            <h3>
              修订队列 <small v-if="dashboard.nextDraft">已加载 {{ dashboard.drafts.length }}</small>
            </h3>
            <div class="list">
              <button
                v-for="d in dashboard.drafts"
                :key="d.id"
                :data-open="d.id"
                :aria-current="selection?.id === d.id ? 'true' : undefined"
                @click="edit(d.id)"
              >
                {{ d.source }} v{{ d.version }}
                <span class="tag">{{ labels[d.review] || d.review }}</span></button
              ><small v-if="!dashboard.drafts.length">暂无草稿</small>
            </div>
            <p v-if="draftError" role="alert">{{ draftError }}</p>
            <button
              v-if="dashboard.nextDraft"
              type="button"
              data-action="more-drafts"
              :disabled="draftBusy || refreshing"
              @click="loadMoreDrafts"
            >
              {{ draftBusy ? '加载中…' : draftError ? '重试加载草稿' : '加载更多草稿' }}
            </button>
            <small v-else-if="dashboard.drafts.length" role="status">已显示全部 {{ dashboard.drafts.length }} 份草稿</small>
          </div>
          <div class="panel">
            <h3>
              发布中的来源 <small>{{ filtered.length }} / {{ sourceRows.length }}</small>
            </h3>
            <input
              id="find-source"
              class="listbox"
              aria-label="筛选发布来源"
              placeholder="输入标题、来源编号或 HP 编号"
              v-model="filter"
            />
            <div id="published-list" class="list">
              <button
                v-for="d in filtered"
                :key="d.id"
                :data-open="d.id"
                :aria-current="selection?.id === d.id ? 'true' : undefined"
                @click="edit(d.id)"
              >
                <span
                  >{{ d.title || d.source }}<small v-if="d.title">{{ d.source }}</small></span
                >
                <small>v{{ d.version }} →</small></button
              ><small v-if="!filtered.length">暂无匹配来源</small>
            </div>
          </div>
          <div class="panel" id="archive">
            <h3>
              已下架的来源 <small>{{ dashboard.archive.length }}</small>
            </h3>
            <div class="list">
              <button
                v-for="d in dashboard.archive"
                :key="d.id"
                :data-open="d.id"
                :aria-current="selection?.id === d.id ? 'true' : undefined"
                @click="edit(d.id)"
              >
                {{ d.source }} <small>v{{ d.version }} →</small></button
              ><small v-if="!dashboard.archive.length">暂无下架资料</small>
            </div>
          </div>
        </aside>
        <div class="stack">
          <section class="panel" id="editor" tabindex="-1">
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
              <p v-if="rebased" id="draft-rebased" class="line warn" role="status">{{ rebased }}</p>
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
              <button
                v-if="account?.role === 'admin' && rollbackable(current?.state)"
                class="line"
                data-action="rollback"
                :disabled="busy || dirty"
                @click="action('rollback')"
              >
                回滚到此历史版本
              </button>
              <p v-if="rollbackable(current?.state)" class="muted">
                回滚会以这个已下架或被替代的历史版本替换当前发布内容，并保留当前版本为历史。需要确认后才会执行。
              </p>
            </template>
            <template v-else
              ><h2>选择要维护的版本</h2>
              <p>新建资料，或从来源目录选择已发布、修订中或已下架的版本。</p></template
            >
          </section>
          <AdminSourceApproval
            tabindex="-1"
            :article="selection?.article || null"
            :digest="current?.digest || ''"
            :version="current?.version || 0"
            @changed="reloadAfterBackground"
          />
        </div>
      </div>
      <AdminJobs ref="tasks" tabindex="-1" @changed="reloadAfterBackground" />
      <section class="panel" id="admin-log" tabindex="-1">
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
    </template>
    <div v-else-if="dashboardError" class="panel line" role="alert">
      <h2>维护资料加载失败</h2>
      <p>{{ dashboardError }}</p>
      <button type="button" @click="retryReload" :disabled="bootLoading">
        {{ bootLoading ? '正在重试…' : '重试' }}
      </button>
    </div>
    <div v-else class="loading">正在加载维护资料…</div>
  </div>
</template>
