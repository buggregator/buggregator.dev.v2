// The two loops of Cart->total on their own: what each pass of the second one
// reads, with and without `unset($price)` between them.
export type Row = { name: string, icon: 'mug' | 'lamp' | 'candle', cents: number }
export type Pass = { added: number, prices: number[] }

export const DELIVERY = 450
export const ROWS: Row[] = [
  { name: 'Mugs', icon: 'mug', cents: 2800 },
  { name: 'Lamp', icon: 'lamp', cents: 4200 },
  { name: 'Candle', icon: 'candle', cents: 1000 },
]

export function sumPasses(cents: number[], isUnset: boolean): Pass[] {
  const prices = [...cents]
  return prices.map((_, i) => {
    // $price is still the last row, so taking a row writes into it.
    if (!isUnset) prices[prices.length - 1] = prices[i]!
    return { added: prices[i]!, prices: [...prices] }
  })
}

export const totalOf = (passes: Pass[]) => passes.reduce((sum, pass) => sum + pass.added, DELIVERY)
export const euros = (cents: number) => (cents / 100).toFixed(2)
