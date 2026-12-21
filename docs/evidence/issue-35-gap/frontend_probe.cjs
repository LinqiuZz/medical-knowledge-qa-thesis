// Issue #35 frontend gap probe: desktop 1440x900 and narrow 390x844.
// Uses local Chrome, isolated temporary SQLite/attachments, and no real provider keys.
const assert = require('node:assert/strict')
const { spawn } = require('node:child_process')
const { randomBytes } = require('node:crypto')
const { mkdtempSync, mkdirSync, rmSync, writeFileSync } = require('node:fs')
const { tmpdir } = require('node:os')
const { join, resolve } = require('node:path')
const { createInterface } = require('node:readline')
const { chromium } = require('playwright')

const checkout = resolve(process.env.HEARTQA_CHECKOUT || join(__dirname, '../../..'))
const python = process.env.HEARTQA_PYTHON || 'python'
const testDirectory = mkdtempSync(join(tmpdir(), 'heartqa-issue35-'))
const screenshotDir = join(__dirname, 'screenshots')
mkdirSync(screenshotDir, { recursive: true })
const textPath = join(testDirectory, 'synthetic-note.txt')
writeFileSync(textPath, '合成附件 SYNTHETIC-ATTACHMENT-MARKER-7C1D 仅供缺口验证。P波反映心房电活动。')

const env = {
  ...process.env,
  ECG_DB: join(testDirectory, 'knowledge.sqlite3'),
  ECG_ATTACHMENT_DIR: join(testDirectory, 'attachments'),
  ECG_SEED_PROFILE: 'core',
  NEO4J_URI: '',
  HEARTQA_GUEST_PER_MINUTE: '100000',
}
for (const key of [
  'TYPESAFE_API_KEY',
  'LINGSHU_API_KEY',
  'JEV_API_KEY',
  'WEMM_API_KEY',
  'NEO4J_PASSWORD',
  'QWEN_RERANK_API_KEY',
  'LANGFUSE_BASE_URL',
]) {
  delete env[key]
}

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

async function ready(page) {
  await page.waitForFunction(() => {
    const button = document.querySelector('#go')
    return button && !button.disabled
  })
}

function inspect(page) {
  return page.evaluate(() => {
    const visible = (el) => {
      const style = window.getComputedStyle(el)
      const rect = el.getBoundingClientRect()
      return style && style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0
    }
    const keywords = ['授权', '同意', 'consent', '数据范围', '目标服务', '外部处理', '用途', '撤回', 'revoke', '取消', '继续本地', '本地处理', '停止生成']
    const bodyText = document.body.innerText || ''
    const keywordMatches = {}
    for (const keyword of keywords) {
      if (bodyText.toLowerCase().includes(keyword.toLowerCase())) keywordMatches[keyword] = true
    }
    const controlNodes = [...document.querySelectorAll('button, a, label, summary, [role=button], dialog, [role=dialog]')]
      .filter(visible)
      .map((el) => ({
        tag: el.tagName.toLowerCase(),
        text: (el.innerText || el.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 120),
      }))
      .filter((item) => item.text)
    const consentControlPattern = /授权|同意|consent|数据范围|目标服务|外部处理|撤回|revoke|继续本地|本地处理|停止生成|取消/
    const consentControls = controlNodes.filter((item) => consentControlPattern.test(item.text))
    const dialogs = [...document.querySelectorAll('dialog, [role=dialog]')].filter(visible).length
    const hint = document.querySelector('.provider-hint')
    const mode = document.querySelector('#mode')
    const options = mode ? [...mode.options].map((option) => option.textContent.trim()) : []
    return {
      keywordMatches,
      consentControls,
      dialogs,
      providerHint: hint && visible(hint) ? hint.innerText.trim() : null,
      modeOptions: options,
      selectedMode: mode ? mode.value : null,
      overflowX: document.documentElement.scrollWidth > window.innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      visibleButtonLabels: controlNodes
        .filter((item) => item.tag === 'button' || item.tag === 'a')
        .map((item) => item.text)
        .slice(0, 80),
    }
  })
}

async function runViewport(name, width, height) {
  const page = await browser.newPage({ viewport: { width, height } })
  const errors = []
  const requests = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('request', (request) => {
    if (request.method() !== 'GET' && request.url().includes('/api/')) {
      requests.push({ method: request.method(), url: request.url().replace(host, '') })
    }
  })
  await page.goto(host + '/#ask')
  await page.waitForSelector('#qa')
  await ready(page)
  await page.waitForTimeout(1000)

  const before = await inspect(page)
  const beforeShot = join(screenshotDir, `ask-${name}-before-upload.png`)
  await page.screenshot({ path: beforeShot, fullPage: false })

  const uploadRequestPromise = page.waitForRequest(
    (request) =>
      request.method() === 'POST' && request.url().includes('/api/attachments'),
  )
  const uploadResponsePromise = page.waitForResponse(
    (response) =>
      response.request().method() === 'POST' && response.url().includes('/api/attachments'),
  )
  await page.locator('#attachment-input').setInputFiles(textPath)
  const uploadRequest = await uploadRequestPromise
  const uploadResponse = await uploadResponsePromise
  await page.locator('.attachment-copy b').filter({ hasText: 'synthetic-note.txt' }).waitFor()
  await page.waitForTimeout(300)

  const after = await inspect(page)
  const afterShot = join(screenshotDir, `ask-${name}-after-upload.png`)
  await page.screenshot({ path: afterShot, fullPage: false })

  const result = {
    viewport: { name, width, height },
    beforeUpload: before,
    afterUpload: after,
    upload: {
      requestUrl: uploadRequest.url().replace(host, ''),
      httpStatus: uploadResponse.status(),
      hasSemanticFalseQuery: uploadRequest.url().includes('semantic=false'),
      noConsentPromptAppeared: after.consentControls.length === 0 && after.dialogs === 0,
    },
    requestLog: requests,
    dialogsVisible: after.dialogs,
    pageErrors: errors,
    screenshots: [beforeShot, afterShot].map((p) => p.replace(checkout, '').replace(/\\/g, '/')),
  }
  await page.close()
  return result
}

async function main() {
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
  const results = {
    meta: {
      description: 'Issue #35 frontend probe on local main snapshot; PR #55 not re-verified.',
      hostBoundToLoopback: true,
      realProvidersUsed: false,
      chrome: process.env.HEARTQA_CHROMIUM || 'playwright bundled',
      time: new Date().toISOString(),
    },
    viewports: [],
    summary: {},
  }
  for (const [name, width, height] of [
    ['desktop-1440x900', 1440, 900],
    ['narrow-390x844', 390, 844],
  ]) {
    results.viewports.push(await runViewport(name, width, height))
  }
  const all = results.viewports
  results.summary = {
    anyConsentOrScopeControls:
      all.some((v) => v.beforeUpload.consentControls.length > 0) ||
      all.some((v) => v.afterUpload.consentControls.length > 0),
    consentControlsDesktop: all[0].afterUpload.consentControls,
    consentControlsNarrow: all[1].afterUpload.consentControls,
    dialogsVisible: all.map((v) => v.dialogsVisible),
    staticProviderHintDesktop: all[0].beforeUpload.providerHint,
    staticProviderHintNarrow: all[1].beforeUpload.providerHint,
    uploadRequestUrls: all.map((v) => v.upload.requestUrl),
    uploadsWithoutSemanticFalse: all.map((v) => !v.upload.hasSemanticFalseQuery),
    noConsentPromptAfterUpload: all.map((v) => v.upload.noConsentPromptAppeared),
    overflowX: all.map((v) => v.afterUpload.overflowX),
    pageErrors: all.flatMap((v) => v.pageErrors),
  }
  writeFileSync(
    join(__dirname, 'frontend_results.json'),
    JSON.stringify(results, null, 2),
    'utf8',
  )
  console.log(JSON.stringify(results.summary, null, 2))
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(async () => {
    try {
      await browser?.close()
    } finally {
      server?.kill()
      if (exit) await exit
      rmSync(testDirectory, { recursive: true, force: true })
    }
  })