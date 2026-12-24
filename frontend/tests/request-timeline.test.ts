// Run: npm run test:timeline (node --test). The model page, the rule for equal
// queries and the lanes of /features/request-timeline (#12163).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { codeLines, formatMs, hintFor, ordersRequest, requestLanes, type OrdersLoad } from '../app/components/features/request-timeline/orders-page.ts'
import { compareQueries, EXAMPLES, normalizeSql } from '../app/components/features/request-timeline/normalize-sql.ts'
import { axisMarks, percent } from '../app/components/features/request-timeline/lanes.ts'
import { PAYMENT_END_MS, paymentLanes, paymentNote } from '../app/components/features/request-timeline/payment.ts'

const load = (orders: number, queryMs = 2.1, isEager = false): OrdersLoad => ({ orders, queryMs, isEager })
const total = (...args: Parameters<typeof load>) => Math.round(ordersRequest(load(...args)).totalMs)

// The cases of TestNormalizeSQL, server v2.23.0, modules/sentry/n_plus_one_test.go.
const GO_CASES: Array<[name: string, query: string, want: string]> = [
  ['laravel mysql placeholder', 'select * from `comments` where `comments`.`post_id` = ? and `comments`.`post_id` is not null', 'select * from `comments` where `comments`.`post_id` = ? and `comments`.`post_id` is not null'],
  ['inlined number', 'select * from "users" where "id" = 42 limit 1', 'select * from "users" where "id" = ? limit ?'],
  ['inlined string with quote', "select * from users where email = 'o''brien@x.io'", 'select * from users where email = ?'],
  ['postgres params', 'SELECT * FROM posts WHERE user_id = $1 AND status = $2', 'SELECT * FROM posts WHERE user_id = ? AND status = ?'],
  ['eloquent IN list', 'select * from `tags` where `tags`.`id` in (?, ?, ?)', 'select * from `tags` where `tags`.`id` IN (?)'],
  ['IN list of literals', 'select * from tags where id in (1,2,3,4)', 'select * from tags where id IN (?)'],
  ['VALUES rows', 'insert into logs (a, b) values (?, ?), (?, ?)', 'insert into logs (a, b) VALUES (?)'],
  ['identifier digits kept', 'select t1.col2 from t1 where t1.x2fa = 7', 'select t1.col2 from t1 where t1.x2fa = ?'],
  ['whitespace', 'select *\n  from   users\twhere id = 1', 'select * from users where id = ?'],
  ['decimal', 'update p set price = 9.99 where id = 3', 'update p set price = ? where id = ?'],
]

for (const [name, query, want] of GO_CASES) {
  test(`normalizeSql as in the server: ${name}`, () => assert.equal(normalizeSql(query), want))
}

test('a no-break space is no space for the server', () => {
  assert.equal(normalizeSql('select\u00a01'), 'select\u00a0?')
  assert.equal(compareQueries('select * from a', 'select *\u00a0from a'), 'different')
})

test('two queries: same, different, only capitals, one missing', () => {
  assert.deepEqual(EXAMPLES.map(e => compareQueries(e.first, e.second)), ['same', 'same', 'same', 'different', 'capitals'])
  assert.equal(compareQueries('INSERT INTO a VALUES (1,\'x\'),(2,\'y\')', 'INSERT INTO a VALUES ($1, $2)'), 'same')
  assert.equal(compareQueries('', ''), 'empty')
  assert.equal(compareQueries('select 1', ' \n '), 'empty')
})

test('the request takes what it took on the stand: 20 orders at 2.1 ms are 142 ms, in one query 74 ms', () => {
  assert.equal(total(20), 142)
  assert.equal(total(20, 2.1, true), 74)
  assert.equal(total(20, 0.3), 106)
  // Each order adds its query and 1.3 ms.
  assert.ok(Math.abs(ordersRequest(load(200)).totalMs - ordersRequest(load(199)).totalMs - 3.4) < 1e-9)
})

test('queries: two of the page, then one per order or one for all', () => {
  assert.deepEqual([ordersRequest(load(20)).queryCount, ordersRequest(load(1)).queryCount, ordersRequest(load(200, 2.1, true)).queryCount], [22, 3, 3])
  assert.equal(formatMs(ordersRequest(load(20)).queriesMs), '47.5 ms')
})

test('every item of the two requests: start, time and line', () => {
  const rows = (isEager: boolean) => ordersRequest(load(20, 2.1, isEager)).items.map(i => [i.id, Math.round(i.startMs * 10) / 10, Math.round(i.durationMs * 100) / 100, i.line])
  const start = [['log-start', 4, 0, undefined], ['count', 8, 2.4, undefined], ['list', 12, 3.1, undefined]]
  const calls = [['cache-get', 20, 0.6, undefined], ['rates', 22, 38, undefined], ['cache-put', 61, 0.5, undefined]]
  assert.deepEqual(rows(false), [['request', 0, 142.4, undefined], ...start, ...calls, ['block', 66, 66.7, 31], ['view', 134.5, 3.5, undefined], ['log-end', 138, 0, undefined], ['job', 139, 1, undefined]])
  assert.deepEqual(rows(true), [['request', 0, 74.4, undefined], ...start, ['eager', 16, 2.58, 29], ...calls, ['view', 66.5, 3.5, undefined], ['log-end', 70, 0, undefined], ['job', 71, 1, undefined]])
  // Below five: one after another, 3.4 ms apart.
  const singles = ordersRequest(load(3)).items.filter(i => i.id.startsWith('single'))
  assert.deepEqual(singles.map(i => [Math.round(i.startMs * 10) / 10, i.line]), [[66, 31], [69.4, 31], [72.8, 31]])
})

test('lanes: each item in its own, the queries counted one by one', () => {
  const lanes = requestLanes(ordersRequest(load(20)))
  assert.deepEqual(lanes.map(l => [l.name, l.count ?? l.bars.length, l.bars.length]), [
    ['Request', 1, 1], ['Queries', 22, 3], ['Cache', 2, 2], ['Logs', 2, 2], ['HTTP out', 1, 1], ['Jobs', 1, 1], ['Views', 1, 1],
  ])
  const block = lanes[1]!.bars.find(b => b.text)!
  assert.deepEqual([block.text, block.tone], ['×20', 'repeat'])
})

test('the hint in words, for one order too', () => {
  assert.equal(hintFor(load(20)).text, 'took 42 ms, from')
  assert.match(hintFor(load(1)).text, /^One query, no hint/)
  assert.match(hintFor(load(4)).text, /^4 equal queries, no hint/)
  assert.equal(hintFor(load(1, 2.1, true)).text, 'The customer comes in one query. No hint.')
  assert.equal(hintFor(load(20, 2.1, true)).text, 'All 20 customers come in one query. No hint.')
})

test('a block and a hint from five equal queries, single queries below', () => {
  const customers = (orders: number) => ordersRequest(load(orders)).items.filter(i => i.title.includes('from `customers`'))
  assert.deepEqual(customers(5).map(i => [i.id, i.times, i.sumMs]), [['block', 5, 10.5]])
  assert.deepEqual(customers(4).map(i => [i.id, i.times]), [['single-0', undefined], ['single-1', undefined], ['single-2', undefined], ['single-3', undefined]])
  assert.deepEqual([1, 4, 5, 200].map(n => hintFor(load(n)).kind), ['quiet', 'quiet', 'repeat', 'repeat'])
  assert.equal(hintFor(load(200, 2.1, true)).kind, 'eager')
})

test('the items stand in order, inside the request, with ids of their own', () => {
  for (const args of [[1], [4], [5], [20], [200], [1, 0.3], [200, 2.1, true]] as Array<Parameters<typeof load>>) {
    const { items, totalMs, mainId } = ordersRequest(load(...args))
    assert.deepEqual(items.map(i => i.startMs), items.map(i => i.startMs).toSorted((a, b) => a - b))
    assert.equal(items[0]!.lane, 'Request')
    assert.ok(items.every(i => i.startMs + i.durationMs <= totalMs))
    assert.equal(new Set(items.map(i => i.id)).size, items.length)
    assert.ok(items.some(i => i.id === mainId))
  }
})

test('the page logs a warning once it is slow', () => {
  const log = (...args: Parameters<typeof load>) => ordersRequest(load(...args)).items.find(i => i.id === 'log-end')!
  assert.equal(log(20).title, 'WARN Slow page: 138 ms for 20 orders')
  assert.equal(log(20).tone, 'warning')
  assert.equal(log(20, 2.1, true).title, 'INFO Page rendered, 20 orders')
  assert.equal(log(1).title, 'INFO Page rendered, 1 order')
})

test('the code: the query in the loop is marked, eager loading replaces it', () => {
  assert.deepEqual(codeLines(load(20)).filter(l => l.tone).map(l => [l.no, l.tone]), [[31, 'repeat']])
  assert.deepEqual(codeLines(load(20, 2.1, true)).filter(l => l.tone).map(l => l.tone), ['fixed', 'fixed', 'fixed'])
  assert.deepEqual(codeLines(load(20)).map(l => l.no), [28, 29, 30, 31, 32, 33])
  assert.deepEqual(codeLines(load(20, 2.1, true)).map(l => l.no), [28, 29, undefined, 30, 31, 32, 33])
  assert.match(codeLines(load(50))[0]!.text, /paginate\(50\)/)
})

test('milliseconds: one digit below 100, none above', () => {
  assert.deepEqual([0.6, 2.4000000000000004, 42, 99.94, 100.4, 420.4].map(formatMs), ['0.6 ms', '2.4 ms', '42 ms', '99.9 ms', '100 ms', '420 ms'])
})

test('the scale of the lanes', () => {
  assert.deepEqual(axisMarks(6269).map(m => m.label), ['0 ms', '1567 ms', '3135 ms', '4702 ms', '6269 ms'])
  assert.deepEqual(axisMarks(100).map(m => m.left), ['0%', '25%', '50%', '75%', '100%'])
  assert.equal(percent(1, 3), '33.333%')
})

test('the failed payment: Monolog brings two logs, mail brings the mail', () => {
  const count = (name: string, sent: Parameters<typeof paymentLanes>[0]) => {
    const lane = paymentLanes(sent).find(l => l.name === name)!
    return lane.count ?? lane.bars.length
  }
  const none = { monolog: false, mail: false }
  const both = { monolog: true, mail: true }
  assert.deepEqual([count('Logs', none), count('Mail', none), count('Request', none)], [8, 0, 3])
  assert.deepEqual([count('Logs', both), count('Mail', both)], [10, 1])
  // Everything fits the scale, and what is marked red is what failed.
  const bars = paymentLanes(both).flatMap(l => l.bars.map(b => ({ ...b, lane: l.name })))
  assert.ok(bars.every(b => b.startMs + b.durationMs <= PAYMENT_END_MS))
  assert.deepEqual(bars.filter(b => b.tone === 'failed').map(b => b.lane), ['Request', 'Logs', 'Logs', 'Errors', 'HTTP out'])
  assert.deepEqual(bars.filter(b => b.tone === 'added').map(b => [b.lane, b.startMs]), [['Logs', 5406], ['Logs', 5410], ['Mail', 5400]])
  // The switched-off data is as it was: nothing is added to it twice.
  assert.equal(count('Logs', none), 8)
  assert.equal(new Set([none, both, { monolog: true, mail: false }, { monolog: false, mail: true }].map(paymentNote)).size, 4)
})
