// The drawn Logs screen without its looks: search, filters, counts, minutes.
// The search is `searchTerms` and `logFilter` of the server
// (modules/sentry/logs_stream.go, 2.23.0): change them together.

export type LogSource = 'monolog' | 'sentry' | 'otel'
export const LOG_LEVELS = ['trace', 'debug', 'info', 'warn', 'error', 'fatal'] as const
export type LogLevel = typeof LOG_LEVELS[number]

export type LogLine = {
  // Time of the day, 12:32:09.528.
  at: string
  source: LogSource
  level: LogLevel
  // The Monolog channel, or the service of a Sentry or OpenTelemetry line.
  origin: string
  body: string
  traceId: string
  data: [key: string, value: string][]
}

export type LogFilters = { search: string, source: LogSource | 'all', levels: LogLevel[], traceId: string }
export const NO_FILTERS: Readonly<LogFilters> = { search: '', source: 'all', levels: [], traceId: '' }

export const SOURCE_LABELS: Record<LogSource, string> = { monolog: 'Monolog', sentry: 'Sentry', otel: 'OTel' }

export const levelLabel = (level: LogLevel) => level[0]!.toUpperCase() + level.slice(1)
export const isError = (line: LogLine) => line.level === 'error' || line.level === 'fatal'

/** Words of a search; "text in quotes" is one phrase, an open quote runs to the end. */
export function searchTerms(search: string): string[] {
  return search.split('"').flatMap((part, i) => {
    if (i % 2 === 0) return part.split(/\s+/).filter(Boolean)
    return part.trim() ? [part.trim()] : []
  })
}

const has = (text: string, term: string) => text.toLowerCase().includes(term.toLowerCase())

/**
 * The search reads the message and the values, not the keys. The service is a
 * value of a Sentry or OpenTelemetry line, the channel of a Monolog line is
 * not. The trace id is one the other way round.
 */
export const isOriginSearched = (line: LogLine) => line.source !== 'monolog'
export const isValueSearched = (line: LogLine, key: string) => key !== 'trace_id' || line.source === 'monolog'

function matches(line: LogLine, terms: string[]): boolean {
  const texts = [line.body, ...line.data.filter(([key]) => isValueSearched(line, key)).map(([, value]) => value)]
  if (isOriginSearched(line)) texts.push(line.origin)
  return terms.every(term => texts.some(text => has(text, term)))
}

/** The lines under the filters; `skip` leaves one filter out, for its own counts. */
export function filterLogs(lines: LogLine[], filters: LogFilters, skip?: 'source' | 'levels'): LogLine[] {
  const terms = searchTerms(filters.search)
  return lines.filter(line =>
    (skip === 'source' || filters.source === 'all' || line.source === filters.source)
    && (skip === 'levels' || !filters.levels.length || filters.levels.includes(line.level))
    && (!filters.traceId || line.traceId === filters.traceId)
    && matches(line, terms))
}

/** Lines per source, as if no source was chosen. */
export function countSources(lines: LogLine[], filters: LogFilters): Record<LogSource | 'all', number> {
  const found = filterLogs(lines, filters, 'source')
  const count = (source: LogSource) => found.filter(line => line.source === source).length
  return { all: found.length, monolog: count('monolog'), sentry: count('sentry'), otel: count('otel') }
}

/** Lines per level, as if no level was chosen. */
export function countLevels(lines: LogLine[], filters: LogFilters): Record<LogLevel, number> {
  const found = filterLogs(lines, filters, 'levels')
  return Object.fromEntries(LOG_LEVELS.map(level => [level, found.filter(line => line.level === level).length])) as Record<LogLevel, number>
}

const minuteOf = (line: LogLine) => line.at.slice(0, 5)

/** Every minute that has a line, oldest first. */
export const minutesOf = (lines: LogLine[]) => [...new Set(lines.map(minuteOf))].sort()

export type MinuteBar = { minute: string, total: number, errors: number }

export function linesPerMinute(minutes: string[], shown: LogLine[]): MinuteBar[] {
  return minutes.map((minute) => {
    const lines = shown.filter(line => minuteOf(line) === minute)
    return { minute, total: lines.length, errors: lines.filter(isError).length }
  })
}

export type TextPiece = { text: string, isFound: boolean }

/** The text cut at every found word, the longest word first. */
export function markPieces(text: string, terms: string[]): TextPiece[] {
  if (!terms.length) return [{ text, isFound: false }]
  const words = [...terms].sort((a, b) => b.length - a.length).map(term => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  return text.split(new RegExp(`(${words.join('|')})`, 'gi'))
    .map((piece, i) => ({ text: piece, isFound: i % 2 === 1 }))
    .filter(piece => piece.text)
}
