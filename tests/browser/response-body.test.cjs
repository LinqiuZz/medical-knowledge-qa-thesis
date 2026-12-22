const assert = require('node:assert/strict')
const { spawn } = require('node:child_process')
const { randomBytes } = require('node:crypto')
const http = require('node:http')
const { mkdtempSync, rmSync } = require('node:fs')
const { tmpdir } = require('node:os')
const { join, resolve } = require('node:path')
const { createInterface } = require('node:readline')
const { after, before, test } = require('node:test')
const { chromium } = require('playwright')

const checkout = resolve(process.env.HEARTQA_CHECKOUT || join(__dirname, '../..'))
const python = process.env.HEARTQA_PYTHON || 'python'
const testDirectory = mkdtempSync(join(tmpdir(), 'heartqa-response-body-'))
const KEY_PATTERN = /^[A-Za-z0-9_.:-]{1,128}$/
const INVALID_JSON_MESSAGE = '服务返回的数据格式异常，请稍后重试。'
const env = {
  ...process.env,
  ECG_DB: join(testDirectory, 'knowledge.sqlite3'),
  ECG_SEED_PROFILE: 'core',
  LINGSHU_API_KEY: 'dummy',
  NEO4J_URI: '',
  ECG_GRAPH_SCOPE: 'heartqa-response-body-' + randomBytes(16).toString('hex'),
}
delete env.TYPESAFE_API_KEY
delete env.JEV_API_KEY
delete env.WEMM_API_KEY
delete env.QWEN_RERANK_API_KEY
delete env.NEO4J_PASSWORD
for (const name of Object.keys(env)) {
  if (name.startsWith('HEARTQA_USAGE_')) delete env[name]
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

let origin
let host
let browser
let server
let exit
let proxy

function questionOf(request) {
  try {
    const body = request.postDataJSON()
    return body && typeof body.question === 'string' ? body.question : null
  } catch {
    return null
  }
}

function questionOfBody(body) {
  try {
    const parsed = JSON.parse(body.toString('utf8'))
    return parsed && typeof parsed.question === 'string' ? parsed.question : null
  } catch {
    return null
  }
}

function track(page) {
  const seen = []
  page.on('request', (request) => {
    if (!request.url().startsWith(host)) return
    seen.push({
      url: request.url(),
      method: request.method(),
      key: request.headers()['idempotency-key'] || null,
      question: questionOf(request),
    })
  })
  return seen
}

// 真实截断：写出声明的完整 Content-Length 和一半响应体后关闭 TCP 连接，
// 浏览器会先收到 200 响应头，再在读取响应体时遇到 net::ERR_CONTENT_LENGTH_MISMATCH。
function writeTruncated(res, body) {
  const buffer = Buffer.isBuffer(body) ? body : Buffer.from(body)
  const cut = Math.max(1, Math.min(buffer.length - 1, Math.floor(buffer.length / 2)))
  res.writeHead(200, {
    'Content-Type': 'application/json',
    'Content-Length': String(buffer.length),
    'Cache-Control': 'no-store',
    Connection: 'close',
  })
  res.write(buffer.subarray(0, cut), () => res.socket.end())
}

// 浏览器指向本代理；代理默认原样转发到 Uvicorn，测试可按需在 TCP 层截断 200 响应体。
function startProxy(targetPort) {
  let fault = null
  let lastQa = null
  const handler = (req, res) => {
    const chunks = []
    req.on('data', (chunk) => chunks.push(chunk))
    req.on('end', async () => {
      const body = Buffer.concat(chunks)
      const info = {
        method: req.method,
        url: req.url,
        headers: req.headers,
        body,
        question: questionOfBody(body),
      }
      try {
        if (fault && (await fault(info, res)) === true) return
      } catch (error) {
        if (!res.headersSent) res.writeHead(500, { 'Content-Type': 'text/plain' })
        res.end(String((error && error.stack) || error))
        return
      }
      const upstream = http.request(
        {
          host: '127.0.0.1',
          port: targetPort,
          path: req.url,
          method: req.method,
          headers: { ...req.headers, host: '127.0.0.1:' + targetPort },
        },
        (upstreamRes) => {
          res.writeHead(upstreamRes.statusCode || 502, upstreamRes.headers)
          if (info.method === 'POST' && info.url.endsWith('/api/qa') && upstreamRes.statusCode === 200) {
            const responseChunks = []
            upstreamRes.on('data', (chunk) => responseChunks.push(chunk))
            upstreamRes.on('end', () => {
              lastQa = Buffer.concat(responseChunks)
            })
          }
          upstreamRes.pipe(res)
        },
      )
      upstream.on('error', (error) => {
        if (!res.headersSent) res.writeHead(502, { 'Content-Type': 'text/plain' })
        res.end(String(error))
      })
      upstream.end(body)
    })
  }
  const proxyServer = http.createServer(handler)
  return new Promise((resolveStart, rejectStart) => {
    proxyServer.once('error', rejectStart)
    proxyServer.listen(0, '127.0.0.1', () => {
      resolveStart({
        port: proxyServer.address().port,
        get lastQa() {
          return lastQa
        },
        setFault(callback) {
          fault = callback
        },
        close: () =>
          new Promise((done) => {
            proxyServer.close(() => done())
            proxyServer.closeAllConnections?.()
          }),
      })
    })
  })
}

before(async () => {
  server = spawn(python, ['-u', '-c', bootstrap], { cwd: checkout, env })
  server.stderr.pipe(process.stderr)
  const stdout = createInterface({ input: server.stdout })
  exit = new Promise((done) => server.once('close', done))
  origin = await new Promise((resolveStart, rejectStart) => {
    server.once('error', rejectStart)
    server.once('exit', (code) => rejectStart(Error(`Boot exited with ${code}`)))
    stdout.once('line', (line) => {
      assert.match(line, /^\d+$/)
      resolveStart('http://127.0.0.1:' + line)
    })
  })
  for (let attempt = 0; attempt < 400; attempt++) {
    if (await fetch(origin + '/health').then((response) => response.ok, () => false)) break
    await new Promise((done) => setTimeout(done, 50))
  }
  const target = new URL(origin)
  proxy = await startProxy(Number(target.port))
  host = 'http://127.0.0.1:' + proxy.port
  browser = await chromium.launch({
    executablePath: process.env.HEARTQA_CHROMIUM || undefined,
  })
})

after(async () => {
  try {
    await browser?.close()
  } finally {
    await proxy?.close()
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

async function openAsk() {
  const page = await browser.newPage({ viewport: { width: 1280, height: 1000 } })
  const errors = []
  const consoleErrors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text())
  })
  const seen = track(page)
  const initial = page.waitForResponse(
    (response) =>
      response.url().endsWith('/api/qa') && response.request().method() === 'POST',
  )
  await page.goto(host + '/#ask')
  await page.waitForSelector('#qa')
  assert.equal((await initial).status(), 200)
  await ready(page)
  for (let attempt = 0; attempt < 100 && !proxy.lastQa; attempt++) {
    await new Promise((done) => setTimeout(done, 10))
  }
  return { page, seen, errors, consoleErrors }
}

async function useExtractive(page) {
  await page.locator('#options summary').click()
  await page.selectOption('#generator', 'extract')
  await page.locator('#options summary').click()
}

function noRenderCrash(consoleErrors) {
  return consoleErrors.filter((text) => /Unhandled error|render function|is not a function|Cannot read/i.test(text))
}

test('a truncated 200 body reconnects once with the same key and keeps the ask page usable', async () => {
  const { page, seen, errors, consoleErrors } = await openAsk()
  try {
    await useExtractive(page)
    const question = '响应体被截断后应当同键重试'
    const initialKey = seen.find((item) => item.url.endsWith('/api/qa'))?.key
    assert.match(initialKey || '', KEY_PATTERN)
    const cached = proxy.lastQa
    assert.ok(cached && cached.length > 2, 'proxy captured a real 200 answer body')
    let truncations = 0
    proxy.setFault((info, res) => {
      if (info.method !== 'POST' || !info.url.endsWith('/api/qa') || info.question !== question)
        return false
      if (truncations) return false
      truncations = 1
      writeTruncated(res, cached)
      return true
    })
    await page.fill('#question', question)
    await page.click('#go')
    await page.locator('.answer-card .answer').first().waitFor({ timeout: 12000 })
    await ready(page)
    const asked = seen.filter((item) => item.question === question)
    assert.equal(truncations, 1)
    assert.equal(asked.length, 2)
    assert.match(asked[0].key || '', KEY_PATTERN)
    assert.equal(asked[0].key, asked[1].key)
    assert.notEqual(asked[0].key, initialKey)
    assert.equal(await page.locator('.ask-page').count(), 1)
    assert.equal(await page.locator('.answer-card').count(), 1)
    assert.ok((await page.locator('.answer-card .answer').first().innerText()).trim().length > 0)
    assert.equal(await page.getByRole('heading', { name: '查询未完成' }).count(), 0)
    assert.deepEqual(errors, [])

    proxy.setFault(null)
    const next = '重试成功后页面仍可继续提问'
    const done = page.waitForResponse(
      (response) =>
        response.url().endsWith('/api/qa') &&
        response.request().method() === 'POST' &&
        questionOf(response.request()) === next &&
        response.status() === 200,
    )
    await page.fill('#question', next)
    await page.click('#go')
    assert.equal((await done).status(), 200)
    await page.locator('.asked h2').filter({ hasText: next }).waitFor({ timeout: 12000 })
    await ready(page)
    const followUp = seen.filter((item) => item.question === next)
    assert.equal(followUp.length, 1)
    assert.match(followUp[0].key || '', KEY_PATTERN)
    assert.notEqual(followUp[0].key, asked[0].key)
    assert.equal(await page.locator('.answer-card').count(), 1)
    assert.deepEqual(errors, [])
    assert.deepEqual(noRenderCrash(consoleErrors), [])
  } finally {
    proxy.setFault(null)
    await page.close()
  }
})

test('a truncated 200 after the server accepted the key shows the 409 detail without retrying again', async () => {
  const { page, seen, errors } = await openAsk()
  try {
    await useExtractive(page)
    const question = '已受理后响应体截断应显示 409'
    let first = true
    proxy.setFault(async (info, res) => {
      if (info.method !== 'POST' || !info.url.endsWith('/api/qa') || info.question !== question)
        return false
      if (!first) return false
      first = false
      // 第一次请求确实到达后端并被受理（同一幂等键），但代理只把 200 响应体的前半段交给浏览器。
      const accepted = await fetch(origin + '/api/qa', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-HeartQA': info.headers['x-heartqa'] || 'guest',
          'Idempotency-Key': info.headers['idempotency-key'] || '',
        },
        body: info.body,
      })
      const text = await accepted.text()
      assert.equal(accepted.status, 200)
      writeTruncated(res, Buffer.from(text))
      return true
    })
    await page.fill('#question', question)
    await page.click('#go')
    await page.getByText('该请求已受理，请勿重复提交。').waitFor({ timeout: 12000 })
    await page.waitForTimeout(400)
    await ready(page)
    const asked = seen.filter((item) => item.question === question)
    assert.equal(asked.length, 2)
    assert.match(asked[0].key || '', KEY_PATTERN)
    assert.equal(asked[0].key, asked[1].key)
    assert.equal(await page.locator('.answer-card').count(), 0)
    assert.equal(await page.locator('.ask-page').count(), 1)
    assert.equal(await page.getByRole('heading', { name: '查询未完成' }).count(), 1)
    assert.deepEqual(errors, [])
  } finally {
    proxy.setFault(null)
    await page.close()
  }
})

test('a 200 response with invalid JSON shows a clear error, does not retry, and keeps the page usable', async () => {
  const { page, seen, errors } = await openAsk()
  try {
    await useExtractive(page)
    const question = '返回非法 JSON 时不得自动重试'
    await page.route('**/api/qa', async (route) => {
      const request = route.request()
      if (request.method() !== 'POST' || questionOf(request) !== question) return route.continue()
      return route.fulfill({
        status: 200,
        headers: { 'content-type': 'application/json' },
        body: '{"status":"answered","answer":"这不是合法的 JSON',
      })
    })
    await page.fill('#question', question)
    await page.click('#go')
    await page.getByText(INVALID_JSON_MESSAGE).waitFor({ timeout: 12000 })
    await page.waitForTimeout(400)
    await ready(page)
    const asked = seen.filter((item) => item.question === question)
    assert.equal(asked.length, 1)
    assert.match(asked[0].key || '', KEY_PATTERN)
    assert.equal(await page.locator('.answer-card').count(), 0)
    assert.equal(await page.locator('.ask-page').count(), 1)
    assert.equal(await page.getByRole('heading', { name: '查询未完成' }).count(), 1)
    assert.deepEqual(errors, [])

    await page.unroute('**/api/qa')
    const next = '非法 JSON 报错后仍可再次提问'
    const done = page.waitForResponse(
      (response) =>
        response.url().endsWith('/api/qa') &&
        response.request().method() === 'POST' &&
        questionOf(response.request()) === next &&
        response.status() === 200,
    )
    await page.fill('#question', next)
    await page.click('#go')
    assert.equal((await done).status(), 200)
    await page.locator('.asked h2').filter({ hasText: next }).waitFor({ timeout: 12000 })
    await page.locator('.answer-card').first().waitFor({ timeout: 12000 })
    await ready(page)
    assert.equal(await page.locator('.answer-card').count(), 1)
    assert.deepEqual(errors, [])
  } finally {
    await page.unroute('**/api/qa')
    await page.close()
  }
})

test('an ordinary HTTP error still shows its detail and is not retried', async () => {
  const { page, seen, errors } = await openAsk()
  try {
    await useExtractive(page)
    const question = '普通 500 错误应展示 detail 且不重试'
    await page.route('**/api/qa', async (route) => {
      const request = route.request()
      if (request.method() !== 'POST' || questionOf(request) !== question) return route.continue()
      return route.fulfill({
        status: 500,
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ detail: '检索服务暂时不可用，请稍后再试。' }),
      })
    })
    await page.fill('#question', question)
    await page.click('#go')
    await page.getByText('检索服务暂时不可用，请稍后再试。').waitFor({ timeout: 12000 })
    await page.waitForTimeout(300)
    await ready(page)
    const asked = seen.filter((item) => item.question === question)
    assert.equal(asked.length, 1)
    assert.match(asked[0].key || '', KEY_PATTERN)
    assert.equal(await page.locator('.answer-card').count(), 0)
    assert.equal(await page.locator('.ask-page').count(), 1)
    assert.deepEqual(errors, [])
  } finally {
    await page.unroute('**/api/qa')
    await page.close()
  }
})

test('a 200 answer with a missing trace or a bare object does not remove the ask page', async () => {
  const { page, seen, errors, consoleErrors } = await openAsk()
  try {
    await useExtractive(page)
    const missingTrace = '返回缺少 trace 的合法 JSON 不得让问答区消失'
    const bare = '返回空对象时问答区仍在'
    const shapes = new Map([
      [
        missingTrace,
        {
          status: 'answered',
          answer: '缺少检索过程的异常响应',
          claims: [],
          citations: [],
          references: [],
        },
      ],
      [bare, {}],
    ])
    await page.route('**/api/qa', async (route) => {
      const request = route.request()
      const question = request.method() === 'POST' ? questionOf(request) : null
      if (!shapes.has(question)) return route.continue()
      return route.fulfill({
        status: 200,
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(shapes.get(question)),
      })
    })
    await page.fill('#question', missingTrace)
    await page.click('#go')
    await page
      .locator('.answer-card .answer')
      .filter({ hasText: '缺少检索过程的异常响应' })
      .waitFor({ timeout: 12000 })
    await ready(page)
    assert.equal(await page.locator('.ask-page').count(), 1)
    assert.equal(await page.locator('.answer-card').count(), 1)
    assert.deepEqual(errors, [])

    await page.fill('#question', bare)
    await page.click('#go')
    await page.locator('.asked h2').filter({ hasText: bare }).waitFor({ timeout: 12000 })
    await ready(page)
    await page.waitForTimeout(200)
    assert.equal(await page.locator('.ask-page').count(), 1)
    assert.equal(await page.locator('#qa').count(), 1)
    assert.equal(await page.locator('.answer-card').count(), 1)
    assert.deepEqual(errors, [])
    assert.deepEqual(noRenderCrash(consoleErrors), [])
    const asked = seen.filter((item) => shapes.has(item.question))
    assert.equal(asked.length, 2)
    assert.match(asked[0].key || '', KEY_PATTERN)
    assert.notEqual(asked[0].key, asked[1].key)
  } finally {
    await page.unroute('**/api/qa')
    await page.close()
  }
})

test('a 200 answer with malformed subanswer attempts, null claim and illegal citations still renders', async () => {
  const { page, seen, errors, consoleErrors } = await openAsk()
  try {
    await useExtractive(page)
    const question = '畸形子答案字段不得中断详情渲染'
    const malformed = {
      status: 'answered',
      answer: '汇总回答',
      claims: [{ text: '汇总声明', citations: ['src.1'] }],
      citations: [
        {
          id: 'src.1',
          source: 'zh_PW',
          title: 'P 波',
          publisher: '测试',
          revision: 'r1',
          text: 'P 波反映心房除极。',
        },
      ],
      trace: {
        selected: 'rag',
        generator: 'extract',
        entities: [],
        paths: [],
        attempts: [{ mode: 'rag', status: 'answered' }],
        elapsed_ms: 8,
      },
      subanswers: [
        {
          question: '畸形子问？',
          answer: '仍应展示的子答案',
          status: 'answered',
          claims: [null, { text: '有效声明', citations: 'bad' }],
          citations: 'bad',
          trace: {
            selected: 'rag',
            generator: 'extract',
            entities: [],
            paths: [],
            attempts: 'oops',
            elapsed_ms: 5,
          },
        },
      ],
    }
    await page.route('**/api/qa', async (route) => {
      const request = route.request()
      if (request.method() !== 'POST' || questionOf(request) !== question) return route.continue()
      return route.fulfill({
        status: 200,
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(malformed),
      })
    })
    await page.fill('#question', question)
    await page.click('#go')
    await page
      .locator('.answer-card .part .answer')
      .filter({ hasText: '仍应展示的子答案' })
      .waitFor({ timeout: 12000 })
    await ready(page)
    assert.equal(await page.locator('.answer-card').count(), 1)
    assert.equal(await page.locator('.answer-card .trace-inner').count(), 1)
    assert.equal(
      (await page.locator('.answer-card .trace-inner').innerText()).includes('oops'),
      false,
    )
    assert.deepEqual(errors, [])
    assert.deepEqual(noRenderCrash(consoleErrors), [])

    await page.setViewportSize({ width: 390, height: 844 })
    await page.locator('.answer-card').waitFor()
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
    assert.equal(await page.locator('.answer-card .trace-inner').count(), 1)
    assert.deepEqual(errors, [])
    assert.deepEqual(noRenderCrash(consoleErrors), [])
    const asked = seen.filter((item) => item.question === question)
    assert.equal(asked.length, 1)
    assert.match(asked[0].key || '', KEY_PATTERN)
  } finally {
    await page.unroute('**/api/qa')
    await page.close()
  }
})
