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
const testDirectory = mkdtempSync(join(tmpdir(), 'heartqa-wiki-fallback-'))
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
  ECG_GRAPH_SCOPE: 'heartqa-wiki-fallback-' + randomBytes(16).toString('hex'),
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

const isWikiIndex = (url) => url.origin === host && url.pathname === '/api/wiki'

function record(page) {
  const requests = []
  const responses = []
  const errors = []
  page.on('request', (request) => {
    const url = new URL(request.url())
    if (url.origin === host)
      requests.push({ method: request.method(), path: url.pathname + url.search })
  })
  page.on('response', (response) => {
    const url = new URL(response.url())
    if (url.origin === host)
      responses.push({ path: url.pathname + url.search, status: response.status() })
  })
  page.on('pageerror', (error) => errors.push(error.message))
  return { requests, responses, errors }
}

async function screenshot(page, name) {
  if (evidenceDir) await page.screenshot({ path: join(evidenceDir, name), fullPage: true })
}

function blockWiki(page, detail = '百科服务暂时不可用') {
  const handler = (route) =>
    route.fulfill({ status: 503, json: { detail } })
  return page.route(isWikiIndex, handler)
}

async function noOverflow(page) {
  assert.equal(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    true,
  )
}

test('百科 503 时教材与独立评测仍可用，依赖百科页面提示并可重试（桌面 1440×900）', { timeout: 45000 }, async () => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  const log = record(page)
  try {
    await blockWiki(page)

    await page.goto(host + '/ui/books.html')
    await page.locator('#catalog .bookcard').first().waitFor()
    assert.equal(await page.locator('#catalog-error').count(), 0)
    assert.equal(
      log.requests.some((item) => item.path.startsWith('/api/wiki')),
      false,
    )

    await Promise.all([
      page.waitForURL(/\/ui\/books\.html\?.*q=/),
      page.getByRole('button', { name: '心电图', exact: true }).click(),
    ])
    await page.locator('#blocks article').first().waitFor()
    assert.ok(await page.locator('#total').innerText())
    await page.locator('#next').waitFor()
    assert.equal(await page.locator('#next').isDisabled(), false)
    await screenshot(page, 'desktop-books-wiki503.png')

    await Promise.all([page.waitForURL(/offset=8/), page.click('#next')])
    await page.locator('#blocks article').first().waitFor()
    await page.locator('#next').waitFor()
    await screenshot(page, 'desktop-books-page8.png')

    await Promise.all([page.waitForURL(/offset=16/), page.click('#next')])
    await page.locator('#blocks article').first().waitFor()
    await page.locator('#next').waitFor()
    assert.ok((await page.locator('#blocks article').count()) > 0)

    const booksRequests = log.requests.slice()
    const booksResponses = log.responses.slice()
    assert.equal(
      booksRequests.some((item) => item.path.startsWith('/api/wiki')),
      false,
      JSON.stringify(booksRequests),
    )
    assert.equal(
      booksResponses.some((item) => item.path === '/health' && item.status === 200),
      true,
    )

    const evalStart = log.requests.length
    await page.goto(host + '/ui/eval.html?set=bridge')
    await page.locator('#scores tr').first().waitFor()
    assert.equal(await page.locator('#questions button').count(), 48)
    assert.match(await page.locator('#meta').innerText(), /48 道新题/)
    assert.equal(await page.locator('#download').getAttribute('href'), '/api/evaluation/bridge')
    assert.equal(await page.locator('#download').getAttribute('download'), 'bridge.json')
    assert.equal(await page.locator('#catalog-error').count(), 0)
    const evalRequests = log.requests.slice(evalStart)
    assert.equal(
      evalRequests.some((item) => item.path.startsWith('/api/wiki')),
      false,
      JSON.stringify(evalRequests),
    )
    await noOverflow(page)
    await screenshot(page, 'desktop-eval-wiki503.png')

    if (evidenceDir) {
      writeFileSync(
        join(evidenceDir, 'requests-wiki503.json'),
        JSON.stringify(
          {
            books: { requests: booksRequests, responses: booksResponses },
            eval: {
              requests: evalRequests,
              responses: log.responses.slice(booksResponses.length),
            },
          },
          null,
          2,
        ),
      )
    }

    await page.goto(host + '/#ask')
    await page.locator('#catalog-error').waitFor()
    assert.match(await page.locator('#catalog-error').innerText(), /术语百科目录加载失败/)
    assert.match(await page.locator('#catalog-error').innerText(), /百科服务暂时不可用/)
    await page.locator('#retry-catalog').waitFor()
    await page.locator('#question').waitFor()
    assert.equal(await page.getByRole('button', { name: '重新连接', exact: true }).count(), 0)
    await noOverflow(page)
    await screenshot(page, 'desktop-ask-wiki503.png')

    await page.goto(host + '/#wiki')
    await page.locator('#catalog-error').waitFor()
    await page.getByRole('heading', { name: '术语百科', exact: true }).waitFor()
    assert.equal(await page.locator('#catalog-error').isVisible(), true)
    await noOverflow(page)
    await screenshot(page, 'desktop-wiki-wiki503.png')

    await page.unrouteAll()
    const retried = page.waitForResponse((response) => {
      const url = new URL(response.url())
      return isWikiIndex(url)
    })
    await page.click('#retry-catalog')
    assert.equal((await retried).status(), 200)
    await page.locator('#terms [data-wiki]').first().waitFor()
    assert.equal(await page.locator('#catalog-error').count(), 0)
    await noOverflow(page)
    await screenshot(page, 'desktop-wiki-recovered.png')
    assert.deepEqual(log.errors, [])
  } finally {
    await page.close()
  }
})

test('窄屏 390×844 下教材、评测与百科提示均正常且无横向溢出', { timeout: 45000 }, async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
  const log = record(page)
  try {
    await blockWiki(page)
    await page.goto(host + '/ui/books.html?q=' + encodeURIComponent('心电图'))
    await page.locator('#blocks article').first().waitFor()
    await page.locator('#next').waitFor()
    await noOverflow(page)
    await screenshot(page, 'narrow-books-wiki503.png')

    await Promise.all([page.waitForURL(/offset=8/), page.click('#next')])
    await page.locator('#blocks article').first().waitFor()
    await page.locator('#next').waitFor()
    await noOverflow(page)

    const beforeEval = log.requests.length
    await page.goto(host + '/ui/eval.html?set=bridge')
    await page.locator('#scores tr').first().waitFor()
    assert.equal(await page.locator('#questions button').count(), 48)
    await noOverflow(page)
    assert.equal(
      log.requests
        .slice(beforeEval)
        .some((item) => item.path.startsWith('/api/wiki')),
      false,
    )
    await screenshot(page, 'narrow-eval-wiki503.png')

    await page.goto(host + '/#wiki')
    await page.locator('#catalog-error').waitFor()
    await page.locator('#retry-catalog').waitFor()
    await noOverflow(page)
    await screenshot(page, 'narrow-wiki-wiki503.png')
    assert.deepEqual(log.errors, [])
  } finally {
    await page.close()
  }
})

test('教材与评测自身失败时显示准确错误并清除旧结果，过期响应不覆盖当前题集', { timeout: 45000 }, async () => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  const log = record(page)
  try {
    const failShelf = (route) =>
      route.fulfill({ status: 503, json: { detail: '教材服务暂时不可用' } })
    await page.route(host + '/api/textbooks', failShelf)
    await page.goto(host + '/ui/books.html?q=' + encodeURIComponent('心电图'))
    await page.locator('#books-error').waitFor()
    assert.match(await page.locator('#books-error').innerText(), /教材服务暂时不可用/)
    assert.equal(await page.locator('#blocks').count(), 0)
    assert.equal(await page.locator('#total').count(), 0)
    assert.match(page.url(), /q=/)
    await screenshot(page, 'desktop-books-shelf-error.png')
    await page.unrouteAll()
    await Promise.all([
      page.waitForResponse(
        (response) =>
          new URL(response.url()).pathname === '/api/textbooks/search' && response.status() === 200,
      ),
      page.click('#retry-books'),
    ])
    await page.locator('#blocks article').first().waitFor()
    assert.ok((await page.locator('#blocks article').count()) > 0)
    assert.match(page.url(), /q=/)

    const failSearch = (route) =>
      route.fulfill({ status: 503, json: { detail: '教材检索暂时不可用' } })
    await page.route((url) => url.origin === host && url.pathname === '/api/textbooks/search', failSearch)
    await page.goto(host + '/ui/books.html?q=' + encodeURIComponent('心电图'))
    await page.locator('#books-error').waitFor()
    assert.match(await page.locator('#books-error').innerText(), /教材检索暂时不可用/)
    assert.equal(await page.locator('#total').count(), 0)
    assert.equal(await page.locator('#blocks').count(), 0)
    await page.unrouteAll()

    await page.goto(host + '/ui/eval.html?set=bridge')
    await page.locator('#scores tr').first().waitFor()
    assert.equal(await page.locator('#questions button').count(), 48)
    const failReport = (route) =>
      route.fulfill({ status: 503, json: { detail: '评测报告暂不可用' } })
    await page.route(host + '/api/evaluation/bridge-terminal', failReport)
    await page.selectOption('#dataset', 'bridge-terminal')
    await page.locator('#meta').filter({ hasText: '无法读取内置评测报告' }).waitFor()
    assert.match(await page.locator('#meta').innerText(), /评测报告暂不可用/)
    assert.equal(await page.locator('#overview').isVisible(), false)
    assert.equal(await page.locator('#inspect').isVisible(), false)
    assert.equal(await page.locator('#questions button').count(), 0)
    assert.equal((await page.locator('#study').innerText()).trim(), '')
    await screenshot(page, 'desktop-eval-report-error.png')
    await page.unrouteAll()
    await page.selectOption('#dataset', 'bridge')
    await page.locator('#study').filter({ hasText: '同时补查中间关系' }).waitFor()
    assert.equal(await page.locator('#questions button').count(), 48)

    let release
    let seen
    const gate = new Promise((done) => (release = done))
    const arrived = new Promise((done) => (seen = done))
    const slowMixed = async (route) => {
      seen()
      await gate
      await route.continue()
    }
    await page.route(host + '/api/evaluation/mixed', slowMixed)
    await page.selectOption('#dataset', 'mixed')
    await arrived
    await page.selectOption('#dataset', 'hpo')
    await page.locator('#study').filter({ hasText: '独立首测' }).waitFor()
    assert.equal(await page.locator('#questions button').count(), 60)
    assert.match(await page.locator('#meta').innerText(), /60 道新题/)
    release()
    await page.waitForTimeout(600)
    assert.equal(await page.locator('#questions button').count(), 60)
    assert.match(await page.locator('#meta').innerText(), /60 道新题/)
    assert.equal(
      await page.locator('#download').getAttribute('href'),
      '/api/evaluation/hpo',
    )
    await page.unrouteAll()
    assert.deepEqual(log.errors, [])
  } finally {
    await page.close()
  }
})

test('登录失效时按既有语义跳转登录页', { timeout: 45000 }, async () => {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 900 },
    reducedMotion: 'reduce',
  })
  try {
    await page.goto(host + '/#login')
    await page.locator('#user').fill('browser-test')
    await page.locator('#pwd').fill(password)
    await page.click('#login button[type=submit]')
    await page.locator('#find-source').waitFor()
    let meCalls = 0
    await page.route(host + '/api/auth/me', (route) => {
      meCalls++
      if (meCalls === 1) return route.continue()
      return route.fulfill({ status: 401, json: { detail: '登录已失效，请重新登录' } })
    })
    await page.route(host + '/api/textbooks', (route) =>
      route.fulfill({ status: 401, json: { detail: '登录已失效，请重新登录' } }),
    )
    await page.goto(host + '/ui/books.html')
    await page.waitForURL(host + '/#login')
    await page.locator('#login').waitFor()
    assert.equal(await page.locator('#blocks').count(), 0)
  } finally {
    await page.close()
  }
})