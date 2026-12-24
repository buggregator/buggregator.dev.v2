// PHP in the colours of the app's code window: more kinds than the samples of
// page/CodeSample.vue have. Enough for the files of this page, one line at a time.
export type PhpKind = 'keyword' | 'variable' | 'string' | 'call' | 'type'
export type PhpToken = { text: string, kind?: PhpKind }

const TOKENS = new RegExp([
  String.raw`(?<string>'[^']*'|"[^"]*")`,
  String.raw`(?<type>\bself\b)`,
  String.raw`(?<keyword><\?php|\b(?:namespace|use|final|class|private|public|const|function|fn|foreach|as|return|new|require|echo|array|string|int|void)\b)`,
  String.raw`(?<call>\b[a-zA-Z_]\w*(?=\())`,
  String.raw`(?<variable>\$\w+|\b[A-Z_]{2,}\b|\b\d+\b)`,
].join('|'), 'g')

/** The line in pieces, in order; joined they are the line itself. */
export function phpTokens(line: string): PhpToken[] {
  const tokens: PhpToken[] = []
  let at = 0
  for (const match of line.matchAll(TOKENS)) {
    if (match.index > at) tokens.push({ text: line.slice(at, match.index) })
    const kind = Object.entries(match.groups!).find(([, text]) => text !== undefined)![0] as PhpKind
    tokens.push({ text: match[0], kind })
    at = match.index + match[0].length
  }
  if (at < line.length) tokens.push({ text: line.slice(at) })
  return tokens
}
