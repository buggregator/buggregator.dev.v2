// Run: npm run test:jetbrains (node --test). The run, the two settings and the
// two ports of /features/jetbrains-plugin (#12201).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { addEvents, captionAfter, clampTimeout, eventsAfter, PANEL_LIMIT, payWith, PROVIDER_SECONDS, TIMEOUT, timeOfRun, type PanelEvent } from '../app/components/features/jetbrains-plugin/payment-run.ts'
import { panelNote, panelView, SETTING_EXAMPLES } from '../app/components/features/jetbrains-plugin/panel-address.ts'
import { ideWindows, portVerdict } from '../app/components/features/jetbrains-plugin/port-share.ts'

test('every timeout: below 6.17 s it fails, from 7 s the payment is captured', () => {
  const ends = [3, 4, 5, 6, 7, 8, 9].map(t => [t, payWith(t).isPaid, payWith(t).waited])
  assert.deepEqual(ends, [[3, false, 3], [4, false, 4], [5, false, 5], [6, false, 6], [7, true, 6.17], [8, true, 6.17], [9, true, 6.17]])
  assert.equal(payWith(PROVIDER_SECONDS).isPaid, true)
  assert.equal(payWith(9).missing, 0)
})

test('the timeout stays between 3 and 9 s', () => {
  assert.deepEqual([2, 3, 6, 9, 10].map(clampTimeout), [TIMEOUT.min, 3, 6, 9, TIMEOUT.max])
})

test('a failed request sends the error, then the mail; a paid one the log line, then the mail', () => {
  assert.deepEqual(eventsAfter(payWith(5)), ['timeout', 'failedMail'])
  assert.deepEqual(eventsAfter(payWith(7)), ['captured', 'thanksMail'])
})

test('the panel: newest on top, ids never repeat, the oldest leave', () => {
  let events: PanelEvent[] = addEvents([], ['dump', 'timeout', 'failedMail'], '12:32', 5)
  assert.deepEqual(events.map(e => [e.id, e.kind]), [[2, 'failedMail'], [1, 'timeout'], [0, 'dump']])
  for (let run = 1; run <= 4; run++) events = addEvents(addEvents(events, ['dump'], timeOfRun(run), 0), ['timeout', 'failedMail'], timeOfRun(run), 6)
  assert.equal(events.length, PANEL_LIMIT)
  assert.deepEqual(events.map(e => e.id), [14, 13, 12, 11, 10, 9, 8, 7, 6])
  assert.deepEqual([events[0]!.time, events[0]!.waited], ['12:40', 6])
})

test('the clock goes over the hour and over midnight', () => {
  assert.deepEqual([0, 1, 13, 14, 344].map(timeOfRun), ['12:32', '12:34', '12:58', '13:00', '00:00'])
})

test('the line under the IDE: how far, how close, done', () => {
  assert.equal(captionAfter(payWith(5), 1).title, 'Gave up after 5.00 s. The provider needed 6.17 s')
  assert.match(captionAfter(payWith(5), 1).text, /Raise the number/)
  assert.equal(captionAfter(payWith(6), 2).text, 'So close: 0.17 s short. One more step.')
  assert.deepEqual(captionAfter(payWith(7), 3), { tone: 'ok', title: 'Captured after 6.17 s', text: 'One number, 3 runs, and you are still in the same window.' })
})

test('the examples: server, team, Trap', () => {
  assert.deepEqual(SETTING_EXAMPLES.map(e => [e.id, panelView(e), panelNote(e).tone]), [['server', 'ownServer', 'ok'], ['team', 'teamServer', 'ok'], ['trap', 'trap', 'ok']])
})

test('an address by hand', () => {
  const view = (url: string, isAuto = false) => panelView({ url, isAuto })
  for (const url of ['', 'http://', '127.0.0.1:8000', 'ftp://127.0.0.1', 'http://a b', 'http://host:port']) assert.equal(view(url), 'nothing', url)
  assert.equal(view('http://127.0.0.1:5007'), 'trapOff')
  assert.equal(view(' HTTP://LocalHost:5007/ ', true), 'trap')
  assert.equal(view('http://127.0.0.1:50070', true), 'ownServer')
  assert.equal(view('http://localhost'), 'ownServer')
  assert.equal(view('https://bugs.northwind.example/sentry'), 'teamServer')
  assert.equal(view('http://192.168.1.20:5007', true), 'teamServer')
})

test('the note says what to change', () => {
  assert.equal(panelNote({ url: '', isAuto: true }).tone, 'plain')
  assert.match(panelNote({ url: 'http://127.0.0.1:5007', isAuto: false }).text, /press Start/)
  const extra = panelNote({ url: 'http://127.0.0.1:8000', isAuto: true })
  assert.deepEqual([extra.tone, /Turn “Run automatically” off/.test(extra.text)], ['warn', true])
  assert.match(panelNote({ url: 'http://127.0.0.1:8000', isAuto: false }).text, /language does not matter/)
})

test('one port: both windows show both dumps until one is closed', () => {
  assert.deepEqual(ideWindows(false, [true, true]).map(w => [w.port, w.dumps]), [[5007, ['dump($order)', 'dump($charge)']], [5007, ['dump($order)', 'dump($charge)']]])
  assert.deepEqual(ideWindows(false, [false, true]).map(w => [w.isOpen, w.dumps]), [[false, []], [true, ['dump($charge)']]])
  assert.equal(portVerdict(false, [true, true]).tone, 'warn')
  assert.match(portVerdict(false, [false, true]).text, /Trap of payments/)
  assert.match(portVerdict(false, [true, false]).text, /Trap of shop/)
})

test('a port for each: only its own dumps', () => {
  assert.deepEqual(ideWindows(true, [true, true]).map(w => [w.port, w.dumps]), [[5007, ['dump($order)']], [5008, ['dump($charge)']]])
  assert.equal(portVerdict(true, [true, false]).tone, 'ok')
  for (const own of [true, false]) assert.equal(portVerdict(own, [false, false]).text, 'Both windows are closed.')
})
