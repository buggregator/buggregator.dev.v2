// Run: npm run test:broadcast (node --test). Channels, changes and steps of /features/broadcast-events (#12168).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  CASES, changesOf, channelRows, eventsOf, eventsOfRow, FIRST_PRODUCT, ORDER_CHANNEL, playMoments, productEvents, PUBLIC_CHANNEL, shipMoments, sizeOf, type CaseId, type Moment,
} from '../app/components/features/broadcast/broadcast-story.ts'
import { PIPES } from '../app/components/features/broadcast/pipes.ts'

const rowsOf = (id: CaseId, isSent = true) => channelRows(eventsOf(id, isSent))
const row = (id: CaseId, channel: string, isSent = true) => rowsOf(id, isSent).find(r => r.id === channel)

test('numbered channels fold from five on, not at four', () => {
  assert.deepEqual(channelRows(productEvents(4)).map(r => r.id), ['products.118', 'products.119', 'products.120', 'products.121'])
  const [folded, ...rest] = channelRows(productEvents(5))
  assert.deepEqual(rest, [])
  assert.equal(folded!.id, 'products.*')
  assert.equal(folded!.count, 5)
  assert.equal(folded!.channels.at(-1), `products.${FIRST_PRODUCT + 4}`)
})

test('the list: newest first, the order in sight of 38 products', () => {
  assert.deepEqual(rowsOf('lost').map(r => [r.id, r.kind, r.count]), [
    [ORDER_CHANNEL, 'private', 3], ['products.*', 'public', 38], ['presence-support.3', 'presence', 1], ['news', 'public', 1],
  ])
  // Before the event the products are the newest.
  assert.equal(rowsOf('lost', false)[0]!.id, 'products.*')
})

test('each case leaves its own trace in Buggregator', () => {
  assert.equal(row('lost', ORDER_CHANNEL)!.count, 3)
  assert.equal(row('ok', ORDER_CHANNEL)!.count, 3)
  assert.equal(row('none', ORDER_CHANNEL)!.count, 2)
  assert.equal(row('wrong', ORDER_CHANNEL)!.count, 2)
  assert.equal(row('wrong', PUBLIC_CHANNEL)!.count, 1)
  for (const { id } of CASES) assert.equal(row(id, PUBLIC_CHANNEL, false), undefined)
})

test('changes against the event before: a lost and a new value', () => {
  const [top, before] = eventsOfRow(eventsOf('lost', true), row('lost', ORDER_CHANNEL))
  assert.deepEqual(changesOf(JSON.parse(before!.data), JSON.parse(top!.data)), [
    { path: 'order.status', before: '"packed"', after: 'null' },
    { path: 'order.tracking', before: 'null', after: '"NW20418DE"' },
  ])
  assert.deepEqual(changesOf({ a: 1 }, { a: 1 }), [])
})

test('sizes as server 2.23.0 counted them for the same data', () => {
  const [top, before] = eventsOfRow(eventsOf('ok', true), row('ok', ORDER_CHANNEL))
  assert.deepEqual([sizeOf(before!.data), sizeOf(top!.data)], [66, 74])
})

test('shipping: the event flies in, then on to the page only when all is right', () => {
  const flights = (id: CaseId) => shipMoments(id, true).map(m => [m.isSent, m.flight])
  assert.deepEqual(flights('ok'), [[false, null], [false, 'in'], [true, 'on'], [true, null]])
  assert.deepEqual(flights('lost'), [[false, null], [false, 'in'], [true, null]])
  assert.deepEqual(flights('none'), [[false, null], [true, null]])
  for (const { id } of CASES) assert.deepEqual(shipMoments(id, false), [{ at: 0, isSent: true, flight: null }])
})

test('a second click stops the first run', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const seen: Array<[string, Moment['flight'], boolean]> = []
  const run = (id: CaseId) => playMoments(shipMoments(id, true), m => seen.push([id, m.flight, m.isSent]))
  const stop = run('ok')
  t.mock.timers.tick(500)
  stop()
  run('none')
  t.mock.timers.tick(5000)
  assert.deepEqual(seen, [['ok', null, false], ['ok', 'in', false], ['none', null, false], ['none', null, true]])
})

test('passing on: only a reached server moves the page', () => {
  const page = (id: keyof typeof PIPES) => PIPES[id].nodes.at(-1)!.progress
  assert.deepEqual([page('off'), page('on'), page('down')], [2, 3, 2])
  assert.match(PIPES.down.answer, /^502 /)
  for (const { nodes } of Object.values(PIPES)) assert.equal(nodes.length, 4)
})
