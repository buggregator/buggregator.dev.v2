import type { LogFilters, LogLine } from './log-stream.ts'

// What the found lines tell: one sentence over the list. The shop and its
// order are those of all pages (northwind-story.md, #12088).

export type Told = { strong: string, text: string, suggest?: string }

// Searches the page offers.
export const CAPTURED = 'captured'
export const IN_THE_DATA = 'payment-failed 20418'
export const PHRASE = '"no answer from payments"'
export const TRY_SEARCHES = [CAPTURED, IN_THE_DATA, PHRASE]

const COUNT_WORDS = ['no source', 'one source', 'two sources', 'three sources']
const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`

function secondsOf(line: LogLine): number {
  const [hours, minutes, seconds] = line.at.split(':').map(Number) as [number, number, number]
  return hours * 3600 + minutes * 60 + seconds
}

/** How long after the «payment failed» mail the money was taken; null: not both are here. */
export function capturedAfterMail(lines: LogLine[]): number | null {
  const mail = lines.find(line => line.body.startsWith('Sent payment-failed'))
  const capture = lines.find(line => line.body.startsWith('Payment captured'))
  return mail && capture ? secondsOf(capture) - secondsOf(mail) : null
}

function tellRequest(shown: LogLine[]): Told {
  const late = capturedAfterMail(shown)
  return {
    strong: `${plural(shown.length, 'line')} of one request`,
    text: ` from ${COUNT_WORDS[new Set(shown.map(line => line.source)).size]}.${late && late > 0 ? ` The money was taken ${late.toFixed(2)} s after the mail said it was not.` : ''}`,
  }
}

/** The sentence for the lines `shown` under `filters`; null: nothing found. */
export function tellLogs(shown: LogLine[], filters: LogFilters): Told | null {
  const count = shown.length
  if (!count) return null
  if (filters.traceId) return tellRequest(shown)

  const search = filters.search.trim().toLowerCase()
  const isAnySource = filters.source === 'all'
  if (isAnySource && !filters.levels.length) {
    if (!search) return { strong: '14 orders failed after 12:26.', text: ' Was the money really not taken? Search for ', suggest: CAPTURED }
    if (search === CAPTURED) return { strong: `${count} payments were captured.`, text: ' All 14 orders that failed are among them: the provider needed about 6 seconds, checkout waited 5.' }
    if (search === IN_THE_DATA) return { strong: `${count} lines.`, text: ' The number is not in these messages. It is in the data of the line, and the search reads that too.' }
    if (search === PHRASE) return { strong: `${count} lines.`, text: ' In quotes the words stay together, in this order.' }
  }
  if (isAnySource && !search && filters.levels.join() === 'error') return { strong: `${count} errors.`, text: ' 14 orders, each told twice: by checkout and by the browser.' }
  return { strong: plural(count, 'line'), text: count === 1 ? ' matches.' : ' match.' }
}
