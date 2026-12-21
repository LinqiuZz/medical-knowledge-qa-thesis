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
const testDirectory = mkdtempSync(join(tmpdir(), 'heartqa-components-'))
const textPath = join(testDirectory, 'ZLZQ 记录.txt')
const secondTextPath = join(testDirectory, '第二份记录.txt')
const password = randomBytes(18).toString('hex')
const evidenceDir = process.env.HEARTQA_EVIDENCE_DIR
  ? resolve(process.env.HEARTQA_EVIDENCE_DIR)
  : null
if (evidenceDir) mkdirSync(evidenceDir, { recursive: true })

writeFileSync(textPath, 'ZLZQ 实验记录：甲组在室温下完成测量。')
writeFileSync(secondTextPath, '第二份记录：乙组在低温下完成测量。')

const env = {
  ...process.env,
  ECG_DB: join(testDirectory, 'knowledge.sqlite3'),
  ECG_ATTACHMENT_DIR: join(testDirectory, 'attachments'),
  ECG_SEED_PROFILE: process.env.HEARTQA_TEST_PROFILE || 'full',
  NEO4J_URI: process.env.ECG_TEST_BOLT || '',
  ECG_GRAPH_SCOPE: 'heartqa-components-' + randomBytes(16).toString('hex'),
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
let sampleAnswer
const consoleResults = []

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
    if (evidenceDir) {
      writeFileSync(
        join(evidenceDir, 'components-console.json'),
        JSON.stringify(consoleResults, null, 2),
      )
    }
    server?.kill()
    await exit
    rmSync(testDirectory, { recursive: true, force: true })
  }
})

function record(page) {
  const requests = []
  const responses = []
  const consoleErrors = []
  const errors = []
  page.on('request', (request) => {
    const url = new URL(request.url())
    if (url.origin === host) requests.push({ method: request.method(), path: url.pathname + url.search })
  })
  page.on('response', (response) => {
    const url = new URL(response.url())
    if (url.origin === host) responses.push({ path: url.pathname + url.search, status: response.status() })
  })
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text())
  })
  page.on('pageerror', (error) => errors.push(error.message))
  return { requests, responses, consoleErrors, errors }
}

const count = (log, method, pathname) =>
  log.requests.filter((item) => item.method === method && item.path.split('?')[0] === pathname).length

async function ready(page) {
  await page.waitForFunction(() => {
    const button = document.querySelector('#go')
    return button && !button.disabled
  })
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

async function login(page, username, secret = password) {
  await page.goto(host + '/#login')
  await page.locator('#user').fill(username)
  await page.locator('#pwd').fill(secret)
  await page.click('#login button[type=submit]')
}

async function sample() {
  if (sampleAnswer) return sampleAnswer
  const response = await fetch(host + '/api/qa', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      question: 'P 波反映什么？',
      reply_to: null,
      save_history: false,
      mode: 'rag',
      decision: 'local',
      context_entity: null,
      attachments: [],
      semantic: false,
      rerank: false,
      generator: 'extract',
      candidate_limit: 16,
      limit: 4,
      reviewer: 'none',
      relation_lookup: true,
      endpoint_lookup: true,
    }),
  })
  assert.equal(response.status, 200)
  sampleAnswer = await response.json()
  return sampleAnswer
}

test('问答页：附件上传、移除、失败保留与提交后清理，引用打开原版本（桌面 1440×900）', { timeout: 45000 }, async () => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
  const log = record(page)
  try {
    await page.goto(host + '/#ask')
    await page.locator('#qa').waitFor()
    await ready(page)

    let uploaded = page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === '/api/attachments' &&
        response.request().method() === 'POST',
    )
    await page.locator('#attachment-input').setInputFiles(textPath)
    assert.equal((await uploaded).status(), 200)
    await page.locator('.attachment-copy b').filter({ hasText: 'ZLZQ 记录.txt' }).waitFor()
    assert.equal(await page.locator('.attachments .attachment').count(), 1)
    assert.match(await page.locator('.attach-btn').innerText(), /附件 1\/5/)

    uploaded = page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === '/api/attachments' &&
        response.request().method() === 'POST',
    )
    await page.locator('#attachment-input').setInputFiles(secondTextPath)
    assert.equal((await uploaded).status(), 200)
    await page.locator('.attachment-copy b').filter({ hasText: '第二份记录.txt' }).waitFor()
    assert.equal(await page.locator('.attachments .attachment').count(), 2)

    await page.locator('#attachment-input').setInputFiles({
      name: '不支持.exe',
      mimeType: 'application/octet-stream',
      buffer: Buffer.from('bad'),
    })
    await page.locator('.attachment-error').filter({ hasText: '暂不支持该文件类型' }).waitFor()
    assert.equal(await page.locator('.attachments .attachment').count(), 2)

    const removed = page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname.startsWith('/api/attachments/') &&
        response.request().method() === 'DELETE',
    )
    await page
      .locator('.attachment')
      .filter({ hasText: '第二份记录.txt' })
      .locator('.attachment-remove')
      .click()
    assert.equal((await removed).status(), 200)
    assert.equal(await page.locator('.attachments .attachment').count(), 1)

    await page.route(host + '/api/attachments', (route) =>
      route.fulfill({ status: 503, json: { detail: '附件上传失败' } }),
    )
    await page.locator('#attachment-input').setInputFiles(secondTextPath)
    await page.locator('.attachment-error').filter({ hasText: '第二份记录.txt：附件上传失败' }).waitFor()
    assert.equal(await page.locator('.attachments .attachment').count(), 1)
    await page.unrouteAll()

    const question = 'ZLZQ 实验记录是什么？'
    await page.route(host + '/api/qa', (route) =>
      route.fulfill({ status: 503, json: { detail: '问答服务暂不可用' } }),
    )
    await page.fill('#question', question)
    await page.click('#go')
    await page.getByRole('heading', { name: '查询未完成' }).waitFor()
    assert.match(await page.locator('#answer').innerText(), /问答服务暂不可用/)
    assert.equal(await page.locator('.attachments .attachment').count(), 1, '提交失败保留附件')
    assert.equal(await page.inputValue('#question'), question)
    await page.unrouteAll()

    const qa = page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === '/api/qa' &&
        response.request().method() === 'POST',
    )
    await page.getByRole('button', { name: '重新查询' }).click()
    assert.equal((await qa).status(), 200)
    await page.locator('.attachment-panel').waitFor()
    assert.match(await page.locator('.attachment-panel').innerText(), /ZLZQ/)
    assert.equal(await page.locator('.attachments .attachment').count(), 0, '成功后清空待发送附件')
    assert.equal(await page.locator('.asked-attachments a').count(), 1)
    assert.ok((await page.locator('#answer .answer-card').count()) >= 1)
    await ready(page)

    await page.selectOption('#mode', 'rag')
    await page.fill('#question', 'P 波反映什么？')
    const cited = page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === '/api/qa' &&
        response.request().method() === 'POST',
    )
    await page.click('#go')
    assert.equal((await cited).status(), 200)
    await page.locator('.asked h2').filter({ hasText: 'P 波反映什么？' }).waitFor()
    await page.locator('#answer .answer-card').first().waitFor()
    const ref = page.locator('#answer .ref').first()
    await ref.waitFor()
    await ref.click()
    await page.locator('#inside blockquote').waitFor()
    assert.match(await page.locator('#inside').innerText(), /资料版本 v\d+/)
    await page.keyboard.press('Escape')
    await page.locator('#details').waitFor({ state: 'hidden' })

    await noOverflow(page)
    await screenshot(page, 'desktop-ask-attachments.png')
    assert.deepEqual(log.errors, [])
    consoleResults.push({
      case: 'desktop-ask-attachments',
      pageerrors: log.errors,
      consoleErrors: log.consoleErrors,
    })
  } finally {
    await page.close()
  }
})

test('问答页：普通与对照只提交一次，追问消歧和新话题，过期响应不覆盖当前会话（桌面）', { timeout: 45000 }, async () => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
  const log = record(page)
  try {
    await page.goto(host + '/')
    await page.click('.register-switch')
    await page.fill('#user', 'member-' + randomBytes(4).toString('hex'))
    await page.fill('#pwd', password)
    await page.fill('#confirm-pwd', password)
    await page.click('#login button[type=submit]')
    await page.locator('.save-choice').waitFor()
    await page.locator('#qa').waitFor()
    await ready(page)

    await page.selectOption('#mode', 'rag')
    const beforeNormal = count(log, 'POST', '/api/qa')
    await page.fill('#question', 'P 波反映什么？')
    const normal = page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === '/api/qa' &&
        response.request().method() === 'POST',
    )
    await page.locator('#question').press('Enter')
    assert.equal((await normal).status(), 200)
    await page.locator('#answer .answer-card').first().waitFor()
    await page.locator('#answer .ref').first().waitFor()
    assert.equal(count(log, 'POST', '/api/qa') - beforeNormal, 1, '普通请求只提交一次')
    await ready(page)

    const answer = await sample()
    await page.route(host + '/api/qa/compare', (route) =>
      route.fulfill({
        status: 200,
        json: {
          revisions: [],
          rag: answer,
          sag: answer,
        },
      }),
    )
    await page.selectOption('#mode', 'compare')
    const beforeCompare = count(log, 'POST', '/api/qa/compare')
    await page.fill('#question', 'QRS 波群反映什么？')
    const compared = page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === '/api/qa/compare' &&
        response.request().method() === 'POST',
    )
    await page.click('#go')
    assert.equal((await compared).status(), 200)
    await page.locator('.compare-panel').waitFor()
    assert.equal(await page.locator('#answer .answer-card').count(), 2)
    assert.equal(count(log, 'POST', '/api/qa/compare') - beforeCompare, 1, '对照请求只提交一次')
    await page.unrouteAll()
    await ready(page)

    await page.selectOption('#mode', 'rag')
    await page.fill('#question', 'P波是什么？QRS波群是什么？')
    const parent = page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === '/api/qa' &&
        response.request().method() === 'POST',
    )
    await page.click('#go')
    assert.equal((await parent).status(), 200)
    await page.locator('.follow').waitFor()
    assert.equal(await page.locator('.follow-options button').count(), 2)
    await ready(page)

    const followText = '它反映什么？'
    await page.fill('#question', followText)
    const clarify = page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === '/api/qa' &&
        response.request().method() === 'POST',
    )
    await page.click('#go')
    const clarifyData = await (await clarify).json()
    assert.equal(clarifyData.status, 'clarify')
    await page.getByRole('heading', { name: '需要补充' }).waitFor()
    assert.equal(await page.inputValue('#question'), followText)
    await page.locator('.follow-options button').filter({ hasText: 'QRS' }).click()
    assert.equal(await page.inputValue('#context'), 'QRS')
    assert.equal(await page.getByRole('heading', { name: '需要补充' }).count(), 0)
    await page.locator('.follow-top button').click()
    await page.locator('.follow').waitFor({ state: 'hidden' })
    assert.equal(await page.inputValue('#context'), '')
    await ready(page)

    let seen
    let release
    const arrived = new Promise((done) => (seen = done))
    const gate = new Promise((done) => (release = done))
    try {
      await page.route(
        host + '/api/qa',
        async (route) => {
          seen()
          await gate
          await route.continue().catch(() => {})
        },
        { times: 1 },
      )
      await page.fill('#question', 'P 波是什么？')
      await page.click('#go')
      await arrived
      await page.locator('#sidebar').getByRole('link', { name: '术语百科', exact: true }).click()
      await page.waitForURL(/#wiki/)
      await page.getByRole('heading', { name: '术语百科', exact: true }).waitFor()
      release()
      await page.waitForTimeout(500)
      assert.match(page.url(), /#wiki/)
      assert.equal(await page.locator('#answer').count(), 0)
      await page.locator('#sidebar').getByRole('link', { name: '知识问答', exact: true }).click()
      await ready(page)
      await page.locator('.asked h2').waitFor()
      assert.notEqual(await page.locator('.asked h2').innerText(), 'P 波是什么？')
    } finally {
      release?.()
      await page.unrouteAll()
    }

    await noOverflow(page)
    await screenshot(page, 'desktop-ask-followup.png')
    assert.deepEqual(log.errors, [])
    consoleResults.push({
      case: 'desktop-ask-followup',
      pageerrors: log.errors,
      consoleErrors: log.consoleErrors,
    })
  } finally {
    await page.close()
  }
})

test('问答页：流式只提交一次、停止生成保留输入，窄屏 390×844 无溢出', { timeout: 45000 }, async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  const log = record(page)
  let streamCalls = 0
  let seenSecond
  let releaseSecond
  const secondArrived = new Promise((done) => (seenSecond = done))
  const secondGate = new Promise((done) => (releaseSecond = done))
  try {
    await page.route(host + '/health', async (route) => {
      const response = await route.fetch()
      const data = await response.json()
      data.models = { ...(data.models || {}), lingshu: true }
      await route.fulfill({ response, json: data })
    })
    const answer = await sample()
    const successSse =
      'data: ' +
      JSON.stringify({ type: 'stage', stage: 'retrieval' }) +
      '\n\n' +
      'data: ' +
      JSON.stringify({ type: 'delta', section: 'answer', text: '流式输出片段' }) +
      '\n\n' +
      'data: ' +
      JSON.stringify({ type: 'result', data: answer }) +
      '\n\n'
    await page.route(host + '/api/qa/stream', async (route) => {
      streamCalls += 1
      if (streamCalls === 1) {
        return route.fulfill({
          status: 200,
          headers: { 'content-type': 'text/event-stream' },
          body: successSse,
        })
      }
      seenSecond()
      await secondGate
      await route
        .fulfill({
          status: 200,
          headers: { 'content-type': 'text/event-stream' },
          body: successSse,
        })
        .catch(() => {})
    })

    await page.goto(host + '/#ask')
    await page.locator('#qa').waitFor()
    await ready(page)

    const before = count(log, 'POST', '/api/qa/stream')
    await page.fill('#question', 'P 波反映什么？')
    const streamed = page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === '/api/qa/stream' &&
        response.request().method() === 'POST',
    )
    await page.click('#go')
    assert.equal((await streamed).status(), 200)
    await page.locator('#answer .answer-card').first().waitFor()
    assert.equal(count(log, 'POST', '/api/qa/stream') - before, 1, '流式请求只提交一次')
    await ready(page)

    const uploaded = page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === '/api/attachments' &&
        response.request().method() === 'POST',
    )
    await page.locator('#attachment-input').setInputFiles(textPath)
    assert.equal((await uploaded).status(), 200)
    await page.locator('.attachment-copy b').filter({ hasText: 'ZLZQ 记录.txt' }).waitFor()
    await noOverflow(page)
    await screenshot(page, 'narrow-ask-attachments.png')
    await page.locator('.attachment-remove').click()
    await page.locator('.attachments .attachment').waitFor({ state: 'hidden' })

    await page.fill('#question', 'QRS 波群反映什么？')
    await page.click('#go')
    await secondArrived
    await page.getByRole('button', { name: '停止生成' }).waitFor()
    assert.equal(await page.inputValue('#question'), 'QRS 波群反映什么？')
    await page.getByRole('button', { name: '停止生成' }).click()
    await page.getByRole('heading', { name: '查询未完成' }).waitFor()
    assert.match(await page.locator('#answer').innerText(), /已停止生成，输入内容已保留/)
    assert.equal(await page.inputValue('#question'), 'QRS 波群反映什么？')
    await ready(page)
    assert.equal(streamCalls, 2)
    releaseSecond()
    await page.waitForTimeout(400)
    assert.match(await page.locator('#answer').innerText(), /已停止生成，输入内容已保留/)
    await noOverflow(page)
    await screenshot(page, 'narrow-ask-stream.png')
    assert.deepEqual(log.errors, [])
    consoleResults.push({
      case: 'narrow-ask-stream',
      pageerrors: log.errors,
      consoleErrors: log.consoleErrors,
    })
  } finally {
    releaseSecond?.()
    await page.close()
  }
})

test('管理员评测看板：5 区块、无重复刷新、503 保留旧区块并恢复、导出、空态与无权限（桌面 1440×900）', { timeout: 60000 }, async () => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
  const log = record(page)
  try {
    await login(page, 'browser-test')
    await page.locator('#find-source').waitFor()
    await page.goto(host + '/#admin-eval')
    await page.getByRole('heading', { name: '评测看板', exact: true }).waitFor()
    await page.getByRole('heading', { name: '在线运行', exact: true }).waitFor()
    await page.waitForFunction(() => document.querySelectorAll('.board .panel').length === 5)
    assert.equal(count(log, 'GET', '/api/admin/evaluation/dashboard'), 1)
    for (const heading of ['在线运行', 'LangGraph 节点耗时', '独立多跳对照', 'Langfuse 离线评分', '评测历史']) {
      assert.equal(await page.getByRole('heading', { name: heading, exact: true }).count(), 1)
    }
    assert.equal(await page.locator('.metric').count(), 6)
    assert.match(await page.locator('.board').innerText(), /独立多跳 v2 唯一路径对照/)

    const refreshed = page.waitForResponse(
      (response) => new URL(response.url()).pathname === '/api/admin/evaluation/dashboard',
    )
    await page.getByRole('button', { name: '刷新' }).click()
    assert.equal((await refreshed).status(), 200)
    await page.waitForFunction(() => !document.querySelector('.board .heading button')?.disabled)
    await page.waitForTimeout(200)
    assert.equal(count(log, 'GET', '/api/admin/evaluation/dashboard'), 2, '刷新只请求一次')

    await page.route(host + '/api/admin/evaluation/dashboard', (route) =>
      route.fulfill({ status: 503, json: { detail: '评测看板暂时不可用' } }),
    )
    const failed = page.waitForResponse(
      (response) => new URL(response.url()).pathname === '/api/admin/evaluation/dashboard',
    )
    await page.getByRole('button', { name: '刷新' }).click()
    assert.equal((await failed).status(), 503)
    await page.locator('.board .error').filter({ hasText: '评测看板暂时不可用' }).waitFor()
    assert.equal(await page.locator('.board .panel:not(.error)').count(), 5, '刷新失败保留上一次成功区块')
    assert.match(await page.locator('.board').innerText(), /独立多跳 v2 唯一路径对照/)
    assert.equal(count(log, 'GET', '/api/admin/evaluation/dashboard'), 3)
    await screenshot(page, 'desktop-admin-eval-refresh-503.png')
    await page.unrouteAll()

    const retried = page.waitForResponse(
      (response) => new URL(response.url()).pathname === '/api/admin/evaluation/dashboard',
    )
    await page.locator('.board .error').getByRole('button', { name: '重试' }).click()
    assert.equal((await retried).status(), 200)
    await page.locator('.board .error').waitFor({ state: 'hidden' })
    await page.locator('#notice').waitFor({ state: 'hidden' })
    assert.equal(await page.locator('.board .panel').count(), 5)
    assert.equal(count(log, 'GET', '/api/admin/evaluation/dashboard'), 4)
    await screenshot(page, 'desktop-admin-eval.png')

    const reportResponse = page.waitForResponse(
      (response) => new URL(response.url()).pathname === '/api/admin/evaluation/report',
    )
    const [jsonDownload] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: '导出 JSON' }).click(),
    ])
    assert.equal((await reportResponse).status(), 200)
    assert.equal(jsonDownload.suggestedFilename(), 'heartqa-independent-report.json')

    const csvResponse = page.waitForResponse(
      (response) => new URL(response.url()).pathname === '/api/admin/evaluation/export.csv',
    )
    const [csvDownload] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: '导出 CSV' }).click(),
    ])
    assert.equal((await csvResponse).status(), 200)
    assert.equal(csvDownload.suggestedFilename(), 'heartqa-independent-cases.csv')

    const emptyDashboard = {
      generated_at: '2026-12-21T00:00:00+00:00',
      online: { available: false, status: 'disabled', total: 0 },
      offline: {
        report: { available: false, latest: null, history: [] },
        scores: { available: false, status: 'disabled', scores: [] },
      },
      privacy: '看板不读取用户问题、回答正文、附件、提示词或引用全文。',
    }
    await page.route(host + '/api/admin/evaluation/dashboard', (route) =>
      route.fulfill({ status: 200, json: emptyDashboard }),
    )
    await page.getByRole('button', { name: '刷新' }).click()
    await page.getByText('尚未生成独立多跳评测报告').waitFor()
    assert.equal(await page.locator('.board .panel').count(), 5)
    assert.match(await page.locator('.board').innerText(), /未连接到本机 Langfuse/)
    assert.match(await page.locator('.board').innerText(), /Langfuse 未连接，节点统计暂不可用/)
    assert.match(await page.locator('.board').innerText(), /暂无离线评分，或 Langfuse 未连接/)
    assert.match(await page.locator('.board').innerText(), /暂无历史记录/)
    assert.equal(await page.getByRole('button', { name: '导出 JSON' }).isDisabled(), true)
    assert.equal(await page.getByRole('button', { name: '导出 CSV' }).isDisabled(), true)
    assert.equal(await page.locator('.metric b').filter({ hasText: '—' }).count() > 0, true)
    await screenshot(page, 'desktop-admin-eval-empty.png')
    await page.unrouteAll()

    const registered = await fetch(host + '/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'member-' + randomBytes(4).toString('hex'), password }),
    })
    assert.equal(registered.status, 201)
    const memberToken = (await registered.json()).access_token
    assert.equal(
      (await fetch(host + '/api/admin/evaluation/dashboard')).status,
      401,
    )
    assert.equal(
      (
        await fetch(host + '/api/admin/evaluation/dashboard', {
          headers: { Authorization: 'Bearer ' + memberToken },
        })
      ).status,
      403,
    )
    assert.equal(
      (
        await fetch(host + '/api/admin/evaluation/export.csv', {
          headers: { Authorization: 'Bearer ' + memberToken },
        })
      ).status,
      403,
    )
    await noOverflow(page)
    assert.deepEqual(log.errors, [])
    consoleResults.push({
      case: 'desktop-admin-eval',
      pageerrors: log.errors,
      consoleErrors: log.consoleErrors,
    })
  } finally {
    await page.close()
  }

  const member = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
  const memberLog = record(member)
  try {
    const username = 'reader-' + randomBytes(4).toString('hex')
    const registered = await fetch(host + '/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    })
    assert.equal(registered.status, 201)
    await login(member, username)
    await member.locator('.save-choice').waitFor()
    await member.goto(host + '/#admin-eval')
    await member.locator('#qa').waitFor()
    assert.equal(await member.locator('.board').count(), 0)
    assert.equal(
      await member.locator('#sidebar').getByRole('link', { name: '评测看板', exact: true }).count(),
      0,
    )
    assert.equal(count(memberLog, 'GET', '/api/admin/evaluation/dashboard'), 0)
    assert.deepEqual(memberLog.errors, [])
    await screenshot(member, 'desktop-member-denied.png')
    consoleResults.push({
      case: 'desktop-member-denied',
      pageerrors: memberLog.errors,
      consoleErrors: memberLog.consoleErrors,
    })
  } finally {
    await member.close()
  }
})

test('管理员评测看板：窄屏 390×844 无横向溢出', { timeout: 45000 }, async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  const log = record(page)
  try {
    await login(page, 'browser-test')
    await page.locator('#find-source').waitFor()
    await page.goto(host + '/#admin-eval')
    await page.getByRole('heading', { name: '评测看板', exact: true }).waitFor()
    await page.waitForFunction(() => document.querySelectorAll('.board .panel').length === 5)
    await noOverflow(page)
    await screenshot(page, 'narrow-admin-eval.png')
    assert.deepEqual(log.errors, [])
    consoleResults.push({
      case: 'narrow-admin-eval',
      pageerrors: log.errors,
      consoleErrors: log.consoleErrors,
    })
  } finally {
    await page.close()
  }
})