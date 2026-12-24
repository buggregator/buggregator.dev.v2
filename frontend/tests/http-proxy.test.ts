// Run: npm run test:http-proxy (node --test). The payment, the odds and the
// clients of /features/http-proxy (#12142).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { CERTIFICATES, HTTP_CLIENTS, ODDS_SEED, ORDER, PROXY_HOLDS_S, RULES, paymentRun, type RunSet } from '../app/data/proxy-demo.ts'
import {
  HOP_MS, answerText, apiStateAt, apiTook, apiWireAt, appWireAt, callRowAt, callTone, callsSeen, clock, duration, endOf,
  outcomeOf, reachesApi, requestText, scaleAt, scaleTicks, statusLine, type AppId, type RuleId,
} from '../app/shared/lib/proxy/payment-run.ts'
import { countResults, drawLuck, orderResults } from '../app/shared/lib/proxy/retry-odds.ts'

const runs: RunSet = JSON.parse(readFileSync(new URL('../app/data/mocks/http-proxy-runs.json', import.meta.url), 'utf8'))
const run = (rule: RuleId, app: AppId) => paymentRun(runs, rule, app)
const APPS: AppId[] = ['plain', 'careful']

test('clock and duration', () => {
  assert.deepEqual([0, 9999, 61e3, 300e3].map(clock), ['0:00', '0:09', '1:01', '5:00'])
  assert.deepEqual([79.6, 999, 1000, 5033, 60e3].map(duration), ['80 ms', '999 ms', '1.0 s', '5.0 s', '1:00'])
})

test('ten measured payments: calls in order, one try or two, the total is the last answer', () => {
  for (const { id } of RULES) {
    for (const app of APPS) {
      const { calls, total } = run(id, app)
      assert.equal(calls.length, app === 'careful' && !reachesApi(id) ? 2 : 1, `${id} ${app}`)
      assert.equal(calls.at(-1)!.to, total)
      assert.ok(calls.every((c, i) => c.to > c.from && c.from >= (calls[i - 1]?.to ?? 0)))
    }
  }
})

test('the numbers in the texts are the measured ones', () => {
  assert.equal(run('hang', 'plain').total, 300e3)
  assert.equal(Math.round(run('hang', 'careful').total / 1000), 11)
  const [first, second] = run('429', 'careful').calls
  assert.equal(first!.headers!['Retry-After'], '2')
  assert.equal(Math.round((second!.from - first!.to) / 1000), 2)
  assert.ok(run('slow', 'careful').total > 3000 && run('slow', 'careful').total < 5000)
})

test('the order is the same on the shop page, in the request and in the answer', () => {
  const euro = (text: string) => Math.round(Number(text.slice(1)) * 100)
  assert.equal(ORDER.lines.reduce((sum, l) => sum + euro(l.price), 0), ORDER.cents)
  assert.equal(euro(ORDER.total), ORDER.cents)
  for (const rule of ['real', 'slow'] as const) {
    for (const app of APPS) {
      const charge = JSON.parse(run(rule, app).calls[0]!.body!)
      assert.deepEqual([charge.order, charge.amount], [ORDER.number, ORDER.cents])
    }
  }
  assert.match(requestText(run('drop', 'careful'), ORDER), /Idempotency-Key: order-NW-20418\n\n\{"order":"NW-20418","amount":8450,"currency":"EUR"\}$/)
  assert.doesNotMatch(requestText(run('drop', 'plain'), ORDER), /Idempotency/)
})

test('what the customer sees', () => {
  assert.deepEqual(RULES.map(r => APPS.map(a => outcomeOf(run(r.id, a)))), [
    ['paid', 'paid'], ['fail', 'saved'], ['paid', 'paid'], ['fail', 'saved'], ['fail', 'saved'],
  ])
})

test('429 with a retry: out, back, the wait it was told, out again', () => {
  const r = run('429', 'careful')
  const [first, second] = r.calls
  const at = (t: number) => appWireAt(r, t, HOP_MS)
  assert.deepEqual(at(0), { state: 'go', above: 'POST', below: '' })
  assert.equal(at(HOP_MS).state, 'hold')
  assert.deepEqual(at(first!.to + HOP_MS), { state: 'back', tone: 'warn', above: 'POST', below: '429 Too Many Requests' })
  assert.deepEqual(at(first!.to + 2 * HOP_MS), { state: 'idle', above: 'waits 2 s', below: 'try 2 is next' })
  assert.equal(at(second!.from).state, 'go')
  assert.equal(at(endOf(r, HOP_MS)).state, 'done')
  assert.equal(callsSeen(r, second!.from - 1).length, 1)
  assert.equal(callsSeen(r, second!.from).length, 2)
})

test('a call without an answer says why, in words', () => {
  const last = (rule: RuleId, app: AppId) => {
    const r = run(rule, app)
    const { state, below, tone } = appWireAt(r, endOf(r, HOP_MS), HOP_MS)
    return [state, below, tone]
  }
  assert.deepEqual(last('drop', 'careful'), ['cut', 'connection reset', 'err'])
  assert.deepEqual(last('hang', 'plain'), ['cut', 'proxy hung up', 'err'])
  assert.deepEqual(last('hang', 'careful'), ['done', 'app gave up', 'err'])
  assert.equal(appWireAt(run('hang', 'plain'), 61e3 + HOP_MS, HOP_MS).below, 'silent 1:01')
  assert.equal(appWireAt(run('drop', 'careful'), 900, HOP_MS).above, 'waits 1 s')
})

test('the slow rule holds the call for three seconds, then the API works', () => {
  const r = run('slow', 'plain')
  assert.equal(appWireAt(r, HOP_MS, HOP_MS).below, 'waits 3 s')
  assert.equal(appWireAt(r, 2500, HOP_MS).below, 'waits 1 s')
  assert.equal(appWireAt(r, 3000, HOP_MS).below, '')
  assert.deepEqual([2999, 3000 + HOP_MS, r.total + HOP_MS].map(t => apiStateAt(r, t, HOP_MS)), ['waiting', 'working', 'answered'])
})

test('the API is called without a rule, and not at all by one that answers itself', () => {
  const r = run('real', 'plain')
  assert.deepEqual([0, HOP_MS, HOP_MS * 1.5, r.total + HOP_MS].map(t => apiWireAt(r, t, HOP_MS).state), ['idle', 'go', 'back', 'done'])
  assert.deepEqual(apiWireAt(r, 1e4, HOP_MS), { state: 'done', tone: 'ok', above: 'POST', below: '201 Created' })
  assert.deepEqual(apiWireAt(run('429', 'plain'), 0, HOP_MS), { state: 'off', above: '', below: 'not called' })
  assert.equal(apiStateAt(run('hang', 'plain'), 9e4, HOP_MS), 'off')
})

test('the API card and the captured call show the same time', () => {
  for (const app of APPS) assert.equal(duration(apiTook(run('real', app))), callRowAt(run('real', app), run('real', app).calls[0]!, 1e3).time)
  assert.deepEqual(APPS.map(app => apiTook(run('slow', app))), [257, 256])
})

test('with reduced motion no dot travels', () => {
  for (const { id } of RULES) {
    for (const app of APPS) {
      const r = run(id, app)
      for (let t = 0; t <= Math.min(r.total, 12e3); t += 10) {
        const states = [appWireAt(r, t, 0).state, apiWireAt(r, t, 0).state]
        assert.ok(!states.includes('go'), `${id} ${app} ${t}`)
      }
    }
  }
})

test('the axis grows only for the call that goes on for minutes', () => {
  const r = run('hang', 'plain')
  assert.deepEqual([0, 11.2e3, 11.3e3, 29e3, 60e3, 299e3, 400e3].map(t => scaleAt(r, t) / 1000), [12, 12, 30, 60, 120, 300, 300])
  assert.equal(scaleAt(run('hang', 'careful'), 11.9e3), 12e3)
  assert.deepEqual(scaleTicks(12e3).map(t => t.label), ['0 s', '3 s', '6 s', '9 s', '12 s'])
  assert.deepEqual(scaleTicks(300e3).map(t => t.label), ['0:00', '1:15', '2:30', '3:45', '5:00'])
})

test('a captured call: running, answered, reset; its bar never leaves the axis', () => {
  const busy = run('429', 'careful')
  assert.deepEqual(callRowAt(busy, busy.calls[0]!, 60), { status: '…', tone: undefined, time: '60 ms', left: 0, width: 0.5 })
  assert.deepEqual([callRowAt(busy, busy.calls[0]!, 80).status, callRowAt(busy, busy.calls[0]!, 80).tone], ['429', 'warn'])
  assert.equal(callRowAt(run('drop', 'plain'), run('drop', 'plain').calls[0]!, 1e3).status, 'reset')
  assert.equal(callRowAt(run('hang', 'careful'), run('hang', 'careful').calls[0]!, 6e3).status, 'no answer')
  for (const { id } of RULES) {
    for (const app of APPS) {
      const r = run(id, app)
      for (const t of [0, 5e3, r.total / 2, r.total]) {
        for (const c of callsSeen(r, t)) {
          const { left, width } = callRowAt(r, c, t)
          assert.ok(left >= 0 && width >= 0 && left + width <= 100.001, `${id} ${app} ${t}`)
        }
      }
    }
  }
})

test('the call as text', () => {
  const busy = run('429', 'plain')
  assert.equal(answerText(busy, busy.calls[0]!, 0), 'Nothing yet.')
  assert.match(answerText(busy, busy.calls[0]!, 80), /^HTTP\/1\.1 429 Too Many Requests\nContent-Type: application\/json\nDate: .+\nRetry-After: 2\n\n\{"error": "Too many requests"\}$/)
  const silent = run('hang', 'plain')
  assert.match(answerText(silent, silent.calls[0]!, 1e3), /open and silent/)
  assert.equal(answerText(silent, silent.calls[0]!, 300e3), 'No status, no headers, no body.\n\ncURL error 52: Empty reply from server')
  assert.equal(statusLine(500), '500')
  assert.deepEqual([201, 429, 0].map(status => callTone({ from: 0, to: 1, status })), ['ok', 'warn', 'err'])
})

test('100 orders: one call in five fails, a retry saves most of them', () => {
  const luck = drawLuck(ODDS_SEED, 100)
  const lost = (percent: number, retries: number) => countResults(orderResults(luck, percent, retries)).lost
  assert.deepEqual([0, 1, 2].map(r => lost(20, r)), [20, 4, 1])
  assert.deepEqual(countResults(orderResults(luck, 20, 1)), { paid: 80, retried: 16, lost: 4 })
  assert.deepEqual(orderResults([[0.1, 0.1, 0.9], [0.2, 0, 0]], 20, 2), ['retried', 'paid'])
  for (let percent = 5; percent <= 60; percent += 5) {
    for (const retries of [0, 1, 2]) {
      const odds = 100 * (percent / 100) ** (retries + 1)
      assert.ok(Math.abs(lost(percent, retries) - odds) <= 6, `${percent} % ${retries}: ${lost(percent, retries)} vs ${odds}`)
    }
  }
})

test('ten clients, five of them never give up', () => {
  assert.equal(HTTP_CLIENTS.length, 10)
  assert.equal(HTTP_CLIENTS.filter(c => !c.gaveUp).length, 5)
  for (const c of HTTP_CLIENTS) {
    assert.ok(c.gaveUp || c.seconds === PROXY_HOLDS_S, c.name)
    if (c.mark) assert.ok(c.code.includes(c.mark), c.name)
  }
})

test('the certificate: one for all starts on disk, a new one each time in memory', () => {
  assert.equal(new Set(CERTIFICATES.disk).size, 1)
  assert.equal(new Set(CERTIFICATES.memory).size, 3)
})
