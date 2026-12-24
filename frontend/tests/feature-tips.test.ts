// Run: npm run test:feature-tips (node --test). The line «22 tips for Email
// testing» under «Goes well with» (#12096).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { countTips, FEATURE_TIPS, tipsLinkFor } from '../app/data/feature-tips.ts'
import { featureKey, parseTip, TIP_FEATURES } from '../server/lib/tips.ts'

const dir = new URL('../content/tips/', import.meta.url)
const tips = readdirSync(dir).filter(f => f.endsWith('.md'))
  .map(f => parseTip(f.slice(0, -3), readFileSync(new URL(f, dir), 'utf8')))

test('the number is the length of the list the link opens', () => {
  const link = tipsLinkFor('/features/email-testing', countTips(tips))
  const mail = tips.filter(t => t.feature === 'Mail').length
  assert.deepEqual(link, { to: '/tips?feature=mail', text: `${mail} tips for Email testing` })
})

test('two pages with one filter name the filter, not the page', () => {
  const counts = { HTTP: 11 }
  assert.equal(tipsLinkFor('/features/http-dumps', counts)?.text, '11 tips for HTTP')
  assert.equal(tipsLinkFor('/features/http-proxy', counts)?.text, '11 tips for HTTP')
})

test('one tip is a tip', () => {
  assert.equal(tipsLinkFor('/features/sms', { SMS: 1 })?.text, '1 tip for SMS testing')
})

test('no tips, no line', () => {
  assert.equal(tipsLinkFor('/features/sms', {}), null)
  assert.equal(tipsLinkFor('/features/webhooks', { Mail: 22 }), null)
  assert.equal(tipsLinkFor('/tips', { Mail: 22 }), null)
})

test('every filter of /tips is reached from a page, by the key the filter reads', () => {
  assert.deepEqual([...new Set(Object.values(FEATURE_TIPS))].sort(), [...TIP_FEATURES].sort())
  for (const f of TIP_FEATURES) {
    const page = tips.find(t => t.feature === f)
    assert.ok(page, `no tip for ${f}`)
  }
  assert.equal(tipsLinkFor('/features/mock-server', { 'Mock server': 5 })?.to, `/tips?feature=${featureKey('Mock server')}`)
})

test('a tip on OpenTelemetry names the OpenTelemetry page', () => {
  const pages = tips.filter(t => t.feature === 'OpenTelemetry').map(t => t.featurePage)
  assert.deepEqual([...new Set(pages)], ['/features/opentelemetry'])
})
