import { stepClock, type Metric, type MetricSet, type Values } from './metric.ts'

// Geometry of one chart, as numbers and SVG paths: bars for what a counter
// added in each step, a line for a gauge, three lines for a distribution.

export type ChartOptions = {
  width: number
  height: number
  // By the metric's attribute; without it, a distribution shows percentiles.
  split: boolean
  // Label every Nth step.
  labelEvery: number
  // Steps to shade, both included.
  band?: [number, number] | null
}

type Line = { label: string, color: string, values: Values }

export type Chart = {
  plot: { left: number, right: number, top: number, height: number }
  grid: Array<{ y: number, label: string }>
  ticks: Array<{ x: number, label: string }>
  band: { x: number, width: number } | null
  bars: Array<{ x: number, y: number, width: number, height: number, color: string }>
  lines: Array<{ d: string, color: string }>
  legend: Array<{ label: string, color: string }>
}

const SERIES = ['var(--m-1)', 'var(--m-2)', 'var(--m-3)']
const PERCENTILES = [['p99', 'var(--m-p99)'], ['p95', 'var(--m-p95)'], ['p50', 'var(--m-p50)']] as const
const LEFT = 34
const RIGHT = 4
const TOP = 6
const BOTTOM = 16

function seriesColor(metric: Metric, label: string, i: number): string {
  if (label === metric.hot) return 'var(--m-hot)'
  return label === '500' ? 'var(--m-error)' : SERIES[i % SERIES.length]!
}

/** The series a chart draws, with their names. */
export function linesOf(metric: Metric, split: boolean): Line[] {
  if (split && metric.split) return metric.split.map((s, i) => ({ label: s.label, color: seriesColor(metric, s.label, i), values: s.values }))
  if (metric.type === 'distribution') return PERCENTILES.map(([label, color]) => ({ label, color, values: metric.all[label] }))
  return [{ label: '', color: SERIES[0]!, values: metric.type === 'counter' ? metric.all.increase : metric.all.avg }]
}

/** The next round number: 1, 2, 2.5, 5 or 10 times a power of ten. */
export function niceCeil(value: number): number {
  const power = 10 ** Math.floor(Math.log10(value || 1))
  return [1, 2, 2.5, 5, 10].map(k => k * power).find(k => k >= value)!
}

function scaleOf(metric: Metric, lines: Line[]): [number, number] {
  if (metric.type === 'counter') {
    const sums = lines[0]!.values.map((_, i) => lines.reduce((sum, l) => sum + (l.values[i] ?? 0), 0))
    return [0, niceCeil(Math.max(...sums))]
  }
  const seen = lines.flatMap(l => l.values).filter(v => v !== null)
  const low = ['%', 'MiB'].includes(metric.unit) ? Math.floor(Math.min(...seen) / 50) * 50 : 0
  return [low, metric.unit === '%' ? 100 : low + niceCeil(Math.max(...seen) - low)]
}

const axisLabel = (v: number) => (v >= 1000 ? `${v / 1000}k` : String(Number(v.toFixed(1))))
const px = (v: number) => Number(v.toFixed(1))

function linePath(values: Values, x: (i: number) => number, y: (v: number) => number): string {
  let isDrawing = false
  return values.map((v, i) => {
    if (v === null) {
      isDrawing = false
      return ''
    }
    const step = `${isDrawing ? 'L' : 'M'}${px(x(i))} ${px(y(v))}`
    isDrawing = true
    return step
  }).join('')
}

function stackedBars(lines: Line[], x: (i: number) => number, y: (v: number) => number, width: number): Chart['bars'] {
  return lines[0]!.values.flatMap((_, i) => {
    let base = 0
    return lines.flatMap(({ values, color }) => {
      const value = values[i] ?? 0
      if (!value) return []
      const top = y(base + value)
      const bar = { x: px(x(i) - width / 2), y: px(top), width: px(width), height: px(y(base) - top), color }
      base += value
      return [bar]
    })
  })
}

export function buildChart(metric: Metric, set: MetricSet, { width, height, split, labelEvery, band }: ChartOptions): Chart {
  const lines = linesOf(metric, split)
  const steps = lines[0]!.values.length
  const [low, high] = scaleOf(metric, lines)
  const plotHeight = height - BOTTOM - TOP
  const stepWidth = (width - LEFT - RIGHT) / steps
  const x = (i: number) => LEFT + (i + 0.5) * stepWidth
  const y = (v: number) => TOP + plotHeight - ((v - low) / (high - low)) * plotHeight
  const isBars = metric.type === 'counter'

  return {
    plot: { left: LEFT, right: width - RIGHT, top: TOP, height: plotHeight },
    grid: [low, (low + high) / 2, high].map(v => ({ y: px(y(v)), label: axisLabel(v) })),
    ticks: Array.from({ length: steps }, (_, i) => i)
      .filter(i => i % labelEvery === 1)
      .map(i => ({ x: px(x(i)), label: stepClock(set, i) })),
    band: band ? { x: px(x(band[0]) - stepWidth / 2), width: px((band[1] - band[0] + 1) * stepWidth) } : null,
    bars: isBars ? stackedBars(lines, x, y, Math.max(2, stepWidth - 2)) : [],
    lines: isBars ? [] : lines.map(l => ({ d: linePath(l.values, x, y), color: l.color })),
    legend: lines.length > 1 ? lines.map(({ label, color }) => ({ label, color })) : [],
  }
}
