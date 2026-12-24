// Run: npm run test:traces (node --test). Sums, filters and steps of /features/traces (#12139).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { filterTraces, formatDuration, freePeriods, logsOf, mainSpan, NO_FILTERS, serviceColors, serviceLane, spanTree, traceEnd, type SpanLog, type Trace } from '../app/components/features/traces/trace.ts'
import { CHECKOUT, HEADER_CASES, lanes, MOMENTS, momentAt, nextMoment, spanNote } from '../app/components/features/traces/trace-story.ts'

const { traces, logs }: { traces: Trace[], logs: SpanLog[] } = JSON.parse(readFileSync(new URL('../app/components/features/traces/traces.json', import.meta.url), 'utf8'))
const byName = (name: string) => traces.find(t => t.name === name)!
const checkout = byName(CHECKOUT)
const names = (list: Trace[]) => list.map(t => t.name)
const span = (id: string, parent: string | null, startMs: number, durationMs: number) =>
  ({ id, parent, op: 'x', name: id, service: 's', startMs, durationMs, isFailed: false })

test('durations read as in the app', () => {
  assert.deepEqual([84, 999, 1000, 2310, 6271, 9949, 9950].map(formatDuration), ['84 ms', '999 ms', '1.0 s', '2.3 s', '6.3 s', '9.9 s', '9.9 s'])
})

test('filters: source, errors and the time of the root request', () => {
  assert.equal(filterTraces(traces, NO_FILTERS).length, 11)
  assert.equal(filterTraces(traces, { ...NO_FILTERS, source: 'sentry' }).length, 6)
  assert.deepEqual(names(filterTraces(traces, { ...NO_FILTERS, withErrors: true })), [CHECKOUT, 'GET /api/stock'])
  assert.deepEqual(names(filterTraces(traces, { ...NO_FILTERS, slowerThan: 2000 })), [CHECKOUT, 'App\\Jobs\\SendInvoice'])
  assert.deepEqual(filterTraces(traces, { ...NO_FILTERS, source: 'sentry', withErrors: true }), [])
  // The whole trace took 6271 ms, its request 5148 ms: «slower than» asks the request.
  assert.deepEqual(filterTraces([checkout], { ...NO_FILTERS, slowerThan: 5149 }), [])
  assert.deepEqual(filterTraces([checkout], { ...NO_FILTERS, slowerThan: 5148 }), [checkout])
})

test('order: slowest or newest first, the data stays as it was', () => {
  const before = names(traces)
  assert.deepEqual(names(filterTraces(traces, NO_FILTERS)).slice(0, 3), [CHECKOUT, 'App\\Jobs\\SendInvoice', 'GET /api/search'])
  assert.deepEqual(names(filterTraces(traces, { ...NO_FILTERS, sort: 'recent' })).slice(0, 3), [CHECKOUT, 'GET /api/products', 'GET /products/{id}'])
  assert.deepEqual(names(traces), before)
})

test('spans: parents before children, by start, with their depth', () => {
  const rows = spanTree([span('late', 'root', 9, 1), span('root', null, 0, 10), span('leaf', 'early', 2, 1), span('early', 'root', 1, 3)])
  assert.deepEqual(rows.map(r => [r.id, r.depth]), [['root', 0], ['early', 1], ['leaf', 2], ['late', 1]])
})

test('self time: overlapping children count once, a child is cut to its parent', () => {
  const self = (...children: ReturnType<typeof span>[]) => spanTree([span('root', null, 10, 100), ...children])[0]!.selfMs
  assert.equal(self(), 100)
  assert.equal(self(span('a', 'root', 20, 30), span('b', 'root', 40, 30)), 50)
  assert.equal(self(span('a', 'root', 20, 50), span('b', 'root', 30, 10)), 50)
  assert.deepEqual(freePeriods([0, 100], [[60, 70], [10, 20]]), [[0, 10], [20, 60], [70, 100]])
  assert.equal(self(span('a', 'root', 60, 500)), 50)
  assert.equal(self(span('a', 'root', 0, 500)), 0)
})

test('the checkout: self times and the span opened first', () => {
  const rows = spanTree(checkout.spans)
  const self = Object.fromEntries(rows.map(r => [r.name, r.selfMs]))
  assert.equal(self[CHECKOUT], 22)
  assert.equal(self['checkout.place_order'], 91)
  assert.equal(self['POST /charges'], 32)
  assert.equal(mainSpan(rows).name, 'POST provider /v1/captures')
  assert.equal(traceEnd(checkout.spans), 6269)
})

test('a query repeated five times or more is opened first', () => {
  const rows = spanTree(byName('GET /admin/orders').spans)
  assert.match(mainSpan(rows).name, /customers/)
  assert.equal(spanNote(mainSpan(rows), rows, []).text, 'This query runs 20 times in one request.')
})

test('four of the same query are no pattern yet, five are', () => {
  const queries = (n: number) => spanTree([span('root', null, 0, 100), ...Array.from({ length: n }, (_, i) => ({ ...span(`q${i}`, 'root', i * 2, 1), name: 'select' }))])
  assert.equal(mainSpan(queries(4)).name, 'root')
  assert.equal(mainSpan(queries(5)).name, 'select')
})

test('«the rest is waiting» only for a span over 20 ms that worked under 30 % of it', () => {
  const text = (durationMs: number, childMs: number) => {
    const rows = spanTree([span('root', null, 0, durationMs), span('child', 'root', 0, childMs)])
    return spanNote(rows[0]!, rows, []).text
  }
  assert.match(text(100, 71), /The rest is waiting/)
  assert.match(text(100, 70), /^Starts 0 ms/)
  assert.match(text(20, 19), /^Starts 0 ms/)
  assert.match(text(21, 20), /The rest is waiting/)
})

test('every service of a trace has its own colour', () => {
  for (const { spans } of traces) {
    const colors = Object.values(serviceColors(spans))
    assert.equal(new Set(colors).size, colors.length)
  }
  assert.deepEqual(Object.keys(serviceColors(checkout.spans)), ['gateway', 'checkout', 'payments'])
})

test('every trace has as many spans and errors as its row says', () => {
  for (const t of traces) {
    assert.equal(t.spans.filter(s => s.parent === null).length, 1, t.name)
    assert.equal(spanTree(t.spans).length, t.spans.length, t.name)
    assert.equal(t.spans.some(s => s.isFailed), t.errorCount > 0, t.name)
  }
})

test('notes: story, logs, a failed span, waiting, and the plain start', () => {
  const rows = spanTree(checkout.spans)
  const note = (name: string) => spanNote(rows.find(r => r.name === name)!, rows, logs).text
  assert.match(note('POST provider /v1/captures'), /it succeeded/)
  assert.match(note('checkout.place_order'), /^PaymentTimeout: .* 4 logs in this span\.$/)
  assert.equal(note(CHECKOUT), 'It lasted 5148 ms and worked for 22 ms. The rest is waiting for checkout.')
  assert.match(note('POST /charges'), /^2 logs in this span\. The last one: “Payment captured for NW-20418/)
  assert.equal(note('INSERT orders'), 'Starts 30 ms after the request.')
  const stock = spanTree(byName('GET /api/stock').spans)
  assert.equal(spanNote(stock[2]!, stock, []).text, 'This span failed.')
  const search = spanTree(byName('GET /api/search').spans)
  assert.equal(spanNote(search[1]!, search, []).text, 'It lasted 648 ms and worked for 10 ms. The rest is waiting for the spans below it.')
})

test('logs belong to their trace: other traces have spans with the same ids', () => {
  assert.equal(logsOf(checkout, logs).length, logs.length)
  for (const t of traces.filter(t => t !== checkout)) {
    const rows = spanTree(t.spans)
    for (const row of rows) assert.doesNotMatch(spanNote(row, rows, logsOf(t, logs)).text, /logs in this span/, `${t.name}: ${row.name}`)
  }
})

test('lanes: what each service worked and waited, from the trace', () => {
  assert.deepEqual(lanes(checkout.spans).map(l => [l.name, l.from, l.to, l.ownMs]), [
    ['gateway', 0, 5148, 22],
    ['checkout', 12, 5138, 126],
    ['payments', 57, 6269, 41],
    ['provider', 80, 6251, 6171],
  ])
  assert.deepEqual(serviceLane(checkout.spans, 'checkout').works, [[12, 52], [5052, 5138]])
})

test('the moments of the story are moments of the trace', () => {
  const at = (name: string, edge: 'start' | 'end') => {
    const s = checkout.spans.find(x => x.name === name)!
    return edge === 'start' ? s.startMs : s.startMs + s.durationMs
  }
  assert.deepEqual(MOMENTS.map(m => m.at), [
    at(CHECKOUT, 'start'),
    at('POST payments /charges', 'start'),
    at('POST provider /v1/captures', 'start'),
    at('POST payments /charges', 'end'),
    at(CHECKOUT, 'end'),
    at('POST provider /v1/captures', 'end'),
  ])
  assert.equal(momentAt(0), MOMENTS[0])
  assert.equal(momentAt(5051), MOMENTS[2])
  assert.equal(momentAt(5052), MOMENTS[3])
  assert.equal(momentAt(99999), MOMENTS[5])
})

test('«Next moment» goes through all of them and starts again', () => {
  const seen = [0]
  for (let i = 0; i < MOMENTS.length; i++) seen.push(nextMoment(seen.at(-1)!).at)
  assert.deepEqual(seen, [0, 52, 80, 5052, 5148, 6251, 0])
})

test('a lost header splits the same spans and errors in two rows', () => {
  for (const { rows } of HEADER_CASES) {
    assert.equal(rows.reduce((n, r) => n + r.spans, 0), checkout.spans.length)
    assert.equal(rows.reduce((n, r) => n + r.errors, 0), checkout.errorCount)
  }
  assert.deepEqual(HEADER_CASES.map(c => c.rows.length), [1, 2, 2])
  const payments = checkout.spans.filter(s => s.service === 'payments').length
  assert.equal(HEADER_CASES[1]!.rows[1]!.spans, payments)
})
