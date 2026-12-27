<script setup>
import { Check, ChevronDown } from '@lucide/vue'
import {
  SelectContent, SelectIcon, SelectItem, SelectItemIndicator, SelectItemText,
  SelectPortal, SelectRoot, SelectTrigger, SelectValue, SelectViewport,
} from 'reka-ui'

defineProps({ id: String, label: String, all: String, options: Object, disabled: Boolean, disabledKey: String })
const value = defineModel({ type: String, required: true })
// Reka 保留空字符串用于清空；用不同前缀区分“全部”和任意业务键。
</script>

<template>
  <label>
    {{ label }}
    <SelectRoot
      :model-value="value ? 'key:' + value : 'all'"
      :disabled="disabled"
      @update:model-value="value = $event === 'all' ? '' : $event.slice(4)"
    >
      <SelectTrigger :id="id" :aria-label="label" class="book-trigger">
        <SelectValue :placeholder="all" />
        <SelectIcon as-child><ChevronDown :size="16" /></SelectIcon>
      </SelectTrigger>
      <SelectPortal>
        <SelectContent class="book-menu" position="popper" :side-offset="5" :collision-padding="10">
          <SelectViewport>
            <SelectItem v-if="all" value="all" class="book-option">
              <SelectItemText>{{ all }}</SelectItemText>
              <SelectItemIndicator><Check :size="16" /></SelectItemIndicator>
            </SelectItem>
            <SelectItem v-for="(item, key) in options" :key="key" :disabled="key === disabledKey" :value="'key:' + key" class="book-option">
              <SelectItemText><slot :item="item" /></SelectItemText>
              <SelectItemIndicator><Check :size="16" /></SelectItemIndicator>
            </SelectItem>
          </SelectViewport>
        </SelectContent>
      </SelectPortal>
    </SelectRoot>
  </label>
</template>

<style>
.book-trigger, .book-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  color: var(--ink);
}
.book-trigger {
  min-width: 0;
}
.book-trigger:disabled {
  opacity: 0.6;
}
.book-trigger span:first-child {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.book-menu {
  z-index: 1100;
  width: min(max(250px, var(--reka-select-trigger-width)), 92vw);
  max-height: min(340px, var(--reka-select-content-available-height));
  padding: 5px;
  background: var(--paper-solid, var(--bg));
  border: 1px solid var(--line);
  border-radius: 12px;
  box-shadow: 0 12px 36px #10153728;
}
.book-option {
  padding: 8px 12px;
  min-height: 44px;
  border-radius: 8px;
  overflow-wrap: anywhere;
  cursor: pointer;
}
.book-option[data-highlighted] {
  background: var(--soft);
  color: var(--primary);
  outline: none;
}
</style>
