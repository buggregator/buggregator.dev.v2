// How Buggregator delivers an event to a webhook: modules/webhooks/module.go
// of the server, 2.23.0. Seconds from the moment the event is stored.

const MAX_TRIES = 3
const TRY_TIMEOUT = 10
const FIRST_PAUSE = 5

// A status, a connection nobody takes, or a call taken and never answered.
export type Answer = number | 'refused' | 'silent'
export type Try = { start: number, end: number, answer: Answer, isDelivered: boolean }
export type LogLine = { level: 'WARN' | 'ERROR', text: string }

/** A webhook names one event type, or «*» for all. */
export const takes = (pattern: string, type: string) => pattern === '*' || pattern.toLowerCase() === type.toLowerCase()

/** Only `5xx` and no answer count as a failure: a 404 is «delivered». */
export const isDelivered = (answer: Answer) => typeof answer === 'number' && answer < 500

/** The tries of one event; the pause doubles and starts when a try is over. */
export function triesOf(answerAt: (second: number) => Answer, hasRetry = true): Try[] {
  const tries: Try[] = []
  let start = 0
  for (let i = 0; i < (hasRetry ? MAX_TRIES : 1); i++) {
    if (i) start = tries[i - 1]!.end + FIRST_PAUSE * 2 ** (i - 1)
    const answer = answerAt(start)
    tries.push({ start, end: start + (answer === 'silent' ? TRY_TIMEOUT : 0), answer, isDelivered: isDelivered(answer) })
    if (isDelivered(answer)) break
  }
  return tries
}

export const endOf = (tries: Try[]) => tries.at(-1)!.end

const REASONS: Record<string, string> = { refused: '… connect: connection refused', silent: '… context deadline exceeded' }
const reasonOf = (answer: Answer) => REASONS[answer] ?? `server error: status ${answer}`

/** What the log of the server says by that second. A delivered call leaves no line. */
export function logAt(tries: Try[], second: number): LogLine[] {
  const failed = tries.filter(t => t.end <= second && !t.isDelivered)
  const lines = failed.map((t, i): LogLine => ({
    level: 'WARN',
    text: `webhook delivery failed attempt=${i + 1} max_attempts=${MAX_TRIES} err="${reasonOf(t.answer)}"`,
  }))
  const last = tries.at(-1)!
  if (failed.includes(last)) lines.push({ level: 'ERROR', text: `webhook delivery exhausted all retries err="${reasonOf(last.answer)}"` })
  return lines
}
