import { computed } from 'vue'
import { factKey } from './map.js'
import { terms } from './service.js'

function safeTrace(trace) {
  const safe = trace && typeof trace === 'object' ? trace : {}
  return {
    ...safe,
    entities: Array.isArray(safe.entities) ? safe.entities : [],
    paths: Array.isArray(safe.paths) ? safe.paths : [],
    attempts: Array.isArray(safe.attempts) ? safe.attempts : [],
  }
}
function safeClaims(claims) {
  return (Array.isArray(claims) ? claims : [])
    .filter((claim) => claim && typeof claim === 'object')
    .map((claim) => ({
      ...claim,
      citations: Array.isArray(claim.citations) ? claim.citations : [],
    }))
}
function safeCitations(citations) {
  return Array.isArray(citations) ? citations.filter((item) => item && typeof item === 'object') : []
}
// 异常响应形状（如缺少 trace）不应让问答区整体消失：展示前补齐卡片渲染需要的数组与对象。
function safeAnswer(answer) {
  const safe = answer && typeof answer === 'object' ? answer : {}
  const parts = (Array.isArray(safe.subanswers) && safe.subanswers.length ? safe.subanswers : [safe])
    .filter((part) => part && typeof part === 'object')
    .map((part) => ({
      ...part,
      claims: safeClaims(part.claims),
      citations: safeCitations(part.citations),
      trace: safeTrace(part.trace),
    }))
  return {
    ...safe,
    claims: safeClaims(safe.claims),
    citations: safeCitations(safe.citations),
    trace: safeTrace(safe.trace),
    parts,
  }
}

export function useAnswerView(result, compared) {
  const cards = computed(() => {
    const r = result.value
    if (!r || r.conversation?.needs_choice) return []
    return (
      compared.value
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
  })
  const references = computed(() => {
    const r = result.value
    if (!r || r.conversation?.needs_choice) return []
    const answers = compared.value ? [r.rag, r.sag, r.hybrid] : [r]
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
  })
  const imageReferences = computed(() => references.value.filter((item) => item.kind === 'image'))
  const textReferences = computed(() => references.value.filter((item) => item.kind === 'text'))
  const fileReferences = computed(() => references.value.filter((item) => item.kind === 'file'))
  function citations(part, answer) {
    return [...new Set(part.claims.flatMap((c) => c.citations))]
      .filter((id) => typeof id === 'string')
      .map((id) => {
        const index = answer.citations.findIndex((c) => c.id === id)
        return { ...(index >= 0 ? answer.citations[index] : { id }), n: index + 1 }
      })
  }
  // Comparison arms number citations independently. Keep those references inline.
  const sources = computed(() => {
    if (compared.value) return []
    const rows = new Map()
    for (const { parts, a } of cards.value) {
      for (const part of parts) {
        for (const c of citations(part, a)) {
          if (c.id && c.n > 0) rows.set(c.id, c)
        }
      }
    }
    return [...rows.values()].sort((a, b) => a.n - b.n)
  })
  const related = computed(() => {
    const keys = new Set(cards.value.flatMap(({ keywords }) => keywords))
    return [...keys].filter((key) => terms.value.has(key)).slice(0, 4)
  })
  function link(t) {
    return '#network/' + t.entities[0] + '/' + t.paths.map(factKey).join(',')
  }

  return { cards, references, imageReferences, textReferences, fileReferences, citations, sources, related, link }
}
