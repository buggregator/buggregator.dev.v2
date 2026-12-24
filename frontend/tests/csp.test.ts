// Run: npm run test:csp (node --test). The policy and the story of
// /features/csp-reports (#12145). What a policy blocks is judged by the
// visitor's browser, not here.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { allowSource, escapeAttribute, isEmptyPolicy, policyForFrame, resourceOf, samePolicy, sourceOf } from '../app/shared/lib/csp/policy.ts'
import { checkoutFrame } from '../app/shared/lib/csp/checkout-frame.ts'
import {
  blockedNote, CART_HASH, CART_SCRIPT, CHECKOUT, checkoutLabel, CSP_STAIR, CSP_STEPS, FIRST_VERDICT, onlyStrangerLeft,
  paymentGone, reportLine, stepOf, storyOf, type CheckoutPart, type CspVerdict,
} from '../app/data/csp-demo.ts'

const verdict = (blocked: CheckoutPart[], mode: CspVerdict['mode'] = 'enforce', policy = 'img-src x'): CspVerdict => ({ policy, mode, blocked })

test('policies are the same whatever their breaks and spaces', () => {
  assert.ok(samePolicy('default-src \'self\';\n  img-src  a;', 'default-src \'self\'; img-src a'))
  assert.ok(!samePolicy('default-src \'self\'', 'default-src a'))
  assert.deepEqual([' ; \n;', '', 'x'].map(isEmptyPolicy), [true, true, false])
})

test('allow: a new directive takes over default-src, so nothing else gets blocked', () => {
  assert.equal(allowSource('default-src \'self\';', 'script-src', 'https://a.example'), 'default-src \'self\';\nscript-src \'self\' https://a.example;')
  assert.equal(allowSource('default-src \'self\' https://b.example', 'img-src', 'https://a.example'), 'default-src \'self\' https://b.example;\nimg-src \'self\' https://b.example https://a.example;')
  assert.equal(allowSource('default-src \'self\'', 'frame-src', 'https://a.example'), 'default-src \'self\';\nframe-src https://a.example;')
  assert.equal(allowSource('default-src \'none\'', 'img-src', 'https://a.example'), 'default-src \'none\';\nimg-src https://a.example;')
  assert.equal(allowSource('', 'img-src', 'https://a.example'), 'img-src https://a.example;')
})

test('allow: an existing directive gets one more source, the -elem one first', () => {
  assert.equal(allowSource('IMG-SRC a; script-src b', 'img-src', 'c'), 'IMG-SRC a c;\nscript-src b;')
  assert.equal(allowSource('script-src a; script-src-elem b', 'script-src', 'c'), 'script-src a;\nscript-src-elem b c;')
  assert.equal(allowSource('frame-src \'none\'', 'frame-src', 'c'), 'frame-src c;')
})

test('allowing everything of the shop gives the policy of step 3', () => {
  const mine: CheckoutPart[] = ['pay', 'frame', 'css', 'img', 'inline', 'api']
  const order = (p: string) => p.split(';').map(x => x.trim()).filter(Boolean).sort()
  const allowed = mine.reduce((p, id) => allowSource(p, CHECKOUT[id].directive, sourceOf(CHECKOUT[id], CART_HASH)), CSP_STEPS[0]!.policy)
  assert.deepEqual(order(allowed), order(CSP_STEPS[2]!.policy))
})

test('the frame: self is the shop, nothing is reported anywhere', () => {
  assert.equal(
    policyForFrame('default-src \'SELF\'; Report-URI http://a.example; report-to b;\nframe-ancestors c; sandbox', 'https://s.example'),
    'default-src https://s.example',
  )
})

test('typed text cannot leave the attribute of the frame', () => {
  const typed = '"><script>alert(1)</script><img src=x onerror="alert(1)">&quot;'
  assert.equal(escapeAttribute('a"&b'), 'a&quot;&amp;b')
  const html = checkoutFrame(typed)
  const content = html.match(/content="([^"]*)"/)![1]!
  assert.ok(content.startsWith('&quot;>'))
  assert.equal(html.replace(content, ''), checkoutFrame(''))
})

test('the hash allows exactly the inline script of the frame', () => {
  assert.equal(CART_HASH, `'sha256-${createHash('sha256').update(CART_SCRIPT).digest('base64')}'`)
  assert.ok(checkoutFrame('').includes(`<script>${CART_SCRIPT}</script>`))
})

test('the frame says «end» only after the payment frame, whose report comes last', () => {
  assert.match(checkoutFrame(''), /document\.addEventListener\('load', e => e\.target\.tagName === 'IFRAME'[^]*Promise\.all\(\[isParsed, isFrameDone\]\)/)
})

test('a violation finds its part, also by the origin only or an older directive', () => {
  const part = (d: string, b: string) => resourceOf(CHECKOUT, d, b)
  assert.equal(part('script-src-elem', 'https://js.payments.example/v3'), 'pay')
  assert.equal(part('script-src', 'https://stat-cnt.example'), 'spy')
  assert.equal(part('script-src-elem', 'inline'), 'inline')
  assert.equal(part('style-src-elem', 'inline'), null)
  assert.deepEqual([part('style-src-elem', 'https://shop.northwind.example'), part('script-src-elem', 'https://shop.northwind.example')], ['own', 'ownjs'])
  for (const other of ['', 'data', 'https://', 'https://other.example/x.js']) assert.equal(part('script-src-elem', other), null, other)
})

test('the first screen is step 1 with seven things blocked', () => {
  assert.equal(stepOf(FIRST_VERDICT), 'strict')
  assert.equal(blockedNote(FIRST_VERDICT), '7 things blocked')
  assert.match(storyOf(FIRST_VERDICT), /^The payment form is gone/)
  assert.deepEqual(CSP_STEPS.map(s => stepOf({ ...s, blocked: [] })), CSP_STEPS.map(s => s.id))
  assert.equal(stepOf(verdict([])), null)
})

test('the story follows the verdict', () => {
  assert.match(storyOf(verdict([], 'enforce', ' ;')), /^There is no policy/)
  assert.match(storyOf(verdict(['pay'])), /^You allowed a script nobody knows\. And the payment form is still gone/)
  assert.match(storyOf(verdict(['pay'], 'report')), /It can read the card number/)
  assert.match(storyOf(verdict(['img'])), /It can read the card number/)
  assert.match(storyOf(verdict(['spy'], 'report')), /^One report is left/)
  assert.match(storyOf(verdict(['spy'])), /^The shop works/)
  assert.equal(onlyStrangerLeft(verdict(['spy', 'img'])), false)
  assert.match(storyOf(verdict(['img', 'spy'], 'report')), /the 2 things/)
  assert.match(storyOf(verdict(['img', 'spy'])), /1 more thing is missing/)
  assert.match(storyOf(verdict(['img', 'api', 'spy'])), /2 more things are missing/)
  assert.match(storyOf(verdict(['frame', 'spy'])), /^The payment form is gone/)
})

test('report only blocks nothing, and the page says so', () => {
  assert.equal(paymentGone(verdict(['pay', 'spy'], 'report')), false)
  assert.equal(blockedNote(verdict(['pay'], 'report')), 'Nothing is blocked')
  assert.equal(blockedNote(verdict(['pay'])), '1 thing blocked')
  assert.equal(blockedNote(verdict([])), 'Nothing is blocked')
  assert.equal(checkoutLabel(FIRST_VERDICT), 'The checkout page. The payment form is missing.')
  assert.equal(checkoutLabel(verdict(['spy'])), 'The checkout page. The payment form works.')
  assert.equal(checkoutLabel(verdict(['spy'], 'report')), 'The checkout page. The payment form works. A foreign script copies the card number.')
})

test('a report line reads as in the app', () => {
  assert.deepEqual(reportLine('pay'), { directive: 'script-src-elem', blocked: 'js.payments.example/v3', at: 'checkout' })
  assert.equal(reportLine('css').directive, 'style-src-elem')
  assert.deepEqual(reportLine('img'), { directive: 'img-src', blocked: 'img.northwind-cdn.example/mug.jpg', at: 'checkout:14' })
})

test('the stair goes 7, 5, 3, 1, 1 and ends with the stranger', () => {
  assert.deepEqual(CSP_STAIR.map(s => s.left.length), [7, 5, 3, 1, 1])
  assert.deepEqual([...CSP_STAIR[0]!.left].sort(), [...FIRST_VERDICT.blocked].sort())
  CSP_STAIR.slice(1).forEach((s, i) => assert.ok(s.left.every(p => CSP_STAIR[i]!.left.includes(p))))
  assert.ok(onlyStrangerLeft(verdict(CSP_STAIR.at(-1)!.left)))
})

test('report-to is offered over https only, as the docs say (config/csp.md)', () => {
  const folder = new URL('../app/components/features/csp-reports/', import.meta.url)
  const files = [new URL('../app/pages/features/csp-reports.vue', import.meta.url), ...readdirSync(folder).filter(f => f.endsWith('.vue')).map(f => new URL(f, folder))]
  const texts = files.map(f => readFileSync(f, 'utf8')).join('\n')
  assert.match(texts, /Have https on both sides\? Then use <code>report-to/)
  assert.doesNotMatch(texts, /You can set both|https or localhost/)
})
