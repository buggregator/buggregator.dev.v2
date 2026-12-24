// Run: npm run test:xdebug (node --test). The debugger, the receipt and the
// recorded calls of /features/xdebug (#12164).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { changedVariables, clockTime, fileName, firstPause, nextPause, place, toggleBreakpoint, variableRows, type Session, type Step } from '../app/components/features/xdebug/debugger.ts'
import { receiptAt } from '../app/components/features/xdebug/receipt.ts'
import { storyLine } from '../app/components/features/xdebug/story.ts'
import { DELIVERY, euros, ROWS, sumPasses, totalOf } from '../app/components/features/xdebug/reference.ts'
import { callMemory, callRows, callTime, findCalls, pathTo, type Call, type RecordedRequest } from '../app/components/features/xdebug/calls.ts'
import { phpTokens } from '../app/components/features/xdebug/php-tokens.ts'

const read = (path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'))
const session: Session = read('../app/components/features/xdebug/session.json')
const request: RecordedRequest = read('../app/components/features/xdebug/recorded-request.json')
// Eight sessions of the real debugger: random steps, the breakpoints, every pause.
const runs: Array<{ breakpoints: Array<[string, number]>, commands: Step[], pauses: Array<[string, number, number]> }> = read('./fixtures/xdebug-runs.json')

const { pauses } = session
const CART = '/app/src/Cart.php'
const CHECKOUT = '/app/src/CheckoutController.php'
const atSum = firstPause(pauses, new Set([place(CART, 15)]))!
const seen = (i: number) => [fileName(pauses[i]!.file), pauses[i]!.line, pauses[i]!.frames.length]

test('the steps stop where the real debugger stopped, in all eight recorded runs', () => {
  assert.equal(runs.length, 8)
  assert.deepEqual([...new Set(runs.flatMap(run => run.commands))].sort(), ['into', 'out', 'over', 'run'])
  for (const run of runs) {
    const breakpoints = new Set(run.breakpoints.map(([file, line]) => place(`/app/src/${file}`, line)))
    const stops: unknown[] = []
    let at = firstPause(pauses, breakpoints)
    for (const command of run.commands) {
      stops.push(seen(at!))
      at = nextPause(pauses, at!, command, breakpoints)
      if (at === null) break
    }
    assert.deepEqual(stops, run.pauses)
    assert.equal(at, null)
  }
})

test('26 pauses, and no breakpoint means no pause', () => {
  assert.equal(pauses.length, 26)
  assert.equal(firstPause(pauses, new Set()), null)
  assert.equal(nextPause(pauses, 0, 'run', new Set()), null)
})

test('a breakpoint moves to the next line with code, inside its function only', () => {
  const click = (line: number, breakpoints = new Set<string>(), file = CART) => toggleBreakpoint(session, breakpoints, file, line)
  assert.deepEqual([...click(17).breakpoints], [place(CART, 17)])
  assert.equal(click(17).note, '')
  assert.deepEqual([click(14).line, click(14).note], [15, 'No code runs on line 14, so the breakpoint moved to line 15.'])
  // Xdebug leaves these unresolved: line 8 stands before the first function.
  assert.deepEqual([click(8).breakpoints.size, click(8).note], [0, 'No code runs on line 8, so nothing can stop there.'])
  // The closing brace of total() is code, but `return` leaves before it.
  assert.deepEqual([click(21).breakpoints.size, click(21).note], [0, 'The recorded session does not pass line 21.'])
  // PHP comes to line 11 of index.php before the recording starts.
  for (const line of [4, 11]) assert.equal(click(line, new Set(), '/app/public/index.php').breakpoints.size, 0)
  assert.match(click(11, new Set(), '/app/public/index.php').note, /already passed line 11/)
  const before = new Set([place(CART, 15)])
  assert.equal(click(15, before).breakpoints.size, 0)
  assert.equal(before.size, 1)
})

test('every breakpoint that can be set is reached', () => {
  for (const [file, lines] of Object.entries(session.sources)) {
    lines.forEach((_, i) => {
      const { breakpoints } = toggleBreakpoint(session, new Set(), file, i + 1)
      if (breakpoints.size) assert.notEqual(firstPause(pauses, breakpoints), null, place(file, i + 1))
    })
  }
})

test('«changed» marks what a step changed, in the same function only', () => {
  const changed = (from: number, to: number) => [...changedVariables(pauses[from]!, pauses[to]!)]
  assert.deepEqual(changed(atSum, atSum + 1), ['$total'])
  assert.deepEqual(changed(atSum + 1, atSum + 2), ['$price', '$prices["Beeswax candle"]'])
  assert.deepEqual(changed(atSum + 5, atSum + 6), [])
  assert.deepEqual([...changedVariables(null, pauses[atSum]!)], [])
})

test('nested variables show under an open row', () => {
  const { variables } = pauses[atSum]!.frames[0]!
  const names = (open: string[]) => variableRows(variables, new Set(open)).map(row => [row.variable.name, row.depth])
  assert.deepEqual(names([]), [['$price', 0], ['$prices', 0], ['$total', 0], ['$this', 0]])
  assert.deepEqual(names(['$prices']).slice(1, 5), [['$prices', 0], ['Stoneware mugs', 1], ['Brass table lamp', 1], ['Beeswax candle', 1]])
})

test('the receipt: two steps over and the candle costs as much as the mugs', () => {
  const candle = (at: number) => receiptAt(pauses, at)!.rows[2]!
  assert.equal(receiptAt(pauses, 0), null)
  assert.deepEqual([0, 1, 2, 3, 4, 5].map(n => candle(atSum + n).price), ['10.00', '10.00', '28.00', '42.00', '42.00', '42.00'])
  assert.deepEqual([0, 1, 3, 4, 5].map(n => receiptAt(pauses, atSum + n)!.total), [null, '4.50', '32.50', '74.50', '116.50'])
  assert.equal(candle(atSum).was, undefined)
  assert.equal(candle(atSum + 2).was, '10.00')
  assert.deepEqual([0, 1, 2, 3, 4, 5].map(n => receiptAt(pauses, atSum + n)!.rows.filter(row => row.isAdded).length), [0, 0, 0, 1, 2, 3])
  assert.deepEqual([0, 5].map(n => receiptAt(pauses, atSum + n)!.isWrong), [false, true])
  // The sum stays on the receipt while the script charges the card.
  assert.deepEqual(receiptAt(pauses, 25), receiptAt(pauses, atSum + 5))
})

test('$price points at the row the first loop is on, and stays on the last', () => {
  const pointed = pauses.map((_, i) => receiptAt(pauses, i)?.rows.findIndex(row => row.isPointedAt))
  assert.deepEqual(pointed.slice(5, 14), [-1, 0, 0, 1, 1, 2, 2, 2, 2])
  assert.equal(pointed.at(-1), 2)
})

test('every pause and every end has its words', () => {
  pauses.forEach((_, i) => assert.ok(storyLine(pauses, i, null), `pause ${i}`))
  assert.match(storyLine(pauses, atSum, null), /paused before the sum/)
  assert.match(storyLine(pauses, atSum + 2, null), /candle now costs 28\.00/)
  assert.match(storyLine(pauses, atSum, 'stopped'), /never ran/)
})

test('the two loops give the sums of the recording: 116.50, and 84.50 with unset', () => {
  const cents = ROWS.map(row => row.cents)
  const recorded = pauses.slice(atSum + 2, atSum + 5).map(p => p.frames[0]!.variables.find(v => v.name === '$prices')!.children!.map(v => Number(v.value)))
  assert.deepEqual(sumPasses(cents, false).map(pass => pass.prices), recorded)
  assert.equal(euros(totalOf(sumPasses(cents, false))), '116.50')
  assert.equal(euros(totalOf(sumPasses(cents, true))), '84.50')
  assert.equal(cents.reduce((a, b) => a + b, DELIVERY), 8450)
})

test('the search finds functions and files and opens their callers', () => {
  const all = (calls: Call[]): Call[] => calls.flatMap(call => [call, ...all(call.calls ?? [])])
  assert.equal(all(request.calls).length, request.count)
  const names = (query: string) => findCalls(request.calls, query).found.map(id => all(request.calls).find(call => call.id === id)!.name)
  assert.deepEqual(names('file_put'), ['file_put_contents', 'file_put_contents'])
  assert.deepEqual(names(' CART->TOTAL '), ['App\\Cart->total'])
  assert.deepEqual(names('payments.php'), ['file_put_contents'])
  assert.deepEqual([names(''), names('nothing')], [[], []])
  const { found, callers } = findCalls(request.calls, 'file_put')
  const shown = callRows(request.calls, new Set(callers)).map(row => row.call.id)
  for (const id of found) assert.ok(shown.includes(id))
  assert.equal(callRows(request.calls, new Set()).length, 1)
  assert.equal(callRows(request.calls, new Set(pathTo(request.calls, 'App\\Cart->total'))).find(row => row.call.name === 'App\\Cart->cents')!.depth, 3)
})

test('times and sizes as the app writes them', () => {
  assert.deepEqual([600, 547, 0].map(clockTime), ['10:00', '9:07', '0:00'])
  assert.deepEqual([0, 54, 257, 1000, 2522].map(callTime), ['0 ms', '54 µs', '257 µs', '1.0 ms', '2.5 ms'])
  assert.deepEqual([0, 504, 1992, -96].map(callMemory), ['0 B', '+504 B', '+1.9 KB', '−96 B'])
})

test('coloured code is the code itself', () => {
  for (const { text } of Object.values(session.sources).flat()) assert.equal(phpTokens(text).map(t => t.text).join(''), text)
  assert.deepEqual(phpTokens('$price = $this->cents($price);').filter(t => t.kind).map(t => [t.kind, t.text]), [
    ['variable', '$price'], ['variable', '$this'], ['call', 'cents'], ['variable', '$price'],
  ])
  assert.equal(session.sources[CHECKOUT]!.length, 25)
})
