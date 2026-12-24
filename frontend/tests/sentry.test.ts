// Run: npm run test:sentry (node --test). Sums, steps and groups of /features/sentry (#12148).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { AS_IT_WAS, clampMugs, CRUMBS, crumbsUntil, FAILED_AT, FEEDBACK_LIMIT, FIXED, FRAMES, MAX_MUGS, money, orderTotal, suggestedFeedback } from '../app/components/features/sentry/checkout-story.ts'
import { groupErrors, groupSummary, timeouts, TIMEOUTS_PER_MINUTE } from '../app/components/features/sentry/error-groups.ts'

test('the order of the story is 84.50 EUR with two mugs', () => {
  assert.equal(money(orderTotal(2)), '84.50 EUR')
  assert.equal(money(orderTotal(3)), '98.50 EUR')
})

test('one to nine mugs', () => {
  assert.deepEqual([0, 1, 5, MAX_MUGS, MAX_MUGS + 1].map(clampMugs), [1, 1, 5, 9, 9])
})

test('the suggested feedback fits the form for any order', () => {
  assert.equal(suggestedFeedback(84.5), 'The page says the payment failed, but my bank shows 84.50 EUR.')
  assert.ok(suggestedFeedback(orderTotal(MAX_MUGS)).length <= FEEDBACK_LIMIT)
})

test('steps appear at their time, the error last', () => {
  assert.deepEqual(crumbsUntil(0), [])
  assert.deepEqual(crumbsUntil(0.052).map(c => c.kind), ['query', 'http'])
  assert.deepEqual(crumbsUntil(5).map(c => c.kind), ['query', 'http', 'log'])
  assert.deepEqual(crumbsUntil(FAILED_AT), CRUMBS)
})

test('each frame marks the line its name says', () => {
  for (const { file, lines } of FRAMES) {
    assert.deepEqual(lines.filter(l => l.tone === 'thrown').map(l => l.no), [Number(file.split(':')[1])], file)
  }
})

test('thrown on line 64, wrong on line 63; the fix still throws and changes only that', () => {
  assert.equal(AS_IT_WAS.find(l => l.tone === 'thrown')?.no, 64)
  assert.equal(AS_IT_WAS.find(l => l.tone === 'wrong')?.no, 63)
  const plain = AS_IT_WAS.map(l => l.text)
  assert.deepEqual(plain, FRAMES[0]!.lines.map(l => l.text))
  const changed = FIXED.filter(l => !plain.includes(l.text))
  assert.deepEqual(changed.map(l => l.no), [63, 64])
  assert.ok(changed.every(l => l.tone === 'fixed'))
})

test('a number in the message makes 14 groups of 1 bug, a tag makes one', () => {
  assert.equal(groupSummary(groupErrors(timeouts(true))), '14 groups, 1 event each')
  assert.equal(groupSummary(groupErrors(timeouts(false))), '1 group, 14 events')
  assert.equal(TIMEOUTS_PER_MINUTE.reduce((a, b) => a + b), timeouts(false).length)
})

test('groups: by type and the first 100 characters of the message', () => {
  const event = (type: string, message: string) => ({ type, message, order: 'NW-1' })
  const start = 'x'.repeat(100)
  assert.equal(groupErrors([event('A', `${start}1`), event('A', `${start}2`)]).length, 1)
  assert.equal(groupErrors([event('A', `${start.slice(1)}1`), event('A', `${start.slice(1)}2`)]).length, 2)
  assert.equal(groupErrors([event('A', 'm'), event('B', 'm')]).length, 2)
})
