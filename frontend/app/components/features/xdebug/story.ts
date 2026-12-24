import { fileName, type Pause } from './debugger.ts'

// What the bar above the window says. **bold** and `code`: see page/RichLine.vue.
export type Ending = 'finished' | 'released' | 'stopped' | 'timed-out'

const ENDINGS: Record<Ending, string> = {
  'finished': 'The script ran to the end. Set a breakpoint and start again.',
  'released': 'The script ran on without you. The card is charged 116.50.',
  'stopped': 'The script ended here. The lines after it never ran.',
  'timed-out': 'Ten minutes without a command: the script was released.',
}

// The six pauses from the sum on: the bug.
export const SUM_LINE = { file: '/app/src/Cart.php', line: 15 }
const SUM = [
  'Order NW-20418 costs 84.50. This code charges 116.50. The script is paused before the sum: **step over** and watch the candle on the receipt.',
  '`$total` starts with the delivery, 4.50. Step over once more.',
  '**The candle now costs 28.00.** Nothing on this line changed it. The loop did, when it took the first row.',
  'Now the candle costs 42.00, as much as the lamp. The loop writes every row into it.',
  'The last row should add 10.00. It adds 42.00.',
  '28.00 + 42.00 + 42.00 + 4.50 = **116.50**. The first loop left `$price` pointing at the candle.',
]

const LINES: Record<string, string> = {
  'CheckoutController.php:17': 'Checkout starts. The next line reads the order from the database.',
  'Carts.php:13': 'You are inside `Carts->pricesOf`. It reads the prices of the order.',
  'Carts.php:14': 'The query is ready. This line runs it.',
  'Carts.php:16': 'This line returns three prices, still as text: "28.00", "42.00", "10.00".',
  'CheckoutController.php:18': '`$prices` has three rows. Step into, and you are in `Cart->total`.',
  'Cart.php:11': 'The first loop turns every price into cents. Note the `&`.',
  'Cart.php:12': '`$price` is a reference: writing to it writes into `$prices`.',
  'Cart.php:25': 'You are inside `Cart->cents`. Step out to get back to the loop.',
  'CheckoutController.php:20': '**$total is 11650.** The next line charges the card.',
  'Payments.php:9': 'This line charges 116.50 instead of 84.50.',
  'Payments.php:11': 'The payment is done.',
  'CheckoutController.php:21': 'The card is charged. The receipt is next.',
  'Mailer.php:9': 'The receipt goes out with the wrong sum.',
  'Mailer.php:10': 'The mail is sent.',
  'CheckoutController.php:23': 'Everything has run. The answer goes back to the browser.',
  'index.php:11': 'The last line: the script prints the answer.',
}

export function storyLine(pauses: Pause[], at: number, ending: Ending | null): string {
  if (ending) return ENDINGS[ending]
  const sum = at - pauses.findIndex(p => p.file === SUM_LINE.file && p.line === SUM_LINE.line)
  return SUM[sum] ?? LINES[`${fileName(pauses[at]!.file)}:${pauses[at]!.line}`] ?? ''
}
