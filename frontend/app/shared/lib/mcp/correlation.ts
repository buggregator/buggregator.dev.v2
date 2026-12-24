// The time line of `debug_correlate`: where each signal stands on it.

export type SignalKind = 'transaction' | 'span' | 'log' | 'exception' | 'mail'
export type MatchedBy = 'anchor' | 'trace' | 'time'
export type Signal = {
  // From the starting point; negative: before it.
  offsetMs: number
  kind: SignalKind
  title: string
  matchedBy: MatchedBy
  failed: boolean
  durationMs: number
  isCause?: boolean
}
export type PlacedSignal = Signal & { time: string, left: number, width: number }

// A bar never reaches the edge: the mark of a moment there needs its room.
const TRACK_PERCENT = 97

export const seconds = (ms: number) => `${(ms / 1000).toFixed(2)} s`

/** Times from the first signal, bars in percent of the whole time line. */
export function placeSignals(signals: Signal[]): PlacedSignal[] {
  const start = Math.min(...signals.map(s => s.offsetMs))
  const end = Math.max(...signals.map(s => s.offsetMs + s.durationMs))
  const percent = (ms: number) => ms / (end - start) * TRACK_PERCENT
  return signals.map(s => ({
    ...s,
    time: seconds(s.offsetMs - start),
    left: percent(s.offsetMs - start),
    width: percent(s.durationMs),
  }))
}
