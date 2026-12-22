import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
  answerCards,
  citationsFor,
  safeAnswer,
  safeCitations,
  safeClaims,
  safeTrace,
} from '../../frontend/src/qaView.js'

const normalPart = () => ({
  question: 'P 波反映什么？',
  answer: '心房除极。',
  status: 'answered',
  claims: [{ text: '心房除极。', citations: ['src.1'] }],
  trace: {
    selected: 'rag',
    generator: 'extract',
    entities: ['PW', 'QRS'],
    paths: [{ from: 'PW', predicate: 'reflects', to: 'QRS', support: 'src.1' }],
    attempts: [{ mode: 'rag', status: 'answered' }],
  },
})

const malformedPart = () => ({
  question: '畸形子问？',
  answer: '仍应渲染的正文',
  status: 'answered',
  claims: [null, { text: '有效声明', citations: 'bad' }],
  citations: 'bad',
  trace: { selected: 'rag', entities: [], paths: [], attempts: 'oops' },
})

test('malformed subanswer attempts, null claim and illegal citations are normalized', () => {
  const answer = {
    status: 'answered',
    answer: '汇总',
    claims: [{ text: '汇总声明', citations: ['src.2'] }],
    citations: [{ id: 'src.2' }],
    trace: { entities: [], paths: [], attempts: [] },
    subanswers: [malformedPart()],
  }
  const safe = safeAnswer(answer)
  assert.equal(safe.parts.length, 1)
  const part = safe.parts[0]
  assert.deepEqual(part.claims, [{ text: '有效声明', citations: [] }])
  assert.deepEqual(part.citations, [])
  assert.deepEqual(part.trace.attempts, [])
  assert.deepEqual(part.trace.entities, [])
  assert.deepEqual(part.trace.paths, [])
  assert.equal(part.answer, '仍应渲染的正文')
  // TraceDetails / AnswerCard read these fields during rendering.
  assert.equal(part.claims.length, 1)
  assert.deepEqual(
    part.trace.attempts.map((x) => x.mode + ' ' + x.status),
    [],
  )
  assert.deepEqual(citationsFor(part, safe), [])

  const cards = answerCards(answer, false)
  assert.equal(cards.length, 1)
  assert.equal(cards[0].parts.length, 1)
  assert.deepEqual(cards[0].parts[0].trace.attempts, [])
  assert.deepEqual(cards[0].keywords, [])
})

test('malformed citation arrays, attempts entries and missing trace arrays are normalized', () => {
  const part = {
    question: '嵌套畸形？',
    answer: '正文',
    claims: [{ text: '声明', citations: ['src.1', null, 7] }],
    citations: [null, { id: 'src.1' }, 'bad'],
    trace: {
      selected: 'rag',
      entities: [],
      paths: [null, { from: 'A', predicate: 'p', to: 'B', support: 'src.1' }],
      attempts: [null, { mode: 'rag', status: 'answered' }, 'bad'],
    },
  }
  const safe = safeAnswer({ subanswers: [part] })
  const normalized = safe.parts[0]
  assert.deepEqual(normalized.claims, [{ text: '声明', citations: ['src.1'] }])
  assert.deepEqual(normalized.citations, [{ id: 'src.1' }])
  assert.equal(normalized.trace.paths.length, 1)
  assert.equal(normalized.trace.paths[0].from, 'A')
  assert.deepEqual(normalized.trace.attempts, [{ mode: 'rag', status: 'answered' }])

  const safeNoTrace = safeAnswer({
    status: 'answered',
    answer: '没有检索过程',
    claims: [],
    citations: [],
    subanswers: [{ question: 'q', answer: 'a', claims: [null], trace: undefined }],
  })
  assert.deepEqual(safeNoTrace.parts[0].claims, [])
  assert.deepEqual(safeNoTrace.parts[0].trace, { entities: [], paths: [], attempts: [] })

  assert.deepEqual(safeClaims([null, { citations: 'bad' }]), [{ citations: [] }])
  assert.deepEqual(safeCitations([null, 'bad', { id: 'src.1' }]), [{ id: 'src.1' }])
  assert.deepEqual(safeTrace({ attempts: 'oops' }), {
    attempts: [],
    entities: [],
    paths: [],
  })
})

test('normal subanswer parts keep their original reference', () => {
  const parts = [normalPart()]
  const answer = {
    status: 'answered',
    answer: '汇总',
    claims: [{ text: '汇总声明', citations: ['src.1'] }],
    citations: [{ id: 'src.1' }],
    trace: { entities: ['PW'], paths: [], attempts: [] },
    subanswers: parts,
  }
  const safe = safeAnswer(answer)
  assert.equal(safe.parts, parts)
  assert.equal(safe.parts[0], parts[0])
  const cards = answerCards(answer, false)
  assert.equal(cards.length, 1)
  assert.equal(cards[0].parts, parts)
  assert.deepEqual(cards[0].keywords, ['PW', 'QRS'])
})

test('a mixed subanswer list keeps the valid parts and normalizes only the malformed part', () => {
  const good = normalPart()
  const bad = malformedPart()
  const safe = safeAnswer({ subanswers: [good, bad] })
  assert.equal(safe.parts.length, 2)
  assert.equal(safe.parts[0], good)
  assert.deepEqual(safe.parts[1].claims, [{ text: '有效声明', citations: [] }])
  assert.deepEqual(safe.parts[1].trace.attempts, [])
})