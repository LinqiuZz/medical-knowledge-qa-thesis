import assert from 'node:assert/strict'
import test from 'node:test'

globalThis.window = { addEventListener() {} }
globalThis.BroadcastChannel = undefined
globalThis.location = { replace() {} }

const { refresh, loadCatalog, health, catalog, catalogError, catalogLoaded, catalogLoading } =
  await import('../../frontend/src/service.js')

test('refresh only requests health and leaves the wiki catalog untouched', async () => {
  const paths = []
  globalThis.fetch = async (path) => {
    paths.push(path)
    assert.equal(path, '/health')
    return Response.json({ neo4j: 'off', inventory: { passages: 3 } })
  }
  const before = catalog.value
  await refresh()
  assert.deepEqual(paths, ['/health'])
  assert.equal(health.value.neo4j, 'off')
  assert.equal(catalog.value, before)
})

test('loadCatalog fetches on demand and reuses a loaded catalog', async () => {
  let requests = 0
  globalThis.fetch = async (path) => {
    requests++
    assert.equal(path, '/api/wiki')
    return Response.json([{ id: 'A', name: '甲', kind: '波形', aliases: [] }])
  }
  const first = await loadCatalog()
  assert.equal(first.length, 1)
  assert.equal(requests, 1)
  assert.equal(catalogLoaded.value, true)
  assert.equal(catalogError.value, '')
  await loadCatalog()
  assert.equal(requests, 1, 'a loaded catalog must not be fetched again')
})

test('a catalog failure clears stale terms and a retry can restore them', async () => {
  globalThis.fetch = async () => Response.json({ detail: 'wiki offline' }, { status: 503 })
  await assert.rejects(loadCatalog({ force: true }), /wiki offline/)
  assert.deepEqual(catalog.value, [])
  assert.equal(catalogLoaded.value, false)
  assert.equal(catalogLoading.value, false)
  assert.match(catalogError.value, /wiki offline/)

  let requests = 0
  globalThis.fetch = async () => {
    requests++
    return Response.json([{ id: 'B', name: '乙', kind: '波形', aliases: [] }])
  }
  await loadCatalog({ force: true })
  assert.equal(requests, 1)
  assert.equal(catalogError.value, '')
  assert.equal(catalogLoaded.value, true)
  assert.deepEqual(catalog.value.map((entry) => entry.id), ['B'])
})

test('a late catalog response cannot replace a newer request', async () => {
  const pending = []
  globalThis.fetch = () => new Promise((resolve) => pending.push(resolve))
  const older = loadCatalog({ force: true })
  const newer = loadCatalog({ force: true })
  assert.equal(pending.length, 2)
  pending[1](Response.json([{ id: 'NEW', name: '新', kind: '波形', aliases: [] }]))
  await newer
  assert.deepEqual(catalog.value.map((entry) => entry.id), ['NEW'])
  pending[0](Response.json([{ id: 'OLD', name: '旧', kind: '波形', aliases: [] }]))
  await older
  assert.deepEqual(catalog.value.map((entry) => entry.id), ['NEW'])
  assert.equal(catalogLoaded.value, true)
})
