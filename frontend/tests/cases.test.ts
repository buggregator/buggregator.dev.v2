// Run: npm run test:cases (node --test). Case pages (#9860): the file format
// and how sections split into prose and code tabs.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { anchorId, checkCaseRelated, parseCase, sectionBlocks, toCaseSummary } from '../server/lib/cases.ts'
import { tipImages } from '../server/lib/tips.ts'
import { FEATURE_CASES } from '../app/data/feature-cases.ts'
import { FEATURE_PAGES, type FeatureId } from '../app/data/features.ts'

const here = import.meta.dirname
const fm = (extra = '') => `---
slug: a-case
title: A case
description: What it shows.
related: [one-tip]
feature_page: /features/queue-jobs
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

test('a case names its feature page: the breadcrumb and the card take it from there', () => {
  const c = parseCase('a-case', `${fm()}Lead.\n\n## S\nx\n`)
  assert.deepEqual(c.feature, { label: 'Queue jobs', to: '/features/queue-jobs' })
  assert.deepEqual(toCaseSummary(c), {
    slug: 'a-case', title: 'A case', description: 'What it shows.', feature: c.feature, published: '2026-12-11', modified: '2026-12-11',
  })
  const broken = `${fm()}Lead.\n\n## S\nx\n`.replace('/features/queue-jobs', '/features/nothing')
  assert.throws(() => parseCase('a-case', broken), /feature_page: «\/features\/nothing» is no feature page/)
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

// Width and height from the header of a lossy or a lossless WebP file.
function webpSize(file: string): string {
  const b = readFileSync(file)
  const kind = b.toString('latin1', 12, 16)
  if (kind === 'VP8 ') return `${b.readUInt16LE(26) & 0x3fff}x${b.readUInt16LE(28) & 0x3fff}`
  if (kind === 'VP8L') {
    const bits = b.readUInt32LE(21)
    return `${(bits & 0x3fff) + 1}x${((bits >> 14) & 0x3fff) + 1}`
  }
  return `${b.readUIntLE(24, 3) + 1}x${b.readUIntLE(27, 3) + 1}`
}

test('every picture of a case is a file of the size it names, for a phone too', () => {
  const dir = join(here, '..', 'content', 'cases')
  for (const f of readdirSync(dir)) {
    for (const { src, sizes } of tipImages(readFileSync(join(dir, f), 'utf8'))) {
      const file = join(here, '..', 'public', src)
      assert.ok(existsSync(file), src)
      assert.equal(webpSize(file), sizes[0], src)
      if (sizes[1]) assert.equal(webpSize(file.replace(/\.webp$/, '-390.webp')), sizes[1], `${src}, phone`)
    }
  }
})

test('the line to a case under a feature page opens a case that exists', () => {
  const slugs = readdirSync(join(here, '..', 'content', 'cases')).map(f => `/cases/${f.replace(/\.md$/, '')}`)
  for (const [id, link] of Object.entries(FEATURE_CASES)) {
    assert.ok(slugs.includes(link.to), link.to)
    assert.match(readFileSync(join(here, '..', `app/pages${FEATURE_PAGES[id as FeatureId].to}.vue`), 'utf8'), /<FeatureRelated/, id)
  }
})
