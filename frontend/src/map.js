import { $, esc, name } from './service.js'
import { triggerWaterRipple } from './webgpu/engine.js'
import { isMotionReduced, waterDistanceAttenuation } from './motion.js'
export function factKey(p) {
  return encodeURIComponent(JSON.stringify([p.from, p.predicate, p.to, p.support]))
}
// Lay out a rooted spanning tree by subtree size. Draw every verified edge,
// including cross-links and reverse relations, independently of this tree.
function arrange(data, narrow) {
  const nodes = new Map(
    data.nodes.map((n) => [
      n.id,
      {
        ...n,
        children: [],
        x: 0,
        y: 0,
        w: Math.max(
          78,
          Math.min(150, 36 + Array.from(n.name).reduce((s, c) => s + (c.charCodeAt(0) > 255 ? 15 : 9), 0)),
        ),
      },
    ]),
  )
  const root = nodes.get(data.root)
  for (const n of nodes.values()) {
    if (!n.depth) continue
    const parents = data.edges
      .filter((e) => e.from === n.id || e.to === n.id)
      .map((e) => nodes.get(e.from === n.id ? e.to : e.from))
      .filter((p) => p.depth === n.depth - 1)
    parents.sort((a, b) => a.children.length - b.children.length)[0].children.push(n)
  }
  function weight(n) {
    n.size = Math.max(
      1,
      n.children.reduce((s, c) => s + weight(c), 0),
    )
    return n.size
  }
  weight(root)
  const depth = Math.max(1, ...data.nodes.map((n) => n.depth))
  const rx = narrow ? 105 : 184,
    ry = narrow ? 118 : 122
  function place(n, start, sweep) {
    let at = start
    for (const c of n.children) {
      const arc = (sweep * c.size) / n.size,
        angle = at + arc / 2
      c.x = rx * c.depth * Math.cos(angle)
      c.y = ry * c.depth * Math.sin(angle)
      place(c, at, arc)
      at += arc
    }
  }
  place(root, -Math.PI / 2, Math.PI * 2)
  const list = [...nodes.values()]
  // Separate labels even when adjacent leaves are nearly vertical.
  for (let pass = 0; pass < 64; pass++) {
    for (const [i, a] of list.entries())
      for (const b of list.slice(i + 1)) {
        const dx = b.x - a.x,
          dy = b.y - a.y
        const x = (a.w + b.w) / 2 + 18 - Math.abs(dx),
          y = 65 - Math.abs(dy)
        if (x <= 0 || y <= 0) continue
        const axis = x < y ? 'x' : 'y'
        const delta = Math.sign(b[axis] - a[axis] || 1) * (Math.min(x, y) + 0.1)
        if (a.depth) a[axis] -= delta / 2
        b[axis] += a.depth ? delta / 2 : delta
      }
  }
  const bound = (axis, dir) =>
    Math.max(...list.map((n) => dir * n[axis] + (axis === 'x' ? n.w / 2 : 25))) + 20
  const left = bound('x', -1),
    top = bound('y', -1)
  const width = Math.max(left + bound('x', 1), rx * (depth + 1))
  const height = Math.max(top + bound('y', 1), ry * (depth + 1))
  return {
    nodes,
    box: [(bound('x', 1) - left - width) / 2, (bound('y', 1) - top - height) / 2, width, height],
  }
}

export function drawMap(svg, data, proof, inspect) {
  const { nodes, box } = arrange(data, svg.clientWidth < 520)
  const list = [...nodes.values()]
  let view = box.slice(),
    selected = data.root,
    drag = null
  const setView = () => svg.setAttribute('viewBox', view.join(' '))
  setView()
  const arrows = ['#94a3b8', '#0066cc', '#d97706']
  const edges = data.edges.map((e, i) => {
    const twin = data.edges.filter((r) => r.from === e.from && r.to === e.to)
    return { ...e, i, offset: (twin.indexOf(e) - (twin.length - 1) / 2) * 22, proof: proof.has(factKey(e)) }
  })
  svg.innerHTML = `<defs>${arrows.map((color, i) => `<marker id="tip${i}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path d="M0 0 L10 5 L0 10Z" fill="${color}"/></marker>`).join('')}</defs>
    <g class="water-ripples"></g>
    ${edges.map((e) => `<g class="map-edge${e.proof ? ' proof' : ''}" data-line="${e.i}"><title>${esc(name(e.from) + ' · ' + e.predicate + ' → ' + name(e.to))}</title><path/><path class="hit"/>${e.proof ? '<g class="step"><circle r="11" fill="#bc630d"/><text y="5" text-anchor="middle" fill="white">' + ([...proof].indexOf(factKey(e)) + 1) + '</text></g>' : ''}</g>`).join('')}
    ${list
      .map(
        (
          n,
        ) => `<g data-node="${esc(n.id)}" class="map-node level-${n.depth}" tabindex="0" role="button" aria-label="${esc(n.name)}">
    <title>${esc(n.kind + ' · ' + n.name)}</title><rect x="${-n.w / 2}" y="-21" width="${n.w}" height="42" rx="14"/><text text-anchor="middle" y="5">${esc(n.name.length > 9 ? n.name.slice(0, 8) + '…' : n.name)}</text></g>`,
      )
      .join('')}`
  const links = [...svg.querySelectorAll('.map-edge')],
    marks = [...svg.querySelectorAll('.map-node')],
    rippleLayer = svg.querySelector('.water-ripples')
  const sway = list.map(() => ({ ox: 0, oy: 0, vx: 0, vy: 0 }))
  let rippleRaf = 0
  let rippleLast = 0
  const localRipples = []

  function renderNodeTransform(n, i) {
    const s = sway[i]
    marks[i].setAttribute('transform', `translate(${(n.x + s.ox).toFixed(2)} ${(n.y + s.oy).toFixed(2)})`)
  }

  function stepRipples(now) {
    rippleRaf = 0
    if (!svg.isConnected || isMotionReduced()) {
      localRipples.length = 0
      if (rippleLayer) rippleLayer.innerHTML = ''
      list.forEach((n, i) => {
        sway[i].ox = sway[i].oy = sway[i].vx = sway[i].vy = 0
        renderNodeTransform(n, i)
      })
      return
    }
    const dt = Math.min(0.032, Math.max(0.001, (now - rippleLast) / 1000))
    rippleLast = now

    if (rippleLayer) rippleLayer.innerHTML = ''
    for (let rIdx = localRipples.length - 1; rIdx >= 0; rIdx--) {
      const rp = localRipples[rIdx]
      rp.age += dt
      const frontR = rp.age * 360
      if (rp.age > 2.2) {
        localRipples.splice(rIdx, 1)
        continue
      }
      // Distance-attenuated water impulse on surrounding graph nodes
      list.forEach((n, i) => {
        const dx = n.x - rp.x
        const dy = n.y - rp.y
        const dist = Math.hypot(dx, dy)
        if (dist < 14) return
        const delta = dist - frontR
        const band = 56
        if (Math.abs(delta) < band * 2.1) {
          const atten = waterDistanceAttenuation(dist, 165, 480)
          const env = Math.exp(-(delta * delta) / (2 * band * band))
          const force = 920 * atten * env * Math.cos((delta / band) * 1.8)
          sway[i].vx += (dx / dist) * force * dt
          sway[i].vy += (dy / dist) * force * dt
        }
      })
      if (rippleLayer) {
        const ringAtten = waterDistanceAttenuation(frontR, 180, 520) * Math.exp(-rp.age * 0.7)
        if (ringAtten > 0.015) {
          for (let k = 0; k < 2; k++) {
            const rr = frontR - k * 28
            if (rr <= 6) continue
            const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
            c.setAttribute('class', 'water-ripple-ring')
            c.setAttribute('cx', rp.x.toFixed(1))
            c.setAttribute('cy', rp.y.toFixed(1))
            c.setAttribute('r', rr.toFixed(1))
            c.setAttribute('stroke-opacity', (ringAtten * (k === 0 ? 0.55 : 0.25)).toFixed(3))
            c.setAttribute('stroke-width', Math.max(0.8, 2.2 - k * 0.7).toFixed(2))
            rippleLayer.appendChild(c)
          }
        }
      }
    }

    let moving = localRipples.length > 0
    list.forEach((n, i) => {
      const s = sway[i]
      s.vx += (-32 * s.ox - 4.8 * s.vx) * dt
      s.vy += (-32 * s.oy - 4.8 * s.vy) * dt
      s.ox += s.vx * dt
      s.oy += s.vy * dt
      if (Math.abs(s.ox) > 0.08 || Math.abs(s.oy) > 0.08 || Math.abs(s.vx) > 0.2 || Math.abs(s.vy) > 0.2) {
        moving = true
      } else {
        s.ox = s.oy = s.vx = s.vy = 0
      }
      renderNodeTransform(n, i)
    })

    if (moving) rippleRaf = requestAnimationFrame(stepRipples)
  }

  function emitNodeRipple(svgX, svgY, clientX, clientY) {
    if (isMotionReduced()) return
    triggerWaterRipple(clientX, clientY, 0.92)
    localRipples.push({ x: svgX, y: svgY, age: 0 })
    if (localRipples.length > 4) localRipples.shift()
    if (!rippleRaf) {
      rippleLast = performance.now()
      rippleRaf = requestAnimationFrame(stepRipples)
    }
  }

  function renderPositions() {
    list.forEach((n, i) => renderNodeTransform(n, i))
    for (const e of edges) {
      if (drag?.id && e.from !== drag.id && e.to !== drag.id) continue
      const a = nodes.get(e.from),
        b = nodes.get(e.to)
      const dx = b.x - a.x,
        dy = b.y - a.y,
        len = Math.hypot(dx, dy) || 1
      // Bend around intervening nodes instead of drawing through their labels.
      let mx,
        my,
        best = Infinity,
        chosen
      for (const bend of [0, 72, -72, 134, -134, 210, -210, 288, -288]) {
        mx = (a.x + b.x) / 2 - ((e.offset + bend) * dy) / len
        my = (a.y + b.y) / 2 + ((e.offset + bend) * dx) / len
        const collisions = list.filter((n) => {
          if (n === a || n === b) return false
          for (let step = 1; step < 30; step++) {
            const t = step / 30,
              u = 1 - t
            if (
              Math.abs(u * u * a.x + 2 * u * t * mx + t * t * b.x - n.x) < n.w / 2 + 5 &&
              Math.abs(u * u * a.y + 2 * u * t * my + t * t * b.y - n.y) < 25
            )
              return true
          }
          return false
        }).length
        if (collisions < best) {
          best = collisions
          chosen = [mx, my]
          if (best === 0) break
        }
      }
      ;[mx, my] = chosen
      function endpoint(n) {
        const k = Math.min(1, (n.w / 2 + 2) / Math.abs(mx - n.x), 23 / Math.abs(my - n.y))
        return [n.x + (mx - n.x) * k, n.y + (my - n.y) * k]
      }
      const path = `M${endpoint(a)} Q${mx} ${my} ${endpoint(b)}`
      links[e.i].querySelectorAll('path').forEach((p) => p.setAttribute('d', path))
      if (e.proof) {
        const curve = links[e.i].querySelector('path')
        const mid = curve.getPointAtLength(curve.getTotalLength() / 2)
        links[e.i].querySelector('.step').setAttribute('transform', 'translate(' + mid.x + ' ' + mid.y + ')')
      }
    }
  }
  function select(id, focus) {
    selected = id
    marks.forEach((el, i) => el.setAttribute('aria-pressed', String(list[i].id === id)))
    for (const e of edges) {
      const level = e.proof ? 2 : e.from === id || e.to === id ? 1 : 0
      const line = links[e.i].querySelector('path')
      line.setAttribute('marker-end', `url(#tip${level})`)
      line.setAttribute('stroke', arrows[level])
      line.setAttribute('stroke-width', level ? 2.5 : 1.4)
    }
    inspect(nodes.get(id), edges, focus, select)
  }
  renderPositions()
  select(selected)
  function zoom(k) {
    if (view[2] * k > box[2] * 2 || view[2] * k < box[2] / 5) return
    view = [view[0] + (view[2] * (1 - k)) / 2, view[1] + (view[3] * (1 - k)) / 2, view[2] * k, view[3] * k]
    setView()
  }
  $('#zoomIn').onclick = () => zoom(0.8)
  $('#zoomOut').onclick = () => zoom(1.25)
  $('#fitMap').onclick = () => drawMap(svg, data, proof, inspect)
  svg.onkeydown = (e) => {
    if (e.target.dataset.node && ['Enter', ' '].includes(e.key)) {
      e.preventDefault()
      select(e.target.dataset.node)
    }
  }
  svg.onpointerdown = (e) => {
    if (e.button !== 0 || drag) return
    const id = e.target.closest('[data-node]')?.dataset.node
    const line = e.target.closest('[data-line]')?.dataset.line
    drag = {
      pointer: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      id,
      line,
      scale: svg.getScreenCTM().a,
      moved: false,
    }
    svg.setPointerCapture(e.pointerId)
  }
  svg.onpointermove = (e) => {
    if (!drag || e.pointerId !== drag.pointer) return
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y
    if (!drag.moved && Math.hypot(dx, dy) < 4) return
    drag.moved = true
    if (drag.id) {
      const n = nodes.get(drag.id)
      n.x += dx / drag.scale
      n.y += dy / drag.scale
      renderPositions()
    } else {
      view[0] -= dx / drag.scale
      view[1] -= dy / drag.scale
      setView()
    }
    drag.x = e.clientX
    drag.y = e.clientY
  }
  svg.onpointerup = (e) => {
    if (!drag || e.pointerId !== drag.pointer) return
    const { moved, id, line } = drag
    drag = null
    if (moved) {
      if (id) renderPositions()
      return
    }
    if (id) {
      select(id)
      const n = nodes.get(id)
      if (n) emitNodeRipple(n.x, n.y, e.clientX, e.clientY)
    } else if (line !== undefined) {
      select(edges[line].from, edges[line])
      const n = nodes.get(edges[line].from)
      if (n) emitNodeRipple(n.x, n.y, e.clientX, e.clientY)
    } else {
      const rect = svg.getBoundingClientRect()
      const svgX = view[0] + ((e.clientX - rect.left) / Math.max(1, rect.width)) * view[2]
      const svgY = view[1] + ((e.clientY - rect.top) / Math.max(1, rect.height)) * view[3]
      emitNodeRipple(svgX, svgY, e.clientX, e.clientY)
    }
  }
  svg.onlostpointercapture = svg.onpointercancel = () => {
    drag = null
  }
}
