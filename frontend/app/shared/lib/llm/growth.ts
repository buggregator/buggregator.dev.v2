// How a chat grows: every call sends all earlier messages again.

/** Tokens of one call: sent to the model, answered by it. */
export type GrowthCall = [input: number, output: number]

/** Tokens of the first `count` calls: the text itself, all that was sent, and how many times. */
export function growthTotals(calls: GrowthCall[], count: number) {
  const once = calls[count - 1]![0]
  const sent = calls.slice(0, count).reduce((sum, [input]) => sum + input, 0)
  return { once, sent, times: sent / once }
}

export type GrowthBar = {
  number: number
  x: number
  // Sent before, sent again. The new part stands on it.
  again: { y: number, height: number }
  fresh: { y: number, height: number }
  label: { x: number, y: number, anchor: 'middle' | 'end', text: string }
  hasNumber: boolean
}

const AXIS = 20
const SCALE_ROOM = 26
const SCALE_MAX = 780
const LAST_BARS = 2

export function growthBars(calls: GrowthCall[], box: { width: number, height: number, gap: number, isCompact: boolean }) {
  const barWidth = (box.width - box.gap * (calls.length - 1)) / calls.length
  const size = (tokens: number) => (tokens / SCALE_MAX) * (box.height - SCALE_ROOM)
  const floor = box.height - AXIS

  const bars = calls.map(([input], i): GrowthBar => {
    const before = i ? calls[i - 1]![0] + calls[i - 1]![1] : 0
    // At least 3 tokens high: the thinnest part stays visible.
    const fresh = size(Math.max(3, input - before))
    const all = size(input)
    const x = i * (barWidth + box.gap)
    const isLast = i >= calls.length - LAST_BARS
    return {
      number: i + 1,
      x,
      again: { y: floor - all + fresh, height: Math.max(0, all - fresh) },
      fresh: { y: floor - all, height: fresh },
      label: { x: x + (isLast ? barWidth : barWidth / 2), y: floor - 8 - all, anchor: isLast ? 'end' : 'middle', text: String(input) },
      hasNumber: !box.isCompact || i === 0 || (i + 1) % 5 === 0,
    }
  })
  return { bars, barWidth }
}
