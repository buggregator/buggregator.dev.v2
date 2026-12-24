import { codePieces, type CodeKind, type CodePiece } from '../code/code-pieces.ts'
import { htmlPieces } from '../email/mail-html.ts'

// A whole page for the editor: its tags, and inside them its style and its script.
const KIND_OF = { tag: 'keyword', attribute: 'name', value: 'string' } as const satisfies Record<string, CodeKind>
const BODY = /(?<=<(style|script)\b[^>]*>)[\s\S]+?(?=<\/\1>)/gi
// A property, then a colour or a number with its unit.
const CSS = /(?<property>[\w-]+)(?=:\s)|(?<value>#[\da-f]{3,8}\b|(?<![\w.])\d[\d.]*(?:px|em|rem|%|s|ms|fr)?)/gi

function cssPieces(css: string): CodePiece[] {
  const pieces: CodePiece[] = []
  let at = 0
  for (const match of css.matchAll(CSS)) {
    if (match.index > at) pieces.push({ text: css.slice(at, match.index) })
    pieces.push({ text: match[0], kind: match.groups!.property ? 'keyword' : 'number' })
    at = match.index + match[0].length
  }
  if (at < css.length) pieces.push({ text: css.slice(at) })
  return pieces
}

const markup = (html: string): CodePiece[] => htmlPieces(html).map(({ text, kind }) => kind ? { text, kind: KIND_OF[kind] } : { text })

/** The source of a page in pieces for highlighting; joined they are the source itself. */
export function pagePieces(html: string): CodePiece[] {
  const pieces: CodePiece[] = []
  let at = 0
  for (const match of html.matchAll(BODY)) {
    pieces.push(...markup(html.slice(at, match.index)))
    pieces.push(...(match[1]!.toLowerCase() === 'style' ? cssPieces(match[0]) : codePieces(match[0], 'js')))
    at = match.index + match[0].length
  }
  return [...pieces, ...markup(html.slice(at))]
}
