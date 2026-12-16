<script setup>
import { ref, onMounted } from 'vue'
import { ArrowUpRight, Search, History, Trash2, RotateCcw, MessageSquareText } from '@lucide/vue'
import { api, account, repeatQuestion, resumeTurn, name, terms, labels, fail, notice } from './service.js'
import './personal.css'
const props = defineProps({ route: Object })
const query = ref(''),
  rows = ref([]),
  total = ref(0),
  offset = ref(0),
  active = ref(null),
  entry = ref(null),
  loading = ref(false),
  busy = ref(false),
  issue = ref('')
const size = 8
let ticket = 0,
  detailTicket = 0,
  term = ''
const title = (mode) =>
  ({ auto: '智能检索', compare: '两路对照', compare3: '三路对照', hybrid: '组合检索', mixed: '混合检索' })[
    mode
  ] || mode.toUpperCase()
const date = (epoch) =>
  new Date(epoch * 1000).toLocaleString('zh-CN', {
    hour12: false,
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    year: 'numeric',
  })
async function select(id) {
  const turn = ++detailTicket
  active.value = Number(id) || null
  entry.value = null
  issue.value = ''
  if (!id) {
    history.replaceState(history.state, '', '#history')
    return
  }
  try {
    const row = await api('/api/history/' + encodeURIComponent(id))
    if (turn === detailTicket) {
      entry.value = row
      history.replaceState(history.state, '', '#history/' + row.id)
    }
  } catch (e) {
    if (turn === detailTicket) issue.value = e.message
  }
}
async function list(start = 0, id = null) {
  const turn = ++ticket
  detailTicket++
  loading.value = true
  issue.value = ''
  entry.value = null
  active.value = null
  try {
    const data = await api('/api/history?' + new URLSearchParams({ offset: start, limit: size, q: term }))
    if (turn !== ticket) return
    if (start && !data.items.length && data.total) return list(0)
    rows.value = data.items
    total.value = data.total
    offset.value = start
    await select(id || rows.value[0]?.id)
  } catch (e) {
    if (turn === ticket) issue.value = e.message
  } finally {
    if (turn === ticket) loading.value = false
  }
}
function search() {
  term = query.value.trim()
  list()
}
async function remove(all) {
  const id = entry.value?.id
  if (
    busy.value ||
    (!id && !all) ||
    !confirm(
      all ? '清空此账号的所有问答记录？包括未显示的记录，操作无法撤销。' : '删除当前问答记录？操作无法撤销。',
    )
  )
    return
  busy.value = true
  try {
    await api('/api/history' + (all ? '' : '/' + id), undefined, 'DELETE')
    if (all) {
      query.value = ''
      term = ''
    }
    history.replaceState(history.state, '', '#history')
    await list(all ? 0 : offset.value)
    notice(all ? '已清空我的问答记录' : '记录已删除')
  } catch (e) {
    fail(e)
  } finally {
    busy.value = false
  }
}
function follow(topic) {
  const { id, question, topics } = entry.value
  resumeTurn.value = { parent: { id, question, topics }, topic }
  location.hash = 'ask'
}
async function again() {
  const topic = entry.value.context_entity
  resumeTurn.value = topic && terms.value.has(topic) ? { parent: null, topic } : null
  if (!topic && entry.value.parent) {
    const turn = entry.value
    try {
      const { id, question, topics } = await api('/api/history/' + turn.parent.id)
      if (turn !== entry.value || location.hash.split('/')[0] !== '#history') return
      resumeTurn.value = { parent: { id, question, topics }, topic: '' }
    } catch (error) {
      return fail(error)
    }
  }
  repeatQuestion.value = entry.value.question
  location.hash = 'ask'
}
onMounted(() => list(0, props.route.id))
</script>
<template>
  <div class="personal stack" v-if="account?.role === 'user'">
    <div class="spread">
      <div>
        <h1>历史问答</h1>
        <p class="muted">查看提问时的回答与出处。重新提问会使用当前知识库。</p>
      </div>
      <button :disabled="busy || loading || !total" @click="remove(true)">
        <Trash2 :size="16" />清空全部
      </button>
    </div>
    <div class="records-grid">
      <section class="panel">
        <form class="record-search" @submit.prevent="search">
          <input
            type="search"
            aria-label="搜索历史问题"
            v-model="query"
            placeholder="搜索历史问题"
            maxlength="500"
            @search="search"
          /><button aria-label="搜索" class="primary"><Search :size="18" /></button>
        </form>
        <div class="spread record-count">
          <h3><History :size="16" />我的提问</h3>
          <small>共 {{ total }} 条</small>
        </div>
        <div class="record-list">
          <button
            class="record-row"
            v-for="row in rows"
            :key="row.id"
            :aria-pressed="active === row.id"
            :disabled="busy"
            @click="select(row.id)"
          >
            <span>{{ row.parent_id ? '↳ ' : '' }}{{ row.question }}</span
            ><small>{{ date(row.created_at) }} · {{ title(row.mode) }}</small>
          </button>
        </div>
        <div v-if="total > size" class="spread pager">
          <button :disabled="!offset || busy || loading" @click="list(offset - size)">上一页</button>
          <small>{{ 1 + offset / size }} / {{ Math.ceil(total / size) }}</small>
          <button :disabled="offset + size >= total || busy || loading" @click="list(offset + size)">
            下一页
          </button>
        </div>
      </section>
      <section class="panel record-detail" aria-live="polite">
        <p v-if="issue" role="alert">{{ issue }}</p>
        <template v-else-if="entry">
          <div class="spread">
            <span class="tag">{{ title(entry.mode) }}</span
            ><small>{{ date(entry.created_at) }}</small>
          </div>
          <h2>{{ entry.question }}</h2>
          <small v-if="entry.context_entity">关联术语 · {{ name(entry.context_entity) }}</small>
          <div class="turn-links" v-if="entry.parent || entry.children.length">
            <a
              v-if="entry.parent"
              @click.prevent="select(entry.parent.id)"
              :href="'#history/' + entry.parent.id"
              >↑ 上一问 · {{ entry.parent.question }}</a
            >
            <a
              v-for="child of entry.children"
              @click.prevent="select(child.id)"
              :href="'#history/' + child.id"
              :key="child.id"
              >↳ 追问 · {{ child.question }}</a
            >
          </div>
          <div v-if="entry.topics.length" class="follow-options">
            <small>接着问</small>
            <button v-for="topic of entry.topics" :key="topic.id" @click="follow(topic.id)" :disabled="busy">
              {{ topic.name }} <ArrowUpRight :size="14" />
            </button>
          </div>
          <article v-for="(result, index) in entry.responses" :key="index">
            <h3>
              <MessageSquareText :size="17" />{{ title(result.method)
              }}<span class="tag">{{ labels[result.status] || result.status }}</span>
            </h3>
            <div v-for="(part, i) of result.parts" :key="i">
              <strong v-if="result.parts.length > 1">{{ i + 1 }}. {{ part.question }}</strong>
              <p>{{ part.answer }}</p>
              <button
                v-for="source in part.sources"
                class="ref"
                :disabled="source.state !== 'published'"
                :data-ref="source.state === 'published' ? source.id : null"
                :key="source.id"
              >
                {{ source.title }} · 第 {{ source.id.split('.').pop() }} 段
                <span v-if="source.state !== 'published'"> · 原版本已失效</span
                ><ArrowUpRight v-else :size="13" />
              </button>
            </div>
          </article>
          <div class="spread">
            <button class="primary" @click="again" :disabled="busy"><RotateCcw :size="15" />重新提问</button>
            <button @click="remove(false)" :disabled="busy"><Trash2 :size="15" />删除记录</button>
          </div>
        </template>
        <p v-else-if="loading || active" class="muted">正在读取记录…</p>
        <div class="empty" v-else>
          <History :size="42" />
          <h2>{{ term ? '没有匹配的问题' : '还没有问答记录' }}</h2>
          <a href="#ask">去提问 →</a>
        </div>
      </section>
    </div>
  </div>
</template>
