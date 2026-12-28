<script setup>
import { Check, ChevronDown } from '@lucide/vue'
import {
  SelectContent,
  SelectIcon,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectPortal,
  SelectRoot,
  SelectTrigger,
  SelectValue,
  SelectViewport,
} from 'reka-ui'

defineProps({
  id: String,
  label: String,
  all: String,
  options: Object,
  disabled: Boolean,
  disabledKey: String,
})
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
      <SelectTrigger :id="id" :aria-label="label" class="workspace-trigger">
        <SelectValue :placeholder="all" />
        <SelectIcon as-child><ChevronDown :size="16" /></SelectIcon>
      </SelectTrigger>
      <SelectPortal>
        <SelectContent class="workspace-menu" position="popper" :side-offset="5" :collision-padding="10">
          <SelectViewport>
            <SelectItem v-if="all" value="all" class="workspace-option">
              <SelectItemText>{{ all }}</SelectItemText>
              <SelectItemIndicator><Check :size="16" /></SelectItemIndicator>
            </SelectItem>
            <SelectItem
              v-for="(item, key) in options"
              :key="key"
              :disabled="key === disabledKey"
              :value="'key:' + key"
              class="workspace-option"
            >
              <SelectItemText><slot :item="item" /></SelectItemText>
              <SelectItemIndicator><Check :size="16" /></SelectItemIndicator>
            </SelectItem>
          </SelectViewport>
        </SelectContent>
      </SelectPortal>
    </SelectRoot>
  </label>
</template>
