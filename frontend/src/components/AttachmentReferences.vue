<script setup>
import { computed } from 'vue'
import { FileText, Paperclip } from '@lucide/vue'
import { splitReferences } from '../qaView.js'

const props = defineProps({
  references: { type: Array, default: () => [] },
  submittedAttachments: { type: Array, default: () => [] },
})
const groups = computed(() => splitReferences(props.references))
</script>
<template>
  <section class="panel attachment-panel" v-if="references.length" aria-label="附件参考">
    <div class="spread">
      <h3><Paperclip :size="19" />附件参考</h3>
      <small class="muted">{{ references.length }} 条</small>
    </div>
    <p class="muted">
      以下是从上传附件中检索到的参考内容，点击可核对原文件；附件仅作本次检索参考，不替代已发布资料。
    </p>
    <div class="attachment-gallery" v-if="groups.images.length">
      <a
        v-for="item in groups.images"
        :key="item.id"
        class="attachment-image"
        :href="item.url"
        :title="item.name"
        target="_blank"
        rel="noreferrer"
      >
        <img :src="item.url" :alt="item.name" loading="lazy" />
        <span>{{ item.name }}</span>
      </a>
    </div>
    <div class="attachment-texts" v-if="groups.texts.length">
      <article class="attachment-text" v-for="item in groups.texts" :key="item.id">
        <div class="spread">
          <a :href="item.url" :title="item.name" target="_blank" rel="noreferrer">
            <FileText :size="15" />{{ item.name }}
          </a>
          <small class="muted">{{ item.match === 'preview' ? '正文预览' : item.section }}</small>
        </div>
        <p>{{ item.text }}</p>
      </article>
    </div>
    <div class="attachment-files" v-if="groups.files.length">
      <a
        v-for="item in groups.files"
        :key="item.id"
        class="attachment-file"
        :href="item.url"
        :title="item.name"
        target="_blank"
        rel="noreferrer"
      >
        <FileText :size="15" />{{ item.name }}
      </a>
    </div>
  </section>
  <section
    class="panel attachment-panel"
    v-else-if="submittedAttachments.length"
    aria-label="附件参考"
  >
    <h3><Paperclip :size="19" />附件参考</h3>
    <p class="muted">本次没有检索到可展示的附件内容，请确认文件是否包含可读文字或图片。</p>
  </section>
</template>
<style scoped>
.attachment-panel {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.attachment-panel h3 {
  display: flex;
  align-items: center;
  gap: 8px;
}
.attachment-panel > p {
  margin: 0;
}
.attachment-gallery {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(112px, 1fr));
  gap: 10px;
}
.attachment-image {
  display: flex;
  flex-direction: column;
  gap: 5px;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--shade);
  text-decoration: none;
}
.attachment-image:hover {
  border-color: var(--primary);
}
.attachment-image img {
  width: 100%;
  height: 104px;
  background: var(--soft);
  object-fit: cover;
}
.attachment-image span {
  padding: 0 8px 7px;
  overflow: hidden;
  color: var(--body);
  font-size: 11px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.attachment-texts {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.attachment-text {
  padding-top: 10px;
  border-top: 1px solid var(--line);
}
.attachment-text:first-child {
  padding-top: 0;
  border-top: 0;
}
.attachment-text .spread {
  align-items: baseline;
  gap: 8px;
}
.attachment-text a {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
  overflow: hidden;
  color: var(--body);
  font-size: 12px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.attachment-text small {
  flex: 0 0 auto;
  white-space: nowrap;
  font-size: 11px;
}
.attachment-text p {
  max-height: 8.8em;
  margin: 7px 0 0;
  padding-right: 4px;
  overflow: auto;
  color: var(--body);
  font-size: 13px;
  line-height: 1.75;
  white-space: pre-wrap;
}
.attachment-files {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.attachment-file {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  max-width: 100%;
  padding: 5px 8px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--shade);
  color: var(--body);
  font-size: 12px;
  text-decoration: none;
}
.attachment-file:hover {
  border-color: var(--primary);
  color: var(--primary);
}
@media (max-width: 640px) {
  .attachment-gallery {
    grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  }
}
</style>