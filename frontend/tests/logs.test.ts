// Run: npm run test:logs (node --test). The drawn Logs screen of
// /features/logs: its search, counts, minutes and what it tells (#12170).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  countLevels, countSources, filterLogs, LOG_LEVELS, linesPerMinute, markPieces, minutesOf, NO_FILTERS, searchTerms,
  type LogFilters, type LogLine,
} from '../app/components/features/logs/log-stream.ts'
import { capturedAfterMail, CAPTURED, IN_THE_DATA, PHRASE, tellLogs, TRY_SEARCHES } from '../app/components/features/logs/log-story.ts'
import { LEVEL_ROWS } from '../app/components/features/logs/levels.ts'
import { printed, terminalLines, TERMINALS } from '../app/components/features/logs/terminals.ts'

const LINES: LogLine[] = JSON.parse(readFileSync(new URL('../app/components/features/logs/logs.json', import.meta.url), 'utf8'))
const PAYMENT = '7c1e4b9a2f6d4e0c8a35b1d2f0e79a64'
const find = (change: Partial<LogFilters>) => filterLogs(LINES, { ...NO_FILTERS, ...change })
const tell = (change: Partial<LogFilters>) => tellLogs(find(change), { ...NO_FILTERS, ...change })
const sum = (counts: number[]) => counts.reduce((a, b) => a + b, 0)

test('sources and levels give 140 lines together', () => {
  assert.equal(LINES.length, 140)
  assert.deepEqual(countSources(LINES, NO_FILTERS), { all: 140, monolog: 31, sentry: 24, otel: 85 })
  assert.deepEqual(countLevels(LINES, NO_FILTERS), { trace: 0, debug: 6, info: 101, warn: 4, error: 28, fatal: 1 })
  assert.equal(31 + 24 + 85, 140)
  assert.equal(sum(Object.values(countLevels(LINES, NO_FILTERS))), 140)
})

test('a count leaves its own filter out and keeps the others', () => {
  const filters: LogFilters = { ...NO_FILTERS, source: 'monolog', levels: ['fatal'] }
  assert.equal(countSources(LINES, filters).all, 1)
  assert.equal(countSources(LINES, filters).otel, 0)
  assert.equal(sum(Object.values(countLevels(LINES, filters))), 31)
  assert.equal(filterLogs(LINES, filters).length, 1)
  assert.equal(countSources(LINES, { ...NO_FILTERS, source: 'monolog' }).all, 140)
})

test('the terms of a search are cut as the server does it', () => {
  assert.deepEqual(searchTerms('  card   declined '), ['card', 'declined'])
  assert.deepEqual(searchTerms('failed "no answer" 20418'), ['failed', 'no answer', '20418'])
  assert.deepEqual(searchTerms('"no answer from'), ['no answer from'])
  assert.deepEqual(searchTerms('a"b c"d'), ['a', 'b c', 'd'])
  assert.deepEqual(searchTerms('"" "  "'), [])
})

test('every word in any order and any case, a quoted phrase as it stands', () => {
  assert.deepEqual(find({ search: '20418 CAPTURED' }), find({ search: 'captured 20418' }))
  assert.equal(find({ search: 'captured 20418' }).length, 1)
  assert.equal(find({ search: 'answer no payments' }).length, 15)
  assert.equal(find({ search: '"answer no payments"' }).length, 0)
})

test('the search reads the message and the values, not the keys', () => {
  assert.equal(find({ search: 'smtp=250' }).length, 0)
  assert.equal(find({ search: 'order.id' }).length, 0)
  assert.equal(find({ search: 'stock-1224.csv' }).length, 1)
  assert.equal(find({ search: '504' }).length, 14)
})

test('a service is searched, a Monolog channel is not; the trace id only of Monolog lines', () => {
  assert.equal(find({ search: 'storefront' }).length, 24)
  assert.equal(find({ search: 'auth' }).length, 0)
  assert.ok(find({ search: PAYMENT }).every(line => line.source === 'monolog'))
  assert.equal(find({ search: PAYMENT }).length, 2)
})

test('levels add up, and one request has ten lines from three sources', () => {
  assert.equal(find({ levels: ['error'] }).length, 28)
  assert.equal(find({ levels: ['error', 'fatal'] }).length, 29)
  const request = find({ traceId: PAYMENT })
  assert.equal(request.length, 10)
  assert.equal(new Set(request.map(line => line.source)).size, 3)
})

test('13 minutes hold all lines, errors are never more than the lines', () => {
  const bars = linesPerMinute(minutesOf(LINES), LINES)
  assert.equal(bars.length, 13)
  assert.deepEqual([bars[0]!.minute, bars.at(-1)!.minute], ['12:20', '12:32'])
  assert.equal(sum(bars.map(bar => bar.total)), 140)
  assert.equal(sum(bars.map(bar => bar.errors)), 29)
  assert.ok(bars.every(bar => bar.errors <= bar.total))
  assert.equal(sum(linesPerMinute(minutesOf(LINES), []).map(bar => bar.total)), 0)
})

test('found words are marked, the text stays whole', () => {
  const marked = (text: string, search: string) => markPieces(text, searchTerms(search)).filter(p => p.isFound).map(p => p.text)
  assert.deepEqual(marked('Payment captured, captured', 'CAPTURED'), ['captured', 'captured'])
  assert.deepEqual(marked('order-failed failed', 'fail failed'), ['failed', 'failed'])
  assert.deepEqual(marked('a (b|c) [d', '(b|c) [d'), ['(b|c)', '[d'])
  assert.deepEqual(markPieces('plain', []), [{ text: 'plain', isFound: false }])
  assert.equal(markPieces('5.00 s <b>', ['5.0', '<b>']).map(p => p.text).join(''), '5.00 s <b>')
})

test('what the page tells is what the lines hold', () => {
  const orders = (lines: LogLine[]) => new Set(lines.map(line => line.body.match(/NW-\d+/)?.[0]))
  const failed = orders(find({ search: '"Payment failed for"' }))
  const captured = orders(find({ search: CAPTURED }))
  assert.equal(failed.size, 14)
  assert.equal(captured.size, 18)
  assert.ok([...failed].every(order => captured.has(order)))
  assert.ok(find({ search: '"Payment failed for"' }).every(line => line.at > '12:26'))
  assert.deepEqual(new Set(find({ levels: ['error'] }).map(line => line.origin)), new Set(['checkout', 'storefront']))
  assert.ok(find({ search: IN_THE_DATA }).every(line => !line.body.includes('20418')))
  for (const search of TRY_SEARCHES) assert.ok(find({ search }).length > 0, search)
})

test('the sentence over the list', () => {
  assert.equal(tell({})!.suggest, CAPTURED)
  assert.equal(tell({ search: CAPTURED })!.strong, '18 payments were captured.')
  assert.equal(tell({ search: IN_THE_DATA })!.strong, '2 lines.')
  assert.equal(tell({ search: PHRASE })!.strong, '14 lines.')
  assert.equal(tell({ levels: ['error'] })!.strong, '28 errors.')
  assert.equal(tell({ search: 'nothing like this' }), null)
  assert.equal(tell({ levels: ['error', 'fatal'] })!.strong, '29 lines')
  assert.deepEqual(tell({ levels: ['fatal'] }), { strong: '1 line', text: ' matches.' })
  assert.deepEqual(tell({ search: CAPTURED, levels: ['info'] }), { strong: '18 lines', text: ' match.' })
  assert.deepEqual(tell({ search: CAPTURED, source: 'otel' }), { strong: '18 lines', text: ' match.' })
})

test('one request: its own sources and its own time between mail and capture', () => {
  assert.equal(capturedAfterMail(find({ traceId: PAYMENT }))!.toFixed(2), '0.85')
  assert.deepEqual(tell({ traceId: PAYMENT }), {
    strong: '10 lines of one request',
    text: ' from three sources. The money was taken 0.85 s after the mail said it was not.',
  })
  for (const traceId of new Set(LINES.map(line => line.traceId).filter(Boolean))) {
    const lines = find({ traceId })
    const late = capturedAfterMail(lines)
    assert.equal(/The money was taken/.test(tell({ traceId })!.text), late !== null && late > 0, traceId)
  }
  assert.deepEqual(tell({ traceId: PAYMENT, levels: ['warn'] }), { strong: '1 line of one request', text: ' from one source.' })
})

test('the time between mail and capture goes over a minute, and a capture before the mail is not late', () => {
  const line = (at: string, body: string): LogLine => ({ at, body, source: 'otel', level: 'info', origin: 'a', traceId: 't', data: [] })
  const pair = (capture: string) => [line(capture, 'Payment captured'), line('12:59:59.500', 'Sent payment-failed to anna@example.com')]
  assert.equal(capturedAfterMail(pair('13:00:01.000')), 1.5)
  assert.match(tellLogs(pair('13:00:01.000'), { ...NO_FILTERS, traceId: 't' })!.text, /1\.50 s after/)
  assert.equal(tellLogs(pair('12:59:58.000'), { ...NO_FILTERS, traceId: 't' })!.text, ' from one source.')
})

test('38 levels come in, 6 come out, as the server maps them', () => {
  const numbers = LEVEL_ROWS.flatMap(row => row.otel)
  assert.equal(LEVEL_ROWS.flatMap(row => row.monolog).length + numbers.length + LEVEL_ROWS.length, 38)
  assert.deepEqual(numbers.sort((a, b) => a - b), Array.from({ length: 24 }, (_, i) => i + 1))
  assert.deepEqual(LEVEL_ROWS.map(row => row.level).reverse(), [...LOG_LEVELS])
  // otlpLevel: from 1, 5, 9, 13, 17 and 21 up.
  for (const { level, otel, sentry } of LEVEL_ROWS) {
    assert.equal(Math.min(...otel), LOG_LEVELS.indexOf(level) * 4 + 1)
    assert.equal(sentry, level)
  }
  // monologLevelSQL.
  const levelOf = (name: string) => LEVEL_ROWS.find(row => row.monolog.includes(name))?.level
  assert.deepEqual(
    ['DEBUG', 'INFO', 'NOTICE', 'WARNING', 'ERROR', 'CRITICAL', 'ALERT', 'EMERGENCY'].map(levelOf),
    ['debug', 'info', 'info', 'warn', 'error', 'fatal', 'fatal', 'fatal'],
  )
})

test('three terminals print seven lines, the capture comes last', () => {
  const lines = terminalLines(LINES, PAYMENT)
  assert.equal(lines.length, 7)
  assert.deepEqual(TERMINALS.map(name => lines.filter(line => line.terminal === name).length), [3, 2, 2])
  assert.deepEqual(lines.map(line => line.at), lines.map(line => line.at).sort())
  assert.deepEqual(lines.filter(line => line.isLast).map(line => line.body.slice(0, 16)), ['Payment captured'])
  assert.equal(printed(lines[0]!), '12:32:04.132 INFO Checkout started for order NW-20418, 84.50 EUR')
  assert.match(printed(lines.at(-1)!), /^\{"ts":"2026-12-24T08:32:10\.381Z","lvl":"info","msg":"Payment captured/)
  assert.match(printed(lines.find(line => line.terminal === 'mail')!), /^\[2026-12-24T12:32:09\.524\+04:00\] mail\.DEBUG: SMTP connect mailer:25 /)
})
