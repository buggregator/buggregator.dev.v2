import type { Pause } from './debugger'

// The receipt beside the code: what App\Cart->total holds at a pause.
export const RIGHT_TOTAL = '84.50'
const DELIVERY = 450
const CANDLE_PRICE = '10.00'

export type ReceiptRow = {
  name: string
  price: string
  // The right price, when the code has written another one over it.
  was?: string
  // Already in $total.
  isAdded: boolean
  // $price is a reference to this row.
  isPointedAt: boolean
}
export type Receipt = { rows: ReceiptRow[], total: string | null, isWrong: boolean }

const euros = (cents: number) => (cents / 100).toFixed(2)
const cartFrame = (pause: Pause) => pause.frames.find(frame => frame.where === 'App\\Cart->total')

/** The receipt at a pause; null while the cart is not loaded. */
export function receiptAt(pauses: Pause[], at: number): Receipt | null {
  // After the sum the cart is gone from the stack: its last state stays.
  const index = pauses.findLastIndex((pause, i) => i <= at && cartFrame(pause))
  if (index < 0) return null
  const { variables } = cartFrame(pauses[index]!)!
  const variable = (name: string) => variables.find(v => v.name === name)

  const prices = variable('$prices')?.children ?? []
  const total = variable('$total')
  const cents = total?.type === 'int' ? Number(total.value) : null
  const pointed = pointedRow(pauses, index)

  let sum = DELIVERY
  const rows = prices.map((price, i): ReceiptRow => {
    const shown = price.type === 'int' ? euros(Number(price.value)) : price.value!
    const isWrong = i === prices.length - 1 && shown !== CANDLE_PRICE
    sum += Number(price.value)
    return { name: price.name, price: shown, was: isWrong ? CANDLE_PRICE : undefined, isAdded: cents !== null && cents >= sum, isPointedAt: pointed === i }
  })
  return { rows, total: cents === null ? null : euros(cents), isWrong: cents !== null && cents > Number(RIGHT_TOTAL) * 100 }
}

// The first loop (lines 11–13) takes one row after another by reference; the
// reference stays on the last one.
function pointedRow(pauses: Pause[], index: number): number {
  return pauses.slice(0, index + 1).filter(p => p.file.endsWith('/Cart.php') && p.line === 12).length - 1
}
