// The queue every webhook has of its own (2.23.0): 8 events in work, 1,024 waiting.
export const WORKERS = 8
export const QUEUE_SIZE = 1024
export const PLACES = WORKERS + QUEUE_SIZE

/**
 * Where `events` are when their address is down. A drawing: it leaves out
 * the few that give up meanwhile and free their place.
 */
export function queueOf(events: number) {
  const working = Math.min(WORKERS, events)
  const waiting = Math.min(QUEUE_SIZE, events - working)
  return { working, waiting, dropped: events - working - waiting }
}

export type GridBlock = { x: number, y: number, width: number, height: number }

/** The first `count` places of a grid as rectangles: whole rows and a part of one. */
export function filledBlocks(count: number, columns: number): GridBlock[] {
  const rows = Math.floor(count / columns)
  return [
    { x: 0, y: 0, width: columns, height: rows },
    { x: 0, y: rows, width: count % columns, height: 1 },
  ].filter(b => b.width && b.height)
}
