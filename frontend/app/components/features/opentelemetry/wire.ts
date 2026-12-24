// Three signals on their way from the app to the port: curves in a box of
// WIRE_WIDTH × height, and the dots that run along them.
import { SIGNALS, type Signal } from './otlp-path.ts'

export const WIRE_WIDTH = 132
const LANES = [0.22, 0.5, 0.78]
const DOTS_PER_LANE = 3
// A refused signal fades out on its way.
const LOST_AT = 0.6

export type WireLane = { signal: Signal, d: string, labelY: number }
export type WireDot = { key: string, signal: Signal, x: number, y: number, opacity: number }

export function wireLanes(height: number): WireLane[] {
  const end = height / 2
  return SIGNALS.map((signal, i) => {
    const y = LANES[i]! * height
    return { signal, d: `M0 ${y} C 70 ${y}, 60 ${end}, ${WIRE_WIDTH} ${end}`, labelY: y + (i === 2 ? 20 : -10) }
  })
}

const bezier = (a: number, b: number, c: number, d: number, t: number) =>
  (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t ** 2 * c + t ** 3 * d
const round = (n: number) => Math.round(n * 100) / 100

/** The dots at `time`, in rounds: 0 and 1 are the same picture. */
export function wireDots(time: number, height: number, isArriving: boolean): WireDot[] {
  return SIGNALS.flatMap((signal, i) => Array.from({ length: DOTS_PER_LANE }, (_, k) => {
    const progress = (time + k / DOTS_PER_LANE + i * 0.11) % 1
    const t = isArriving ? progress : progress * LOST_AT
    const y = LANES[i]! * height
    return {
      key: `${signal}-${k}`,
      signal,
      x: round(bezier(0, 70, 60, WIRE_WIDTH, t)),
      y: round(bezier(y, y, height / 2, height / 2, t)),
      opacity: isArriving ? 1 : round(Math.max(0, 1 - progress * 1.05)),
    }
  }))
}
