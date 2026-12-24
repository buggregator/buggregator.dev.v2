import type { SiteIconName } from './feature-icons'
import type { HomeFeatureId } from './home-features'

// The small pictures of the feature cards that are plain data: lines of
// text and coloured bars. The others are drawn in FeaturePicture.vue. All are
// decoration, hidden from screen readers.

export type Tone = 'dim' | 'plain' | 'code' | 'ok' | 'warn' | 'error' | 'info'
export type PictureLine = {
  tone: Tone
  text?: string
  // A coloured word in front of the text, or after it.
  word?: { text: string, tone: Tone, isLast?: boolean }
  // The whole line is lit.
  lit?: 'error' | 'warn'
  icon?: SiteIconName
}

export const PICTURE_LINES: Partial<Record<HomeFeatureId, PictureLine[]>> = {
  sentry: [
    { tone: 'dim', text: '63  $order->markAs(…);' },
    { tone: 'plain', text: '64  throw new PaymentTimeout', lit: 'error' },
    { tone: 'dim', text: '65 }' },
  ],
  opentelemetry: [
    { tone: 'dim', text: 'gRPC  ', word: { text: ':4317', tone: 'plain', isLast: true } },
    { tone: 'dim', text: 'HTTP  ', word: { text: ':4318', tone: 'plain', isLast: true } },
    { tone: 'ok', text: 'no code to change', icon: 'check' },
  ],
  xdebug: [
    { tone: 'dim', text: '18  $total += $item->price;' },
    { tone: 'plain', text: '19  return $total;', lit: 'warn' },
    { tone: 'code', text: '$total = ', word: { text: '84.50', tone: 'plain', isLast: true } },
  ],
  httpDumps: [
    { tone: 'code', text: 'POST /webhooks/pay' },
    { tone: 'dim', text: 'X-Signature: t=1798…' },
    { tone: 'dim', text: '{ "status": "captured" }' },
  ],
  mock: [
    { tone: 'ok', text: 'POST /payments  200' },
    { tone: 'warn', text: 'card 0002  402' },
    { tone: 'dim', text: 'anything else  ', word: { text: '404', tone: 'plain', isLast: true } },
  ],
  dumps: [
    { tone: 'code', text: 'Order {' },
    { tone: 'dim', text: '  +id: ', word: { text: '"NW-20418"', tone: 'plain', isLast: true } },
    { tone: 'dim', text: '  +items: array:3 […]' },
  ],
  logs: [
    { tone: 'dim', text: 'Capture sent', word: { text: 'Info', tone: 'info' } },
    { tone: 'dim', text: 'payments is slow', word: { text: 'Warn', tone: 'warn' } },
    { tone: 'dim', text: 'Payment failed', word: { text: 'Error', tone: 'error' } },
  ],
  mcp: [
    { tone: 'plain', text: '> why did checkout fail?' },
    { tone: 'code', text: 'debug_correlate' },
    { tone: 'dim', text: '1 error · 6 logs · 1 mail' },
  ],
  testing: [
    { tone: 'dim', text: 'wait for ', word: { text: 'sms', tone: 'plain', isLast: true } },
    { tone: 'ok', text: '0.8 s, code 482913', icon: 'check' },
    { tone: 'ok', text: '0 errors', icon: 'check' },
  ],
  teams: [
    { tone: 'ok', text: 'max@northwind.example', icon: 'check' },
    { tone: 'ok', text: 'tom@studio.example', icon: 'check' },
    { tone: 'error', text: 'eve@mail.example', icon: 'times' },
  ],
}

const BLUE = '#338ced'
const ORANGE = '#e76624'
const GREEN = '#00a888'
const RED = '#eb6263'
const PURPLE = '#a78bfa'
const GREY = '#6b7280'

/** Bars in percent of the width. */
export type PictureBar = { from: number, width: number, color: string }
const bar = (from: number, width: number, color: string): PictureBar => ({ from, width, color })

export const PICTURE_BARS: Partial<Record<HomeFeatureId, { label?: string, bars: PictureBar[] }[]>> = {
  traces: [
    { bars: [bar(0, 82, PURPLE)] },
    { bars: [bar(1, 80, PURPLE)] },
    { bars: [bar(2, 79, BLUE)] },
    { bars: [bar(3, 96, ORANGE)] },
  ],
  requestTimeline: [
    { label: 'SQL', bars: [bar(2, 4, BLUE), bar(9, 4, BLUE), bar(82, 5, BLUE)] },
    { label: 'HTTP', bars: [bar(12, 66, ORANGE)] },
    { label: 'Log', bars: [bar(3, 2, '#9ca3af'), bar(48, 2, '#fbbf24'), bar(80, 2, RED)] },
    { label: 'Job', bars: [bar(88, 5, GREEN)] },
  ],
  profiler: [
    { bars: [bar(0, 100, BLUE)] },
    { bars: [bar(0, 18, GREY), bar(20, 80, BLUE)] },
    { bars: [bar(20, 58, ORANGE), bar(80, 18, BLUE)] },
    { bars: [bar(20, 46, RED)] },
  ],
  // Memory of the export, three ways: the first one fails.
  inspector: [
    { label: 'get', bars: [bar(0, 93, RED)] },
    { label: 'part', bars: [bar(0, 21, BLUE)] },
    { label: 'one', bars: [bar(0, 20, GREEN)] },
  ],
}

/** Columns of the Metrics card, in percent of its height; the high ones are the trouble. */
export const PICTURE_COLUMNS = [13, 17, 12, 18, 15, 20, 17, 23, 62, 85, 78, 65, 30, 20, 17, 15]
export const isTrouble = (column: number) => column > 45
