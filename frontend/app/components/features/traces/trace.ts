// Traces of the /features/traces page, counted as the app counts them
// (`selfTimes` in the app's trace-graph.ts).
export type TraceSource = 'otel' | 'sentry'

export type TraceSpan = {
  id: string
  parent: string | null
  op: string
  name: string
  service: string
  // From the start of the trace.
  startMs: number
  durationMs: number
  isFailed: boolean
}

export type Trace = {
  id: string
  name: string
  services: string[]
  source: TraceSource
  errorCount: number
  // The whole trace; `requestMs` is its root request only.
  durationMs: number
  requestMs: number
  startedAt: string
  spans: TraceSpan[]
}

// A span id is unique in its trace only, so a log names both.
export type SpanLog = { traceId: string, spanId: string, body: string }
export type SpanRow = TraceSpan & { depth: number, selfMs: number }
export type Period = [from: number, to: number]

export type TraceFilters = {
  source: 'all' | TraceSource
  slowerThan: number
  withErrors: boolean
  sort: 'duration' | 'recent'
}

export const NO_FILTERS: Readonly<TraceFilters> = { source: 'all', slowerThan: 0, withErrors: false, sort: 'duration' }

export const SOURCE_LABELS: Record<TraceSource, string> = { otel: 'OTel', sentry: 'Sentry SDK' }

const PALETTE = ['#a78bfa', '#22d3ee', 'var(--accent)', '#34d399']
const REPEATED = 5

const endOf = (span: TraceSpan) => span.startMs + span.durationMs

export function formatDuration(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)} ms`
  const s = ms / 1000
  return `${s < 10 ? s.toFixed(1) : Math.round(s)} s`
}

/** «Slower than» and «Slowest first» ask the root request, as in 2.23.0. */
export function filterTraces(traces: Trace[], filters: TraceFilters): Trace[] {
  return traces
    .filter(t => (filters.source === 'all' || t.source === filters.source)
      && (!filters.withErrors || t.errorCount > 0)
      && t.requestMs >= filters.slowerThan)
    .sort((a, b) => filters.sort === 'duration' ? b.requestMs - a.requestMs : b.startedAt.localeCompare(a.startedAt))
}

/** The time not covered by `busy` inside from–to; overlaps count once. */
export function freePeriods([from, to]: Period, busy: Period[]): Period[] {
  const free: Period[] = []
  let at = from
  for (const [start, end] of [...busy].sort((a, b) => a[0] - b[0])) {
    if (start > at) free.push([at, Math.min(start, to)])
    at = Math.max(at, end)
    if (at >= to) return free
  }
  return [...free, [at, to]]
}

export const totalTime = (periods: Period[]) => periods.reduce((sum, [from, to]) => sum + to - from, 0)

/** Spans as the waterfall lists them: a parent, then its children by start. */
export function spanTree(spans: TraceSpan[]): SpanRow[] {
  const rows: SpanRow[] = []
  const walk = (parent: string | null, depth: number) => {
    for (const span of spans.filter(s => s.parent === parent).sort((a, b) => a.startMs - b.startMs)) {
      const children = spans.filter(s => s.parent === span.id).map((s): Period => [s.startMs, endOf(s)])
      rows.push({ ...span, depth, selfMs: totalTime(freePeriods([span.startMs, endOf(span)], children)) })
      walk(span.id, depth + 1)
    }
  }
  walk(null, 0)
  return rows
}

export const traceEnd = (spans: TraceSpan[]) => Math.max(...spans.map(endOf))

/** How often the same span repeats in the trace; 0 under five times. */
export function repeatCount(span: TraceSpan, spans: TraceSpan[]): number {
  const count = spans.filter(s => s.name === span.name).length
  return count >= REPEATED ? count : 0
}

export const logsOf = (trace: Trace, logs: SpanLog[]): SpanLog[] => logs.filter(log => log.traceId === trace.id)

/** The span a trace opens with: a repeated query, else the one that worked longest. */
export const mainSpan = (rows: SpanRow[]): SpanRow =>
  rows.find(row => repeatCount(row, rows)) ?? rows.reduce((top, row) => row.selfMs > top.selfMs ? row : top)

export function serviceColors(spans: TraceSpan[]): Record<string, string> {
  const services = [...new Set(spans.map(s => s.service))]
  return Object.fromEntries(services.map((service, i) => [service, PALETTE[i % PALETTE.length]!]))
}

export type ServiceLane = { from: number, to: number, works: Period[], ownMs: number }

/** When a service worked itself: its time in the trace without its calls to others. */
export function serviceLane(spans: TraceSpan[], service: string): ServiceLane {
  const own = spans.filter(s => s.service === service)
  const ids = new Set(own.map(s => s.id))
  const from = Math.min(...own.map(s => s.startMs))
  const to = traceEnd(own)
  const calls = own.filter(s => s.op === 'http.client')
  // Without a span for the call, the callee's own span is the wait.
  const callees = spans.filter(s => s.service !== service && s.parent !== null && ids.has(s.parent) && !calls.some(c => c.id === s.parent))
  const works = freePeriods([from, to], [...calls, ...callees].map((s): Period => [s.startMs, endOf(s)]))
  return { from, to, works, ownMs: totalTime(works) }
}
