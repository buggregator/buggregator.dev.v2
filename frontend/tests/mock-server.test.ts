// Run: npm run test:mock (node --test). The rules, the answers and the words
// of /features/mock-server (#12174).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import recorded from './fixtures/mock-server-2.23.0.json' with { type: 'json' }
import services from './fixtures/mock-services-2.24.0.json' with { type: 'json' }
import { answerOf, filledBody, moved, outcomeText, typedId } from '../app/shared/lib/mock/answer.ts'
import { matchCall, type MockCall, type MockCondition, type MockRule } from '../app/shared/lib/mock/match.ts'
import { markedPieces, orderPieces, templatePieces, yamlPieces } from '../app/shared/lib/mock/pieces.ts'
import {
  CALL_EXAMPLES, callOf, CLOSE_MISSES, FIRST_EXAMPLE, FORWARDED_CALLS, ITEM_COUNTS, madeUpOrder, MOCK_RULES, ORDER_TEMPLATE,
  RULE_NOTES, SPEC_HEAD, SPEC_OPERATIONS, storyOf,
} from '../app/data/mock-demo.ts'
import { MOCK_SERVICES, serviceAddress, serviceNote } from '../app/data/mock-services.ts'

const joined = (pieces: Array<{ text: string }>) => pieces.map(p => p.text).join('')
const exampleCall = (id: string) => callOf(CALL_EXAMPLES.find(e => e.id === id)!.call)
const without = (...names: string[]) => MOCK_RULES.map(r => ({ ...r, enabled: !names.includes(r.name) }))

// The calls of lab/mock/parity.js (#12111), in the order they were recorded.
const BODIES = ['{"card":{"token":"tok_ok"}}', '{"card":{"token":"tok_bad"}}', '{"card":{}}', 'not json', '']
const PATHS = ['/payments', '/payments/', '/payments/7', '/orders/NW-20418', '/orders', '/orders/1/items', '/delivery', '/delivery/options/x', '/nothing']
const CALLS: MockCall[] = ['POST', 'GET', 'PUT'].flatMap(method => PATHS.flatMap(path => [true, false].flatMap(hasLogin =>
  (method === 'GET' ? [''] : BODIES).map(body => ({ method, path, headers: hasLogin ? { Authorization: 'Bearer x' } : {} as Record<string, string>, body })))))

test('the rules answer as server 2.23.0 did: every recorded call, order and switch', () => {
  let calls = 0
  for (const { order, off, answers } of recorded.answers) {
    const rules = order.map(i => ({ ...MOCK_RULES[i]!, enabled: i !== off }))
    assert.equal(answers.length, CALLS.length)
    CALLS.forEach((call, k) => {
      const { hit } = matchCall(rules, call)
      assert.equal(hit < 0 ? '-' : String(order[hit]), answers[k], `${order} off ${off}: ${JSON.stringify(call)}`)
      calls++
    })
  }
  assert.equal(calls, 1782)
})

test('the close rules are those the server stored with the call', () => {
  const rules = without('card declined')
  assert.equal(recorded.near.length, 140)
  for (const [index, close] of recorded.near as Array<[number, unknown[]]>) {
    const mine = matchCall(rules, CALLS[index]!).close.map(c => [c.index, c.reason, ...(c.detail ? [c.detail] : [])])
    assert.deepEqual(mine, close, JSON.stringify(CALLS[index]))
  }
})

test('conditions compare by the type in the body, header names in any case', () => {
  const holds = (condition: Partial<MockCondition>, body: unknown, headers = {}) => {
    const rule: MockRule = { ...MOCK_RULES[2]!, conditions: [{ in: 'body', name: 'a', op: 'equals', value: '', ...condition }] }
    return matchCall([rule], { method: 'POST', path: '/payments', headers, body: JSON.stringify(body) }).hit === 0
  }
  assert.ok(holds({ value: '15.0' }, { a: 15 }) && !holds({ value: '15.0' }, { a: '15' }) && !holds({ value: '' }, { a: 0 }))
  assert.ok(holds({ value: 'true' }, { a: true }) && holds({ value: 'null' }, { a: null }) && holds({ value: '{"b":1}' }, { a: { b: 1 } }))
  assert.ok(holds({ name: 'a.*.id', value: '2' }, { a: [{ id: 1 }, { id: 2 }] }) && holds({ name: 'a.1.id', value: '2' }, { a: [{ id: 1 }, { id: 2 }] }))
  assert.ok(!holds({ name: 'a.5.id', op: 'exists' }, { a: [] }) && holds({ op: 'not_equals', value: 'x' }, {}))
  assert.ok(!holds({ op: 'not_equals', value: 'x' }, { a: 'x' }))
  assert.ok(!holds({ op: 'exists' }, { b: 1 }) && holds({ op: 'not_exists' }, { b: 1 }) && holds({ op: 'exists' }, { a: null }))
  assert.ok(holds({ in: 'header', name: 'x-key', value: '1' }, {}, { 'X-Key': '1' }))
})

test('a star needs the segments before it; an answered call has no close rules', () => {
  const rule = (path: string): MockRule => ({ ...MOCK_RULES[4]!, path })
  const call = callOf({ method: 'GET', path: 'a', hasLogin: false, body: '' })
  assert.equal(matchCall([rule('/a/{id}/*')], call).hit, -1)
  assert.deepEqual(matchCall([rule('/a/*'), { ...rule('/a'), enabled: false }], call), { hit: 0, outcomes: ['hit', 'later'], close: [] })
})

test('the first view passes two rules before the third answers', () => {
  const call = exampleCall(FIRST_EXAMPLE)
  const match = matchCall(MOCK_RULES, call)
  assert.equal(match.hit, 2)
  assert.deepEqual(match.outcomes.map((o, i) => outcomeText(o, MOCK_RULES[i]!, call)),
    ['card.token is tok_0002', 'Authorization is there', 'answers', 'not asked', 'not asked'])
})

test('every example gets its answer', () => {
  const answers = CALL_EXAMPLES.map(({ id }) => {
    const call = exampleCall(id)
    return answerOf(MOCK_RULES, call, matchCall(MOCK_RULES, call))
  })
  assert.deepEqual(answers.map(a => a.status), [200, 402, 401, 200, 503, 404])
  assert.deepEqual(answers.map(a => a.body).slice(3), [
    '{"id": "NW-20418", "status": "payment_failed"}', '{"error": "try later"}', '{"error":"no mock rule matched GET /payments"}',
  ])
})

test('why a rule did not answer, in words', () => {
  const [paid, noAccess, declined] = MOCK_RULES as [MockRule, MockRule, MockRule]
  const call = (body: string, headers = {}): MockCall => ({ method: 'PUT', path: '/payments', headers, body })
  const [token, login] = paid.conditions as [MockCondition, MockCondition]
  assert.equal(outcomeText('disabled', paid, call('')), 'turned off')
  assert.equal(outcomeText('path', paid, call('')), 'another path')
  assert.equal(outcomeText('method', declined, call('')), 'wants POST, got PUT')
  assert.equal(outcomeText(token, paid, call('{"card": {"token": 5}}')), 'card.token is 5')
  assert.equal(outcomeText(token, paid, call('{"card": {"token": {"a": 1}}}')), 'card.token is {"a":1}')
  assert.equal(outcomeText(token, paid, call('{"card": null}')), 'no card.token')
  assert.equal(outcomeText(token, paid, call('not json')), 'no card.token')
  assert.equal(outcomeText(login, paid, call('')), 'no Authorization')
  assert.equal(outcomeText(noAccess.conditions[0]!, noAccess, call('', { Authorization: 'x' })), 'Authorization is there')
})

test('the id of the path comes back as the server writes it', () => {
  const order = MOCK_RULES[3]!
  const idOf = (path: string) => filledBody(order, callOf({ method: 'GET', path, hasLogin: false, body: '' })).split(',')[0]
  assert.equal(idOf('orders/7?x=1'), '{"id": "7"')
  assert.equal(idOf('/orders/caf%C3%A9%20%22x%22'), '{"id": "café \\"x\\""')
  assert.equal(idOf('orders/100%'), '{"id": "100%"')
})

test('a 404 names the call without its query', () => {
  const call = callOf({ method: 'GET', path: 'nothing?a=1', hasLogin: false, body: '' })
  assert.equal(answerOf(MOCK_RULES, call, matchCall(MOCK_RULES, call)).body, '{"error":"no mock rule matched GET /nothing"}')
  assert.equal(callOf({ method: 'GET', path: '/nothing', hasLogin: false, body: '' }).path, '/nothing')
})

test('a rule moves one place and stays in the list at its ends', () => {
  assert.deepEqual(moved(['a', 'b', 'c'], 1, -1), ['b', 'a', 'c'])
  assert.deepEqual(moved(['a', 'b', 'c'], 1, 1), ['a', 'c', 'b'])
  assert.deepEqual(moved(['a', 'b'], 0, -1), ['a', 'b'])
  assert.deepEqual(moved(['a', 'b'], 1, 1), ['a', 'b'])
})

test('the story speaks of what happened', () => {
  const story = (rules: MockRule[], id: string) => storyOf(rules, matchCall(rules, exampleCall(id)))
  const declinedFirst = moved(moved(MOCK_RULES, 2, -1), 1, -1)
  assert.match(story(MOCK_RULES, 'good'), /^Paid/)
  assert.match(story(declinedFirst, 'good'), /order of the rules/)
  assert.match(story(declinedFirst.map(r => ({ ...r, enabled: r.name !== 'payment ok' })), 'good'), /This rule has no conditions/)
  assert.match(story(MOCK_RULES, 'declined'), /the card decides/)
  assert.match(story(MOCK_RULES, 'miss'), /^Close: rule 3 has this path .*: method\./)
  assert.match(story(without('no access', 'card declined'), 'declined'), /^Close: rules 1, 3 have this path .*: body card\.token equals, disabled\./)
  assert.match(storyOf(MOCK_RULES, matchCall(MOCK_RULES, callOf({ method: 'GET', path: 'x', hasLogin: true, body: '' }))), /^No rule fits/)
  for (const rule of MOCK_RULES) assert.ok(RULE_NOTES[rule.name] && storyOf([rule], { hit: 0, outcomes: [], close: [] }), rule.name)
})

// The three findings of the review #12228.
test('the story holds when rules are off or moved', () => {
  const story = (rules: MockRule[], id: string) => storyOf(rules, matchCall(rules, exampleCall(id)))
  assert.match(story(without('card declined'), 'miss'), /^No rule fits, and none missed by just one thing/)
  assert.match(story(moved(MOCK_RULES, 1, -1), 'anonymous'), /^Authorization is missing, and this rule waits/)
  assert.doesNotMatch(story(without('no access'), 'anonymous'), /the card decides/)
  assert.doesNotMatch(story(without('payment ok'), 'good'), /the card decides/)
})

test('the id is what an address would carry', () => {
  assert.deepEqual(['a?b', '%41#x', '', '?a', 'a/b', 'a%2Fb', '100%'].map(typedId), [
    { id: 'a', fits: true }, { id: 'A', fits: true }, { id: '', fits: false }, { id: '', fits: false },
    { id: 'a/b', fits: false }, { id: 'a/b', fits: false }, { id: '100%', fits: true },
  ])
})

test('the answers of the template: same shape, one customer with a seed', () => {
  for (const count of ITEM_COUNTS) {
    assert.equal(madeUpOrder(0, count, 0).prices.length, count)
    assert.deepEqual(madeUpOrder(42, count, 0), madeUpOrder(42, count, 5))
    assert.equal(madeUpOrder(42, count, 0).customer, 'Jessica Hills')
    assert.notEqual(madeUpOrder(0, count, 0).customer, madeUpOrder(0, count, 1).customer)
    assert.deepEqual(madeUpOrder(0, count, 8), madeUpOrder(0, count, 0))
  }
  assert.equal(joined(orderPieces('NW-20418', madeUpOrder(0, 2, 0))), `{
  "id": "NW-20418",
  "customer": "Laila Roberts",
  "city": "San Diego",
  "items": [
    {"sku": 101, "price": 36.72},
    {"sku": 102, "price": 14.46}
  ]
}`)
  assert.equal(JSON.parse(joined(orderPieces('a"b', madeUpOrder(0, 1, 0)))).id, 'a"b')
})

test('a template is coloured by where a value comes from', () => {
  const pieces = templatePieces(ORDER_TEMPLATE)
  assert.equal(joined(pieces), ORDER_TEMPLATE)
  assert.deepEqual(pieces.filter(p => p.kind).map(p => [p.kind, p.text.slice(3, 9).trim()]), [
    ['call', 'path "'], ['fake', 'fake "'], ['fake', 'fake "'], ['loop', 'range'], ['loop', 'if $i'], ['loop', 'end }}'], ['loop', 'add 10'], ['fake', 'fake "'], ['loop', 'end }}'],
  ])
})

test('the keys of the OpenAPI file are apart, its text is whole', () => {
  for (const text of [SPEC_HEAD, ...SPEC_OPERATIONS.map(o => o.spec)]) assert.equal(joined(yamlPieces(text)), text)
  const keys = yamlPieces(SPEC_OPERATIONS[3]!.spec).filter(p => p.isKey).map(p => p.text)
  assert.deepEqual(keys, ['delete', 'operationId', 'responses', '"204"'])
  assert.deepEqual(yamlPieces('  /parcels/{id}:\n    - url: https://a.b').filter(p => p.isKey).map(p => p.text), ['/parcels/{id}'])
})

test('marks and calls of the samples', () => {
  assert.deepEqual(markedPieces('GET /[[order]]/7'), [{ text: 'GET /' }, { text: 'order', isMarked: true }, { text: '/7' }])
  for (const { call, rule } of CLOSE_MISSES) assert.doesNotMatch(joined(markedPieces(call + rule)), /\[\[|\]\]/)
  assert.deepEqual(FORWARDED_CALLS.map(c => c.isForwarded), [true, true, false])
})

test('the services are those of server 2.24.0, with as many methods', () => {
  assert.deepEqual(MOCK_SERVICES.map(s => [s.name, s.methods]), services)
  assert.equal(serviceNote(MOCK_SERVICES[5]!), '1 method: send a mail')
  assert.match(serviceNote(MOCK_SERVICES[0]!), /^11 methods: customers, /)
  assert.deepEqual(MOCK_SERVICES.filter(s => s.base).map(s => `${s.name} ${serviceAddress(s)}`), [
    'OpenAI http://127.0.0.1:8000/mock/v1', 'Adyen Checkout http://127.0.0.1:8000/mock/v71', 'Discord http://127.0.0.1:8000/mock/api/v10',
  ])
  assert.equal(serviceAddress(MOCK_SERVICES[0]!), 'http://127.0.0.1:8000/mock')
})
