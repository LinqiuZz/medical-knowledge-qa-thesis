<script setup>
import { Activity, Image as ImageIcon, FileText } from '@lucide/vue'
import { name } from '../service.js'
import { comparePanel } from '../trace.js'
import AnswerCard from './AnswerCard.vue'
import AttachmentReferences from './AttachmentReferences.vue'

defineProps({
  result: { type: Object, default: null },
  compared: Boolean,
  pending: Boolean,
  canStop: Boolean,
  stage: { type: String, default: '' },
  streamed: { type: Object, default: () => ({ material: '', answer: '' }) },
  error: { type: String, default: '' },
  submitted: { type: String, default: '' },
  sample: Boolean,
  submittedAttachments: { type: Array, default: () => [] },
  hasChoice: Boolean,
  previous: { type: Object, default: null },
  cards: { type: Array, default: () => [] },
  references: { type: Array, default: () => [] },
})
const emit = defineEmits(['retry', 'stop', 'copy'])
</script>
<template>
  <div class="asked" v-if="submitted">
    <div class="question-title">
      <span class="topic" v-if="sample">示例</span>
      <h2>{{ submitted }}</h2>
      <a
        class="tag"
        v-if="result?.conversation?.parent_id && !hasChoice"
        :href="'#history/' + result.conversation.parent_id"
        >承接上一问 ·
        {{
          result.conversation.context_entity ? name(result.conversation.context_entity) : '多项追问'
        }}</a
      >
    </div>
    <div class="asked-attachments" v-if="submittedAttachments.length">
      <a
        v-for="item in submittedAttachments"
        :key="item.id"
        :href="item.url"
        target="_blank"
        rel="noreferrer"
        :title="item.name"
      >
        <ImageIcon v-if="item.kind === 'image'" :size="13" /><FileText v-else :size="13" />{{
          item.name
        }}
      </a>
    </div>
  </div>
  <div class="panel" v-if="pending" aria-live="polite">
    <div class="spread">
      <div class="row"><Activity :size="20" />{{ stage }}<span class="dots">…</span></div>
      <button type="button" v-if="canStop" @click="emit('stop')">停止生成</button>
    </div>
    <p v-if="streamed.material" class="answer">{{ streamed.material }}</p>
    <p v-if="streamed.answer" class="answer">{{ streamed.answer }}</p>
  </div>
  <div class="panel" v-else-if="error">
    <h3>查询未完成</h3>
    <p>{{ error }}</p>
    <p v-if="!previous" class="muted">
      图谱、组合检索和同题对照需要 Neo4j。可以切换到智能检索或本地词项扩展。
    </p>
    <button @click="emit('retry')">重新查询</button>
  </div>
  <div v-if="hasChoice" class="panel">
    <h3>需要补充</h3>
    <p>请从上方选择要追问的术语。问题内容已保留，选择后可以修改再提交。</p>
  </div>
  <div v-if="result && compared && !hasChoice" v-html="comparePanel(result)"></div>
  <AnswerCard
    v-for="card in cards"
    :key="card.title"
    :card="card"
    @copy="emit('copy', $event)"
  />
  <AttachmentReferences
    v-if="result"
    :references="references"
    :submitted-attachments="submittedAttachments"
  />
</template>
<style scoped>
.asked {
  display: flex;
  flex-direction: column;
  gap: 7px;
  min-width: 0;
}
.asked-attachments {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.asked-attachments a {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  max-width: 100%;
  padding: 3px 8px;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: var(--paper);
  color: var(--muted);
  font-size: 11px;
  line-height: 1.5;
  text-overflow: ellipsis;
  text-decoration: none;
  white-space: nowrap;
}
.asked-attachments a:hover {
  border-color: var(--primary);
  background: var(--soft);
  color: var(--primary);
}
</style>