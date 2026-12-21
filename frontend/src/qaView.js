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
    .filter(([a]) => a)
    .map(([a, title]) => {
      const parts = a.subanswers || [a]
      return {
        a,
        title,
        parts,
        keywords: [...new Set(parts.flatMap((p) => p.trace.entities || []))].slice(0, 3),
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
  return [...new Set(part.claims.flatMap((c) => c.citations))].map((id) => ({
    ...answer.citations.find((c) => c.id === id),
    n: answer.citations.findIndex((c) => c.id === id) + 1,
  }))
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
  if (!trace?.paths?.length || !trace.entities?.length) return ''
  return '#network/' + trace.entities[0] + '/' + trace.paths.map(factKey).join(',')
}