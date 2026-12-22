import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  ACCEPT,
  MAX_BYTES,
  MAX_FILES,
  attachmentCountLabel,
  attachmentKind,
  attachmentPayload,
  attachmentRequestPath,
  dropAttachment,
  prepareAttachment,
  replaceAttachment,
  sizeLabel,
  suffix,
  uploadName,
} from '../../frontend/src/attachments.js'
import {
  answerCards,
  answerLink,
  cardCopyText,
  cardTitle,
  citationsFor,
  collectReferences,
  splitReferences,
} from '../../frontend/src/qaView.js'
import {
  buildArms,
  buildGenerations,
  decision,
  generator,
  historyBest,
  ms,
  number,
  percent,
  pickBestArm,
  route,
  scoreGroup,
  sortNodeRows,
  statusText,
  time,
  traceUrl,
  vector,
} from '../../frontend/src/evaluationBoard.js'

const file = (overrides = {}) => ({
  name: '记录.txt',
  type: 'text/plain',
  size: 1024,
  ...overrides,
})

test('附件规则：扩展名、大小与上传限制', () => {
  assert.match(ACCEPT, /\.txt/)
  assert.equal(MAX_FILES, 5)
  assert.equal(MAX_BYTES, 50 * 1024 * 1024)
  assert.equal(suffix('A.TXT'), 'txt')
  assert.equal(suffix('no-ext'), '')
  assert.equal(uploadName(file({ name: '无扩展名', type: 'text/plain' })), '无扩展名.txt')
  assert.equal(uploadName(file({ name: '记录.md', type: '' })), '记录.md')
  assert.equal(uploadName(file({ name: '程序.exe', type: 'application/x-msdownload' })), null)

  assert.equal(sizeLabel(0), '0 B')
  assert.equal(sizeLabel(1023), '1023 B')
  assert.equal(sizeLabel(1024), '1 KB')
  assert.equal(sizeLabel(5 * 1024 * 1024), '5.0 MB')
  assert.equal(sizeLabel(Number.NaN), '')

  assert.equal(attachmentKind({ type: 'image/png' }, 'a.bin'), 'image')
  assert.equal(attachmentKind({ type: '' }, '截图.WEBP'), 'image')
  assert.equal(attachmentKind({ type: 'application/pdf' }, 'a.pdf'), 'document')
  assert.equal(attachmentCountLabel(0), '')
  assert.equal(attachmentCountLabel(2, 5), ' 2/5')
})

test('附件准备：限制、错误提示与单一列表更新', () => {
  const ok = prepareAttachment(file(), 0, { key: 'k1' })
  assert.equal(ok.ok, true)
  assert.deepEqual(ok.temp, {
    key: 'k1',
    name: '记录.txt',
    size: 1024,
    kind: 'document',
    uploading: true,
  })

  assert.deepEqual(prepareAttachment(file(), MAX_FILES, { key: 'x' }), {
    ok: false,
    full: true,
    error: `最多添加 ${MAX_FILES} 个附件。`,
  })
  assert.deepEqual(prepareAttachment(file({ size: MAX_BYTES + 1 }), 0), {
    ok: false,
    error: '单个附件不能超过 50 MB：记录.txt',
  })
  assert.deepEqual(prepareAttachment(file({ size: 0 }), 0), {
    ok: false,
    error: '附件内容为空：记录.txt',
  })
  assert.deepEqual(prepareAttachment(file({ name: '程序.exe', type: '' }), 0), {
    ok: false,
    error: '暂不支持该文件类型：程序.exe',
  })

  const list = [ok.temp, { key: 'k2', name: 'b.pdf', uploading: true }]
  const uploaded = replaceAttachment(list, 'k1', {
    id: 'a1',
    key: 'k1',
    name: '记录.txt',
    kind: 'document',
    url: '/api/attachments/a1',
    size: 1024,
    uploading: false,
  })
  assert.equal(uploaded[0].id, 'a1')
  assert.equal(uploaded[0].uploading, false)
  assert.equal(uploaded[1], list[1])
  assert.equal(list[0].uploading, true, '原列表不被原地改写')
  assert.deepEqual(dropAttachment(uploaded, 'k2'), [uploaded[0]])
  assert.deepEqual(attachmentPayload([uploaded[0]]), [
    {
      id: 'a1',
      name: '记录.txt',
      kind: 'document',
      url: '/api/attachments/a1',
      size: 1024,
    },
  ])
  assert.deepEqual(
    attachmentPayload([
      { key: 'k', id: 'x', name: 'n', kind: 'text', url: 'u', size: 2, uploading: false },
    ]),
    [{ id: 'x', name: 'n', kind: 'text', url: 'u', size: 2 }],
  )
  assert.equal(attachmentRequestPath(true), '/api/attachments')
  assert.equal(attachmentRequestPath(false), '/api/attachments?semantic=false')
})

test('答案视图：普通与对照卡片、引用收集去重与字数分类', () => {
  const part = {
    question: 'P 波反映什么？',
    answer: '心房除极。',
    status: 'answered',
    claims: [{ citations: ['src.1', 'src.2'] }, { citations: ['src.2'] }],
    trace: { entities: ['PW', 'PW', 'QRS', 'QT', 'SR'], paths: [] },
  }
  const base = {
    status: 'answered',
    answer: '回答',
    claims: [{ citations: ['src.1'] }],
    citations: [
      { id: 'src.2', source: 'x' },
      { id: 'src.1', source: 'y' },
    ],
    references: [
      { id: 'r1', kind: 'image' },
      {
        attachment_id: 'a2',
        kind: 'text',
        section: '1',
        text: 'x'.repeat(40),
      },
      { id: 'r3', kind: 'file' },
    ],
    trace: { entities: ['PW', 'QRS'], paths: [] },
  }
  const normal = { ...base, subanswers: [part] }
  assert.deepEqual(answerCards(null, false), [])
  assert.deepEqual(answerCards({ conversation: { needs_choice: true } }, false), [])
  const cards = answerCards(normal, false)
  assert.equal(cards.length, 1)
  assert.equal(cards[0].title, '回答与依据')
  assert.deepEqual(cards[0].keywords, ['PW', 'QRS', 'QT'])
  assert.equal(cards[0].parts, normal.subanswers)

  const compared = answerCards(
    {
      rag: { ...base, references: [{ id: 'r1', kind: 'image' }] },
      sag: { ...base, references: [{ id: 'r1', kind: 'image' }, { id: 'r3', kind: 'file' }] },
      hybrid: null,
    },
    true,
  )
  assert.deepEqual(
    compared.map((card) => card.title),
    ['RAG 文档检索', 'SAG 图谱检索'],
  )
  const refs = collectReferences(
    {
      rag: { references: [{ id: 'r1', kind: 'image' }] },
      sag: {
        references: [
          { id: 'r1', kind: 'image' },
          { attachment_id: 'a2', kind: 'text', section: '1', text: 'x'.repeat(40) },
        ],
      },
      hybrid: { references: [{ id: 'r3', kind: 'file' }] },
    },
    true,
  )
  assert.deepEqual(
    refs.map((row) => row.id || row.kind),
    ['r1', 'text', 'r3'],
  )
  assert.deepEqual(collectReferences(null, true), [])
  assert.deepEqual(collectReferences({ conversation: { needs_choice: true } }, true), [])

  const groups = splitReferences(refs)
  assert.equal(groups.images.length, 1)
  assert.equal(groups.texts.length, 1)
  assert.equal(groups.files.length, 1)

  assert.deepEqual(
    citationsFor(part, base).map((row) => [row.id, row.n]),
    [
      ['src.1', 2],
      ['src.2', 1],
    ],
  )
  assert.equal(cardTitle({ material_answer: '附件', claims: [] }, '标题'), '附件问答')
  assert.equal(cardTitle({ material_answer: '', claims: [1] }, '标题'), '标题')
  assert.equal(cardCopyText({ material_answer: '附件', answer: '正文', claims: [] }), '附件')
  assert.equal(cardCopyText({ material_answer: '', answer: '正文', claims: [1] }), '正文')
  assert.equal(cardCopyText({ material_answer: '附件', answer: '正文', claims: [1] }), '附件\n正文')
  const factKey = (p) => `${p.from}:${p.predicate}:${p.to}`
  assert.equal(
    answerLink({ entities: ['PW'], paths: [{ from: 'PW', predicate: 'r', to: 'QRS' }] }, factKey),
    '#network/PW/PW:r:QRS',
  )
  assert.equal(answerLink({ entities: [], paths: [] }, factKey), '')
})

test('评测看板纯逻辑：格式化、标签与派生数据', () => {
  assert.equal(percent(null), '—')
  assert.equal(percent(0.9722), '97.2%')
  assert.equal(number(null), '—')
  assert.equal(number(12345), (12345).toLocaleString('zh-CN'))
  assert.equal(ms(null), '—')
  assert.equal(ms(31.25), '31.3 ms')
  assert.equal(statusText('answered', { answered: '有据可查' }), '有据可查')
  assert.equal(statusText('', {}), '未知')
  assert.equal(route('rag'), 'BM25 RAG')
  assert.equal(route('other'), 'other')
  assert.equal(route(''), '未知')
  assert.equal(decision('jev'), 'JEV')
  assert.equal(vector('ready'), '索引就绪')
  assert.equal(vector(''), '未使用')
  assert.equal(generator('extract_verified_summary'), '抽取摘要（已核验）')
  assert.equal(generator(''), '未记录')
  assert.equal(time(null), '—')
  assert.equal(time('not-a-date'), 'not-a-date')
  assert.equal(traceUrl({ langfuse_url: null }, 'abc'), '')
  assert.equal(
    traceUrl({ langfuse_url: 'http://localhost:3000', project: '' }, 'abc'),
    'http://localhost:3000/project/heartqa/traces/abc',
  )
  assert.equal(scoreGroup('independent'), '独立多跳')
  assert.equal(scoreGroup('legacy'), '历史实验')

  assert.deepEqual(
    buildGenerations({
      generations: {
        'answer_status:verified': 2,
        'material_status:fallback': 1,
        'other:x': 3,
      },
    }),
    [
      { key: 'answer_status:verified', title: '图像回答 · 已核验', count: 2 },
      { key: 'material_status:fallback', title: '图像材料 · 回退', count: 1 },
      { key: 'other:x', title: 'other · x', count: 3 },
    ],
  )
  assert.deepEqual(buildGenerations(null), [])

  const summary = (complete, complete_rate) => ({
    complete,
    complete_rate,
    total: 3,
    by_hops: { 2: { complete: 1, total: 2 }, 3: { complete: 0, total: 1 } },
  })
  const arms = buildArms({
    arms: {
      bm25: {
        label: 'BM25',
        mode: 'rag',
        semantic: false,
        summary: summary(1, 0.33),
        questions: [{ id: 'a', complete: true }, { id: 'b', complete: false }],
      },
      hybrid: {
        label: 'Hybrid',
        mode: 'hybrid',
        semantic: true,
        summary: summary(3, 1),
        questions: [{ id: 'c', complete: true }],
      },
    },
  })
  assert.equal(arms.length, 2)
  assert.equal(arms[0].best, false)
  assert.equal(arms[1].best, true)
  assert.deepEqual(
    arms[0].failed.map((row) => row.id),
    ['b'],
  )
  assert.equal(pickBestArm(arms).key, 'hybrid')
  assert.equal(pickBestArm([]), undefined)
  assert.deepEqual(buildArms({ arms: {} }), [])
  assert.deepEqual(buildArms(null), [])

  assert.deepEqual(
    sortNodeRows({
      nodes: [
        { name: 'unknown' },
        { name: 'assemble' },
        { name: 'screen' },
        { name: 'retrieve' },
      ],
    }).map((node) => node.name),
    ['screen', 'retrieve', 'assemble', 'unknown'],
  )
  assert.deepEqual(sortNodeRows(null), [])
  assert.equal(
    historyBest({
      arms: {
        a: { summary: { complete_rate: 0.5 } },
        b: { summary: { complete_rate: 0.9 } },
      },
    }),
    0.9,
  )
  assert.equal(historyBest({ arms: {} }), null)
  assert.equal(historyBest(null), null)
})