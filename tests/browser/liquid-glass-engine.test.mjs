import assert from 'node:assert/strict'
import test from 'node:test'
import { WGSL_SOURCE, modeToIndex, mountLiquidShader } from '../../frontend/src/webgpu/engine.js'
import { waterDistanceAttenuation } from '../../frontend/src/motion.js'

test('waterDistanceAttenuation strictly decreases with distance', () => {
  const near = waterDistanceAttenuation(40)
  const mid = waterDistanceAttenuation(180)
  const far = waterDistanceAttenuation(420)
  const veryFar = waterDistanceAttenuation(900)
  assert.ok(near > mid && mid > far && far > veryFar && veryFar > 0)
  assert.ok(near > 0.75)
  assert.ok(veryFar < 0.02)
})

test('modeToIndex maps clinical, biopulse, and prism shader modes', () => {
  assert.equal(modeToIndex('clinical'), 0)
  assert.equal(modeToIndex('biopulse'), 1)
  assert.equal(modeToIndex('prism'), 2)
  assert.equal(modeToIndex('unknown'), 0)
})

test('WGSL shader defines all three optical fields with zero external URLs', () => {
  assert.match(WGSL_SOURCE, /@vertex[\s\S]*fn vs_main/)
  assert.match(WGSL_SOURCE, /@fragment[\s\S]*fn fs_main/)
  assert.match(WGSL_SOURCE, /fn clinicalField/)
  assert.match(WGSL_SOURCE, /fn biopulseField/)
  assert.match(WGSL_SOURCE, /fn silkField/)
  assert.doesNotMatch(WGSL_SOURCE, /https?:\/\//i)
})

test('mountLiquidShader falls back silently to css when GPU contexts are unavailable', async () => {
  const fakeWindow = {
    innerWidth: 1280,
    innerHeight: 720,
    devicePixelRatio: 1,
    addEventListener() {},
    removeEventListener() {},
    matchMedia: () => ({ matches: false }),
  }
  const origWindow = globalThis.window
  globalThis.window = fakeWindow
  try {
    const fakeCanvas = { width: 0, height: 0, getContext: () => null }
    const handle = await mountLiquidShader(fakeCanvas, { dark: false, mode: 'clinical', quiet: true })
    assert.equal(handle.renderer, 'css')
    handle.setOptions({ dark: true, mode: 'prism' })
    handle.destroy()
  } finally {
    globalThis.window = origWindow
  }
})
