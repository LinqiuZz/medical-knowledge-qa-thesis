<script setup>
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { mountLiquidShader } from './engine.js'

const props = defineProps({
  dark: Boolean,
  quiet: Boolean,
  mode: { type: String, default: 'clinical' },
})
const emit = defineEmits(['renderer'])
const canvas = ref(null)
let handle = null

watch(
  () => [props.dark, props.quiet, props.mode],
  ([dark, quiet, mode]) => {
    handle?.setOptions({ dark, quiet, mode })
  },
)

onMounted(async () => {
  if (!canvas.value) return
  handle = await mountLiquidShader(canvas.value, {
    dark: props.dark,
    quiet: props.quiet,
    mode: props.mode,
  })
  emit('renderer', handle.renderer)
})

onUnmounted(() => {
  handle?.destroy()
  handle = null
})
</script>

<template>
  <canvas ref="canvas" class="liquid-gpu-canvas" aria-hidden="true"></canvas>
</template>

<style scoped>
.liquid-gpu-canvas {
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100vh;
  z-index: 0;
  pointer-events: none;
  display: block;
}
</style>
