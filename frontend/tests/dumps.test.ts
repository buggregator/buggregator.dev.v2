// Run: npm run test:dumps (node --test). The hero, the tree, the times and the
// worker of /features/dumps (#12194).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { ACCESS_LEGEND, CALLS, CALL_LINE, CHECKOUT_PARTS, MEASURES, ORDER, PRICES, RECEIPTS, RECEIPTS_CODE, STORIES, STORY_ANSWER, controllerRows } from '../app/data/dumps-demo.ts'
import { HERO_START, phoneScreen, sendTo, writeCall } from '../app/shared/lib/dumps/hero.ts'
import { RUN_START, isRunOver, receiptState, type ReceiptRun } from '../app/shared/lib/dumps/receipts.ts'
import { ACCESS_SIGNS, branchPaths, type DumpProperty, type DumpValue } from '../app/shared/lib/dumps/tree.ts'

const { answers, order }: { answers: Record<'dumped' | 'clean', { bytes: number, type: string, start?: string, body?: string }>, order: DumpValue }
  = JSON.parse(readFileSync(new URL('../app/data/mocks/dumps-feature.json', import.meta.url), 'utf8'))

const cents = (price: string) => Math.round(Number(price) * 100)
const child = (value: DumpValue, name: string) => value.children!.find(p => p.name === name)!.value

test('a ray() call moves the switch to Buggregator, «The answer» goes back to dump()', () => {
  for (const { id } of CALLS) {
    const picked = writeCall(HERO_START, id)
    assert.equal(picked.destination, id === 'dump' ? 'answer' : 'buggregator')
    assert.deepEqual(sendTo(picked, 'answer'), HERO_START)
  }
  const dumped = sendTo(HERO_START, 'buggregator')
  assert.equal(writeCall(dumped, 'dump').destination, 'buggregator')
})

test('what the phone shows', () => {
  const caught = sendTo(HERO_START, 'buggregator')
  assert.equal(phoneScreen(HERO_START), 'broken')
  for (const id of ['dump', 'table', 'color'] as const) assert.equal(phoneScreen(writeCall(caught, id)), 'order')
  const paused = writeCall(caught, 'pause')
  assert.equal(phoneScreen(paused), 'loading')
  assert.equal(phoneScreen({ ...paused, lock: 'continued' }), 'order')
  assert.equal(phoneScreen({ ...paused, lock: 'stopped' }), 'stopped')
})

test('every choice of pause() starts paused again', () => {
  const stopped = { ...writeCall(HERO_START, 'pause'), lock: 'stopped' as const }
  assert.equal(writeCall(stopped, 'pause').lock, 'paused')
})

test('the picked call stands on line 11 of the controller', () => {
  for (const { code } of CALLS) assert.equal(controllerRows(code).find(r => r.no === CALL_LINE)!.text.trim(), code)
})

test('the two answers: the sizes of the text are the recorded ones', () => {
  assert.equal(new TextEncoder().encode(answers.clean.body).length, answers.clean.bytes)
  assert.deepEqual(JSON.parse(answers.clean.body!), ORDER)
  assert.ok(STORY_ANSWER.includes(`${answers.dumped.bytes.toLocaleString('en-US')} bytes`))
  assert.ok(STORY_ANSWER.includes(`instead of ${answers.clean.bytes}`))
  assert.ok(STORIES.dump.includes(`${answers.clean.bytes} bytes`))
  assert.ok(answers.dumped.start!.startsWith('<script> Sfdump'))
})

test('one order in the tree, in the table and on the phone', () => {
  assert.equal(child(order, 'number').text, ORDER.number)
  assert.equal(child(order, 'total').text, ORDER.total)
  assert.equal(child(child(order, 'status'), 'value').text, ORDER.status)
  const lines = child(order, 'lines').children!.map(p => child(p.value, 'price').text)
  const prices = PRICES.map(([, price]) => price)
  assert.deepEqual(prices, [...lines, child(order, 'delivery').text, ORDER.total])
  assert.equal(prices.slice(0, -1).reduce((sum, p) => sum + cents(p), 0), cents(ORDER.total))
})

test('the branches of the tree, from top to bottom', () => {
  assert.deepEqual(branchPaths(order), ['status', 'customer', 'lines', 'lines.0', 'lines.1', 'lines.2', 'placedAt'])
  assert.deepEqual(branchPaths({ type: 'string', text: 'a' }), [])
})

test('the tree has something to mark for every button of the legend', () => {
  const all = (value: DumpValue): DumpProperty[] => (value.children ?? []).flatMap(p => [p, ...all(p.value)])
  for (const { access, sign } of ACCESS_LEGEND) {
    assert.ok(all(order).some(p => p.access === access), access)
    assert.equal(sign.replace('−', '-'), ACCESS_SIGNS[access])
  }
})

test('measure(): each total is the one before plus the time since', () => {
  let total = 0
  for (const m of MEASURES) {
    total += m.sinceLast
    assert.ok(Math.abs(m.total - total) < 0.01)
  }
  assert.equal(CHECKOUT_PARTS.length, MEASURES.length + 1)
  MEASURES.forEach((m, i) => assert.equal(CHECKOUT_PARTS[i + 1]![0]!.no, m.line))
  const rows = CHECKOUT_PARTS.flat()
  assert.deepEqual(rows.map(r => r.no), rows.map((_, i) => 9 + i))
})

test('Continue sends one receipt, Stop leaves the rest unsent', () => {
  const states = (run: ReceiptRun) => RECEIPTS.map((_, i) => receiptState(run, i))
  assert.deepEqual(states(RUN_START), ['next', 'waiting', 'waiting'])
  assert.deepEqual(states({ sent: 1, isStopped: false }), ['sent', 'next', 'waiting'])
  assert.deepEqual(states({ sent: 1, isStopped: true }), ['sent', 'unsent', 'unsent'])
  assert.deepEqual(states({ sent: 3, isStopped: false }), ['sent', 'sent', 'sent'])
  assert.deepEqual([0, 2, 3].map(sent => isRunOver({ sent, isStopped: false }, 3)), [false, false, true])
  assert.equal(isRunOver({ sent: 0, isStopped: true }, 3), true)
  for (const number of RECEIPTS) assert.ok(RECEIPTS_CODE.includes(`'${number}'`))
})
