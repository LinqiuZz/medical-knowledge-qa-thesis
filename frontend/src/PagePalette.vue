<script setup>
import { computed, ref, watch } from 'vue'
import { Search, X } from '@lucide/vue'
import { onKeyStroke } from '@vueuse/core'
import {
  DialogRoot, DialogTrigger, DialogPortal, DialogOverlay, DialogContent, DialogTitle, DialogClose,
  ListboxRoot, ListboxFilter, ListboxContent, ListboxItem,
} from 'reka-ui'

const props = defineProps({ groups: Array, href: Function })
const open = ref(false)
const query = ref('')
watch(open, () => { query.value = '' })
const pages = computed(() =>
  props.groups.flatMap(([group, items]) =>
    items.filter(([key, title]) =>
      (title + ' ' + group + ' ' + key).includes(query.value.trim().toLowerCase()),
    ).map(([key, title, icon]) => ({ key, title, icon, group })),
  ),
)

onKeyStroke(['k', 'K'], (event) => {
  if (!(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey ||
      event.isComposing || event.defaultPrevented || document.querySelector('#details, [role=listbox][data-state=open]')) return
  event.preventDefault()
  if (!event.repeat) open.value = !open.value
})

function navigate(key) {
  open.value = false
  location.assign(props.href(key))
}
</script>

<template>
  <DialogRoot v-model:open="open">
    <DialogTrigger class="plain" aria-label="搜索页面" title="搜索页面 (Ctrl / ⌘ K)">
      <Search :size="19" />
    </DialogTrigger>
    <DialogPortal>
      <DialogOverlay class="palette-overlay" />
      <DialogContent class="palette" :aria-describedby="undefined">
        <DialogTitle class="palette-title">快速跳转</DialogTitle>
        <ListboxRoot @update:model-value="navigate">
          <div class="palette-search">
            <Search :size="19" />
            <ListboxFilter v-model="query" auto-focus aria-label="页面名称" placeholder="搜索页面或分组…" />
            <DialogClose class="plain" aria-label="关闭搜索"><X :size="18" /></DialogClose>
          </div>
          <ListboxContent class="palette-list" aria-label="可访问页面">
            <ListboxItem v-for="page in pages" :key="page.key" :value="page.key" class="palette-item">
              <component :is="page.icon" :size="17" />
              {{ page.title }}<small>{{ page.group }}</small>
            </ListboxItem>
          </ListboxContent>
          <p v-if="!pages.length" role="status">没有匹配的页面</p>
        </ListboxRoot>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

<style scoped>
.palette-overlay {
  position: fixed;
  inset: 0;
  background: #11193666;
  z-index: 1100;
}
.palette {
  position: fixed;
  z-index: 1101;
  inset: 10dvh 0 auto;
  margin: auto;
  width: min(480px, 94vw);
  border-radius: 18px;
  background: linear-gradient(var(--paper), var(--paper)), var(--bg);
  color: var(--ink);
  box-shadow: 0 20px 70px #10153738;
  overflow: auto;
  max-height: 80dvh;
}
.palette-title {
  margin: 16px 20px 0;
  font-size: 14px;
}
.palette-search, .palette-item {
  display: flex;
  align-items: center;
  gap: 12px;
}
.palette-search {
  padding: 8px 14px 8px 20px;
  border-bottom: 1px solid var(--line);
}
.palette-search input {
  flex: 1;
  min-width: 0;
  border: none;
  background: transparent;
  color: inherit;
  font-size: 16px;
  padding: 8px 0;
  outline-offset: 2px;
  box-shadow: none;
}
.palette-list {
  max-height: 54dvh;
  overflow: auto;
  padding: 8px;
}
.palette-item {
  padding: 0 12px;
  min-height: 44px;
  border-radius: 10px;
  cursor: pointer;
  font-size: 14px;
}
.palette-item small {
  margin-left: auto;
  color: var(--muted);
}
.palette-item[data-highlighted], .palette-item:hover {
  background: var(--soft);
  color: var(--primary);
}
.palette p {
  text-align: center;
  margin: 10px 0 26px;
  color: var(--muted);
}
</style>
