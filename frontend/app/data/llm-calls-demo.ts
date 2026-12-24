import type { Turn } from '../shared/lib/llm/chat.ts'
import type { GrowthCall } from '../shared/lib/llm/growth.ts'

// The stories of /features/llm-calls. The numbers are from server 2.23.0
// (mocks/llm-calls-feature.json); the words on them are here.
// Texts: **bold** and `code`, see RichLine.vue.

export type ProviderId = 'openai' | 'anthropic' | 'gemini' | 'ollama'

export type ChatRow = {
  prompt: string
  answer: string
  calls: number
  errors: number
  provider: ProviderId
  model: string
  input: number
  output: number
  cost: number | null
  finish: string
  status: number
  // Calls that reported no tokens.
  unknownTokens: number
}

export type Failure = {
  rule: string
  // Length of the time axis.
  scaleSeconds: number
  tries: Array<{ at: number, ms: number, status: number, error: string, finish: string }>
  exception: { name: string, message: string }
}

export type FailureId = 'slow' | '429' | 'reset' | 'cut'

export type LlmDemo = {
  chat: { tookMs: number, turns: Turn[] }
  growth: GrowthCall[]
  failures: Record<FailureId, Failure>
  chats: ChatRow[]
}

export const MODEL = 'gpt-4o-mini'
export const TEMPERATURE = 0.2
export const TOOL_COUNT = 2
export const SYSTEM_PROMPT = 'You help customers of Northwind. Look the order up before you answer.'

/** Where an answer of the bot came from: its calls, and the word in a tool's result that explains it. */
export type Explanation = { answeredBy: number, calls: number[], word: string, text: string }

export const EXPLANATIONS: Explanation[] = [
  { answeredBy: 3, calls: [1, 2, 3], word: 'payment_failed', text: '**The model did not make this up.** The tool `get_order` told it `payment_failed`. The bug is in the shop’s data, not in the prompt.' },
  { answeredBy: 5, calls: [4, 5], word: 'captured', text: '**Another tool knew better.** Only when Anna wrote back, the bot asked `get_charges` and read `captured`. The money was taken.' },
  { answeredBy: 6, calls: [6], word: '', text: '**One word in, the whole chat out.** For “Thanks!” the app sent all messages again: 391 tokens, twice as many as for the first question.' },
]

export const FAILURES: Array<{ id: FailureId, icon: 'clock' | 'blocked' | 'cut' | 'alert', label: string, hint: string, title: string, text: string }> = [
  { id: 'slow', icon: 'clock', label: 'Slow answer', hint: '10 seconds late', title: 'Three tries, 10.8 seconds', text: '**timeout=3** is the limit of one try, not of the whole call. Your user waited almost eleven seconds for an error.' },
  { id: '429', icon: 'blocked', label: 'Too many requests', hint: 'Status 429', title: 'Three tries in 1.5 seconds', text: 'The SDK waits less than a second before each new try. If your limit resets after a minute, all three are wasted.' },
  { id: 'reset', icon: 'cut', label: 'Connection drops', hint: 'No answer at all', title: 'Three tries, no status', text: 'There is no status code to look at, only a broken connection. All three tries are in the list.' },
  { id: 'cut', icon: 'alert', label: 'Half an answer', hint: 'And still status 200', title: 'One try, status 200', text: 'To the app this call was fine. **finish_reason: length** says the answer was cut, and the JSON breaks in your code.' },
]
