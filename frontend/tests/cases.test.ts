// Run: npm run test:cases (node --test). Case pages (#9860): the file format
// and how sections split into prose and code tabs.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { anchorId, checkCaseRelated, parseCase, sectionBlocks } from '../server/lib/cases.ts'

const here = import.meta.dirname
const fm = (extra = '') => `---
slug: a-case
title: A case
description: What it shows.
related: [one-tip]
checked: { date: 2026-12-11, version: v2.21.0 }
${extra}---
`

test('a case file parses: lead, sections with anchors, dates', () => {
  const c = parseCase('a-case', `${fm()}The lead.\n\n## The problem\nText.\n\n## Run it in CI\nMore.\n`)
  assert.equal(c.title, 'A case')
  assert.match(c.leadHtml, /The lead/)
  assert.deepEqual(c.sections.map(s => s.id), ['the-problem', 'run-it-in-ci'])
  assert.equal(c.published, '2026-12-11')
  assert.equal(c.docs, null)
})

test('broken files fail with every problem listed', () => {
  assert.throws(() => parseCase('a-case', `---\nslug: other\ntitle: ${'x'.repeat(71)}\n---\n## Only\n`), (e: Error) =>
    /slug: «other» differs/.test(e.message) && /title: 71 chars/.test(e.message)
    && /description: required/.test(e.message) && /lead paragraph/.test(e.message))
  assert.throws(() => parseCase('a-case', `${fm()}Lead.\n\n## Same\na\n\n## Same\nb\n`), /same anchor/)
  assert.throws(() => parseCase('a-case', `${fm()}Lead ![](/img/x.webp)\n\n## S\nx\n`), /alt text required/)
  assert.throws(() => parseCase('a-case', `${fm('docs: http://x\n')}Lead.\n\n## S\nx\n`), /docs: an https URL/)
})

test('fences with one group become tabs; the rest stays prose, in order', () => {
  const blocks = sectionBlocks([
    'Before.',
    '```ts title="a.spec.ts" group="e2e" tab="Playwright"\nconst a = 1\n```',
    '```php title="A.php" group="e2e"\n<?php\n```',
    'Between.',
    '```env title=".env"\nA=1\n```',
  ].join('\n\n'))
  assert.deepEqual(blocks.map(b => b.kind), ['html', 'tabs', 'html'])
  const tabs = blocks[1]!
  assert.ok(tabs.kind === 'tabs')
  assert.deepEqual(tabs.tabs.map(t => t.label), ['Playwright', 'A.php'])
  assert.match(tabs.tabs[0]!.html, /a\.spec\.ts/)
  const tail = blocks[2]!
  assert.ok(tail.kind === 'html' && /Between/.test(tail.html) && /\.env/.test(tail.html))
})

test('code boxes show the file name, not only the language', () => {
  const [b] = sectionBlocks('```yaml title=".github/workflows/e2e.yml"\njobs: {}\n```')
  assert.ok(b!.kind === 'html')
  assert.match(b.html, /tip-code-lang">\.github\/workflows\/e2e\.yml</)
})

test('anchors and related tips', () => {
  assert.equal(anchorId('Follow the reset link — with Dusk!'), 'follow-the-reset-link-with-dusk')
  const c = parseCase('a-case', `${fm()}Lead.\n\n## S\nx\n`)
  assert.deepEqual(checkCaseRelated([c], new Set(['one-tip'])), [])
  assert.equal(checkCaseRelated([c], new Set()).length, 1)
})

test('every case file in content/cases parses and its related tips exist', () => {
  const dir = join(here, '..', 'content', 'cases')
  const tips = new Set(readdirSync(join(here, '..', 'content', 'tips')).map(f => f.replace(/\.md$/, '')))
  const cases = readdirSync(dir).filter(f => f.endsWith('.md')).map(f => parseCase(f.replace(/\.md$/, ''), readFileSync(join(dir, f), 'utf8')))
  assert.ok(cases.length >= 1)
  assert.deepEqual(checkCaseRelated(cases, tips), [])
})
