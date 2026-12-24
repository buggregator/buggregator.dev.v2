import type { BarTone, Lane, LaneBar } from './lanes'

// The failed payment of order NW-20418 (seed_story.py, #12109) as the 2.23.0
// stand shows it. Monolog lines and the mail join once they carry the trace id.

export const PAYMENT_END_MS = 6269

/** What the app sends with the trace id. */
export type Sent = { monolog: boolean, mail: boolean }

const bar = (startMs: number, durationMs = 0, tone?: BarTone, text?: string): LaneBar => ({ id: `${startMs}-${durationMs}`, startMs, durationMs, tone, text })

export function paymentLanes({ monolog, mail }: Sent): Lane[] {
  return [
    // One request per service; the one of checkout lies under the gateway's.
    { name: 'Request', count: 3, bars: [bar(57, 6212), bar(0, 5148, 'failed', 'POST /api/checkout · 5148 ms')] },
    { name: 'Queries', bars: [bar(17, 8), bar(30, 13), bar(65, 9), bar(5060, 8)] },
    { name: 'Logs', bars: [
      bar(0), bar(14), bar(79), bar(3001, 0, 'warning'), bar(5055, 0, 'failed'), bar(5082), bar(5160, 0, 'failed'), bar(6263),
      ...(monolog ? [bar(5406, 0, 'added'), bar(5410, 0, 'added')] : []),
    ] },
    { name: 'Errors', bars: [bar(5055, 0, 'failed')] },
    { name: 'HTTP out', bars: [bar(80, 6171), bar(52, 5000, 'failed')] },
    { name: 'Mail', bars: mail ? [bar(5400, 0, 'added')] : [] },
    { name: 'Jobs', bars: [bar(5077, 6)] },
  ]
}

export function paymentNote({ monolog, mail }: Sent): string {
  if (monolog && mail) return 'Ten logs and the mail, on one scale: Anna is told “not charged” 0.9 s before the money is taken.'
  if (mail) return 'The mail to Anna left at 5400 ms. The money was taken at 6251 ms.'
  if (monolog) return 'Two more lines, both from the mailer at 5.4 s.'
  return '8 logs from OpenTelemetry and Sentry are here by themselves. The mailer writes with Monolog, and the mail itself is missing.'
}
