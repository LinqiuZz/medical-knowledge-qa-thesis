<script setup>
import { FileText, Image as ImageIcon, LoaderCircle, X } from '@lucide/vue'
import { sizeLabel } from '../attachments.js'

defineProps({
  attachments: { type: Array, required: true },
  pending: Boolean,
  error: { type: String, default: '' },
})
const emit = defineEmits(['remove'])
</script>
<template>
  <div class="attachments" v-if="attachments.length" aria-label="已选附件">
    <div class="attachment" v-for="item in attachments" :key="item.key">
      <img v-if="item.kind === 'image' && item.url" :src="item.url" :alt="item.name" loading="lazy" />
      <span v-else class="attachment-icon">
        <LoaderCircle v-if="item.uploading" :size="18" class="spin" />
        <ImageIcon v-else-if="item.kind === 'image'" :size="19" />
        <FileText v-else :size="19" />
      </span>
      <span class="attachment-copy">
        <b :title="item.name">{{ item.name }}</b>
        <small :title="item.warning || ''">{{
          item.uploading ? '上传中…' : item.warning || sizeLabel(item.size)
        }}</small>
      </span>
      <button
        type="button"
        class="plain attachment-remove"
        :aria-label="'移除 ' + item.name"
        :disabled="pending || item.uploading"
        @click="emit('remove', item)"
      >
        <X :size="15" />
      </button>
    </div>
  </div>
  <p class="attachment-error" v-if="error" role="alert">{{ error }}</p>
</template>
<style scoped>
.attachments {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}
.attachment {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  max-width: min(100%, 270px);
  padding: 6px 7px 6px 8px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--shade);
}
.attachment > img {
  flex: 0 0 42px;
  width: 42px;
  height: 42px;
  border-radius: 8px;
  background: var(--soft);
  object-fit: cover;
}
.attachment-icon {
  display: grid;
  flex: 0 0 42px;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 8px;
  background: var(--soft);
  color: var(--primary);
}
.attachment-copy {
  display: flex;
  flex-direction: column;
  min-width: 0;
  line-height: 1.35;
}
.attachment-copy b {
  max-width: 168px;
  overflow: hidden;
  font-size: 12px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.attachment-copy small {
  overflow: hidden;
  color: var(--muted);
  font-size: 11px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.attachment-remove {
  padding: 5px;
  color: var(--muted);
}
.attachment-error {
  margin: 7px 0 0;
  color: #c0392b;
  font-size: 12px;
}
.spin {
  animation: attachment-spin 0.9s linear infinite;
}
@keyframes attachment-spin {
  to {
    transform: rotate(360deg);
  }
}
@media (max-width: 640px) {
  .attachment {
    max-width: 100%;
  }
}
:global(:root[data-theme='night']) .attachment-error {
  color: #ff9b93;
}
</style>