// Texts of a request body on /features/http-dumps: what changed, which parts
// are marked, and where its lines may break.

export const byteLength = (text: string) => new TextEncoder().encode(text).length

/** «166 bytes, as captured» or «168 bytes, +2». */
export function sizeText(text: string, captured: string): string {
  const size = byteLength(text)
  const more = size - byteLength(captured)
  return `${size} bytes, ${more === 0 ? 'as captured' : `${more > 0 ? '+' : '−'}${Math.abs(more)}`}`
}

const isNumberPart = (char: string | undefined) => char !== undefined && /[\d.]/.test(char)

/** The one stretch that differs; a changed number is given whole. Null: no change. */
export function changedPart(from: string, to: string): { removed: string, added: string } | null {
  if (from === to) return null
  const shorter = Math.min(from.length, to.length)
  let start = 0
  while (start < shorter && from[start] === to[start]) start++
  let end = 0
  while (end < shorter - start && from.at(-1 - end) === to.at(-1 - end)) end++
  while (start > 0 && isNumberPart(from[start - 1]) && isNumberPart(from[start] ?? to[start])) start--
  while (end > 0 && isNumberPart(from.at(-end)) && isNumberPart(from.at(-end - 1))) end--
  return { removed: from.slice(start, from.length - end), added: to.slice(start, to.length - end) }
}

const LONGEST_SHOWN = 45

const WHITE_SPACE: Array<[RegExp, string]> = [[/^ +$/, 'space'], [/^\n+$/, 'line break'], [/^\t+$/, 'tab']]

/** A changed part in words the eye can catch: white space has a name. */
export function visiblePart(part: string): string {
  const name = WHITE_SPACE.find(([pattern]) => pattern.test(part))?.[1]
  if (name) return part.length === 1 ? `a ${name}` : `${part.length} ${name}s`
  if (/^\s+$/.test(part)) return 'white space'
  return part.length > LONGEST_SHOWN ? `${part.slice(0, LONGEST_SHOWN)}…` : part
}

export type BodyPiece = { text: string, kind?: 'mark' | 'order' }

/** A text with ⟦marked⟧ parts in pieces; an order number is one piece, so it stays on one line. */
export function bodyPieces(text: string): BodyPiece[] {
  return text.split(/(⟦[^⟧]*⟧|NW-\d+)/).filter(Boolean).map((piece) => {
    if (piece.startsWith('⟦')) return { text: piece.slice(1, -1), kind: 'mark' }
    return /^NW-\d+$/.test(piece) ? { text: piece, kind: 'order' } : { text: piece }
  })
}

export const withoutMarks = (text: string) => text.replace(/[⟦⟧]/g, '')

/**
 * How many characters a line of the body field takes, at most `max`, so that
 * no order number is cut in two. A text field cannot keep words together, but
 * its font is monospaced and its lines break at any character: it can be told
 * a narrower line. No such width: `max`.
 */
export function wholeOrderColumns(text: string, max: number): number {
  const orders = text.split('\n').flatMap(line =>
    [...line.matchAll(/NW-\d+/g)].map(({ index, 0: order }) => [index, index + order.length - 1] as const))
  for (let columns = max; columns > max / 2; columns--) {
    if (orders.every(([first, last]) => Math.floor(first / columns) === Math.floor(last / columns))) return columns
  }
  return max
}
