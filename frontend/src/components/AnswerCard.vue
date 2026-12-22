<script setup>
import { computed } from 'vue'
import {
  ArrowUpRight,
  BookOpen,
  CheckCheck,
  Copy,
  Sparkles,
} from '@lucide/vue'
import { health, labels, name, sourceLabel } from '../service.js'
import { factKey } from '../map.js'
import { providerLabel } from '../trace.js'
import { answerLink, cardCopyText, cardTitle, citationsFor } from '../qaView.js'
import TraceDetails from './TraceDetails.vue'

const props = defineProps({
  card: { type: Object, required: true },
})
const emit = defineEmits(['copy'])
const a = computed(() => props.card.a)
const parts = computed(() => props.card.parts)
const keywords = computed(() => props.card.keywords)
const title = computed(() => cardTitle(a.value, props.card.title))
const copyText = computed(() => cardCopyText(a.value))
function link(trace) {
  return answerLink(trace, factKey)
}
function citations(part, answer) {
  return citationsFor(part, answer)
}
</script>
<template>
  <article class="panel answer-card">
    <div class="spread">
      <div class="row">
        <span class="tile"><Sparkles :size="18" /></span>
        <h2>{{ title }}</h2>
        <span v-if="!a.material_answer || a.claims.length" class="verdict" :class="a.status"
          ><CheckCheck v-if="a.status === 'answered'" :size="15" />{{
            labels[a.status] || a.status
          }}</span
        >
      </div>
      <button
        class="plain"
        aria-label="复制回答"
        title="复制回答"
        @click="emit('copy', copyText)"
      >
        <Copy :size="17" />
      </button>
    </div>
    <section v-if="a.lead && a.lead.text !== a.answer" class="observation">
      <h3>Lingshu · 要点摘录</h3>
      <p class="answer">{{ a.lead.text }}</p>
      <button class="ref" v-for="id in a.lead.citations" :data-ref="id" :key="id">
        依据 {{ a.citations.findIndex((c) => c.id === id) + 1 }}
      </button>
    </section>
    <section v-if="a.material_answer" class="observation">
      <h3>附件解读 · Lingshu-32B</h3>
      <p class="answer">{{ a.material_answer }}</p>
      <small>仅供核对上传材料，未列入医学证据和历史回答。</small>
    </section>
    <p class="muted" v-if="a.trace.lingshu?.material === 'fallback'">
      附件解读未完成，可查看下方原始附件。
    </p>
    <p class="muted" v-if="a.trace.lingshu?.fallback || a.trace.lingshu?.answer === 'fallback'">
      云端生成未完成或未通过出处核验，已使用本地资料摘要。
    </p>
    <div class="part" v-for="(p, i) in parts" :key="i">
      <h3 v-if="parts.length > 1">{{ i + 1 }}. {{ p.question }}</h3>
      <small v-if="p.trace.decision?.mode" class="route-summary">{{ providerLabel(p.trace) }}</small>
      <p v-if="!a.material_answer || p.claims.length || parts.length > 1" class="answer">
        {{ p.answer }}
      </p>
      <p v-else class="muted">知识库未检索到直接依据。</p>
      <div class="row sources" v-if="p.claims.length">
        <a
          class="proof-link"
          v-if="p.trace.paths?.length && p.trace.entities.length"
          :href="link(p.trace)"
          >查看证据路径 →</a
        >
        <button v-for="c in citations(p, a)" class="ref" :key="c.id" :data-ref="c.id">
          <b>{{ c.n }}</b
          >{{ sourceLabel(c) }} · 第 {{ c.id.split('.').pop() }} 段 <ArrowUpRight :size="14" />
        </button>
      </div>
    </div>
    <div
      class="read-links row"
      v-if="a.status === 'answered' && keywords.length && health.textbooks?.books"
    >
      <BookOpen :size="16" /> 教材延伸阅读
      <a
        v-if="a.trace.vectors?.status === 'ready' && keywords.length"
        :href="'/ui/books.html?semantic=true&q=' + encodeURIComponent(name(keywords[0]))"
        >语义查原文 ↗</a
      >
      <a v-for="k in keywords" :key="k" :href="'/ui/books.html?q=' + encodeURIComponent(name(k))"
        >{{ name(k) }} ↗</a
      >
    </div>
    <TraceDetails :answer="a" :parts="parts" />
  </article>
</template>
<style scoped>
.observation {
  border-left: 3px solid var(--primary);
  background: var(--shade);
  padding: 14px;
  margin: 16px 0;
  border-radius: 10px;
}
.route-summary {
  display: block;
  color: var(--highlight);
  margin: 10px 0 0;
  font-size: 13px;
  overflow-wrap: anywhere;
}
</style>