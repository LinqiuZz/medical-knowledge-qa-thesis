const RESCUE_PATHS = new Map()
function cachedPath(d) {
  let path = RESCUE_PATHS.get(d)
  if (!path) {
    path = new Path2D(d)
    RESCUE_PATHS.set(d, path)
  }
  return path
}

// A continuous tracking shot. All distances are in 1600 × 1000 scene units.
function drawRescue(canvas, seconds) {
  const g = canvas.getContext('2d'),
    tau = Math.PI * 2,
    t = Math.min(7, seconds)
  const ramp = (x) => Math.max(0, Math.min(1, x))
  const ease = (x) => ramp(x) ** 2 * (3 - 2 * ramp(x))
  // Constant travel followed by braking, with continuous velocity at both joins.
  const b = ramp((t - 4.5) / 2.1)
  const distance = 540 * (Math.min(t, 4.5) + 2.1 * (b - (b * b) / 2))
  const remaining = 540 * 5.55 - distance,
    speed = 1 - b
  let seed = 29213
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const gradient = (x, y, X, Y, ...colors) => {
    const paint = g.createLinearGradient(x, y, X, Y)
    colors.forEach((c, i) => paint.addColorStop(i / (colors.length - 1), c))
    return paint
  }
  const vertical = (y, Y, ...colors) => gradient(0, y, 0, Y, ...colors)
  function box(x, y, w, h, c, r = 0) {
    g.fillStyle = c
    if (!r) g.fillRect(x, y, w, h)
    else {
      g.beginPath()
      g.roundRect(x, y, w, h, r)
      g.fill()
    }
  }
  function disc(x, y, r, c) {
    g.fillStyle = c
    g.beginPath()
    g.arc(x, y, r, 0, tau)
    g.fill()
  }
  function shape(d, c) {
    g.fillStyle = c
    g.fill(cachedPath(d))
  }
  function line(d, c, w = 2) {
    g.lineWidth = w
    g.strokeStyle = c
    g.stroke(cachedPath(d))
  }
  function glow(x, y, r, c, ratio = 1) {
    g.save()
    g.translate(x, y)
    g.scale(1, ratio)
    const a = g.createRadialGradient(0, 0, 0, 0, 0, r)
    a.addColorStop(0, c)
    a.addColorStop(1, c.slice(0, 7) + '00')
    disc(0, 0, r, a)
    g.restore()
  }
  function cross(x, y, r, c) {
    box(x - r, y - r * 0.32, 2 * r, r * 0.64, c, 2)
    box(x - r * 0.32, y - r, r * 0.64, 2 * r, c, 2)
  }
  g.setTransform(canvas.width / 1600, 0, 0, canvas.height / 1000, 0, 0)
  g.lineCap = 'round'
  g.lineJoin = 'round'
  box(0, 0, 1600, 700, vertical(0, 640, '#101333', '#292d71', '#6365b6', '#fa9c99'))
  glow(1170, 480, 660, '#ffa6b061')
  for (let i = 0; i < 200; i++) {
    disc(rand() * 1640 - distance * 0.008, rand() * 440, rand() * 1.6, '#eceaff99')
  }
  const moon = 1190 - distance * 0.021
  glow(moon, 194, 213, '#cdefff66')
  disc(moon, 194, 65, '#ffedda')
  disc(moon - 22, 182, 18, '#ffdbc94a')
  disc(moon + 19, 220, 11, '#ffdbc94a')
  for (let i = 0; i < 25; i++) {
    const x = rand() * 1960 - distance * 0.09,
      y = 130 + rand() * 360
    box(
      x,
      y,
      rand() * 320,
      2 + rand() * 9,
      gradient(x, y, x + 260, y, '#8076cd00', '#e2b3de27', '#ffd5e600'),
      12,
    )
  }
  for (let level = 0; level < 3; level++) {
    const far = ['#655b9e', '#414084', '#262a61'][level]
    let x = -5 - distance * [0.048, 0.114, 0.207][level]
    while (x < 1640) {
      const w = 45 + rand() * 90,
        y = 332 + rand() * 170 + level * 56
      box(x, y, w, 646 - y, vertical(y, 644, far, '#242456'))
      box(x + w * 0.74, y, w * 0.26, 645 - y, '#19194b41')
      if (rand() > 0.4) {
        box(x + w * 0.2, y - 18, w * 0.55, 19, far)
        box(x + w * 0.5, y - 52, 2, 35, far)
        disc(x + w * 0.5 + 1, y - 53, 2, '#ffd5b2')
      }
      box(x, y, w, 2, '#ffbfdb55')
      for (let i = 9; i < w - 9; i += 14)
        for (let j = y + 13; j < 640; j += 19) {
          if (rand() > 0.58) box(x + i, j, rand() * 6 + 4, 6, rand() > 0.43 ? '#ffdfb98c' : '#aabfff88')
        }
      x += w + rand() * 9
    }
    // Keep each plane independent of how many buildings left the screen.
    seed = 1254 + level * 785
  }
  // The hospital draws alongside as the camera brakes.
  g.save()
  g.translate(1035 + remaining * 0.51, 0)
  box(-214, 429, 515, 246, '#343479')
  box(-224, 422, 535, 11, '#a69cde', 3)
  for (let i = -195; i < 300; i += 32)
    for (let j = 447; j < 630; j += 36) box(i, j, 20, 23, (i + j) % 7 === 0 ? '#ffd394' : '#828ed5')
  box(-103, 323, 214, 342, vertical(323, 668, '#777ed3', '#474bb2', '#272e6e'))
  box(-110, 314, 228, 12, '#d8d7ff', 4)
  box(-95, 333, 5, 310, '#94d1ff')
  box(96, 333, 5, 310, '#94d1ff')
  glow(4, 376, 95, '#59fbffe0')
  cross(4, 376, 31, '#eaffff')
  for (let y = 427; y < 559; y += 31) {
    box(-70, y, 148, 17, '#232d76')
    for (let i = 0; i < 7; i++) box(-68 + i * 21, y + 2, 18, 13, i % 3 === 1 ? '#ffe3b3' : '#82e4ff')
  }
  box(-124, 558, 258, 20, '#80a7ef')
  box(-124, 572, 258, 6, '#e1ffff')
  box(-76, 578, 162, 70, '#8ed7ff')
  for (let x = -76; x < 90; x += 40) box(x, 578, 5, 70, '#414780')
  glow(0, 580, 180, '#acfaff88', 0.45)
  g.restore()
  // Foreground streetscape and pools of reflected light on the asphalt.
  box(0, 648, 1600, 352, vertical(648, 1000, '#484790', '#252858', '#101531'))
  for (let i = 0; i < 28; i++) {
    const x = ((i * 111 + remaining * 0.42) % 1890) - 120
    glow(x, 715, 40 + rand() * 45, i % 3 ? '#70b5ff28' : '#ff99ac46', 3.4)
  }
  for (let i = -1; i < 5; i++) {
    const x = 250 + i * 574 + ((remaining * 0.77) % 574)
    box(x, 357, 7, 296, '#201f50')
    line('M' + (x + 3) + ' 378 q0 -29 26 -29h55', '#201f50', 7)
    box(x + 43, 348, 54, 6, '#ffdfab', 3)
    glow(x + 70, 352, 63, '#ffdbabc9')
    shape('M' + (x + 43) + ' 355h50l100 325h-250Z', vertical(355, 660, '#fff2bf2d', '#ffe9da00'))
    glow(x + 68, 696, 130, '#ffb99940', 0.58)
  }
  box(0, 628, 1600, 12, '#202348')
  box(0, 625, 1600, 3, '#9c98e0')
  for (let i = 0; i < 20; i++) box(i * 96 - ((distance * 0.8) % 96), 639, 6, 21, '#111843')
  box(0, 659, 1600, 5, '#9e9ee8')
  for (let i = 0; i < 10; i++) {
    box(i * 280 - (distance % 280), 696, 152, 4, '#d4dfff70')
    box(i * 375 - ((distance * 1.22) % 375), 862, 228, 10, '#afb9ec8a')
  }
  for (let i = 0; i < 310; i++) {
    const y = 686 + rand() * 315
    const x = ((rand() * 1840 + remaining * (y / 800)) % 1840) - 190
    box(x, y, 12 + rand() * (42 + speed * 100), rand() * 2.8, '#aeb7ff26')
  }
  const cx = 792 - 692 * (1 - ease(t / 2.2)) - 79 * ease((t - 4.4) / 2.25)
  const cy = 788
  const pulse = 0.54 + 0.44 * Math.sin(t * 7)
  glow(cx, cy + 20, 372, '#04092af0', 0.16)
  glow(cx + 230, cy + 10, 220, '#96eaff73', 0.2)
  glow(cx - 224, cy + 2, 135, '#ff647c99', 0.19)
  g.save()
  g.translate(cx, cy)
  function vehicle() {
    g.save()
    const bob = speed * Math.sin(t * 12) * 1.6
    g.translate(0, bob)
    glow(-203, -199, 150, '#598effbb')
    glow(108, -198, 162, '#69c6ff99')
    shape('M222 -70 L570 -56 L610 -3 L227 -45Z', gradient(222, 0, 586, 0, '#dbfaffac', '#a3eaff00'))
    glow(-235, -69, 106, '#f34c79aa', 0.48)
    box(-220, -48, 447, 34, '#101632', 14)
    // Pearl white bodywork and the driver's cabin
    shape(
      'M-232 -39V-177Q-232 -197 -212 -197H72Q108 -197 134 -167L190 -106L231 -92Q246 -87 246 -68V-35H-232Z',
      vertical(-196, -34, '#ffffff', '#e2e5fe', '#9aa5e0'),
    )
    shape('M-227 -158V-179Q-227 -190 -211 -190H60L104 -180H-195Z', '#ffffff')
    box(-221, -168, 4, 109, '#a4b4e5', 2)
    box(-211, -170, 242, 90, '#a7b9e4', 12)
    box(-209, -168, 238, 86, vertical(-168, -82, '#f8fbff', '#cfdafb'), 11)
    box(-195, -156, 65, 54, '#222c63', 8)
    box(-62, -156, 74, 54, '#222c63', 8)
    shape('M-175 -154h34l-32 50h-20v-16Z M-32 -154h37l-36 50h-29Z', '#395b99')
    shape(
      'M59 -166H111Q120 -166 131 -153L176 -104H54V-159Q54 -166 59 -166Z',
      vertical(-166, -104, '#23355c', '#425ea2'),
    )
    shape('M120 -165L151 -107H171Z', '#7ab1d6')
    shape('M68 -165h27l-37 49v-35Z', '#72b6d744')
    // Paramedic in profile
    shape('M72 -105L79 -124L92 -133H105L117 -121L138 -111L147 -117L152 -112L139 -104Z', '#151c48')
    shape(
      'M91 -128L90 -138Q83 -154 97 -156Q111 -158 111 -145L115 -140L111 -139L109 -132L103 -132L103 -124Z',
      '#f8bd9c',
    )
    shape('M90 -135Q79 -151 92 -157Q106 -163 113 -150L102 -148L99 -140Z', '#19194a')
    line('M84 -126L104 -105M106 -123L126 -109', '#6debe1', 5)
    line('M134 -105L151 -122', '#111945', 4)
    box(148, -117, 18, 18, '#222b57', 5)
    // Teal rescue insignia and continuous reflective stripes
    cross(-96, -128, 24, '#138a9d')
    box(-232, -85, 477, 21, '#3072b4')
    box(-232, -84, 477, 10, '#2bd7cd')
    box(-232, -58, 469, 4, '#faffbe')
    shape('M-210 -66h18l30 -18h-18Z M-181 -66h18l30 -18h-18Z M-152 -66h18l30 -18h-18Z', '#f5fafa')
    line('M43 -176V-45 M51 -172V-47H116L169 -91V-101', '#778ac9', 1.7)
    box(63, -97, 21, 5, '#293169', 2)
    box(-235, -98, 10, 38, '#e45275', 3)
    box(-235, -89, 10, 15, '#ffedc1', 2)
    box(211, -83, 36, 16, '#f1ffff', 4)
    box(228, -60, 19, 8, '#ffca94', 2)
    box(-240, -45, 493, 16, vertical(-45, -29, '#414e91', '#192454'), 5)
    box(203, -42, 43, 4, '#a7f3ff', 2)
    glow(234, -76, 73, '#b3ffffde', 0.6)
    box(-207, -204, 38, 9, '#75a4ff', 3)
    box(35, -204, 67, 9, '#3851a8', 4)
    box(42, -215, 54, 14, '#40baff', 5)
    g.globalAlpha *= pulse
    glow(70, -210, 135, '#209cff', 0.6)
    glow(-189, -202, 106, '#719fff', 0.5)
    box(44, -214, 49, 10, '#ffffff', 5)
    box(-204, -204, 31, 7, '#d0faff', 4)
    g.restore()
    for (const x of [-151, 154]) {
      g.save()
      g.translate(x, -36)
      disc(0, 0, 46, '#2b3564')
      disc(0, 0, 39, '#101430')
      disc(0, 0, 24, vertical(-24, 24, '#d4ecff', '#6973bd'))
      disc(0, 0, 17, '#35427b')
      g.rotate((distance + cx) / 39)
      for (let i = 0; i < 6; i++) {
        g.rotate(tau / 6)
        box(-2.5, -19, 5, 15, '#a9b5e9', 2)
      }
      disc(0, 0, 7, '#e5eaff')
      g.restore()
    }
  }
  g.save()
  g.scale(1, -0.47)
  g.translate(0, -18)
  g.globalAlpha = 0.17
  vehicle()
  g.restore()
  for (let i = 0; i < 85; i++)
    box(rand() * 560 - 280, rand() * 100 + 10, rand() * 65, rand() * 4, '#24285773')
  vehicle()
  g.restore()
  box(0, 805, 1600, 195, vertical(805, 1000, '#11163600', '#080e2bc9'))
  box(0, 0, 1600, 500, gradient(0, 0, 1040, 400, '#080d31a1', '#151a4300'))
}
