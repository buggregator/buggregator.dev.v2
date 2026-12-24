import correlate from './mocks/mcp-correlate.json' with { type: 'json' }
import { seconds, type Signal } from '../shared/lib/mcp/correlation.ts'

// The story of /features/mcp-api: a real run of Claude Code (Opus 5.6) over
// MCP against server 2.23.0 (#12110). The shop, the order and its payment are
// those of all feature pages. The two answers are the assistant's own words,
// shortened.

export const QUESTION = 'Anna says her bank shows 84.50 EUR for order NW-20418, but the order says payment_failed. What happened?'

export type LogLine = { ms: number, service: 'checkout' | 'payments', level: 'info' | 'warn' | 'error', text: string }

export const LOG: LogLine[] = [
  { ms: 14, service: 'checkout', level: 'info', text: 'Checkout started for order NW-20418, 84.50 EUR' },
  { ms: 79, service: 'payments', level: 'info', text: 'Capture sent to the provider for NW-20418' },
  { ms: 3001, service: 'checkout', level: 'warn', text: 'payments is slow: no answer after 3 s' },
  { ms: 5055, service: 'checkout', level: 'error', text: 'Payment failed for NW-20418: no answer from payments after 5.00 s' },
  { ms: 5082, service: 'checkout', level: 'info', text: 'Mail queued: payment-failed to anna@example.com' },
  { ms: 6263, service: 'payments', level: 'info', text: 'Payment captured for NW-20418: 84.50 EUR, provider answered in 6.17 s' },
]

export const CODE_FILE = 'src/Payment/PaymentClient.php'
export const CODE_LENGTH = 24
// Lines 11 to 20 of the file, without the indent of the class.
export const CODE_FIRST_LINE = 11
export const CODE = `public function charge(Order $order): Charge
{
    try {
        $response = $this->http->post('/charges', $order->toCharge(), timeout: 5.0);
    } catch (ConnectTimeout $e) {
        $order->markAs('payment_failed');
        throw new PaymentTimeout('No answer from payments after 5.00 s');
    }

    $order->markAs('paid');`.split('\n')

// When checkout gave up and when the money was taken: two lines of the log.
export const GAVE_UP = 3
export const CAPTURED = 5
export const GAP_MS = LOG[CAPTURED]!.ms - LOG[GAVE_UP]!.ms

// What a claim of the answer rests on. `marks`: indexes of LOG, or lines of
// the file.
export type EvidenceId = 'logs' | 'code' | 'captured' | 'gap' | 'mail' | 'timeout' | 'markedFailed'
export type Evidence = { source: 'logs' | 'code', marks: number[] }

export const EVIDENCE: Record<EvidenceId, Evidence> = {
  logs: { source: 'logs', marks: [] },
  code: { source: 'code', marks: [] },
  captured: { source: 'logs', marks: [CAPTURED] },
  gap: { source: 'logs', marks: [GAVE_UP, CAPTURED] },
  mail: { source: 'logs', marks: [4] },
  timeout: { source: 'code', marks: [14] },
  markedFailed: { source: 'code', marks: [16] },
}

/** The proof in words, for those who do not see the marks. */
export function evidenceText(id: EvidenceId): string {
  const { source, marks } = EVIDENCE[id]
  if (!marks.length) return ''
  if (source === 'code') return marks.map(line => `Line ${line}: ${CODE[line - CODE_FIRST_LINE]!.trim()}`).join('. ')
  return marks.map(i => `${seconds(LOG[i]!.ms)}, ${LOG[i]!.service}: ${LOG[i]!.text}`).join('. ')
}

export type AnswerPiece = { text: string, claim?: EvidenceId, isCode?: boolean }
export type Run = { answer: AnswerPiece[], note: string, first: EvidenceId }

export const WITH_EVENTS: Run = {
  first: 'captured',
  answer: [
    { text: 'Anna is right: the 84.50 EUR payment for NW-20418 ' },
    { text: 'was captured', claim: 'captured' },
    { text: ', and the ' },
    { text: 'payment_failed', isCode: true },
    { text: ' status is wrong. Checkout ' },
    { text: 'stopped waiting after 5.00 s', claim: 'timeout' },
    { text: ' (' },
    { text: 'PaymentClient.php:14', isCode: true },
    { text: '), but the provider took 6.17 s, so the capture was confirmed ' },
    { text: 'about 1.2 s later', claim: 'gap' },
    { text: '. On that timeout, ' },
    { text: 'PaymentClient.php:16', isCode: true },
    { text: ' ' },
    { text: 'marks the order payment_failed', claim: 'markedFailed' },
    { text: ', although a timeout only means the result is unknown; Anna was also ' },
    { text: 'queued a payment-failed mail', claim: 'mail' },
    { text: '.' },
  ],
  note: 'A real answer, shortened. It took 8 seconds. Click a claim to see its proof.',
}

export const CODE_ONLY: Run = {
  first: 'markedFailed',
  answer: [
    { text: 'I can’t confirm what happened to NW-20418. From the code alone, the likely cause is ' },
    { text: 'PaymentClient.php:16', claim: 'markedFailed' },
    { text: ', which marks the order ' },
    { text: 'payment_failed', isCode: true },
    { text: ' when the ' },
    { text: '/charges', isCode: true },
    { text: ' call on line 14 ' },
    { text: 'times out (5 s limit)', claim: 'timeout' },
    { text: '. The provider may have taken or reserved the 84.50 EUR while the shop never got the answer. To confirm the cause, I’d need the original Buggregator events or the production logs for this order.' },
  ],
  note: 'The same assistant, code and question, without the events: a good guess, and work for you.',
}

// `debug_correlate` on the same failure, from its three starting points.
export type StartId = 'uuid' | 'trace' | 'at'
export type Start = { label: string, call: string, signals: Signal[], fact: string, text: string }

export const STARTS: Record<StartId, Start> = {
  uuid: {
    label: 'From the error',
    call: 'debug_correlate { "uuid": "…" }',
    signals: correlate.uuid as Signal[],
    fact: 'The mail has no trace id',
    text: ', so it is only close in time and may belong to something else. The other eleven are the same request. The likely cause is the call to payments: it failed first, and the two requests around it failed after it.',
  },
  trace: {
    label: 'From the trace',
    call: 'debug_correlate { "trace_id": "7c1e4b9a…", "window_sec": 0 }',
    signals: correlate.trace as Signal[],
    fact: 'Only what carries the trace id.',
    text: ' The mail is gone from the list: your app did not send the id with it. A header `sentry-trace` or `traceparent` on the mail brings it back.',
  },
  at: {
    label: 'From a moment',
    call: 'debug_correlate { "at": "2026-12-24T10:33:26Z", "window_sec": 5 }',
    signals: correlate.at as Signal[],
    fact: 'You have no id, only “around 14:33”.',
    text: ' Everything within five seconds is here, and nothing claims to belong together. A good start, and a weaker proof.',
  },
}

// Questions in plain words, the calls the assistant makes and their real
// answers, shortened.
export type ToolCall = { tool: string, input: Record<string, unknown> }
export type PlainQuestion = { text: string, calls: ToolCall[], answer: Record<string, unknown> }

export const PLAIN_QUESTIONS: PlainQuestion[] = [
  {
    text: 'Does the sign-in code arrive by mail?',
    calls: [
      { tool: 'smtp_wait', input: { to: 'ada@example.com', timeout_sec: 10 } },
      { tool: 'smtp_extract', input: { uuid: '8b597a08-…' } },
    ],
    answer: {
      codes: ['482913'],
      links: [{ url: 'https://northwind.example/login?code=482913', source: 'text' }],
      subject: 'Your sign-in code',
    },
  },
  {
    text: 'Which call between our services fails?',
    calls: [{ tool: 'service_map_get', input: { window: '1h' } }],
    answer: { source: 'checkout', target: 'payments', request_count: 1, error_count: 1, avg_duration_ms: 5000 },
  },
  {
    text: 'Make payments answer six seconds late. I want to see what checkout does.',
    calls: [{ tool: 'proxy_rule_create', input: { name: 'slow payments', host: 'payments.northwind.example', action: 'pass', delay_ms: 6000 } }],
    answer: { id: '700b2d9c-…', action: 'pass', delay_ms: 6000, enabled: true, source: 'mcp' },
  },
  {
    text: 'What did our chat bot tell Anna, and what did it cost?',
    calls: [{ tool: 'genai_chats_list', input: { query: 'NW-20418' } }],
    answer: { prompt: 'Did you take my money for order NW-20418? …', answer: 'You are welcome, Anna.', calls: 6, errors: 1, cost_usd: 0.0002823 },
  },
]
