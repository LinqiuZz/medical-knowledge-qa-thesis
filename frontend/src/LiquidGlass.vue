<script setup>
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { mountLiquidGlass, supportsWebGPU } from './webgpu/liquidGlass.js'

const props = defineProps({
  variant: {
    type: String,
    default: 'hero',
  },
  active: {
    type: Boolean,
    default: true,
  },
})

const canvasRef = ref(null)
const ready = ref(false)
const reducedMotion = ref(false)

let controller = null
let hostEl = null
let mediaQuery = null
let themeObserver = null
let disposed = false

function readDark() {
  return document.documentElement.dataset.theme === 'night'
}

function readStill() {
  return document.documentElement.classList.contains('still') || Boolean(mediaQuery?.matches)
}

function syncState() {
  const paused = !props.active || readStill()
  reducedMotion.value = readStill()
  controller?.setTheme(readDark())
  controller?.setPaused(paused)
}

function onPointerMove(e) {
  if (!controller?.active || !hostEl) return
  const rect = hostEl.getBoundingClientRect()
  if (rect.width <= 0 || rect.height <= 0) return
  const nx = (e.clientX - rect.left) / rect.width
  const ny = (e.clientY - rect.top) / rect.height
  controller.setPointer(nx, ny, true)
}

function onPointerLeave() {
  controller?.setPointer(0.5, 0.5, false)
}

function onMotionChange() {
  syncState()
}

watch(
  () => props.active,
  () => {
    syncState()
  },
)

onMounted(async () => {
  if (!supportsWebGPU()) return
  mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  mediaQuery.addEventListener?.('change', onMotionChange)
  reducedMotion.value = readStill()

  themeObserver = new MutationObserver(() => syncState())
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme', 'class'],
  })

  const canvas = canvasRef.value
  if (!canvas) return
  hostEl = canvas.parentElement
  hostEl?.addEventListener('pointermove', onPointerMove, { passive: true })
  hostEl?.addEventListener('pointerleave', onPointerLeave, { passive: true })

  const instance = await mountLiquidGlass(canvas, {
    variant: props.variant,
    dark: readDark(),
    paused: !props.active || readStill(),
    onReady() {
      if (!disposed) ready.value = true
    },
    onFallback() {
      if (!disposed) ready.value = false
    },
  })

  if (disposed) {
    instance.destroy()
    return
  }
  controller = instance
  syncState()
})

onUnmounted(() => {
  disposed = true
  hostEl?.removeEventListener('pointermove', onPointerMove)
  hostEl?.removeEventListener('pointerleave', onPointerLeave)
  mediaQuery?.removeEventListener?.('change', onMotionChange)
  themeObserver?.disconnect()
  controller?.destroy()
  controller = null
  hostEl = null
})
</script>

<template>
  <canvas
    ref="canvasRef"
    class="liquid-glass-layer"
    :class="[variant, { ready: ready && active && !reducedMotion }]"
    aria-hidden="true"
  ></canvas>
</template>

<style scoped>
.liquid-glass-layer {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
  pointer-events: none;
  z-index: 0;
  opacity: 0;
  transition: opacity 0.45s ease;
}
.liquid-glass-layer.ready {
  opacity: 1;
}
.liquid-glass-layer.login.ready {
  opacity: 0.92;
}
</style>
