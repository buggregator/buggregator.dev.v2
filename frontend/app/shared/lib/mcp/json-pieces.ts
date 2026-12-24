import { codePieces, type CodePiece } from '../code/code-pieces.ts'

/**
 * An answer of a tool as highlighted JSON: names of fields as keywords. A
 * value of just «…» stands for a part left out and loses its quotes.
 */
export function jsonPieces(value: unknown): CodePiece[] {
  const pieces = codePieces(JSON.stringify(value, null, 2), 'json')
  return pieces.map((piece, i) => {
    if (piece.text === '"…"') return { text: '…' }
    return pieces[i + 1]?.text.startsWith(':') ? { ...piece, kind: 'keyword' } : piece
  })
}
