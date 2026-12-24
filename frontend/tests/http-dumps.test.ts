// Run: npm run test:http-dumps (node --test). Signature, handler and body
// texts of /features/http-dumps (#12157).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHmac } from 'node:crypto'
import { EXPORT_FILES, REENCODED, REPLAY_CHOICES, RETURN_BYTES, RETURN_PARTS, WEBHOOK } from '../app/data/http-dumps-demo.ts'
import { bodyPieces, byteLength, changedPart, sizeText, visiblePart, wholeOrderColumns, withoutMarks } from '../app/shared/lib/http-dumps/body-text.ts'
import { answerReplay, signatureFits, signBody, type Handler, type Replay } from '../app/shared/lib/http-dumps/webhook.ts'

const { subtle } = globalThis.crypto
const bodyOf = (kind: string) => REPLAY_CHOICES.find(c => c.kind === kind)!.body

test('the signature is HMAC-SHA-256: RFC 4231, test case 2', async () => {
  assert.equal(
    await signBody('what do ya want for nothing?', 'Jefe', subtle),
    'sha256=5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843',
  )
})

test('the captured webhook carries its own signature', async () => {
  const known = `sha256=${createHmac('sha256', WEBHOOK.secret).update(WEBHOOK.body).digest('hex')}`
  assert.equal(WEBHOOK.signature, known)
  assert.equal(await signBody(WEBHOOK.body, WEBHOOK.secret, subtle), known)
})

test('one byte more and the signature does not fit, with and without crypto.subtle', async () => {
  // `undefined` would take the default: a page over plain http has no `subtle`.
  const plainHttp = null as unknown as undefined
  for (const crypto of [subtle, plainHttp]) {
    assert.equal(await signatureFits(WEBHOOK.body, WEBHOOK, crypto), true)
    assert.equal(await signatureFits(bodyOf('space'), WEBHOOK, crypto), false)
    assert.equal(await signatureFits(bodyOf('amount'), WEBHOOK, crypto), false)
    assert.equal(await signatureFits('', WEBHOOK, crypto), false)
  }
})

const replay = (change: Partial<Replay> = {}): Replay => ({ kind: 'same', hasSignature: true, fits: true, ...change })
const fixed = (change: Partial<Handler> = {}): Handler => ({ isFixed: true, hasHandled: false, isFirstSend: false, ...change })

test('the fixed handler answers as the real one did', () => {
  const answer = (r: Replay, h = fixed()) => { const { status, body } = answerReplay(r, h); return [status, body] }
  assert.deepEqual(answer(replay()), [200, '{"status":"order NW-20418 is paid"}'])
  assert.deepEqual(answer(replay(), fixed({ hasHandled: true })), [200, '{"status":"already handled"}'])
  assert.deepEqual(answer(replay({ fits: false }), fixed({ hasHandled: true })), [401, '{"error":"signature does not match"}'])
  assert.deepEqual(answer(replay({ kind: 'nosig', hasSignature: false })), [401, '{"error":"no signature"}'])
  // No header: the body does not matter.
  assert.deepEqual(answer(replay({ kind: 'own', hasSignature: false, fits: false })), [401, '{"error":"no signature"}'])
})

test('the handler with the bug crashes on everything and never says «same bytes» of changed ones', () => {
  const broken = fixed({ isFixed: false })
  for (const kind of ['same', 'amount', 'space', 'nosig', 'own'] as const) {
    const { status, comment } = answerReplay(replay({ kind }), broken)
    assert.equal(status, 500)
    assert.equal(comment.includes('same bytes'), kind === 'same', kind)
  }
  assert.match(answerReplay(replay(), { ...broken, isFirstSend: true }).comment, /came once/)
})

test('each refusal says what was changed', () => {
  const comment = (kind: Replay['kind']) => answerReplay(replay({ kind, fits: false }), fixed()).comment
  assert.match(comment('space'), /One space more/)
  assert.match(comment('amount'), /amount/)
  assert.match(comment('own'), /You changed the body/)
})

test('the size counts bytes, not characters', () => {
  assert.equal(byteLength('·'), 2)
  assert.equal(sizeText(WEBHOOK.body, WEBHOOK.body), '166 bytes, as captured')
  assert.equal(sizeText(bodyOf('space'), WEBHOOK.body), '167 bytes, +1')
  assert.equal(sizeText('', WEBHOOK.body), '0 bytes, −166')
})

test('the change is one part, a number is whole', () => {
  assert.equal(changedPart(WEBHOOK.body, WEBHOOK.body), null)
  assert.deepEqual(changedPart(WEBHOOK.body, bodyOf('amount')), { removed: '84.50', added: '8450.00' })
  assert.deepEqual(changedPart(WEBHOOK.body, bodyOf('space')), { removed: '', added: ' ' })
  assert.deepEqual(changedPart('{"a":84.50}', '{"a":84.5}'), { removed: '84.50', added: '84.5' })
  assert.deepEqual(changedPart('aa', 'aaa'), { removed: '', added: 'a' })
  assert.deepEqual(changedPart('abc', 'abcd'), { removed: '', added: 'd' })
  assert.deepEqual(changedPart('abc', ''), { removed: 'abc', added: '' })
  assert.deepEqual(changedPart('', 'abc'), { removed: '', added: 'abc' })
  assert.deepEqual([' ', '  ', '\n', '\n\n', '\t', ' \n'].map(visiblePart), ['a space', '2 spaces', 'a line break', '2 line breaks', 'a tab', 'white space'])
  assert.equal(visiblePart('x'.repeat(45)).length, 45)
  assert.equal(visiblePart('x'.repeat(46)), `${'x'.repeat(45)}…`)
})

test('a line of the body field never cuts the order number', () => {
  assert.equal(wholeOrderColumns('0123NW-20418', 12), 12)
  // No line of 6 to 11 characters keeps it whole: the widest one then.
  assert.equal(wholeOrderColumns('0123NW-20418', 11), 11)
  // 48 characters, the number, …: columns 49 to 55 would cut it.
  const body = `${'x'.repeat(48)}NW-20418${'x'.repeat(60)}`
  assert.equal(wholeOrderColumns(body, 56), 56)
  assert.equal(wholeOrderColumns(body, 55), 48)
  assert.equal(wholeOrderColumns(`${'x'.repeat(48)}\nNW-20418`, 50), 50)
  assert.equal(wholeOrderColumns('', 40), 40)
  for (const { body: text } of REPLAY_CHOICES) {
    for (let max = 24; max <= 110; max++) {
      const columns = wholeOrderColumns(text, max)
      assert.ok(columns <= max && columns > max / 2, `${max}`)
      for (const { index } of text.matchAll(/NW-\d+/g)) {
        assert.equal(Math.floor(index / columns), Math.floor((index + 7) / columns), `${max} → ${columns}`)
      }
    }
  }
})

test('marks and order numbers are pieces of their own', () => {
  assert.deepEqual(bodyPieces('a⟦84.50⟧b NW-20418.'), [
    { text: 'a' }, { text: '84.50', kind: 'mark' }, { text: 'b ' }, { text: 'NW-20418', kind: 'order' }, { text: '.' },
  ])
})

test('every language got the same body and gave other bytes', () => {
  assert.equal(REENCODED.length, 4)
  for (const { id, before, after, signature } of REENCODED) {
    const sent = withoutMarks(after)
    assert.equal(withoutMarks(before), WEBHOOK.body, id)
    assert.notEqual(sent, WEBHOOK.body, id)
    assert.deepEqual(JSON.parse(sent), JSON.parse(WEBHOOK.body), id)
    assert.equal(signature, `sha256=${createHmac('sha256', WEBHOOK.secret).update(sent).digest('hex')}`, id)
  }
  assert.equal(withoutMarks(REENCODED.find(l => l.id === 'node')!.after), JSON.stringify(JSON.parse(WEBHOOK.body)))
})

test('the exported files hold the webhook byte for byte, with its signature', () => {
  const text = Object.fromEntries(EXPORT_FILES.map(f => [f.id, f.text]))
  assert.ok(text.curl!.includes(`--data-raw '${WEBHOOK.body}'`))
  assert.ok(text.http!.includes(`\n\n${WEBHOOK.body}\n`))
  assert.equal(JSON.parse(text.har!).log.entries[0].request.postData.text, WEBHOOK.body)
  for (const file of EXPORT_FILES) assert.ok(file.text.includes(WEBHOOK.signature), file.id)
})

test('every shown part of the form has its bytes, and the other way round', () => {
  const shown = RETURN_PARTS.flatMap(g => g.parts.map(p => p.id)).sort()
  assert.deepEqual(RETURN_BYTES.flatMap(b => b.part ?? []).sort(), shown)
  for (const { id, value } of RETURN_PARTS.flatMap(g => g.parts).filter(p => !p.image)) {
    assert.ok(RETURN_BYTES.find(b => b.part === id)!.text.includes(value), id)
  }
})
