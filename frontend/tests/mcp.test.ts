// Run: npm run test:mcp (node --test). Tools, time line and proofs of
// /features/mcp-api (#12143).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { MCP_TOOL_AREAS } from '../app/data/mcp-tools.ts'
import { CODE, CODE_FIRST_LINE, CODE_ONLY, EVIDENCE, evidenceText, GAP_MS, LOG, PLAIN_QUESTIONS, STARTS, WITH_EVENTS } from '../app/data/mcp-demo.ts'
import { placeSignals } from '../app/shared/lib/mcp/correlation.ts'
import { jsonPieces } from '../app/shared/lib/mcp/json-pieces.ts'
import { countFound, countTools, matchesSearch, shownAreas } from '../app/shared/lib/mcp/tools.ts'

const shown = (isReadOnly: boolean, hasXdebugProxy: boolean, search?: string) =>
  shownAreas(MCP_TOOL_AREAS, { isReadOnly, hasXdebugProxy }, search)
const names = MCP_TOOL_AREAS.flatMap(area => area.tools.map(tool => tool.name))

// The counts of server 2.23.0, `tools/list` with each setting.
test('55 tools, 41 read-only, 67 with the Xdebug proxy, 47 with both', () => {
  assert.equal(new Set(names).size, names.length)
  assert.equal(countTools(shown(false, false)), 55)
  assert.equal(countTools(shown(true, false)), 41)
  assert.equal(countTools(shown(false, true)), 67)
  assert.equal(countTools(shown(true, true)), 47)
})

test('read-only crosses out what changes something and nothing else', () => {
  const tools = shown(true, true).flatMap(area => area.tools)
  assert.equal(tools.length, 67)
  for (const tool of tools) assert.equal(tool.isRemoved, Boolean(tool.changes), tool.name)
})

test('the search takes the words of the visitor', () => {
  assert.ok(matchesSearch('smtp_wait', 'Mail'))
  assert.ok(matchesSearch('smtp_wait', 'wait mail'))
  assert.ok(matchesSearch('mock_rule_get', 'mock_rule'))
  assert.ok(matchesSearch('genai_stats', 'AI'))
  assert.ok(matchesSearch('trace_get', 'slow') && matchesSearch('profiler_top', 'slow'))
  assert.ok(!matchesSearch('smtp_wait', ''))
  assert.ok(!matchesSearch('smtp_wait', '?!'))
  assert.equal(countFound(shown(false, false, 'mail')), 8)
  assert.equal(countFound(shown(false, false)), 0)
})

test('a removed tool is not found', () => {
  assert.equal(countFound(shown(false, false, 'event_delete')), 1)
  assert.equal(countFound(shown(true, false, 'event_delete')), 0)
})

test('the time line starts at zero and stays inside its track', () => {
  for (const { signals } of Object.values(STARTS)) {
    const placed = placeSignals(signals)
    assert.equal(placed[0]!.time, '0.00 s')
    assert.equal(placed.filter(s => s.isCause).length, 1)
    for (const s of placed) assert.ok(s.left >= 0 && s.left + s.width <= 97.001, s.title)
  }
  const [first, , , call] = placeSignals(STARTS.trace.signals)
  assert.equal(first!.left, 0)
  assert.equal(call!.time, '0.05 s')
  assert.deepEqual([placeSignals([{ ...first!, offsetMs: -100, durationMs: 0 }, { ...first!, offsetMs: 0, durationMs: 100 }])[1]!].map(s => [s.left, s.width]), [[48.5, 48.5]])
})

test('the words about the time line fit its signals', () => {
  assert.equal(STARTS.uuid.signals.filter(s => s.matchedBy === 'time').length, 1)
  assert.equal(STARTS.uuid.signals.length - 1, 11)
  assert.ok(STARTS.trace.signals.every(s => s.kind !== 'mail' && s.matchedBy === 'trace'))
  assert.ok(STARTS.at.signals.every(s => s.matchedBy === 'time'))
})

test('every claim of the answers has the proof it names', () => {
  const line = (n: number) => CODE[n - CODE_FIRST_LINE]!
  assert.match(line(EVIDENCE.timeout.marks[0]!), /timeout: 5\.0/)
  assert.match(line(EVIDENCE.markedFailed.marks[0]!), /payment_failed/)
  assert.match(LOG[EVIDENCE.mail.marks[0]!]!.text, /^Mail queued: payment-failed/)
  assert.match(LOG[EVIDENCE.captured.marks[0]!]!.text, /^Payment captured/)
  assert.equal((GAP_MS / 1000).toFixed(1), '1.2')
  // Without events the assistant has only the code to point at.
  for (const { claim } of CODE_ONLY.answer) if (claim) assert.equal(EVIDENCE[claim].source, 'code')
  assert.ok(WITH_EVENTS.answer.some(piece => piece.claim === WITH_EVENTS.first))
  assert.equal(evidenceText('markedFailed'), 'Line 16: $order->markAs(\'payment_failed\');')
  assert.match(evidenceText('gap'), /^5\.05 s, checkout: .*\. 6\.26 s, payments: /)
  assert.equal(evidenceText('logs'), '')
})

test('the questions call tools the server has', () => {
  for (const { calls } of PLAIN_QUESTIONS) for (const { tool } of calls) assert.ok(names.includes(tool), tool)
})

test('JSON: field names, strings and the mark of a part left out', () => {
  const pieces = jsonPieces({ a: 'b', id: '…' })
  assert.deepEqual(pieces.filter(p => p.kind).map(p => [p.text, p.kind]), [['"a"', 'keyword'], ['"b"', 'string'], ['"id"', 'keyword']])
  assert.equal(pieces.map(p => p.text).join(''), '{\n  "a": "b",\n  "id": …\n}')
})

test('the page says nothing by hand that the data says', () => {
  assert.doesNotMatch(readFileSync(new URL('../app/pages/features/mcp-api.vue', import.meta.url), 'utf8'), /\b55\b/)
})
