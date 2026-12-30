// A small highlighter for the short samples of the site: comments, strings,
// keywords, keys, calls, numbers and the shell prompt. It needs no library, so the page
// stays light, and the server renders the same pieces as the browser.

export type CodeLang = 'sh' | 'env' | 'yaml' | 'rule' | 'config' | 'php' | 'phpFull' | 'js' | 'json' | 'ini' | 'python' | 'ruby' | 'go' | 'lua' | 'xml' | 'text'
export type CodeKind = 'comment' | 'string' | 'keyword' | 'prompt' | 'variable' | 'name' | 'number'
export type CodePiece = { text: string, kind?: CodeKind, isMarked?: boolean }
type Rule = [CodeKind, string]

const QUOTED = String.raw`'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"`
const HASH = String.raw`(?<![^\s])#[^\n]*`

const CALL: Rule = ['name', String.raw`\b[A-Za-z_]\w*(?=\()`]
const NUMBER: Rule = ['number', String.raw`\b\d[\d_]*(?:\.\d+)?\b`]
const LINE_START = String.raw`(?<=(?:^|\n)\s*)`
const YAML_KEY: Rule = ['keyword', String.raw`(?<=(?:^|\n)\s*(?:- )?)[\w./-]+(?=:(?:\s|$))`]
// 500, 6s, 1.0, true: a value that is no text.
const YAML_VALUE: Rule = ['number', String.raw`(?<=: )(?:true|false|null|\d[\w.]*)(?=\s|$)`]

const RULES: Record<CodeLang, Rule[]> = {
  // Flags, and settings in front of a command: `HTTP_ADDR=…`, `$env:HTTP_ADDR=…`.
  sh: [['comment', HASH], ['prompt', String.raw`(?<![^\n])\$ `], ['string', QUOTED], ['keyword', String.raw`(?<=\s)--?[A-Za-z][\w-]*|(?<![\w.])[A-Z][A-Z0-9_]+(?==)`]],
  env: [['comment', HASH], ['string', String.raw`(?<==)[^\s#]+`], ['keyword', String.raw`${LINE_START}[\w.-]+(?==)`]],
  yaml: [['comment', HASH], ['string', String.raw`${QUOTED}|https?://\S+`], YAML_KEY, YAML_VALUE],
  // The same, its addresses stay plain.
  config: [['comment', HASH], ['string', QUOTED], YAML_KEY, YAML_VALUE],
  // A proxy rule: the keys stand out, the JSON inside is plain.
  rule: [['keyword', String.raw`(?<=^\s*(?:- )?)\w+(?=:)`]],
  php: [['comment', String.raw`//[^\n]*`], ['string', QUOTED], ['keyword', String.raw`\b(?:use|new|return|function|fn|throw|catch|try|final|class|extends|implements|public|private|true|false|null)\b`], CALL, NUMBER],
  // PHP as an editor shows it, for code that is a picture: variables and names too.
  phpFull: [
    ['comment', String.raw`//[^\n]*`],
    ['string', QUOTED],
    ['variable', String.raw`\$\w+|\b(?:true|false|null)\b`],
    ['keyword', String.raw`\b(?:use|new|return|function|fn|throw|catch|final|class|extends|public|foreach|as|echo|string|array|void)\b`],
    ['name', String.raw`\b[A-Za-z_]\w*(?=\()|(?<=\bclass )\w+`],
  ],
  js: [['comment', String.raw`//[^\n]*`], ['string', QUOTED], ['keyword', String.raw`\b(?:const|let|import|from|as|async|await|new|return|true|false|null)\b`], CALL, NUMBER],
  json: [['string', QUOTED], ['number', String.raw`(?<=[:[,]\s*)(?:-?\d[\d.]*|true|false|null)\b`]],
  ini: [['comment', String.raw`(?<![^\n])[;#][^\n]*`], ['string', String.raw`(?<==)[^\s;]+`], ['keyword', String.raw`${LINE_START}[\w.]+(?=\s*=)`]],
  python: [['comment', HASH], ['string', QUOTED], ['keyword', String.raw`\b(?:from|import|def|return|with|as|for|in|if|None|True|False)\b`], CALL, NUMBER],
  lua: [['comment', String.raw`--[^\n]*`], ['string', QUOTED], ['keyword', String.raw`\b(?:return|function|local|if|then|else|elseif|end|for|in|do|or|and|not|true|false|nil)\b`], CALL, NUMBER],
  xml: [['string', String.raw`"[^"\n]*"?`], ['keyword', String.raw`(?<=</?)[\w:-]+`]],
  // A sentence to say to an agent.
  text: [],
  ruby: [['comment', HASH], ['string', QUOTED]],
  go: [['comment', String.raw`//[^\n]*`], ['string', `${QUOTED}|` + '`[^`]*`'], ['keyword', String.raw`\b(?:package|import|func|return|if|nil|defer|var|const|true|false)\b`], CALL, NUMBER],
}

/** Safari before 16.4 has no lookbehind and throws: the code is then of one colour. */
function patternOf(rules: Rule[]): RegExp | null {
  try {
    return new RegExp(rules.map(([kind, source]) => `(?<${kind}>${source})`).join('|'), 'gm')
  }
  catch {
    return null
  }
}

/** The code in pieces, in order; joined they are the code itself. */
export function codePieces(code: string, lang: CodeLang): CodePiece[] {
  const rules = RULES[lang]
  const pattern = rules.length ? patternOf(rules) : null
  if (!pattern) return [{ text: code }]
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

/** The pieces cut into the lines of the code; an empty line is an empty list. */
export function pieceRows(pieces: CodePiece[]): CodePiece[][] {
  const rows: CodePiece[][] = [[]]
  for (const { text, ...look } of pieces) {
    text.split('\n').forEach((part, i) => {
      if (i) rows.push([])
      if (part) rows.at(-1)!.push({ text: part, ...look })
    })
  }
  return rows
}

export const codeRows = (code: string, lang: CodeLang) => pieceRows(codePieces(code, lang))

/** The first `mark` in the code becomes a piece of its own: the words to look at. */
export function markPieces(pieces: CodePiece[], mark: string): CodePiece[] {
  const i = pieces.findIndex(p => p.text.includes(mark))
  if (i < 0) return pieces
  const { text, kind } = pieces[i]!
  const at = text.indexOf(mark)
  const split = [{ text: text.slice(0, at), kind }, { text: mark, kind, isMarked: true }, { text: text.slice(at + mark.length), kind }]
  return [...pieces.slice(0, i), ...split.filter(p => p.text), ...pieces.slice(i + 1)]
}

/** What the copy button takes: without the prompts. */
export const copyableCode = (code: string) => code.replace(/^\$ /gm, '')
