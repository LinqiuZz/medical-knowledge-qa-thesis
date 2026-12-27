import { normalizeTerm } from './service.js'

// Keep catalog order within each group. For example, QRS should precede longer HPO names containing QRS.
export function filterTerms(terms, input, kind = '') {
  const query = normalizeTerm(input)
  if (!kind && !query) return terms
  const exact = []
  const partial = []
  for (const term of terms) {
    if (kind && term.kind !== kind) continue
    if (!query) {
      partial.push(term)
      continue
    }
    const fields = [term.id, term.name, ...term.aliases].map(normalizeTerm)
    if (fields.includes(query)) exact.push(term)
    else if (fields.some((value) => value.includes(query))) partial.push(term)
  }
  return exact.concat(partial)
}
