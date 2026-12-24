export type Point = { x: number, y: number }
// A wire between two cards: it leaves and arrives level.
export type Wire = { from: Point, to: Point }

const middle = ({ from, to }: Wire) => (from.x + to.x) / 2

export function wirePath(wire: Wire) {
  const { from, to } = wire
  const m = middle(wire)
  return `M${from.x} ${from.y}C${m} ${from.y} ${m} ${to.y} ${to.x} ${to.y}`
}

/** A point of the same curve; `part` from 0 to 1. */
export function pointOn(wire: Wire, part: number): Point {
  const { from, to } = wire
  const m = middle(wire)
  const bezier = (a: number, b: number, c: number, d: number) =>
    (1 - part) ** 3 * a + 3 * (1 - part) ** 2 * part * b + 3 * (1 - part) * part ** 2 * c + part ** 3 * d
  return { x: bezier(from.x, m, m, to.x), y: bezier(from.y, from.y, to.y, to.y) }
}
