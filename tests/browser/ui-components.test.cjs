const assert = require('node:assert/strict')
const { spawn } = require('node:child_process')
const { randomBytes } = require('node:crypto')
const { mkdtempSync, readFileSync, rmSync, writeFileSync } = require('node:fs')
const { tmpdir } = require('node:os')
const { join, resolve } = require('node:path')
const { createInterface } = require('node:readline')
const { after, before, test } = require('node:test')
const { chromium } = require('playwright')

const checkout = resolve(process.env.HEARTQA_CHECKOUT || join(__dirname, '../..'))
const python = process.env.HEARTQA_PYTHON || 'python'
const testDirectory = mkdtempSync(join(tmpdir(), 'heartqa-ui-components-'))
const dropPath = join(testDirectory, 'drop-zone.txt')
const password = randomBytes(18).toString('hex')
const env = {
  ...process.env,
  ECG_DB: join(testDirectory, 'knowledge.sqlite3'),
  ECG_ATTACHMENT_DIR: join(testDirectory, 'attachments'),
  ECG_SEED_PROFILE: 'full',
  NEO4J_URI: process.env.ECG_TEST_BOLT || '',
  ECG_GRAPH_SCOPE: 'heartqa-ui-components-' + randomBytes(16).toString('hex'),
  HEARTQA_BROWSER_PASSWORD: password,
  HEARTQA_EMAIL_LOCAL_PREVIEW: '1',
}
if (!env.NEO4J_URI) delete env.NEO4J_PASSWORD
delete env.SMTP_HOST
delete env.TYPESAFE_API_KEY
delete env.LINGSHU_API_KEY
delete env.JEV_API_KEY
delete env.WEMM_API_KEY

writeFileSync(dropPath, '拖入输入框的上传文本。')

const bootstrap = `
import os
import socket
import uvicorn
from app.auth import set_admin

set_admin("browser-test", os.environ["HEARTQA_BROWSER_PASSWORD"])
listener = socket.socket()
listener.bind(("127.0.0.1", 0))
print(listener.getsockname()[1], flush=True)
uvicorn.Server(uvicorn.Config("app.main:app", log_level="warning")).run(sockets=[listener])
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

async function openAsk(page) {
  await page.goto(host + '/#ask')
  await page.waitForSelector('#qa')
  await page.waitForFunction(() => {
    const button = document.querySelector('#go')
    return button && !button.disabled
  })
}

test('vue-sonner renders an accessible notice that can be dismissed', async () => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 960 } })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  try {
    await openAsk(page)
    await page.click('#go')
    const toast = page.locator('[data-sonner-toast]').filter({ hasText: '请先输入问题' })
    await toast.waitFor({ timeout: 5000 })
    assert.equal(await toast.isVisible(), true)
    await page.getByRole('button', { name: '关闭通知' }).click()
    await toast.waitFor({ state: 'detached', timeout: 5000 })
    assert.deepEqual(errors, [])
  } finally {
    await context.close()
  }
})

test('Reka tooltip opens on focus, exposes role=tooltip, and closes with Escape', async () => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 960 } })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  try {
    await openAsk(page)
    const help = page.getByRole('button', { name: '使用说明' })
    await help.focus()
    const tooltip = page.getByRole('tooltip')
    await tooltip.waitFor({ timeout: 4000 })
    assert.match(await tooltip.innerText(), /使用说明/)
    assert.equal(await help.getAttribute('aria-describedby') !== null, true)
    await page.keyboard.press('Escape')
    await tooltip.waitFor({ state: 'detached', timeout: 3000 })
    assert.deepEqual(errors, [])
  } finally {
    await context.close()
  }
})

test('useDropZone highlights the composer, accepts files, and ignores text drags', async () => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 960 } })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  try {
    await openAsk(page)
    const composer = page.locator('#qa')
    await composer.scrollIntoViewIfNeeded()

    const textDrag = await page.evaluateHandle(() => {
      const transfer = new DataTransfer()
      transfer.setData('text/plain', 'not an attachment')
      return transfer
    })
    await composer.dispatchEvent('dragenter', { dataTransfer: textDrag })
    await page.waitForTimeout(150)
    assert.equal(await page.locator('.drop-hint').count(), 0)
    await composer.dispatchEvent('dragleave', { dataTransfer: textDrag })

    const fileDrag = await page.evaluateHandle(() => {
      const transfer = new DataTransfer()
      transfer.items.add(new File(['drop zone content'], 'drop-zone.txt', { type: 'text/plain' }))
      return transfer
    })
    await composer.dispatchEvent('dragenter', { dataTransfer: fileDrag })
    await page.locator('.drop-hint').waitFor()
    assert.match(await page.locator('.drop-hint').innerText(), /松开鼠标，添加为附件/)
    assert.equal(await composer.evaluate((element) => element.classList.contains('drop-active')), true)

    const uploaded = page.waitForResponse(
      (response) => response.url().endsWith('/api/attachments') && response.request().method() === 'POST',
    )
    await composer.dispatchEvent('drop', { dataTransfer: fileDrag })
    assert.equal((await uploaded).status(), 200)
    await page.locator('.attachment-copy b').filter({ hasText: 'drop-zone.txt' }).waitFor()
    assert.equal(await page.locator('.drop-hint').count(), 0)
    assert.equal(await composer.evaluate((element) => element.classList.contains('drop-active')), false)
    assert.deepEqual(errors, [])
  } finally {
    await context.close()
  }
})

test('NumberFlow renders the sidebar inventory counts without layout overflow', async () => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 960 } })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  try {
    await openAsk(page)
    await page.locator('.db-widget').waitFor()
    const flows = page.locator('.db-widget number-flow-vue')
    assert.equal(await flows.count(), 3)
    const health = await (await fetch(host + '/health')).json()
    assert.deepEqual(
      await flows.evaluateAll((elements) => elements.map((element) => element.getAttribute('aria-label'))),
      [
        health.inventory.entities.toLocaleString('en-US'),
        health.inventory.relations.toLocaleString('en-US'),
        health.inventory.passages.toLocaleString('en-US'),
      ],
    )
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
    assert.deepEqual(errors, [])
  } finally {
    await context.close()
  }
})

function evaluationFixture(base) {
  const recent = [
    {
      trace_id: 'aaaaaaaaaaaaaaaa',
      started_at: '2026-01-01T10:00:00+00:00',
      status: 'answered',
      elapsed_ms: 500,
      citations: 8,
      selected: ['rag'],
      nodes: 2,
      node_errors: 0,
      fallback: false,
    },
    {
      trace_id: 'bbbbbbbbbbbbbbbb',
      started_at: '2026-01-02T10:00:00+00:00',
      status: 'answered',
      elapsed_ms: 100,
      citations: 1,
      selected: ['sag'],
      nodes: 0,
      node_errors: 0,
      fallback: false,
    },
    {
      trace_id: 'cccccccccccccccc',
      started_at: '2026-01-03T10:00:00+00:00',
      status: 'error',
      elapsed_ms: 300,
      citations: 3,
      selected: ['auto'],
      nodes: 1,
      node_errors: 1,
      fallback: true,
    },
  ]
  return {
    ...base,
    online: {
      ...base.online,
      available: true,
      status: 'configured',
      total: 3,
      sampled: 3,
      synthetic_excluded: 0,
      unmarked: 0,
      truncated: false,
      answer_rate: 0.6667,
      latency: { avg: 300, p50: 300, p95: 500 },
      nodes_total: 3,
      traces_with_nodes: 2,
      status_counts: { answered: 2, error: 1 },
      routes: { rag: 1, sag: 1, auto: 1 },
      decisions: { local: 3 },
      generators: { extract: 3 },
      vectors: { not_used: 3 },
      generations: {},
      fallback: 1,
      nodes: [
        { name: 'retrieve', label: '检索', count: 3, status: { ok: 2, error: 1 }, avg: 110, p50: 100, p95: 200 },
        { name: 'generate', label: '生成', count: 2, status: { ok: 2 }, avg: 900, p50: 800, p95: 1500 },
      ],
      recent,
      failed: [],
    },
  }
}

test('evaluation dashboard denies anonymous reads and exports only available reports', async () => {
  const context = await browser.newContext()
  const page = await context.newPage()
  page.setDefaultTimeout(6000)
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  try {
    const base = '/api/admin/evaluation/'
    for (const path of ['dashboard', 'report', 'export.csv']) {
      const denied = await context.request.get(host + base + path)
      assert.ok([401, 403].includes(denied.status()), path + ': ' + denied.status())
    }
    const login = await context.request.post(host + '/api/auth/login?web=true', {
      headers: { 'X-HeartQA': 'guest' },
      data: { username: 'browser-test', password },
    })
    assert.equal(login.status(), 200)
    let requests = 0
    let fixture
    await page.route('**' + base + 'dashboard', async (route) => {
      requests++
      if (!fixture) {
        const response = await route.fetch()
        if (!response.ok()) return route.fulfill({ response })
        fixture = evaluationFixture(await response.json())
        fixture.online.recent = []
        fixture.offline = { ...fixture.offline, report: { available: false, latest: null, history: [] } }
      }
      return route.fulfill({ json: fixture })
    })
    await page.goto(host + '/#admin-eval')
    for (const text of ['暂无在线问答记录', '暂无报告', '暂无历史记录。']) {
      await page.getByText(text, { exact: true }).waitFor()
    }
    const formats = [
      ['JSON', 'report', 'heartqa-independent-report.json', '{"cases":[]}'],
      ['CSV', 'export.csv', 'heartqa-independent-cases.csv', 'id,status\n'],
    ]
    for (const [format] of formats) {
      assert.ok(await page.getByRole('button', { name: '导出 ' + format }).isDisabled())
    }
    assert.equal(requests, 1)
    fixture.offline.report.available = true
    fixture.offline.report.latest = {
      dataset: { label: '测试报告', digest: 'a'.repeat(64), question_count: 0 },
      rounds: 1, settings: {}, arms: {}, missing: [],
    }
    await page.getByRole('button', { name: '刷新', exact: true }).click()
    await page.getByText('测试报告', { exact: true }).first().waitFor()
    const calls = []
    for (const [format, path, filename, body] of formats) {
      await page.route('**' + base + path, (route) => {
        calls.push(path)
        return route.fulfill({ body })
      })
      const pending = page.waitForEvent('download')
      await page.getByRole('button', { name: '导出 ' + format }).click()
      const download = await pending
      assert.equal(download.suggestedFilename(), filename)
      assert.equal(readFileSync(await download.path(), 'utf8'), body)
    }
    assert.deepEqual(calls, ['report', 'export.csv'])
    assert.equal(requests, 2)
    assert.deepEqual(errors, [])
  } finally {
    await context.close()
  }
})

test('TanStack Vue Table sorts the recent QA and node tables', async () => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  try {
    const login = await context.request.post(host + '/api/auth/login', {
      data: { username: 'browser-test', password },
    })
    assert.equal(login.status(), 200)
    const { access_token: accessToken } = await login.json()
    const dashboard = await context.request.get(host + '/api/admin/evaluation/dashboard', {
      headers: { Authorization: 'Bearer ' + accessToken },
    })
    assert.equal(dashboard.status(), 200)
    const webLogin = await context.request.post(host + '/api/auth/login?web=true', {
      headers: { 'X-HeartQA': 'guest' },
      data: { username: 'browser-test', password },
    })
    assert.equal(webLogin.status(), 200)
    const fixture = evaluationFixture(await dashboard.json())
    let requests = 0
    let failRefresh = false
    await page.route('**/api/admin/evaluation/dashboard', (route) => {
      requests++
      return failRefresh
        ? route.fulfill({ status: 503, json: { detail: 'dashboard offline' } })
        : route.fulfill({ json: fixture })
    })
    await page.goto(host + '/#admin-eval')
    await page.getByRole('heading', { name: '评测看板' }).waitFor()
    await page.keyboard.press('Control+k')
    await page.getByRole('option', { name: /资料维护/ }).waitFor({ timeout: 5000 })
    await page.keyboard.press('Escape')
    const recent = page.locator('section.panel').filter({ hasText: '最近问答' }).locator('table').first()
    await recent.locator('tbody tr').first().waitFor()
    assert.equal(await recent.locator('tbody tr').count(), 3)
    assert.deepEqual(
      await recent.locator('tbody tr td:nth-child(5)').allTextContents(),
      ['500.0 ms', '100.0 ms', '300.0 ms'],
    )

    const elapsedColumn = recent.getByRole('columnheader', { name: /耗时/ })
    assert.equal(await elapsedColumn.getAttribute('aria-sort'), null)
    await elapsedColumn.getByRole('button').click()
    assert.equal(await elapsedColumn.getAttribute('aria-sort'), 'descending')
    assert.deepEqual(
      await recent.locator('tbody tr td:nth-child(5)').allTextContents(),
      ['500.0 ms', '300.0 ms', '100.0 ms'],
    )
    await elapsedColumn.getByRole('button').click()
    assert.equal(await elapsedColumn.getAttribute('aria-sort'), 'ascending')
    assert.deepEqual(
      await recent.locator('tbody tr td:nth-child(5)').allTextContents(),
      ['100.0 ms', '300.0 ms', '500.0 ms'],
    )

    const nodes = page.locator('section.panel').filter({ hasText: 'LangGraph 节点耗时' }).locator('table').first()
    assert.deepEqual(
      await nodes.locator('tbody tr td:first-child b').allTextContents(),
      ['检索', '生成'],
    )
    await nodes.getByRole('button', { name: '平均' }).click()
    assert.equal(
      await nodes.getByRole('columnheader', { name: /平均/ }).getAttribute('aria-sort'),
      'descending',
    )
    assert.deepEqual(
      await nodes.locator('tbody tr td:first-child b').allTextContents(),
      ['生成', '检索'],
    )
    const metrics = page.getByRole('region', { name: '核心指标' })
    const initial = await metrics.innerText()
    assert.equal(requests, 1)
    assert.equal(await metrics.locator('.metric').count(), 6)
    failRefresh = true
    await page.getByRole('button', { name: '刷新', exact: true }).click()
    const retry = page.getByRole('button', { name: '重试', exact: true })
    await retry.waitFor({ timeout: 6000 })
    assert.equal(requests, 2)
    assert.equal(await metrics.innerText(), initial)
    failRefresh = false
    const recovered = page.waitForResponse(
      (res) => res.url().endsWith('/api/admin/evaluation/dashboard') && res.ok(),
      { timeout: 6000 },
    )
    await retry.click()
    await recovered
    await retry.waitFor({ state: 'hidden' })
    assert.equal(requests, 3)
    assert.equal(await metrics.innerText(), initial)
    await page.locator('[data-sonner-toast]').waitFor({ state: 'detached', timeout: 8000 })
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 })
      if (width === 390) {
        await page.waitForFunction(() => document.querySelector('#sidebar').getBoundingClientRect().right <= 0)
      }
      assert.ok(await metrics.evaluate((el) => el.scrollWidth <= el.clientWidth + 1))
      if (process.env.HEARTQA_SCREENSHOT_DIR) {
        await page.screenshot({ path: join(process.env.HEARTQA_SCREENSHOT_DIR, 'metrics-' + width + '.png') })
      }
    }
    assert.deepEqual(errors, [])
  } finally {
    await context.close()
  }
})

test('page palette filters guest routes, clears on reopen and navigates by keyboard', async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
  page.setDefaultTimeout(6000)
  try {
    await openAsk(page)
    await page.getByRole('button', { name: '搜索页面' }).click()
    const input = page.getByRole('textbox', { name: '页面名称' })
    await input.waitFor()
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390)
    assert.equal(await page.getByRole('option', { name: /资料维护|评测看板/ }).count(), 0)
    await input.fill('无此页面')
    await page.getByText('没有匹配的页面').waitFor()
    await input.press('Escape')
    await input.waitFor({ state: 'hidden' })
    await page.keyboard.press('Control+k')
    assert.equal(await input.inputValue(), '')
    await input.fill('知识')
    assert.equal(await page.getByRole('option').count(), 2)
    await input.press('ArrowDown')
    await input.press('Enter')
    await page.waitForURL('**/#network')
    await page.keyboard.press('Meta+k')
    await page.getByRole('option', { name: /教材库/ }).click()
    await page.waitForURL('**/ui/books.html')
  } finally {
    await page.close()
  }
})

test('authentication tabs move focus without clearing input until activation', async () => {
  const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 390, height: 844 } })
  page.setDefaultTimeout(8000)
  try {
    await page.goto(host + '/#login')
    const login = page.getByRole('tab', { name: '登录' })
    const register = page.getByRole('tab', { name: '邮箱注册' })
    await page.fill('#pwd', 'temporary-input')
    await login.press('ArrowRight')
    await page.waitForSelector('[role=tab]:focus:text("邮箱注册")')
    assert.equal(await login.getAttribute('aria-selected'), 'true')
    assert.equal(await page.inputValue('#pwd'), 'temporary-input')
    await page.keyboard.press('Enter')
    const panel = page.getByRole('tabpanel', { name: '邮箱注册' })
    await panel.waitFor()
    assert.equal(await register.getAttribute('aria-controls'), await panel.getAttribute('id'))
    assert.equal(await page.inputValue('#pwd'), '')
    await register.press('End')
    await page.waitForSelector('[role=tab]:focus:text("找回密码")')
    await page.keyboard.press('Space')
    await page.getByRole('tabpanel', { name: '找回密码' }).waitFor()
    assert.equal(await page.locator('#user').count(), 0)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390)
  } finally {
    await page.close()
  }
})

test('graph keyboard selection and retry never send an empty depth', async () => {
  const page = await browser.newPage()
  page.setDefaultTimeout(8000)
  try {
    const depths = []
    await page.route('**/api/explore/**', (route) => {
      depths.push(new URL(route.request().url()).searchParams.get('depth'))
      return route.continue()
    })
    await page.goto(host + '/#network')
    await page.waitForSelector('#networkStats:text("个术语")')
    await page.locator('[data-depth="2"]').press('ArrowLeft')
    await page.waitForSelector('[data-depth="1"]:focus')
    assert.deepEqual(depths, ['2'])
    await page.keyboard.press('Space')
    await page.waitForSelector('[data-depth="1"][aria-pressed="true"]')
    await page.waitForSelector('#networkStats:text("个术语")')
    const retry = page.waitForRequest('**/api/explore/**')
    await page.click('[data-depth="1"]')
    await retry
    await page.waitForSelector('#networkStats:text("个术语")')
    assert.deepEqual(depths, ['2', '1', '1'])
    assert.equal(await page.locator('.levels [aria-pressed=true]').count(), 1)
  } finally {
    await page.close()
  }
})

function demoShelf() {
  const sample = (key, name, chapter) => ({
    name, title: 'Demo ' + key, year: 2026, edition: '1st', editors: ['Demo'], count: 8,
    url: 'https://example.org/' + key, archive: 'https://example.org/archive/' + key,
    chapters: { [key]: { number: 1, name: chapter } },
  })
  return { count: 16, chapters: 2, books: {
    a: sample('a', '护理基础（示例）', '循环系统'),
    b: sample('b', '临床技能（示例）', '生命体征与心电监测'),
  } }
}

test('help modal stays in view, blocks shortcuts and restores focus', async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
  page.setDefaultTimeout(8000)
  try {
    await openAsk(page)
    const help = page.getByRole('button', { name: '使用说明' })
    const modal = page.getByRole('dialog', { name: '使用心知' })
    await help.click()
    await modal.waitFor()
    const box = await modal.boundingBox()
    assert.ok(box.y >= 0 && box.y + box.height <= 844 && box.width <= 390)
    await page.keyboard.press('Control+k')
    assert.equal(await page.getByRole('dialog').count(), 1)
    await page.keyboard.press('Escape')
    await modal.waitFor({ state: 'hidden' })
    await page.waitForSelector('[aria-label="使用说明"]:focus')
    await help.click()
    await modal.waitFor()
    await page.mouse.click(4, 4)
    await modal.waitFor({ state: 'hidden' })
  } finally {
    await page.close()
  }
})

test('book and chapter select reset together and source disclosure works by keyboard', async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
  page.setDefaultTimeout(8000)
  try {
    await page.route('**/api/textbooks', route => route.fulfill({ json: demoShelf() }))
    await page.goto(host + '/ui/books.html')
    const book = page.locator('#book')
    const chapter = page.locator('#chapter')
    assert.ok(await chapter.isDisabled())
    await book.click()
    const menu = page.getByRole('listbox')
    assert.notEqual(await menu.evaluate(el => getComputedStyle(el).backgroundColor), 'rgba(0, 0, 0, 0)')
    await page.getByRole('option', { name: /护理基础/ }).click()
    await chapter.click()
    await page.getByRole('option', { name: /循环系统/ }).click()
    assert.match(await chapter.innerText(), /循环系统/)
    await book.click()
    await page.getByRole('option', { name: /临床技能/ }).click()
    assert.match(await chapter.innerText(), /全部章节/)
    await chapter.click()
    await page.getByRole('option', { name: /生命体征/ }).click()
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390)
    const source = page.getByRole('button', { name: '来源、授权与加工说明' })
    await source.press('Enter')
    await page.getByText('CC BY 4.0').waitFor()
    await source.press('Space')
    await page.getByText('CC BY 4.0').waitFor({ state: 'hidden' })
    await page.click('#lookup button.primary')
    await page.waitForURL('**/books.html?book=b&chapter=b&q=')
    await page.locator('#chapter:has-text("生命体征")').waitFor()
    await book.click()
    await page.getByRole('option', { name: '全部教材' }).click()
    assert.ok(await chapter.isDisabled())
    await page.click('#lookup button.primary')
    await page.waitForURL('**/books.html?book=&chapter=&q=')
  } finally {
    await page.close()
  }
})

test('workbench adapts the same references and upload limits across breakpoints', async () => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, reducedMotion: 'reduce' })
  page.setDefaultTimeout(12000)
  try {
    await page.route('**/api/attachments/limits', route =>
      route.fulfill({ json: { max_files_per_question: 2, max_bytes: 3145728 } }),
    )
    await openAsk(page)
    const rail = page.locator('.source-index')
    await rail.waitFor()
    await page.locator('.attach-btn[aria-label*="3 MB"][aria-label*="2 个"]').waitFor()
    const inline = page.locator('#answer .part .ref')
    const ids = await inline.evaluateAll(items => [...new Set(items.map(item => item.dataset.ref))])
    const links = rail.locator('.source-entry')
    assert.deepEqual((await links.evaluateAll(items => items.map(item => item.dataset.ref))).sort(), ids.sort())
    await rail.locator('button[aria-expanded]').click()
    await links.first().waitFor({ state: 'hidden' })
    await rail.locator('button[aria-expanded]').click()
    await links.first().click()
    await page.locator('#inside blockquote').waitFor()
    await page.keyboard.press('Escape')
    await page.locator('#details').waitFor({ state: 'hidden' })
    for (const width of [1180, 1179, 961, 960, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 844 })
      await page.waitForFunction((width) => {
        const sidebar = document.querySelector('#sidebar')
        const expanded = document.querySelector('[aria-controls="sidebar"]').getAttribute('aria-expanded')
        return sidebar.inert === (width <= 960) &&
          sidebar.closest('.shell').classList.contains('collapsed') === (width > 960 && width < 1180) &&
          expanded === String(width >= 1180)
      }, width)
      assert.equal(await rail.isVisible(), width > 960)
      assert.equal(await inline.first().isVisible(), true)
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
    }
    await page.getByRole('button', { name: '去提问' }).click()
    await page.waitForSelector('#question:focus')
    await page.locator('#options summary').click()
    for (const locator of ['#mode', '#context', '#go', '#options .settings select']) {
      for (const element of await page.locator(locator).all()) {
        const box = await element.boundingBox()
        if (box) assert.ok(box.x >= 0 && box.x + box.width <= 320, locator + JSON.stringify(box))
      }
    }
  } finally {
    await page.close()
  }
})
