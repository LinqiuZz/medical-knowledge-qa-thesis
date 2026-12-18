// Run with Playwright and FFmpeg (libvpx-vp9) available.
const { chromium } = require('playwright')
const { join } = require('node:path')
const { writeFileSync } = require('node:fs')
const { spawn } = require('node:child_process')
const { once } = require('node:events')
const output = join(__dirname, '../../app/web')
async function render() {
  const browser = await chromium.launch({ executablePath: process.env.HEARTQA_CHROMIUM })
  try {
    const page = await browser.newPage()
    await page.setContent('<canvas width="1600" height="1000"></canvas>')
    await page.addScriptTag({ path: join(__dirname, 'rescue.js') })
    const frame = async (t, type = 'image/png') =>
      Buffer.from(
        await page.evaluate(
          ([t, type]) => {
            const canvas = document.querySelector('canvas')
            drawRescue(canvas, t)
            return canvas.toDataURL(type, 0.96).split(',')[1]
          },
          [t, type],
        ),
        'base64',
      )
    writeFileSync(join(output, 'rescue.webp'), await frame(7, 'image/webp'))
    const fps = 30
    const ff = spawn(
      process.env.FFMPEG || 'ffmpeg',
      [
        '-v',
        'error',
        '-y',
        '-f',
        'image2pipe',
        '-framerate',
        String(fps),
        '-i',
        'pipe:0',
        '-an',
        '-pix_fmt',
        'yuv420p',
        '-c:v',
        'libvpx-vp9',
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
        '24',
        join(output, 'rescue.webm'),
      ],
      { stdio: ['pipe', 'inherit', 'inherit'] },
    )
    const done = once(ff, 'close')
    for (let n = 0; n < 7 * fps; n++) {
      if (!ff.stdin.write(await frame(n / fps))) await once(ff.stdin, 'drain')
    }
    ff.stdin.end()
    if ((await done)[0] !== 0) throw Error('Video encoding failed')
  } finally {
    await browser.close()
  }
}
render()
