// Run: npm run test:links (node --test). The arrow of a link that opens another
// tab is one CSS rule (site-parts.css, #12419): nobody draws a second one.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { globSync, readFileSync } from 'node:fs'

const root = new URL('../', import.meta.url)
const read = (file: string) => readFileSync(new URL(file, root), 'utf8')

test('no ↗ typed by hand in a template or a text', () => {
  const files = globSync(['app/**/*.vue', 'i18n/locales/*.json'], { cwd: root })
  assert.ok(files.length > 100)
  assert.deepEqual(files.filter(f => read(f).includes('↗')), [])
})

test('the rule is there', () => {
  assert.match(read('app/assets/css/site-parts.css'), /a\[target="_blank"\]:where\([^{]+::after \{[^}]+--new-tab/)
})
