import assert from 'node:assert/strict'
import test from 'node:test'

const { safeHttpsUrl, safeAppPath } = await import('../../frontend/src/links.js')

test('safeHttpsUrl accepts only absolute HTTPS and canonicalizes the root slash', () => {
  assert.equal(safeHttpsUrl('https://example.org'), 'https://example.org/')
  assert.equal(safeHttpsUrl('  https://Example.org/a/  '), 'https://example.org/a/')
  assert.equal(safeHttpsUrl('https://example.org/path?x=1#part'), 'https://example.org/path?x=1#part')
})

test('safeHttpsUrl rejects unexpected schemes, malformed URLs and credentials', () => {
  for (const value of [
    'javascript:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    'http://example.org/',
    '//example.org/',
    '/relative',
    'https://',
    'https://example.org/\nignored',
    'https://user@example.org/',
    null,
    undefined,
    42,
  ])
    assert.equal(safeHttpsUrl(value), '', String(value))
})

test('safeAppPath keeps only same-site reader paths', () => {
  assert.equal(safeAppPath('/ui/books.html?book=one&seq=2#p3'), '/ui/books.html?book=one&seq=2#p3')
  assert.equal(safeAppPath(' /ui/books.html '), '/ui/books.html')
  for (const value of [
    '/ui/../api/keys',
    '/api/evaluation/bridge',
    '//evil.example/ui/books.html',
    'https://example.org/ui/books.html',
    'javascript:alert(1)',
    'data:text/html,no',
    '#ask',
    '',
    null,
  ])
    assert.equal(safeAppPath(value), '', String(value))
})
