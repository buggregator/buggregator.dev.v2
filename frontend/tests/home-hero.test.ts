// Run: npm run test:home-hero (node --test). The first screen of the home page
// (#14267): one window for the person and the AI agent.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { binaryOneLiners } from '../app/composables/useServerBinary.ts'
import { CONNECT_CLAUDE, HERO_SHOT, ORDER_ANSWERS } from '../app/data/home-hero.ts'

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const hero = (locale: string) => JSON.parse(read(`i18n/locales/${locale}.json`)).hero
const keys = (o: object, at = ''): string[] => Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? keys(v, `${at}${k}.`) : [`${at}${k}`]))
const LOCALES = ['en', 'ru', 'es']

test('the agent connects to the address of the page, the run lines need no MCP settings', () => {
  assert.equal(CONNECT_CLAUDE, 'claude mcp add --transport http buggregator http://localhost:8000/mcp')
  const runs = [...LOCALES.map(l => hero(l).command), ...binaryOneLiners('unix'), ...binaryOneLiners('windows')]
  for (const line of runs) assert.doesNotMatch(line, /MCP|8001/)
  // The port of the page is the one every run line opens.
  assert.match(hero('en').command, /127\.0\.0\.1:8000:8000/)
  for (const os of ['unix', 'windows'] as const) assert.match(binaryOneLiners(os)[1]!, /HTTP_ADDR="?127\.0\.0\.1:8000/)
})

test('every language has every text of the first screen', () => {
  for (const l of LOCALES) assert.deepEqual(keys(hero(l)).sort(), keys(hero('en')).sort(), l)
  const en = keys(hero('en'))
  for (const { id } of ORDER_ANSWERS) for (const key of ['name', 'text']) assert.ok(en.includes(`answer.${id}.${key}`), `${id}.${key}`)
  for (const key of ['headline', 'headlineSub', 'subheadline', 'agent.switch', 'agent.run', 'agent.connect', 'agent.setup', 'agent.others', 'answer.question']) assert.ok(en.includes(key), key)
})

test('the picture of the window is there', () => {
  assert.ok(existsSync(new URL(`../public${HERO_SHOT}`, import.meta.url)))
})
