import type { Lane, LaneBar } from './lanes'

// GET /admin/orders as a model: how long it takes for N orders, with a query
// per customer or one for all. Measured on a 2.23.0 stand (#12109): 20 orders
// at 2.1 ms a query are 142 ms, with one query 74 ms.

export type OrdersLoad = { orders: number, queryMs: number, isEager: boolean }

const LANES = ['Request', 'Queries', 'Cache', 'Logs', 'HTTP out', 'Jobs', 'Views'] as const
type LaneName = typeof LANES[number]

const KINDS: Record<LaneName, string> = { 'Request': 'req', 'Queries': 'query', 'Cache': 'cache', 'Logs': 'log', 'HTTP out': 'http', 'Jobs': 'job', 'Views': 'view' }

/** `times`, `sumMs`: of a block; `line`: of OrderController.php. */
export type RequestItem = LaneBar & { lane: LaneName, kind: string, title: string, times?: number, sumMs?: number, line?: number }

/** nPlusOneThreshold of the server: fewer equal queries are no block and no hint. */
const REPEATS_FROM = 5
/** What PHP does between two queries of the loop. */
const GAP_MS = 1.3
const LOOP_STARTS_MS = 66
const SLOW_PAGE_MS = 120

const CUSTOMER_QUERY = 'select * from `customers` where `customers`.`id` = ? limit 1'

const isRepeat = ({ orders, isEager }: OrdersLoad) => !isEager && orders >= REPEATS_FROM
const countOrders = (n: number) => `${n} order${n === 1 ? '' : 's'}`

/** «47.5 ms», from 100 on without the digit after the point. */
export const formatMs = (ms: number) => `${ms >= 100 ? Math.round(ms) : Number(ms.toFixed(1))} ms`

function item(lane: LaneName, id: string, startMs: number, durationMs: number, title: string, more: Partial<RequestItem> = {}): RequestItem {
  return { id, lane, kind: KINDS[lane], startMs, durationMs, title, ...more }
}

function customerItems(load: OrdersLoad): RequestItem[] {
  const { orders, queryMs, isEager } = load
  if (isEager) return [item('Queries', 'eager', 16, eagerMs(load), 'select * from `customers` where `customers`.`id` in (…)', { line: 29 })]
  const step = queryMs + GAP_MS
  if (isRepeat(load)) {
    return [item('Queries', 'block', LOOP_STARTS_MS, orders * step - GAP_MS, CUSTOMER_QUERY, { times: orders, sumMs: orders * queryMs, line: 31, tone: 'repeat', text: `×${orders}` })]
  }
  return Array.from({ length: orders }, (_, i) => item('Queries', `single-${i}`, LOOP_STARTS_MS + i * step, queryMs, CUSTOMER_QUERY, { line: 31 }))
}

const countMs = (load: OrdersLoad) => load.queryMs + 0.3
const listMs = (load: OrdersLoad) => load.queryMs + 1
const eagerMs = (load: OrdersLoad) => load.queryMs + 0.4 + load.orders * 0.004

export function ordersRequest(load: OrdersLoad) {
  const { orders, queryMs, isEager } = load
  const loopEndMs = LOOP_STARTS_MS + (isEager ? 0 : orders * (queryMs + GAP_MS))
  const totalMs = loopEndMs + 8.4
  const logMs = loopEndMs + 4
  const isSlow = logMs > SLOW_PAGE_MS
  const customers = customerItems(load)

  const items = [
    item('Request', 'request', 0, totalMs, 'GET /admin/orders', { text: `GET /admin/orders · ${Math.round(totalMs)} ms` }),
    item('Logs', 'log-start', 4, 0, 'INFO Orders opened by staff 7'),
    item('Queries', 'count', 8, countMs(load), 'select count(*) as aggregate from `orders`'),
    item('Queries', 'list', 12, listMs(load), `select * from \`orders\` order by \`id\` desc limit ${orders} offset 0`),
    item('Cache', 'cache-get', 20, 0.6, 'get rates:eur, not found'),
    item('HTTP out', 'rates', 22, 38, 'GET https://rates.example/eur'),
    item('Cache', 'cache-put', 61, 0.5, 'put rates:eur'),
    ...customers,
    item('Views', 'view', loopEndMs + 0.5, 3.5, 'admin.orders.index'),
    item('Logs', 'log-end', logMs, 0, isSlow ? `WARN Slow page: ${Math.round(logMs)} ms for ${countOrders(orders)}` : `INFO Page rendered, ${countOrders(orders)}`, isSlow ? { tone: 'warning' } : {}),
    item('Jobs', 'job', loopEndMs + 5, 1, 'App\\Jobs\\RefreshStock'),
  ].sort((a, b) => a.startMs - b.startMs)

  return {
    items,
    totalMs,
    queryCount: isEager ? 3 : orders + 2,
    queriesMs: countMs(load) + listMs(load) + (isEager ? eagerMs(load) : orders * queryMs),
    /** The query the page is about: selected until the visitor picks another item. */
    mainId: customers[0]!.id,
  }
}

export type OrdersRequest = ReturnType<typeof ordersRequest>

export function requestLanes({ items, queryCount }: OrdersRequest): Lane[] {
  return LANES.map(name => ({
    name,
    bars: items.filter(i => i.lane === name),
    count: name === 'Queries' ? queryCount : undefined,
  }))
}

/** What stands over the lanes: the N+1 hint of the app, or why there is none. */
export function hintFor(load: OrdersLoad): { kind: 'repeat' | 'eager' | 'quiet', text: string } {
  const { orders, queryMs, isEager } = load
  if (isRepeat(load)) return { kind: 'repeat', text: `took ${formatMs(orders * queryMs)}, from` }
  if (isEager) return { kind: 'eager', text: orders === 1 ? 'The customer comes in one query. No hint.' : `All ${orders} customers come in one query. No hint.` }
  const queries = orders === 1 ? 'One query' : `${orders} equal queries`
  return { kind: 'quiet', text: `${queries}, no hint: Buggregator speaks up from five. A test database with four orders hides the problem.` }
}

/** `no` is missing on the second line of one statement. */
export type OrderCodeLine = { no?: number, text: string, tone?: 'repeat' | 'fixed' }

export function codeLines({ orders, isEager }: OrdersLoad): OrderCodeLine[] {
  const start: OrderCodeLine = { no: 28, text: `$orders = Order::latest('id')->paginate(${orders});` }
  const loop: OrderCodeLine = { no: 30, text: 'foreach ($orders as $order) {' }
  const end: OrderCodeLine[] = [{ no: 32, text: '    $rows[] = [$order->id, $customer->name];' }, { no: 33, text: '}' }]
  if (!isEager) return [start, { no: 29, text: '' }, loop, { no: 31, text: '    $customer = Customer::find($order->customer_id);', tone: 'repeat' }, ...end]
  return [
    start,
    { no: 29, text: '$customers = Customer::findMany(', tone: 'fixed' },
    { text: '    $orders->pluck(\'customer_id\'));', tone: 'fixed' },
    loop,
    { no: 31, text: '    $customer = $customers->find($order->customer_id);', tone: 'fixed' },
    ...end,
  ]
}
