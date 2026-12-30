// Run: npm run test:plugins (node --test). /features/plugins (#14491): its cards
// are the server's, each part of the plugin is found where the page lights it.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  AGENT_SENTENCE, litLines, ORDER_CARD, ORDER_PARTS, ORDER_REQUEST, PIPELINE_CARD, PLUGIN_GUIDES, PLUGIN_SOURCES, RUNS,
  TOOL_COMMANDS, toolNote, TRACKER_BYTES, TRACKER_CARD,
} from '../app/data/plugins-demo.ts'

const litOf = (lines: ReturnType<typeof litLines>) => lines.filter(l => l.isLit).map(l => l.text.trim())

test('a mark lights one line, or all lines up to its end; an unknown one lights none', () => {
  assert.deepEqual(litOf(litLines('a {\n  b\n},\nc', 'a {', '},')), ['a {', 'b', '},'])
  assert.deepEqual(litOf(litLines('a\nb\na', 'a')), ['a'])
  assert.deepEqual(litOf(litLines('a\nb', 'x')), [])
})

test('every part is lit in the plugin and in the request, and is on the card', () => {
  for (const { value, code, request, card } of ORDER_PARTS) {
    const inCode = litOf(litLines(PLUGIN_SOURCES.orders, ...code))
    assert.ok(inCode.length > 0 && inCode.length < 6, `${value}: ${inCode.length} lines`)
    assert.equal(litOf(litLines(ORDER_REQUEST, request)).length, 1, value)
    if (card && card !== 'title' && card !== 'labels') assert.ok(ORDER_CARD.blocks.some(b => b.type === card), value)
  }
})

test('the cards say what the data says', () => {
  assert.equal(ORDER_CARD.title, 'Order #1042')
  assert.match(PIPELINE_CARD.title, /^Pipeline #31: failed$/)
  assert.equal(RUNS[0]!.card.title, 'shop: 2 of 10 tests failed')
  // The line of the report on the page is in the message on the card.
  const failures = RUNS[0]!.card.blocks.flatMap(b => (b.type === 'code' ? [b.code] : []))
  const message = 'Failed asserting that 490 is identical to 450.'
  assert.ok(RUNS[0]!.report.includes(message) && failures.some(text => text.includes(message)))
  assert.match(AGENT_SENTENCE, /request [0-9a-f-]{36} \(POST \/webhooks\/gitlab\)/)
})

test('the bytes of the device are those of its card', () => {
  const bytes = Buffer.from(TRACKER_BYTES.map(f => f.hex).join('').replaceAll(' ', ''), 'hex')
  assert.equal(bytes.length, 15)
  assert.equal(bytes.readUInt16BE(0), 13)
  assert.equal(TRACKER_CARD.title, `Tracker ${bytes.readUInt32BE(2)}: ${(bytes.readInt32BE(7) / 1e5).toFixed(5)}, ${(bytes.readInt32BE(11) / 1e5).toFixed(5)}`)
})

test('ESLint goes to the path of its own plugin, the others to a name of yours', () => {
  for (const { id, code } of TOOL_COMMANDS) assert.match(code!, id === 'eslint' ? /\/reports\/eslint$/ : /\/reports\/shop$/, id)
  assert.match(toolNote('eslint'), /`eslint`.*exactly `\/reports\/eslint`/)
  assert.match(toolNote('phpunit'), /`reports`.*`shop`/)
})

test('the guides are pages of the docs, none twice', () => {
  assert.equal(new Set(PLUGIN_GUIDES.map(g => g.href)).size, PLUGIN_GUIDES.length)
  for (const { href } of PLUGIN_GUIDES) assert.match(href, /^https:\/\/docs\.buggregator\.dev\/plugins\/[\w-]+\.html$/)
})

test('Redis is not offered: a plugin does not stand in for a database', () => {
  for (const file of ['app/pages/features/plugins.vue', 'app/data/plugins-demo.ts']) {
    assert.doesNotMatch(readFileSync(new URL(`../${file}`, import.meta.url), 'utf8'), /redis/i, file)
  }
})
