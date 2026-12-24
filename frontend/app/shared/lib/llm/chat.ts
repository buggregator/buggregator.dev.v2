// A chat with a model as Buggregator puts it together: one turn is one call.

export type ToolCall = { name: string, args: string }

export type Turn = {
  number: number
  link: 'first' | 'next' | 'retry'
  status: number
  error: string
  input: number | null
  output: number | null
  cost: number | null
  ms: number
  finish: string
  // New in this call: the customer's messages and the results of tools.
  user: string[]
  results: string[]
  // The answer: tools the model asks for, or text.
  tools: ToolCall[]
  text: string[]
}

export type SentMessage = { role: 'system' | 'user' | 'assistant' | 'tool', text: string }

export function chatTotals(turns: Turn[]) {
  const sum = (pick: (t: Turn) => number | null) => turns.reduce((all, t) => all + (pick(t) ?? 0), 0)
  return {
    calls: turns.length,
    failed: turns.filter(t => t.error).length,
    input: sum(t => t.input),
    output: sum(t => t.output),
    cost: sum(t => t.cost),
  }
}

/** All messages the app sent with a call: the whole chat so far. */
export function sentMessages(turns: Turn[], number: number, system: string): SentMessage[] {
  const messages: SentMessage[] = [{ role: 'system', text: system }]
  for (const turn of turns) {
    // A retry sends the same messages again.
    if (turn.link !== 'retry') {
      messages.push(...turn.user.map(text => ({ role: 'user' as const, text })))
      messages.push(...turn.results.map(text => ({ role: 'tool' as const, text })))
    }
    if (turn.number === number) return messages
    messages.push(...turn.tools.map(t => ({ role: 'assistant' as const, text: `${t.name} ${t.args}` })))
    messages.push(...turn.text.map(text => ({ role: 'assistant' as const, text })))
  }
  throw new Error(`No call ${number}`)
}

/** What a turn's tool answered: the next call carries it. */
export const toolResult = (turns: Turn[], number: number): string =>
  turns.find(t => t.number > number && t.results.length > 0)?.results[0] ?? ''

/** The text around a word, to mark it; no word or not there: all of it is `before`. */
export function splitAtWord(text: string, word: string): { before: string, word: string, after: string } {
  const at = word ? text.indexOf(word) : -1
  if (at < 0) return { before: text, word: '', after: '' }
  return { before: text.slice(0, at), word, after: text.slice(at + word.length) }
}
