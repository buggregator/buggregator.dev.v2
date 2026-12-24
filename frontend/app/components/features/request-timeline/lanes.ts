// One request on a time scale: a lane per kind, a bar or a dot per item.

/** `repeat`: the ×N block; `added`: it has just come in. */
export type BarTone = 'repeat' | 'failed' | 'warning' | 'added'

/** Without a duration an item is a dot: a log line, an error, a mail. */
export type LaneBar = { id: string, startMs: number, durationMs: number, tone?: BarTone, text?: string, title?: string }

/** `count`: when the lane stands for more items than it draws. */
export type Lane = { name: string, bars: LaneBar[], count?: number }

/** A part of the whole in CSS percent, short enough to be the same in the server's HTML and in the browser. */
export const percent = (part: number, whole: number) => `${Number((part / whole * 100).toFixed(3))}%`

/** Five marks under a scale from 0 to `endMs`. */
export const axisMarks = (endMs: number) => [0, 0.25, 0.5, 0.75, 1].map(k => ({ left: `${k * 100}%`, label: `${Math.round(endMs * k)} ms` }))
