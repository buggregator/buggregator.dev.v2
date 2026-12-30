import type { HomeFeatureId } from './home-features'

// The small pictures under the six questions that are plain data: lines of
// text and coloured bars. The others are drawn in FeaturePicture.vue. All are
// decoration, hidden from screen readers. Orange is the thing to look at.

export type Tone = 'plain' | 'code' | 'good' | 'warn' | 'bad' | 'info' | 'hot'
export type PicturePiece = { text: string, tone?: Tone }
export type PictureLine = { isHit?: boolean, pieces: PicturePiece[] }

/** A line: plain text, or words with a tone: `line('gRPC  ', [':4317', 'plain'])`. */
const line = (...pieces: (string | [text: string, tone: Tone])[]): PictureLine => ({
  pieces: pieces.map(p => (typeof p === 'string' ? { text: p } : { text: p[0], tone: p[1] })),
})
const hit = (text: string): PictureLine => ({ isHit: true, pieces: [{ text }] })

// Two clients on one server, one of them is yours.
const CLIENTS = ['ci-runner', 'ada-laptop', 'ci-runner', 'ada-laptop'].map(name =>
  name === 'ci-runner' ? line(`● ${name}`) : line(['●', 'hot'], [` ${name}`, 'plain']))

export const PICTURE_LINES: Partial<Record<HomeFeatureId, PictureLine[]>> = {
  sentry: [line('63  $order->markAs(…);'), hit('64  throw new PaymentTimeout'), line('65 }')],
  opentelemetry: [line('gRPC  ', [':4317', 'plain']), line('HTTP  ', [':4318', 'plain']), line(['✓ no code to change', 'good'])],
  csp: [line('northwind.example'), line(['script-src', 'plain']), line(['✕ pay-widget.js', 'bad'])],
  xdebug: [line('18  $total += $item->price;'), hit('19  return $total;'), line(['$total = ', 'code'], ['84.50', 'plain'])],
  httpDumps: [line(['POST /webhooks/pay', 'code']), line('X-Signature: t=1798…'), line('{ "status": "captured" }')],
  mock: [line(['POST /payments  200', 'good']), line(['card 0002  402', 'warn']), line('anything else  ', ['404', 'plain'])],
  plugins: [line(['✕ 2 of 10 tests failed', 'bad']), line('testDiscountIsInPercent'), line(['490 is not 450', 'plain'])],
  broadcast: [line('orders.20418'), line(['OrderShipped', 'plain'])],
  dumps: [line(['Order {', 'code']), line('  +id: ', ['"NW-20418"', 'plain']), line('  +items: array:3 […]')],
  logs: [line(['Info ', 'info'], ' Capture sent'), line(['Warn ', 'warn'], ' payments is slow'), line(['Error', 'bad'], ' Payment failed')],
  mcp: [line(['> why did checkout fail?', 'plain']), line(['debug_correlate', 'code']), line('1 error · 6 logs · 1 mail')],
  testing: [line('wait for ', ['sms', 'plain']), line(['✓ 0.8 s, code 482913', 'good']), line(['✓ 0 errors', 'good'])],
  teams: [line(['✓ max@northwind.example', 'good']), line(['✓ tom@studio.example', 'good']), line(['✕ eve@mail.example', 'bad'])],
  feedFilters: CLIENTS,
  webhooks: CLIENTS,
  jetbrains: CLIENTS,
}

/** Bars in percent of the width: blue, `pale` for a smaller part, `out` for the trouble. */
export type PictureBar = { from: number, width: number, look?: 'pale' | 'out' }
const bar = (from: number, width: number, look?: PictureBar['look']): PictureBar => ({ from, width, look })

export const PICTURE_BARS: Partial<Record<HomeFeatureId, { label?: string, bars: PictureBar[] }[]>> = {
  traces: [{ bars: [bar(0, 82)] }, { bars: [bar(1, 80)] }, { bars: [bar(2, 79, 'pale')] }, { bars: [bar(3, 96, 'out')] }],
  requestTimeline: [
    { label: 'SQL', bars: [bar(2, 4, 'pale'), bar(9, 4, 'pale'), bar(82, 5, 'pale')] },
    { label: 'HTTP', bars: [bar(12, 66, 'out')] },
    { label: 'Log', bars: [bar(3, 2), bar(48, 2), bar(80, 2)] },
    { label: 'Job', bars: [bar(88, 5, 'pale')] },
  ],
  profiler: [
    { bars: [bar(0, 100)] },
    { bars: [bar(0, 18, 'pale'), bar(20, 80)] },
    { bars: [bar(20, 58), bar(80, 18, 'pale')] },
    { bars: [bar(20, 46, 'out')] },
  ],
  // Memory of the export, three ways: the first one fails.
  inspector: [{ label: 'get', bars: [bar(0, 93, 'out')] }, { label: 'part', bars: [bar(0, 21)] }, { label: 'one', bars: [bar(0, 20)] }],
}

/** Columns of the Metrics picture, in percent of its height; the high ones are the trouble. */
export const PICTURE_COLUMNS = [13, 17, 12, 18, 15, 20, 17, 23, 62, 85, 78, 65, 30, 20, 17, 15]
export const isTrouble = (column: number) => column > 45
