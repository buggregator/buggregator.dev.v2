import assert from 'node:assert/strict'
import { test } from 'node:test'
import { PAGE_EXAMPLES } from '../app/data/html-pages-demo.ts'
import { pagePieces } from '../app/shared/lib/html-pages/page-pieces.ts'

test('the pieces of a page are the page itself, whatever is typed', () => {
  for (const html of [...PAGE_EXAMPLES.map(e => e.html), '', '<style>', '<script>let a = "</script', '<style></style><p id="a">1</p>']) {
    assert.equal(pagePieces(html).map(p => p.text).join(''), html)
  }
})

test('tags, style and script have colours of their own', () => {
  const kind = (text: string) => pagePieces('<style>p { color: #1c2430 }</style><p id="a"></p><script>const n = 1</script>').find(p => p.text === text)?.kind
  assert.deepEqual(['color', '#1c2430', 'p', 'id', '"a"', 'const', '1'].map(kind), ['keyword', 'number', 'keyword', 'name', 'string', 'keyword', 'number'])
})
