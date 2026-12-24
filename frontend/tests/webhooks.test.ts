// Run: npm run test:webhooks (node --test). Who takes which event, the tries,
// the queue and the paths of /features/webhooks (#12188).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { parse } from 'yaml'
import { CERTIFICATES, EVENTS, N8N_STATES, QUEUE_NOTE, RECEIVER_STATES, ROUTES, SENT_BODIES } from '../app/data/webhooks-demo.ts'
import { CONFIG_TABS, SCRIPT_TABS, SETUP_CONFIG, SELF_CONFIG } from '../app/data/webhooks-code.ts'
import { endOf, isDelivered, logAt, takes, triesOf } from '../app/shared/lib/webhooks/delivery.ts'
import { filledBlocks, PLACES, queueOf } from '../app/shared/lib/webhooks/queue.ts'
import { chatLine, jsonRows, type JsonValue } from '../app/shared/lib/webhooks/json-rows.ts'
import { pointOn, wirePath } from '../app/shared/lib/webhooks/wire.ts'

const page = readFileSync(new URL('../app/pages/features/webhooks.vue', import.meta.url), 'utf8')
const limits = readFileSync(new URL('../app/components/features/webhooks/WebhookLimits.vue', import.meta.url), 'utf8')
const startsOf = (state: keyof typeof RECEIVER_STATES) => triesOf(RECEIVER_STATES[state].answerAt).map(t => t.start)

test('which webhook takes which event', () => {
  const taken = EVENTS.map(e => [e.type, ROUTES.filter(r => takes(r.event, e.type)).map(r => r.event)])
  assert.deepEqual(taken, [['sentry', ['sentry', '*']], ['smtp', ['smtp', '*']], ['sms', ['*']]])
  assert.ok(takes('Sentry', 'sentry'))
  assert.ok(!takes('sent', 'sentry'))
})

test('three tries: at 0, 5 and 15 s; a stuck receiver at 0, 15 and 35 s, given up at 45', () => {
  assert.deepEqual(startsOf('running'), [0])
  assert.deepEqual(startsOf('restarting'), [0, 5, 15])
  assert.deepEqual(startsOf('off'), [0])
  assert.deepEqual(startsOf('stuck'), [0, 15, 35])
  assert.equal(endOf(triesOf(RECEIVER_STATES.stuck.answerAt)), 45)
  assert.deepEqual(triesOf(() => 503).map(t => t.start), [0, 5, 15])
  assert.equal(triesOf(() => 503, false).length, 1)
})

test('a 5xx or no answer is a failure; every other answer, 404 included, is «delivered»', () => {
  for (const status of [200, 204, 400, 401, 404, 429, 499]) assert.ok(isDelivered(status), String(status))
  for (const answer of [500, 502, 503, 'refused', 'silent'] as const) assert.ok(!isDelivered(answer), String(answer))
})

test('the log: a line per failed try, one more at the end, nothing for a 404', () => {
  const levels = (state: keyof typeof RECEIVER_STATES, second = Infinity) => logAt(triesOf(RECEIVER_STATES[state].answerAt), second).map(l => l.level)
  assert.deepEqual(levels('off'), [])
  assert.deepEqual(levels('running'), [])
  assert.deepEqual(levels('restarting'), ['WARN', 'WARN'])
  assert.deepEqual(levels('stuck'), ['WARN', 'WARN', 'WARN', 'ERROR'])
  assert.deepEqual(levels('stuck', 9.9), [])
  assert.deepEqual(levels('stuck', 25), ['WARN', 'WARN'])
  assert.match(logAt(triesOf(() => 503), 0)[0]!.text, /attempt=1 max_attempts=3 err="server error: status 503"/)
})

test('the words of a state fit its tries', () => {
  for (const { value } of N8N_STATES) {
    const { ticks, answerAt, reachesChat, name } = RECEIVER_STATES[value]
    const tries = triesOf(answerAt)
    assert.ok(ticks.at(-1)! >= endOf(tries), value)
    for (const t of tries) assert.ok(ticks.includes(t.start), `${value}: ${t.start}`)
    assert.equal(reachesChat, tries.at(-1)!.answer === 200, value)
    assert.ok(name, value)
  }
  assert.match(RECEIVER_STATES.off.text, /`404`.*`5xx`.*Every other answer counts as delivered/)
})

test('the queue: 8 in work, 1,024 waiting, the rest dropped', () => {
  assert.deepEqual(queueOf(5), { working: 5, waiting: 0, dropped: 0 })
  assert.deepEqual(queueOf(20), { working: 8, waiting: 12, dropped: 0 })
  assert.deepEqual(queueOf(600), { working: 8, waiting: 592, dropped: 0 })
  assert.deepEqual(queueOf(1032), { working: 8, waiting: 1024, dropped: 0 })
  assert.deepEqual(queueOf(1500), { working: 8, waiting: 1024, dropped: 468 })
})

test('the drawing has a square for every place, and says that it is a drawing', () => {
  for (const columns of [86, 43]) {
    assert.equal(PLACES % columns, 0)
    for (const n of [0, 8, 20, 600, PLACES]) {
      assert.equal(filledBlocks(n, columns).reduce((sum, b) => sum + b.width * b.height, 0), n)
    }
  }
  assert.match(QUEUE_NOTE, /lost 431, a little fewer than drawn here/)
})

test('a click on a value gives the path that leads to it', () => {
  for (const [type, body] of Object.entries(SENT_BODIES)) {
    const rows = jsonRows(body as JsonValue).filter(r => r.path !== undefined)
    for (const row of rows) {
      assert.deepEqual(new Function('event', `return event.${row.path}`)(body), row.value, `${type}: ${row.path}`)
    }
    const { startPath } = EVENTS.find(e => e.type === type)!
    assert.ok(rows.some(r => r.path === startPath), startPath)
  }
  const odd = jsonRows({ 'x-a': [1, []] })
  assert.deepEqual(odd.map(r => r.path), [undefined, undefined, `['x-a'][0]`, undefined, undefined, undefined])
  assert.deepEqual(odd.map(r => r.text + r.comma), ['{', '[', '1,', '[]', ']', '}'])
})

test('the lines of a body are its JSON', () => {
  for (const body of Object.values(SENT_BODIES)) {
    const text = jsonRows(body as JsonValue).map(r => (r.key === undefined ? '' : `"${r.key}": `) + (r.path === undefined ? r.text : JSON.stringify(r.value)) + r.comma).join('')
    assert.deepEqual(JSON.parse(text), body)
  }
})

test('the message: one line, the project in front, cut when long', () => {
  assert.equal(chatLine('shop', 'a\r\n\r\nb\n'), 'shop: a b')
  assert.equal(chatLine('shop', null), 'shop: null')
  assert.equal(chatLine('shop', 'x'.repeat(200)), `shop: ${'x'.repeat(137)}…`)
})

test('a dot stays on its wire', () => {
  const wire = { from: { x: 0, y: 10 }, to: { x: 100, y: 50 } }
  assert.equal(wirePath(wire), 'M0 10C50 10 50 50 100 50')
  assert.deepEqual([0, 0.5, 1].map(p => pointOn(wire, p)), [{ x: 0, y: 10 }, { x: 50, y: 30 }, { x: 100, y: 50 }])
})

test('certificates: only a self-signed one is refused, and only when it is checked', () => {
  assert.deepEqual(CERTIFICATES.map(c => [c.checked.isDelivered, c.unchecked.isDelivered]), [[true, true], [false, true]])
})

test('the configs are valid, and none calls a chat or itself with «*»', () => {
  const files = [...CONFIG_TABS.map(t => t.code!), ...SETUP_CONFIG.map(t => t.code!), SELF_CONFIG.code!]
  for (const code of files) {
    for (const part of code.split(/\n(?=# buggregator\.yaml: )/)) {
      const file = parse(part)
      const hooks = file.webhooks ?? file.config?.webhooks ?? []
      assert.ok(hooks.length || file.services, code)
      for (const { event, url } of hooks) {
        assert.doesNotMatch(url, /slack|discord|telegram|chat/i)
        if (url.includes(':8000')) assert.notEqual(event, '*')
      }
    }
  }
})

test('Slack is named only with something in between', () => {
  const sentences = [page, limits, ...SCRIPT_TABS.map(t => t.code!)].join('\n').split(/(?<=[.!?])\s|\n/).filter(s => /slack/i.test(s))
  assert.ok(sentences.length)
  for (const s of sentences) assert.match(s, /stands in between|its own JSON/, s)
})

test('the Node.js script finds the text of every form a Sentry event has', () => {
  const code = SCRIPT_TABS.find(t => t.id === 'node')!.code
  const lines = code.match(/const \{ exception[\s\S]*?\?\? note\n/)![0]
  const textOf = (payload: object) => new Function('event', `${lines}; return error`)({ payload })
  assert.equal(textOf({ message: 'plain' }), 'plain')
  assert.equal(textOf({ message: { message: 'order %s', params: ['7'], formatted: 'order 7' } }), 'order 7')
  assert.equal(textOf({ logentry: { message: 'from logging' } }), 'from logging')
  assert.equal(textOf({ exception: { values: [{ value: 'cause' }, { value: 'thrown' }] } }), 'thrown')
  for (const { id, code: sample } of SCRIPT_TABS) assert.match(sample, /logentry[\s\S]*formatted/, id)
})
