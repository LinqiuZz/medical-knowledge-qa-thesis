struct Uniforms {
  resolution: vec2<f32>,
  pointer: vec2<f32>,
  velocity: vec2<f32>,
  time: f32,
  hover: f32,
  dark: f32,
  variant: f32,
  beat: f32,
  _pad: f32,
};

@group(0) @binding(0) var<uniform> u: Uniforms;

struct VertexOut {
  @builtin(position) position: vec4<f32>,
  @location(0) uv: vec2<f32>,
};

@vertex
fn vs_main(@builtin(vertex_index) idx: u32) -> VertexOut {
  var pos = array<vec2<f32>, 3>(
    vec2<f32>(-1.0, -3.0),
    vec2<f32>(-1.0, 1.0),
    vec2<f32>(3.0, 1.0),
  );
  let p = pos[idx];
  var out: VertexOut;
  out.position = vec4<f32>(p, 0.0, 1.0);
  out.uv = vec2<f32>(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5);
  return out;
}

fn smin(a: f32, b: f32, k: f32) -> f32 {
  let h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

fn sdRoundedBox(p: vec2<f32>, b: vec2<f32>, r: f32) -> f32 {
  let q = abs(p) - b + vec2<f32>(r);
  return length(max(q, vec2<f32>(0.0))) + min(max(q.x, q.y), 0.0) - r;
}

fn square(x: f32) -> f32 {
  return x * x;
}

fn ecgWave(x: f32) -> f32 {
  let p = fract(x);
  let pWave = 0.14 * exp(-square((p - 0.18) * 18.0));
  let qWave = -0.18 * exp(-square((p - 0.34) * 52.0));
  let rWave = 0.95 * exp(-square((p - 0.38) * 58.0));
  let sWave = -0.30 * exp(-square((p - 0.425) * 48.0));
  let tWave = 0.28 * exp(-square((p - 0.62) * 12.0));
  return pWave + qWave + rWave + sWave + tWave;
}

fn sceneSdf(p: vec2<f32>, aspect: f32) -> f32 {
  let isLogin = u.variant > 0.5;
  let idleCenter = select(
    vec2<f32>(0.78, 0.52),
    vec2<f32>(0.56, 0.54),
    isLogin,
  );
  let drift = vec2<f32>(
    sin(u.time * 0.55) * 0.032,
    cos(u.time * 0.43) * 0.036,
  );
  let lensUv = mix(idleCenter + drift, u.pointer, clamp(u.hover, 0.0, 1.0));
  let center = vec2<f32>((lensUv.x - 0.5) * aspect, lensUv.y - 0.5);

  let speed = clamp(length(u.velocity), 0.0, 0.35);
  let dir = select(vec2<f32>(1.0, 0.0), normalize(u.velocity + vec2<f32>(1e-6, 0.0)), speed > 0.001);
  let rel = p - center;
  let proj = dot(rel, dir);
  let perp = rel - dir * proj;
  let stretch = 1.0 + speed * 0.72;
  let squash = 1.0 / sqrt(stretch);
  let warped = dir * (proj / stretch) + perp / squash;

  let pulse = 1.0 + u.beat * 0.055;
  let mainSize = select(vec2<f32>(0.18, 0.145), vec2<f32>(0.155, 0.13), isLogin) * pulse;
  let dMain = sdRoundedBox(warped, mainSize, min(mainSize.x, mainSize.y) * 0.78);

  let orbitA = center + vec2<f32>(
    cos(u.time * 0.72) * 0.155,
    sin(u.time * 0.91) * 0.105,
  );
  let dDropA = length(p - orbitA) - (0.068 + u.beat * 0.008);

  let anchor = vec2<f32>(
    (select(0.84, 0.24, isLogin) - 0.5) * aspect,
    select(0.46, 0.64, isLogin) - 0.5,
  );
  let orbitB = anchor + vec2<f32>(
    sin(u.time * 0.48 + 1.4) * 0.06,
    cos(u.time * 0.61 + 0.6) * 0.05,
  );
  let dDropB = length(p - orbitB) - (0.088 + u.beat * 0.01);

  let merged = smin(dMain, dDropA, 0.11);
  return smin(merged, dDropB, 0.13);
}

fn sampleOpticalField(uv: vec2<f32>, aspect: f32) -> vec3<f32> {
  let isDark = u.dark > 0.5;
  let isLogin = u.variant > 0.5;

  let baseLight = mix(
    vec3<f32>(0.935, 0.942, 0.996),
    vec3<f32>(0.855, 0.875, 0.992),
    smoothstep(0.0, 1.0, uv.x * 0.75 + uv.y * 0.35),
  );
  let baseDark = mix(
    vec3<f32>(0.115, 0.135, 0.245),
    vec3<f32>(0.195, 0.205, 0.395),
    smoothstep(0.0, 1.0, uv.x * 0.8 + uv.y * 0.3),
  );
  let baseLogin = mix(
    vec3<f32>(0.075, 0.105, 0.235),
    vec3<f32>(0.135, 0.215, 0.365),
    smoothstep(0.0, 1.0, uv.x * 0.7 + (1.0 - uv.y) * 0.4),
  );
  var col = select(select(baseLight, baseDark, isDark), baseLogin, isLogin);

  // Flowing indigo & teal caustics
  let p = vec2<f32>((uv.x - 0.5) * aspect, uv.y - 0.5);
  let c1 = vec2<f32>(0.32 * aspect + sin(u.time * 0.35) * 0.08, -0.06 + cos(u.time * 0.28) * 0.06);
  let c2 = vec2<f32>(-0.18 * aspect + cos(u.time * 0.31) * 0.10, 0.14 + sin(u.time * 0.37) * 0.07);
  let glowPrimary = exp(-dot(p - c1, p - c1) * 4.2);
  let glowTeal = exp(-dot(p - c2, p - c2) * 5.0);

  let accentViolet = select(vec3<f32>(0.39, 0.36, 0.91), vec3<f32>(0.64, 0.61, 1.0), isDark || isLogin);
  let accentTeal = select(vec3<f32>(0.08, 0.64, 0.56), vec3<f32>(0.42, 0.88, 0.82), isDark || isLogin);
  col += accentViolet * glowPrimary * select(0.24, 0.32, isDark || isLogin);
  col += accentTeal * glowTeal * select(0.16, 0.24, isDark || isLogin);

  // Fine refractive grid
  let gridScale = 18.0;
  let gridCoord = vec2<f32>(uv.x * aspect, uv.y) * gridScale;
  let g = abs(fract(gridCoord - 0.5) - 0.5) / max(fwidth(gridCoord), vec2<f32>(0.0001));
  let gridLine = 1.0 - min(min(g.x, g.y), 1.0);
  let gridMask = smoothstep(0.18, 0.92, uv.x);
  col += mix(accentViolet, vec3<f32>(1.0), 0.45) * gridLine * gridMask * select(0.14, 0.18, isDark || isLogin);

  // Live procedural ECG pulse line
  let traceY = select(0.56, 0.62, isLogin);
  let wave = ecgWave(uv.x * 1.45 - u.time * 0.22);
  let distWave = abs((uv.y - traceY) + wave * 0.135);
  let coreLine = exp(-distWave * 95.0);
  let haloLine = exp(-distWave * 18.0) * (0.35 + u.beat * 0.45);
  let sweep = smoothstep(0.05, 0.85, uv.x);
  col += accentTeal * (coreLine * 0.72 + haloLine * 0.28) * sweep;

  // Expanding cardiac ripple ring from glass focus
  let focusUv = mix(select(vec2<f32>(0.78, 0.52), vec2<f32>(0.56, 0.54), isLogin), u.pointer, clamp(u.hover, 0.0, 1.0));
  let fp = p - vec2<f32>((focusUv.x - 0.5) * aspect, focusUv.y - 0.5);
  let rDist = length(fp);
  let ringPhase = fract(u.time * 0.55);
  let ringRadius = ringPhase * 0.46;
  let ring = exp(-square((rDist - ringRadius) * 26.0)) * (1.0 - ringPhase);
  col += mix(accentTeal, accentViolet, 0.45) * ring * (0.28 + u.beat * 0.25);

  return col;
}

@fragment
fn fs_main(in: VertexOut) -> @location(0) vec4<f32> {
  let aspect = u.resolution.x / max(u.resolution.y, 1.0);
  let uv = in.uv;
  let p = vec2<f32>((uv.x - 0.5) * aspect, uv.y - 0.5);
  let isDark = u.dark > 0.5;
  let isLogin = u.variant > 0.5;

  let d = sceneSdf(p, aspect);

  // Analytical finite-difference normal for the curved glass surface
  let eps = 0.0025;
  let gx = sceneSdf(p + vec2<f32>(eps, 0.0), aspect) - sceneSdf(p - vec2<f32>(eps, 0.0), aspect);
  let gy = sceneSdf(p + vec2<f32>(0.0, eps), aspect) - sceneSdf(p - vec2<f32>(0.0, eps), aspect);
  let grad = vec2<f32>(gx, gy) / (2.0 * eps);

  // Smooth liquid meniscus height profile: thick dome inside, steep bevel near rim
  let bevel = 0.065;
  let edgeT = clamp(-d / bevel, 0.0, 1.0);
  let dome = sqrt(max(0.0, 1.0 - square(1.0 - edgeT)));
  let slope = (1.0 - edgeT) / max(dome, 0.16);
  let normal = normalize(vec3<f32>(grad * slope * 0.72, 1.0));

  // Glass interior mask with anti-aliased edge
  let aa = max(fwidth(d), 0.0025);
  let inside = 1.0 - smoothstep(-aa, aa, d);

  // Snell-inspired refraction with RGB chromatic dispersion
  let refractStrength = select(0.042, 0.052, isLogin) * (0.45 + 0.55 * (1.0 - dome));
  let baseOffset = normal.xy * refractStrength;
  let dispersion = select(0.011, 0.016, isLogin) * (1.0 - edgeT * 0.65);

  let uvR = clamp(uv + baseOffset * (1.0 + dispersion * 18.0), vec2<f32>(0.0), vec2<f32>(1.0));
  let uvG = clamp(uv + baseOffset, vec2<f32>(0.0), vec2<f32>(1.0));
  let uvB = clamp(uv + baseOffset * (1.0 - dispersion * 18.0), vec2<f32>(0.0), vec2<f32>(1.0));

  let refracted = vec3<f32>(
    sampleOpticalField(uvR, aspect).r,
    sampleOpticalField(uvG, aspect).g,
    sampleOpticalField(uvB, aspect).b,
  );

  // Soft 4-tap frosted micro-blur inside glass body
  let blurStep = 0.0055 * (0.6 + 0.4 * dome);
  let blurSample = (
    sampleOpticalField(clamp(uvG + vec2<f32>(blurStep, 0.0), vec2<f32>(0.0), vec2<f32>(1.0)), aspect) +
    sampleOpticalField(clamp(uvG - vec2<f32>(blurStep, 0.0), vec2<f32>(0.0), vec2<f32>(1.0)), aspect) +
    sampleOpticalField(clamp(uvG + vec2<f32>(0.0, blurStep), vec2<f32>(0.0), vec2<f32>(1.0)), aspect) +
    sampleOpticalField(clamp(uvG - vec2<f32>(0.0, blurStep), vec2<f32>(0.0), vec2<f32>(1.0)), aspect)
  ) * 0.25;
  var glassColor = mix(refracted, blurSample, 0.36);

  // Fresnel rim reflection + top-left specular glare
  let fresnel = pow(clamp(1.0 - normal.z, 0.0, 1.0), 2.8);
  let lightDir = normalize(vec3<f32>(-0.55, -0.68, 0.48));
  let halfVec = normalize(lightDir + vec3<f32>(0.0, 0.0, 1.0));
  let spec = pow(max(dot(normal, halfVec), 0.0), 34.0);

  let rimTint = select(
    vec3<f32>(0.98, 0.99, 1.0),
    vec3<f32>(0.76, 0.88, 1.0),
    isDark || isLogin,
  );
  let caustic = exp(-square((edgeT - 0.16) * 10.0)) * 0.28;
  glassColor = mix(glassColor, rimTint, fresnel * 0.48);
  glassColor += rimTint * (spec * 0.65 + caustic);

  // Crisp 1px-style optical rim band
  let rimBand = exp(-square(d * 88.0)) * select(0.55, 0.72, isDark || isLogin);

  // Soft drop shadow outside the glass lens
  let shadowD = sceneSdf(p - vec2<f32>(0.008, 0.014), aspect);
  let shadow = exp(-max(shadowD, 0.0) * 18.0) * (1.0 - inside) * select(0.14, 0.24, isDark || isLogin);

  // Ambient field outside glass
  let bgField = sampleOpticalField(uv, aspect);

  // Keep left text area in Ask Hero calm and crisp; emphasize glass + right heart zone
  let heroFade = smoothstep(0.14, 0.56, uv.x);
  let ambientAlpha = select(
    mix(0.10, 0.58, heroFade) * select(0.88, 0.95, isDark),
    0.0,
    isLogin,
  );

  // In Login mode, also show subtle ECG ripple glow outside the lens
  let loginWave = select(
    0.0,
    exp(-abs((uv.y - 0.62) + ecgWave(uv.x * 1.45 - u.time * 0.22) * 0.135) * 42.0) * 0.24,
    isLogin,
  );

  let glassAlpha = inside * select(
    mix(0.58, 0.92, clamp(heroFade + u.hover * 0.45, 0.0, 1.0)),
    0.58 + fresnel * 0.34,
    isLogin,
  );

  let outAlpha = clamp(max(ambientAlpha, glassAlpha) + rimBand * 0.42 + shadow + loginWave, 0.0, 0.96);
  var outColor = mix(bgField, glassColor, inside);
  outColor += rimTint * rimBand * 0.52;
  outColor += vec3<f32>(0.42, 0.92, 0.88) * loginWave * 0.85;
  outColor = mix(outColor, vec3<f32>(0.10, 0.11, 0.28), shadow * 0.55);

  // Premultiplied alpha output for clean CSS compositing
  return vec4<f32>(clamp(outColor, vec3<f32>(0.0), vec3<f32>(1.0)) * outAlpha, outAlpha);
}
