// A small highlighter for the short samples of the feature pages: comments,
// strings, keywords and the shell prompt. It needs no library, so the page
// stays light, and the server renders the same pieces as the browser.

export type CodeLang = 'sh' | 'env' | 'yaml' | 'rule' | 'php' | 'js' | 'json' | 'ini' | 'python' | 'go' | 'text'
export type CodeKind = 'comment' | 'string' | 'keyword' | 'prompt'
export type CodePiece = { text: string, kind?: CodeKind }

const QUOTED = String.raw`'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"`
const HASH = String.raw`(?<![^\s])#[^\n]*`

const RULES: Record<CodeLang, Array<[CodeKind, string]>> = {
  sh: [['comment', HASH], ['prompt', String.raw`(?<![^\n])\$ `], ['string', QUOTED]],
  env: [['comment', HASH], ['string', String.raw`(?<==)[^\s#]+`]],
  yaml: [['comment', HASH], ['string', String.raw`${QUOTED}|https?://\S+`]],
  // A proxy rule: the keys stand out, the JSON inside is plain.
  rule: [['keyword', String.raw`(?<=^\s*(?:- )?)\w+(?=:)`]],
  php: [['comment', String.raw`//[^\n]*`], ['string', QUOTED], ['keyword', String.raw`\b(?:use|new|return|function|fn|throw|catch|final|class|extends|public)\b`]],
  js: [['comment', String.raw`//[^\n]*`], ['string', QUOTED], ['keyword', String.raw`\b(?:const|let|import|from|async|await|new|return)\b`]],
  json: [['string', QUOTED]],
  ini: [['comment', String.raw`(?<![^\n])[;#][^\n]*`], ['string', String.raw`(?<==)[^\s;]+`]],
  python: [['comment', HASH], ['string', QUOTED], ['keyword', String.raw`\b(?:from|import|def|return|with|as|for|in|if|None|True|False)\b`]],
  go: [['comment', String.raw`//[^\n]*`], ['string', `${QUOTED}|` + '`[^`]*`'], ['keyword', String.raw`\b(?:package|import|func|return|if|nil|defer|var|const)\b`]],
  // Output of a program: nothing to highlight.
  text: [],
}

/** The code in pieces, in order; joined they are the code itself. */
export function codePieces(code: string, lang: CodeLang): CodePiece[] {
  const rules = RULES[lang]
  if (!rules.length) return code ? [{ text: code }] : []
  const pattern = new RegExp(rules.map(([kind, source]) => `(?<${kind}>${source})`).join('|'), 'gm')
  const pieces: CodePiece[] = []
  let at = 0
  for (const match of code.matchAll(pattern)) {
    if (match.index > at) pieces.push({ text: code.slice(at, match.index) })
    const kind = rules.find(([k]) => match.groups?.[k] !== undefined)?.[0]
    pieces.push({ text: match[0], kind })
    at = match.index + match[0].length
  }
  if (at < code.length) pieces.push({ text: code.slice(at) })
  return pieces
}

/** What the copy button takes: without the prompts. */
export const copyableCode = (code: string) => code.replace(/^\$ /gm, '')
