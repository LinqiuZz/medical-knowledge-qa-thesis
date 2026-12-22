import assert from 'node:assert/strict'
import { test } from 'node:test'

globalThis.window = { addEventListener() {} }
globalThis.BroadcastChannel = undefined
const redirects = []
globalThis.location = { replace: (url) => redirects.push(url) }

const { api, authorize, account } = await import('../../frontend/src/service.js')

const encoder = new TextEncoder()
const session = (name) => authorize({ marker: name, account: { username: name } }, false)
const eventLine = (event) => 'data: ' + JSON.stringify(event) + '\n\n'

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

function installFetch(responder) {
  const calls = []
  globalThis.fetch = async (path, options = {}) => {
    const key = options.headers?.['Idempotency-Key'] ?? null
    calls.push({ path, key })
    return responder(calls.length, path, options)
  }
  return calls
}

const resultEvent = (data) => eventLine({ type: 'result', data })

test('a stream with only [DONE] is sent once and never replays the same key', async () => {
  session('f2-done-only')
  const calls = installFetch(() => streamResponse(['data: [DONE]\n\n']))
  const received = []
  const error = await api('/api/qa/stream', {}, 'POST', { receive: (e) => received.push(e) }, 'q-done').then(
    (value) => assert.fail(`expected stream_incomplete, got ${JSON.stringify(value)}`),
    (failure) => failure,
  )
  assert.equal(error.code, 'stream_incomplete')
  assert.equal(error.reconnect, false)
  assert.equal(calls.length, 1)
  assert.equal(calls[0].key, 'q-done')
  assert.deepEqual(received, [])
})

test('a stream with only a null frame is sent once and never replays the same key', async () => {
  session('f2-null-only')
  const calls = installFetch(() => streamResponse(['data: null\n\n']))
  const error = await api('/api/qa/stream', {}, 'POST', { receive() {} }, 'q-null').then(
    (value) => assert.fail(`expected stream_incomplete, got ${JSON.stringify(value)}`),
    (failure) => failure,
  )
  assert.equal(error.code, 'stream_incomplete')
  assert.equal(error.reconnect, false)
  assert.equal(calls.length, 1)
  assert.equal(calls[0].key, 'q-null')

  // A null frame followed by a real result is still a normal single request.
  const calls2 = installFetch(() =>
    streamResponse(['data: null\n\n', resultEvent({ answer: 'ok' })]),
  )
  const received = []
  const answer = await api(
    '/api/qa/stream',
    {},
    'POST',
    { receive: (e) => received.push(e) },
    'q-null-result',
  )
  assert.deepEqual(answer, { answer: 'ok' })
  assert.equal(calls2.length, 1)
  assert.equal(calls2[0].key, 'q-null-result')
  assert.deepEqual(received, [])
})

test('a primitive JSON frame is still a received frame and does not replay the key', async () => {
  session('f2-primitive')
  const calls = installFetch(() => streamResponse(['data: 123\n\n']))
  const error = await api('/api/qa/stream', {}, 'POST', { receive() {} }, 'q-primitive').then(
    (value) => assert.fail(`expected stream_incomplete, got ${JSON.stringify(value)}`),
    (failure) => failure,
  )
  assert.equal(error.code, 'stream_incomplete')
  assert.equal(error.reconnect, false)
  assert.equal(calls.length, 1)
  assert.equal(calls[0].key, 'q-primitive')
})

test('a receive callback TypeError after a stage frame keeps the error and is not replayed', async () => {
  session('f2-callback')
  const boom = new TypeError('receive callback failed')
  let receivedCount = 0
  const calls = installFetch(() =>
    streamResponse([eventLine({ type: 'stage', stage: 'retrieval' }), resultEvent({ answer: 'x' })]),
  )
  const error = await api(
    '/api/qa/stream',
    {},
    'POST',
    {
      receive() {
        receivedCount++
        throw boom
      },
    },
    'q-callback',
  ).then(
    (value) => assert.fail(`expected the callback error, got ${JSON.stringify(value)}`),
    (failure) => failure,
  )
  assert.equal(error, boom)
  assert.equal(error.name, 'TypeError')
  assert.equal(error.message, 'receive callback failed')
  assert.equal(error.reconnect, false)
  assert.equal(receivedCount, 1)
  assert.equal(calls.length, 1)
  assert.equal(calls[0].key, 'q-callback')
})

test('an error thrown after a received frame is never reconnectable even if it claims to be', async () => {
  session('f2-callback-claims')
  const boom = Object.assign(new Error('render broke'), { reconnect: true })
  const calls = installFetch(() => streamResponse([eventLine({ type: 'delta', text: 'x' })]))
  const error = await api(
    '/api/qa/stream',
    {},
    'POST',
    {
      receive() {
        throw boom
      },
    },
    'q-callback-claims',
  ).then(
    (value) => assert.fail(`expected the callback error, got ${JSON.stringify(value)}`),
    (failure) => failure,
  )
  assert.equal(error, boom)
  assert.equal(error.reconnect, false)
  assert.equal(error.message, 'render broke')
  assert.equal(calls.length, 1)
  assert.equal(calls[0].key, 'q-callback-claims')
})

test('normal result and done streams are not replayed', async () => {
  session('f2-normal')
  const key = 'q-normal'
  const calls = installFetch(() =>
    streamResponse([
      eventLine({ type: 'stage', stage: 'answer' }),
      eventLine({ type: 'delta', section: 'answer', text: '正文' }),
      resultEvent({ answer: '正文' }),
    ]),
  )
  const received = []
  const answer = await api('/api/qa/stream', {}, 'POST', { receive: (e) => received.push(e) }, key)
  assert.deepEqual(answer, { answer: '正文' })
  assert.equal(received.length, 2)
  assert.equal(calls.length, 1)
  assert.equal(calls[0].key, key)

  const doneCalls = installFetch(() =>
    streamResponse([eventLine({ type: 'stage', stage: 'answer' }), eventLine({ type: 'done' })]),
  )
  const doneError = await api('/api/qa/stream', {}, 'POST', { receive() {} }, 'q-done-event').then(
    (value) => assert.fail(`expected stream_incomplete, got ${JSON.stringify(value)}`),
    (failure) => failure,
  )
  assert.equal(doneError.code, 'stream_incomplete')
  assert.equal(doneError.reconnect, false)
  assert.equal(doneCalls.length, 1)
  assert.equal(doneCalls[0].key, 'q-done-event')
})

test('cancel, 401 and malformed stream frames are not replayed', async () => {
  session('f2-controls')
  redirects.length = 0

  // User abort while a stream is open.
  const abortCalls = installFetch(() => {
    let controller
    const body = new ReadableStream({
      start(stream) {
        controller = stream
      },
    })
    return new Response(body, { status: 200, headers: { 'content-type': 'text/event-stream' } })
  })
  const abortController = new AbortController()
  const running = api(
    '/api/qa/stream',
    {},
    'POST',
    { signal: abortController.signal, receive() {} },
    'q-abort',
  )
  setTimeout(() => abortController.abort(), 5)
  await assert.rejects(running, { name: 'AbortError' })
  assert.equal(abortCalls.length, 1)
  assert.equal(abortCalls[0].key, 'q-abort')

  // Plain HTTP 401 clears the sending session and is not retried.
  const http401Calls = installFetch(() =>
    Response.json({ detail: '登录已失效，请重新登录' }, { status: 401 }),
  )
  const http401 = await api('/api/qa/stream', {}, 'POST', { receive() {} }, 'q-401').then(
    (value) => assert.fail(`expected 401, got ${JSON.stringify(value)}`),
    (failure) => failure,
  )
  assert.equal(http401.status, 401)
  assert.equal(http401.reconnect, false)
  assert.equal(http401Calls.length, 1)
  assert.equal(account.value, null)
  assert.deepEqual(redirects, ['/#login'])

  // SSE error event with 401 is not retried.
  session('f2-controls-sse')
  redirects.length = 0
  const sse401Calls = installFetch(() =>
    streamResponse([eventLine({ type: 'error', status: 401, detail: '登录已失效' })]),
  )
  const sse401 = await api('/api/qa/stream', {}, 'POST', { receive() {} }, 'q-sse-401').then(
    (value) => assert.fail(`expected 401, got ${JSON.stringify(value)}`),
    (failure) => failure,
  )
  assert.equal(sse401.status, 401)
  assert.equal(sse401.reconnect, false)
  assert.equal(sse401Calls.length, 1)
  assert.equal(account.value, null)
  assert.deepEqual(redirects, ['/#login'])

  // Malformed JSON frame: clear format error, no retry.
  session('f2-controls-format')
  const formatCalls = installFetch(() => streamResponse(['data: not-json\n\n']))
  const formatError = await api('/api/qa/stream', {}, 'POST', { receive() {} }, 'q-format').then(
    (value) => assert.fail(`expected format error, got ${JSON.stringify(value)}`),
    (failure) => failure,
  )
  assert.match(formatError.message, /无法识别/)
  assert.equal(formatError.reconnect, false)
  assert.equal(formatCalls.length, 1)
  assert.equal(formatCalls[0].key, 'q-format')
})

test('a transport failure before the first event reconnects once with the same key', async () => {
  session('f2-retry-before')
  const key = 'q-retry-before'

  // fetch rejection before any response
  const fetchCalls = installFetch((attempt) => {
    if (attempt === 1) throw new TypeError('Failed to fetch')
    return streamResponse([eventLine({ type: 'stage', stage: 'answer' }), resultEvent({ answer: 'ok' })])
  })
  const answer = await api('/api/qa/stream', {}, 'POST', { receive() {} }, key)
  assert.deepEqual(answer, { answer: 'ok' })
  assert.equal(fetchCalls.length, 2)
  assert.deepEqual(
    fetchCalls.map((call) => call.key),
    [key, key],
  )

  // body read failure before any frame
  const bodyCalls = installFetch((attempt) => {
    if (attempt === 1) {
      return new Response(brokenBody([], new TypeError('network error')), {
        status: 200,
        headers: { 'content-type': 'text/event-stream' },
      })
    }
    return streamResponse([resultEvent({ answer: 'ok2' })])
  })
  assert.deepEqual(await api('/api/qa/stream', {}, 'POST', { receive() {} }, 'q-retry-body'), {
    answer: 'ok2',
  })
  assert.equal(bodyCalls.length, 2)
  assert.deepEqual(
    bodyCalls.map((call) => call.key),
    ['q-retry-body', 'q-retry-body'],
  )

  // empty 200 stream with no frames retries once, as before
  const emptyCalls = installFetch((attempt) => {
    if (attempt === 1) return streamResponse([])
    return streamResponse([resultEvent({ answer: 'ok3' })])
  })
  assert.deepEqual(await api('/api/qa/stream', {}, 'POST', { receive() {} }, 'q-retry-empty'), {
    answer: 'ok3',
  })
  assert.equal(emptyCalls.length, 2)
  assert.deepEqual(
    emptyCalls.map((call) => call.key),
    ['q-retry-empty', 'q-retry-empty'],
  )

  // a broken body after the first frame is not retried
  const lateCalls = installFetch(() =>
    new Response(
      brokenBody([eventLine({ type: 'stage', stage: 'retrieval' })], new TypeError('network error')),
      { status: 200, headers: { 'content-type': 'text/event-stream' } },
    ),
  )
  const lateError = await api('/api/qa/stream', {}, 'POST', { receive() {} }, 'q-late').then(
    (value) => assert.fail(`expected network error, got ${JSON.stringify(value)}`),
    (failure) => failure,
  )
  assert.equal(lateError.status, 0)
  assert.equal(lateError.network, true)
  assert.equal(lateError.reconnect, false)
  assert.equal(lateCalls.length, 1)
  assert.equal(lateCalls[0].key, 'q-late')

  // retry budget stays at one reconnect
  const exhaustedCalls = installFetch(() => {
    throw new TypeError('offline')
  })
  const exhausted = await api('/api/qa/stream', {}, 'POST', { receive() {} }, 'q-exhausted').then(
    (value) => assert.fail(`expected network error, got ${JSON.stringify(value)}`),
    (failure) => failure,
  )
  assert.equal(exhausted.status, 0)
  assert.equal(exhausted.network, true)
  assert.equal(exhaustedCalls.length, 2)
  assert.deepEqual(
    exhaustedCalls.map((call) => call.key),
    ['q-exhausted', 'q-exhausted'],
  )
})