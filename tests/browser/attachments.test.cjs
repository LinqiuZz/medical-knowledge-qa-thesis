const assert = require('node:assert/strict')
const { spawn } = require('node:child_process')
const { randomBytes } = require('node:crypto')
const { mkdtempSync, rmSync, writeFileSync } = require('node:fs')
const { tmpdir } = require('node:os')
const { join, resolve } = require('node:path')
const { createInterface } = require('node:readline')
const { after, before, test } = require('node:test')
const { chromium } = require('playwright')

const checkout = resolve(process.env.HEARTQA_CHECKOUT || join(__dirname, '../..'))
const python = process.env.HEARTQA_PYTHON || 'python'
const testDirectory = mkdtempSync(join(tmpdir(), 'heartqa-attachments-'))
const textPath = join(testDirectory, 'ZLZQ 记录.txt')
const warningTextPath = join(testDirectory, '空白记录.txt')
const imagePath = join(testDirectory, '心电截图.png')
const badPngPath = join(testDirectory, '损坏图片.png')
const screenshotDir = process.env.HEARTQA_SCREENSHOT_DIR || ''
const env = {
  ...process.env,
  ECG_DB: join(testDirectory, 'knowledge.sqlite3'),
  ECG_ATTACHMENT_DIR: join(testDirectory, 'attachments'),
  ECG_SEED_PROFILE: process.env.HEARTQA_TEST_PROFILE || 'full',
  NEO4J_URI: process.env.ECG_TEST_BOLT || '',
  ECG_GRAPH_SCOPE: 'heartqa-attachments-' + randomBytes(16).toString('hex'),
}
delete env.TYPESAFE_API_KEY
delete env.LINGSHU_API_KEY
delete env.JEV_API_KEY
delete env.WEMM_API_KEY
delete env.NEO4J_PASSWORD

writeFileSync(textPath, 'ZLZQ 实验记录：甲组在室温下完成测量。')
writeFileSync(warningTextPath, '   \n')
writeFileSync(
  imagePath,
  Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk' +
      '+A8AAQUBAScY42YAAAAASUVORK5CYII=',
    'base64',
  ),
)
writeFileSync(badPngPath, Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(16)]))

const bootstrap = `
import asyncio
import socket
import uvicorn
from app.main import app

async def main():
    listener = socket.socket()
    listener.bind(("127.0.0.1", 0))
    print(listener.getsockname()[1], flush=True)
    config = uvicorn.Config(app, log_level="warning")
    server = uvicorn.Server(config)
    await server.serve(sockets=[listener])

asyncio.run(main())
`

let host
let browser
let server
let exit

before(async () => {
  server = spawn(python, ['-u', '-c', bootstrap], { cwd: checkout, env })
  server.stderr.pipe(process.stderr)
  const stdout = createInterface({ input: server.stdout })
  exit = new Promise((done) => server.once('close', done))
  host = await new Promise((resolveStart, rejectStart) => {
    server.once('error', rejectStart)
    server.once('exit', (code) => rejectStart(Error(`Boot exited with ${code}`)))
    stdout.once('line', (line) => {
      assert.match(line, /^\d+$/)
      resolveStart('http://127.0.0.1:' + line)
    })
  })
  for (let attempt = 0; attempt < 400; attempt++) {
    if (await fetch(host + '/health').then((response) => response.ok, () => false)) break
    await new Promise((done) => setTimeout(done, 50))
  }
  browser = await chromium.launch({
    executablePath: process.env.HEARTQA_CHROMIUM || undefined,
  })
})

after(async () => {
  try {
    await browser?.close()
  } finally {
    server?.kill()
    await exit
    rmSync(testDirectory, { recursive: true, force: true })
  }
})

async function ready(page) {
  await page.waitForFunction(() => {
    const button = document.querySelector('#go')
    return button && !button.disabled
  })
}

async function waitForAttachmentReady(page, name) {
  const card = page.locator('.attachment').filter({
    has: page.locator('.attachment-copy b', { hasText: name }),
  })
  await card.waitFor()
  await card.locator('.spin').waitFor({ state: 'detached' })
  await card.locator('.attachment-remove:not([disabled])').waitFor()
  return card
}

test('上传文本和图片后显示附件参考，提交后清空待发送附件', async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 960 } })
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto(host + '/#ask')
  await page.waitForSelector('#qa')
  await ready(page)

  const uploaded = page.waitForResponse(
    (response) =>
      response.url().endsWith('/api/attachments') &&
      response.request().method() === 'POST',
  )
  await page.locator('#attachment-input').setInputFiles(textPath)
  assert.equal((await uploaded).status(), 200)
  const textCard = await waitForAttachmentReady(page, 'ZLZQ 记录.txt')
  assert.match(await textCard.locator('.attachment-meta').innerText(), /到期/)

  const warningUploaded = page.waitForResponse(
    (response) =>
      response.url().endsWith('/api/attachments') &&
      response.request().method() === 'POST',
  )
  await page.locator('#attachment-input').setInputFiles(warningTextPath)
  const warningResp = await warningUploaded
  assert.equal(warningResp.status(), 200)
  const warningCard = await waitForAttachmentReady(page, '空白记录.txt')
  const warningMeta = warningCard.locator('.attachment-meta')
  assert.match(await warningMeta.innerText(), /到期/)
  assert.equal(
    await warningMeta.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
    true,
  )
  assert.match(await warningCard.locator('.attachment-warning').innerText(), /未提取到可检索文字/)
  await warningCard.locator('.attachment-remove').click()
  await warningCard.waitFor({ state: 'detached' })

  await page.locator('.attachment-limits-bar summary').waitFor()
  assert.match(await page.locator('.attachment-limits-bar summary').innerText(), /附件限制/)
  await page.locator('.attachment-limits-bar summary').click()
  if (screenshotDir) {
    await page.screenshot({ path: join(screenshotDir, 'desktop-1280-attachment-limits.png'), fullPage: false })
  }
  await page.locator('.attachment-limits-bar summary').click()

  const badUpload = page.waitForResponse(
    (response) =>
      response.url().endsWith('/api/attachments') &&
      response.request().method() === 'POST',
  )
  await page.locator('#attachment-input').setInputFiles(badPngPath)
  assert.equal((await badUpload).status(), 415)
  await page.locator('.attachment-error').waitFor()
  assert.match(await page.locator('.attachment-error').innerText(), /损坏|无法解析/)

  await page.fill('#question', 'ZLZQ 实验记录是什么？')
  const failed = page.waitForResponse((response) =>
    response.url().endsWith('/api/qa') && response.status() === 503,
  )
  await page.route('**/api/qa', (route) =>
    route.fulfill({ status: 503, json: { detail: 'temporary failure' } }), { times: 1 })
  await page.click('#go')
  const retained = (await failed).request().postDataJSON().attachments
  assert.equal(retained.length, 1)
  await ready(page)
  assert.equal(await textCard.isVisible(), true)
  assert.equal(await page.inputValue('#question'), 'ZLZQ 实验记录是什么？')

  const qa = page.waitForResponse(
    (response) =>
      response.url().endsWith('/api/qa') && response.request().method() === 'POST',
  )
  await page.click('#go')
  assert.equal((await qa).status(), 200)
  assert.deepEqual((await qa).request().postDataJSON().attachments, retained)
  await page.locator('.attachment-panel').waitFor()
  assert.match(await page.locator('.attachment-panel').innerText(), /ZLZQ/)
  assert.equal(await page.locator('.attachments .attachment').count(), 0)
  assert.equal(await page.locator('.asked-attachments a').count(), 1)
  await ready(page)

  const imageUploaded = page.waitForResponse(
    (response) =>
      response.url().endsWith('/api/attachments') &&
      response.request().method() === 'POST',
  )
  await page.locator('#attachment-input').setInputFiles(imagePath)
  assert.equal((await imageUploaded).status(), 200)
  await waitForAttachmentReady(page, '心电截图.png')

  await page.fill('#question', '这张截图是什么？')
  const imageQa = page.waitForResponse(
    (response) =>
      response.url().endsWith('/api/qa') && response.request().method() === 'POST',
  )
  await page.click('#go')
  assert.equal((await imageQa).status(), 200)
  await page.locator('.attachment-image img').waitFor()
  assert.equal(
    await page
      .locator('.attachment-image img')
      .evaluate((image) => image.complete && image.naturalWidth > 0),
    true,
  )
  assert.equal(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    true,
  )
  assert.deepEqual(errors, [])
  await page.close()
})

test('390px 窄屏展示附件限制、到期时间且无横向溢出', async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto(host + '/#ask')
  await page.waitForSelector('#qa')
  await ready(page)

  await page.locator('.attachment-limits-bar summary').waitFor()
  await page.locator('.attachment-limits-bar summary').click()

  const uploaded = page.waitForResponse(
    (response) =>
      response.url().endsWith('/api/attachments') &&
      response.request().method() === 'POST',
  )
  await page.locator('#attachment-input').setInputFiles(textPath)
  assert.equal((await uploaded).status(), 200)
  const mobileCard = await waitForAttachmentReady(page, 'ZLZQ 记录.txt')
  assert.match(await mobileCard.locator('.attachment-meta').innerText(), /到期/)

  if (screenshotDir) {
    await page.screenshot({ path: join(screenshotDir, 'mobile-390-attachment-limits.png'), fullPage: false })
  }
  assert.equal(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    true,
  )
  assert.deepEqual(errors, [])
  await page.close()
})

test('桌面与 390px 窄屏均可查看附件授权范围、取消授权并继续本地处理', async () => {
  const screenshotDir = process.env.HEARTQA_SCREENSHOT_DIR || ''
  for (const [label, viewport] of [
    ['desktop', { width: 1280, height: 960 }],
    ['mobile-390', { width: 390, height: 844 }],
  ]) {
    const page = await browser.newPage({ viewport })
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.goto(host + '/#ask')
    await page.waitForSelector('#qa')
    await ready(page)

    const uploaded = page.waitForResponse(
      (response) =>
        response.url().endsWith('/api/attachments') &&
        response.request().method() === 'POST',
    )
    await page.locator('#attachment-input').setInputFiles(textPath)
    assert.equal((await uploaded).status(), 200)
    await page.locator('.attachment-consent').waitFor()
    assert.match(await page.locator('.consent-pill').innerText(), /本地附件处理/)

    await page.click('#attachment-scope-toggle')
    await page.locator('#attachment-consent-scope').waitFor()
    const scopeText = await page.locator('#attachment-consent-scope').innerText()
    assert.match(scopeText, /附件向量化/)
    assert.match(scopeText, /附件多模态教学解读/)
    assert.match(scopeText, /目标服务/)
    assert.match(scopeText, /数据范围/)
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      true,
    )
    if (screenshotDir) {
      if (label === 'mobile-390') {
        await page.evaluate(() => {
          const panel = document.querySelector('.attachment-consent')
          if (panel) {
            window.scrollTo(0, window.scrollY + panel.getBoundingClientRect().top - 90)
          }
        })
      }
      await page.screenshot({
        path: join(screenshotDir, `fix35-consent-${label}.png`),
        fullPage: false,
      })
    }

    const revoked = page.waitForResponse(
      (response) =>
        response.url().endsWith('/revoke') && response.request().method() === 'POST',
    )
    await page.click('#attachment-cancel-consent')
    assert.equal((await revoked).status(), 200)
    assert.match(await page.locator('.consent-pill').innerText(), /已取消\/撤销/)

    await page.click('#attachment-keep-local')
    assert.match(await page.locator('.consent-pill').innerText(), /本地附件处理/)

    await page.fill('#question', 'ZLZQ 实验记录是什么？')
    const qa = page.waitForResponse(
      (response) =>
        response.url().endsWith('/api/qa') && response.request().method() === 'POST',
    )
    await page.click('#go')
    const qaRes = await qa
    assert.equal(qaRes.status(), 200)
    const body = await qaRes.json()
    assert.equal(body.trace.attachments.ranking, 'local-text')
    assert.equal(body.trace.attachments.consent.status, 'local')
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      true,
    )
    assert.deepEqual(errors, [])
    await page.close()
  }
})
