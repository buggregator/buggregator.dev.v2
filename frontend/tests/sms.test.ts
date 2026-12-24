// Run: npm run test:sms (node --test). What /features/sms says about a text (#12095).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { countParts, plainVersion } from '../app/shared/lib/sms/sms-parts.ts'
import { smsFacts } from '../app/shared/lib/sms/sms-facts.ts'
import { bubblePieces, factRows, noteVerdict, smsParts, type FactRow } from '../app/shared/lib/sms/sms-words.ts'
import { CODE_FIRST, CODE_LAST, FIRST_SAMPLE_CUTS, SMS_PROVIDERS, SMS_SAMPLES, SMS_SENDER } from '../app/data/sms-demo.ts'

const sample = (id: string) => SMS_SAMPLES.find(s => s.id === id)!.text
const row = (text: string, key: FactRow['key'], cuts = {}) => factRows(smsFacts(text), cuts, SMS_SENDER).find(r => r.key === key)!
const said = (r: FactRow) => r.text.map(t => (typeof t === 'string' ? t : `«${t.code}»`)).join('')

test('parts: 160 basic characters or 70 with one outside; longer texts go by 153 and 67', () => {
  const cases: Array<[string, number]> = [
    ['', 0], ['a'.repeat(160), 1], ['a'.repeat(161), 2], ['a'.repeat(306), 2], ['a'.repeat(307), 3],
    ['я'.repeat(70), 1], ['я'.repeat(71), 2], ['€'.repeat(80), 1], ['€'.repeat(81), 2], ['🎉'.repeat(36), 2],
  ]
  for (const [text, parts] of cases) assert.equal(countParts(text).parts, parts, `${text.slice(0, 3)}… ${text.length}`)
})

test('the curly quote sample is 3 parts, 1 with a plain quote', () => {
  const count = countParts(sample('quote'))
  assert.equal(count.parts, 3)
  assert.deepEqual(count.foreign, ['’'])
  assert.deepEqual(plainVersion(sample('quote'), count), { replacements: ['\''], parts: 1 })
})

test('a code needs its word; digits in a link or an order number are no code', () => {
  assert.deepEqual(smsFacts(CODE_LAST).code, { value: '482913', at: CODE_LAST.indexOf('482913') })
  assert.equal(smsFacts('Order 44170 is ready. Your code is 9921.').code?.value, '9921')
  assert.equal(smsFacts('Ваш код 730518').code?.value, '730518')
  // Several words and several numbers: the closest pair wins, the first of equals.
  assert.equal(smsFacts('Code for order 44170 is here, PIN 9921, order 44172').code?.value, '9921')
  assert.equal(smsFacts('1111 code 2222').code?.value, '1111')
  for (const text of ['Your order 44170 is on its way', 'Get a code: https://shop.example/123456', '']) {
    assert.equal(smsFacts(text).code, null, text)
  }
})

test('links lose the full stop after them; variables are found once', () => {
  assert.deepEqual(smsFacts('See http://a.example/t. Or (https://b.example/c)').links, ['http://a.example/t', 'https://b.example/c'])
  assert.deepEqual(smsFacts('Hi {{ name }}, ${total} for {{ name }}').unfilled, ['{{ name }}', '${total}'])
})

test('under a short notification: how much fits, then the code or the link', () => {
  const verdict = (text: string, cut?: number) => noteVerdict(text, smsFacts(text), 'ios', 'short', { ios: cut })
  assert.deepEqual(verdict(CODE_LAST, 56), { text: 'About 56 of 156 characters fit.', mark: { tone: 'warn', text: 'The code is cut off' } })
  assert.deepEqual(verdict(CODE_FIRST, 60).mark, { tone: 'ok', text: 'The code is visible' })
  assert.deepEqual(verdict(sample('template'), 49).mark, { tone: 'warn', text: 'The link is cut off' })
  assert.deepEqual(verdict('Hi', 2), { text: 'The whole text fits.' })
  assert.deepEqual(verdict('Hi'), { text: '' })
  assert.deepEqual(verdict(''), { text: 'Nothing to show.' })
})

test('the code is visible only when its last digit is', () => {
  const facts = smsFacts('482913 code')
  assert.equal(noteVerdict('482913 code', facts, 'ios', 'short', { ios: 6 }).mark?.tone, 'ok')
  assert.equal(noteVerdict('482913 code', facts, 'ios', 'short', { ios: 5 }).mark?.tone, 'warn')
})

test('a locked iPhone hides any text, Android only one with a code', () => {
  const locked = (text: string, os: 'ios' | 'android') => noteVerdict(text, smsFacts(text), os, 'locked', {}).text
  assert.equal(locked('Hi', 'ios'), 'A locked phone hides the text.')
  assert.equal(locked('Hi', 'android'), 'The text is shown.')
  assert.equal(locked(CODE_LAST, 'android'), 'A locked phone hides the text.')
  assert.equal(noteVerdict('Hi', smsFacts('Hi'), 'ios', 'full', {}).text, 'Opened: the whole text.')
})

test('facts of the first sample', () => {
  assert.equal(said(row(CODE_LAST, 'length')), '156 characters. 160 fit in one part, 4 left.')
  assert.equal(row(CODE_LAST, 'encoding').value, 'GSM-7')
  assert.equal(said(row(CODE_LAST, 'code', FIRST_SAMPLE_CUTS)), 'Cut off in the notification on iPhone and Android.')
  assert.equal(said(row(CODE_LAST, 'code')), '')
  assert.equal(said(row(CODE_LAST, 'link')), 'Opens over https.')
  assert.equal(said(row(CODE_LAST, 'sender')), 'A name, 9 of 11 characters. Nobody can reply to it.')
})

test('facts: cut on one phone, http, several parts, foreign characters, empty', () => {
  assert.equal(said(row(CODE_LAST, 'code', { ios: 156, android: 37 })), 'Cut off in the notification on Android.')
  assert.equal(row(CODE_FIRST, 'code', { ios: 60, android: 41 }).tone, 'ok')
  assert.equal(row(sample('template'), 'link').tone, 'warn')
  assert.deepEqual([row(sample('quote'), 'length').value, row(sample('quote'), 'length').tone], ['3 parts', 'warn'])
  assert.equal(said(row(sample('quote'), 'encoding')), 'Because of «’». With plain ones: 1 part.')
  assert.equal(said(row('a\u00a0b', 'encoding')), 'Because of no-break space.')
  assert.deepEqual([row(sample('quote'), 'encoding').tone, row('Привет', 'encoding').tone], ['warn', undefined])
  // The last digit is behind the cut on Android only.
  assert.equal(said(row('code 9921', 'code', { ios: 9, android: 8 })), 'Cut off in the notification on Android.')
  assert.equal(said(row('Привет', 'encoding')), 'Because of «П», «р», «и» and 3 more.')
  assert.equal(said(row('Price 5€', 'length')), '8 characters, sent as 9. 160 fit in one part, 151 left.')
  assert.deepEqual(['length', 'encoding', 'code', 'link'].map(k => row('', k as FactRow['key']).value), ['Empty', 'None', 'No code', 'No link'])
})

test('the bubble marks the code and the links, and loses nothing', () => {
  const text = 'Code 4829 at https://a.example/4829 now'
  const pieces = bubblePieces(text, smsFacts(text))
  assert.equal(pieces.map(p => p.text).join(''), text)
  assert.deepEqual(pieces.filter(p => p.mark), [{ text: '4829', mark: 'code' }, { text: 'https://a.example/4829', mark: 'link' }])
  assert.deepEqual(bubblePieces('', smsFacts('')), [])
})

test('the paid parts keep the text and mark the character', () => {
  const text = sample('quote')
  const parts = smsParts(text, smsFacts(text), [text.indexOf('’')])
  assert.deepEqual(parts.map(p => [p.units, p.perPart]), [[67, 67], [67, 67], [13, 67]])
  assert.equal(parts.flatMap(p => p.pieces.map(x => x.text)).join(''), text)
  assert.deepEqual(parts.flatMap(p => p.pieces.filter(x => x.marked).map(x => x.text)), ['’'])
})

test('a character on the border belongs to one part, a mark is one character', () => {
  const text = `${'a'.repeat(67)}’b${'a'.repeat(66)}`
  const parts = smsParts(text, smsFacts(text), [67])
  assert.deepEqual(parts.map(p => p.pieces.map(x => [x.text.length, x.marked])), [[[67, false]], [[1, true], [66, false]], [[1, false]]])
})

test('42 providers, none twice', () => {
  assert.equal(SMS_PROVIDERS.length, 42)
  assert.equal(new Set(SMS_PROVIDERS.map(p => p.toLowerCase())).size, 42)
})
