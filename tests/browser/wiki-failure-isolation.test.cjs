const assert = require('node:assert/strict')
const { spawn } = require('node:child_process')
const { randomBytes } = require('node:crypto')
const { mkdtempSync, rmSync } = require('node:fs')
const { tmpdir } = require('node:os')
const { join, resolve } = require('node:path')
const { createInterface } = require('node:readline')
const { after, before, test } = require('node:test')
const { chromium } = require('playwright')

const checkout = resolve(process.env.HEARTQA_CHECKOUT || join(__dirname, '../..'))
const python = process.env.HEARTQA_PYTHON || 'python'
const testDirectory = mkdtempSync(join(tmpdir(), 'heartqa-wiki-isolation-'))
const env = {
  ...process.env,
  ECG_DB: join(testDirectory, 'knowledge.sqlite3'),
  ECG_SEED_PROFILE: process.env.HEARTQA_TEST_PROFILE || 'textbooks',
  NEO4J_URI: '',
  ECG_GRAPH_SCOPE: 'heartqa-wiki-isolation-' + randomBytes(16).toString('hex'),
  HEARTQA_EMAIL_LOCAL_PREVIEW: '1',
}
delete env.NEO4J_PASSWORD
delete env.SMTP_HOST
delete env.TYPESAFE_API_KEY
delete env.LINGSHU_API_KEY
delete env.JEV_API_KEY
delete env.WEMM_API_KEY

const bootstrap = [
  'import socket',
  'import uvicorn',
  'listener = socket.socket()',
  'listener.bind(("127.0.0.1", 0))',
  'print(listener.getsockname()[1], flush=True)',
  'config = uvicorn.Config("app.main:app", log_level="warning")',
  'uvicorn.Server(config).run(sockets=[listener])',
].join('\n')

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
  browser = await chromium.launch({ executablePath: process.env.HEARTQA_CHROMIUM || undefined })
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

function wikiRequests(page) {
  const seen = []
  page.on('request', (request) => {
    const url = new URL(request.url())
    if (url.origin === host && url.pathname === '/api/wiki') seen.push(url.pathname)
  })
  return seen
}

async function blockWiki(page) {
  const state = { blocked: true, hits: 0 }
  await page.route(
    (url) => url.origin === host && url.pathname === '/api/wiki',
    (route) => {
      state.hits++
      if (state.blocked)
        return route.fulfill({ status: 503, json: { detail: 'wiki offline' } })
      return route.continue()
    },
  )
  return state
}

test('books search and paging stay usable while the wiki catalog is 503 and do not fetch it', { timeout: 90000 }, async () => {
  const page = await browser.newPage()
  const seen = wikiRequests(page)
  try {
    const wiki = await blockWiki(page)
    await page.goto(host + '/ui/books.html')
    await page.locator('#catalog .bookcard').first().waitFor({ timeout: 30000 })
    assert.ok((await page.locator('#catalog .bookcard').count()) > 0)
    await page.locator('#examples button').filter({ hasText: '心电图' }).click()
    await page.waitForURL((url) => url.pathname.endsWith('/ui/books.html') && url.searchParams.get('q') === '心电图')
    await page.locator('#blocks article').first().waitFor({ timeout: 30000 })
    assert.match(await page.locator('#total').innerText(), /分段|段/)
    const first = await page.locator('#blocks article h3').first().innerText()
    assert.equal(await page.locator('#lookup [role=alert]').count(), 0)
    assert.equal(await page.locator('#next').isEnabled(), true)
    await page.locator('#next').click()
    await page.waitForURL((url) => url.searchParams.get('offset') === '8')
    await page.locator('#blocks article').first().waitFor({ timeout: 30000 })
    assert.notEqual(await page.locator('#blocks article h3').first().innerText(), first)
    await page.locator('#next').click()
    await page.waitForURL((url) => url.searchParams.get('offset') === '16')
    await page.locator('#blocks article').first().waitFor({ timeout: 30000 })
    assert.ok((await page.locator('#blocks article').count()) > 0)
    assert.equal(wiki.hits, 0, 'books must not request the full wiki catalog')
    assert.equal(seen.length, 0, 'books pages must not request /api/wiki at all')
  } finally {
    await page.close()
  }
})

test('a textbook search failure is reported without keeping an earlier result', { timeout: 90000 }, async () => {
  const page = await browser.newPage()
  try {
    await page.goto(host + '/ui/books.html?q=心电图')
    await page.locator('#blocks article').first().waitFor({ timeout: 30000 })
    assert.ok((await page.locator('#blocks article').count()) > 0)
    await page.route(
      (url) => url.origin === host && url.pathname === '/api/textbooks/search',
      (route) => route.fulfill({ status: 503, json: { detail: 'textbooks offline' } }),
    )
    await page.goto(host + '/ui/books.html?q=心输出量')
    const alert = page.getByRole('alert')
    await alert.waitFor({ timeout: 30000 })
    assert.match(await alert.innerText(), /textbooks offline/)
    assert.equal(await page.locator('#blocks article').count(), 0)
    assert.equal(await page.locator('#next').count(), 0)
    assert.equal(await page.locator('#total').count(), 0)
  } finally {
    await page.close()
  }
})

test('the main question page stays usable and notes a wiki catalog failure', { timeout: 90000 }, async () => {
  const page = await browser.newPage()
  try {
    await blockWiki(page)
    await page.goto(host + '/#ask')
    await page.locator('#answer .ref').first().waitFor({ timeout: 30000 })
    const warning = page.locator('#catalog-warning')
    await warning.waitFor({ timeout: 30000 })
    assert.match(await warning.innerText(), /wiki offline/)
    assert.equal(await page.locator('#go').isEnabled(), true)
  } finally {
    await page.close()
  }
})

test('a narrow viewport keeps textbook paging and the wiki failure notice usable', { timeout: 90000 }, async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
  try {
    const wiki = await blockWiki(page)
    await page.goto(host + '/ui/books.html?q=心电图')
    await page.locator('#blocks article').first().waitFor({ timeout: 30000 })
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
    await page.locator('#next').click()
    await page.waitForURL((url) => url.searchParams.get('offset') === '8')
    await page.locator('#blocks article').first().waitFor({ timeout: 30000 })
    assert.equal(wiki.hits, 0)
    await page.goto(host + '/#wiki')
    await page.locator('#catalog-error').waitFor({ state: 'visible', timeout: 30000 })
    assert.match(await page.locator('#catalog-error').innerText(), /wiki offline/)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
  } finally {
    await page.close()
  }
})
test('the bridge evaluation deep link still renders while the wiki catalog is 503', { timeout: 90000 }, async () => {
  const page = await browser.newPage()
  const seen = wikiRequests(page)
  try {
    const wiki = await blockWiki(page)
    await page.goto(host + '/ui/eval.html?set=bridge')
    await page.locator('#overview').waitFor({ state: 'visible', timeout: 30000 })
    assert.match(await page.locator('#meta').innerText(), /48 道新题/)
    assert.match(await page.locator('#download').getAttribute('href'), /\/api\/evaluation\/bridge$/)
    assert.ok((await page.locator('#scores tr').count()) > 0)
    assert.equal(wiki.hits, 0, 'evaluation must not request the full wiki catalog')
    assert.equal(seen.length, 0, 'the evaluation page must not request /api/wiki at all')
  } finally {
    await page.close()
  }
})

test('the wiki page explains a catalog failure and retries after recovery', { timeout: 90000 }, async () => {
  const page = await browser.newPage()
  try {
    const wiki = await blockWiki(page)
    await page.goto(host + '/#wiki')
    const alert = page.locator('#catalog-error')
    await alert.waitFor({ state: 'visible', timeout: 30000 })
    assert.match(await alert.innerText(), /wiki offline/)
    assert.ok(wiki.hits > 0)
    wiki.blocked = false
    await page.locator('#retry-catalog').click()
    await page.locator('#catalog-error').waitFor({ state: 'detached', timeout: 30000 })
    await page.locator('#terms button').first().waitFor({ timeout: 30000 })
    assert.ok((await page.locator('#terms button').count()) > 0)
  } finally {
    await page.close()
  }
})

test('a health failure blocks the page with a retry and does not render stale content', { timeout: 90000 }, async () => {
  const page = await browser.newPage()
  let blocked = true
  try {
    await page.route(
      (url) => url.origin === host && url.pathname === '/health',
      (route) =>
        blocked
          ? route.fulfill({ status: 503, json: { detail: 'health offline' } })
          : route.continue(),
    )
    await page.goto(host + '/ui/books.html')
    await page.getByText('health offline').waitFor({ timeout: 30000 })
    assert.equal(await page.locator('#lookup').count(), 0)
    assert.equal(await page.locator('#blocks article').count(), 0)
    blocked = false
    await page.getByRole('button', { name: '重新连接' }).click()
    await page.locator('#catalog .bookcard').first().waitFor({ timeout: 30000 })
  } finally {
    await page.close()
  }
})

test('an Ask term deep link waits for the catalog to preselect its context', { timeout: 90000 }, async () => {
  const page = await browser.newPage()
  try {
    await page.goto(host + '/#ask/SR')
    await page.waitForFunction(() => document.querySelector('#context')?.value === 'SR', null, { timeout: 30000 })
    assert.equal(await page.inputValue('#context'), 'SR')
  } finally {
    await page.close()
  }
})

test('passage index jumps to the matching result and collapses on narrow screens', async () => {
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  try {
    await page.goto(host + '/ui/books.html?q=心电图')
    const index = page.locator('.passage-index')
    const rows = index.locator('button[aria-controls^="passage-"]')
    await rows.first().waitFor()
    assert.equal(await rows.count(), 8)
    await rows.nth(2).click()
    await page.waitForSelector('#passage-2:focus')
    await page.setViewportSize({ width: 390, height: 844 })
    const toggle = index.getByRole('button', { name: /本页目录/ })
    await toggle.click()
    await rows.nth(5).click()
    await page.waitForSelector('#passage-5:focus')
    assert.equal(await toggle.getAttribute('aria-expanded'), 'false')
    const box = await page.locator('#passage-5').boundingBox()
    assert.ok(box.y >= 110 && box.y < 844)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390)
    await page.click('#next')
    await page.waitForURL(url => url.searchParams.get('offset') === '8')
    await toggle.click()
    assert.equal(await rows.first().locator('b').innerText(), '9')
  } finally {
    await page.close()
  }
})

test('graph selection updates the textbook query and mobile return preserves zoom', async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
  try {
    await page.goto(host + '/#network/QT')
    await page.locator('[data-node="TW"]').click()
    await page.click('#zoomIn')
    const svg = page.locator('#atlasSVG')
    const box = await svg.getAttribute('viewBox')
    await page.getByRole('button', { name: '回到图谱' }).click()
    assert.equal(await svg.getAttribute('viewBox'), box)
    assert.equal(await page.locator('#inspector h2').innerText(), 'T波')
    await page.getByRole('link', { name: '查教材' }).click()
    await page.waitForURL(url => url.pathname === '/ui/books.html' && url.searchParams.get('q') === 'T波')
    assert.equal(await page.inputValue('#q'), 'T波')
  } finally {
    await page.close()
  }
})
