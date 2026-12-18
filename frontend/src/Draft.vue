<script setup>
import { ref } from 'vue'
const props = defineProps({ article: Object, existing: Boolean })
const emit = defineEmits(['dirty', 'save'])
const jsonMode = ref(false),
  json = ref(''),
  error = ref('')
const labels = {
  definition: '定义',
  comparison: '比较',
  procedure: '操作说明',
  context: '背景',
  limitation: '局限',
}
const sourceFields = { source: '来源编号', title: '资料标题', publisher: '发布机构', url: '原文链接' }
const entityFields = { id: '实体编号', name: '名称', kind: '类别' }
const passageFields = {
  excerpt: '原文摘录',
  summary: '中文摘要',
  terms: '检索词（每行一个）',
  entities: '实体编号（主体填首行，每行一个）',
  misconception: '易混点（可选）',
}
const relationFields = { subject: '起点编号', predicate: '关系名称', object: '终点编号' }
function hydrate(a) {
  return {
    ...a,
    entities: a.entities.map((e) => ({ ...e, aliases: (e.aliases || []).join('\n') })),
    passages: a.passages.map((p) => ({
      ...p,
      terms: p.terms.join('\n'),
      entities: p.entities.join('\n'),
      relations: (p.relations || []).map((r) => ({ ...r })),
    })),
  }
}
const form = ref(hydrate(props.article))
const split = (value) =>
  value
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean)
function read() {
  if (jsonMode.value) return JSON.parse(json.value)
  const a = form.value
  return {
    ...a,
    entities: a.entities.map((e) => ({ ...e, aliases: split(e.aliases) })),
    passages: a.passages.map((p) => ({
      ...p,
      misconception: p.misconception?.trim() || null,
      entities: split(p.entities),
      terms: split(p.terms),
    })),
  }
}
function toggle() {
  error.value = ''
  try {
    if (jsonMode.value) form.value = hydrate(read())
    else json.value = JSON.stringify(read(), null, 2)
    jsonMode.value = !jsonMode.value
  } catch {
    error.value = '请核对 JSON 结构、实体与证据段落。'
  }
}
function mutate(rows, index, value = {}) {
  if (index == null) rows.push(value)
  else if (rows.length <= 1 && (rows === form.value.entities || rows === form.value.passages)) {
    error.value = '至少需要一个实体和一个证据段落。'
    return
  } else rows.splice(index, 1)
  dirty()
}
function dirty() {
  error.value = ''
  emit('dirty')
}
function save() {
  try {
    const data = read()
    if (!data || typeof data !== 'object') throw Error()
    emit('save', data)
  } catch {
    error.value = 'JSON 格式不正确，请核对引号、逗号和括号。'
  }
}
</script>
<template>
  <details class="line revision-form" :open="!existing">
    <summary>编辑资料并另存草稿</summary>
    <button type="button" data-view @click="toggle">切换到{{ jsonMode ? '表单' : ' JSON' }}</button>
    <div v-show="!jsonMode" class="fields" @input="dirty">
      <div class="form-grid">
        <label v-for="(text, key) in sourceFields" :key="key"
          >{{ text
          }}<input
            :type="key === 'url' ? 'url' : 'text'"
            :readonly="existing && key === 'source'"
            :data-key="key"
            v-model="form[key]"
        /></label>
      </div>
      <p class="muted">编号用字母、数字、下划线或短横线。关联已有概念时沿用原编号、名称和类别。</p>
      <datalist id="entityKeys">
        <option v-for="(e, i) in form.entities" :value="e.id" :key="i">{{ e.name }}</option>
      </datalist>
      <fieldset class="entity" v-for="(e, i) of form.entities" :key="i">
        <legend>实体 {{ i + 1 }}</legend>
        <div class="form-grid">
          <label v-for="(text, k) of entityFields" :key="k"
            >{{ text }}<input :data-key="k" v-model="e[k]"
          /></label>
          <label>别名（每行一个，可选）<textarea data-key="aliases" v-model="e.aliases"></textarea></label>
        </div>
        <button data-remove class="textbtn danger" @click="mutate(form.entities, i)">移除实体</button>
      </fieldset>
      <button data-add="entity" @click="mutate(form.entities, null, { aliases: '' })">＋ 添加实体</button>
      <fieldset class="passage" v-for="(p, i) of form.passages" :key="i">
        <legend>证据段落 {{ i + 1 }}</legend>
        <div class="form-grid">
          <label>章节或页码<input data-key="section" v-model="p.section" /></label
          ><label
            >段落类型<select data-key="kind" v-model="p.kind" @change="dirty">
              <option v-for="(t, k) in labels" :key="k" :value="k">{{ t }}</option>
            </select></label
          >
        </div>
        <label v-for="(text, k) of passageFields" :key="k"
          >{{ text }}<textarea :data-key="k" v-model="p[k]" rows="3"></textarea>
        </label>
        <fieldset class="relation" v-for="(r, j) of p.relations" :key="j">
          <legend>关系 {{ j + 1 }}</legend>
          <div class="form-grid">
            <label v-for="(text, k) of relationFields" :key="k"
              >{{ text
              }}<input :data-key="k" :list="k === 'predicate' ? undefined : 'entityKeys'" v-model="r[k]"
            /></label>
          </div>
          <button data-remove class="textbtn danger" @click="mutate(p.relations, j)">移除关系</button>
        </fieldset>
        <button data-add="relation" @click="mutate(p.relations)">＋ 添加关系</button
        ><button data-remove class="textbtn danger" @click="mutate(form.passages, i)">移除段落</button>
      </fieldset>
      <button
        data-add="passage"
        @click="mutate(form.passages, null, { kind: 'definition', entities: '', terms: '', relations: [] })"
      >
        ＋ 添加段落
      </button>
    </div>
    <textarea
      v-show="jsonMode"
      v-model="json"
      id="json"
      class="mono"
      rows="16"
      aria-label="来源 JSON"
      @input="dirty"
    ></textarea>
    <p class="edit-error" role="status">{{ error }}</p>
    <button class="primary" data-action="save" @click="save">提交新草稿</button>
  </details>
</template>
