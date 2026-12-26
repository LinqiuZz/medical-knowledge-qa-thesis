import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
  beginQuestion,
  reconnectable,
  settleQuestion,
  withReconnect,
} from '../../frontend/src/idempotency.js'
import {
  ACCEPTED_MESSAGE,
  HTTP_FALLBACK_MESSAGE,
  INTERRUPTED_MESSAGE,
  INVALID_JSON_MESSAGE,
  bodyReadError,
  classifyBody,
  invalidJsonError,
} from '../../frontend/src/response.js'

test('a 2xx JSON body is returned as data', () => {
  assert.deepEqual(classifyBody(200, '{"status":"answered","answer":"ok"}'), {
    kind: 'json',
    data: { status: 'answered', answer: 'ok' },
  })
  assert.deepEqual(classifyBody(201, '[1,2]'), { kind: 'json', data: [1, 2] })
})

test('a 2xx body that is not valid JSON is classified as invalid JSON with a clear message', () => {
  for (const text of ['', '{"status":"answered","answer":"半截', '<html>login</html>', 'undefined']) {
    const result = classifyBody(200, text)
    assert.equal(result.kind, 'invalid-json', JSON.stringify(text))
    assert.equal(result.message, INVALID_JSON_MESSAGE)
    assert.equal(result.data, undefined)
  }
  assert.notEqual(INVALID_JSON_MESSAGE, '')
  assert.doesNotMatch(INVALID_JSON_MESSAGE, /Unexpected|JSON\.parse|SyntaxError/)
})

test('non-2xx responses stay HTTP errors and preserve detail', () => {
  const conflict = classifyBody(409, JSON.stringify({ detail: ACCEPTED_MESSAGE }))
  assert.deepEqual(conflict, { kind: 'http-error', data: { detail: ACCEPTED_MESSAGE } })
  const missing = classifyBody(404, JSON.stringify({ detail: '记录不存在' }))
  assert.deepEqual(missing, { kind: 'http-error', data: { detail: '记录不存在' } })
  const validation = classifyBody(422, JSON.stringify({ detail: [{ loc: ['body', 'question'], msg: 'bad' }] }))
  assert.equal(validation.kind, 'http-error')
  assert.equal(validation.data.detail[0].msg, 'bad')
  const html = classifyBody(502, '<html>bad gateway</html>')
  assert.deepEqual(html, { kind: 'http-error', data: {} })
  const broken = classifyBody(500, '{"detail":')
  assert.deepEqual(broken, { kind: 'http-error', data: {} })
})

test('body read failures are reconnectable only for 2xx responses', () => {
  const cause = new TypeError('Failed to fetch')
  const truncated = bodyReadError(200, cause)
  assert.equal(truncated.message, INTERRUPTED_MESSAGE)
  assert.equal(truncated.reconnect, true)
  assert.equal(truncated.cause, cause)
  assert.equal(reconnectable(truncated), true)
  assert.equal(reconnectable(bodyReadError(201, cause)), true)

  const conflict = bodyReadError(409, cause)
  assert.equal(conflict.message, ACCEPTED_MESSAGE)
  assert.equal(conflict.status, 409)
  assert.equal(conflict.reconnect, false)
  assert.equal(reconnectable(conflict), false)

  const serverError = bodyReadError(500, cause)
  assert.equal(serverError.message, HTTP_FALLBACK_MESSAGE)
  assert.equal(serverError.status, 500)
  assert.equal(serverError.reconnect, false)
  assert.equal(reconnectable(serverError), false)
})

test('invalid JSON is a clear non-reconnectable error', () => {
  const error = invalidJsonError(200)
  assert.equal(error.message, INVALID_JSON_MESSAGE)
  assert.equal(error.status, 200)
  assert.equal(error.reconnect, false)
  assert.equal(reconnectable(error), false)
})

test('withReconnect retries a truncated 2xx body once with the same key', async () => {
  const key = beginQuestion()
  let calls = 0
  const result = await withReconnect(
    async () => {
      calls++
      if (calls === 1) throw bodyReadError(200, new TypeError('Failed to fetch'))
      return 'ok'
    },
    { key },
  )
  assert.equal(result, 'ok')
  assert.equal(calls, 2)
  settleQuestion()
})

test('withReconnect never retries invalid JSON or HTTP errors', async () => {
  const key = beginQuestion()
  let calls = 0
  await assert.rejects(
    withReconnect(
      async () => {
        calls++
        throw invalidJsonError(200)
      },
      { key },
    ),
    (error) => error.message === INVALID_JSON_MESSAGE && error.reconnect === false,
  )
  assert.equal(calls, 1)

  calls = 0
  await assert.rejects(
    withReconnect(
      async () => {
        calls++
        throw Object.assign(new Error(ACCEPTED_MESSAGE), { status: 409, reconnect: false })
      },
      { key },
    ),
    /该请求已受理/,
  )
  assert.equal(calls, 1)

  calls = 0
  await assert.rejects(
    withReconnect(
      async () => {
        calls++
        throw bodyReadError(500, new TypeError('Failed to fetch'))
      },
      { key },
    ),
    (error) => error.status === 500 && error.reconnect === false,
  )
  assert.equal(calls, 1)
  settleQuestion()
})
