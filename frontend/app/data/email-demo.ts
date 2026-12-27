import type { SiteIconName } from './feature-icons.ts'
import { newsletterHtml, type NewsletterParts, type Product } from '../shared/lib/email/mail-html.ts'

// The mails and the SMTP conversations of /features/email-testing (#12113).
// All were sent to server 2.23.0: sizes, counts and insights are what the app
// shows, the conversations are recorded. The shop Northwind is made up.

export type MailFile = { name: string, about: string, icon: SiteIconName }
export type DemoMail = {
  id: string
  subject: string
  time: string
  icon: SiteIconName
  note: string
  // What the app warns about; the note in the list is then a warning too.
  warning?: string
  html: string
  text: string
  size: string
  links: number
  images: number
  files: MailFile[]
}

export type MailSource = {
  mails: Array<{ id: string, html: string, text: string }>
  newsletter: NewsletterParts
}

export const PRODUCTS: readonly Product[] = [
  { key: 'mug', name: 'Stoneware mug', price: '14.00' },
  { key: 'lamp', name: 'Brass table lamp', price: '42.00' },
  { key: 'throw', name: 'Wool throw', price: '68.00' },
  { key: 'bowl', name: 'Fruit bowl', price: '31.00' },
  { key: 'candle', name: 'Beeswax candle', price: '10.00' },
  { key: 'board', name: 'Oak board', price: '26.00' },
]

/** Products in the newsletter of the inbox, and where the slider starts. */
export const NEWSLETTER_PRODUCTS = 48

type MailFacts = Omit<DemoMail, 'html' | 'text'>

const FACTS: MailFacts[] = [
  {
    id: 'order', subject: 'Your order NW-20418 is on its way', time: '12:47', icon: 'truck', note: '2 files',
    size: '53.3 KB', links: 1, images: 4,
    files: [
      { name: 'invoice-20418.pdf', about: '24.5 KB, application/pdf', icon: 'file-pdf' },
      { name: 'order-20418.csv', about: '113 B, text/csv', icon: 'file' },
    ],
  },
  { id: 'pay', subject: 'Your payment did not go through', time: '12:27', icon: 'credit-card', note: 'HTML and text', size: '6.5 KB', links: 1, images: 1, files: [] },
  {
    id: 'reset', subject: 'Your code to set a new password', time: '11:52', icon: 'key', note: '1 link opens over http',
    warning: '1 HTTP link (not HTTPS). Use HTTPS for all links.', size: '6.5 KB', links: 1, images: 1, files: [],
  },
  {
    id: 'slot', subject: 'Delivery on Monday, 09:00 to 11:00', time: '11:05', icon: 'calendar', note: 'Watch, Invite', size: '8.0 KB', links: 1, images: 1,
    files: [{ name: 'delivery.ics', about: 'application/ics', icon: 'calendar' }],
  },
  {
    id: 'look', subject: 'Things for slow evenings', time: '10:00', icon: 'smtp', note: '160.5 KB, Gmail cuts it',
    warning: 'Email exceeds 102 KB. No plain-text alternative. 48 images missing alt text.', size: '160.5 KB', links: 97, images: 49, files: [],
  },
]

/** The inbox of the hero, newest first. */
export function demoMails({ mails, newsletter }: MailSource): DemoMail[] {
  return FACTS.map((facts) => {
    const mail = mails.find(m => m.id === facts.id)
    return mail
      ? { ...facts, html: mail.html, text: mail.text }
      : { ...facts, html: newsletterHtml(newsletter, PRODUCTS, NEWSLETTER_PRODUCTS), text: '' }
  })
}

// The delivery mail (`slot`) on a watch and in a calendar: what its
// text/watch-html and its invite say, on Anna's clock.
export const DELIVERY_WATCH = {
  from: 'Northwind',
  title: 'Parcel on Monday',
  when: '28 Dec, 09:00 to 11:00',
  where: '8 Harbour Street, flat 3',
  link: 'Pick another time',
}

export const DELIVERY_INVITE = {
  title: 'Delivery of order NW-20418',
  month: 'December 2026',
  zone: 'CET',
  // The week of the event, which is on its first day.
  week: [['Mon', 28], ['Tue', 29], ['Wed', 30], ['Thu', 31], ['Fri', 1], ['Sat', 2], ['Sun', 3]],
  from: 9,
  to: 11,
  time: '09:00 – 11:00',
  when: 'Mon, 28 Dec 2026, 09:00 – 11:00 (CET)',
  where: '8 Harbour Street, flat 3',
  organizer: { name: 'Northwind Delivery', email: 'delivery@northwind.example' },
  guests: [{ name: 'Anna', hasAccepted: true }, { name: 'Leo', hasAccepted: false }],
  note: 'The courier calls 30 minutes before. Two boxes, 14 kg.',
} as const

export type TalkLine = {
  // C: the app, S: Buggregator, none: neither, the line went dead.
  from: 'C' | 'S' | ''
  text: string
  mark?: 'refused' | 'slow'
  // How long the answer took.
  took?: string
}

export type SmtpCase = {
  id: string
  title: string
  about: string
  talk: TalkLine[]
  // What the call returns or raises in the app.
  result: string
  meaning: { strong?: string, text: string }
  // The mark the mail gets in Buggregator, and what is kept of it.
  tag?: string
  kept: string
  yaml: string
}

const SENDER = '<orders@northwind.example>'
const ANNA = '<anna@example.com>'
const STUDIO = '<studio@full.example.com>'
const taken = (address: string) => `250 2.0.0 I'll make sure ${address} gets this`

/** The conversation: the answers to the second address and to the mail differ. */
const talk = (end: TalkLine, secondAddress: TalkLine = { from: 'S', text: taken(STUDIO) }): TalkLine[] => [
  { from: 'S', text: '220 localhost ESMTP Service Ready' },
  { from: 'C', text: 'ehlo checkout' },
  { from: 'S', text: '250 Hello checkout' },
  { from: 'C', text: `mail from:${SENDER}` },
  { from: 'S', text: `250 2.0.0 Roger, accepting mail from ${SENDER}` },
  { from: 'C', text: `rcpt to:${ANNA}` },
  { from: 'S', text: taken(ANNA) },
  { from: 'C', text: `rcpt to:${STUDIO}` },
  secondAddress,
  { from: 'C', text: 'data' },
  { from: 'S', text: '354 Go ahead. End your data with <CR><LF>.<CR><LF>' },
  { from: 'C', text: '(the mail)' },
  end,
]
const QUEUED: TalkLine = { from: 'S', text: '250 2.0.0 OK: queued' }

export const SMTP_CASES: SmtpCase[] = [
  {
    id: 'ok',
    title: 'Accept the mail',
    about: 'What Buggregator does without a rule',
    talk: talk(QUEUED),
    result: 'send_message()  # {}, everyone accepted',
    meaning: { text: 'An empty result means the server took the mail for both people.' },
    kept: 'The whole mail',
    yaml: '# no rule',
  },
  {
    id: 'full',
    title: 'One mailbox is full',
    about: '452 for studio@full.example.com',
    talk: talk(QUEUED, { from: 'S', text: '452 4.2.2 Mailbox full', mark: 'refused' }),
    result: `send_message()
# {'studio@full.example.com':
#   (452, b'4.2.2 Mailbox full')}`,
    meaning: { strong: 'No exception.', text: 'One of two people gets no mail, and only the return value says so. Does your code read it?' },
    tag: '1 of 2 rejected · 452 RCPT',
    kept: 'The whole mail for anna@example.com, and the refused address',
    yaml: `smtp_mocks:
  - name: mailbox-full
    stage: rcpt
    match: { to: "*@full.example.com" }
    reply:
      code: 452
      enhanced: "4.2.2"
      message: Mailbox full`,
  },
  {
    id: 'later',
    title: 'Try again later',
    about: '451 after the whole message',
    talk: talk({ from: 'S', text: '451 4.0.0 Try again later', mark: 'refused' }),
    result: `# raises
SMTPDataError: (451,
  b'4.0.0 Try again later')`,
    meaning: { text: '4xx means «not now». Your queue should send it again. 5xx means «never».' },
    tag: 'rejected 451 · DATA',
    kept: 'The whole mail, marked as refused',
    yaml: `smtp_mocks:
  - name: try-again
    stage: data
    reply:
      code: 451
      message: Try again later
    probability: 30   # 30 % of mails`,
  },
  {
    id: 'wait',
    title: 'A slow server',
    about: 'The answer takes 5 seconds',
    talk: talk({ ...QUEUED, mark: 'slow', took: '5.08 s' }),
    result: 'send_message()  # {}, after 5.08 s',
    meaning: { text: 'If the page sends the mail itself, the customer looks at a spinner for 5 seconds.' },
    kept: 'The whole mail',
    yaml: `smtp_mocks:
  - name: slow-server
    stage: data
    action: accept
    delay: 5s   # up to 60 s`,
  },
  {
    id: 'drop',
    title: 'The line drops',
    about: 'No answer after the message',
    talk: talk({ from: '', text: 'the connection is closed', mark: 'refused' }),
    result: `# raises
SMTPServerDisconnected:
  Connection unexpectedly closed`,
    meaning: { text: 'The whole mail was sent, the answer never came. Send it again, and the customer may get it twice.' },
    tag: 'dropped · DATA',
    kept: 'The whole mail, marked as dropped',
    yaml: `smtp_mocks:
  - name: drop-line
    stage: data
    action: disconnect`,
  },
]

/** The pause before line `next` of a conversation, in ms: a slow answer is felt. */
export const talkPause = (talk: TalkLine[], next: number) =>
  talk[next]?.mark === 'slow' ? 1500 : next < 7 ? 45 : 150
