import type { UiIconName, FeatureIconName } from '~/data/feature-icons'
import { repeatCount, serviceColors, serviceLane, type ServiceLane, type SpanLog, type SpanRow, type TraceSource, type TraceSpan } from './trace.ts'

// The story of the page: the failed payment of order NW-20418. checkout gives
// up after 5 s, the provider takes the money at 6.25 s. The times are the
// trace's own (tests/traces.test.ts holds them together).
export const CHECKOUT = 'POST /api/checkout'
const PROVIDER_CALL = 'POST provider /v1/captures'

export type SpanNote = { icon: UiIconName | FeatureIconName, text: string }

const lasted = (span: SpanRow) => `It lasted ${span.durationMs} ms and worked for ${span.selfMs} ms.`

const STORY_NOTES: Record<string, (span: SpanRow, logCount: number) => SpanNote> = {
  [PROVIDER_CALL]: () => ({ icon: 'clock', text: 'Almost all of the trace is this one call, and it succeeded: 200, after checkout had stopped waiting.' }),
  'checkout.place_order': (_, logCount) => ({ icon: 'alert', text: `PaymentTimeout: No answer from payments after 5.00 s. ${logCount} logs in this span.` }),
  'POST payments /charges': () => ({ icon: 'alert', text: 'Gave up after 5000 ms: context deadline exceeded.' }),
  [CHECKOUT]: span => ({ icon: 'clock', text: `${lasted(span)} The rest is waiting for checkout.` }),
}

/** One line on what the span tells. `logs` are those of the opened trace. */
export function spanNote(span: SpanRow, rows: SpanRow[], logs: SpanLog[]): SpanNote {
  const own = logs.filter(log => log.spanId === span.id)
  const story = STORY_NOTES[span.name]
  if (story) return story(span, own.length)
  if (own.length) return { icon: 'logs', text: `${own.length} logs in this span. The last one: “${own[0]!.body}”` }
  const repeats = repeatCount(span, rows)
  if (repeats) return { icon: 'layers', text: `This query runs ${repeats} times in one request.` }
  if (span.isFailed) return { icon: 'alert', text: 'This span failed.' }
  if (span.durationMs > 20 && span.selfMs < span.durationMs * 0.3) {
    return { icon: 'clock', text: `${lasted(span)} The rest is waiting for the spans below it.` }
  }
  return { icon: 'clock', text: `Starts ${span.startMs} ms after the request.` }
}

export type Lane = ServiceLane & { name: string, color: string }

/** Who works and who waits: the three services and the provider they wait for. */
export function lanes(spans: TraceSpan[]): Lane[] {
  const call = spans.find(s => s.name === PROVIDER_CALL)!
  const [from, to] = [call.startMs, call.startMs + call.durationMs]
  return [
    ...Object.entries(serviceColors(spans)).map(([name, color]) => ({ name, color, ...serviceLane(spans, name) })),
    { name: 'provider', color: '#f472b6', from, to, works: [[from, to]], ownMs: to - from },
  ]
}

export type Moment = { at: number, text: string }

export const ANSWER_SENT = 5148
export const MONEY_TAKEN = 6251

export const MOMENTS: Moment[] = [
  { at: 0, text: 'Anna presses Pay. The gateway passes the order to checkout.' },
  { at: 52, text: 'Checkout asks payments to take 84.50 EUR.' },
  { at: 80, text: 'Payments asks the provider. Now three services wait for one.' },
  { at: 5052, text: 'Five seconds are over. Checkout gives up and marks the order as failed.' },
  { at: ANSWER_SENT, text: 'Anna reads “Payment failed”. Payments was never told to stop: it still waits.' },
  { at: MONEY_TAKEN, text: 'The provider answers: 84.50 EUR taken. Nobody is waiting for that answer any more.' },
]

export const momentAt = (ms: number): Moment => MOMENTS.findLast(m => m.at <= ms) ?? MOMENTS[0]!
export const nextMoment = (ms: number): Moment => MOMENTS.find(m => m.at > ms) ?? MOMENTS[0]!

export type HeaderRow = { name: string, services: string, source: TraceSource, spans: number, errors: number, duration: string }
export type HeaderCase = { id: string, label: string, header: string, hint: string, callee: string, rows: HeaderRow[] }

const failedHalf: HeaderRow = { name: CHECKOUT, services: 'gateway → checkout', source: 'otel', spans: 7, errors: 6, duration: '5.1 s' }
const slowHalf: HeaderRow = { name: 'POST /charges', services: 'payments', source: 'otel', spans: 3, errors: 0, duration: '6.2 s' }

/** checkout calls payments: what the header does to the list of traces. */
export const HEADER_CASES: HeaderCase[] = [
  {
    id: 'sent',
    label: 'Header sent',
    header: 'traceparent: 00-7c1e…9a64-b4b4…b4b4-01',
    hint: 'the same trace id',
    callee: 'POST /charges',
    rows: [{ name: CHECKOUT, services: 'gateway → checkout → payments', source: 'otel', spans: 10, errors: 6, duration: '6.3 s' }],
  },
  {
    id: 'lost',
    label: 'Header lost',
    header: 'no traceparent',
    hint: 'payments starts a new trace',
    callee: 'POST /charges',
    rows: [failedHalf, slowHalf],
  },
  {
    id: 'other-sdk',
    label: 'Other SDK',
    header: 'traceparent sent, sentry-trace expected',
    hint: 'payments starts a new trace',
    callee: 'Sentry PHP SDK',
    rows: [failedHalf, { ...slowHalf, source: 'sentry' }],
  },
]
