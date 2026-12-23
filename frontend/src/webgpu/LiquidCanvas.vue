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
let disposed = false

watch(
  () => [props.dark, props.quiet, props.mode],
  ([dark, quiet, mode]) => {
    handle?.setOptions({ dark, quiet, mode })
  },
)

onMounted(async () => {
  if (!canvas.value) return
  const initial = { ...props }
  const mounted = await mountLiquidShader(canvas.value, initial)
  if (disposed) {
    mounted.destroy()
    return
  }
  handle = mounted
  if (Object.keys(initial).some(key => initial[key] !== props[key])) handle.setOptions(props)
  emit('renderer', handle.renderer)
})

onUnmounted(() => {
  disposed = true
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
