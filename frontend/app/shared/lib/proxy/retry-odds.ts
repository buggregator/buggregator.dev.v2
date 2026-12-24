// «One call in five fails»: 100 orders, each with its own luck for three
// tries. The luck is drawn once from a seed, so the server and the browser
// draw the same, and moving the slider changes only the odds.

export type OrderResult = 'paid' | 'retried' | 'lost'
export const TRIES = 3

/** `count` orders, a number from 0 to 1 for each try (Lehmer generator). */
export function drawLuck(seed: number, count: number): number[][] {
  let state = seed
  const next = () => (state = (state * 48271) % 2147483647) / 2147483647
  return Array.from({ length: count }, () => Array.from({ length: TRIES }, next))
}

/** What happens to each order when a rule breaks `percent` % of the calls. */
export function orderResults(luck: number[][], percent: number, retries: number): OrderResult[] {
  return luck.map((tries) => {
    const good = tries.findIndex(x => x >= percent / 100)
    if (good === 0) return 'paid'
    return good > 0 && good <= retries ? 'retried' : 'lost'
  })
}

export function countResults(results: OrderResult[]): Record<OrderResult, number> {
  const counts = { paid: 0, retried: 0, lost: 0 }
  for (const r of results) counts[r]++
  return counts
}
