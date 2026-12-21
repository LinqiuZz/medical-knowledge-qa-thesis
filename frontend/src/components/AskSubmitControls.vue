<script setup>
import {
  ArrowUp,
  BookOpen,
  BrainCircuit,
  ChevronDown,
  Plus,
  SlidersHorizontal,
} from '@lucide/vue'

const props = defineProps({
  modes: { type: Object, required: true },
  mode: { type: String, required: true },
  ctx: { type: String, default: '' },
  ctxLabel: { type: String, default: '关联术语' },
  catalog: { type: Array, default: () => [] },
  pending: Boolean,
  uploading: Boolean,
  settings: { type: Object, required: true },
  cloud: Boolean,
  health: { type: Object, default: () => ({}) },
})
const emit = defineEmits(['update:mode', 'context', 'update:settings'])
function updateSetting(key, value) {
  emit('update:settings', { ...props.settings, [key]: value })
}
function numberSetting(event) {
  const value = event.target.value
  return value === '' ? '' : Number(value)
}
function setRerank(event) {
  const value = event.target.value
  updateSetting('rerank', value === 'true' ? true : value === 'false' ? false : value)
}
</script>
<template>
  <label class="tool-select"
    ><BrainCircuit :size="17" /><span>{{ modes[mode] }}</span
    ><ChevronDown :size="14" /><select
      id="mode"
      :disabled="pending"
      :value="mode"
      aria-label="检索方式"
      @change="emit('update:mode', $event.target.value)"
    >
      <option v-for="(v, k) in modes" :value="k" :key="k">{{ v }}</option>
    </select></label
  >
  <label class="tool-select context"
    ><Plus v-if="!ctx" :size="16" /><BookOpen v-else :size="16" /><span>{{ ctxLabel }}</span
    ><select
      id="context"
      :disabled="pending"
      :value="ctx"
      aria-label="上下文术语"
      @change="emit('context', $event.target.value)"
    >
      <option value="">无指定术语</option>
      <option v-for="c in catalog" :value="c.id" :key="c.id">{{ c.name }}</option>
    </select></label
  >
  <details id="options">
    <summary title="问答设置" aria-label="问答设置"><SlidersHorizontal :size="17" /></summary>
    <div class="settings">
      <label
        >回答生成<select
          id="generator"
          :value="!cloud && settings.generator === 'lingshu' ? 'extract' : settings.generator"
          @change="updateSetting('generator', $event.target.value)"
        >
          <option value="lingshu" :disabled="!cloud">Lingshu-32B · 流式</option>
          <option value="extract">资料摘要</option>
          <option value="ollama">Ollama</option>
          <option value="lora">LoRA</option>
        </select></label
      >
      <label
        >SAG2 本地评分<select
          id="scorer"
          :value="settings.scorer"
          @change="updateSetting('scorer', $event.target.value)"
        >
          <option value="rules">原规则</option>
          <option value="seeds">模型评分</option>
          <option value="rule_rerank">规则评分与重排</option>
          <option value="trained">模型评分与重排</option>
        </select></label
      >
      <label
        >候选上限<input
          id="budget"
          type="number"
          required
          min="1"
          max="48"
          :value="settings.candidate_limit"
          @input="updateSetting('candidate_limit', numberSetting($event))"
      /></label>
      <label
        >引用上限<input
          id="limit"
          type="number"
          required
          min="1"
          max="12"
          :value="settings.limit"
          @input="updateSetting('limit', numberSetting($event))"
      /></label>
      <label
        >复核方式<select
          id="reviewer"
          :value="settings.reviewer"
          @change="updateSetting('reviewer', $event.target.value)"
        >
          <option value="none">规则校验</option>
          <option value="dsh">规则 + DSH（实验）</option>
        </select></label
      >
      <label v-if="health.models?.reranker?.enabled && cloud">
        Qwen 重排
        <select id="rerank" :value="String(settings.rerank)" @change="setRerank">
          <option value="jev" :disabled="!health.models?.reranker?.adaptive">JEV 按需决定</option>
          <option value="true">全量重排</option>
          <option value="false">关闭重排</option>
        </select>
      </label>
      <div>
        <label
          ><input
            type="checkbox"
            id="relation"
            :checked="settings.relation_lookup"
            @change="updateSetting('relation_lookup', $event.target.checked)"
          />补查中间关系</label
        ><label
          ><input
            type="checkbox"
            id="endpoint"
            :checked="settings.endpoint_lookup"
            @change="updateSetting('endpoint_lookup', $event.target.checked)"
          />补查终点定义</label
        >
      </div>
      <small
        >按需模式会把当前子问和候选排名信息发给 JEV。启用 Qwen 时还会发送候选段落文本。SAG2
        在本地扩展关系。</small
      >
    </div>
  </details>
  <button id="go" class="primary" :disabled="pending || uploading">
    {{ pending ? '检索中' : '提问' }} <ArrowUp :size="18" />
  </button>
</template>