// Run: npm run test:metrics (node --test). Charts and story of /features/metrics (#12095).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { activeRange, clock, latestValue, type Metric, type MetricSet } from '../app/shared/lib/metrics/metric.ts'
import { buildChart, niceCeil } from '../app/shared/lib/metrics/chart.ts'
import { chartText } from '../app/shared/lib/metrics/chart-text.ts'
import { metricByName, storySteps, troubleRange } from '../app/data/metrics-demo.ts'

const set: MetricSet = JSON.parse(readFileSync(new URL('../app/data/mocks/metrics-feature.json', import.meta.url), 'utf8'))
const options = { width: 260, height: 96, split: false, labelEvery: 7 }
const tiny = (metric: Partial<Metric>) => ({ name: 'x', service: 's', unit: '', by: null, ...metric }) as Metric
const tinySet = { startMinute: 0, stepMinutes: 1, metrics: [] }

test('12 metrics of 5 services, each series as long as the others', () => {
  assert.equal(set.metrics.length, 12)
  assert.equal(new Set(set.metrics.map(m => m.service)).size, 5)
  for (const m of set.metrics) {
    for (const values of [...Object.values(m.all), ...(m.split ?? []).map(s => s.values)]) assert.equal(values.length, 27, m.name)
    assert.equal(Boolean(m.by), Boolean(m.split), m.name)
  }
})

test('the story names charts that exist and takes its time from the data', () => {
  const steps = storySteps(set)
  for (const s of steps) assert.ok(metricByName(set, s.metric))
  assert.deepEqual(set.metrics.slice(0, steps.length).map(m => m.name), steps.map(s => s.metric))
  assert.equal(steps[0]!.text, 'At 12:26 payments start to time out.')
  assert.deepEqual(troubleRange(set), [16, 20])
  assert.throws(() => metricByName(set, 'nope'), /No metric nope/)
})

test('clock and active range', () => {
  assert.equal(clock(712), '11:52')
  assert.equal(clock(24 * 60 + 5), '00:05')
  assert.deepEqual(activeRange([0, null, 2, 0, 1, 0]), [2, 4])
  assert.equal(activeRange([0, null]), null)
})

test('the scale ends at a round number', () => {
  assert.deepEqual([0, 1, 3, 24, 26, 101, 1840].map(niceCeil), [1, 1, 5, 25, 50, 200, 2000])
})

test('counter: bars are stacked and start at zero', () => {
  const metric = tiny({ type: 'counter', all: { increase: [3, 0] }, by: 'k', split: [{ label: 'a', values: [1, 0] }, { label: '500', values: [2, null] }] })
  const chart = buildChart(metric, tinySet, { ...options, split: true })
  assert.equal(chart.lines.length, 0)
  assert.equal(chart.bars.length, 2)
  const [a, b] = chart.bars
  const floor = chart.plot.top + chart.plot.height
  assert.equal(a!.y + a!.height, floor)
  assert.ok(Math.abs(b!.y + b!.height - a!.y) < 0.11)
  assert.equal(b!.color, 'var(--m-error)')
  assert.deepEqual(chart.legend.map(l => l.label), ['a', '500'])
})

test('only the culprits of the story are orange', () => {
  const hot = set.metrics.flatMap(m => buildChart(m, set, { ...options, split: true }).legend.filter(l => l.color === 'var(--m-hot)').map(l => `${m.name} ${l.label}`))
  assert.deepEqual(hot, ['payments.failed timeout', 'queue.jobs.waiting emails'])
})

test('gauge: one line, no legend, a gap where there is no value', () => {
  const chart = buildChart(tiny({ type: 'gauge', all: { avg: [1, 2, null, 4] } }), tinySet, options)
  assert.equal(chart.lines.length, 1)
  assert.equal(chart.lines[0]!.d.match(/M/g)!.length, 2)
  assert.deepEqual(chart.legend, [])
})

test('gauge: percent ends at 100, memory does not start at zero', () => {
  const grid = (name: string) => buildChart(metricByName(set, name), set, options).grid.map(g => g.label)
  assert.deepEqual(grid('cache.hit_ratio'), ['50', '75', '100'])
  assert.equal(grid('process.memory.usage')[0], '100')
})

test('distribution: percentiles together, p95 of each when split', () => {
  const metric = metricByName(set, 'checkout.duration')
  assert.deepEqual(buildChart(metric, set, options).legend.map(l => l.label), ['p99', 'p95', 'p50'])
  assert.deepEqual(buildChart(metric, set, { ...options, split: true }).legend.map(l => l.label), ['card', 'paypal'])
})

test('geometry: steps fill the plot, bars stand in the middle of theirs, the band covers whole steps', () => {
  // 260 wide: the plot is 34…256, four steps of 55.5; 96 high: 6…80.
  const box = { ...options, labelEvery: 2 }
  const bars = buildChart(tiny({ type: 'counter', all: { increase: [10, 5, 0, 10] } }), tinySet, { ...box, band: [1, 2] })
  assert.deepEqual(bars.plot, { left: 34, right: 256, top: 6, height: 74 })
  assert.deepEqual(bars.bars.map(b => [b.x, b.y, b.width, b.height]), [[35, 6, 53.5, 74], [90.5, 43, 53.5, 37], [201.5, 6, 53.5, 74]])
  assert.deepEqual(bars.band, { x: 89.5, width: 111 })
  assert.deepEqual(bars.ticks, [{ x: 117.3, label: '00:01' }, { x: 228.3, label: '00:03' }])
  assert.equal(buildChart(tiny({ type: 'gauge', all: { avg: [0, 10] } }), tinySet, options).lines[0]!.d, 'M89.5 80L200.5 6')
})

test('axis: thousands are short, memory goes up from its own low', () => {
  const grid = (values: number[], unit = '') => buildChart(tiny({ type: 'gauge', unit, all: { avg: values } }), tinySet, options).grid.map(g => g.label)
  assert.deepEqual(grid([2000]), ['0', '1k', '2k'])
  assert.deepEqual(grid([5]), ['0', '2.5', '5'])
  assert.deepEqual(grid([110, 190], 'MiB'), ['100', '150', '200'])
})

test('nothing is drawn outside the plot; the band covers its steps', () => {
  for (const metric of set.metrics) {
    for (const split of [false, true]) {
      const { plot, bars, lines, band, ticks } = buildChart(metric, set, { ...options, split, band: [16, 20] })
      const inside = (y: number) => y >= plot.top - 0.1 && y <= plot.top + plot.height + 0.1
      assert.ok(bars.every(b => inside(b.y) && inside(b.y + b.height)), metric.name)
      const ys = lines.flatMap(l => [...l.d.matchAll(/ (-?[\d.]+)/g)].map(m => Number(m[1])))
      assert.ok(ys.every(inside), metric.name)
      assert.ok(band!.width > 0 && band!.x + band!.width <= plot.right)
      assert.equal(ticks[0]!.label, '11:56')
    }
  }
})

test('the number on a card says what it is', () => {
  const latest = (name: string) => latestValue(metricByName(set, name), set.stepMinutes)
  assert.equal(latest('payments.failed').note, 'payments in 2 minutes')
  assert.equal(latest('checkout.duration').note, 'p95')
  assert.match(latest('checkout.duration').value, /^\d+ ms$/)
  assert.equal(latest('process.memory.usage').note, 'average')
  assert.equal(latest('queue.jobs.waiting').note, 'jobs')
  assert.equal(latestValue(tiny({ type: 'gauge', unit: '%', all: { avg: [99.64] } }), 2).value, '99.6 %')
  assert.equal(latestValue(tiny({ type: 'gauge', unit: 'ms', all: { avg: [100.4] } }), 2).value, '100 ms')
  assert.deepEqual(latestValue(tiny({ type: 'gauge', unit: 'job', all: { avg: [1234.4, null] } }), 2), { value: '1,234', note: 'jobs' })
})

test('only full steps: a counter does not start with a false dip', () => {
  for (const metric of set.metrics) {
    if (metric.type === 'counter' && metric.name !== 'payments.failed') assert.ok(metric.all.increase[0]! > metric.all.increase[1]! / 2, metric.name)
  }
})

test('a chart in words: time, last and highest value of each series', () => {
  const counter = tiny({ type: 'counter', all: { increase: [3, 1] }, by: 'k', split: [{ label: 'a', values: [1, 0] }, { label: 'b', values: [null, null] }] })
  assert.equal(chartText(counter, tinySet, true), 'x, added in 1 minutes, 00:00 to 00:01. a: last 0, highest 1 at 00:00. b: no values.')
  assert.equal(chartText(counter, tinySet, false), 'x, added in 1 minutes, 00:00 to 00:01. All: last 1, highest 3 at 00:00.')
  assert.match(chartText(metricByName(set, 'checkout.duration'), set, true), /^checkout\.duration, p95, 11:54 to 12:46\. card: last \d+ ms, highest [\d,]+ ms at 12:\d\d\. paypal: /)
  assert.match(chartText(metricByName(set, 'checkout.duration'), set, false), /to 12:46\. p99: .* p95: .* p50: /)
})
