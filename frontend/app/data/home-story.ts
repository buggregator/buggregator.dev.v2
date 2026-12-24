import type { SiteIconName } from './feature-icons'
import type { HomeFeatureId } from './home-features'

// The story of the home page: one payment of the shop Northwind, order
// NW-20418. The numbers come from a 2.23.0 server fed with seed_story.py
// (#12114); the pages Sentry, Traces, Logs, LLM calls and Email testing show
// the same payment. Events and code are English in every language, as in the app.

export const ORDER = {
  lines: [
    { id: 'mugs', price: 28 },
    { id: 'lamp', price: 42 },
    { id: 'candle', price: 10 },
    { id: 'delivery', price: 4.5 },
  ],
  total: 84.5,
} as const

export type StepId = 'error' | 'trace' | 'logs' | 'metrics' | 'mail' | 'llm'

export type StoryStep = { id: StepId, icon: SiteIconName, at: string, feature: HomeFeatureId }

export const STORY_STEPS: StoryStep[] = [
  { id: 'error', icon: 'sentry', at: '+5.05 s', feature: 'sentry' },
  { id: 'trace', icon: 'trace', at: '0–6.27 s', feature: 'traces' },
  { id: 'logs', icon: 'logs', at: '+6.26 s', feature: 'logs' },
  { id: 'metrics', icon: 'metrics', at: '12:26–12:36', feature: 'metrics' },
  { id: 'mail', icon: 'smtp', at: '+5.4 s', feature: 'email' },
  { id: 'llm', icon: 'llm', at: '+2 min', feature: 'llm' },
]

/** `st-trace` → `trace`: the anchor of a step, as links and addresses have it. */
export const stepAnchor = (id: StepId) => `st-${id}`
export const stepOfAnchor = (anchor: string): StepId | null =>
  STORY_STEPS.find(s => stepAnchor(s.id) === anchor.replace(/^#/, ''))?.id ?? null

/* ── The feed under the hero ── */

export type PayEvent = {
  id: string
  step: StepId
  time: string
  // The word in the frame: a log shows its level.
  type: 'error' | 'trace' | 'info' | 'warn' | 'mail' | 'llm'
  title: string
  note: string
  // Leaves the shop this many ms after the click.
  after: number
  isAnswer?: boolean
}

// Always there, so the list is never empty. Newest first.
export const OLDER_EVENTS: PayEvent[] = [
  { id: 'old-mail', step: 'mail', time: '12:31:42', type: 'mail', title: 'Thank you for your order NW-20417', note: 'to ben@example.com', after: 0 },
  { id: 'old-trace', step: 'trace', time: '12:31:41', type: 'trace', title: 'POST /api/checkout, 318 ms', note: 'gateway, checkout, payments', after: 0 },
  { id: 'old-log', step: 'logs', time: '12:31:41', type: 'info', title: 'Payment captured for NW-20417: 31.00 EUR', note: 'payments', after: 0 },
]

// In the order they leave the shop.
export const PAY_EVENTS: PayEvent[] = [
  { id: 'started', step: 'logs', time: '12:32:04', type: 'info', title: 'Checkout started for order NW-20418, 84.50 EUR', note: 'checkout', after: 150 },
  { id: 'slow', step: 'logs', time: '12:32:07', type: 'warn', title: 'payments is slow: no answer after 3 s', note: 'checkout', after: 1000 },
  { id: 'timeout', step: 'error', time: '12:32:09', type: 'error', title: 'PaymentTimeout: No answer from payments after 5.00 s', note: 'src/Payment/PaymentClient.php:64', after: 1900 },
  { id: 'mail', step: 'mail', time: '12:32:09', type: 'mail', title: 'Your payment did not go through', note: 'to anna@example.com', after: 2250 },
  { id: 'captured', step: 'logs', time: '12:32:10', type: 'info', title: 'Payment captured for NW-20418: 84.50 EUR', note: 'payments', after: 3300, isAnswer: true },
  { id: 'trace', step: 'trace', time: '12:32:10', type: 'trace', title: 'POST /api/checkout, trace 6.3 s', note: 'gateway, checkout, payments: 10 spans', after: 3900 },
  { id: 'llm', step: 'llm', time: '12:34:09', type: 'llm', title: 'Did you take my money for order NW-20418?', note: 'gpt-4o-mini, 2 calls, 418 / 50 tokens', after: 4900 },
]

/** An event leaves the shop at its `after` and walks to the feed this long. */
export const PAY_WALK_MS = 560
/** When the shop says «not charged», and when the bar with the way on shows. */
export const PAY_FAILS_AFTER = 2500
export const PAY_ENDS_AFTER = 5900

export type FeedFilter = StepId | 'all'

export const FEED_FILTERS: { id: FeedFilter, icon: SiteIconName, label?: string }[] = [
  { id: 'all', icon: 'events' },
  { id: 'error', icon: 'alert', label: 'Errors' },
  { id: 'trace', icon: 'trace', label: 'Traces' },
  { id: 'logs', icon: 'logs', label: 'Logs' },
  { id: 'mail', icon: 'smtp', label: 'Mail' },
  { id: 'llm', icon: 'llm', label: 'LLM calls' },
]

/** The feed after `landed` events of the payment, newest first. */
export const feedAfter = (landed: number): PayEvent[] => [...PAY_EVENTS.slice(0, landed).reverse(), ...OLDER_EVENTS]

export const filterFeed = (events: PayEvent[], filter: FeedFilter) =>
  filter === 'all' ? events : events.filter(e => e.step === filter)

/* ── The steps ── */

export type StorySpan = { service: string, name: string, from: number, to: number, kind: 'server' | 'client' | 'provider', isError?: boolean }

export const TRACE_SCALE_MS = 6300
/** The client span of checkout ends here: it stopped waiting. */
export const GAVE_UP_MS = 5052

export const STORY_SPANS: StorySpan[] = [
  { service: 'gateway', name: 'POST /api/checkout', from: 0, to: 5148, kind: 'server', isError: true },
  { service: 'checkout', name: 'checkout.place_order', from: 12, to: 5139, kind: 'server', isError: true },
  { service: 'checkout', name: 'POST payments /charges', from: 52, to: GAVE_UP_MS, kind: 'client', isError: true },
  { service: 'payments', name: 'POST /charges', from: 58, to: 6271, kind: 'server' },
  { service: 'payments', name: 'POST provider /v1/captures', from: 81, to: 6252, kind: 'provider' },
  { service: 'checkout', name: 'UPDATE orders SET status', from: 5061, to: 5070, kind: 'client' },
]

/** Place of a moment on the axis of the trace, in percent. */
export const onAxis = (ms: number) => Number((ms / TRACE_SCALE_MS * 100).toFixed(2))

export const spanLength = ({ from, to }: StorySpan) =>
  to - from < 1000 ? `${to - from} ms` : `${((to - from) / 1000).toFixed(2)} s`

export type StoryLog = { time: string, level: 'Info' | 'Warn' | 'Error', service: string, text: string, isAnswer?: boolean }

export const STORY_LOGS: StoryLog[] = [
  { time: '12:32:04.014', level: 'Info', service: 'checkout', text: 'Checkout started for order NW-20418, 84.50 EUR' },
  { time: '12:32:04.079', level: 'Info', service: 'payments', text: 'Capture sent to the provider for NW-20418' },
  { time: '12:32:07.001', level: 'Warn', service: 'checkout', text: 'payments is slow: no answer after 3 s' },
  { time: '12:32:09.055', level: 'Error', service: 'checkout', text: 'Payment failed for NW-20418: no answer from payments after 5.00 s' },
  { time: '12:32:09.082', level: 'Info', service: 'checkout', text: 'Mail queued: payment-failed to anna@example.com' },
  { time: '12:32:10.263', level: 'Info', service: 'payments', text: 'Payment captured for NW-20418: 84.50 EUR, provider answered in 6.17 s', isAnswer: true },
]

// `payments.failed` by reason, every 2 minutes from 11:54: a copy of the two
// rows of mocks/metrics-feature.json (tests/home.test.ts compares them), so
// the page does not load all twelve metrics.
export const FAILED_PAYMENTS = {
  startMinute: 714,
  stepMinutes: 2,
  declined: [7, 6, 1, 5, 2, 2, 4, 1, 4, 5, 6, 4, 6, 2, 3, 4, 2, 4, 4, 5, 0, 5, 2, 7, 4, 6, 2],
  timeout: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 19, 13, 18, 10, 0, 0, 0, 0, 0, 0],
}

export const TIMEOUTS = FAILED_PAYMENTS.timeout.reduce((sum, n) => sum + n, 0)
export const MOST_DECLINED = Math.max(...FAILED_PAYMENTS.declined)
