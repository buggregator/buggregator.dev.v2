import type { CallId, Destination, Lock } from '../shared/lib/dumps/hero.ts'
import type { ReceiptState } from '../shared/lib/dumps/receipts.ts'
import type { Access } from '../shared/lib/dumps/tree.ts'

// The words and the recorded data of /features/dumps (design #12112). One PHP
// page of the shop, called with and without VAR_DUMPER_FORMAT=server, and its
// Ray events, all sent to 2.23.0. Both answers and the dumped order are in
// mocks/dumps-feature.json.

export type CodeRow = { no: number, text: string }

const rowsFrom = (first: number, code: string): CodeRow[] => code.split('\n').map((text, i) => ({ no: first + i, text }))

// --- Hero -------------------------------------------------------------------

export const DESTINATIONS: Array<{ value: Destination, label: string }> = [
  { value: 'answer', label: 'The answer' },
  { value: 'buggregator', label: 'Buggregator' },
]

export const CALLS: Array<{ id: CallId, label: string, code: string }> = [
  { id: 'dump', label: 'dump()', code: 'dump($order);' },
  { id: 'table', label: 'ray()->table()', code: 'ray()->table($order->prices(), $order->number);' },
  { id: 'color', label: 'ray()->red()', code: 'ray($order->status->value)->red();' },
  { id: 'pause', label: 'ray()->pause()', code: 'ray()->pause();' },
]

export const CALL_LINE = 11

/** The controller with the picked call on line 11. */
export const controllerRows = (code: string) => rowsFrom(5, `final class OrderController
{
    public function show(string $number): array
    {
        $order = $this->orders->find($number);

        ${code}

        return $order->toArray();
    }`)

// `code` and **bold** are drawn by RichText.
export const STORY_ANSWER = 'You write `dump($order)` to look at order NW-20418. The shop app asks for JSON and gets **24,990 bytes** of HTML instead of 80. It cannot read that.'
export const STORIES: Record<Exclude<CallId, 'pause'>, string> = {
  dump: 'The same line, the same dump. The app gets its **80 bytes**, and the order is in Buggregator, as a tree.',
  table: '`ray()->table()` puts the prices in rows. The app sees nothing of it.',
  color: 'A colour finds the one value you wait for. Here is why the shop says “failed”.',
}
export const PAUSE_STORIES: Record<Lock, string> = {
  paused: 'The script waits. The app has no answer yet: press **Continue** in Buggregator.',
  continued: 'The script went on, and the app has its order.',
  stopped: 'Stopped. The script ended on line 11.',
}

/** What the card of a pause says in the app. */
export const LOCK_TEXTS: Record<Lock, string> = {
  paused: 'Paused. Continue or stop the script.',
  continued: 'Continued. The script went on.',
  stopped: 'Stopped. The script was told to stop.',
}

export const ORDER = { number: 'NW-20418', total: '84.50', currency: 'EUR', status: 'payment_failed' }

export const PRICES: Array<[string, string]> = [
  ['Stoneware mug × 2', '28.00'],
  ['Brass table lamp', '42.00'],
  ['Beeswax candle', '10.00'],
  ['Delivery', '4.50'],
  ['Total', '84.50'],
]

// --- The tree ---------------------------------------------------------------

export const ACCESS_LEGEND: Array<{ access: Access, sign: string, label: string, text: string }> = [
  { access: 'public', sign: '+', label: 'Public', text: 'anyone can read it' },
  { access: 'protected', sign: '#', label: 'Protected', text: 'this class and its children' },
  { access: 'private', sign: '−', label: 'Private', text: 'only this class' },
]

// --- measure() --------------------------------------------------------------

/** Milliseconds and bytes of the three `measure` events of Checkout.php. */
export const MEASURES = [
  { line: 12, total: 20.5, sinceLast: 20.5, memory: 2097152 },
  { line: 15, total: 5045.8, sinceLast: 5025.3, memory: 2097152 },
  { line: 18, total: 5140.2, sinceLast: 94.4, memory: 2097152 },
]

/** The code between two calls of measure(); the time stands after each part. */
export const CHECKOUT_PARTS: CodeRow[][] = [
  rowsFrom(9, `        ray()->measure();
        $order = $this->orders->find($number);
`),
  rowsFrom(12, `        ray()->measure();
        $answer = $this->payments->charge($order);
`),
  rowsFrom(15, `        ray()->measure();
        $this->orders->save($order, $answer);
`),
  rowsFrom(18, '        ray()->measure();'),
]

// --- pause() ----------------------------------------------------------------

export const RECEIPTS = ['NW-20416', 'NW-20417', 'NW-20418']

export const RECEIPTS_CODE = `foreach (['NW-20416', 'NW-20417', 'NW-20418'] as $number) {
    ray("Next receipt: $number");
    ray()->pause();

    echo "sent $number\\n";
}`

export const RECEIPT_LABELS: Record<ReceiptState, string> = {
  sent: 'sent',
  next: 'waits for you',
  waiting: 'waits',
  unsent: 'not sent',
}

// --- Kinds of ray() ---------------------------------------------------------

export type RayKindId = 'exception' | 'table' | 'color' | 'count' | 'html'

export const RAY_KINDS: Array<{ id: RayKindId, label: string, code: string, text: string }> = [
  { id: 'exception', label: 'An exception', code: 'ray()->exception($e);', text: 'The message, the stack and the code around the line.' },
  { id: 'table', label: 'A table', code: 'ray()->table($prices, \'NW-20418\');', text: 'Keys on the left, values on the right.' },
  { id: 'color', label: 'A colour', code: 'ray(\'Receipt sent\')->green();\nray(\'payment_failed\')->red();', text: 'Mark the ones you are waiting for.' },
  { id: 'count', label: 'A counter', code: 'foreach ($attempts as $a) {\n    ray()->count(\'retry\');\n}', text: 'How often a line really runs.' },
  { id: 'html', label: 'HTML', code: 'ray()->html(\'<b>84.50 EUR</b>, <i>payment failed</i>\');', text: 'Shown as a page, not as text.' },
]

export const EXCEPTION = {
  type: 'RuntimeException',
  message: 'No answer from the payment provider after 5.00 s',
  method: 'charge',
  line: 4,
  code: 'function charge() {\n    throw new RuntimeException(\'No answer from the payment provider after 5.00 s\');\n}',
}

export const COUNTS = ['Called `retry` 1 time.', 'Called `retry` 2 times.', 'Called `retry` 3 times.']
