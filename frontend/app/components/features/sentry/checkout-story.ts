// The failed payment of Northwind (northwind-story.md on #12088): what the shop
// sells, what the SDK noted on the way, and the code that threw.
export const MUG_PRICE = 14
export const OTHER_ITEMS = [
  { name: 'Brass table lamp', price: 42 },
  { name: 'Beeswax candle', price: 10 },
  { name: 'Delivery', price: 4.5 },
]
export const MAX_MUGS = 9
export const FIRST_ORDER = 20418
export const FEEDBACK_LIMIT = 160

export const orderTotal = (mugs: number) => OTHER_ITEMS.reduce((sum, item) => sum + item.price, mugs * MUG_PRICE)
export const clampMugs = (mugs: number) => Math.min(MAX_MUGS, Math.max(1, mugs))
export const money = (value: number) => `${value.toFixed(2)} EUR`

/** What the form says until the visitor writes something else. */
export const suggestedFeedback = (total: number) => `The page says the payment failed, but my bank shows ${money(total)}.`

export type Crumb = { at: number, kind: string, text: string, tone?: 'warning' | 'error' }

// Seconds since the click on Pay.
export const CRUMBS: Crumb[] = [
  { at: 0.018, kind: 'query', text: 'SELECT * FROM carts WHERE id = ?' },
  { at: 0.052, kind: 'http', text: 'POST http://payments/charges' },
  { at: 3.001, kind: 'log', text: 'payments is slow: no answer after 3 s', tone: 'warning' },
  { at: 5.055, kind: 'error', text: 'PaymentTimeout', tone: 'error' },
]
export const FAILED_AT = 5.06
// The five seconds are shown faster than they were.
export const SPEED = 2.2

export const crumbsUntil = (seconds: number) => CRUMBS.filter(crumb => crumb.at <= seconds)

export type CodeLine = { no: number, text: string, tone?: 'thrown' | 'wrong' | 'fixed', note?: string }
export type Frame = { file: string, call: string, lines: CodeLine[] }

const POST_LINE = `    return $this->http->post('/charges', $order->toCharge(), timeout: 5.0);`
const CATCH_LINE = `} catch (ConnectTimeout $e) {`
const THROW_LINE = `    throw new PaymentTimeout('No answer from payments after 5.00 s');`

export const FRAMES: Frame[] = [
  {
    file: 'src/Payment/PaymentClient.php:64',
    call: 'PaymentClient::charge',
    lines: [
      { no: 61, text: POST_LINE },
      { no: 62, text: CATCH_LINE },
      { no: 63, text: `    $order->markAs('payment_failed');` },
      { no: 64, text: THROW_LINE, tone: 'thrown' },
      { no: 65, text: '}' },
    ],
  },
  {
    file: 'src/Http/CheckoutController.php:38',
    call: 'CheckoutController::store',
    lines: [
      { no: 36, text: 'public function store(Request $request): Response' },
      { no: 37, text: '{' },
      { no: 38, text: '    $order = $this->checkout->place($cart, $request->user());', tone: 'thrown' },
      { no: 39, text: '' },
      { no: 40, text: '    return response()->json($order, 201);' },
    ],
  },
  {
    file: 'public/index.php:17',
    call: '{main}',
    lines: [{ no: 17, text: '$app->handle(Request::capture());', tone: 'thrown' }],
  },
]

export const AS_IT_WAS: CodeLine[] = [
  { no: 61, text: POST_LINE },
  { no: 62, text: CATCH_LINE },
  { no: 63, text: `    $order->markAs('payment_failed');`, tone: 'wrong', note: 'nobody knows that yet' },
  { no: 64, text: THROW_LINE, tone: 'thrown', note: 'thrown here' },
  { no: 65, text: '}' },
]

export const FIXED: CodeLine[] = [
  { no: 61, text: POST_LINE },
  { no: 62, text: CATCH_LINE },
  { no: 63, text: `    $order->markAs('payment_unknown');`, tone: 'fixed' },
  { no: 64, text: '    CheckCharge::dispatch($order)->delay(10);', tone: 'fixed', note: 'ask payments again in 10 s' },
  { no: 65, text: THROW_LINE },
]
