/** Constants and checks for links supplied by reports, evidence or the API. */

// URL parsers silently strip CR/LF and TAB; reject them before parsing instead.
const CONTROL = /[\u0000-\u001f\u007f]/

/**
 * Return a browser-normalized absolute HTTPS URL, or '' for anything else.
 * URL.href adds the standard slash for a bare origin and preserves paths that
 * already end with a slash; explicit query strings and fragments are retained.
 */
export function safeHttpsUrl(value) {
  if (typeof value !== 'string' || CONTROL.test(value)) return ''
  const text = value.trim()
  if (!text) return ''
  try {
    const url = new URL(text)
    if (url.protocol !== 'https:' || !url.hostname || url.username || url.password) return ''
    return url.href
  } catch {
    return ''
  }
}

/**
 * Allow only local reader paths. This is used for evidence.reading_url, which
 * the server emits as /ui/books.html?... . Scheme-bearing URLs (javascript:,
 * data:, http:) and protocol-relative URLs are rejected rather than repaired.
 */
export function safeAppPath(value) {
  if (typeof value !== 'string' || CONTROL.test(value)) return ''
  const text = value.trim()
  if (!text || text.startsWith('//') || /^[a-z][a-z0-9+.-]*:/i.test(text)) return ''
  try {
    const base = 'https://heartqa.invalid'
    const url = new URL(text, base)
    if (url.origin !== base || !url.pathname.startsWith('/ui/')) return ''
    return url.pathname + url.search + url.hash
  } catch {
    return ''
  }
}
