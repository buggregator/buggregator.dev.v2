import { linesOf } from './chart.ts'
import { stepClock, withUnit, type Metric, type MetricSet } from './metric.ts'

/** A chart in words, for those who do not see it: the time it covers, then the last and the highest value of each series. */
export function chartText(metric: Metric, set: MetricSet, split: boolean): string {
  const lines = linesOf(metric, split)
  const steps = lines[0]!.values.length
  const what = metric.type === 'counter' ? `, added in ${set.stepMinutes} minutes` : split && metric.split && metric.type === 'distribution' ? ', p95' : ''
  const series = lines.map(({ label, values }) => {
    const seen = values.filter(v => v !== null)
    if (!seen.length) return `${label || 'All'}: no values.`
    const top = Math.max(...seen)
    return `${label || 'All'}: last ${withUnit(metric, seen.at(-1)!)}, highest ${withUnit(metric, top)} at ${stepClock(set, values.indexOf(top))}.`
  })
  return `${metric.name}${what}, ${stepClock(set, 0)} to ${stepClock(set, steps - 1)}. ${series.join(' ')}`
}
