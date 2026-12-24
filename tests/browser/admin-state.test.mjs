import assert from 'node:assert/strict'
import test from 'node:test'

const {
  reasonLabel,
  batchSummary,
  rollbackable,
  jobResultSummary,
  parseDraftBatch,
  collectRevisionMeta,
  readPickedFile,
  JOB_ERROR_LABELS,
} = await import('../../frontend/src/admin-state.js')

test('admin reason labels keep the raw code visible and fall back safely', () => {
  assert.equal(reasonLabel('unreviewed'), '来源契约尚未审核通过')
  assert.equal(reasonLabel('already_published'), '与已发布版本相同，已跳过')
  assert.match(reasonLabel('brand_new_code'), /brand_new_code/)
  assert.equal(JOB_ERROR_LABELS.revision_conflict, '来源版本冲突，整批未导入')
})

test('batchSummary splits created, rejected and skipped counts with readable reasons', () => {
  const summary = batchSummary({
    created: ['rid-a'],
    rejected: { 'bad-source': ['unreviewed', 'missing_provenance'] },
    skipped: { 'done-source': 'already_published' },
  })
  assert.equal(summary.createdCount, 1)
  assert.equal(summary.rejectedCount, 1)
  assert.equal(summary.skippedCount, 1)
  assert.equal(summary.total, 3)
  assert.deepEqual(summary.ids, ['rid-a'])
  assert.deepEqual(summary.rejected[0].reasons.map((item) => item.code), ['unreviewed', 'missing_provenance'])
  assert.match(summary.rejected[0].reasons[0].label, /尚未审核通过/)
  assert.equal(summary.skipped[0].label, '与已发布版本相同，已跳过')
  assert.equal(batchSummary({ drafts: [], rejected: {}, skipped: {} }).total, 0)
})

test('jobResultSummary distinguishes a failed/empty import result from useful created drafts', () => {
  assert.equal(jobResultSummary({ state: 'failed', error: 'internal' }), null)
  const empty = jobResultSummary({ state: 'succeeded', result: { drafts: [], rejected: {}, skipped: {} } })
  assert.equal(empty.empty, true)
  assert.match(empty.text, /导入结果为空/)
  assert.equal(jobResultSummary({ state: 'succeeded', result: {} }).empty, true)
  const full = jobResultSummary({ state: 'succeeded', result: { drafts: ['x'], rejected: { s: ['unreviewed'] }, skipped: {} } })
  assert.equal(full.empty, false)
  assert.equal(full.createdCount, 1)
  assert.equal(full.rejectedCount, 1)
  assert.equal(jobResultSummary({ state: 'succeeded', result: { synchronized_revisions: 3 } }).text, '已同步 3 个版本')
})

test('rollback is only offered for historical published states', () => {
  assert.equal(rollbackable('withdrawn'), true)
  assert.equal(rollbackable('superseded'), true)
  assert.equal(rollbackable('draft'), false)
  assert.equal(rollbackable('published'), false)
  assert.equal(rollbackable(undefined), false)
})

test('collectRevisionMeta retries transient revision lookups and reports unrecoverable ids', async () => {
  let calls = 0
  const retried = await collectRevisionMeta(
    ['a'],
    async () => {
      calls += 1
      if (calls === 1) {
        const error = Error('维护资料暂时不可用')
        error.status = 503
        throw error
      }
      return { source: 'src-a', version: 2, article: { title: '标题 A' } }
    },
    { base: 1 },
  )
  assert.equal(calls, 2)
  assert.deepEqual(retried.meta.a, { source: 'src-a', version: 2, title: '标题 A' })
  assert.deepEqual(retried.failed, [])
  const partial = await collectRevisionMeta(
    ['a', 'b'],
    async (id) => {
      if (id === 'a') return { source: 'src-a', version: 1, article: { title: '标题 A' } }
      throw Error('修订详情暂时不可用')
    },
    { base: 1 },
  )
  assert.deepEqual(partial.failed, ['b'])
  assert.deepEqual(Object.keys(partial.meta), ['a'])
})

test('readPickedFile returns the file text, resets the input and tolerates no file', async () => {
  const event = { target: { files: [{ text: async () => '[]' }], value: 'C:\\fakepath\\batch.json' } }
  assert.equal(await readPickedFile(event), '[]')
  assert.equal(event.target.value, '')
  assert.equal(await readPickedFile({ target: { files: [], value: '' } }), null)
})

test('parseDraftBatch accepts an array or wrapped drafts and validates size', () => {
  const wrapped = parseDraftBatch(JSON.stringify({ drafts: [{ article: { source: 'abc' }, base_revision: null }] }))
  assert.equal(wrapped.length, 1)
  assert.equal(wrapped[0].article.source, 'abc')
  const bare = parseDraftBatch(JSON.stringify([{ source: 'xyz' }]))
  assert.equal(bare[0].base_revision, null)
  assert.throws(() => parseDraftBatch('{not json'))
  assert.throws(() => parseDraftBatch('[]'))
  assert.throws(() => parseDraftBatch(JSON.stringify({ drafts: Array.from({ length: 21 }, () => ({})) })))
})
