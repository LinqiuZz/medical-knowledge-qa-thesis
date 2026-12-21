<script setup>
import { ChevronDown } from '@lucide/vue'
import { name } from '../service.js'
import { expansion, routeNote } from '../trace.js'

defineProps({
  answer: { type: Object, required: true },
  parts: { type: Array, required: true },
})
</script>
<template>
  <details class="line trace">
    <summary>
      <span class="trace-title">检索过程</span>
      <span>{{ answer.trace.selected?.toUpperCase() || '分流' }}　·　{{ answer.trace.elapsed_ms }} ms</span
      ><ChevronDown :size="16" />
    </summary>
    <div v-for="(p, i) in parts" :key="i" class="trace-inner">
      <b
        >{{ i + 1 }}　{{ p.trace.selected?.toUpperCase() || '未检索' }}　{{ p.trace.generator }}　{{
          p.trace.entities.map(name).join('、')
        }}</b
      >
      <div v-html="routeNote(p.trace)"></div>
      <p class="muted" v-if="p.trace.candidates">
        召回 {{ p.trace.candidates.retrieved }} 段，候选 {{ p.trace.candidates.eligible }} 段。
      </p>
      <p class="muted">
        {{ p.trace.fallback ? '图服务不可用，已回退。' : ''
        }}{{
          p.trace.review
            ? '复核 ' + p.trace.review.decision + '，' + p.trace.review.elapsed_ms + ' ms。'
            : ''
        }}{{ p.trace.attempts?.map((x) => x.mode + ' ' + x.status).join(' → ') }}
      </p>
      <div v-html="expansion(p.trace)"></div>
      <div class="edge" v-for="(e, n) of p.trace.paths" :key="n">
        <a :href="'#wiki/' + e.from">{{ name(e.from) }}</a> → {{ e.predicate }} →
        <a :href="'#wiki/' + e.to">{{ name(e.to) }}</a
        ><button class="ref" :data-ref="e.support">关系依据 ↗</button>
      </div>
    </div>
  </details>
</template>