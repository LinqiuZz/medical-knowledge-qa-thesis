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
const testDirectory = mkdtempSync(join(tmpdir(), 'heartqa-idempotency-'))
const KEY_PATTERN = /^[A-Za-z0-9_.:-]{1,128}$/
const env = {
  ...process.env,
  ECG_DB: join(testDirectory, 'knowledge.sqlite3'),
  ECG_SEED_PROFILE: 'core',
  LINGSHU_API_KEY: 'dummy',
  NEO4J_URI: '',
  ECG_GRAPH_SCOPE: 'heartqa-idempotency-' + randomBytes(16).toString('hex'),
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

function questionOf(request) {
  try {
    const body = request.postDataJSON()
    return body && typeof body.question === 'string' ? body.question : null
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

async function openAsk() {
  const page = await browser.newPage({ viewport: { width: 1280, height: 1000 } })
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  const seen = track(page)
  const initial = page.waitForResponse(
    (response) =>
      response.url().endsWith('/api/qa') && response.request().method() === 'POST',
  )
  await page.goto(host + '/#ask')
  await page.waitForSelector('#qa')
  assert.equal((await initial).status(), 200)
  await ready(page)
  return { page, seen, errors }
}

async function useExtractive(page) {
  await page.locator('#options summary').click()
  await page.selectOption('#generator', 'extract')
  await page.locator('#options summary').click()
}

function streamBody(answer) {
  const result = {
    status: 'answered',
    answer,
    claims: [],
    citations: [],
    references: [],
    trace: { selected: 'rag', generator: 'extract', entities: [], paths: [], elapsed_ms: 12 },
  }
  return [
    { type: 'stage', stage: 'answer' },
    { type: 'delta', section: 'answer', text: answer },
    { type: 'result', data: result },
  ]
    .map((event) => 'data: ' + JSON.stringify(event) + '\n\n')
    .join('')
}

test('manual question carries a fresh key and plain transport failure reconnects with the same key', async () => {
  const { page, seen, errors } = await openAsk()
  try {
    const initial = seen.filter((item) => item.url.endsWith('/api/qa'))
    assert.equal(initial.length, 1)
    assert.match(initial[0].key || '', KEY_PATTERN)
    const initialKey = initial[0].key
    await useExtractive(page)

    const question = 'P 波反映什么？'
    let attempts = 0
    await page.route('**/api/qa', async (route) => {
      const request = route.request()
      if (request.method() !== 'POST' || questionOf(request) !== question) return route.continue()
      attempts++
      if (attempts === 1) return route.abort('failed')
      return route.continue()
    })
    await page.fill('#question', question)
    const done = page.waitForResponse(
      (response) =>
        response.url().endsWith('/api/qa') &&
        response.request().method() === 'POST' &&
        questionOf(response.request()) === question &&
        response.status() === 200,
    )
    await page.click('#go')
    assert.equal((await done).status(), 200)
    await page.locator('.answer-card').first().waitFor()
    await ready(page)
    const asked = seen.filter((item) => item.question === question)
    assert.equal(asked.length, 2)
    assert.equal(attempts, 2)
    assert.match(asked[0].key || '', KEY_PATTERN)
    assert.equal(asked[0].key, asked[1].key)
    assert.notEqual(asked[0].key, initialKey)
    const firstKey = asked[0].key

    const secondQuestion = '心电图记录的是什么信号？'
    await page.fill('#question', secondQuestion)
    const secondDone = page.waitForResponse(
      (response) =>
        response.url().endsWith('/api/qa') &&
        response.request().method() === 'POST' &&
        questionOf(response.request()) === secondQuestion &&
        response.status() === 200,
    )
    await page.click('#go')
    assert.equal((await secondDone).status(), 200)
    await page.locator('.answer-card').first().waitFor()
    await ready(page)
    const secondAsk = seen.filter((item) => item.question === secondQuestion)
    assert.equal(secondAsk.length, 1)
    assert.match(secondAsk[0].key || '', KEY_PATTERN)
    assert.notEqual(secondAsk[0].key, firstKey)

    for (const item of seen) {
      if (item.url.includes('/api/qa')) continue
      assert.equal(item.key, null, item.url)
    }
    for (const item of seen) {
      if (!item.url.includes('/api/qa')) continue
      assert.match(item.key || '', KEY_PATTERN, item.url)
    }
    assert.deepEqual(errors, [])
  } finally {
    await page.close()
  }
})

test('streaming never replays once any SSE event arrived', async () => {
  const { page, seen, errors } = await openAsk()
  try {
    const question = '流式事件后断线不得重放'
    let requests = 0
    const keys = []
    await page.route('**/api/qa/stream', async (route) => {
      requests++
      keys.push(route.request().headers()['idempotency-key'] || null)
      if (requests > 1) {
        return route.fulfill({
          status: 200,
          headers: { 'content-type': 'text/event-stream' },
          body: streamBody('不应出现的重放答案'),
        })
      }
      const body =
        'data: ' + JSON.stringify({ type: 'stage', stage: 'retrieval' }) + '\n\n' +
        'data: ' + JSON.stringify({ type: 'delta', section: 'answer', text: '半句' }) + '\n\n'
      await route.fulfill({
        status: 200,
        headers: { 'content-type': 'text/event-stream' },
        body,
      })
    })
    await page.fill('#question', question)
    await page.click('#go')
    await page.getByText('回答流在结束事件前中断，本次回答未完成，请重试。').waitFor()
    await page.waitForTimeout(400)
    assert.equal(requests, 1)
    assert.match(keys[0] || '', KEY_PATTERN)
    assert.equal(await page.locator('.answer-card').count(), 0)
    const asked = seen.filter((item) => item.question === question)
    assert.equal(asked.length, 1)
    assert.equal(asked[0].url.endsWith('/api/qa/stream'), true)
    assert.deepEqual(errors, [])
  } finally {
    await page.close()
  }
})

test('user stop aborts a stream and is never replayed', async () => {
  const { page, seen, errors } = await openAsk()
  try {
    const question = '用户主动停止不得重放'
    let requests = 0
    let release
    const hold = new Promise((done) => {
      release = done
    })
    await page.route('**/api/qa/stream', async (route) => {
      requests++
      await hold
      await route
        .fulfill({
          status: 200,
          headers: { 'content-type': 'text/event-stream' },
          body: streamBody('不应出现的停止后答案'),
        })
        .catch(() => {})
    })
    await page.fill('#question', question)
    await page.click('#go')
    const stop = page.getByRole('button', { name: '停止生成' })
    await stop.waitFor()
    await stop.click()
    await page.getByText('已停止生成，输入内容已保留。').waitFor()
    await page.waitForTimeout(500)
    assert.equal(requests, 1)
    assert.equal(await page.locator('.answer-card').count(), 0)
    const asked = seen.filter((item) => item.question === question)
    assert.equal(asked.length, 1)
    assert.match(asked[0].key || '', KEY_PATTERN)
    release()
    await page.waitForTimeout(100)
    assert.deepEqual(errors, [])
  } finally {
    await page.close()
  }
})

test('a stream cut before any SSE event retries once with the same key', async () => {
  const { page, seen, errors } = await openAsk()
  try {
    const question = '流式尚未收到事件时同键重连'
    let requests = 0
    const keys = []
    await page.route('**/api/qa/stream', async (route) => {
      requests++
      keys.push(route.request().headers()['idempotency-key'] || null)
      if (requests === 1) {
        return route.fulfill({
          status: 200,
          headers: { 'content-type': 'text/event-stream' },
          body: '',
        })
      }
      return route.fulfill({
        status: 200,
        headers: { 'content-type': 'text/event-stream' },
        body: streamBody('流式重试答案'),
      })
    })
    await page.fill('#question', question)
    await page.click('#go')
    await page.locator('.answer-card .answer').filter({ hasText: '流式重试答案' }).waitFor()
    await ready(page)
    assert.equal(requests, 2)
    assert.match(keys[0] || '', KEY_PATTERN)
    assert.equal(keys[0], keys[1])
    const asked = seen.filter((item) => item.question === question)
    assert.equal(asked.length, 2)
    assert.equal(asked[0].key, asked[1].key)
    assert.deepEqual(errors, [])
  } finally {
    await page.close()
  }
})

test('a lost response retries the same key, gets 409 without a second model send, and manual re-ask gets a new key', async () => {
  const { page, seen, errors } = await openAsk()
  try {
    await useExtractive(page)
    const question = '已受理但响应丢失时的重复保护'
    const keys = []
    const statuses = []
    let requests = 0
    await page.route('**/api/qa', async (route) => {
      const request = route.request()
      if (request.method() !== 'POST' || questionOf(request) !== question) return route.continue()
      requests++
      const key = request.headers()['idempotency-key'] || null
      keys.push(key)
      if (requests === 1) {
        // The server accepts and processes the question, but the browser never sees the response.
        const accepted = await fetch(host + '/api/qa', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-HeartQA': request.headers()['x-heartqa'] || 'guest',
            'Idempotency-Key': key || '',
          },
          body: request.postData(),
        })
        statuses.push(accepted.status)
        await accepted.text()
        return route.abort('failed')
      }
      const response = await route.fetch()
      statuses.push(response.status())
      return route.fulfill({ response })
    })
    await page.fill('#question', question)
    await page.click('#go')
    await page.getByText('该请求已受理，请勿重复提交。').waitFor()
    await page.waitForTimeout(300)
    assert.equal(requests, 2)
    assert.deepEqual(statuses, [200, 409])
    assert.match(keys[0] || '', KEY_PATTERN)
    assert.equal(keys[0], keys[1])
    assert.equal(await page.locator('.answer-card').count(), 0)

    const retried = page.waitForResponse(
      (response) =>
        response.url().endsWith('/api/qa') &&
        response.request().method() === 'POST' &&
        questionOf(response.request()) === question &&
        response.status() === 200,
    )
    await page.getByRole('button', { name: '重新查询' }).click()
    assert.equal((await retried).status(), 200)
    await page.locator('.answer-card').first().waitFor()
    await ready(page)
    assert.equal(requests, 3)
    assert.deepEqual(statuses, [200, 409, 200])
    assert.match(keys[2] || '', KEY_PATTERN)
    assert.notEqual(keys[2], keys[0])
    const asked = seen.filter((item) => item.question === question)
    assert.equal(asked.length, 3)
    assert.equal(asked[0].key, asked[1].key)
    assert.equal(asked[2].key, keys[2])
    assert.deepEqual(errors, [])
  } finally {
    await page.close()
  }
})
