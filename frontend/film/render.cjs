// Renders the 7s rescue intro film (1600x1000 @ 60fps VP9 WebM + end-frame WebP).
// Uses Chromium WebCodecs VP9 by default (no external FFmpeg needed), or FFmpeg if FFMPEG is set.
const { chromium } = require('playwright')
const { join } = require('node:path')
const { writeFileSync } = require('node:fs')
const { spawn } = require('node:child_process')
const { once } = require('node:events')

const output = join(__dirname, '../../app/web')
const WIDTH = 1600
const HEIGHT = 1000
const DURATION_SECONDS = 7
const FPS = 60
const BITRATE = 1_600_000

function muxWebm({ width, height, durationMs, chunks }) {
  const concat = (parts) => Buffer.concat(parts)
  const uint = (val, minBytes = 1) => {
    const bytes = []
    let v = BigInt(val)
    do {
      bytes.unshift(Number(v & 0xffn))
      v >>= 8n
    } while (v > 0n)
    while (bytes.length < minBytes) bytes.unshift(0)
    return Buffer.from(bytes)
  }
  const float64 = (val) => {
    const b = Buffer.alloc(8)
    b.writeDoubleBE(val, 0)
    return b
  }
  const vint = (len) => {
    let widthBytes = 1
    while (widthBytes < 8 && len >= 2 ** (7 * widthBytes) - 1) widthBytes++
    const buf = Buffer.alloc(widthBytes)
    let v = BigInt(len)
    for (let i = widthBytes - 1; i >= 0; i--) {
      buf[i] = Number(v & 0xffn)
      v >>= 8n
    }
    buf[0] |= 1 << (8 - widthBytes)
    return buf
  }
  const el = (idHex, data) => {
    const id = Buffer.from(idHex, 'hex')
    const body = Buffer.isBuffer(data) ? data : concat(data)
    return concat([id, vint(body.length), body])
  }

  const ebml = el('1a45dfa3', [
    el('4286', uint(1)),
    el('42f7', uint(1)),
    el('42f2', uint(4)),
    el('42f3', uint(8)),
    el('4282', Buffer.from('webm')),
    el('4287', uint(4)),
    el('4285', uint(2)),
  ])
  const info = el('1549a966', [
    el('2ad7b1', uint(1000000)),
    el('4489', float64(durationMs)),
    el('4d80', Buffer.from('heartqa-film')),
    el('5741', Buffer.from('heartqa-film')),
  ])
  const tracks = el('1654ae6b', [
    el('ae', [
      el('d7', uint(1)),
      el('73c5', uint(1)),
      el('83', uint(1)),
      el('86', Buffer.from('V_VP9')),
      el('e0', [el('b0', uint(width)), el('ba', uint(height))]),
    ]),
  ])

  const clusterGroups = []
  for (const ch of chunks) {
    const tsMs = Math.round(ch.timestamp / 1000)
    if (
      ch.type === 'key' ||
      !clusterGroups.length ||
      tsMs - clusterGroups[clusterGroups.length - 1].startMs >= 30000
    ) {
      clusterGroups.push({ startMs: tsMs, items: [] })
    }
    clusterGroups[clusterGroups.length - 1].items.push({ ...ch, tsMs })
  }

  const clusterBufs = []
  const cueMeta = []
  let relPos = info.length + tracks.length
  for (const grp of clusterGroups) {
    const blocks = [el('e7', uint(grp.startMs))]
    for (const item of grp.items) {
      const rel = item.tsMs - grp.startMs
      const hdr = Buffer.alloc(4)
      hdr[0] = 0x81
      hdr.writeInt16BE(rel, 1)
      hdr[3] = item.type === 'key' ? 0x80 : 0x00
      blocks.push(el('a3', concat([hdr, item.data])))
    }
    const cBuf = el('1f43b675', blocks)
    cueMeta.push({ timeMs: grp.startMs, pos: relPos })
    relPos += cBuf.length
    clusterBufs.push(cBuf)
  }

  const cues = el(
    '1c53bb6b',
    cueMeta.map((c) => el('bb', [el('b3', uint(c.timeMs)), el('b7', [el('f7', uint(1)), el('f1', uint(c.pos))])])),
  )

  return concat([ebml, el('18538067', [info, tracks, ...clusterBufs, cues])])
}

async function encodeWithFfmpeg(page) {
  const frame = async (t) =>
    Buffer.from(
      await page.evaluate((sec) => {
        const canvas = document.querySelector('canvas')
        drawRescue(canvas, sec)
        return canvas.toDataURL('image/png').split(',')[1]
      }, t),
      'base64',
    )
  const ff = spawn(
    process.env.FFMPEG,
    [
      '-v',
      'error',
      '-y',
      '-f',
      'image2pipe',
      '-framerate',
      String(FPS),
      '-i',
      'pipe:0',
      '-an',
      '-pix_fmt',
      'yuv420p',
      '-c:v',
      'libvpx-vp9',
      '-g',
      String(FPS),
      '-row-mt',
      '1',
      '-threads',
      '6',
      '-tile-columns',
      '2',
      '-cpu-used',
      '4',
      '-b:v',
      '0',
      '-crf',
      '30',
      join(output, 'rescue.webm'),
    ],
    { stdio: ['pipe', 'inherit', 'inherit'] },
  )
  const done = once(ff, 'close')
  for (let n = 0; n < DURATION_SECONDS * FPS; n++) {
    if (!ff.stdin.write(await frame(n / FPS))) await once(ff.stdin, 'drain')
  }
  ff.stdin.end()
  if ((await done)[0] !== 0) throw Error('Video encoding failed')
}

async function encodeWithWebCodecs(page) {
  const encoded = await page.evaluate(
    async ({ width, height, durationSeconds, fps, bitrate }) => {
      const canvas = document.querySelector('canvas')
      const totalFrames = durationSeconds * fps
      const chunks = []
      const encoder = new VideoEncoder({
        output(chunk) {
          const buf = new Uint8Array(chunk.byteLength)
          chunk.copyTo(buf)
          chunks.push({ type: chunk.type, timestamp: chunk.timestamp, data: Array.from(buf) })
        },
        error(e) {
          throw e
        },
      })
      encoder.configure({
        codec: 'vp09.00.40.08',
        width,
        height,
        bitrate,
        bitrateMode: 'variable',
        latencyMode: 'quality',
        framerate: fps,
      })
      for (let n = 0; n < totalFrames; n++) {
        drawRescue(canvas, n / fps)
        const frame = new VideoFrame(canvas, {
          timestamp: Math.round((n * 1_000_000) / fps),
          duration: Math.round(1_000_000 / fps),
        })
        encoder.encode(frame, { keyFrame: n % fps === 0 })
        frame.close()
        if (encoder.encodeQueueSize > 8) await encoder.flush()
      }
      await encoder.flush()
      encoder.close()
      return chunks
    },
    { width: WIDTH, height: HEIGHT, durationSeconds: DURATION_SECONDS, fps: FPS, bitrate: BITRATE },
  )
  const chunks = encoded.map((c) => ({ ...c, data: Buffer.from(c.data) }))
  writeFileSync(
    join(output, 'rescue.webm'),
    muxWebm({ width: WIDTH, height: HEIGHT, durationMs: DURATION_SECONDS * 1000, chunks }),
  )
}

async function render() {
  const browser = await chromium.launch({ executablePath: process.env.HEARTQA_CHROMIUM })
  try {
    const page = await browser.newPage()
    await page.route('https://heartqa.local/*', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'text/html',
        body: `<canvas width="${WIDTH}" height="${HEIGHT}"></canvas>`,
      }),
    )
    await page.goto('https://heartqa.local/')
    await page.addScriptTag({ path: join(__dirname, 'rescue.js') })
    const webp = Buffer.from(
      await page.evaluate((sec) => {
        const canvas = document.querySelector('canvas')
        drawRescue(canvas, sec)
        return canvas.toDataURL('image/webp', 0.92).split(',')[1]
      }, DURATION_SECONDS),
      'base64',
    )
    writeFileSync(join(output, 'rescue.webp'), webp)
    if (process.env.FFMPEG) await encodeWithFfmpeg(page)
    else await encodeWithWebCodecs(page)
  } finally {
    await browser.close()
  }
}

render()
