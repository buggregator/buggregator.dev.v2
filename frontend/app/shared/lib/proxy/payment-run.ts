// The stage of /features/http-proxy: one payment, measured once, played back
// in real time. Pure functions of the run and the time since «Pay»: the
// component only moves the clock.

export type RuleId = 'real' | '429' | 'slow' | 'drop' | 'hang'
export type AppId = 'plain' | 'careful'

/** One HTTP call of the app; `status` 0: it got no answer, `error` says why. Times in ms since «Pay». */
export type ProxyCall = { from: number, to: number, status: number, error?: string, headers?: Record<string, string>, body?: string }
export type PaymentRun = { rule: RuleId, app: AppId, total: number, calls: ProxyCall[] }

export type Tone = 'ok' | 'warn' | 'err'
export type Outcome = 'paid' | 'fail' | 'saved'
export type WireState = 'idle' | 'go' | 'hold' | 'back' | 'done' | 'cut' | 'off'
/** A line between two boxes: words above and under it say what the colour says. */
export type Wire = { state: WireState, tone?: Tone, above: string, below: string }
export type ApiState = 'off' | 'waiting' | 'working' | 'answered'

/** How long a dot travels along a wire. */
export const HOP_MS = 260
/** The rule «A slow API» holds a call for this long. */
export const HOLD_MS = 3000
const STATUS_TEXT: Record<number, string> = { 201: 'Created', 429: 'Too Many Requests' }
const SCALES_MS = [12e3, 30e3, 60e3, 120e3, 300e3]

export const clock = (ms: number) => `${Math.floor(ms / 6e4)}:${String(Math.floor(ms / 1e3) % 60).padStart(2, '0')}`

export function duration(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)} ms`
  return ms < 6e4 ? `${(ms / 1000).toFixed(1)} s` : clock(ms)
}

/** Does the call reach the real API under this rule? */
export const reachesApi = (rule: RuleId) => rule === 'real' || rule === 'slow'

export function outcomeOf({ rule, app }: PaymentRun): Outcome {
  if (reachesApi(rule)) return 'paid'
  return app === 'plain' ? 'fail' : 'saved'
}

export const callTone = ({ status }: ProxyCall): Tone => (status === 0 ? 'err' : status < 400 ? 'ok' : 'warn')
export const statusLine = (status: number) => `${status} ${STATUS_TEXT[status] ?? ''}`.trim()

/** When the customer sees the result: the last answer has travelled back. */
export const endOf = (run: PaymentRun, hop: number) => run.total + 2 * hop
export const callsSeen = (run: PaymentRun, t: number) => run.calls.filter(c => t >= c.from)

function currentIndex(run: PaymentRun, t: number, hop: number) {
  const i = run.calls.findIndex(c => t < c.to + 2 * hop)
  return i < 0 ? run.calls.length - 1 : i
}

/** The app stops waiting: how a call without an answer ended. */
function noAnswer({ rule, app }: PaymentRun): Pick<Wire, 'state' | 'below'> {
  if (rule === 'drop') return { state: 'cut', below: 'connection reset' }
  return app === 'plain' ? { state: 'cut', below: 'proxy hung up' } : { state: 'done', below: 'app gave up' }
}

function waitingWords({ rule }: PaymentRun, since: number, hop: number) {
  if (rule === 'slow' && since < HOLD_MS) return `waits ${Math.ceil((HOLD_MS - since) / 1000)} s`
  return rule === 'hang' ? `silent ${clock(since - hop)}` : ''
}

/** App ↔ Buggregator. */
export function appWireAt(run: PaymentRun, t: number, hop: number): Wire {
  const call = run.calls[currentIndex(run, t, hop)]!
  if (t < call.from) return { state: 'idle', above: run.rule === '429' ? 'waits 2 s' : 'waits 1 s', below: 'try 2 is next' }
  const above = 'POST'
  if (t < call.from + hop) return { state: 'go', above, below: '' }
  if (t < call.to + hop) return { state: 'hold', above, below: waitingWords(run, t - call.from, hop) }
  const tone = callTone(call)
  if (!call.status) return { ...noAnswer(run), tone, above }
  return { state: t < call.to + 2 * hop ? 'back' : 'done', tone, above, below: statusLine(call.status) }
}

/** Buggregator ↔ the real API. */
export function apiWireAt(run: PaymentRun, t: number, hop: number): Wire {
  if (!reachesApi(run.rule)) return { state: 'off', above: '', below: 'not called' }
  const call = run.calls[0]!
  const above = 'POST'
  if (t >= call.to + hop) return { state: 'done', tone: 'ok', above, below: statusLine(call.status) }
  const sent = call.from + hop + (run.rule === 'slow' ? HOLD_MS : 0)
  if (t < sent) return { state: 'idle', above, below: '' }
  if (t < sent + hop / 2) return { state: 'go', above, below: '' }
  return { state: t > call.to - 60 ? 'back' : 'hold', above, below: '' }
}

/** How long the real API itself took: without the time the rule held the call. */
export function apiTook({ rule, calls }: PaymentRun): number {
  const { from, to } = calls[0]!
  return to - from - (rule === 'slow' ? HOLD_MS : 0)
}

export function apiStateAt(run: PaymentRun, t: number, hop: number): ApiState {
  const { state } = apiWireAt(run, t, hop)
  if (state === 'off') return 'off'
  if (state === 'done') return 'answered'
  return state === 'idle' ? 'waiting' : 'working'
}

/** The time axis under the calls: 12 s, longer only while a call goes on for minutes. */
export function scaleAt(run: PaymentRun, t: number): number {
  if (run.total <= SCALES_MS[0]!) return SCALES_MS[0]!
  return SCALES_MS.find(s => t < s * 0.94) ?? SCALES_MS.at(-1)!
}

export const scaleTicks = (scale: number) =>
  [0, 0.25, 0.5, 0.75, 1].map(part => ({ part, label: scale < 6e4 ? `${part * scale / 1000} s` : clock(part * scale) }))

export type CallRow = { status: string, tone?: Tone, time: string, left: number, width: number }

/** One captured call as the panel shows it at `t`; `left` and `width` in % of the axis. */
export function callRowAt(run: PaymentRun, call: ProxyCall, t: number): CallRow {
  const isDone = t >= call.to
  const ms = (isDone ? call.to : t) - call.from
  const scale = scaleAt(run, t)
  const none = run.rule === 'drop' ? 'reset' : 'no answer'
  return {
    status: isDone ? String(call.status || none) : '…',
    tone: isDone ? callTone(call) : undefined,
    time: duration(ms),
    left: call.from / scale * 100,
    width: ms / scale * 100,
  }
}

const headerLines = (headers: Record<string, string>) => Object.entries(headers).map(([k, v]) => `${k}: ${v}`).join('\n')

/** What the app got, as text. */
export function answerText(run: PaymentRun, call: ProxyCall, t: number): string {
  if (t < call.to) return run.rule === 'hang' ? 'Nothing yet: no status, no headers, no body.\nThe connection is open and silent.' : 'Nothing yet.'
  if (!call.status) return `No status, no headers, no body.\n\n${call.error}`
  return `HTTP/1.1 ${statusLine(call.status)}\n${headerLines(call.headers ?? {})}\n\n${call.body}`
}

/** What the app sent, as text. The careful shop names the payment, so a second try is not a second payment. */
export function requestText({ app }: PaymentRun, order: { number: string, cents: number }): string {
  const headers = {
    'Host': 'api.payments.example',
    'Content-Type': 'application/json',
    ...(app === 'careful' ? { 'Idempotency-Key': `order-${order.number}` } : {}),
  }
  return `POST /v1/charges HTTP/1.1\n${headerLines(headers)}\n\n${JSON.stringify({ order: order.number, amount: order.cents, currency: 'EUR' })}`
}
