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

function detachListeners() {
  hostEl?.removeEventListener('pointermove', onPointerMove)
  hostEl?.removeEventListener('pointerleave', onPointerLeave)
  mediaQuery?.removeEventListener?.('change', onMotionChange)
  themeObserver?.disconnect()
  hostEl = null
  mediaQuery = null
  themeObserver = null
}

watch(
  () => props.active,
  () => {
    syncState()
  },
)

onMounted(async () => {
  const canvas = canvasRef.value
  if (!canvas || !supportsWebGPU()) return
  mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  reducedMotion.value = readStill()
  let fellBack = false
  const instance = await mountLiquidGlass(canvas, {
    variant: props.variant,
    dark: readDark(),
    paused: !props.active || readStill(),
    onReady() {
      if (!disposed) ready.value = true
    },
    onFallback() {
      fellBack = true
      detachListeners()
      controller = null
      if (!disposed) ready.value = false
    },
  })

  if (disposed || fellBack || !instance.active) {
    instance.destroy()
    detachListeners()
    return
  }
  controller = instance
  hostEl = canvas.parentElement
  hostEl?.addEventListener('pointermove', onPointerMove, { passive: true })
  hostEl?.addEventListener('pointerleave', onPointerLeave, { passive: true })
  mediaQuery.addEventListener?.('change', onMotionChange)
  themeObserver = new MutationObserver(() => syncState())
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme', 'class'],
  })
  syncState()
})

onUnmounted(() => {
  disposed = true
  detachListeners()
  controller?.destroy()
  controller = null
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
