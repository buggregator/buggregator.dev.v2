// Numbers as the LLM calls page of the app shows them.

export const formatCount = (value: number | null) => (value === null ? '–' : value.toLocaleString('en-US'))

/** Two digits that matter, however small the price: ≈$0.00028. */
export function formatCost(usd: number | null): string {
  if (usd === null) return 'no price'
  if (usd >= 0.01) return `≈$${usd.toFixed(3)}`
  return `≈$${usd.toFixed(Math.max(4, 1 - Math.floor(Math.log10(usd))))}`
}

export function formatMs(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)} ms`
  return `${(ms / 1000).toFixed(ms < 10_000 ? 2 : 1)} s`
}
