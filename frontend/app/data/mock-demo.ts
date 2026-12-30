import orders from './mocks/mock-server-orders.json' with { type: 'json' }
import type { MockCall, MockMatch, MockRule } from '../shared/lib/mock/match.ts'
import type { MadeUpOrder } from '../shared/lib/mock/pieces.ts'

// The data and the words of /features/mock-server (design #12111): the shop
// Northwind and its order NW-20418. Every answer was recorded from 2.23.0,
// the close rule with a form field from 2.24.0.

// --- The hero: five rules, and a call that falls through them

export const MOCK_RULES: MockRule[] = [
  {
    name: 'payment ok',
    method: 'POST',
    path: '/payments',
    conditions: [
      { in: 'body', name: 'card.token', op: 'equals', value: 'tok_ok' },
      { in: 'header', name: 'Authorization', op: 'exists', value: '' },
    ],
    status: 200,
    body: '{"status": "paid"}',
    enabled: true,
  },
  {
    name: 'no access',
    method: 'POST',
    path: '/payments',
    conditions: [{ in: 'header', name: 'Authorization', op: 'not_exists', value: '' }],
    status: 401,
    body: '{"error": "unauthorized"}',
    enabled: true,
  },
  { name: 'card declined', method: 'POST', path: '/payments', conditions: [], status: 402, body: '{"error": "card_declined"}', enabled: true },
  { name: 'one order', method: 'GET', path: '/orders/{id}', conditions: [], status: 200, body: '{"id": {{ path "id" | json }}, "status": "payment_failed"}', enabled: true },
  { name: 'delivery is down', method: 'ANY', path: '/delivery/*', conditions: [], status: 503, body: '{"error": "try later"}', delayMs: 1200, enabled: true },
]

/** When a rule answers, in the words of the page. */
export const RULE_NOTES: Record<string, string> = {
  'payment ok': 'card.token is tok_ok, and Authorization is there',
  'no access': 'Authorization is missing',
  'card declined': 'any other payment',
  'one order': 'the id of the path comes back',
  'delivery is down': 'after 1.2 s, any method',
}

/** What the visitor sets. */
export type CallDraft = { method: string, path: string, hasLogin: boolean, body: string }

export const CALL_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']

const payment = (token: string) => `{"order": "NW-20418", "amount": 84.50,\n "card": {"token": "${token}"}}`

export const CALL_EXAMPLES: ReadonlyArray<{ id: string, label: string, call: CallDraft }> = [
  { id: 'good', label: 'Good card', call: { method: 'POST', path: 'payments', hasLogin: true, body: payment('tok_ok') } },
  { id: 'declined', label: 'Declined card', call: { method: 'POST', path: 'payments', hasLogin: true, body: payment('tok_0002') } },
  { id: 'anonymous', label: 'No login', call: { method: 'POST', path: 'payments', hasLogin: false, body: payment('tok_ok') } },
  { id: 'order', label: 'An order', call: { method: 'GET', path: 'orders/NW-20418', hasLogin: true, body: '' } },
  { id: 'delivery', label: 'Delivery', call: { method: 'GET', path: 'delivery/options', hasLogin: true, body: '' } },
  { id: 'miss', label: 'Wrong method', call: { method: 'GET', path: 'payments', hasLogin: true, body: '' } },
]

/** The first view: the call passes two rules before the third answers. */
export const FIRST_EXAMPLE = 'declined'

export const callOf = ({ method, path, hasLogin, body }: CallDraft): MockCall => ({
  method,
  path: `/${path.replace(/^\//, '')}`,
  headers: hasLogin ? { Authorization: 'Bearer x' } : {},
  body,
})

const CARD_DECIDES = 'One address, another answer: the card decides. Now move this rule to the top and pay with the good card.'

const HIT_STORIES: Record<string, string> = {
  'payment ok': 'Paid. Change the token in the body, or take the Authorization away, and watch the call fall further.',
  'no access': 'Authorization is missing, and this rule waits for exactly that. Your app gets a real 401 to handle.',
  'card declined': 'This rule has no conditions: it takes every payment that no rule above it took. Now move it to the top and pay with the good card.',
  'one order': 'The rule has a template: the id in the answer is the one your app asked for. Type another number.',
  'delivery is down': 'The star takes everything under /delivery. Does your page still work when the answer is a 503?',
}

function missStory({ close }: MockMatch): string {
  if (!close.length) return 'No rule fits, and none missed by just one thing. The app gets a 404 that names the call, and you can make a rule from it.'
  const rules = close.length > 1 ? 'rules' : 'rule'
  const numbers = close.map(c => c.index + 1).join(', ')
  const reasons = [...new Set(close.map(c => c.detail ?? c.reason))].join(', ')
  return `Close: ${rules} ${numbers} ${close.length > 1 ? 'have' : 'has'} this path and missed by one thing: ${reasons}. Buggregator says so next to the call.`
}

/** The sentence under the window: what just happened, and what to try next. */
export function storyOf(rules: MockRule[], match: MockMatch): string {
  const rule = rules[match.hit]
  if (!rule) return missStory(match)
  const paidRule = rules.findIndex(r => r.name === 'payment ok')
  if (rule.name === 'card declined' && paidRule > match.hit && rules[paidRule]!.enabled) {
    return 'The order of the rules is part of the mock: this rule takes every payment, so the one below it never gets a call. Move it down again.'
  }
  // Only when the good card's rule looked at the card and said no.
  const paidSaid = match.outcomes[paidRule]
  if (rule.name === 'card declined' && typeof paidSaid === 'object' && paidSaid.in === 'body') return CARD_DECIDES
  return HIT_STORIES[rule.name]!
}

// --- An answer that knows the question

export const ORDER_TEMPLATE = `{
  "id": {{ path "id" | json }},
  "customer": {{ fake "name" | json }},
  "city": {{ fake "city" | json }},
  "items": [{{ range $i := repeat (int (query "items")) }}{{ if $i }},{{ end }}
    {"sku": {{ add 101 $i }}, "price": {{ fake "price" 5 60 }}}{{ end }}
  ]
}`

export const ITEM_COUNTS = [1, 2, 3, 4] as const
export type ItemCount = typeof ITEM_COUNTS[number]
export type Seed = 0 | 42

/** The answer to call number `turn`: eight recorded without a seed, with one always the same. */
export function madeUpOrder(seed: Seed, count: ItemCount, turn: number): MadeUpOrder {
  const recorded: MadeUpOrder[] = orders[`${seed}`][`${count}`]
  return recorded[turn % recorded.length]!
}

// --- The OpenAPI file and the rules that came out of it

export const SPEC_HEAD = `openapi: 3.0.3
info: { title: Delivery API, version: "1.0" }
servers:
  - url: https://api.delivery.example/v2
paths:`

export type SpecOperation = { id: string, method: string, path: string, status: number, note: string, spec: string, curl: string, answer: string }

export const SPEC_OPERATIONS: SpecOperation[] = [
  {
    id: 'options',
    method: 'GET',
    path: '/v2/options',
    status: 200,
    note: 'the example of the spec, as it is',
    spec: `  /options:
    get:
      summary: Ways to deliver an order
      responses:
        "200":
          description: Options
          content: { application/json: { example: [
            { id: standard, days: 3, price: 4.50 },
            { id: next_day, days: 1, price: 9.90 } ] } }`,
    curl: '$ curl 127.0.0.1:8000/mock/v2/options',
    answer: '[{"id": "standard", "days": 3, "price": 4.5}, {"id": "next_day", "days": 1, "price": 9.9}]',
  },
  {
    id: 'create',
    method: 'POST',
    path: '/v2/parcels',
    status: 201,
    note: 'the example of the spec, status 201',
    spec: `  /parcels:
    post:
      operationId: createParcel
      responses:
        "201":
          description: Created
          content: { application/json: { example:
            { id: 5207, status: created } } }`,
    curl: '$ curl -X POST 127.0.0.1:8000/mock/v2/parcels',
    answer: '{"id": 5207, "status": "created"}',
  },
  {
    id: 'get',
    method: 'GET',
    path: '/v2/parcels/{id}',
    status: 200,
    note: 'a template: the id from the path, the rest made up',
    spec: `  /parcels/{id}:
    get:
      operationId: getParcel
      responses:
        "200":
          description: A parcel
          content: { application/json: { schema:
            { type: object, properties: {
              id: { type: integer },
              status: { type: string, enum: [packed, on_the_way] },
              name: { type: string },
              city: { type: string } } } } }`,
    curl: '$ curl 127.0.0.1:8000/mock/v2/parcels/5207',
    answer: '{"id": 5207, "status": "packed", "name": "Gideon Daniels", "city": "San Jose"}',
  },
  {
    id: 'cancel',
    method: 'DELETE',
    path: '/v2/parcels/{id}',
    status: 204,
    note: '204 has no body',
    spec: `    delete:
      operationId: cancelParcel
      responses:
        "204": { description: Cancelled }`,
    curl: '$ curl -X DELETE 127.0.0.1:8000/mock/v2/parcels/5207',
    answer: '(no body)',
  },
]

// --- Close, but no match: four calls with the close rules the server stored

export type CloseMiss = { id: string, call: string, ruleTitle: string, rule: string, why: string, reason: string }

// [[…]] is marked: the part that differs.
export const CLOSE_MISSES: CloseMiss[] = [
  { id: 'method', call: '[[PUT]] /v2/parcels/5207', ruleTitle: 'The close rule', rule: '[[GET]] /v2/parcels/{id}', why: 'Another method', reason: 'reason: method' },
  { id: 'value', call: 'POST /payments\n{"card": {"token": "[[tok_0k]]"}}', ruleTitle: 'The close rule', rule: 'POST /payments\ncard.token equals [[tok_ok]]', why: 'A zero, not an o', reason: 'body card.token equals' },
  { id: 'form', call: 'POST /v1/customers\nname=Jane+Doe', ruleTitle: 'The close rule', rule: 'POST /v1/customers\n[[email]] equals jane.doe@example.com', why: 'The email is missing', reason: 'form email equals' },
  { id: 'path', call: 'GET /[[order]]/NW-20418', ruleTitle: 'The rule you meant', rule: 'GET /[[orders]]/{id}', why: 'Another path: nothing is close', reason: 'the 404 names the call' },
]

// --- Forwarding: three calls to a made-up API behind proxy_to

export type ForwardedCall = { call: string, status: number, isForwarded: boolean, by: string }

export const FORWARDED_CALLS: ForwardedCall[] = [
  { call: 'POST /mock/v1/charges', status: 201, isForwarded: true, by: 'the real API, in 158 ms' },
  { call: 'GET /mock/v1/charges/ch_81', status: 200, isForwarded: true, by: 'the real API, in 62 ms' },
  { call: 'POST /mock/v1/refunds', status: 402, isForwarded: false, by: 'your rule: refund_not_allowed' },
]

export const FORWARD_YAML = `# buggregator.yaml
mocks:
  - name: refund fails
    method: POST
    path: /v1/refunds
    status: 402
    headers: { Content-Type: application/json }
    body: '{"error": "refund_not_allowed"}'

  - name: everything else is real
    path: /v1/*
    proxy_to: https://api.payments.example/`
