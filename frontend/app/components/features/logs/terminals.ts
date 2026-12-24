import { levelLabel, type LogLevel, type LogLine } from './log-stream.ts'

// The section with three terminals: seven lines about one payment, as each
// service prints them, and the same lines in one stream.
export const TERMINALS = ['checkout', 'payments', 'mail'] as const
export type Terminal = typeof TERMINALS[number]
export type TerminalLine = { id: string, terminal: Terminal, at: string, level: LogLevel, label: string, body: string, isLast: boolean }

const isOfPayment = (line: LogLine) => (TERMINALS as readonly string[]).includes(line.origin) && !line.body.startsWith('Mail queued')

/** The lines of one request that the three terminals print, oldest first. */
export function terminalLines(lines: LogLine[], traceId: string): TerminalLine[] {
  const found = lines.filter(line => line.traceId === traceId && isOfPayment(line)).sort((a, b) => a.at.localeCompare(b.at))
  return found.map((line, i) => ({
    id: line.at,
    terminal: line.origin as Terminal,
    at: line.at,
    level: line.level,
    label: levelLabel(line.level),
    body: line.body,
    isLast: i === found.length - 1,
  }))
}

// The shop is at +04:00, payments logs in UTC.
const toUtc = (at: string) => `${String(Number(at.slice(0, 2)) - 4).padStart(2, '0')}${at.slice(2)}`

const FORMATS: Record<Terminal, (line: TerminalLine) => string> = {
  checkout: ({ at, level, body }) => `${at} ${level.toUpperCase()} ${body}`,
  payments: ({ at, level, body }) => `{"ts":"2026-12-24T${toUtc(at)}Z","lvl":"${level}","msg":"${body}"}`,
  mail: ({ at, level, body }) => `[2026-12-24T${at}+04:00] mail.${level.toUpperCase()}: ${body} {"order":"NW-20418"} []`,
}

/** The line as its own service prints it. */
export const printed = (line: TerminalLine) => FORMATS[line.terminal](line)
