/**
 * Shared Liquid Glass Optical & Spring Motion Helpers for HeartQA.
 * - Pointer-tracking specular edge rim (--mx / --my)
 * - Underdamped 3D spring micro-tilt (k=190, d=17)
 * - Distance-attenuated water-ripple impulse math for Knowledge Graph nodes
 */

export function isMotionReduced() {
  if (typeof document !== 'undefined' && document.documentElement.classList.contains('still')) return true
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }
  return false
}

/**
 * Computes radial distance-attenuated water-wave impulse magnitude.
 * Strictly monotonically decreases as distance d from epicenter grows.
 */
export function waterDistanceAttenuation(dist, radius = 175, decayLength = 520) {
  const d = Math.max(0, Number(dist) || 0)
  return (1 / (1 + Math.pow(d / radius, 1.85))) * Math.exp(-d / decayLength)
}

/**
 * Tracks pointer position on visible glass panels to drive subtle specular rim highlights.
 */
export function startSpecularTracking(
  selector = '.panel, .db-widget',
) {
  if (typeof window === 'undefined') return () => {}
  let raf = 0
  let lastEvent = null
  const outside = new WeakSet()

  const update = () => {
    raf = 0
    if (!lastEvent || isMotionReduced()) return
    const { clientX, clientY } = lastEvent
    // Finish all geometry reads before changing inherited CSS variables.
    const visible = []
    const els = document.querySelectorAll(selector)
    for (const el of els) {
      const r = el.getBoundingClientRect()
      if (r.width === 0 || r.height === 0) continue
      if (r.bottom < -120 || r.top > window.innerHeight + 120) continue
      visible.push({ el, r })
    }
    for (const { el, r } of visible) {
      // The widest rim fades to transparent before 300px. Clear it once
      // when leaving that area, then avoid invalidating distant panels.
      if (clientX < r.left - 300 || clientX > r.right + 300 ||
          clientY < r.top - 300 || clientY > r.bottom + 300) {
        if (outside.has(el)) continue
        outside.add(el)
        el.style.setProperty('--mx', '-400px')
        el.style.setProperty('--my', '-400px')
        continue
      }
      outside.delete(el)
      el.style.setProperty('--mx', (clientX - r.left).toFixed(1) + 'px')
      el.style.setProperty('--my', (clientY - r.top).toFixed(1) + 'px')
    }
  }

  const onMove = (e) => {
    lastEvent = e
    if (!raf) raf = requestAnimationFrame(update)
  }

  window.addEventListener('pointermove', onMove, { passive: true })
  return () => {
    window.removeEventListener('pointermove', onMove)
    if (raf) cancelAnimationFrame(raf)
  }
}

/**
 * Attaches underdamped Apple-tuned 3D spring micro-tilt to matching elements.
 * Returns a cleanup callback.
 */
export function attachSpringTilt(el, maxDeg = 2.8) {
  if (!el || typeof window === 'undefined') return () => {}
  let rx = 0
  let ry = 0
  let vrx = 0
  let vry = 0
  let trx = 0
  let try_ = 0
  let raf = 0
  let last = 0
  let active = false

  function step(now) {
    const dt = Math.min(0.032, Math.max(0.001, (now - last) / 1000))
    last = now
    if (isMotionReduced()) {
      el.style.transform = ''
      raf = 0
      return
    }
    const k = 190
    const d = 17
    vrx += (-k * (rx - trx) - d * vrx) * dt
    vry += (-k * (ry - try_) - d * vry) * dt
    rx += vrx * dt
    ry += vry * dt

    const settled = Math.abs(rx - trx) < 0.015 && Math.abs(ry - try_) < 0.015
      && Math.abs(vrx) < 0.05 && Math.abs(vry) < 0.05
    if (settled) {
      rx = trx
      ry = try_
      vrx = vry = 0
    }
    if (settled && !active) {
      el.style.transform = ''
      raf = 0
      return
    }
    el.style.transform = `perspective(1050px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateZ(0)`
    raf = settled ? 0 : requestAnimationFrame(step)
  }

  const onMove = (e) => {
    if (isMotionReduced()) return
    const r = el.getBoundingClientRect()
    const px = (e.clientX - r.left) / Math.max(1, r.width) - 0.5
    const py = (e.clientY - r.top) / Math.max(1, r.height) - 0.5
    trx = -py * maxDeg * 2
    try_ = px * maxDeg * 2
    active = true
    if (!raf) {
      last = performance.now()
      raf = requestAnimationFrame(step)
    }
  }

  const onLeave = () => {
    active = false
    trx = 0
    try_ = 0
    if (!raf) {
      last = performance.now()
      raf = requestAnimationFrame(step)
    }
  }

  el.addEventListener('pointermove', onMove, { passive: true })
  el.addEventListener('pointerleave', onLeave)

  return () => {
    el.removeEventListener('pointermove', onMove)
    el.removeEventListener('pointerleave', onLeave)
    if (raf) cancelAnimationFrame(raf)
    el.style.transform = ''
  }
}
