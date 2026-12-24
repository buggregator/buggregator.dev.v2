import type { LogLevel } from './log-stream.ts'

// How the server maps levels to its six: `monologLevelSQL`
// (modules/sentry/logs_stream.go) and `otlpLevel` (modules/sentry/otlp.go).
export type LevelRow = { level: LogLevel, monolog: string[], otel: number[], sentry: LogLevel }

export const LEVEL_ROWS: LevelRow[] = [
  { level: 'fatal', monolog: ['EMERGENCY', 'ALERT', 'CRITICAL'], otel: [21, 22, 23, 24], sentry: 'fatal' },
  { level: 'error', monolog: ['ERROR'], otel: [17, 18, 19, 20], sentry: 'error' },
  { level: 'warn', monolog: ['WARNING'], otel: [13, 14, 15, 16], sentry: 'warn' },
  { level: 'info', monolog: ['NOTICE', 'INFO'], otel: [9, 10, 11, 12], sentry: 'info' },
  { level: 'debug', monolog: ['DEBUG'], otel: [5, 6, 7, 8], sentry: 'debug' },
  { level: 'trace', monolog: [], otel: [1, 2, 3, 4], sentry: 'trace' },
]
