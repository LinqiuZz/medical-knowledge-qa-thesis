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
const testDirectory = mkdtempSync(join(tmpdir(), 'heartqa-wiki-navigation-'))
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
  ECG_GRAPH_SCOPE: 'heartqa-wiki-navigation-' + randomBytes(16).toString('hex'),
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
  const consoleErrors = []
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
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text())
  })
  page.on('pageerror', (error) => errors.push(error.message))
  return { requests, responses, consoleErrors, errors }
}

async function screenshot(page, name) {
  if (evidenceDir) await page.screenshot({ path: join(evidenceDir, name), fullPage: true })
}

function blockWiki(page) {
  return page.route(isWikiIndex, (route) =>
    route.fulfill({ status: 503, json: { detail: '百科服务暂时不可用' } }),
  )
}

async function noOverflow(page) {
  assert.equal(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    true,
  )
}

const wikiRequestsSince = (log, start) =>
  log.requests.slice(start).filter((item) => item.path.startsWith('/api/wiki'))

async function booksState(page) {
  return {
    params: Object.fromEntries(new URL(page.url()).searchParams),
    total: (await page.locator('#total').innerText()).trim(),
    pager: (await page.locator('.pager').innerText()).replace(/\s+/g, ' ').trim(),
    articles: (await page.locator('#blocks article').allInnerTexts()).map((text) =>
      text.replace(/\s+/g, ' ').trim(),
    ),
    prevDisabled: await page.locator('#prev').isDisabled(),
    nextDisabled: await page.locator('#next').isDisabled(),
  }
}

async function waitBooks(page) {
  await page.locator('#blocks article').first().waitFor()
  await page.locator('#total').waitFor()
  await page.locator('#next').waitFor()
}

async function evalState(page) {
  return {
    params: Object.fromEntries(new URL(page.url()).searchParams),
    questions: await page.locator('#questions button').count(),
    meta: (await page.locator('#meta').innerText()).trim(),
    study: (await page.locator('#study').innerText()).trim(),
    first: (await page.locator('#questions button').first().innerText()).replace(/\s+/g, ' ').trim(),
    download: await page.locator('#download').getAttribute('href'),
  }
}

async function waitEval(page) {
  await page.locator('#scores tr').first().waitFor()
  await page.locator('#questions button').first().waitFor()
}

async function assertNoWiki(log, start, label) {
  assert.deepEqual(wikiRequestsSince(log, start), [], label)
  assert.equal(
    log.responses.slice(start).some((item) => item.path === '/health' && item.status === 200),
    true,
  )
}

test('历史导航：#79 教材、评测与百科重试在 /api/wiki 503 下保持 URL 与内容一致（桌面 1440×900）', { timeout: 60000 }, async () => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  const log = record(page)
  try {
    await blockWiki(page)
    const booksStart = log.requests.length
    await page.goto(host + '/ui/books.html')
    await page.locator('#catalog .bookcard').first().waitFor()
    assert.equal(await page.locator('#catalog-error').count(), 0)
    await Promise.all([
      page.waitForURL(/\/ui\/books\.html\?.*q=/),
      page.getByRole('button', { name: '心电图', exact: true }).click(),
    ])
    await waitBooks(page)
    const s0 = await booksState(page)
    assert.equal(s0.params.q, '心电图')
    assert.equal(s0.params.offset, undefined)

    await Promise.all([page.waitForURL(/offset=8/), page.click('#next')])
    await waitBooks(page)
    const s8 = await booksState(page)
    assert.equal(s8.params.q, '心电图')
    assert.equal(s8.params.offset, '8')
    assert.match(s8.pager, / 2 \//)
    assert.notDeepEqual(s8.articles, s0.articles)

    await page.reload()
    await waitBooks(page)
    const s8Reload = await booksState(page)
    assert.deepEqual(s8Reload, s8, 'reload 后 offset=8 的 URL 与内容一致')

    await page.goBack()
    await page.waitForURL(
      (url) => url.pathname === '/ui/books.html' && !url.searchParams.has('offset'),
    )
    await waitBooks(page)
    const s0Back = await booksState(page)
    assert.deepEqual(s0Back, s0, 'goBack 回到起始检索状态')

    await page.goForward()
    await page.waitForURL(/offset=8/)
    await waitBooks(page)
    const s8Forward = await booksState(page)
    assert.deepEqual(s8Forward, s8, 'goForward 回到 offset=8 状态')

    await Promise.all([page.waitForURL(/offset=16/), page.click('#next')])
    await waitBooks(page)
    const s16 = await booksState(page)
    assert.equal(s16.params.q, '心电图')
    assert.equal(s16.params.offset, '16')
    assert.match(s16.pager, / 3 \//)
    assert.notDeepEqual(s16.articles, s8.articles)
    await screenshot(page, 'desktop-books-navigation-offset16.png')

    await page.reload()
    await waitBooks(page)
    const s16Reload = await booksState(page)
    assert.deepEqual(s16Reload, s16, 'reload 后 offset=16 的 URL 与内容一致')

    await page.goBack()
    await page.waitForURL(/offset=8/)
    await waitBooks(page)
    const s8Back2 = await booksState(page)
    assert.deepEqual(s8Back2, s8, 'offset=16 回退到 offset=8')

    await page.goForward()
    await page.waitForURL(/offset=16/)
    await waitBooks(page)
    const s16Forward = await booksState(page)
    assert.deepEqual(s16Forward, s16, 'offset=16 前进恢复状态')

    assert.equal(await page.locator('#books-error').count(), 0)
    await noOverflow(page)
    await assertNoWiki(log, booksStart, 'books 历史导航全程无 /api/wiki')

    const evalStart = log.requests.length
    await page.goto(host + '/ui/eval.html?set=bridge')
    await waitEval(page)
    const bridge = await evalState(page)
    assert.equal(bridge.params.set, 'bridge')
    assert.equal(bridge.questions, 48)
    assert.match(bridge.meta, /48 道新题/)
    assert.match(bridge.study, /同时补查中间关系和终点定义/)
    assert.equal(bridge.download, '/api/evaluation/bridge')
    assert.equal(await page.locator('#catalog-error').count(), 0)

    await page.selectOption('#dataset', 'mixed')
    await page.waitForURL((url) => url.searchParams.get('set') === 'mixed')
    await page.locator('#study').filter({ hasText: '跨来源首测' }).waitFor()
    await page.locator('#questions button').first().waitFor()
    const mixed = await evalState(page)
    assert.equal(mixed.questions, 48)
    assert.match(mixed.meta, /48 道新题/)
    assert.match(mixed.study, /跨来源首测/)
    assert.equal(mixed.download, '/api/evaluation/mixed')
    assert.notEqual(mixed.first, bridge.first)
    assert.equal(mixed.study.includes('同时补查中间关系和终点定义'), false)
    await screenshot(page, 'desktop-eval-navigation-mixed.png')

    await page.reload()
    await waitEval(page)
    await page.locator('#study').filter({ hasText: '跨来源首测' }).waitFor()
    const mixedReload = await evalState(page)
    assert.equal(mixedReload.params.set, 'mixed')
    assert.deepEqual(mixedReload, mixed, 'reload 后 set=mixed 报告与题数一致')

    await page.goBack()
    await page.waitForURL((url) => url.pathname === '/ui/eval.html' && url.searchParams.get('set') === 'bridge')
    await page.locator('#study').filter({ hasText: '同时补查中间关系和终点定义' }).waitFor()
    await waitEval(page)
    const bridgeBack = await evalState(page)
    assert.deepEqual(bridgeBack, bridge, 'goBack 回到 set=bridge 报告')

    await page.goForward()
    await page.waitForURL((url) => url.searchParams.get('set') === 'mixed')
    await page.locator('#study').filter({ hasText: '跨来源首测' }).waitFor()
    await waitEval(page)
    const mixedForward = await evalState(page)
    assert.deepEqual(mixedForward, mixed, 'goForward 回到 set=mixed 报告')

    await page.selectOption('#dataset', 'hpo')
    await page.waitForURL((url) => url.searchParams.get('set') === 'hpo')
    await page.locator('#study').filter({ hasText: '独立首测' }).waitFor()
    await page.waitForFunction(() => document.querySelectorAll('#questions button').length === 60)
    const hpo = await evalState(page)
    assert.equal(hpo.questions, 60)
    assert.match(hpo.meta, /60 道新题/)
    assert.match(hpo.study, /独立首测/)
    assert.equal(hpo.download, '/api/evaluation/hpo')
    await screenshot(page, 'desktop-eval-navigation-hpo.png')

    await page.reload()
    await page.locator('#study').filter({ hasText: '独立首测' }).waitFor()
    await page.waitForFunction(() => document.querySelectorAll('#questions button').length === 60)
    const hpoReload = await evalState(page)
    assert.equal(hpoReload.params.set, 'hpo')
    assert.deepEqual(hpoReload, hpo, 'reload 后 set=hpo 报告与题数一致')

    assert.equal(await page.locator('#meta').filter({ hasText: '无法读取' }).count(), 0)
    await noOverflow(page)
    await assertNoWiki(log, evalStart, 'eval 历史导航全程无 /api/wiki')

    const wikiStart = log.requests.length
    await page.goto(host + '/#wiki')
    await page.locator('#catalog-error').waitFor()
    assert.match(await page.locator('#catalog-error').innerText(), /术语百科目录加载失败/)
    await page.locator('#retry-catalog').waitFor()
    assert.ok(wikiRequestsSince(log, wikiStart).some((item) => item.path === '/api/wiki'))
    await noOverflow(page)
    await screenshot(page, 'desktop-wiki-navigation-error.png')

    await page.unrouteAll()
    const recovered = page.waitForResponse((response) => isWikiIndex(new URL(response.url())))
    await page.click('#retry-catalog')
    assert.equal((await recovered).status(), 200)
    await page.locator('#terms [data-wiki]').first().waitFor()
    assert.equal(await page.locator('#catalog-error').count(), 0)
    await noOverflow(page)
    await screenshot(page, 'desktop-wiki-navigation-recovered.png')
    assert.deepEqual(log.errors, [])

    if (evidenceDir) {
      writeFileSync(
        join(evidenceDir, 'wiki-navigation-desktop.json'),
        JSON.stringify(
          {
            books: { requests: log.requests.slice(0, evalStart), responses: log.responses.slice(0, evalStart) },
            eval: { requests: log.requests.slice(evalStart, wikiStart), responses: log.responses.slice(evalStart, wikiStart) },
            consoleErrors: log.consoleErrors,
          },
          null,
          2,
        ),
      )
    }
  } finally {
    await page.close()
  }
})

test('历史导航：#79 教材与评测 reload/back/forward 及百科恢复在窄屏 390×844 正常', { timeout: 60000 }, async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
  const log = record(page)
  try {
    await blockWiki(page)
    const booksStart = log.requests.length
    await page.goto(host + '/ui/books.html?q=' + encodeURIComponent('心电图'))
    await waitBooks(page)
    const s0 = await booksState(page)
    assert.equal(s0.params.q, '心电图')
    await noOverflow(page)

    await Promise.all([page.waitForURL(/offset=8/), page.click('#next')])
    await waitBooks(page)
    const s8 = await booksState(page)
    assert.equal(s8.params.offset, '8')

    await page.reload()
    await waitBooks(page)
    assert.deepEqual(await booksState(page), s8)

    await page.goBack()
    await page.waitForURL(
      (url) => url.pathname === '/ui/books.html' && !url.searchParams.has('offset'),
    )
    await waitBooks(page)
    assert.deepEqual(await booksState(page), s0)

    await page.goForward()
    await page.waitForURL(/offset=8/)
    await waitBooks(page)
    assert.deepEqual(await booksState(page), s8)
    await noOverflow(page)
    await screenshot(page, 'narrow-books-navigation.png')
    await assertNoWiki(log, booksStart, '窄屏 books 导航无 /api/wiki')

    const evalStart = log.requests.length
    await page.goto(host + '/ui/eval.html?set=bridge')
    await waitEval(page)
    const bridge = await evalState(page)
    assert.equal(bridge.params.set, 'bridge')
    assert.equal(bridge.questions, 48)
    assert.equal(bridge.download, '/api/evaluation/bridge')

    await page.selectOption('#dataset', 'hpo')
    await page.waitForURL((url) => url.searchParams.get('set') === 'hpo')
    await page.locator('#study').filter({ hasText: '独立首测' }).waitFor()
    await page.waitForFunction(() => document.querySelectorAll('#questions button').length === 60)
    const hpo = await evalState(page)
    assert.equal(hpo.questions, 60)
    assert.match(hpo.meta, /60 道新题/)
    assert.match(hpo.study, /独立首测/)
    assert.equal(hpo.download, '/api/evaluation/hpo')
    assert.notEqual(hpo.first, bridge.first)
    assert.equal(hpo.study.includes('同时补查中间关系和终点定义'), false)
    await noOverflow(page)
    await screenshot(page, 'narrow-eval-navigation-hpo.png')

    await page.reload()
    await page.locator('#study').filter({ hasText: '独立首测' }).waitFor()
    await page.waitForFunction(() => document.querySelectorAll('#questions button').length === 60)
    assert.deepEqual(await evalState(page), hpo)

    await page.goBack()
    await page.waitForURL((url) => url.pathname === '/ui/eval.html' && url.searchParams.get('set') === 'bridge')
    await page.locator('#study').filter({ hasText: '同时补查中间关系和终点定义' }).waitFor()
    await waitEval(page)
    assert.deepEqual(await evalState(page), bridge)

    await page.goForward()
    await page.waitForURL((url) => url.searchParams.get('set') === 'hpo')
    await page.locator('#study').filter({ hasText: '独立首测' }).waitFor()
    await page.waitForFunction(() => document.querySelectorAll('#questions button').length === 60)
    assert.deepEqual(await evalState(page), hpo)
    await noOverflow(page)
    await assertNoWiki(log, evalStart, '窄屏 eval 导航无 /api/wiki')

    await page.goto(host + '/#wiki')
    await page.locator('#catalog-error').waitFor()
    await page.locator('#retry-catalog').waitFor()
    await noOverflow(page)
    await screenshot(page, 'narrow-wiki-navigation-error.png')
    await page.unrouteAll()
    const recovered = page.waitForResponse((response) => isWikiIndex(new URL(response.url())))
    await page.click('#retry-catalog')
    assert.equal((await recovered).status(), 200)
    await page.locator('#terms [data-wiki]').first().waitFor()
    assert.equal(await page.locator('#catalog-error').count(), 0)
    await noOverflow(page)
    await screenshot(page, 'narrow-wiki-navigation-recovered.png')
    assert.deepEqual(log.errors, [])

    if (evidenceDir) {
      writeFileSync(
        join(evidenceDir, 'wiki-navigation-narrow.json'),
        JSON.stringify(
          { requests: log.requests, responses: log.responses, consoleErrors: log.consoleErrors },
          null,
          2,
        ),
      )
    }
  } finally {
    await page.close()
  }
})