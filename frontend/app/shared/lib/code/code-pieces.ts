// A small highlighter for the short samples of the feature pages: comments,
// strings, keywords and the shell prompt. It needs no library, so the page
// stays light, and the server renders the same pieces as the browser.

export type CodeLang = 'sh' | 'env' | 'yaml' | 'rule' | 'config' | 'php' | 'phpFull' | 'js' | 'json' | 'ini' | 'python' | 'ruby' | 'go'
export type CodeKind = 'comment' | 'string' | 'keyword' | 'prompt' | 'variable' | 'name'
export type CodePiece = { text: string, kind?: CodeKind, isMarked?: boolean }

const QUOTED = String.raw`'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"`
const HASH = String.raw`(?<![^\s])#[^\n]*`

const RULES: Record<CodeLang, Array<[CodeKind, string]>> = {
  sh: [['comment', HASH], ['prompt', String.raw`(?<![^\n])\$ `], ['string', QUOTED]],
  env: [['comment', HASH], ['string', String.raw`(?<==)[^\s#]+`]],
  yaml: [['comment', HASH], ['string', String.raw`${QUOTED}|https?://\S+`]],
  // YAML whose keys stand out, with its comments and strings.
  config: [['comment', HASH], ['string', QUOTED], ['keyword', String.raw`(?<=(?:^|\n)\s*(?:- )?)\w+(?=:)`]],
  // A proxy rule: the keys stand out, the JSON inside is plain.
  rule: [['keyword', String.raw`(?<=^\s*(?:- )?)\w+(?=:)`]],
  php: [['comment', String.raw`//[^\n]*`], ['string', QUOTED], ['keyword', String.raw`\b(?:use|new|return|function|fn|throw|catch|final|class|extends|implements|public|private)\b`]],
  // PHP as an editor shows it, for code that is a picture: variables and names too.
  phpFull: [
    ['comment', String.raw`//[^\n]*`],
    ['string', QUOTED],
    ['variable', String.raw`\$\w+|\b(?:true|false|null)\b`],
    ['keyword', String.raw`\b(?:use|new|return|function|fn|throw|catch|final|class|extends|public|foreach|as|echo|string|array|void)\b`],
    ['name', String.raw`\b[A-Za-z_]\w*(?=\()|(?<=\bclass )\w+`],
  ],
  js: [['comment', String.raw`//[^\n]*`], ['string', QUOTED], ['keyword', String.raw`\b(?:const|let|import|from|async|await|new|return)\b`]],
  json: [['string', QUOTED]],
  ini: [['comment', String.raw`(?<![^\n])[;#][^\n]*`], ['string', String.raw`(?<==)[^\s;]+`]],
  python: [['comment', HASH], ['string', QUOTED], ['keyword', String.raw`\b(?:from|import|def|return|with|as|for|in|if|None|True|False)\b`]],
  ruby: [['comment', HASH], ['string', QUOTED]],
  go: [['comment', String.raw`//[^\n]*`], ['string', `${QUOTED}|` + '`[^`]*`'], ['keyword', String.raw`\b(?:package|import|func|return|if|nil|defer|var|const)\b`]],
}

/** The code in pieces, in order; joined they are the code itself. */
export function codePieces(code: string, lang: CodeLang): CodePiece[] {
  const rules = RULES[lang]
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
