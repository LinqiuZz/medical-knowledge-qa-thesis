<script setup>
import { useMediaQuery } from '@vueuse/core'
import { CollapsibleContent, CollapsibleRoot, CollapsibleTrigger } from 'reka-ui'
import { ChevronDown, ListFilter } from '@lucide/vue'
import './learning.css'

defineProps({ title: String, summary: String })
const expanded = defineModel({ type: Boolean, required: true })
const narrow = useMediaQuery('(max-width: 960px)')
</script>

<template>
  <CollapsibleRoot
    as="aside"
    class="panel learning-index"
    :open="!narrow || expanded"
    @update:open="expanded = $event"
  >
    <h2>
      <component :is="narrow ? CollapsibleTrigger : 'span'" class="learning-toggle">
        <ListFilter :size="18" />{{ title }}<small>{{ summary }}</small>
        <ChevronDown v-if="narrow" :size="18" />
      </component>
    </h2>
    <CollapsibleContent class="index-body">
      <slot />
    </CollapsibleContent>
  </CollapsibleRoot>
</template>
