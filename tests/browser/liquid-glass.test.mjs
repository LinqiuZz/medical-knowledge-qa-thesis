import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import test from 'node:test'

const root = dirname(fileURLToPath(import.meta.url))
const repoRoot = join(root, '..', '..')
const wgslPath = join(repoRoot, 'frontend', 'src', 'webgpu', 'shaders', 'liquidGlass.wgsl')
const controllerPath = join(repoRoot, 'frontend', 'src', 'webgpu', 'liquidGlass.js')

// Load pure helpers from liquidGlass.js without requiring Vite's ?raw query loader in Node.
const rawModule = readFileSync(controllerPath, 'utf8').replace(
  /^import shaderSource from .*$/m,
  'const shaderSource = "";',
)
const mod = await import('data:text/javascript;base64,' + Buffer.from(rawModule).toString('base64'))

function installGlobal(t, name, value) {
  const original = Object.getOwnPropertyDescriptor(globalThis, name)
  Object.defineProperty(globalThis, name, { configurable: true, writable: true, value })
  t.after(() => {
    if (original) Object.defineProperty(globalThis, name, original)
    else delete globalThis[name]
  })
}

// In-process WebGPU mock for lifecycle and error-path regression coverage.
// It is not a real adapter: validation failures are injected by the test through popErrorScope.
function createMockGpu(t, options = {}) {
  const frames = new Map()
  let nextFrameId = 0
  const cancelledFrames = []
  const released = []
  const errorScopes = []
  const pushedErrorScopes = []
  const validationErrors = [...(options.validationErrors ?? [])]
  let resolveLost
  const lost = new Promise((resolve) => { resolveLost = resolve })
  const events = new EventTarget()
  events.hidden = false

  const device = {
    lost,
    queue: {
      writeBuffer() {},
      submit() {
        if (options.submitThrows) throw new Error('submit failed')
      },
    },
    createShaderModule: options.createShaderModule ?? (() => ({ getCompilationInfo: async () => ({ messages: [] }) })),
    createBuffer: options.createBuffer ?? (() => ({ destroy: () => released.push('buffer') })),
    createRenderPipeline: options.createRenderPipeline ?? (() => ({ getBindGroupLayout: () => ({}) })),
    createBindGroup: options.createBindGroup ?? (() => ({})),
    createCommandEncoder: () => ({
      beginRenderPass: () => ({ setPipeline() {}, setBindGroup() {}, draw() {}, end() {} }),
      finish: () => ({}),
    }),
    destroy: () => released.push('device'),
  }
  if (options.errorScopes !== false) {
    device.pushErrorScope = (filter) => {
      pushedErrorScopes.push(filter)
      errorScopes.push(filter)
    }
    device.popErrorScope = async () => {
      if (errorScopes.pop() !== 'validation') throw new Error('unexpected error scope filter')
      return validationErrors.shift() ?? null
    }
  }

  installGlobal(t, 'navigator', { gpu: {
    requestAdapter: async () => ({ requestDevice: async () => device }),
    getPreferredCanvasFormat: () => 'bgra8unorm',
  } })
  installGlobal(t, 'GPUBufferUsage', { UNIFORM: 1, COPY_DST: 2 })
  installGlobal(t, 'window', { devicePixelRatio: 1 })
  installGlobal(t, 'document', events)
  installGlobal(t, 'requestAnimationFrame', (cb) => {
    const id = ++nextFrameId
    frames.set(id, cb)
    return id
  })
  installGlobal(t, 'cancelAnimationFrame', (id) => {
    cancelledFrames.push(id)
    frames.delete(id)
  })
  if (options.IntersectionObserver) installGlobal(t, 'IntersectionObserver', options.IntersectionObserver)
  if (options.ResizeObserver) installGlobal(t, 'ResizeObserver', options.ResizeObserver)

  const canvas = {
    width: 0,
    height: 0,
    getContext: options.getContext ?? (() => ({
      configure() {},
      getCurrentTexture: () => ({ createView: () => ({}) }),
    })),
    getBoundingClientRect: () => ({ width: 400, height: 150 }),
  }
  return {
    canvas,
    events,
    frames,
    cancelledFrames,
    released,
    errorScopes,
    pushedErrorScopes,
    lose: () => resolveLost(),
    takeFrame() {
      const next = frames.entries().next()
      if (next.done) return null
      frames.delete(next.value[0])
      return next.value[1]
    },
  }
}

test('WGSL shader defines required entry points and 12-float Uniforms layout', () => {
  const wgsl = readFileSync(wgslPath, 'utf8')
  assert.match(wgsl, /struct Uniforms\s*\{/)
  assert.match(wgsl, /@vertex[\s\S]*fn vs_main/)
  assert.match(wgsl, /@fragment[\s\S]*fn fs_main/)
  assert.match(wgsl, /fn smin\s*\(/)
  assert.match(wgsl, /fn ecgWave\s*\(/)
  assert.equal(mod.UNIFORM_FLOAT_COUNT, 12)
  assert.equal(mod.UNIFORM_BYTE_SIZE, 64)
})

test('supportsWebGPU safely detects missing navigator.gpu', () => {
  assert.equal(mod.supportsWebGPU(undefined), false)
  assert.equal(mod.supportsWebGPU({}), false)
  assert.equal(mod.supportsWebGPU({ gpu: {} }), false)
  assert.equal(mod.supportsWebGPU({ gpu: { requestAdapter: async () => null } }), true)
})

test('mountLiquidGlass returns silent no-op controller when WebGPU is absent', async () => {
  const prevDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'navigator')
  Object.defineProperty(globalThis, 'navigator', {
    value: {},
    configurable: true,
    writable: true,
  })
  try {
    const controller = await mod.mountLiquidGlass({}, { variant: 'hero' })
    assert.equal(controller.active, false)
    assert.doesNotThrow(() => {
      controller.setPointer(0.3, 0.4, true)
      controller.setTheme(true)
      controller.setPaused(true)
      controller.destroy()
    })
  } finally {
    if (prevDescriptor) {
      Object.defineProperty(globalThis, 'navigator', prevDescriptor)
    } else {
      delete globalThis.navigator
    }
  }
})

test('computeCardiacPulse stays bounded in [0, 1] and peaks on systole', () => {
  const samples = []
  for (let i = 0; i < 200; i += 1) {
    const v = mod.computeCardiacPulse(i * 0.01)
    assert.ok(v >= 0 && v <= 1, `out of range: ${v}`)
    samples.push(v)
  }
  assert.ok(Math.max(...samples) > 0.85)
  assert.ok(Math.min(...samples) < 0.05)
})

test('stepSpring converges smoothly toward pointer target without overshooting wildly', () => {
  const state = { x: 0.8, y: 0.5, vx: 0, vy: 0 }
  for (let i = 0; i < 120; i += 1) {
    mod.stepSpring(state, 0.25, 0.65, 1 / 60)
  }
  assert.ok(Math.abs(state.x - 0.25) < 0.01, `x did not converge: ${state.x}`)
  assert.ok(Math.abs(state.y - 0.65) < 0.01, `y did not converge: ${state.y}`)
})

test('packUniforms writes clamped values into expected 12-float slots', () => {
  const buf = new Float32Array(mod.UNIFORM_FLOAT_COUNT)
  mod.packUniforms(buf, {
    width: 1200,
    height: 480,
    pointerX: 0.4,
    pointerY: 0.6,
    vx: 2.5,
    vy: -4.0,
    time: 3.25,
    hover: 0.8,
    dark: true,
    variant: 'login',
    beat: 0.5,
  })
  assert.equal(buf[0], 1200)
  assert.equal(buf[1], 480)
  assert.ok(Math.abs(buf[2] - 0.4) < 1e-6)
  assert.ok(Math.abs(buf[3] - 0.6) < 1e-6)
  assert.ok(Math.abs(buf[4] - 0.35) < 1e-6)
  assert.ok(Math.abs(buf[5] - -0.35) < 1e-6)
  assert.equal(buf[6], 3.25)
  assert.ok(Math.abs(buf[7] - 0.8) < 1e-6)
  assert.equal(buf[8], 1)
  assert.equal(buf[9], 1)
  assert.equal(buf[10], 0.5)
  assert.equal(buf[11], 0)
})

test('signed Gaussian inputs are squared without WGSL pow on negative bases', () => {
  const source = readFileSync(wgslPath, 'utf8')
  assert.doesNotMatch(source, /pow\([^;\n]*, 2\.0\)/)
  assert.match(source, /fn square\(x: f32\) -> f32\s*\{\s*return x \* x;/)
  assert.equal(source.match(/exp\(-square\(/g)?.length, 8)
})

test('device loss cancels the pending frame and releases resources exactly once', async (t) => {
  function install(name, value) {
    const original = Object.getOwnPropertyDescriptor(globalThis, name)
    Object.defineProperty(globalThis, name, { configurable: true, value })
    t.after(() => {
      if (original) Object.defineProperty(globalThis, name, original)
      else delete globalThis[name]
    })
  }
  let lose
  const released = []
  const device = {
    lost: new Promise((resolve) => { lose = resolve }),
    createShaderModule: () => ({}),
    createBuffer: () => ({ destroy: () => released.push('buffer') }),
    createRenderPipeline: () => ({ getBindGroupLayout: () => ({}) }),
    createBindGroup: () => ({}),
    destroy: () => released.push('device'),
  }
  install('navigator', { gpu: {
    requestAdapter: async () => ({ requestDevice: async () => device }),
    getPreferredCanvasFormat: () => 'bgra8unorm',
  } })
  install('GPUBufferUsage', { UNIFORM: 1, COPY_DST: 2 })
  install('window', { devicePixelRatio: 1 })
  const events = new EventTarget()
  install('document', events)
  let requested = 0
  install('requestAnimationFrame', () => ++requested)
  install('cancelAnimationFrame', (id) => released.push(id))
  const control = await mod.mountLiquidGlass({
    getContext: () => ({ configure() {} }),
    getBoundingClientRect: () => ({ width: 400, height: 150 }),
  }, { onFallback: () => released.push('fallback') })
  assert.equal(control.active, true)
  assert.equal(requested, 1)
  lose()
  await device.lost
  events.dispatchEvent(new Event('visibilitychange'))
  control.destroy()
  assert.equal(requested, 1)
  assert.deepEqual(released, [1, 'buffer', 'device', 'fallback'])
})

test('shader compilation error falls back silently without scheduling a frame or reporting ready', async (t) => {
  const env = createMockGpu(t, {
    createShaderModule: () => ({
      getCompilationInfo: async () => ({ messages: [{ type: 'error', message: 'shader compile error' }] }),
    }),
  })
  let ready = 0
  let fallback = 0
  const control = await mod.mountLiquidGlass(env.canvas, {
    onReady: () => { ready += 1 },
    onFallback: () => { fallback += 1 },
  })
  assert.equal(control.active, false)
  assert.equal(env.frames.size, 0)
  assert.equal(ready, 0)
  assert.equal(fallback, 0)
  assert.deepEqual(env.released, ['device'])
  assert.deepEqual(env.pushedErrorScopes, [])
  env.events.dispatchEvent(new Event('visibilitychange'))
  control.setPaused(false)
  assert.equal(env.frames.size, 0)
})

test('shader compilation warnings do not block mounting or the first frame', async (t) => {
  const env = createMockGpu(t, {
    createShaderModule: () => ({
      getCompilationInfo: async () => ({ messages: [{ type: 'warning', message: 'unused variable' }] }),
    }),
  })
  const control = await mod.mountLiquidGlass(env.canvas, {})
  assert.equal(control.active, true)
  assert.equal(env.frames.size, 1)
  assert.deepEqual(env.pushedErrorScopes, ['validation'])
  assert.deepEqual(env.errorScopes, [])
  const frame = env.takeFrame()
  assert.equal(typeof frame, 'function')
  frame(16)
  assert.equal(env.frames.size, 1)
  control.destroy()
  assert.equal(env.frames.size, 0)
})

test('setPaused(true/false) cancels and resumes a single pending frame', async (t) => {
  const env = createMockGpu(t)
  const control = await mod.mountLiquidGlass(env.canvas, {})
  assert.equal(env.frames.size, 1)
  const pending = env.takeFrame()
  assert.equal(typeof pending, 'function')
  control.setPaused(true)
  assert.deepEqual(env.cancelledFrames, [1])
  pending(16)
  assert.equal(env.frames.size, 0)
  control.setPaused(true)
  assert.equal(env.frames.size, 0)
  control.setPaused(false)
  assert.equal(env.frames.size, 1)
  control.setPaused(false)
  assert.equal(env.frames.size, 1)
  const resumed = env.takeFrame()
  resumed(16)
  assert.equal(env.frames.size, 1)
  control.destroy()
  assert.equal(env.frames.size, 0)
  assert.deepEqual(env.released, ['buffer', 'device'])
})

test('document.hidden and visibilitychange pause and resume a single frame', async (t) => {
  const env = createMockGpu(t)
  const control = await mod.mountLiquidGlass(env.canvas, {})
  assert.equal(env.frames.size, 1)
  env.events.hidden = true
  env.events.dispatchEvent(new Event('visibilitychange'))
  assert.equal(env.frames.size, 0)
  assert.deepEqual(env.cancelledFrames, [1])
  env.events.dispatchEvent(new Event('visibilitychange'))
  assert.equal(env.frames.size, 0)
  env.events.hidden = false
  env.events.dispatchEvent(new Event('visibilitychange'))
  assert.equal(env.frames.size, 1)
  env.events.dispatchEvent(new Event('visibilitychange'))
  assert.equal(env.frames.size, 1)
  control.destroy()
  assert.equal(env.frames.size, 0)
})

test('IntersectionObserver offscreen pauses the loop and onscreen resumes one frame', async (t) => {
  let callback = null
  let observer = null
  class MockIntersectionObserver {
    constructor(next) { callback = next; observer = this }
    observe() {}
    disconnect() { this.disconnected = true }
  }
  const env = createMockGpu(t, { IntersectionObserver: MockIntersectionObserver })
  const control = await mod.mountLiquidGlass(env.canvas, {})
  assert.equal(env.frames.size, 1)
  assert.equal(env.cancelledFrames.length, 0)
  callback([{ isIntersecting: false }])
  assert.equal(env.frames.size, 0)
  assert.equal(env.cancelledFrames.length, 1)
  callback([{ isIntersecting: false }])
  assert.equal(env.frames.size, 0)
  callback([{ isIntersecting: true }])
  assert.equal(env.frames.size, 1)
  callback([{ isIntersecting: true }])
  assert.equal(env.frames.size, 1)
  control.destroy()
  assert.equal(observer.disconnected, true)
  assert.equal(env.frames.size, 0)
})

test('pipeline validation errors are captured by a validation error scope and fall back silently', async (t) => {
  const validationError = new Error('pipeline validation failed')
  validationError.name = 'GPUValidationError'
  const env = createMockGpu(t, { validationErrors: [validationError] })
  let ready = 0
  let fallback = 0
  const control = await mod.mountLiquidGlass(env.canvas, {
    onReady: () => { ready += 1 },
    onFallback: () => { fallback += 1 },
  })
  assert.equal(control.active, false)
  assert.equal(env.frames.size, 0)
  assert.equal(ready, 0)
  assert.equal(fallback, 0)
  assert.deepEqual(env.pushedErrorScopes, ['validation'])
  assert.deepEqual(env.errorScopes, [])
  assert.deepEqual(env.released, ['buffer', 'device'])
  control.destroy()
  assert.equal(fallback, 0)
  assert.deepEqual(env.released, ['buffer', 'device'])
})

test('synchronous pipeline creation failure releases resources and leaves no error scope open', async (t) => {
  const env = createMockGpu(t, {
    createRenderPipeline: () => { throw new Error('pipeline creation failed') },
  })
  let ready = 0
  let fallback = 0
  const control = await mod.mountLiquidGlass(env.canvas, {
    onReady: () => { ready += 1 },
    onFallback: () => { fallback += 1 },
  })
  assert.equal(control.active, false)
  assert.equal(env.frames.size, 0)
  assert.equal(ready, 0)
  assert.equal(fallback, 0)
  assert.deepEqual(env.pushedErrorScopes, ['validation'])
  assert.deepEqual(env.errorScopes, [])
  assert.deepEqual(env.released, ['buffer', 'device'])
})

test('render-time canvas configure failure tears down and reports fallback instead of escaping', async (t) => {
  let configureCalls = 0
  const env = createMockGpu(t, {
    getContext: () => ({
      configure() {
        configureCalls += 1
        if (configureCalls > 1) throw new Error('device lost during configure')
      },
      getCurrentTexture: () => ({ createView: () => ({}) }),
    }),
  })
  let resized = false
  env.canvas.getBoundingClientRect = () => ({ width: resized ? 500 : 400, height: 150 })
  let ready = 0
  let fallback = 0
  const control = await mod.mountLiquidGlass(env.canvas, {
    onReady: () => { ready += 1 },
    onFallback: () => { fallback += 1 },
  })
  assert.equal(control.active, true)
  assert.equal(configureCalls, 1)
  resized = true
  const frame = env.takeFrame()
  assert.equal(typeof frame, 'function')
  assert.doesNotThrow(() => frame(16))
  assert.equal(ready, 0)
  assert.equal(fallback, 1)
  assert.equal(env.frames.size, 0)
  assert.deepEqual(env.released, ['buffer', 'device'])
  control.destroy()
  control.setPaused(false)
  env.events.dispatchEvent(new Event('visibilitychange'))
  assert.equal(fallback, 1)
  assert.equal(env.frames.size, 0)
  assert.deepEqual(env.released, ['buffer', 'device'])
})

test('ResizeObserver configure failure tears down instead of throwing from the observer callback', async (t) => {
  let configureCalls = 0
  let resizeCallback = null
  let observer = null
  class MockResizeObserver {
    constructor(cb) { resizeCallback = cb; observer = this }
    observe() {}
    disconnect() { this.disconnected = true }
  }
  const env = createMockGpu(t, {
    ResizeObserver: MockResizeObserver,
    getContext: () => ({
      configure() {
        configureCalls += 1
        if (configureCalls > 1) throw new Error('configure failed on resize')
      },
      getCurrentTexture: () => ({ createView: () => ({}) }),
    }),
  })
  let resized = false
  env.canvas.getBoundingClientRect = () => ({ width: resized ? 520 : 400, height: 150 })
  let fallback = 0
  const control = await mod.mountLiquidGlass(env.canvas, { onFallback: () => { fallback += 1 } })
  assert.equal(control.active, true)
  assert.equal(configureCalls, 1)
  resized = true
  assert.doesNotThrow(() => resizeCallback([]))
  assert.equal(fallback, 1)
  assert.equal(env.frames.size, 0)
  assert.equal(observer.disconnected, true)
  assert.deepEqual(env.released, ['buffer', 'device'])
})

test('render submission failures tear down once and stop scheduling', async (t) => {
  const env = createMockGpu(t, { submitThrows: true })
  let ready = 0
  let fallback = 0
  const control = await mod.mountLiquidGlass(env.canvas, {
    onReady: () => { ready += 1 },
    onFallback: () => { fallback += 1 },
  })
  const frame = env.takeFrame()
  assert.equal(typeof frame, 'function')
  assert.doesNotThrow(() => frame(16))
  assert.equal(ready, 0)
  assert.equal(fallback, 1)
  assert.equal(env.frames.size, 0)
  assert.deepEqual(env.released, ['buffer', 'device'])
})
