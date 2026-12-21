import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
  beginQuestion,
  newKey,
  pendingQuestionKey,
  reconnectable,
  settleQuestion,
  validKey,
  withKey,
  withReconnect,
} from '../../frontend/src/idempotency.js'

const PATTERN = /^[A-Za-z0-9_.:-]{1,128}$/

test('newKey generates unique server-compatible tokens', () => {
  const keys = new Set(Array.from({ length: 200 }, () => newKey()))
  assert.equal(keys.size, 200)
  for (const key of keys) {
    assert.equal(PATTERN.test(key), true, key)
    assert.equal(validKey(key), true)
    assert.equal(key.length <= 128, true)
  }
  for (const bad of ['', ' ', 'has space', '汉字', 'a/b', 'a'.repeat(129), null, undefined, 7]) {
    assert.equal(validKey(bad), false, String(bad))
  }
})

test('a manual question always starts a fresh key and settles it afterwards', () => {
  const first = beginQuestion()
  assert.equal(pendingQuestionKey(), first)
  assert.equal(validKey(first), true)
  const second = beginQuestion()
  assert.notEqual(second, first)
  assert.equal(pendingQuestionKey(), second)
  settleQuestion()
  assert.equal(pendingQuestionKey(), null)
  const third = beginQuestion()
  assert.notEqual(third, second)
  settleQuestion()
})

test('withKey only adds a valid Idempotency-Key header', () => {
  const headers = { 'X-HeartQA': 'guest' }
  withKey(headers, undefined)
  assert.deepEqual(headers, { 'X-HeartQA': 'guest' })
  withKey(headers, 'bad key')
  assert.deepEqual(headers, { 'X-HeartQA': 'guest' })
  const key = newKey()
  assert.equal(withKey(headers, key), headers)
  assert.equal(headers['Idempotency-Key'], key)
})

test('only transport failures without an abort are reconnectable', () => {
  assert.equal(reconnectable(Object.assign(new TypeError('network'), {})), true)
  assert.equal(reconnectable(Object.assign(new Error('timeout'), { name: 'TimeoutError' })), true)
  assert.equal(reconnectable(Object.assign(new Error('stream'), { reconnect: true })), true)
  assert.equal(reconnectable(Object.assign(new TypeError('late'), { reconnect: false })), false)
  assert.equal(reconnectable(Object.assign(new Error('aborted'), { name: 'AbortError' })), false)
  assert.equal(reconnectable(Object.assign(new Error('stop'), { name: 'AbortError', reconnect: true })), false)
  assert.equal(reconnectable(Object.assign(new Error('http'), { status: 409 })), false)
  assert.equal(reconnectable(undefined), false)
})

test('withReconnect retries a keyed transport failure with the same key', async () => {
  const key = beginQuestion()
  const seen = []
  const result = await withReconnect(
    async (attempt) => {
      seen.push({ attempt, key })
      if (attempt === 0) throw new TypeError('network down')
      return 'ok'
    },
    { key },
  )
  assert.equal(result, 'ok')
  assert.deepEqual(seen, [
    { attempt: 0, key },
    { attempt: 1, key },
  ])
  settleQuestion()
})

test('withReconnect respects retry budget and non-reconnectable errors', async () => {
  const key = beginQuestion()
  let calls = 0
  await assert.rejects(
    withReconnect(
      async () => {
        calls++
        throw new TypeError('always offline')
      },
      { key, attempts: 2 },
    ),
    /always offline/,
  )
  assert.equal(calls, 3)
  calls = 0
  await assert.rejects(
    withReconnect(
      async () => {
        calls++
        throw Object.assign(new Error('conflict'), { status: 409 })
      },
      { key, attempts: 2 },
    ),
    /conflict/,
  )
  assert.equal(calls, 1)
  calls = 0
  await assert.rejects(
    withReconnect(
      async () => {
        calls++
        throw Object.assign(new Error('aborted'), { name: 'AbortError' })
      },
      { key, attempts: 2 },
    ),
    /aborted/,
  )
  assert.equal(calls, 1)
  settleQuestion()
})

test('withReconnect never retries a keyless request', async () => {
  let calls = 0
  await assert.rejects(
    withReconnect(async () => {
      calls++
      throw new TypeError('offline')
    }),
    /offline/,
  )
  assert.equal(calls, 1)
})
