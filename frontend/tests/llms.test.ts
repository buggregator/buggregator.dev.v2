// Run: npm run test:llms (node --test). /llms.txt, the list of pages for AI
// assistants: every page in it comes from the data of the site (#13608).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { FEATURE_PAGES } from '../app/data/features.ts'
import { parseCase } from '../server/lib/cases.ts'
import { llmsText } from '../server/lib/llms.ts'
import { TIP_FEATURES } from '../server/lib/tips.ts'

const SITE = 'https://buggregator.dev'
const casesDir = new URL('../content/cases/', import.meta.url)
const cases = readdirSync(casesDir).filter(f => f.endsWith('.md'))
  .map(f => parseCase(f.replace('.md', ''), readFileSync(new URL(f, casesDir), 'utf8')))
const text = llmsText({ site: SITE, tipCount: 105, cases })

const section = (title: string) => text.split(`\n## ${title}\n`)[1]!.split('\n## ')[0]!.trim().split('\n')

test('every feature page is in it once', () => {
  const urls = section('Features').map(line => /\]\(([^)]+)\)/.exec(line)![1])
  assert.deepEqual([...urls].sort(), Object.values(FEATURE_PAGES).map(p => SITE + p.to).sort())
})

test('it names the tips, how many there are and what they are about', () => {
  const [line, ...rest] = section('Tips')
  assert.deepEqual(rest, [])
  assert.ok(line!.startsWith(`- [Tips](${SITE}/tips): 105 `), line)
  for (const feature of TIP_FEATURES) assert.ok(line!.includes(feature), feature)
})

test('it names every case with its title and description', () => {
  assert.ok(cases.length >= 3)
  assert.deepEqual(section('Cases'), [
    `- [All cases](${SITE}/cases)`,
    ...cases.map(c => `- [${c.title}](${SITE}/cases/${c.slug}): ${c.description}`),
  ])
})

test('a new case comes in by itself, and the address is that of the site', () => {
  const added = { slug: 'new-one', title: 'A new one', description: 'What it is about.' }
  const other = llmsText({ site: 'http://localhost:3000', tipCount: 1, cases: [added] })
  assert.ok(other.includes('- [A new one](http://localhost:3000/cases/new-one): What it is about.\n'))
  assert.ok(!other.includes('](https://buggregator.dev'))
})

test('no file in public/ stands before the route', () => {
  assert.ok(!existsSync(new URL('../public/llms.txt', import.meta.url)))
})
