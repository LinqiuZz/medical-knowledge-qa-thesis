/**
 * Unified WebGPU (WGSL) + WebGL2 (GLSL) Liquid Glass Ambient Shader Engine for HeartQA.
 * Supports 3 route-aware optical modes:
 *   0 = clinical  (calm sky-mist porcelain Day / obsidian sapphire Night)
 *   1 = biopulse  (SDF smooth-min liquid glass lenses + ECG cardiac ribbon)
 *   2 = prism     (Apple studio silk-light ribbons + 4-source concentric water ripples)
 */

const MAX_RIPPLES = 4
const ripples = []

export function triggerWaterRipple(clientX, clientY, strength = 0.9) {
  if (typeof window === 'undefined') return
  const w = Math.max(1, window.innerWidth)
  const h = Math.max(1, window.innerHeight)
  const sx = Number.isFinite(clientX) ? clientX : w * 0.5
  const sy = Number.isFinite(clientY) ? clientY : h * 0.45
  ripples.push({
    sx,
    sy,
    ux: Math.max(0, Math.min(1, sx / w)),
    uy: Math.max(0, Math.min(1, 1 - sy / h)),
    age: 0,
    strength: Math.max(0.1, Math.min(1.3, strength)),
  })
  if (ripples.length > 8) ripples.shift()
}

export function advanceRipples(dt) {
  for (let i = ripples.length - 1; i >= 0; i--) {
    ripples[i].age += dt
    if (ripples[i].age > 3.5) ripples.splice(i, 1)
  }
  return ripples
}

export function modeToIndex(mode) {
  if (mode === 'biopulse') return 1
  if (mode === 'prism') return 2
  return 0
}

export const WGSL_SOURCE = /* wgsl */ `
struct Uniforms {
  res: vec2f,
  mouse: vec2f,
  time: f32,
  dayMode: f32,
  mode: f32,
  bpm: f32,
  ripples: array<vec4f, 4>,
};
@group(0) @binding(0) var<uniform> u: Uniforms;

struct VSOut {
  @builtin(position) pos: vec4f,
  @location(0) uv: vec2f,
};

@vertex
fn vs_main(@builtin(vertex_index) idx: u32) -> VSOut {
  var pts = array<vec2f, 3>(
    vec2f(-1.0, -1.0),
    vec2f(3.0, -1.0),
    vec2f(-1.0, 3.0)
  );
  var out: VSOut;
  out.pos = vec4f(pts[idx], 0.0, 1.0);
  out.uv = pts[idx] * 0.5 + 0.5;
  return out;
}

fn smin(a: f32, b: f32, k: f32) -> f32 {
  let h = clamp(0.5 + 0.5 * (b - a) / max(0.001, k), 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

fn square(x: f32) -> f32 { return x * x; }

fn clinicalField(p: vec2f, t: f32, day: f32) -> vec3f {
  // Serene medical porcelain + sky-cyan wash (Day) / calm obsidian sapphire (Night)
  let l1 = vec2f(-0.46 + sin(t * 0.14) * 0.08, 0.34 + cos(t * 0.12) * 0.05);
  let l2 = vec2f(0.48 + cos(t * 0.11) * 0.09, -0.28 + sin(t * 0.13) * 0.06);
  let g1 = exp(-dot(p - l1, p - l1) * 1.35);
  let g2 = exp(-dot(p - l2, p - l2) * 1.25);

  let dayCol = vec3f(0.968, 0.980, 0.994)
    + vec3f(-0.085, -0.020, 0.012) * g1
    + vec3f(-0.040, -0.008, 0.010) * g2;

  let nightCol = vec3f(0.026, 0.036, 0.072)
    + vec3f(0.025, 0.095, 0.195) * g1
    + vec3f(0.045, 0.065, 0.170) * g2;

  return mix(nightCol, dayCol, day);
}

fn silkField(p: vec2f, t: f32, day: f32) -> vec3f {
  // Sculpted studio glass-silk ribbons for Spatial Knowledge Graph
  let s1 = sin(p.x * 1.75 + p.y * 0.90 + t * 0.18);
  let s2 = cos(p.x * 1.20 - p.y * 1.55 - t * 0.14);
  let fold1 = exp(-square((p.y + 0.16 * s1 - 0.10 * p.x) * 2.1));
  let fold2 = exp(-square((p.y - 0.20 * s2 + 0.24 * p.x - 0.06) * 1.85));
  let sheen = pow(clamp(0.5 + 0.5 * sin(p.x * 2.4 - p.y * 1.8 + s1 * 1.2 + t * 0.12), 0.0, 1.0), 3.0);

  let dBg = vec3f(0.958, 0.974, 0.994);
  var dCol = mix(dBg, vec3f(0.76, 0.89, 0.995), fold1 * 0.48);
  dCol = mix(dCol, vec3f(0.68, 0.84, 0.99), fold2 * 0.26);
  dCol = mix(dCol, vec3f(0.95, 0.97, 1.0), sheen * 0.22);

  let nBg = vec3f(0.020, 0.028, 0.060);
  var nCol = nBg + vec3f(0.06, 0.22, 0.50) * fold1 * 0.72 + vec3f(0.16, 0.18, 0.50) * fold2 * 0.46;
  nCol += vec3f(0.10, 0.44, 0.72) * pow(fold1, 2.5) * 0.34;

  return mix(nCol, dCol, day);
}

fn biopulseField(p: vec2f, m: vec2f, t: f32, day: f32) -> vec3f {
  // SDF smooth-min liquid glass metaballs refracting a clean clinical telemetry field
  let bp = fract(t * (u.bpm / 60.0));
  let beat = exp(-square((bp - 0.15) * 10.0));

  let c1 = vec2f(sin(t * 0.34) * 0.48, cos(t * 0.29) * 0.25);
  let c2 = vec2f(cos(t * 0.26 + 1.5) * 0.58, sin(t * 0.31 + 0.7) * 0.28);
  var d = length(p - m) - (0.16 + beat * 0.018);
  d = smin(d, length(p - c1) - 0.21, 0.34);
  d = smin(d, length(p - c2) - 0.18, 0.34);

  let inside = 1.0 - smoothstep(-0.025, 0.015, d);
  let edge = exp(-abs(d) * 50.0);

  let base = clinicalField(p, t, day);
  let grid = abs(fract(p * 7.0 - 0.5) - 0.5);
  let gridLine = 1.0 - smoothstep(0.0, 0.028, min(grid.x, grid.y));

  // Subtle flowing cardiac wave ribbon
  let x = fract(p.x * 0.55 - t * (u.bpm / 125.0));
  let wv = exp(-square((x - 0.48) * 30.0)) * 0.18
         - exp(-square((x - 0.52) * 34.0)) * 0.07
         + exp(-square((x - 0.35) * 14.0)) * 0.035
         + exp(-square((x - 0.67) * 11.0)) * 0.055;
  let ecgGlow = exp(-abs(p.y + 0.06 - wv) * 36.0);

  var col = base;
  let gridTint = mix(vec3f(0.14, 0.85, 0.75), vec3f(0.00, 0.45, 0.85), day);
  col += gridTint * gridLine * mix(0.065, 0.032, day);
  col += mix(vec3f(0.18, 0.96, 0.78), vec3f(0.04, 0.55, 0.88), day) * ecgGlow * mix(0.24, 0.10, day);
  col += mix(vec3f(0.35, 0.90, 0.92), vec3f(0.85, 0.95, 1.0), day) * edge * mix(0.28, 0.18, day);
  col += mix(vec3f(0.05, 0.14, 0.24), vec3f(-0.02, 0.01, 0.03), day) * inside * 0.35;
  return col;
}

@fragment
fn fs_main(in: VSOut) -> @location(0) vec4f {
  let asp = u.res.x / max(1.0, u.res.y);
  let p0 = (in.uv - 0.5) * vec2f(asp, 1.0);
  let m = (u.mouse - 0.5) * vec2f(asp, 1.0);

  // Packed ripples have no gaps. Without displacement all three channels
  // sample the same point, so evaluate the field just once.
  if (u.ripples[0].w == 0.0) {
    var base = vec3f(0.0);
    if (u.mode > 1.5) {
      base = silkField(p0, u.time, u.dayMode);
    } else if (u.mode > 0.5) {
      base = biopulseField(p0, m, u.time, u.dayMode);
    } else {
      base = clinicalField(p0, u.time, u.dayMode);
    }
    return vec4f(clamp(base, vec3f(0.0), vec3f(1.0)), 1.0);
  }

  // 4-source concentric water ripples with distance attenuation
  var waveDisp = vec2f(0.0, 0.0);
  var specSum = 0.0;
  let lightDir = normalize(vec2f(-0.58, 0.81));

  for (var i = 0; i < 4; i++) {
    let rp = u.ripples[i];
    if (rp.w > 0.001 && rp.z < 3.4) {
      let c = (rp.xy - 0.5) * vec2f(asp, 1.0);
      let diff = p0 - c;
      let dist = length(diff);
      let front = rp.z * 0.50;
      let delta = dist - front;
      let distAtten = exp(-dist * 2.2) / (1.0 + dist * dist * 5.2);
      let timeAtten = exp(-rp.z * 0.78);
      let env = exp(-delta * delta * 34.0) * distAtten * timeAtten * rp.w;
      let dir = diff / max(0.001, dist);
      let slope = cos(delta * 40.0) * env;
      waveDisp += dir * slope * 0.095;
      specSum += dot(dir, lightDir) * slope;
    }
  }

  let p = p0 + waveDisp;
  let ca = waveDisp * 0.36;
  var col = vec3f(0.0);

  if (u.mode > 1.5) {
    let r = silkField(p + ca, u.time, u.dayMode).r;
    let g = silkField(p, u.time, u.dayMode).g;
    let b = silkField(p - ca, u.time, u.dayMode).b;
    col = vec3f(r, g, b);
  } else if (u.mode > 0.5) {
    col = biopulseField(p, m, u.time, u.dayMode);
  } else {
    let r = clinicalField(p + ca, u.time, u.dayMode).r;
    let g = clinicalField(p, u.time, u.dayMode).g;
    let b = clinicalField(p - ca, u.time, u.dayMode).b;
    col = vec3f(r, g, b);
  }

  col += vec3f(0.86, 0.94, 1.0) * max(0.0, specSum) * mix(0.32, 0.16, u.dayMode);
  col -= vec3f(0.14, 0.24, 0.40) * max(0.0, -specSum) * mix(0.09, 0.055, u.dayMode);

  return vec4f(clamp(col, vec3f(0.0), vec3f(1.0)), 1.0);
}
`

const GLSL_VS = `#version 300 es
out vec2 vUv;
void main(){
  vec2 pts[3] = vec2[3](vec2(-1.0,-1.0), vec2(3.0,-1.0), vec2(-1.0,3.0));
  gl_Position = vec4(pts[gl_VertexID], 0.0, 1.0);
  vUv = pts[gl_VertexID] * 0.5 + 0.5;
}`

const GLSL_FS = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;
uniform vec2 uRes, uMouse;
uniform float uTime, uDay, uMode, uBpm;
uniform vec4 uRipples[4];

float smin(float a, float b, float k){
  float h = clamp(0.5 + 0.5*(b-a)/max(0.001,k), 0.0, 1.0);
  return mix(b, a, h) - k*h*(1.0-h);
}
float square(float x) { return x * x; }

vec3 clinicalField(vec2 p, float t, float day){
  vec2 l1 = vec2(-0.46 + sin(t*0.14)*0.08, 0.34 + cos(t*0.12)*0.05);
  vec2 l2 = vec2(0.48 + cos(t*0.11)*0.09, -0.28 + sin(t*0.13)*0.06);
  float g1 = exp(-dot(p-l1,p-l1)*1.35), g2 = exp(-dot(p-l2,p-l2)*1.25);
  vec3 dayCol = vec3(0.968,0.980,0.994) + vec3(-0.085,-0.020,0.012)*g1 + vec3(-0.040,-0.008,0.010)*g2;
  vec3 nightCol = vec3(0.026,0.036,0.072) + vec3(0.025,0.095,0.195)*g1 + vec3(0.045,0.065,0.170)*g2;
  return mix(nightCol, dayCol, day);
}
vec3 silkField(vec2 p, float t, float day){
  float s1 = sin(p.x*1.75 + p.y*0.90 + t*0.18);
  float s2 = cos(p.x*1.20 - p.y*1.55 - t*0.14);
  float f1 = exp(-square((p.y + 0.16*s1 - 0.10*p.x)*2.1));
  float f2 = exp(-square((p.y - 0.20*s2 + 0.24*p.x - 0.06)*1.85));
  float sh = pow(clamp(0.5 + 0.5*sin(p.x*2.4 - p.y*1.8 + s1*1.2 + t*0.12), 0.0, 1.0), 3.0);
  vec3 dCol = mix(vec3(0.958,0.974,0.994), vec3(0.76,0.89,0.995), f1*0.48);
  dCol = mix(dCol, vec3(0.68,0.84,0.99), f2*0.26);
  dCol = mix(dCol, vec3(0.95,0.97,1.0), sh*0.22);
  vec3 nCol = vec3(0.020,0.028,0.060) + vec3(0.06,0.22,0.50)*f1*0.72 + vec3(0.16,0.18,0.50)*f2*0.46 + vec3(0.10,0.44,0.72)*pow(f1,2.5)*0.34;
  return mix(nCol, dCol, day);
}
vec3 biopulseField(vec2 p, vec2 m, float t, float day){
  float bp = fract(t*(uBpm/60.0));
  float beat = exp(-square((bp-0.15)*10.0));
  float d = length(p-m) - (0.16 + beat*0.018);
  d = smin(d, length(p - vec2(sin(t*0.34)*0.48, cos(t*0.29)*0.25)) - 0.21, 0.34);
  d = smin(d, length(p - vec2(cos(t*0.26+1.5)*0.58, sin(t*0.31+0.7)*0.28)) - 0.18, 0.34);
  float inside = 1.0 - smoothstep(-0.025, 0.015, d);
  float edge = exp(-abs(d)*50.0);
  vec3 col = clinicalField(p, t, day);
  vec2 grid = abs(fract(p*7.0 - 0.5) - 0.5);
  col += mix(vec3(0.14,0.85,0.75), vec3(0.00,0.45,0.85), day) * (1.0 - smoothstep(0.0,0.028,min(grid.x,grid.y))) * mix(0.065,0.032,day);
  float x = fract(p.x*0.55 - t*(uBpm/125.0));
  float wv = exp(-square((x-0.48)*30.0))*0.18 - exp(-square((x-0.52)*34.0))*0.07 + exp(-square((x-0.35)*14.0))*0.035 + exp(-square((x-0.67)*11.0))*0.055;
  col += mix(vec3(0.18,0.96,0.78), vec3(0.04,0.55,0.88), day) * exp(-abs(p.y+0.06-wv)*36.0) * mix(0.24,0.10,day);
  col += mix(vec3(0.35,0.90,0.92), vec3(0.85,0.95,1.0), day) * edge * mix(0.28,0.18,day);
  col += mix(vec3(0.05,0.14,0.24), vec3(-0.02,0.01,0.03), day) * inside * 0.35;
  return col;
}
void main(){
  float asp = uRes.x / max(1.0, uRes.y);
  vec2 p0 = (vUv - 0.5)*vec2(asp, 1.0);
  vec2 m = (uMouse - 0.5)*vec2(asp, 1.0);
  if (uRipples[0].w == 0.0) {
    vec3 base;
    if (uMode > 1.5) base = silkField(p0,uTime,uDay);
    else if (uMode > 0.5) base = biopulseField(p0,m,uTime,uDay);
    else base = clinicalField(p0,uTime,uDay);
    fragColor = vec4(clamp(base, 0.0, 1.0), 1.0);
    return;
  }
  vec2 waveDisp = vec2(0.0); float specSum = 0.0;
  vec2 ld = normalize(vec2(-0.58, 0.81));
  for(int i=0;i<4;i++){
    vec4 rp = uRipples[i];
    if(rp.w > 0.001 && rp.z < 3.4){
      vec2 c = (rp.xy - 0.5)*vec2(asp, 1.0);
      vec2 diff = p0 - c; float dist = length(diff);
      float delta = dist - rp.z*0.50;
      float env = exp(-delta*delta*34.0)*(exp(-dist*2.2)/(1.0+dist*dist*5.2))*exp(-rp.z*0.78)*rp.w;
      vec2 dir = diff / max(0.001, dist);
      float slope = cos(delta*40.0)*env;
      waveDisp += dir*slope*0.095; specSum += dot(dir, ld)*slope;
    }
  }
  vec2 p = p0 + waveDisp; vec2 ca = waveDisp*0.36;
  vec3 col;
  if(uMode > 1.5){
    col = vec3(silkField(p+ca,uTime,uDay).r, silkField(p,uTime,uDay).g, silkField(p-ca,uTime,uDay).b);
  } else if(uMode > 0.5){
    col = biopulseField(p, m, uTime, uDay);
  } else {
    col = vec3(clinicalField(p+ca,uTime,uDay).r, clinicalField(p,uTime,uDay).g, clinicalField(p-ca,uTime,uDay).b);
  }
  col += vec3(0.86,0.94,1.0)*max(0.0,specSum)*mix(0.32,0.16,uDay);
  col -= vec3(0.14,0.24,0.40)*max(0.0,-specSum)*mix(0.09,0.055,uDay);
  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`

export async function mountLiquidShader(canvas, initialOpts = {}) {
  const opts = {
    dark: Boolean(initialOpts.dark),
    mode: initialOpts.mode || 'clinical',
    quiet: Boolean(initialOpts.quiet),
    bpm: initialOpts.bpm || 72,
  }
  const pointer = { mx: 0.5, my: 0.45, tx: 0.5, ty: 0.45 }
  let destroyed = false
  let rafId = 0
  let simTime = 0
  let lastNow = performance.now()
  let nextDraw = 0
  let drawOnce = () => {}

  const onPointer = (e) => {
    pointer.tx = e.clientX / Math.max(1, window.innerWidth)
    pointer.ty = 1 - e.clientY / Math.max(1, window.innerHeight)
  }
  const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)')
  const reduced = () => opts.quiet || motion?.matches
  const hidden = () => typeof document !== 'undefined' && document.hidden

  function schedule() {
    if (destroyed || rafId || hidden() || reduced()) return
    lastNow = performance.now()
    nextDraw = 0
    rafId = requestAnimationFrame(loop)
  }

  function start(renderer, configure, dispose) {
    let configured = false
    let resizeFrame = 0
    function resize() {
      resizeFrame = 0
      if (destroyed || hidden()) return
      const w = Math.max(1, window.innerWidth)
      const h = Math.max(1, window.innerHeight)
      // Only the decorative canvas is resolution-limited, never the UI or SVG.
      const scale = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt((1920 * 1080) / (w * h)))
      const width = Math.max(1, Math.floor(w * scale))
      const height = Math.max(1, Math.floor(h * scale))
      if (configured && canvas.width === width && canvas.height === height) return
      canvas.width = width
      canvas.height = height
      configure()
      configured = true
      drawOnce()
      return true
    }
    function queueResize() {
      if (!resizeFrame && !hidden() && !destroyed) resizeFrame = requestAnimationFrame(resize)
    }
    function sync() {
      if (rafId) cancelAnimationFrame(rafId)
      if (resizeFrame) cancelAnimationFrame(resizeFrame)
      rafId = resizeFrame = 0
      if (destroyed || hidden()) return
      const redrawn = resize()
      if (reduced() && !redrawn) drawOnce()
      schedule()
    }
    resize()
    window.addEventListener('pointermove', onPointer, { passive: true })
    window.addEventListener('resize', queueResize)
    motion?.addEventListener?.('change', sync)
    if (typeof document !== 'undefined') document.addEventListener('visibilitychange', sync)
    schedule()

    return {
      renderer,
      setOptions(next) {
        Object.assign(opts, next)
        sync()
      },
      destroy() {
        if (destroyed) return
        destroyed = true
        if (rafId) cancelAnimationFrame(rafId)
        if (resizeFrame) cancelAnimationFrame(resizeFrame)
        window.removeEventListener('pointermove', onPointer)
        window.removeEventListener('resize', queueResize)
        motion?.removeEventListener?.('change', sync)
        if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', sync)
        dispose()
      },
    }
  }

  function loop(now) {
    rafId = 0
    if (destroyed || hidden()) return
    // The background runs at most 60 times/s even on high-refresh displays.
    // Carry the phase forward so 90/144 Hz panels don't fall back to 45/48.
    if (now + 0.5 < nextDraw) {
      rafId = requestAnimationFrame(loop)
      return
    }
    const interval = 1000 / 60
    nextDraw = (now - nextDraw >= interval ? now : nextDraw) + interval
    const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000))
    lastNow = now
    const isStill = reduced()
    if (!isStill) {
      simTime += dt
      advanceRipples(dt)
    }
    const easing = 1 - Math.pow(0.92, dt * 60)
    pointer.mx += (pointer.tx - pointer.mx) * easing
    pointer.my += (pointer.ty - pointer.my) * easing
    drawOnce()
    if (!isStill) {
      rafId = requestAnimationFrame(loop)
    }
  }

  // 1. Try native WebGPU WGSL first
  if (typeof navigator !== 'undefined' && navigator.gpu) {
    let device
    try {
      const adapter = await navigator.gpu.requestAdapter()
      if (adapter && !destroyed) {
        device = await adapter.requestDevice()
        const format = navigator.gpu.getPreferredCanvasFormat()
        const mod = device.createShaderModule({ code: WGSL_SOURCE })
        // Compile before claiming the canvas so failure can still use WebGL2.
        const pipe = await device.createRenderPipelineAsync({
          layout: 'auto',
          vertex: { module: mod, entryPoint: 'vs_main' },
          fragment: { module: mod, entryPoint: 'fs_main', targets: [{ format }] },
          primitive: { topology: 'triangle-list' },
        })
        const ctx = canvas.getContext('webgpu')
        if (ctx && !destroyed) {
          const uniformBuf = device.createBuffer({
            size: 96,
            usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
          })
          const bindGroup = device.createBindGroup({
            layout: pipe.getBindGroupLayout(0),
            entries: [{ binding: 0, resource: { buffer: uniformBuf } }],
          })
          const arr = new Float32Array(24)

          drawOnce = () => {
            if (destroyed) return
            arr[0] = canvas.width
            arr[1] = canvas.height
            arr[2] = pointer.mx
            arr[3] = pointer.my
            arr[4] = simTime
            arr[5] = opts.dark ? 0 : 1
            arr[6] = modeToIndex(opts.mode)
            arr[7] = opts.bpm
            const offset = Math.max(0, ripples.length - MAX_RIPPLES)
            for (let i = 0; i < MAX_RIPPLES; i++) {
              const b = 8 + i * 4
              const r = ripples[offset + i]
              if (r) {
                arr[b] = r.ux
                arr[b + 1] = r.uy
                arr[b + 2] = r.age
                arr[b + 3] = r.strength
              } else {
                arr[b] = 0
                arr[b + 1] = 0
                arr[b + 2] = 9
                arr[b + 3] = 0
              }
            }
            device.queue.writeBuffer(uniformBuf, 0, arr)
            const enc = device.createCommandEncoder()
            const pass = enc.beginRenderPass({
              colorAttachments: [
                {
                  view: ctx.getCurrentTexture().createView(),
                  loadOp: 'clear',
                  storeOp: 'store',
                  clearValue: opts.dark
                    ? { r: 0.025, g: 0.035, b: 0.07, a: 1 }
                    : { r: 0.968, g: 0.98, b: 0.994, a: 1 },
                },
              ],
            })
            pass.setPipeline(pipe)
            pass.setBindGroup(0, bindGroup)
            pass.draw(3)
            pass.end()
            device.queue.submit([enc.finish()])
          }

          const handle = start(
            'webgpu',
            () => ctx.configure({ device, format, alphaMode: 'opaque' }),
            () => {
              uniformBuf.destroy()
              ctx.unconfigure()
              device.destroy()
            },
          )
          device.lost.then(() => handle.destroy())
          return handle
        }
        device.destroy()
      }
    } catch {
      device?.destroy()
      // Silent fallback to WebGL2
    }
  }

  // 2. Automatic WebGL2 GLSL fallback
  const gl = canvas.getContext('webgl2')
  if (gl && !destroyed) {
    const compile = (type, src) => {
      const sh = gl.createShader(type)
      gl.shaderSource(sh, src)
      gl.compileShader(sh)
      gl.attachShader(prog, sh)
      gl.deleteShader(sh)
    }
    const prog = gl.createProgram()
    compile(gl.VERTEX_SHADER, GLSL_VS)
    compile(gl.FRAGMENT_SHADER, GLSL_FS)
    gl.linkProgram(prog)
    gl.useProgram(prog)

    const loc = {
      res: gl.getUniformLocation(prog, 'uRes'),
      mouse: gl.getUniformLocation(prog, 'uMouse'),
      time: gl.getUniformLocation(prog, 'uTime'),
      day: gl.getUniformLocation(prog, 'uDay'),
      mode: gl.getUniformLocation(prog, 'uMode'),
      bpm: gl.getUniformLocation(prog, 'uBpm'),
      ripples: gl.getUniformLocation(prog, 'uRipples[0]'),
    }
    const rFlat = new Float32Array(16)

    drawOnce = () => {
      if (destroyed) return
      gl.uniform2f(loc.res, canvas.width, canvas.height)
      gl.uniform2f(loc.mouse, pointer.mx, pointer.my)
      gl.uniform1f(loc.time, simTime)
      gl.uniform1f(loc.day, opts.dark ? 0 : 1)
      gl.uniform1f(loc.mode, modeToIndex(opts.mode))
      gl.uniform1f(loc.bpm, opts.bpm)
      const offset = Math.max(0, ripples.length - MAX_RIPPLES)
      for (let i = 0; i < MAX_RIPPLES; i++) {
        const r = ripples[offset + i]
        rFlat[i * 4] = r ? r.ux : 0
        rFlat[i * 4 + 1] = r ? r.uy : 0
        rFlat[i * 4 + 2] = r ? r.age : 9
        rFlat[i * 4 + 3] = r ? r.strength : 0
      }
      gl.uniform4fv(loc.ripples, rFlat)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    return start(
      'webgl2',
      () => gl.viewport(0, 0, canvas.width, canvas.height),
      () => {
        gl.useProgram(null)
        gl.deleteProgram(prog)
      },
    )
  }

  // 3. Pure CSS ambient fallback
  return {
    renderer: 'css',
    setOptions() {},
    destroy() {},
  }
}
