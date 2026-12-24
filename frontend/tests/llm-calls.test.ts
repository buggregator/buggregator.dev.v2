// Run: npm run test:llm-calls (node --test). Numbers of /features/llm-calls (#12136).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { chatTotals, sentMessages, splitAtWord, toolResult } from '../app/shared/lib/llm/chat.ts'
import { formatCost, formatCount, formatMs } from '../app/shared/lib/llm/format.ts'
import { growthBars, growthTotals } from '../app/shared/lib/llm/growth.ts'
import { EXPLANATIONS, FAILURES, SYSTEM_PROMPT, type LlmDemo } from '../app/data/llm-calls-demo.ts'

const demo: LlmDemo = JSON.parse(readFileSync(new URL('../app/data/mocks/llm-calls-feature.json', import.meta.url), 'utf8'))
const { turns } = demo.chat

test('the totals are what the stats API answered', () => {
  const totals = chatTotals(turns)
  assert.deepEqual({ ...totals, cost: totals.cost.toFixed(7) }, { calls: 6, failed: 1, input: 1446, output: 109, cost: '0.0002823' })
})

test('a call sends the whole chat so far; a retry sends the same again', () => {
  const roles = (n: number) => sentMessages(turns, n, SYSTEM_PROMPT).map(m => m.role[0]).join('')
  assert.equal(roles(1), 'su')
  assert.equal(roles(2), 'suat')
  assert.deepEqual(sentMessages(turns, 3, SYSTEM_PROMPT), sentMessages(turns, 2, SYSTEM_PROMPT))
  assert.equal(roles(4), 'suatau')
  assert.equal(roles(6), 'suatauatau')
  assert.throws(() => sentMessages(turns, 7, SYSTEM_PROMPT), /No call 7/)
})

test('every answer is explained by a call of its own path, the word stands in its tool result', () => {
  const answers = turns.filter(t => t.text.length)
  assert.deepEqual(EXPLANATIONS.map(e => e.answeredBy), answers.map(t => t.number))
  assert.deepEqual(EXPLANATIONS.flatMap(e => e.calls), turns.map(t => t.number))
  for (const { calls, word } of EXPLANATIONS.filter(e => e.word)) {
    const asked = turns.find(t => calls.includes(t.number) && t.tools.length)!
    assert.equal(splitAtWord(toolResult(turns, asked.number), word).word, word)
  }
  assert.equal(toolResult(turns, 6), '')
})

test('split at a word', () => {
  assert.deepEqual(splitAtWord('a b c', 'b'), { before: 'a ', word: 'b', after: ' c' })
  assert.deepEqual(splitAtWord('a b c', 'x'), { before: 'a b c', word: '', after: '' })
  assert.deepEqual(splitAtWord('a b c', ''), { before: 'a b c', word: '', after: '' })
})

test('numbers in the texts are the numbers of the data', () => {
  assert.equal(turns[5]!.input, 391)
  assert.equal(turns[0]!.input, 182)
  assert.ok(turns[5]!.input! / turns[0]!.input! > 2)
  assert.deepEqual(growthTotals(demo.growth, 20), { once: 723, sent: 8914, times: 8914 / 723 })
  assert.deepEqual(growthTotals(demo.growth, 1), { once: 130, sent: 130, times: 1 })
  const long = demo.chats.find(c => c.calls === 20)!
  assert.deepEqual([long.input, long.output], [8914, demo.growth.reduce((sum, [, output]) => sum + output, 0)])
  const anna = demo.chats.find(c => c.calls === 6)!
  assert.deepEqual([anna.input, anna.cost, anna.errors], [1446, 0.0002823, 1])
})

test('bars: both parts make the input, all inside the box', () => {
  for (const box of [{ width: 1180, height: 250, gap: 8, isCompact: false }, { width: 360, height: 200, gap: 3, isCompact: true }]) {
    const { bars, barWidth } = growthBars(demo.growth, box)
    assert.equal(bars.length, 20)
    for (const b of bars) {
      assert.ok(Math.abs(b.fresh.y + b.fresh.height - b.again.y) < 1e-6)
      assert.ok(Math.abs(b.again.y + b.again.height - (box.height - 20)) < 1e-6)
      assert.ok(b.label.y > 5 && b.x >= 0)
    }
    assert.ok(Math.abs(bars[19]!.x + barWidth - box.width) < 1e-6)
    assert.equal(bars[0]!.again.height, 0)
    assert.deepEqual([bars[17]!.label.anchor, bars[18]!.label.anchor], ['middle', 'end'])
    assert.deepEqual(bars.filter(b => b.hasNumber).length, box.isCompact ? 5 : 20)
  }
})

test('failures: every rule has its tries on the axis', () => {
  assert.deepEqual(FAILURES.map(f => f.id).sort(), Object.keys(demo.failures).sort())
  for (const { rule, tries, scaleSeconds } of Object.values(demo.failures)) {
    assert.match(rule, /^proxy_rules:\n  - name: /)
    for (const t of tries) assert.ok(t.at + t.ms / 1000 <= scaleSeconds)
  }
  const last = demo.failures.slow.tries.at(-1)!
  assert.equal(demo.failures.slow.tries.length, 3)
  assert.ok(last.at + last.ms / 1000 > 10)
})

test('formats', () => {
  assert.deepEqual([null, 1446].map(formatCount), ['–', '1,446'])
  assert.deepEqual([null, 0.0002823, 0.0015315, 0.012].map(formatCost), ['no price', '≈$0.00028', '≈$0.0015', '≈$0.012'])
  assert.deepEqual([321, 1620, 12299].map(formatMs), ['321 ms', '1.62 s', '12.3 s'])
})
