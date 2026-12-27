// Run: npm run test:email (node --test). The mails, the 102 KB cut and the SMTP
// conversations of /features/email-testing (#12137).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { DELIVERY_INVITE, DELIVERY_WATCH, NEWSLETTER_PRODUCTS, PRODUCTS, SMTP_CASES, demoMails, talkPause, type MailSource } from '../app/data/email-demo.ts'
import { clipNewsletter, htmlPieces, newsletterHtml, previewDocument } from '../app/shared/lib/email/mail-html.ts'

const source: MailSource = JSON.parse(readFileSync(new URL('../app/data/mocks/email-feature.json', import.meta.url), 'utf8'))
const mails = demoMails(source)
const clip = (count: number) => clipNewsletter(source.newsletter, PRODUCTS, count)

test('the newsletter is, byte for byte, the mail that was sent to 2.23.0', () => {
  const html = newsletterHtml(source.newsletter, PRODUCTS, NEWSLETTER_PRODUCTS)
  assert.equal(createHash('sha256').update(html).digest('hex'), 'cebcb891774e7fd78a936b267490736e0a260cfd9fae134860ab22c303ce328f')
})

test('five mails; links and images are what their HTML holds', () => {
  assert.deepEqual(mails.map(m => m.id), ['order', 'pay', 'reset', 'slot', 'look'])
  for (const mail of mails) {
    assert.equal(mail.html.match(/<a href=/g)?.length, mail.links, mail.id)
    assert.equal(mail.html.match(/<img /g)?.length, mail.images, mail.id)
    assert.equal(mail.text === '', mail.id === 'look', mail.id)
  }
})

test('a preview has no link to follow, and every picture is on the site', () => {
  for (const mail of mails) {
    const html = previewDocument(mail.html)
    assert.doesNotMatch(html, /<a href=|cid:/, mail.id)
    for (const [, src] of html.matchAll(/<img src="([^"]+)"/g)) assert.ok(existsSync(new URL(`../public${src}`, import.meta.url)), src)
  }
})

test('Gmail cuts at 102 KB: with 40 products only the foot is lost, then products too', () => {
  assert.deepEqual({ ...clip(39), kb: 0 }, { kb: 0, isCut: false, shown: 39, room: 0 })
  assert.deepEqual({ ...clip(40), kb: 0 }, { kb: 0, isCut: true, shown: 40, room: 0 })
  assert.deepEqual({ ...clip(48), kb: Math.round(clip(48).kb) }, { kb: 122, isCut: true, shown: 40, room: 0 })
  assert.equal(clip(6).room, 33)
  assert.ok(clip(39).kb <= 102 && clip(40).kb > 102)
})

test('the source in pieces is the source; tags, attributes and values are marked', () => {
  for (const mail of mails) assert.equal(htmlPieces(mail.html).map(p => p.text).join(''), mail.html, mail.id)
  assert.deepEqual(htmlPieces('<a b="c">d</a>').filter(p => p.kind), [
    { text: 'a', kind: 'tag' }, { text: 'b', kind: 'attribute' }, { text: '"c"', kind: 'value' }, { text: 'a', kind: 'tag' },
  ])
  assert.deepEqual(htmlPieces(''), [])
})

test('every conversation starts the same; only its own answer is marked', () => {
  const start = SMTP_CASES[0]!.talk.slice(0, 8)
  for (const { id, talk, tag } of SMTP_CASES) {
    assert.deepEqual(talk.slice(0, 8), start, id)
    assert.equal(talk.length, 13, id)
    assert.equal(talk.filter(l => l.mark).length, id === 'ok' ? 0 : 1, id)
    assert.equal(Boolean(tag), talk.some(l => l.mark === 'refused'), id)
  }
})

test('a slow answer comes late, the greeting fast', () => {
  const slow = SMTP_CASES.find(c => c.id === 'wait')!.talk
  assert.equal(talkPause(slow, 12), 1500)
  assert.equal(talkPause(slow, 6), 45)
  assert.equal(talkPause(slow, 7), 150)
  assert.equal(talkPause(slow, 13), 150)
})

test('the invite in the calendar is a real week, and says what the mail says', () => {
  const { week, month, from, to, time, when, where, title } = DELIVERY_INVITE
  const show = (day: Date, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', ...options }).format(day)
  // 09:00 in Berlin, in winter.
  const days = week.map((_, i) => new Date(Date.UTC(2026, 11, 28 + i, 8)))
  assert.deepEqual(week, days.map(d => [show(d, { weekday: 'short' }), Number(show(d, { day: 'numeric' }))]))
  assert.equal(month, show(days[0]!, { month: 'long', year: 'numeric' }))
  assert.match(show(days[0]!, { hour: 'numeric', timeZoneName: 'short' }), new RegExp(`^0${from}.* ${DELIVERY_INVITE.zone}$`))
  assert.equal(time, [from, to].map(h => `${String(h).padStart(2, '0')}:00`).join(' – '))
  assert.equal(when, `Mon, 28 Dec 2026, ${time} (CET)`)

  const { text } = mails.find(m => m.id === 'slot')!
  for (const words of [where, DELIVERY_WATCH.where, DELIVERY_WATCH.link, title.split(' ').at(-1)!]) assert.ok(text.includes(words), words)
})
