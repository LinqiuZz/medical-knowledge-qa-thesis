import assert from 'node:assert/strict'
import test from 'node:test'

globalThis.window = { addEventListener() {} }
globalThis.BroadcastChannel = undefined
const redirects = []
globalThis.location = { replace: (url) => redirects.push(url) }

const {
  createScope,
  createSseParser,
  parseRetryAfter,
  retryDelay,
  sleep,
  withRetries,
  readSse,
  isTransient,
} = await import('../../frontend/src/request.js')
const {
  api,
  download,
  authorize,
  account,
  refresh,
  health,
  catalog,
  catalogLoaded,
  catalogError,
  loadCatalog,
} = await import('../../frontend/src/service.js')

const encoder = new TextEncoder()
const session = (name) => authorize({ marker: name, account: { username: name } }, false)
const eventLine = (event, eol = '\n') => 'data: ' + JSON.stringify(event) + eol + eol

function streamResponse(chunks, { status = 200, headers = {} } = {}) {
  const stream = new ReadableStream({
    start(controller) {
      for (const chunk of chunks) {
        controller.enqueue(typeof chunk === 'string' ? encoder.encode(chunk) : chunk)
      }
      controller.close()
    },
  })
  return new Response(stream, {
    status,
    headers: { 'content-type': 'text/event-stream', ...headers },
  })
}

function brokenBody(chunks, error) {
  let index = 0
  return new ReadableStream({
    pull(controller) {
      if (index < chunks.length) controller.enqueue(encoder.encode(chunks[index++]))
      else controller.error(error)
    },
  })
}

test('SSE parser accepts LF, CRLF and CR with arbitrary chunk boundaries', () => {
  const events = [
    { type: 'stage', stage: 'retrieval' },
    { type: 'delta', section: 'answer', text: 'P 波' },
    { type: 'delta', section: 'answer', text: '反映心房除极。' },
    { type: 'result', data: { answer: 'P 波反映心房除极。' } },
  ]
  for (const eol of ['\n', '\r\n', '\r']) {
    const wire = events.map((event) => eventLine(event, eol)).join('')
    for (let cut = 1; cut < wire.length; cut += 7) {
      const seen = []
      const parser = createSseParser((message) => seen.push(JSON.parse(message.data)))
      parser.push(wire.slice(0, cut))
      parser.push(wire.slice(cut))
      parser.end()
      assert.deepEqual(seen, events, `split at ${cut}`)
    }
    const oneByOne = []
    const parser = createSseParser((message) => oneByOne.push(JSON.parse(message.data)))
    for (const character of wire) parser.push(character)
    parser.end()
    assert.deepEqual(oneByOne, events)
  }
})

test('SSE parser handles comments, optional space and multi-line data', () => {
  const seen = []
  const parser = createSseParser((message) => seen.push(message))
  parser.push(': keepalive\n')
  parser.push('data:{"type":"stage"\n')
  parser.push('data: ,"stage":"retrieval"}\n')
  parser.push('\n')
  parser.end()
  assert.equal(seen.length, 1)
  assert.equal(seen[0].data, '{"type":"stage"\n,"stage":"retrieval"}')
  assert.equal(seen[0].event, 'message')
})

test('SSE parser does not dispatch a trailing event without a blank line', () => {
  const seen = []
  const parser = createSseParser((message) => seen.push(message))
  parser.push('data: {"type":"result","data":{}}\n')
  parser.end()
  assert.equal(seen.length, 0)
})

test('SSE parser ignores a leading BOM and does not leak retry or event fields across frames', () => {
  const seen = []
  const parser = createSseParser((message) => seen.push(message))
  parser.push('\ufeffdata: {"a":1}\r\n\r\n')
  parser.push('retry: 5000\nevent: custom\n\n')
  parser.push('data: {"b":2}\n\n')
  parser.end()
  assert.deepEqual(seen, [
    { event: 'message', data: '{"a":1}' },
    { event: 'message', data: '{"b":2}' },
  ])
})

test('an SSE error event without a status falls back to a retryable 500', async () => {
  session('session-error-no-status')
  globalThis.fetch = async () =>
    streamResponse([eventLine({ type: 'error', detail: '问答处理失败，请重试。' })])
  await assert.rejects(
    api('/api/qa/stream', {}, 'POST', { receive() {} }),
    (error) =>
      error.status === 500 && isTransient(error) && /问答处理失败/.test(error.message),
  )
})

test('api keeps POST JSON behavior when a compare call passes a null options argument', async () => {
  session('session-compare')
  let captured
  globalThis.fetch = async (path, options) => {
    captured = { path, options }
    return Response.json({ rag: { status: 'answered' }, sag: { status: 'answered' } })
  }
  const payload = { question: 'P 波反映什么？', mode: 'auto' }
  const expected = { rag: { status: 'answered' }, sag: { status: 'answered' } }
  assert.deepEqual(await api('/api/qa/compare', payload, undefined, null), expected)
  assert.equal(captured.path, '/api/qa/compare')
  assert.equal(captured.options.method, 'POST')
  assert.equal(captured.options.headers['Content-Type'], 'application/json')
  assert.equal(captured.options.headers['X-HeartQA'], 'session-compare')
  assert.deepEqual(JSON.parse(captured.options.body), payload)
  assert.equal('signal' in captured.options, false)
})

test('api consumes a fragmented SSE stream and returns only the terminal result', async () => {
  session('session-stream')
  const received = []
  const result = { answer: 'P 波反映心房除极。' }
  const events = [
    { type: 'stage', stage: 'retrieval' },
    { type: 'delta', section: 'answer', text: 'P 波' },
    { type: 'delta', section: 'answer', text: '反映心房除极。' },
    { type: 'reset', section: 'answer' },
    { type: 'delta', section: 'answer', text: '最终正文' },
    { type: 'result', data: result },
  ]
  const wire = events.map((event) => eventLine(event, '\r\n')).join('')
  const chunks = []
  for (let i = 0; i < wire.length; i += 3) chunks.push(wire.slice(i, i + 3))
  globalThis.fetch = async () => streamResponse(chunks)
  const answer = await api('/api/qa/stream', {}, 'POST', {
    receive: (event) => received.push(event),
  })
  assert.deepEqual(answer, result)
  assert.deepEqual(received, events.slice(0, 5))
})

test('an SSE stream that ends without a terminal event is not a success', async () => {
  session('session-incomplete')
  const received = []
  globalThis.fetch = async () =>
    streamResponse([
      eventLine({ type: 'delta', section: 'answer', text: '未完成的正文' }),
    ])
  await assert.rejects(
    api('/api/qa/stream', {}, 'POST', { receive: (event) => received.push(event) }),
    (error) => error.code === 'stream_incomplete' && /结束事件/.test(error.message),
  )
  assert.equal(received.length, 1)
})

test('a done event without a result is not a success and error events carry retry data', async () => {
  session('session-error-event')
  globalThis.fetch = async () =>
    streamResponse([
      eventLine({ type: 'stage', stage: 'retrieval' }),
      eventLine({ type: 'done' }),
    ])
  await assert.rejects(api('/api/qa/stream', {}, 'POST', { receive() {} }), {
    code: 'stream_incomplete',
  })
  globalThis.fetch = async () =>
    streamResponse([
      eventLine({ type: 'stage', stage: 'retrieval' }),
      eventLine({
        type: 'error',
        status: 429,
        detail: '请求过于频繁，请稍后重试。',
        retry_after: '7',
      }),
    ])
  await assert.rejects(
    api('/api/qa/stream', {}, 'POST', { receive() {} }),
    (error) =>
      error.status === 429 &&
      error.retryAfterMs === 7000 &&
      /7 秒后重试/.test(error.message),
  )
})

test('429 HTTP responses keep the wait hint and validation errors keep their fields', async () => {
  session('session-429')
  globalThis.fetch = async () =>
    new Response(JSON.stringify({ detail: '请求过于频繁，请稍后重试。' }), {
      status: 429,
      headers: { 'Retry-After': '5' },
    })
  await assert.rejects(
    api('/api/qa', {}),
    (error) =>
      error.status === 429 && error.retryAfterMs === 5000 && /5 秒后重试/.test(error.message),
  )
  globalThis.fetch = async () =>
    Response.json(
      { detail: [{ loc: ['body', 'article', 'passages', 0, 'summary'], type: 'missing' }] },
      { status: 422 },
    )
  await assert.rejects(api('/api/revisions', {}), {
    status: 422,
    message: /段落 · 1 · 中文摘要/,
  })
  globalThis.fetch = async () =>
    Response.json({ detail: { message: '别名对应多个条目', entities: ['PW', 'QT'] } }, { status: 409 })
  await assert.rejects(api('/api/wiki/term', {}), {
    status: 409,
    message: '别名对应多个条目',
    entities: ['PW', 'QT'],
  })
})

test('a late 401 cannot clear a newer session or redirect the page', async () => {
  session('session-old')
  redirects.length = 0
  globalThis.fetch = async () => {
    session('session-new')
    return Response.json({ detail: '登录已失效，请重新登录' }, { status: 401 })
  }
  await assert.rejects(api('/api/history'), { status: 401 })
  assert.equal(account.value.username, 'session-new')
  assert.equal(redirects.length, 0)

  session('session-current')
  globalThis.fetch = async () =>
    Response.json({ detail: '登录已失效，请重新登录' }, { status: 401 })
  await assert.rejects(api('/api/history'), { status: 401 })
  assert.equal(account.value, null)
  assert.equal(redirects.pop(), '/#login')
})

test('SSE 401 keeps a newer session and clears the session that sent it', async () => {
  for (const switching of [true, false]) {
    session('stream-sender')
    redirects.length = 0
    globalThis.fetch = async () => {
      if (switching) session('new-stream-session')
      return streamResponse([
        eventLine({ type: 'error', status: 401, detail: '登录已失效' }),
      ])
    }
    await assert.rejects(api('/api/qa/stream', {}, 'POST', { receive() {} }), { status: 401 })
    assert.equal(account.value?.username, switching ? 'new-stream-session' : undefined)
    assert.deepEqual(redirects, switching ? [] : ['/#login'])
  }
})

test('download 401 keeps a newer session and clears the session that sent it', async () => {
  for (const switching of [true, false]) {
    session('download-sender')
    redirects.length = 0
    globalThis.fetch = async () => {
      if (switching) session('new-download-session')
      return Response.json({ detail: '登录已失效' }, { status: 401 })
    }
    await assert.rejects(download('/api/history/export', 'history.json'), { status: 401 })
    assert.equal(account.value?.username, switching ? 'new-download-session' : undefined)
    assert.deepEqual(redirects, switching ? [] : ['/#login'])
  }
})

test('a 401 response whose body read breaks still applies the stale-session guard', async () => {
  for (const call of [
    () => api('/api/history'),
    () => download('/api/history/export', 'history.json'),
  ]) {
    for (const switching of [true, false]) {
      session('broken-401-sender')
      redirects.length = 0
      globalThis.fetch = async () => {
        if (switching) session('broken-401-new')
        return new Response(brokenBody(['{"detail":'], new TypeError('network error')), {
          status: 401,
          headers: { 'content-type': 'application/json' },
        })
      }
      const error = await call().then(
        (value) => assert.fail(`expected the broken 401 body to reject, got ${JSON.stringify(value)}`),
        (failure) => failure,
      )
      assert.equal(error.status, 0)
      assert.equal(error.network, true)
      assert.equal(account.value?.username, switching ? 'broken-401-new' : undefined)
      assert.deepEqual(redirects, switching ? [] : ['/#login'])
    }
  }
})

test('API and download translate fetch rejection into a retryable network error', async () => {
  globalThis.fetch = async () => { throw new TypeError('Failed to fetch') }
  const networkError = { status: 0, network: true, message: /网络/ }
  await assert.rejects(api('/api/history'), networkError)
  await assert.rejects(download('/api/history/export', 'history.json'), networkError)
})

test('an SSE connection that breaks after events becomes a retryable network error', async () => {
  session('session-stream-drop')
  const received = []
  globalThis.fetch = async () =>
    new Response(
      brokenBody([eventLine({ type: 'stage', stage: 'retrieval' })], new TypeError('network error')),
      { status: 200, headers: { 'content-type': 'text/event-stream' } },
    )
  const error = await api('/api/qa/stream', {}, 'POST', {
    receive: (event) => received.push(event),
  }).then(
    (value) => assert.fail(`expected the interrupted stream to reject, got ${JSON.stringify(value)}`),
    (failure) => failure,
  )
  assert.deepEqual(received, [{ type: 'stage', stage: 'retrieval' }])
  assert.equal(error.status, 0)
  assert.equal(error.network, true)
  assert.match(error.message, /网络/)
  assert.equal(error.cause?.name, 'TypeError')
  assert.equal(isTransient(error), true)
})

test('a JSON body read failure is a retryable network error instead of an empty object', async () => {
  session('session-json-drop')
  globalThis.fetch = async () =>
    new Response(brokenBody(['{"answer":"P 波'], new TypeError('network error')), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    })
  const error = await api('/api/history').then(
    (value) => assert.fail(`expected the broken response body to reject, got ${JSON.stringify(value)}`),
    (failure) => failure,
  )
  assert.equal(error.status, 0)
  assert.equal(error.network, true)
  assert.match(error.message, /网络/)
  assert.equal(error.cause?.name, 'TypeError')
  assert.equal(isTransient(error), true)
})

test('a download body read failure becomes a retryable network error', async () => {
  globalThis.fetch = async () =>
    new Response(brokenBody(['partial archive'], new TypeError('network error')), { status: 200 })
  const error = await download('/api/history/export', 'history.json').then(
    (value) => assert.fail(`expected the broken download body to reject, got ${JSON.stringify(value)}`),
    (failure) => failure,
  )
  assert.equal(error.status, 0)
  assert.equal(error.network, true)
  assert.match(error.message, /网络/)
  assert.equal(error.cause?.name, 'TypeError')
  assert.equal(isTransient(error), true)
})

test('a malformed success response is not swallowed as an empty object or a network error', async () => {
  session('session-invalid-json')
  globalThis.fetch = async () =>
    new Response('{"answer":', { status: 200, headers: { 'content-type': 'application/json' } })
  const error = await api('/api/history').then(
    (value) => assert.fail(`expected malformed JSON to reject, got ${JSON.stringify(value)}`),
    (failure) => failure,
  )
  assert.equal(error.code, 'invalid_response')
  assert.equal(error.status, 200)
  assert.notEqual(error.network, true)
  assert.match(error.message, /无法识别/)
  assert.equal(isTransient(error), false)
})

test('a non-JSON HTTP error keeps its status instead of becoming a network error', async () => {
  session('session-html-error')
  globalThis.fetch = async () =>
    new Response('<html>Bad Gateway</html>', {
      status: 502,
      headers: { 'content-type': 'text/html' },
    })
  const apiError = await api('/api/history').then(
    (value) => assert.fail(`expected the HTTP error to reject, got ${JSON.stringify(value)}`),
    (failure) => failure,
  )
  assert.equal(apiError.status, 502)
  assert.notEqual(apiError.network, true)
  assert.match(apiError.message, /请求失败/)
  assert.equal(isTransient(apiError), true)
  globalThis.fetch = async () =>
    new Response('Bad Gateway', { status: 502, headers: { 'content-type': 'text/plain' } })
  const downloadError = await download('/api/history/export', 'history.json').then(
    (value) => assert.fail(`expected the download error to reject, got ${JSON.stringify(value)}`),
    (failure) => failure,
  )
  assert.equal(downloadError.status, 502)
  assert.notEqual(downloadError.network, true)
  assert.match(downloadError.message, /导出失败/)
})

test('aborting a request or a body reader rejects with AbortError', async () => {
  session('session-abort')
  const controller = new AbortController()
  globalThis.fetch = (_, options) =>
    new Promise((_, reject) =>
      options.signal.addEventListener(
        'abort',
        () => reject(Object.assign(new Error('aborted'), { name: 'AbortError' })),
        { once: true },
      ),
    )
  const pending = api('/api/ready', undefined, undefined, { signal: controller.signal })
  controller.abort()
  await assert.rejects(pending, { name: 'AbortError' })

  const streaming = new AbortController()
  globalThis.fetch = async () =>
    streamResponse([eventLine({ type: 'delta', section: 'answer', text: 'x' })])
  const reader = new ReadableStream({
    start(controller) {
      controller.enqueue(encoder.encode(eventLine({ type: 'delta', section: 'answer', text: 'x' })))
    },
  })
  globalThis.fetch = async () => new Response(reader, { status: 200 })
  const running = api('/api/qa/stream', {}, 'POST', {
    signal: streaming.signal,
    receive() {},
  })
  setTimeout(() => streaming.abort(), 5)
  await assert.rejects(running, { name: 'AbortError' })
})

test('aborting while a JSON response body is being read rejects with AbortError', async () => {
  session('session-abort-json')
  const controller = new AbortController()
  globalThis.fetch = async (_, options) =>
    new Response(
      new ReadableStream({
        start(stream) {
          stream.enqueue(encoder.encode('{"answer":'))
          options.signal.addEventListener(
            'abort',
            () => stream.error(Object.assign(new Error('aborted'), { name: 'AbortError' })),
            { once: true },
          )
        },
      }),
      { status: 200, headers: { 'content-type': 'application/json' } },
    )
  const pending = api('/api/history', undefined, undefined, { signal: controller.signal })
  setTimeout(() => controller.abort(), 5)
  await assert.rejects(pending, { name: 'AbortError' })
})

test('retry waits respect Retry-After and only transient failures retry', async () => {
  let calls = 0
  const waits = []
  const value = await withRetries(
    async (attempt) => {
      calls++
      if (attempt === 1) throw Object.assign(new Error('busy'), { status: 429, retryAfterMs: 1200 })
      if (attempt === 2) throw Object.assign(new Error('offline'), { status: 0 })
      return 'ok'
    },
    {
      attempts: 3,
      base: 30,
      max: 100,
      wait: async (ms) => waits.push(ms),
    },
  )
  assert.equal(value, 'ok')
  assert.equal(calls, 3)
  assert.deepEqual(waits, [1200, 60])

  let rejectedCalls = 0
  await assert.rejects(
    withRetries(
      async () => {
        rejectedCalls++
        throw Object.assign(new Error('invalid'), { status: 422 })
      },
      { attempts: 3, wait: async () => {} },
    ),
    { status: 422 },
  )
  assert.equal(rejectedCalls, 1)

  const aborted = new AbortController()
  await assert.rejects(
    withRetries(
      async () => {
        aborted.abort()
        throw Object.assign(new Error('offline'), { status: 503 })
      },
      { attempts: 3, signal: aborted.signal, wait: async () => {} },
    ),
    { name: 'AbortError' },
  )
  assert.equal(parseRetryAfter('5'), 5000)
  assert.equal(parseRetryAfter('Wed, 21 Oct 2015 07:28:00 GMT', Date.parse('Wed, 21 Oct 2015 07:27:55 GMT')), 5000)
  assert.equal(parseRetryAfter('nonsense'), null)
  assert.equal(retryDelay(2, {}, { base: 100, max: 150 }), 150)
})

test('a request scope cancels older tickets, timers, listeners and disposal', async () => {
  const scope = createScope()
  const channel = scope.channel()
  const first = channel.start()
  assert.equal(first.current(), true)
  const second = channel.start()
  assert.equal(first.signal.aborted, true)
  assert.equal(first.current(), false)
  assert.equal(second.current(), true)
  let fired = 0
  scope.timeout(() => fired++, 500)
  let listened = 0
  let removed = 0
  const target = {
    addEventListener() { listened++ },
    removeEventListener() { removed++ },
  }
  scope.listen(target, 'online', () => {})
  scope.dispose()
  await sleep(10)
  assert.equal(second.signal.aborted, true)
  assert.equal(second.current(), false)
  assert.equal(channel.pending, false)
  assert.equal(fired, 0)
  assert.equal(listened, 1)
  assert.equal(removed, 1)
  const after = channel.start()
  assert.equal(after.current(), false)
})

test('a request scope channel can cancel in-flight work and start a fresh ticket', () => {
  const scope = createScope()
  const channel = scope.channel()
  const first = channel.start()
  assert.equal(channel.pending, true)
  channel.cancel()
  assert.equal(first.signal.aborted, true)
  assert.equal(first.current(), false)
  assert.equal(channel.pending, false)
  const second = channel.start()
  assert.equal(second.current(), true)
  second.end()
  assert.equal(channel.pending, false)
  assert.equal(second.signal.aborted, false)
  const third = channel.start()
  assert.equal(third.current(), true)
  assert.equal(second.current(), false)
  scope.dispose()
  assert.equal(third.signal.aborted, true)
})

test('refresh only loads /health, aborts the previous load and ignores a stale response', async () => {
  session('session-refresh')
  const requests = []
  globalThis.fetch = (path, options) =>
    new Promise((resolve) => {
      requests.push({ path, options, resolve })
    })
  const first = refresh()
  assert.equal(requests.length, 1)
  assert.equal(requests[0].path, '/health')
  const stale = requests.splice(0, 1)[0]
  const second = refresh()
  assert.equal(stale.options.signal.aborted, true)
  assert.equal(requests.length, 1)
  const fresh = requests.splice(0, 1)[0]
  fresh.resolve(Response.json({ ok: true, generation: 'new' }))
  await second
  assert.deepEqual(health.value, { ok: true, generation: 'new' })
  stale.resolve(Response.json({ ok: false, generation: 'old' }))
  await first
  assert.deepEqual(health.value, { ok: true, generation: 'new' })
  // Catalog is loaded on demand and is never part of refresh().
  assert.equal(requests.length, 0)
  const pendingCatalog = loadCatalog()
  assert.equal(requests.length, 1)
  assert.equal(requests[0].path, '/api/wiki')
  requests.shift().resolve(Response.json([{ id: 'NEW', name: '新条目' }]))
  await pendingCatalog
  assert.deepEqual(catalog.value, [{ id: 'NEW', name: '新条目' }])
  assert.equal(catalogLoaded.value, true)
  assert.equal(catalogError.value, '')
})

test('withRetries stops while sleeping when cancelled', async () => {
  const controller = new AbortController()
  let calls = 0
  const pending = withRetries(
    async () => {
      calls++
      throw Object.assign(new Error('busy'), { status: 503 })
    },
    { attempts: 5, signal: controller.signal, wait: sleep, base: 5000, max: 5000 },
  )
  setTimeout(() => controller.abort(), 10)
  await assert.rejects(pending, { name: 'AbortError' })
  assert.equal(calls, 1)
})
