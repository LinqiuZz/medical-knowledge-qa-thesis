const isObject = (value) => !!value && typeof value === 'object'
const isCitationId = (value) => typeof value === 'string'

// 异常响应形状（如缺少 trace）不应让问答区整体消失：展示前补齐卡片渲染需要的数组与对象。
export function safeTrace(trace) {
  const safe = isObject(trace) ? trace : {}
  return {
    ...safe,
    entities: Array.isArray(safe.entities) ? safe.entities : [],
    paths: Array.isArray(safe.paths) ? safe.paths.filter(isObject) : [],
    attempts: Array.isArray(safe.attempts) ? safe.attempts.filter(isObject) : [],
  }
}

export function safeClaims(claims) {
  return (Array.isArray(claims) ? claims : [])
    .filter((claim) => isObject(claim))
    .map((claim) => ({
      ...claim,
      citations: Array.isArray(claim.citations) ? claim.citations.filter(isCitationId) : [],
    }))
}

export function safeCitations(citations) {
  return Array.isArray(citations) ? citations.filter(isObject) : []
}

function claimIsSafe(claim) {
  return (
    isObject(claim) && Array.isArray(claim.citations) && claim.citations.every(isCitationId)
  )
}

function traceIsSafe(trace) {
  return (
    isObject(trace) &&
    Array.isArray(trace.entities) &&
    Array.isArray(trace.paths) &&
    trace.paths.every(isObject) &&
    (trace.attempts === undefined ||
      (Array.isArray(trace.attempts) && trace.attempts.every(isObject)))
  )
}

function partIsSafe(part) {
  return (
    isObject(part) &&
    Array.isArray(part.claims) &&
    part.claims.every(claimIsSafe) &&
    (part.citations === undefined ||
      (Array.isArray(part.citations) && part.citations.every(isObject))) &&
    traceIsSafe(part.trace)
  )
}

export function safeAnswer(answer) {
  const safe = isObject(answer) ? answer : {}
  const raw = Array.isArray(safe.subanswers) && safe.subanswers.length ? safe.subanswers : [safe]
  const parts = raw.every(partIsSafe)
    ? raw
    : raw
        .filter(isObject)
        .map((part) =>
          partIsSafe(part)
            ? part
            : {
                ...part,
                claims: safeClaims(part.claims),
                citations: safeCitations(part.citations),
                trace: safeTrace(part.trace),
              },
        )
  return {
    ...safe,
    claims: safeClaims(safe.claims),
    citations: safeCitations(safe.citations),
    trace: safeTrace(safe.trace),
    parts,
  }
}

export function answerCards(result, compared) {
  const r = result
  if (!r || r.conversation?.needs_choice) return []
  return (
    compared
      ? [
          [r.rag, 'RAG 文档检索'],
          [r.sag, 'SAG 图谱检索'],
          [r.hybrid, 'RAG + 图谱 + SAG2'],
        ]
      : [[r, '回答与依据']]
  )
    .filter(([a]) => a && typeof a === 'object')
    .map(([a, title]) => {
      const safe = safeAnswer(a)
      return {
        a: safe,
        title,
        parts: safe.parts,
        keywords: [...new Set(safe.parts.flatMap((p) => p.trace.entities || []))].slice(0, 3),
      }
    })
}

export function collectReferences(result, compared) {
  const r = result
  if (!r || r.conversation?.needs_choice) return []
  const answers = compared ? [r.rag, r.sag, r.hybrid] : [r]
  const seen = new Set()
  const rows = []
  for (const answer of answers.filter(Boolean)) {
    for (const reference of answer.references || []) {
      const key =
        reference.id ||
        [
          reference.attachment_id,
          reference.kind,
          reference.section,
          (reference.text || '').slice(0, 32),
        ].join('|')
      if (seen.has(key)) continue
      seen.add(key)
      rows.push(reference)
    }
  }
  return rows
}

export function splitReferences(references) {
  const rows = references || []
  return {
    images: rows.filter((item) => item.kind === 'image'),
    texts: rows.filter((item) => item.kind === 'text'),
    files: rows.filter((item) => item.kind === 'file'),
  }
}

export function citationsFor(part, answer) {
  const claims = Array.isArray(part?.claims) ? part.claims : []
  const list = Array.isArray(answer?.citations) ? answer.citations : []
  return [...new Set(claims.flatMap((claim) => (Array.isArray(claim?.citations) ? claim.citations : [])))]
    .filter((id) => typeof id === 'string')
    .map((id) => {
      const index = list.findIndex((citation) => citation?.id === id)
      return { ...(index >= 0 ? list[index] : { id }), n: index + 1 }
    })
}

export function cardTitle(answer, title) {
  return answer.material_answer && !answer.claims.length ? '附件问答' : title
}

export function cardCopyText(answer) {
  return [answer.material_answer, answer.claims.length || !answer.material_answer ? answer.answer : '']
    .filter(Boolean)
    .join('\n')
}

export function answerLink(trace, factKey) {
  if (!trace?.paths?.length || !trace?.entities?.length) return ''
  return '#network/' + trace.entities[0] + '/' + trace.paths.map(factKey).join(',')
}