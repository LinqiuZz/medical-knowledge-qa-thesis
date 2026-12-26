<script setup>
import { TooltipArrow, TooltipContent, TooltipPortal, TooltipRoot, TooltipTrigger } from 'reka-ui'

defineProps({
  text: { type: String, default: '' },
  side: { type: String, default: 'bottom' },
})
</script>

<template>
  <TooltipRoot>
    <TooltipTrigger as-child><slot /></TooltipTrigger>
    <TooltipPortal>
      <TooltipContent class="qa-tip" :side="side" :side-offset="7" :collision-padding="8">
        <slot name="content">{{ text }}</slot>
        <TooltipArrow class="qa-tip-arrow" :width="10" :height="5" />
      </TooltipContent>
    </TooltipPortal>
  </TooltipRoot>
</template>
