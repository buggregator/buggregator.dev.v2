// The metrics of /features/metrics: exported from a stand with server 2.23.0
// and made-up services (app/data/mocks/metrics-feature.json). Only full steps.

export type MetricType = 'counter' | 'gauge' | 'distribution'
export type Values = Array<number | null>
export type SplitSeries = { label: string, values: Values }

type MetricBase = {
  // The series the story is about, orange on its chart.
  hot?: string
  name: string
  service: string
  unit: string
  by: string | null
  split?: SplitSeries[]
}
export type Metric = MetricBase & (
  | { type: 'counter', all: { increase: Values } }
  | { type: 'gauge', all: { avg: Values } }
  | { type: 'distribution', all: { p50: Values, p95: Values, p99: Values } }
)

export type MetricSet = { startMinute: number, stepMinutes: number, metrics: Metric[] }

export const TYPE_NAMES: Record<MetricType, string> = { counter: 'Counter', gauge: 'Gauge', distribution: 'Distribution' }

/** The one line a metric is judged by: p95 for a distribution. */
export const mainValues = (metric: Metric): Values => {
  if (metric.type === 'counter') return metric.all.increase
  return metric.type === 'gauge' ? metric.all.avg : metric.all.p95
}

/** Minutes since midnight → «12:26». */
export const clock = (minute: number) =>
  `${String(Math.floor(minute / 60) % 24).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`

export const stepClock = (set: MetricSet, step: number) => clock(set.startMinute + step * set.stepMinutes)

const PHYSICAL = new Set(['ms', 'MiB', '%'])
const rounded = (v: number) => (v >= 100 ? Math.round(v).toLocaleString('en-US') : String(Number(v.toFixed(1))))

/** «650 ms», «1,234»: a count goes without its unit. */
export const withUnit = (metric: Metric, value: number) =>
  PHYSICAL.has(metric.unit) ? `${rounded(value)} ${metric.unit}` : rounded(value)

/** The value of the last full step and what it is: «650 ms», «p95». */
export function latestValue(metric: Metric, stepMinutes: number): { value: string, note: string } {
  const last = mainValues(metric).findLast(v => v !== null) ?? 0
  const value = withUnit(metric, last)
  if (metric.type === 'distribution') return { value, note: 'p95' }
  if (metric.type === 'counter') return { value, note: `${metric.unit || 'item'}s in ${stepMinutes} minutes` }
  return { value, note: PHYSICAL.has(metric.unit) ? 'average' : `${metric.unit}s` }
}

/** First and last step where the series is above zero: the trouble of the story. */
export function activeRange(values: Values): [number, number] | null {
  const active = values.flatMap((v, i) => (v ? [i] : []))
  return active.length ? [active[0]!, active.at(-1)!] : null
}
