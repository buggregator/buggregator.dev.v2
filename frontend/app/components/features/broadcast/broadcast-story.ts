// The story of /features/broadcast-events (#12168, design #12113): order NW-20418
// is shipped, Anna's page still says «Packed». Rules of the channel list and of
// «Changes» as in the app (frontend 1.50, src/entities/broadcast/lib). Checked with
// Laravel 13.49, Reverb 1.15 and pusher-php-server 7.3 against server 2.23.0.

export type Broadcast = { channel: string, time: string, name: string, data: string }
export type ChannelKind = 'private' | 'public' | 'presence'
// `id`: the channel, or the pattern of a folded family.
export type ChannelRow = { id: string, kind: ChannelKind, channels: string[], count: number, time: string }
export type CaseId = 'lost' | 'wrong' | 'none' | 'ok'

export const ORDER_CHANNEL = 'private-orders.20418'
export const PUBLIC_CHANNEL = 'orders.20418'
export const SHIPPED_AT = '12:47'
// A family of numbered channels folds from this many on.
export const FOLD_MIN = 5
export const FIRST_PRODUCT = 118

const orderData = (status: string | null, tracking: string | null = null) =>
  JSON.stringify({ order: { id: 20418, status, tracking }, items: 4 })

export const productEvents = (count: number): Broadcast[] => Array.from({ length: count }, (_, i) => ({
  channel: `products.${FIRST_PRODUCT + i}`,
  time: '12:44',
  name: 'stock.changed',
  data: JSON.stringify({ sku: `NW-${FIRST_PRODUCT + i}`, stock: (i * 7) % 23 }),
}))

const paid: Broadcast = { channel: ORDER_CHANNEL, time: '12:12', name: 'order.status', data: orderData('paid') }
const packed: Broadcast = { channel: ORDER_CHANNEL, time: '12:31', name: 'order.status', data: orderData('packed') }
const others: Broadcast[] = [
  { channel: 'presence-support.3', time: '12:40', name: 'member.typing', data: '{"user":"Leo"}' },
  { channel: 'news', time: '10:00', name: 'news.published', data: '{"title":"Winter lookbook"}' },
]
const shipped = (channel: string, status: string | null): Broadcast =>
  ({ channel, time: SHIPPED_AT, name: 'order.status', data: orderData(status, 'NW20418DE') })

export const CASES: Array<{ id: CaseId, label: string, verdict: string, event: Broadcast | null }> = [
  {
    id: 'lost',
    label: 'Lost value',
    verdict: 'It was sent, on the right channel, with status null. The page has nothing to show. Look at the payload, not at the frontend.',
    event: shipped(ORDER_CHANNEL, null),
  },
  {
    id: 'wrong',
    label: 'Wrong channel',
    verdict: 'It was sent, but to the public orders.20418. The page listens on the private one. Channel instead of PrivateChannel in broadcastOn().',
    event: shipped(PUBLIC_CHANNEL, 'shipped'),
  },
  {
    id: 'none',
    label: 'Never sent',
    verdict: 'No event after 12:31, so it never left your app. Laravel sends broadcasts through the queue: is the worker running?',
    event: null,
  },
  {
    id: 'ok',
    label: 'It works',
    verdict: 'The event came, on the right channel, with the new status. The page moves on.',
    event: shipped(ORDER_CHANNEL, 'shipped'),
  },
]

export const caseOf = (id: CaseId) => CASES.find(c => c.id === id)!

/** What Buggregator holds: the day so far, and the event of the case once it is sent. */
export function eventsOf(id: CaseId, isSent: boolean): Broadcast[] {
  const event = isSent ? caseOf(id).event : null
  return [...(event ? [event] : []), paid, packed, ...productEvents(38), ...others]
}

export function channelKind(channel: string): ChannelKind {
  if (channel.startsWith('private-')) return 'private'
  return channel.startsWith('presence-') ? 'presence' : 'public'
}

/** The name as the list shows it, its kind stands beside. */
export const shortChannel = (channel: string) => channel.replace(/^(?:private|presence)-/, '')

export const sizeOf = (data: string) => new TextEncoder().encode(data).length

const familyOf = (channel: string) => channel.replace(/([.\-_:])\d+$/, '$1*')

/** One row per channel, newest first; five numbered channels of a family are one row. */
export function channelRows(events: Broadcast[]): ChannelRow[] {
  const channels = [...new Set(events.map(e => e.channel))]
  const familySize = (family: string) => channels.filter(c => familyOf(c) === family).length
  const rows = new Map<string, ChannelRow>()
  for (const { channel, time } of events) {
    const family = familyOf(channel)
    const id = familySize(family) >= FOLD_MIN ? family : channel
    const row = rows.get(id) ?? { id, kind: channelKind(channel), channels: [], count: 0, time }
    if (!row.channels.includes(channel)) row.channels.push(channel)
    row.count++
    if (time > row.time) row.time = time
    rows.set(id, row)
  }
  return [...rows.values()].sort((a, b) => b.time.localeCompare(a.time) || a.id.localeCompare(b.id))
}

/** The events of a row, newest first. */
export const eventsOfRow = (events: Broadcast[], row: ChannelRow | undefined) =>
  events.filter(e => row?.channels.includes(e.channel)).sort((a, b) => b.time.localeCompare(a.time))

export type Change = { path: string, before: string, after: string }

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null

/** What changed between two payloads with the same keys. */
export function changesOf(before: unknown, after: unknown, path = ''): Change[] {
  if (isObject(before) && isObject(after)) {
    return Object.keys(before).flatMap(key => changesOf(before[key], after[key], path ? `${path}.${key}` : key))
  }
  return before === after ? [] : [{ path, before: JSON.stringify(before), after: JSON.stringify(after) }]
}

// One moment of «Ship it again». `flight`: the label on its way to Buggregator
// (`in`) or on to the page (`on`).
export type Moment = { at: number, isSent: boolean, flight: 'in' | 'on' | null }

export const FLIGHT_MS = 650

/** What happens after the click, in ms. Without animation the result comes at once. */
export function shipMoments(id: CaseId, isAnimated: boolean): Moment[] {
  if (!isAnimated) return [{ at: 0, isSent: true, flight: null }]
  const start: Moment = { at: 0, isSent: false, flight: null }
  if (id === 'none') return [start, { at: 1350, isSent: true, flight: null }]
  const landed = 450 + FLIGHT_MS
  return [
    start,
    { at: 450, isSent: false, flight: 'in' },
    { at: landed, isSent: true, flight: id === 'ok' ? 'on' : null },
    ...(id === 'ok' ? [{ at: landed + FLIGHT_MS, isSent: true, flight: null }] : []),
  ]
}

/** Shows the moments one by one, the first at once. The answer stops the rest. */
export function playMoments(moments: Moment[], show: (moment: Moment) => void): () => void {
  const timers = moments.filter(m => m.at > 0).map(m => setTimeout(() => show(m), m.at))
  moments.filter(m => m.at === 0).forEach(show)
  return () => timers.forEach(clearTimeout)
}
