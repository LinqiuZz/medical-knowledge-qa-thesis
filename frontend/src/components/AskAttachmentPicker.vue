<script setup>
import { ref } from 'vue'
import { Paperclip } from '@lucide/vue'
import { ACCEPT, MAX_FILES, attachmentCountLabel } from '../attachments.js'

const props = defineProps({
  attachments: { type: Array, required: true },
  pending: Boolean,
  uploading: Boolean,
  maxFiles: { type: Number, default: MAX_FILES },
  accept: { type: String, default: ACCEPT },
})
const emit = defineEmits(['files'])
const input = ref()
function openPicker() {
  input.value?.click()
}
function choose(event) {
  const files = [...(event.target.files || [])]
  event.target.value = ''
  if (files.length) emit('files', files)
}
</script>
<template>
  <button
    type="button"
    class="tool-select attach-btn"
    :disabled="pending || uploading || attachments.length >= maxFiles"
    title="上传图片或文件，单个不超过 50 MB"
    aria-label="上传图片或文件，单个不超过 50 MB"
    @click="openPicker"
  >
    <Paperclip :size="17" /><span
      >附件{{ attachmentCountLabel(attachments.length, maxFiles) }}</span
    >
  </button>
  <input
    ref="input"
    id="attachment-input"
    type="file"
    multiple
    hidden
    :accept="accept"
    @change="choose"
  />
</template>
<style scoped>
.attach-btn:disabled {
  opacity: 0.55;
}
@media (max-width: 407px) {
  .attach-btn span {
    display: none;
  }
}
</style>