import assert from 'node:assert/strict'
import test from 'node:test'

globalThis.window = { addEventListener() {} }
const redirects = []
const reloads = []
globalThis.location = {
  replace: (url) => redirects.push(url),
  reload: () => reloads.push('reload'),
}
class FakeBroadcastChannel {
  static instances = []
  constructor(name) {
    this.name = name
    this.listeners = []
    this.sent = []
    FakeBroadcastChannel.instances.push(this)
  }
  addEventListener(type, fn) {
    if (type === 'message') this.listeners.push(fn)
  }
  postMessage(data) {
    this.sent.push(data)
  }
  emit(data) {
    for (const fn of this.listeners) fn({ data })
  }
}
globalThis.BroadcastChannel = FakeBroadcastChannel

const { api, restore, authorize, account, repeatQuestion, resumeTurn } = await import(
  '../../frontend/src/service.js'
)

test('restore applies the current auth response and resets stale draft state', async () => {
  authorize(null, false)
  repeatQuestion.value = '旧草稿'
  resumeTurn.value = { id: 1 }
  globalThis.fetch = async () =>
    Response.json({ marker: 'session-R', account: { username: 'restored' } })
  await restore()
  assert.deepEqual(account.value, { username: 'restored' })
  assert.equal(repeatQuestion.value, '')
  assert.equal(resumeTurn.value, null)
})

test('a stale restore response cannot overwrite a newer session or clear draft state', async () => {
  authorize(null, false)
  let release
  const pending = new Promise((resolve) => (release = resolve))
  globalThis.fetch = (path) => {
    assert.equal(path, '/api/auth/me')
    return pending
  }
  const restoring = restore()
  authorize({ marker: 'session-B', account: { username: 'userB' } }, false)
  repeatQuestion.value = '追问草稿'
  resumeTurn.value = { id: 7 }
  release(Response.json({ marker: 'session-A', account: { username: 'userA' } }))
  await restoring
  assert.deepEqual(account.value, { username: 'userB' })
  assert.equal(repeatQuestion.value, '追问草稿')
  assert.deepEqual(resumeTurn.value, { id: 7 })
})

test('two concurrent restores only apply the latest request', async () => {
  authorize(null, false)
  let pending = []
  globalThis.fetch = () => new Promise((resolve) => pending.push(resolve))
  const first = restore()
  const second = restore()
  assert.equal(pending.length, 2)
  pending[1](Response.json({ marker: 'session-new', account: { username: 'newer' } }))
  await second
  assert.deepEqual(account.value, { username: 'newer' })
  pending[0](Response.json({ marker: 'session-old', account: { username: 'older' } }))
  await first
  assert.deepEqual(account.value, { username: 'newer' })

  // Even if the older response lands first, it must not apply.
  authorize(null, false)
  pending = []
  const older = restore()
  const latest = restore()
  pending[0](Response.json({ marker: 'session-old', account: { username: 'older' } }))
  await older
  assert.equal(account.value, null)
  pending[1](Response.json({ marker: 'session-latest', account: { username: 'latest' } }))
  await latest
  assert.deepEqual(account.value, { username: 'latest' })
})

test('a stale restore 401 cannot clear a newer session or redirect', async () => {
  authorize(null, false)
  redirects.length = 0
  let release
  const pending = new Promise((resolve) => (release = resolve))
  globalThis.fetch = () => pending
  const restoring = restore()
  authorize({ marker: 'session-B', account: { username: 'userB' } }, false)
  repeatQuestion.value = '追问草稿'
  resumeTurn.value = { id: 9 }
  release(Response.json({ detail: '登录已失效，请重新登录' }, { status: 401 }))
  await restoring
  assert.deepEqual(account.value, { username: 'userB' })
  assert.equal(repeatQuestion.value, '追问草稿')
  assert.deepEqual(resumeTurn.value, { id: 9 })
  assert.deepEqual(redirects, [])

  authorize(null, false)
  redirects.length = 0
  const resolvers = []
  globalThis.fetch = () => new Promise((resolve) => resolvers.push(resolve))
  const first = restore()
  const second = restore()
  resolvers[1](Response.json({ marker: 'session-C', account: { username: 'userC' } }))
  await second
  assert.deepEqual(account.value, { username: 'userC' })
  resolvers[0](Response.json({ detail: '登录已失效，请重新登录' }, { status: 401 }))
  await first
  assert.deepEqual(account.value, { username: 'userC' })
  assert.deepEqual(redirects, [])
})

test('a cross-tab session broadcast reloads even while restore is pending', async () => {
  authorize(null, false)
  reloads.length = 0
  let release
  globalThis.fetch = () => new Promise((resolve) => (release = resolve))
  const restoring = restore()
  FakeBroadcastChannel.instances[0].emit('changed')
  assert.deepEqual(reloads, ['reload'])
  release(Response.json({ marker: 'session-D', account: { username: 'userD' } }))
  await restoring
})

test('a restore 401 started from a non-guest session keeps the session without redirecting', async () => {
  authorize({ marker: 'session-R', account: { username: 'restored' } }, false)
  repeatQuestion.value = '追问草稿'
  resumeTurn.value = { id: 11 }
  redirects.length = 0
  globalThis.fetch = async (path, options) => {
    assert.equal(path, '/api/auth/me')
    assert.equal(options.headers['X-HeartQA'], 'restore')
    return Response.json({ detail: '登录已失效，请重新登录' }, { status: 401 })
  }
  await restore()
  assert.deepEqual(account.value, { username: 'restored' })
  assert.equal(repeatQuestion.value, '追问草稿')
  assert.deepEqual(resumeTurn.value, { id: 11 })
  assert.deepEqual(redirects, [])
})

test('a 401 on PATCH /api/auth/me (with body) still clears the session and redirects', async () => {
  authorize({ marker: 'session-P', account: { username: 'profile' } }, false)
  repeatQuestion.value = '草稿'
  redirects.length = 0
  globalThis.fetch = async (path, options) => {
    assert.equal(path, '/api/auth/me')
    assert.equal(options.method, 'PATCH')
    assert.equal(options.headers['X-HeartQA'], 'session-P')
    return Response.json({ detail: '登录已失效，请重新登录' }, { status: 401 })
  }
  await assert.rejects(api('/api/auth/me', { nickname: '新昵称' }, 'PATCH'), { status: 401 })
  assert.equal(account.value, null)
  assert.equal(repeatQuestion.value, '')
  assert.deepEqual(redirects, ['/#login'])
})

test('a 401 on an ordinary API still clears the sending session and redirects', async () => {
  authorize({ marker: 'session-O', account: { username: 'ordinary' } }, false)
  redirects.length = 0
  globalThis.fetch = async () =>
    Response.json({ detail: '登录已失效，请重新登录' }, { status: 401 })
  await assert.rejects(api('/api/history'), { status: 401 })
  assert.equal(account.value, null)
  assert.deepEqual(redirects, ['/#login'])
})