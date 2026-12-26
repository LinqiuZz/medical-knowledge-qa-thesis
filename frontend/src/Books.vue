<script setup>
import { CollapsibleContent, CollapsibleRoot, CollapsibleTrigger } from 'reka-ui'
import BookSelect from './BookSelect.vue'
import { ref, shallowRef, computed, onMounted, nextTick } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import {
  Search,
  ListOrdered,
  ArrowRight,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  HeartPulse,
  Activity,
  Stethoscope,
  BookText,
  Brain,
  ShieldPlus,
} from '@lucide/vue'
import { api } from './service.js'
const params = new URLSearchParams(location.search),
  pageSize = 8
const book = ref(params.get('book') || ''),
  chapter = ref(params.get('chapter') || ''),
  q = ref(params.get('q') || '')
const semantic = ref(params.get('semantic') === 'true')
const offset = Number(params.get('offset') || 0),
  books = shallowRef({}),
  total = shallowRef(),
  data = shallowRef(),
  error = ref('')
const chapters = computed(() => books.value[book.value]?.chapters || {})
const narrow = useMediaQuery('(max-width: 960px)')
const indexOpen = ref(false)
const active = ref(null)
async function readPassage(index) {
  active.value = index
  if (narrow.value) indexOpen.value = false
  await nextTick()
  const passage = document.getElementById('passage-' + index)
  passage?.focus({ preventScroll: true })
  passage?.scrollIntoView({ block: 'start' })
}
const icons = [HeartPulse, Stethoscope, BookText, Activity, Brain, ShieldPlus]
function url(p = {}) {
  return '/ui/books.html?' + new URLSearchParams(p)
}
function selectBook(key) {
  book.value = key
  chapter.value = ''
}
function search() {
  location.href = url({
    book: book.value,
    chapter: chapter.value,
    q: q.value.trim(),
    ...(semantic.value && q.value.trim() ? { semantic: 'true' } : {}),
  })
}
function page(delta) {
  location.href = url({ ...Object.fromEntries(params), offset: offset + delta })
}
onMounted(async () => {
  try {
    const shelf = await api('/api/textbooks')
    total.value = shelf
    books.value = shelf.books
    if (!shelf.count) throw Error('当前资料库暂无已发布的开放教材。')
    if ((book.value && !books.value[book.value]) || (chapter.value && !chapters.value[chapter.value]))
      throw Error('教材已下架或章节不存在。')
    if (book.value || chapter.value || q.value) {
      params.set('limit', pageSize)
      data.value = await api('/api/textbooks/search?' + params)
    }
  } catch (e) {
    error.value = e.message
  }
})
function searchExample(word) {
  q.value = word
  search()
}
</script>
<template>
  <div class="books-page stack">
    <div class="heading">
      <h1>开放教材库</h1>
      <p v-if="total">
        {{ Object.keys(books).length }} 本教材 · {{ total.chapters }} 章 ·
        {{ total.count.toLocaleString() }} 段原文　支持中英文医学术语检索
      </p>
    </div>
    <form id="lookup" class="panel stack" @submit.prevent="search">
      <div class="picker">
        <BookSelect
          id="book"
          label="教材"
          all="全部教材"
          :options="books"
          :model-value="book"
          @update:model-value="selectBook"
          v-slot="{ item }"
          >{{ item.name }}</BookSelect
        >
        <BookSelect
          id="chapter"
          label="章节"
          all="全部章节"
          :options="chapters"
          v-model="chapter"
          :disabled="!book"
          v-slot="{ item }"
          >第 {{ item.number }} 章 · {{ item.name }}</BookSelect
        >
        <label
          >正文检索<input v-model="q" id="q" type="search" maxlength="100" placeholder="输入中文或英文关键词"
        /></label>
        <button class="primary"><Search :size="16" />检索</button>
      </div>
      <div class="row semantic-options">
        <label><input id="semantic-books" type="checkbox" v-model="semantic" /> WeMM 语义检索</label>
        <small v-if="total?.vectors"
          >已索引 {{ total.vectors.indexed.toLocaleString() }} / {{ total.count.toLocaleString() }} 段</small
        >
        <small v-if="semantic">仅将检索词发送至 Moark，返回最相近的 40 段。请勿输入个人信息。</small>
      </div>
      <div class="row" id="examples">
        <small>常用主题</small
        ><button
          type="button"
          class="tag"
          v-for="w of ['心电图', '心输出量', '血压', '气体交换', '胎儿循环']"
          :key="w"
          @click="searchExample(w)"
        >
          {{ w }}
        </button>
      </div>
    </form>
    <p v-if="error" role="alert">{{ error }} <a href="/ui/books.html">回到目录</a></p>
    <template v-else-if="data"
      ><div class="spread">
        <h2 id="total">
          {{
            data.total
              ? (data.vectors?.candidates ? '语义匹配 · 前 ' : '共 ') + data.total.toLocaleString() + ' 段'
              : '未找到匹配的正文'
          }}
        </h2>
        <a href="/ui/books.html">回到目录</a>
      </div>
      <p v-if="data.vectors && !data.vectors.candidates" class="muted">
        未取得可用的语义候选，已按关键词搜索。
      </p>
      <p v-if="data.vectors?.status === 'partial'" class="muted">
        索引仍在构建，以下结果只覆盖已完成的段落。
      </p>
      <div class="reading-layout" :class="{ indexed: data.items.length > 1 }">
        <CollapsibleRoot
          v-if="data.items.length > 1"
          class="panel passage-index"
          :open="!narrow || indexOpen"
          @update:open="indexOpen = $event"
        >
          <CollapsibleTrigger v-if="narrow" class="source-toggle">
            本页目录 · {{ data.items.length }} 段 <ChevronDown :size="16" />
          </CollapsibleTrigger>
          <h3 v-else><ListOrdered :size="18" /> 本页目录</h3>
          <CollapsibleContent>
            <button
              v-for="(r, i) in data.items"
              :key="i"
              :aria-current="active === i ? 'location' : undefined"
              :aria-controls="'passage-' + i"
              @click="readPassage(i)"
            >
              <b>{{ offset + i + 1 }}</b>
              <span
                >{{ books[r.book].name }} · 第 {{ books[r.book].chapters[r.chapter].number }} 章
                <small>{{ r.heading || books[r.book].chapters[r.chapter].name }} · 段 {{ r.seq }}</small>
              </span>
            </button>
          </CollapsibleContent>
        </CollapsibleRoot>
        <div class="stack" id="blocks">
          <article
            v-for="(r, i) of data.items"
            :key="[r.book, r.chapter, r.seq].join('/')"
            class="panel"
            :id="'passage-' + i"
            tabindex="-1"
          >
            <div class="spread">
              <h3>
                {{ books[r.book].name }} · 第 {{ books[r.book].chapters[r.chapter].number }} 章
                {{ books[r.book].chapters[r.chapter].name }}
              </h3>
              <span class="tag">本地段号 {{ r.seq }}</span>
            </div>
            <small>{{ r.part }}　{{ r.heading }}</small>
            <blockquote v-if="r.summary">中文摘要　{{ r.summary }}</blockquote>
            <p lang="en">{{ r.body }}</p>
            <div class="spread line">
              <small>{{ books[r.book].title }} · Open RN · {{ books[r.book].year }} · CC BY 4.0</small>
              <div class="row">
                <a :href="url({ book: r.book, chapter: r.chapter, seq: r.seq })">本地原段</a
                ><a :href="url({ book: r.book, chapter: r.chapter })">阅读本章</a
                ><a :href="r.url" target="_blank" rel="noreferrer">在线原文 ↗</a>
              </div>
            </div>
          </article>
          <p v-if="!data.items.length">可清空章节筛选，或换用英文术语。中文检索覆盖部分常用词。</p>
        </div>
      </div>
      <div class="row pager" v-if="data.total > pageSize || offset">
        <button id="prev" :disabled="offset < pageSize" @click="page(-pageSize)">
          <ChevronLeft :size="17" />上一页</button
        >{{ 1 + Math.floor(offset / pageSize) }} / {{ Math.ceil(data.total / pageSize)
        }}<button id="next" :disabled="offset + pageSize >= data.total" @click="page(pageSize)">
          下一页<ChevronRight :size="17" />
        </button></div
    ></template>
    <div id="catalog" v-else-if="total">
      <a
        class="panel bookcard"
        v-for="([key, b], i) of Object.entries(books)"
        :key="key"
        :href="url({ book: key })"
        :style="{
          '--cover': ['#6455db', '#187d92', '#b06636', '#436bb9', '#8859b2', '#278575'][i],
          '--i': i,
        }"
      >
        <div class="cover">
          <component :is="icons[i]" :size="42" :stroke-width="1.35" /><span>OPEN RN　/　0{{ i + 1 }}</span>
        </div>
        <div>
          <small>{{ b.year }} · {{ b.edition }} edition</small>
          <h2>{{ b.name }}</h2>
          <div class="muted">{{ b.title }}</div>
          <div class="spread">
            {{ Object.keys(b.chapters).length }} 章 · {{ b.count.toLocaleString() }} 段
            <ArrowRight :size="17" />
          </div>
        </div>
      </a>
    </div>
    <div class="spread">
      <a href="/ui/book-study.html">教材多跳题验收 ↗</a><small>教材节选仅供学习，未逐段临床审校。</small>
    </div>
    <CollapsibleRoot class="panel">
      <CollapsibleTrigger class="source-toggle">
        来源、授权与加工说明 <ChevronDown :size="17" />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <p>
          教材由 Open RN 编写，Chippewa Valley Technical College 出版，采用
          <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a
          >。本站从美国国家医学图书馆开放档案节选正文，统一空白、筛选、去重，补充中文标题、术语和部分科普摘要。本地段号与原书页码无关，图表与部分练习未收录。
        </p>
        <p v-for="b in books" :key="b.url">
          <a :href="b.url" target="_blank" rel="noreferrer">{{ b.title }}</a> · {{ b.year }} ·
          {{ b.editors.join(' & ') }} (eds.) ·
          <a :href="b.archive" target="_blank" rel="noreferrer">原始档案</a>
        </p>
      </CollapsibleContent>
    </CollapsibleRoot>
  </div>
</template>

<style scoped>
.source-toggle {
  background: transparent;
  border: 0;
  padding: 0;
  width: 100%;
  min-height: 40px;
  justify-content: space-between;
}
.source-toggle[data-state='open'] svg {
  transform: rotate(180deg);
}
.semantic-options {
  flex-wrap: wrap;
  color: var(--muted);
  font-size: 13px;
}
.semantic-options label {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: var(--highlight);
  cursor: pointer;
}
.semantic-options input {
  accent-color: var(--primary);
  width: 16px;
  height: 16px;
}
</style>
