// Run: npm run test:inspector (node --test). Runs, peaks and addresses of /features/inspector (#12202).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { projectKey, projectsAfter, urlParts } from '../app/components/features/inspector/address.ts'
import { chartPoints, exportCode, formatCount, LIMIT_MB, LOAD_WAYS, ORDER_COUNTS, rowHeight, runStory, segmentBars, ticksOf, unnamedStretch, type RunSet } from '../app/components/features/inspector/runs.ts'
import { API_ANSWER, ENV, IN_CODE, SETUP } from '../app/components/features/inspector/samples.ts'
import { jobPeaks, WORKER_ORDERS, workerStory } from '../app/components/features/inspector/worker.ts'

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const { exports: runs, invoice }: RunSet = JSON.parse(read('app/components/features/inspector/runs.json'))
const WAYS = LOAD_WAYS.map(w => w.value)

test('the 12 stored runs are the measured ones', () => {
  assert.deepEqual(WAYS.map(w => runs[w].map(r => [r.peak, Math.round(r.ms)])), [
    [[28.6, 60], [52.16, 416], [78.33, 1154], [125.22, 1855]],
    [[28.61, 68], [28.63, 366], [28.66, 1092], [28.74, 2442]],
    [[26.26, 116], [26.26, 494], [26.26, 1380], [26.26, 2281]],
  ])
})

test('one run fails, and it is under the limit it hit', () => {
  const failed = WAYS.flatMap(w => runs[w].filter(r => r.result === 'error'))
  assert.deepEqual(failed, [runs.get[3]])
  assert.ok(WAYS.every(w => runs[w].every(r => r.peak < LIMIT_MB)))
})

test('chunkById asks once per 1000 orders and once more, the others once', () => {
  const queries = (way: typeof WAYS[number]) => runs[way].map(r => r.segments.filter(([, , type]) => type === 'db.shop').length)
  assert.deepEqual(queries('chunk'), ORDER_COUNTS.map(n => n / 1000 + 1))
  assert.deepEqual([...queries('get'), ...queries('cursor')], Array(8).fill(1))
})

test('the sentence under a run says its own numbers', () => {
  assert.match(runStory('get', 3, runs.get[3]!), /stopped the export.*134217728 bytes/)
  assert.equal(LIMIT_MB * 1024 * 1024, 134217728)
  assert.match(runStory('get', 0, runs.get[0]!), /1\u00A0000 models.*nobody notices/)
  assert.match(runStory('get', 1, runs.get[1]!), /10\u00A0000 models at once in memory\.$/)
  assert.match(runStory('chunk', 3, runs.chunk[3]!), /^51 queries/)
  assert.match(runStory('cursor', 2, runs.cursor[2]!), /least memory/)
})

test('no sentence says which way is faster', () => {
  const page = ['pages/features/inspector.vue', ...['InspectorHero', 'InspectorShots', 'MemoryChart', 'RunResult'].map(c => `components/features/inspector/${c}.vue`)].map(f => read(`app/${f}`))
  const stories = WAYS.flatMap(w => runs[w].map((r, i) => runStory(w, i, r)))
  for (const text of [...page, ...stories]) assert.doesNotMatch(text, /\b(?:faster|fastest|slower|slowest|quicker)\b/i)
})

test('bars stay inside the run; labels only where rows are few', () => {
  for (const run of [...WAYS.flatMap(w => runs[w]), invoice.named, invoice.unnamed]) {
    for (const bar of segmentBars(run)) assert.ok(bar.left >= 0 && bar.left + bar.width <= 100.01, JSON.stringify(bar))
  }
  const view = segmentBars(invoice.unnamed).at(-1)!
  assert.ok(view.left + view.width > 99.5, 'the view ends the request')
  const [query, exception] = segmentBars(runs.get[3]!)
  assert.deepEqual([query!.label, query!.isLabelLeft], ['db.shop, 132.54 ms', false])
  assert.deepEqual([exception!.label, exception!.isLabelLeft], ['out of memory', true])
  assert.ok(segmentBars(runs.chunk[1]!).every(b => b.label === undefined))
})

test('all rows fit the timeline of a fixed height', () => {
  for (const run of WAYS.flatMap(w => runs[w])) assert.ok(rowHeight(run.segments.length) * run.segments.length <= 160)
  assert.equal(rowHeight(1), 26)
  assert.ok(rowHeight(51) * 51 <= 156, 'a little air under many rows')
})

test('ruler: five labels from zero', () => {
  assert.deepEqual(ticksOf(1855.34), [0, 371, 742, 1113, 1484])
})

test('the chart: more memory is higher, get() climbs to the limit', () => {
  const [, a, , b] = chartPoints(runs.get)
  assert.ok(b!.x > a!.x && b!.y < a!.y)
  const [first, last] = [chartPoints(runs.cursor)[0]!, chartPoints(runs.cursor)[3]!]
  assert.equal(first.y, last.y)
})

test('the stretch without a name is the PDF', () => {
  const gap = unnamedStretch(invoice.unnamed)
  const pdf = invoice.named.segments.find(([, , type]) => type === 'pdf')!
  assert.equal(Math.round(gap.ms), 231)
  assert.ok(Math.abs(gap.ms - pdf[1]) < 2)
  assert.ok(pdf[1] / invoice.named.ms > 0.8, 'most of the request')
  assert.ok(gap.left + gap.width <= 100)
})

test('the peak of a worker is the highest so far, as measured', () => {
  const shown = (order: typeof WORKER_ORDERS[number]['value'], reset = false) => jobPeaks(order, reset).map(j => j.shown)
  assert.deepEqual(shown('first'), [39.64, 39.64, 39.64])
  assert.deepEqual(shown('second'), [0.67, 39.64, 39.64])
  assert.deepEqual(shown('last'), [0.67, 0.67, 39.64])
  for (const { value } of WORKER_ORDERS) assert.ok(jobPeaks(value, true).every(j => j.shown === j.needed && !j.isForeign))
  assert.deepEqual(jobPeaks('last', false).map(j => j.isOwn), [true, false, true], '0.67 MB belongs to the first invoice')
  assert.deepEqual(WORKER_ORDERS.map(o => jobPeaks(o.value, false).filter(j => j.isForeign).length), [2, 1, 0])
})

test('the sentence under the worker', () => {
  assert.match(workerStory('second', false), /shown with 39\.64 MB/)
  assert.match(workerStory('last', false), /nobody notices/)
  assert.match(workerStory('last', true), /starts from zero/)
})

test('Laravel queues are named as the ones that reset the peak', () => {
  assert.match(read('app/components/features/inspector/WorkerPeaks.vue'), /<code>queue:work<\/code> resets the peak for you/)
})

test('a project in the address', () => {
  const url = (project: string) => urlParts(project).map(p => p.text).join('')
  assert.equal(projectKey('Shop <b>'), 'shopb')
  assert.equal(url('shop'), 'http://inspector:shop@127.0.0.1:8000')
  assert.equal(url(''), 'http://inspector@127.0.0.1:8000')
  assert.deepEqual(projectsAfter('shop').map(p => [p.key, p.isTarget]), [['default', false], ['shop', true]])
  for (const key of ['', 'default']) assert.deepEqual(projectsAfter(key).map(p => [p.key, p.isTarget]), [['default', true]])
})

test('samples: one address everywhere, the middleware in Setup too', () => {
  for (const code of [ENV, ...IN_CODE.slice(2).map(t => t.code!)]) assert.ok(code.includes('http://inspector@127.0.0.1:8000'))
  assert.ok(SETUP.some(t => t.code!.includes('WebRequestMonitoring')), 'middleware')
  assert.ok(API_ANSWER.includes(`"memory_peak": ${runs.get[3]!.peak}`) && API_ANSWER.includes(`"duration": ${runs.get[3]!.ms}`))
  assert.deepEqual(WAYS.map(w => exportCode(w, 50000).filter(l => l.isLit).length), [1, 2, 1])
  assert.equal(formatCount(50000), '50\u00A0000')
})

test('the shots are there', () => {
  for (const [, name] of read('app/components/features/inspector/InspectorShots.vue').matchAll(/value: '([\w-]+)'/g)) {
    for (const file of [name, `${name}-390`]) assert.ok(existsSync(new URL(`../public/features/inspector-${file}.webp`, import.meta.url)), file)
  }
})
