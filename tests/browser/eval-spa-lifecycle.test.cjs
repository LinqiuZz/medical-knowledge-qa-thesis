const assert = require('node:assert/strict')
const { spawn } = require('node:child_process')
const { randomBytes } = require('node:crypto')
const { mkdirSync, mkdtempSync, rmSync, writeFileSync } = require('node:fs')
const { tmpdir } = require('node:os')
const { join, resolve } = require('node:path')
const { createInterface } = require('node:readline')
const { after, before, test } = require('node:test')
const { chromium } = require('playwright')

const checkout = resolve(process.env.HEARTQA_CHECKOUT || join(__dirname, '../..'))
const python = process.env.HEARTQA_PYTHON || 'python'
const testDirectory = mkdtempSync(join(tmpdir(), 'heartqa-eval-spa-lifecycle-'))
const password = randomBytes(18).toString('hex')
const evidenceDir = process.env.HEARTQA_EVIDENCE_DIR
  ? resolve(process.env.HEARTQA_EVIDENCE_DIR)
  : null
if (evidenceDir) mkdirSync(evidenceDir, { recursive: true })

const env = {
  ...process.env,
  ECG_DB: join(testDirectory, 'knowledge.sqlite3'),
  ECG_ATTACHMENT_DIR: join(testDirectory, 'attachments'),
  ECG_SEED_PROFILE: process.env.HEARTQA_TEST_PROFILE || 'textbooks',
  NEO4J_URI: process.env.ECG_TEST_BOLT || '',
  ECG_GRAPH_SCOPE: 'heartqa-eval-spa-lifecycle-' + randomBytes(16).toString('hex'),
  HEARTQA_BROWSER_PASSWORD: password,
}
delete env.TYPESAFE_API_KEY
delete env.LINGSHU_API_KEY
delete env.JEV_API_KEY
delete env.WEMM_API_KEY
if (!env.NEO4J_URI) delete env.NEO4J_PASSWORD

const bootstrap = `
import os
import socket
import uvicorn
from app.auth import set_admin

set_admin("browser-test", os.environ["HEARTQA_BROWSER_PASSWORD"])
listener = socket.socket()
listener.bind(("127.0.0.1", 0))
print(listener.getsockname()[1], flush=True)
config = uvicorn.Config("app.main:app", log_level="warning")
uvicorn.Server(config).run(sockets=[listener])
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

async function track(page) {
  await page.addInitScript(() => {
    const add = window.addEventListener.bind(window)
    const remove = window.removeEventListener.bind(window)
    window.__pop = { added: 0, removed: 0 }
    window.addEventListener = function (type, fn, opt) {
      if (type === 'popstate') window.__pop.added++
      return add(type, fn, opt)
    }
    window.removeEventListener = function (type, fn, opt) {
      if (type === 'popstate') window.__pop.removed++
      return remove(type, fn, opt)
    }
    window.__rejections = []
    add('unhandledrejection', (event) =>
      window.__rejections.push(String(event.reason?.message || event.reason)),
    )
  })
  const log = { pageErrors: [], consoleErrors: [], evalRequests: [], evalFailed: [] }
  page.on('pageerror', (error) => log.pageErrors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') log.consoleErrors.push(message.text())
  })
  page.on('request', (request) => {
    const url = new URL(request.url())
    if (url.origin === host && url.pathname.startsWith('/api/evaluation/'))
      log.evalRequests.push(url.pathname)
  })
  page.on('requestfailed', (request) => {
    const url = new URL(request.url())
    if (url.origin === host && url.pathname.startsWith('/api/evaluation/'))
      log.evalFailed.push(url.pathname)
  })
  return log
}

const popState = (page) => page.evaluate(() => window.__pop)
const rejections = (page) => page.evaluate(() => window.__rejections)

async function waitEval(page) {
  await page.waitForFunction(
    () => {
      const overview = document.querySelector('#overview')
      return overview && !overview.hidden && document.querySelectorAll('#questions button').length > 0
    },
    null,
    { timeout: 15000 },
  )
}

async function waitAsk(page) {
  await page.waitForSelector('#question')
  await page.waitForFunction(() => !document.querySelector('#overview'), null, { timeout: 15000 })
}

async function evalSnapshot(page) {
  return page.evaluate(() => ({
    hash: location.hash,
    dataset: document.querySelector('#dataset').value,
    questions: document.querySelectorAll('#questions button').length,
    meta: document.querySelector('#meta').textContent.trim(),
    study: document.querySelector('#study').textContent.trim(),
    download: document.querySelector('#download').getAttribute('href'),
  }))
}

async function noOverflow(page) {
  assert.equal(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    true,
  )
}

async function screenshot(page, name) {
  if (evidenceDir) await page.screenshot({ path: join(evidenceDir, name), fullPage: true })
}

async function runLifecycle(page, label) {
  const log = await track(page)
  await page.goto(host + '/#eval')
  await waitEval(page)
  assert.equal(log.evalRequests.length, 1, `${label}: initial evaluation request occurs once`)
  let snapshot = await evalSnapshot(page)
  assert.equal(snapshot.hash, '#eval')
  assert.equal(snapshot.dataset, 'bridge')
  assert.equal(snapshot.questions, 48)
  assert.match(snapshot.meta, /^内置评测/)
  assert.match(snapshot.meta, /48 道新题/)
  assert.match(snapshot.study, /同时补查中间关系和终点定义/)
  assert.equal(snapshot.download, '/api/evaluation/bridge')
  assert.deepEqual(await popState(page), { added: 1, removed: 0 }, `${label}: mounted listener`)
  await noOverflow(page)
  await screenshot(page, `${label}-eval-spa-mounted.png`)

  const beforeLeave = log.evalRequests.length
  await page.evaluate(() => {
    location.hash = '#ask'
  })
  await waitAsk(page)
  assert.equal(
    log.evalRequests.length,
    beforeLeave,
    `${label}: leaving #eval does not issue an extra evaluation request`,
  )
  assert.deepEqual(
    await popState(page),
    { added: 1, removed: 1 },
    `${label}: popstate listener removed on unmount`,
  )
  await noOverflow(page)

  const beforeFirstBack = log.evalRequests.length
  await page.goBack()
  await waitEval(page)
  assert.equal(
    log.evalRequests.length - beforeFirstBack,
    1,
    `${label}: back to #eval issues one request, not one per stale listener`,
  )
  assert.deepEqual(
    await popState(page),
    { added: 2, removed: 1 },
    `${label}: remount registers exactly one listener`,
  )
  snapshot = await evalSnapshot(page)
  assert.equal(snapshot.hash, '#eval')
  assert.equal(snapshot.dataset, 'bridge')
  assert.equal(snapshot.questions, 48)
  assert.match(snapshot.study, /同时补查中间关系和终点定义/)
  assert.equal(snapshot.download, '/api/evaluation/bridge')
  await noOverflow(page)

  for (let round = 1; round <= 2; round++) {
    const beforeRoundLeave = log.evalRequests.length
    await page.evaluate(() => {
      location.hash = '#ask'
    })
    await waitAsk(page)
    assert.equal(
      log.evalRequests.length,
      beforeRoundLeave,
      `${label}: leaving #eval in round ${round} does not issue an extra evaluation request`,
    )
    const unmounted = await popState(page)
    assert.equal(
      unmounted.added,
      unmounted.removed,
      `${label}: no leaked listener after round ${round} unmount`,
    )
    const beforeBack = log.evalRequests.length
    await page.goBack()
    await waitEval(page)
    assert.equal(
      log.evalRequests.length - beforeBack,
      1,
      `${label}: one evaluation request after back round ${round}`,
    )
    const remounted = await popState(page)
    assert.equal(remounted.added, remounted.removed + 1)
    snapshot = await evalSnapshot(page)
    assert.equal(snapshot.questions, 48)
    assert.match(snapshot.study, /同时补查中间关系和终点定义/)
    assert.equal(snapshot.download, '/api/evaluation/bridge')
    await noOverflow(page)
  }

  const beforeFinalLeave = log.evalRequests.length
  await page.evaluate(() => {
    location.hash = '#ask'
  })
  await waitAsk(page)
  assert.equal(
    log.evalRequests.length,
    beforeFinalLeave,
    `${label}: final leave from #eval does not issue an extra evaluation request`,
  )
  assert.equal(
    log.evalRequests.length,
    4,
    `${label}: only initial load and three back navigations request evaluation data`,
  )
  assert.deepEqual(
    log.evalFailed,
    [],
    `${label}: no evaluation request is aborted during SPA lifecycle`,
  )
  assert.deepEqual(await popState(page), { added: 4, removed: 4 })
  assert.deepEqual(log.pageErrors, [], `${label}: no page errors across SPA lifecycle`)
  assert.deepEqual(await rejections(page), [], `${label}: no unhandled rejections`)
  return {
    pop: await popState(page),
    evalRequests: log.evalRequests,
    evalFailed: log.evalFailed,
    pageErrors: log.pageErrors,
    consoleErrors: log.consoleErrors,
  }
}

async function runDelayedBridgeUnmount(page, label) {
  const log = await track(page)
  let markStarted
  const started = new Promise((resolveStarted) => (markStarted = resolveStarted))
  let release
  const gate = new Promise((resolveGate) => (release = resolveGate))
  await page.route('**/api/evaluation/bridge', async (route) => {
    markStarted()
    await gate
    try {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ schema: 'delayed-after-unmount' }),
      })
    } catch {
      // The page may have aborted the request while unmounting.
    }
  })
  await page.goto(host + '/#eval')
  await started
  await page.waitForSelector('#dataset')
  await page.evaluate(() => {
    location.hash = '#ask'
  })
  await waitAsk(page)
  release()
  await page.waitForTimeout(900)
  assert.equal(await page.evaluate(() => location.hash), '#ask')
  assert.equal(await page.locator('#overview').count(), 0)
  assert.ok((await page.locator('#question').count()) > 0)
  assert.deepEqual(log.pageErrors, [], `${label}: late bridge response causes no page error`)
  assert.deepEqual(await rejections(page), [], `${label}: late bridge response causes no rejection`)
  await noOverflow(page)
  await page.unrouteAll()
  return { hash: await page.evaluate(() => location.hash), pageErrors: log.pageErrors }
}

test('SPA 生命周期：/#eval 深链切换、后退与两次往返无 popstate 泄漏（桌面 1440×900）', { timeout: 60000 }, async () => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  try {
    const result = await runLifecycle(page, 'desktop')
    if (evidenceDir)
      writeFileSync(
        join(evidenceDir, 'eval-spa-lifecycle-desktop.json'),
        JSON.stringify(result, null, 2),
      )
  } finally {
    await page.close()
  }
})

test('SPA 生命周期：/api/evaluation/bridge 延迟响应跨卸载无 DOM 写入错误（桌面 1440×900）', { timeout: 45000 }, async () => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  try {
    const result = await runDelayedBridgeUnmount(page, 'desktop')
    if (evidenceDir)
      writeFileSync(
        join(evidenceDir, 'eval-spa-delayed-desktop.json'),
        JSON.stringify(result, null, 2),
      )
  } finally {
    await page.close()
  }
})

test('SPA 生命周期：/#eval 深链切换、后退与两次往返无 popstate 泄漏（窄屏 390×844）', { timeout: 60000 }, async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
  try {
    const result = await runLifecycle(page, 'narrow')
    if (evidenceDir)
      writeFileSync(
        join(evidenceDir, 'eval-spa-lifecycle-narrow.json'),
        JSON.stringify(result, null, 2),
      )
  } finally {
    await page.close()
  }
})

test('SPA 生命周期：/api/evaluation/bridge 延迟响应跨卸载无 DOM 写入错误（窄屏 390×844）', { timeout: 45000 }, async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
  try {
    const result = await runDelayedBridgeUnmount(page, 'narrow')
    if (evidenceDir)
      writeFileSync(
        join(evidenceDir, 'eval-spa-delayed-narrow.json'),
        JSON.stringify(result, null, 2),
      )
  } finally {
    await page.close()
  }
})