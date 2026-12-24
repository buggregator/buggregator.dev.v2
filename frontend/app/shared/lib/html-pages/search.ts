// The search of Buggregator over sent pages: every word, in any order and any
// case, in the title or the visible text. Compared with 2.23.0 on 14 queries (#12111).

export const queryWords = (query: string) => query.toLowerCase().split(/\s+/).filter(Boolean)

export function isFound(page: { title: string, text: string }, words: readonly string[]) {
  const text = `${page.title} ${page.text}`.toLowerCase()
  return words.every(word => text.includes(word))
}

export type HitPiece = { text: string, isHit: boolean }

/** The text in pieces, the found words apart; joined they are the text itself. */
export function hitPieces(text: string, words: readonly string[]): HitPiece[] {
  if (!words.length) return [{ text, isHit: false }]
  const pattern = words.map(word => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')
  return text.split(new RegExp(`(${pattern})`, 'gi'))
    .map((piece, i) => ({ text: piece, isHit: i % 2 === 1 }))
    .filter(piece => piece.text)
}
