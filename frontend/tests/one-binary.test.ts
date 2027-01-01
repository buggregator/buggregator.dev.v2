// Run: npm run test:one-binary (node --test). The comparison with npx and
// Node.js on the home page (#15074): the same figures in every language.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { ONE_BINARY_ROWS } from '../app/data/one-binary.ts'

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const locale = (l: string) => JSON.parse(read(`i18n/locales/${l}.json`))
const LOCALES = ['en', 'ru', 'es']
// «0,5 с» and «0.5 s» are one figure.
const figures = (text: string) => (text.match(/\d+(?:[.,]\d+)?/g) ?? []).map(n => Number(n.replace(',', '.')))

test('the measured figures, the same in every language', () => {
  const measured: Record<string, [number[], number[]]> = {
    install: [[], [121]],
    download: [[48], [83]],
    disk: [[60], [563]],
    rest: [[96], [186]],
    work: [[100], [205]],
    start: [[0.5], [1.9]],
  }
  assert.deepEqual(ONE_BINARY_ROWS.map(r => r.id), Object.keys(measured))
  for (const l of LOCALES) {
    const { rows } = locale(l).home.binary
    assert.deepEqual(Object.keys(rows), Object.keys(measured), l)
    for (const [id, [us, them]] of Object.entries(measured)) {
      assert.deepEqual(figures(rows[id].us), us, `${l} ${id}`)
      assert.deepEqual(figures(rows[id].them), them, `${l} ${id}`)
    }
  }
})

test('a phone keeps three rows: what you install, disk, memory', () => {
  assert.deepEqual(ONE_BINARY_ROWS.filter(r => !('isWide' in r)).map(r => r.id), ['install', 'disk', 'rest'])
})

test('the line of the first screen says what the table says', () => {
  for (const l of LOCALES) {
    const { hero, home } = locale(l)
    assert.deepEqual(figures(hero.figures).slice(0, 2), [...figures(home.binary.rows.disk.us), ...figures(home.binary.rows.rest.us)], l)
  }
})
