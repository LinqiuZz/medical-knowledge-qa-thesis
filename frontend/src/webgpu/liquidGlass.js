import shaderSource from './shaders/liquidGlass.wgsl?raw'

export const UNIFORM_FLOAT_COUNT = 12
export const UNIFORM_BYTE_SIZE = 64

export function supportsWebGPU(nav = globalThis.navigator) {
  return Boolean(nav && nav.gpu && typeof nav.gpu.requestAdapter === 'function')
}

export function computeCardiacPulse(seconds) {
  // ~70 bpm double-peaked cardiac envelope (systolic QRS + gentler T wave)
  const phase = ((seconds * 1.16) % 1 + 1) % 1
  const qrs = Math.exp(-Math.pow((phase - 0.16) * 14, 2))
  const tWave = 0.42 * Math.exp(-Math.pow((phase - 0.38) * 7.5, 2))
  return Math.min(1, qrs + tWave)
}

export function stepSpring(state, targetX, targetY, dt) {
  const step = Math.min(Math.max(dt, 0.001), 0.05)
  const stiffness = 68
  const damping = 15
  const ax = (targetX - state.x) * stiffness - state.vx * damping
  const ay = (targetY - state.y) * stiffness - state.vy * damping
  state.vx += ax * step
  state.vy += ay * step
  state.x += state.vx * step
  state.y += state.vy * step
  return state
}

export function packUniforms(out, params) {
  out[0] = params.width
  out[1] = params.height
  out[2] = params.pointerX
  out[3] = params.pointerY
  out[4] = Math.max(-0.35, Math.min(0.35, params.vx))
  out[5] = Math.max(-0.35, Math.min(0.35, params.vy))
  out[6] = params.time
  out[7] = params.hover
  out[8] = params.dark ? 1 : 0
  out[9] = params.variant === 'login' ? 1 : 0
  out[10] = params.beat
  out[11] = 0
  return out
}

export async function mountLiquidGlass(canvas, options = {}) {
  const noop = {
    active: false,
    setPointer() {},
    setTheme() {},
    setPaused() {},
    destroy() {},
  }
  if (!canvas || !supportsWebGPU()) return noop

  let destroyed = false
  let device = null
  let uniformBuffer = null
  let rafId = 0
  let resizeObserver = null
  let intersectionObserver = null
  let visible = true
  let paused = Boolean(options.paused)
  let dark = Boolean(options.dark)
  const variant = options.variant === 'login' ? 'login' : 'hero'
  const restX = variant === 'login' ? 0.56 : 0.78
  const restY = variant === 'login' ? 0.54 : 0.52

  const spring = { x: restX, y: restY, vx: 0, vy: 0 }
  let targetX = restX
  let targetY = restY
  let pointerInside = false
  let hover = 0
  let elapsed = 0
  let lastFrame = 0
  let firstFrameSent = false
  let pixelWidth = 1
  let pixelHeight = 1

  const uniformData = new Float32Array(UNIFORM_FLOAT_COUNT)

  function stopLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId)
      rafId = 0
    }
    lastFrame = 0
  }

  function teardown(notifyFallback = false) {
    if (destroyed) return
    destroyed = true
    stopLoop()
    document.removeEventListener('visibilitychange', onVisibility)
    resizeObserver?.disconnect()
    intersectionObserver?.disconnect()
    try {
      uniformBuffer?.destroy()
    } catch {
      // Ignore cleanup failures after GPU context loss.
    }
    try {
      device?.destroy()
    } catch {
      // Ignore cleanup failures after GPU context loss.
    }
    uniformBuffer = null
    device = null
    if (notifyFallback) options.onFallback?.()
  }

  let context = null
  let pipeline = null
  let bindGroup = null
  let format = null

  function configureSurface() {
    if (destroyed || !device || !context) return false
    const rect = canvas.getBoundingClientRect()
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const width = Math.max(1, Math.round(rect.width * dpr))
    const height = Math.max(1, Math.round(rect.height * dpr))
    if (width === pixelWidth && height === pixelHeight && canvas.width === width && canvas.height === height) {
      return true
    }
    pixelWidth = width
    pixelHeight = height
    canvas.width = width
    canvas.height = height
    context.configure({
      device,
      format,
      alphaMode: 'premultiplied',
    })
    return true
  }

  function render(now) {
    rafId = 0
    if (destroyed || paused || !visible || document.hidden || !device || !context || !pipeline) return

    const dt = lastFrame ? Math.min(0.05, Math.max(0.001, (now - lastFrame) / 1000)) : 1 / 60
    lastFrame = now
    elapsed += dt

    const hoverTarget = pointerInside ? 1 : 0
    hover += (hoverTarget - hover) * Math.min(1, dt * 6.5)
    const tx = pointerInside ? targetX : restX
    const ty = pointerInside ? targetY : restY
    stepSpring(spring, tx, ty, dt)

    try {
      // configureSurface() can throw when the device is lost or resized concurrently.
      // Keep it inside the render guard so the failure tears down instead of escaping rAF.
      if (!configureSurface()) return

      packUniforms(uniformData, {
        width: pixelWidth,
        height: pixelHeight,
        pointerX: spring.x,
        pointerY: spring.y,
        vx: spring.vx * 0.25,
        vy: spring.vy * 0.25,
        time: elapsed,
        hover,
        dark,
        variant,
        beat: computeCardiacPulse(elapsed),
      })

      device.queue.writeBuffer(uniformBuffer, 0, uniformData)
      const texture = context.getCurrentTexture()
      const encoder = device.createCommandEncoder()
      const pass = encoder.beginRenderPass({
        colorAttachments: [
          {
            view: texture.createView(),
            clearValue: { r: 0, g: 0, b: 0, a: 0 },
            loadOp: 'clear',
            storeOp: 'store',
          },
        ],
      })
      pass.setPipeline(pipeline)
      pass.setBindGroup(0, bindGroup)
      pass.draw(3, 1, 0, 0)
      pass.end()
      device.queue.submit([encoder.finish()])
      if (!firstFrameSent) {
        firstFrameSent = true
        options.onReady?.()
      }
    } catch {
      teardown(true)
      return
    }

    rafId = requestAnimationFrame(render)
  }

  function schedule() {
    if (destroyed || paused || !visible || document.hidden || rafId) return
    rafId = requestAnimationFrame(render)
  }

  function onVisibility() {
    if (document.hidden) {
      stopLoop()
    } else {
      schedule()
    }
  }

  try {
    const adapter = await navigator.gpu.requestAdapter({ powerPreference: 'low-power' })
    if (!adapter || destroyed) return noop

    device = await adapter.requestDevice()
    if (destroyed) {
      device.destroy()
      return noop
    }

    device.lost.then(() => teardown(true))

    context = canvas.getContext('webgpu')
    if (!context) {
      teardown(false)
      return noop
    }

    format = navigator.gpu.getPreferredCanvasFormat()
    const shaderModule = device.createShaderModule({ code: shaderSource })
    if (typeof shaderModule.getCompilationInfo === 'function') {
      const info = await shaderModule.getCompilationInfo()
      if (destroyed) {
        teardown(false)
        return noop
      }
      if (info.messages.some((m) => m.type === 'error')) {
        teardown(false)
        return noop
      }
    }

    // createRenderPipeline/createBindGroup report validation failures asynchronously
    // as GPUValidationError instead of throwing. Capture them in a validation error
    // scope so a rejected pipeline falls back silently rather than painting nothing
    // and still announcing readiness.
    let creationFailed = false
    let scopeOpen = false
    try {
      if (typeof device.pushErrorScope === 'function' && typeof device.popErrorScope === 'function') {
        device.pushErrorScope('validation')
        scopeOpen = true
      }
      uniformBuffer = device.createBuffer({
        size: UNIFORM_BYTE_SIZE,
        usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
      })

      pipeline = device.createRenderPipeline({
        layout: 'auto',
        vertex: {
          module: shaderModule,
          entryPoint: 'vs_main',
        },
        fragment: {
          module: shaderModule,
          entryPoint: 'fs_main',
          targets: [{ format }],
        },
        primitive: { topology: 'triangle-list' },
      })

      bindGroup = device.createBindGroup({
        layout: pipeline.getBindGroupLayout(0),
        entries: [{ binding: 0, resource: { buffer: uniformBuffer } }],
      })
    } catch {
      creationFailed = true
    }
    if (scopeOpen) {
      try {
        if (await device.popErrorScope()) creationFailed = true
      } catch {
        creationFailed = true
      }
    }
    if (destroyed) {
      teardown(false)
      return noop
    }
    if (creationFailed || !uniformBuffer || !pipeline || !bindGroup) {
      teardown(false)
      return noop
    }

    configureSurface()

    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        if (destroyed) return
        try {
          configureSurface()
        } catch {
          teardown(true)
        }
      })
      resizeObserver.observe(canvas)
    }

    if (typeof IntersectionObserver !== 'undefined') {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          visible = entries.some((entry) => entry.isIntersecting)
          if (visible) schedule()
          else stopLoop()
        },
        { threshold: 0.01 },
      )
      intersectionObserver.observe(canvas)
    }

    document.addEventListener('visibilitychange', onVisibility)
    schedule()

    return {
      active: true,
      setPointer(nx, ny, inside) {
        pointerInside = Boolean(inside)
        if (pointerInside) {
          targetX = Math.max(0, Math.min(1, nx))
          targetY = Math.max(0, Math.min(1, ny))
        }
      },
      setTheme(isDark) {
        dark = Boolean(isDark)
      },
      setPaused(nextPaused) {
        paused = Boolean(nextPaused)
        if (paused) stopLoop()
        else schedule()
      },
      destroy() {
        teardown(false)
      },
    }
  } catch {
    teardown(false)
    return noop
  }
}
