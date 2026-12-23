import test from 'node:test'
import assert from 'node:assert/strict'
import { attachSpringTilt, startSpecularTracking } from '../../frontend/src/motion.js'
import { mountLiquidShader } from '../../frontend/src/webgpu/engine.js'

function harness(t) {
  const frames = new Map()
  let seq = 0
  let now = performance.now()
  const media = Object.assign(new EventTarget(), { matches: false })
  const win = Object.assign(new EventTarget(), {
    innerWidth: 1440, innerHeight: 900, devicePixelRatio: 2, matchMedia: () => media,
  })
  const doc = Object.assign(new EventTarget(), {
    hidden: false, documentElement: { classList: { contains: () => false } },
  })
  for (const [name, value] of Object.entries({
    window: win, document: doc, navigator: {},
    requestAnimationFrame: cb => { frames.set(++seq, cb); return seq },
    cancelAnimationFrame: id => frames.delete(id),
  })) {
    const old = Object.getOwnPropertyDescriptor(globalThis, name)
    Object.defineProperty(globalThis, name, { value, configurable: true })
    t.after(() => old ? Object.defineProperty(globalThis, name, old) : delete globalThis[name])
  }
  function tick(n = 1, ms = 16) {
    for (let i = 0; i < n; i++) {
      const batch = [...frames.values()]
      frames.clear()
      now += ms
      for (const cb of batch) cb(now)
    }
  }
  return { tick, frames, media }
}

const move = x => Object.assign(new Event('pointermove'), { clientX: x, clientY: 25 })
const rect = { left: 0, top: 0, bottom: 100, width: 100, height: 100 }

test('specular reads precede all style writes and coalesce pointer events', t => {
  const { tick } = harness(t)
  const log = []
  document.querySelectorAll = () => [0, 1].map(() => ({
    getBoundingClientRect() { log.push('read'); return rect },
    style: { setProperty(_, v) { log.push(v) } },
  }))
  const stop = startSpecularTracking()
  window.dispatchEvent(move(10))
  window.dispatchEvent(move(40))
  tick()
  stop()
  assert.deepEqual(log, ['read', 'read', '40.0px', '25.0px', '40.0px', '25.0px'])
})

test('spring sleeps at its target, resumes on movement and resets on leave', t => {
  const { tick, frames } = harness(t)
  const el = Object.assign(new EventTarget(), { style: {}, getBoundingClientRect: () => rect })
  const stop = attachSpringTilt(el)
  el.dispatchEvent(move(15))
  tick(150)
  assert.equal(frames.size, 0)
  const first = el.style.transform
  assert.ok(first)
  el.dispatchEvent(move(80))
  tick(150)
  assert.notEqual(el.style.transform, first)
  el.dispatchEvent(new Event('pointerleave'))
  tick(150)
  assert.equal(el.style.transform, '')
  assert.equal(frames.size, 0)
  stop()
})

test('background bounds pixel cost, ignores duplicate resize and resumes after reduced motion', async t => {
  const { frames, tick, media } = harness(t)
  let draws = 0
  const gl = new Proxy({ drawArrays() { draws++ } }, { get: (o, k) => o[k] ?? (() => ({})) })
  const canvas = { getContext: () => gl }
  const handle = await mountLiquidShader(canvas)
  assert.equal(handle.renderer, 'webgl2')
  assert.ok(canvas.width * canvas.height <= 1920 * 1080)
  const initial = draws
  for (let i = 0; i < 10; i++) window.dispatchEvent(new Event('resize'))
  assert.equal(draws, initial)
  media.matches = true
  media.dispatchEvent(new Event('change'))
  tick()
  assert.equal(frames.size, 0)
  media.matches = false
  media.dispatchEvent(new Event('change'))
  assert.equal(frames.size, 1)
  document.hidden = true
  document.dispatchEvent(new Event('visibilitychange'))
  assert.equal(frames.size, 0)
  document.hidden = false
  document.dispatchEvent(new Event('visibilitychange'))
  assert.equal(frames.size, 1)
  handle.destroy()
  assert.equal(frames.size, 0)
})

test('240 Hz only schedules background draws at 60 Hz and respects quiet updates', async t => {
  const { tick, frames } = harness(t)
  let draws = 0
  const gl = new Proxy({ drawArrays() { draws++ } }, { get: (o, k) => o[k] ?? (() => ({})) })
  const handle = await mountLiquidShader({ getContext: () => gl })
  tick(240, 1000 / 240)
  assert.ok(draws >= 60 && draws <= 62, 'draws: ' + draws)
  handle.setOptions({ quiet: true })
  const still = draws
  tick(120)
  assert.equal(draws, still)
  window.innerWidth = 390
  window.innerHeight = 844
  window.dispatchEvent(new Event('resize'))
  window.dispatchEvent(new Event('resize'))
  tick()
  assert.equal(draws, still + 1)
  assert.equal(frames.size, 0)
  handle.destroy()
})

test('failed WebGPU compilation releases device and leaves canvas available for fallback', async t => {
  harness(t)
  let released = 0
  navigator.gpu = {
    getPreferredCanvasFormat: () => 'bgra8unorm',
    requestAdapter: async () => ({
      requestDevice: async () => ({
        createShaderModule() {},
        async createRenderPipelineAsync() { throw new Error('compile failed') },
        destroy() { released++ },
      }),
    }),
  }
  const requested = []
  const handle = await mountLiquidShader({ getContext(name) { requested.push(name); return null } })
  assert.equal(released, 1)
  assert.deepEqual(requested, ['webgl2'])
  assert.equal(handle.renderer, 'css')
  handle.destroy()
})

test('distant rims stop receiving pointer writes until the pointer returns', t => {
  const { tick } = harness(t)
  const writes = []
  const el = {
    getBoundingClientRect: () => ({ ...rect, right: 100 }),
    style: { setProperty(_, value) { writes.push(value) } },
  }
  document.querySelectorAll = () => [el]
  const stop = startSpecularTracking()
  for (const x of [800, 900, 45]) {
    window.dispatchEvent(move(x))
    tick()
  }
  stop()
  assert.deepEqual(writes, ['-400px', '-400px', '45.0px', '25.0px'])
})
