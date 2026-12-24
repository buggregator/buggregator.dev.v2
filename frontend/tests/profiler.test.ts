// Run: npm run test:profiler (node --test). Numbers, charts and samples of /features/profiler (#12184).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { barsOf, changeOf, formatCallTime, formatMemory, formatMs, functionIn, hottestPath, pathTo, runOf, savedBy, ticksOf, topFunctions, type ProfileSet } from '../app/components/features/profiler/profile.ts'
import { FIXES, HOT_FUNCTION, SLOW_CREATE, STORY } from '../app/components/features/profiler/report-story.ts'
import { FRAMEWORKS, IN_CODE } from '../app/components/features/profiler/samples.ts'

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const profiles: ProfileSet = JSON.parse(read('app/components/features/profiler/profiles.json'))
const { runs, functions, graph, comparison, looks } = profiles
const RUNS = [[false, false], [true, false], [false, true], [true, true]] as const

test('the four positions of the switches', () => {
  assert.deepEqual(RUNS.map(fixes => formatMs(runs[runOf(fixes)].ms)), ['242.6 ms', '235.2 ms', '28.8 ms', '21.8 ms'])
})

test('what a fix saves depends on the other one', () => {
  const saved = (fixes: readonly [boolean, boolean], fix: 0 | 1) => savedBy(runs, fixes, fix).toFixed(1)
  assert.equal(saved([true, false], 0), '7.4')
  assert.equal(saved([true, true], 0), '7.0')
  assert.equal(saved([false, true], 1), '213.7')
  assert.equal(saved([true, true], 1), '213.4')
})

test('the story says the measured numbers', () => {
  const text = (fixes: readonly [boolean, boolean]) => STORY[runOf(fixes)].map(p => typeof p === 'string' ? p : p.strong).join('')
  assert.match(text([false, false]), /800 orders and runs 800 queries/)
  assert.equal(functionIn(barsOf(runs.none), 'PDOStatement::execute')!.calls, 800)
  assert.ok(text([true, false]).includes(`${savedBy(runs, [true, false], 0).toFixed(1)} ms`))
  assert.ok(text([false, true]).includes(`${savedBy(runs, [false, true], 1).toFixed(1)} ms`))
  assert.ok(text([false, true]).includes(formatMs(functionIn(barsOf(runs.formatter), 'App\\Orders::linesOf')!.ms)))
  assert.ok(text([true, true]).includes('From 242.6 to 21.8 ms'))
  assert.match(text([true, true]), /213\.7 .* 7\.0/)
  assert.equal(functionIn(barsOf(runs.none), HOT_FUNCTION)!.calls, 4015)
  assert.match(FIXES[1].title, /4,015/)
})

test('bars: depth, caller and own time; keys are unique in every run', () => {
  for (const run of Object.values(runs)) {
    const bars = barsOf(run)
    assert.equal(new Set(bars.map(b => b.key)).size, bars.length)
    assert.ok(bars.every(b => b.own >= 0 && b.depth < 7), 'own time and depth')
    assert.ok(Math.abs(bars.reduce((sum, b) => sum + b.own, 0) - run.ms) < 0.01, 'own times add up to the run')
  }
  const hot = functionIn(barsOf(runs.none), HOT_FUNCTION)!
  assert.deepEqual([hot.depth, hot.caller, hot.own], [6, SLOW_CREATE, 136.455])
  assert.equal(functionIn(barsOf(runs.both), 'PDO::prepare'), undefined)
})

test('bars keep one order in all runs, so none moves in the page', () => {
  const orders = Object.values(runs).map(run => barsOf(run).map(b => b.key))
  for (const a of orders) for (const b of orders) assert.deepEqual(a.filter(k => b.includes(k)), b.filter(k => a.includes(k)))
})

test('ruler: a step that fits the width, no label at the very end', () => {
  assert.deepEqual(ticksOf(242.557), [0, 40, 80, 120, 160, 200])
  assert.deepEqual(ticksOf(28.816), [0, 5, 10, 15, 20, 25])
  assert.deepEqual(ticksOf(21.807), [0, 5, 10, 15, 20])
  assert.deepEqual(ticksOf(60), [0, 10, 20, 30, 40, 50])
})

test('top functions: main() leads by total time, the formatter by its own', () => {
  assert.deepEqual(topFunctions(functions, 'total', 9).map(f => f.name).slice(0, 2), ['main()', '{closure}'])
  const own = topFunctions(functions, 'own', 9)
  assert.deepEqual(own.slice(0, 2).map(f => f.name), [HOT_FUNCTION, 'NumberFormatter::formatCurrency'])
  assert.equal(own.length, 9)
  assert.equal(functions[0]!.name, 'main()', 'the data stays as it was')
})

test('graph: the hottest path and the way to a box', () => {
  const names = (ids: number[]) => ids.map(id => graph.nodes.find(n => n.id === id)!.name)
  const hot = hottestPath(graph)
  assert.deepEqual(names(hot), ['main()', '{closure}', 'App\\MonthReport::render', 'App\\MonthReport::row', 'App\\Money::format', SLOW_CREATE, HOT_FUNCTION])
  assert.deepEqual(pathTo(graph, hot.at(-1)!), hot)
  const query = graph.nodes.find(n => n.name === 'PDO::prepare')!
  assert.deepEqual(names(pathTo(graph, query.id)).slice(-3), ['App\\MonthReport::row', 'App\\Orders::linesOf', 'PDO::prepare'])
  assert.deepEqual(pathTo(graph, hot[0]!), [hot[0]])
})

test('comparison: change in words and percent', () => {
  assert.deepEqual(changeOf([5, 5]), { text: 'no change' })
  assert.deepEqual(changeOf([161152, 161792]), { text: 'about the same' })
  assert.deepEqual(changeOf([100, 98]), { text: '−2 %', kind: 'better' })
  assert.deepEqual(changeOf([800, 0]), { text: '−100 %', kind: 'better' })
  assert.deepEqual(changeOf([0, 3]), { text: 'new', kind: 'worse' })
  const row = (name: string) => comparison.find(r => r.name === name)!
  assert.equal(changeOf(row(HOT_FUNCTION).time).text, '−99.9 %')
  assert.deepEqual(changeOf(row('PDO::query').time), { text: '+608 %', kind: 'worse' })
  assert.deepEqual(row('NumberFormatter::formatCurrency').calls, [4015, 4015])
})

test('units', () => {
  assert.deepEqual([0, 552, 1120, 161152, 1886240].map(formatMemory), ['0 B', '552 B', '1.1 KB', '157 KB', '1.80 MB'])
  assert.deepEqual([formatCallTime(136.455, 4015), formatCallTime(242.557, 1)], ['34.0 µs', '242.6 ms'])
})

test('the Sentry profile: 16 of 22 looks found the slow line', () => {
  assert.equal(looks.length, 22)
  assert.equal(looks.filter(l => l.stack.includes(SLOW_CREATE)).length, 16)
})

test('no sample that does not work, and profiling is switched on where it is off', () => {
  const samples = [...FRAMEWORKS, ...IN_CODE]
  const code = (id: string) => samples.find(s => s.id === id)!.code!
  for (const { id, code: text } of samples) {
    assert.doesNotMatch(text!, /WebStorage\(\s*'http|\^0\.2/, id)
  }
  assert.match(code('laravel'), /^XHPROF_ENABLED=true$/m)
  assert.match(code('symfony'), /^ {4}enabled: true$/m)
  assert.match(read('app/pages/features/profiler.vue'), /Laravel and Symfony send nothing until/)
})
