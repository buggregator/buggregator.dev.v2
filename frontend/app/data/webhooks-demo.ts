import bodies from './mocks/webhook-bodies.json' with { type: 'json' }
import type { Answer } from '../shared/lib/webhooks/delivery.ts'
import type { FeatureIconName } from './feature-icons'

// Data of /features/webhooks (#12160, #12188). The facts were run against
// 2.23.0; a text with `code` in backticks is drawn by <CodeWords>.

export type WebhookEventType = 'sentry' | 'smtp' | 'sms'

export type WebhookEvent = {
  type: WebhookEventType
  label: string
  icon: FeatureIconName
  color: string
  title: string
  text: string
  facts: Record<string, string>
  // The value the payload picker starts with.
  startPath: string
}

export const EVENTS: WebhookEvent[] = [
  {
    type: 'sentry',
    label: 'Error',
    icon: 'sentry',
    color: '#fda4af',
    title: 'PaymentTimeout',
    text: 'No answer from payments after 5.00 s',
    facts: { order: 'NW-20418', from: 'checkout', project: 'shop' },
    startPath: 'payload.exception.values[0].value',
  },
  {
    type: 'smtp',
    label: 'Mail',
    icon: 'smtp',
    color: '#fcd34d',
    title: 'Your payment did not go through',
    text: 'Mail to anna@example.com, caught, not delivered',
    facts: { order: 'NW-20418', from: 'worker', project: 'shop' },
    startPath: 'payload.subject',
  },
  {
    type: 'sms',
    label: 'SMS',
    icon: 'sms',
    color: '#d8b4fe',
    title: '482913 is your Northwind code',
    text: 'SMS to +1 555 000 2222, not sent',
    facts: { from: 'storefront', project: 'shop' },
    startPath: 'payload.message',
  },
]

export const EVENT_CHOICES = EVENTS.map(e => ({ value: e.type, label: e.label }))
export const eventOf = (type: WebhookEventType) => EVENTS.find(e => e.type === type)!

export type WebhookRoute = { id: 'n8n' | 'links' | 'archive', event: string, url: string, headers?: Record<string, string> }

/** The three webhooks of the board, as in buggregator.yaml. */
export const ROUTES: WebhookRoute[] = [
  { id: 'n8n', event: 'sentry', url: 'http://n8n:5678/webhook/buggregator', headers: { 'X-Webhook-Secret': 'change-me' } },
  { id: 'links', event: 'smtp', url: 'http://ci.northwind.example/links' },
  { id: 'archive', event: '*', url: 'http://archive.northwind.example/' },
]

export type ReceiverState = 'running' | 'restarting' | 'off' | 'stuck'

export const N8N_STATES: Array<{ value: ReceiverState, label: string }> = [
  { value: 'running', label: 'Running' },
  { value: 'restarting', label: 'Restarting' },
  { value: 'off', label: 'Off' },
  { value: 'stuck', label: 'Stuck' },
]

// n8n is back 12 s after the error came in.
const RESTART_SECONDS = 12

export const RECEIVER_STATES: Record<ReceiverState, {
  answerAt: (second: number) => Answer
  // Marks of the time line, in seconds.
  ticks: number[]
  // Beside the name of n8n once it is over.
  name: string
  reachesChat: boolean
  title: string
  text: string
  // Said of an empty log.
  emptyLog?: string
}> = {
  running: {
    answerAt: () => 200,
    ticks: [0, 5, 10, 15],
    name: '200',
    reachesChat: true,
    title: 'Delivered at once',
    text: 'n8n checks the secret and posts one line to the chat. Max has seen it before Anna writes to support.',
  },
  restarting: {
    answerAt: second => (second < RESTART_SECONDS ? 'refused' : 200),
    ticks: [0, 5, 10, 15],
    name: '200 on try 3',
    reachesChat: true,
    title: 'The third try got through, 15 s later',
    text: 'n8n was restarting. Buggregator tries three times in all: at once, after 5 s, and 10 s after that. An outage longer than that costs you the event.',
  },
  off: {
    answerAt: () => 404,
    ticks: [0, 5, 10, 15],
    name: '404',
    reachesChat: false,
    title: 'Lost, and nobody is told',
    text: 'Somebody switched the workflow off, so n8n answers `404`. Buggregator tries again and writes to its log only after a `5xx` or no answer at all. Every other answer counts as delivered.',
    emptyLog: 'Nothing. That is the trap: an empty log and an empty chat.',
  },
  stuck: {
    answerAt: () => 'silent',
    ticks: [0, 15, 25, 35, 45],
    name: 'no answer',
    reachesChat: false,
    title: 'Given up after 45 s',
    text: 'n8n takes the call and never answers. Each try waits 10 s. After the third one the event is not sent again. Answer first and do the work later.',
  },
}

export const DELIVERED_LOG = 'Nothing. A delivered call leaves no line.'
export const PLAYING_TEXT = 'The clock runs about 6 times as fast as in real life.'
export const NOT_FOR_CHAT_TEXT = 'You choose by event type. `"*"` takes them all. One type can go to several addresses, each with its own secret.'

export const FLOODS = [
  { events: 20, label: '20 errors', note: 'a bad minute' },
  { events: 600, label: '600 errors', note: 'a bad deploy' },
  { events: 1500, label: '1,500 errors', note: 'a loop that throws' },
]

export const QUEUE_NOTE = 'We sent 1,500 errors to 2.23.0 in a minute, with one address answering `500`. The other one got every single event. The dead one lost 431, a little fewer than drawn here, because some gave up and left the queue meanwhile.'

/** The bodies 2.23.0 sent; only `project` was set to `shop`. */
export const SENT_BODIES: Record<WebhookEventType, { project: string }> = bodies

export type CertificateVerdict = { isDelivered: boolean, isRisky?: boolean, title: string, text: string, log?: string }
export type Certificate = { id: string, address: string, issuer: string, isSelfSigned: boolean, checked: CertificateVerdict, unchecked: CertificateVerdict }

export const CERTIFICATES: Certificate[] = [
  {
    id: 'public',
    address: 'https://hooks.northwind.example',
    issuer: 'Signed by a public authority',
    isSelfSigned: false,
    checked: { isDelivered: true, title: 'Delivered, and it is really them', text: 'The certificate is signed by an authority your system trusts, and the name fits.' },
    unchecked: { isDelivered: true, isRisky: true, title: 'Delivered to whoever answers', text: 'Nobody looks at the certificate, so someone in between could read the event and the secret.' },
  },
  {
    id: 'own',
    address: 'https://build-box.local',
    issuer: 'Signed by itself',
    isSelfSigned: true,
    checked: {
      isDelivered: false,
      title: 'Not delivered',
      text: 'A self-signed certificate has nobody to vouch for it. Three tries, then the event is given up.',
      log: 'webhook delivery failed err="send request: tls: failed to verify certificate: x509: certificate signed by unknown authority"',
    },
    unchecked: { isDelivered: true, title: 'Delivered, unchecked', text: 'Fine for a machine on your own network. Only this webhook skips the check.' },
  },
]
